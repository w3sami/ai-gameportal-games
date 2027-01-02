// Notices what happens to him and round him, and tells it as events. It only
// looks: the movement and the hazards do not know about it. No DOM.
import { HAZARDS } from './registry.js';
import { FIREPLACES } from './house.js';
import { hazardAt, isCalm, inSludge, roomOf } from './danger.js';
import { emit } from './events.js';
import { FLOORS, FOUNTAIN, HOUSE_W, LAWN_W, START, roofTop } from './house.js';
import { bowlWater, fountainWater } from './fountain.js';

const NEAR = { x: 16, y: 9 }; // tiles; outside the rooms, what is farther away is not followed
/** Is p where the hazard h is heard: in its room, or the rooms it goes through. One floor's level is the ceiling of the one below.
 *  A hazard without a room is heard from near. */
export function heardAt(h, p) {
  const a = h.area;
  return a ? p.x >= a.x && p.x <= a.x + a.w && p.y > a.y + .01 && p.y <= a.y + a.h + .1 : Math.abs(p.x - h.x - h.w / 2) < NEAR.x + h.w / 2 && Math.abs(p.y - h.y - h.h / 2) < NEAR.y + h.h / 2;
}
export const BY = 5; // tiles: so near he hears a thing go by him
const CRACKLE = 6 / 60; // chance at each of the 60 moments of a second

const AIR = 1; // seconds between two breaths of the air of a place
/** What is under his feet where it sounds of its own. */
export const underfoot = (p) => (inSludge(p) ? 'sludge' : fountainWater(p) ? 'water' : p.y > -.1 && p.y < .1 && (p.x < 0 || p.x > HOUSE_W) && p.x > LAWN_W ? (Math.abs(p.x - START.x - .8) < 1.3 ? 'bush' : 'grass') : undefined);
/** The place whose air he hears, or null in the rooms of the house. */
function airAt(p) {
  if (p.x < 0 || p.x > HOUSE_W) return p.y > FLOORS.cellar ? 'sewer' : p.y < FLOORS.second ? 'roof' : p.y < 2 ? 'yard' : null;
  return p.y > FLOORS.cellar + 1 ? 'sewer' : p.y > 1 ? 'cellar' : p.y <= roofTop(p.x) + .3 ? 'roof' : p.y <= FLOORS.attic + .1 ? 'attic' : null;
}
/** Returns look(p, world, phase), called after every step he takes. phase is
 *  the angle of his gait, half a turn a step. */
export function createMoments() {
  let was = null, breath = 0, foot = null;
  /** His steps, as his feet come down. `loud`: how many times louder than usual. */
  const steps = (p, phase, loud) => { const b = foot; foot = Math.floor(phase / Math.PI); if (b !== null && b !== foot && p.ground && !p.sitting && Math.abs(p.vx) > .5) emit('step', { x: p.x, y: p.y, speed: Math.abs(p.vx), way: Math.sign(p.vx), on: underfoot(p), loud }); };
  const look = (p, world, phase) => {
    const now = { ground: p.ground, ladder: !!p.ladder, vy: p.vy, drop: p.drop, slide: !!p.slide, rung: Math.floor(p.y / .6), lift: world.lift.y !== world.lift.target, books: world.books.out.size, blown: world.lift.blown !== undefined, sparked: world.lift.sparked, crouch: !!p.crouch, lying: p.lying?.name, rope: !!p.rope, way: Math.sign(p.rope?.w ?? 0), holds: p.holds, dance: p.dance ? p.dance.at : null, thought: world.thought?.gate, world };
    const b = was; was = now;
    if (!b || b.world !== world) { foot = null; return; }
    const at = { x: p.x, y: p.y };
    if (b.ground && !now.ground && !now.ladder && p.vy < -1) emit('jump', at);
    if (b.ground && !now.ground && now.drop > b.drop && now.drop > 0) emit(bowlWater(p) ? 'gush' : 'drop', at);
    if (!b.ground && now.ground && !b.ladder && b.vy > 4) { const on = underfoot(p); emit(on === 'water' || on === 'sludge' ? 'splash' : 'land', { ...at, speed: b.vy, on }); }
    if (p.bounced) emit('bounce', at); else if (now.slide && !b.slide && b.vy > 4) emit('land', { ...at, speed: b.vy });
    steps(p, phase);
    if (now.crouch && !b.crouch && now.ground) emit('crouch', at);
    if (now.lying && !b.lying) emit('lie', { ...at, name: now.lying });
    if (now.rope && !b.rope) emit('rope-take', at); else if (!now.rope && b.rope) emit('rope-leave', at); else if (now.rope && now.way && b.way && now.way !== b.way) emit('rope-swing', at);
    if (now.holds && now.holds !== b.holds) emit('take', { ...at, id: now.holds }); else if (!now.holds && b.holds) emit('put', { ...at, id: b.holds });
    if (now.dance !== null && now.dance !== b.dance) emit('dance', { ...at, key: p.dance.key, hit: p.dance.hit });
    if (now.thought !== undefined && now.thought !== b.thought) emit('think', at);
    if (++breath >= AIR * 60) {
      breath = 0; const air = airAt(p); if (air) emit(`air-${air}`, at);
      if (Math.abs(p.x - FOUNTAIN.x) < 16 && p.y > -9 && p.y < 2) emit('air-fountain', { x: FOUNTAIN.x, y: -2 });
    }
    if (now.ladder && b.ladder && b.rung !== now.rung) emit('rung', at);
    if (b.lift !== now.lift) emit(now.lift ? 'lift-start' : 'lift-stop', at);
    if (now.blown && !b.blown) emit('lamp-pop', at);
    if (b.blown && now.sparked < b.sparked) emit('lamp-spark', { ...at, since: b.sparked }); // seconds since it last sparked
    if (b.books !== now.books) emit('book', at);
    // a burning fireplace snaps now and then, in its own room
    const here = roomOf(p);
    if (here) for (const f of FIREPLACES) if (roomOf(f) === here && f.lit(world.items) && Math.random() < CRACKLE) emit('crackle', { x: f.x, y: f.y, file: here.file });
  };
  return Object.assign(look, { steps });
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
export const setCue = (key, cue) => cues.set(key, cue); // key: its room's file / its label

/** Tells what the hazards of his room do: `hazard` with label, file, cue, x and y. */
export function watchHazards(t, p, calm) {
  for (const h of HAZARDS) {
    // forgotten when he is away, so that nothing sounds just because he comes in
    if (!heardAt(h, p) || isCalm(h, calm)) { before.delete(h); continue; }
    const now = hazardAt(h, t, p.minds), old = before.get(h);
    before.set(h, now);
    // a place that jumps leaves no speed to compare, so the speed is counted here
    now.vx ||= old && Math.abs(now.x - old.x) < 1 ? (now.x - old.x) * 60 : 0;
    const cue = old && (cues.get(`${h.file}/${h.label}`) ?? usualCue)(now, old);
    const tell = (cue) => emit('hazard', { label: h.label, file: h.file, cue, x: now.x + now.w / 2, y: now.y + now.h / 2, h: now, of: h });
    if (cue) tell(cue);
    // `pass`: it has just been at its nearest to him, close by and moving
    now.far = Math.hypot(now.x + now.w / 2 - p.x, now.y + now.h / 2 - p.y + 1); now.nears = old ? (now.far < old.far - .005 ? true : now.far > old.far + .005 ? false : old.nears) : false;
    if (old?.nears && !now.nears && now.far < BY) tell('pass');
  }
}
