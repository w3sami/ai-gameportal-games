// Notices what happens to him and round him, and tells it as events. It only
// looks: the movement and the hazards do not know about it. No DOM.
import { HAZARDS } from './registry.js';
import { FIREPLACES } from './house.js';
import { hazardAt } from './danger.js';
import { emit } from './events.js';

const NEAR = { x: 16, y: 9 }; // tiles; what is farther away is not followed
const CRACKLE = 6 / 60; // chance at each of the 60 moments of a second

/** Returns look(p, world, phase), called after every step he takes. phase is
 *  the angle of his gait, half a turn a step. */
export function createMoments() {
  let was = null;
  return (p, world, phase) => {
    const now = { ground: p.ground, ladder: !!p.ladder, vy: p.vy, foot: Math.floor(phase / Math.PI), rung: Math.floor(p.y / .6), lift: world.lift.y !== world.lift.target, books: world.books.out.size, world };
    const b = was; was = now;
    if (!b || b.world !== world) return;
    const at = { x: p.x, y: p.y };
    if (b.ground && !now.ground && !now.ladder && p.vy < -1) emit('jump', at);
    if (!b.ground && now.ground && !b.ladder && b.vy > 4) emit('land', { ...at, speed: b.vy });
    if (p.bounced) emit('land', { ...at, speed: b.vy });
    if (now.ground && b.foot !== now.foot && Math.abs(p.vx) > .5) emit('step', { ...at, speed: Math.abs(p.vx) });
    if (now.ladder && b.ladder && b.rung !== now.rung) emit('rung', at);
    if (b.lift !== now.lift) emit(now.lift ? 'lift-start' : 'lift-stop', at);
    if (b.books !== now.books) emit('book', at);
    // a burning fireplace snaps now and then
    for (const f of FIREPLACES) if (Math.abs(f.x - p.x) < NEAR.x && Math.abs(f.y - p.y) < NEAR.y && f.lit(world.items) && Math.random() < CRACKLE) emit('crackle', { x: f.x, y: f.y });
  };
}

/** What a hazard has just done, from its states now and a moment ago: its new
 *  `phase` if it has phases, else `live` or `rest` as it begins or stops to hurt,
 *  else `turn` as it swings back. */
export function usualCue(now, before) {
  if (now.phase !== undefined) return now.phase !== before.phase ? now.phase : null;
  if (!now.safe !== !before.safe) return now.safe ? 'rest' : 'live';
  const step = (h) => Math.sign(Math.round((h.vx ?? 0) * 100));
  return step(now) !== step(before) && step(now) ? 'turn' : null;
}
const cues = new Map(), before = new WeakMap();
/** A hazard may have a way of its own: cue(now, before) gives a name or null. */
export const setCue = (label, cue) => cues.set(label, cue);

/** Tells what the hazards near him do: `hazard` with label, file, cue, x and y. */
export function watchHazards(t, p) {
  for (const h of HAZARDS) {
    const a = h.area ?? h;
    if (p.x < a.x - NEAR.x || p.x > a.x + a.w + NEAR.x || p.y < a.y - NEAR.y || p.y > a.y + a.h + NEAR.y) { before.delete(h); continue; }
    const now = hazardAt(h, t, p.minds), old = before.get(h);
    before.set(h, now);
    // a place that jumps leaves no speed to compare, so the speed is counted here
    now.vx ||= old && Math.abs(now.x - old.x) < 1 ? (now.x - old.x) * 60 : 0;
    const cue = old && (cues.get(h.label) ?? usualCue)(now, old);
    if (cue) emit('hazard', { label: h.label, file: h.file, cue, x: now.x + now.w / 2, y: now.y + now.h / 2, h: now });
  }
}
