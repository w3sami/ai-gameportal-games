// Dancing: a room asks for a move, and for a moment the key it names makes him dance instead of what it does
// otherwise (kit.js, dance). Every other key, and every other moment, works as always. No DOM.
import { DANCES } from './registry.js';
import { attempt } from './guard.js';
import { roomOf } from './danger.js';

const LASTS = .5; // seconds a move is held, unless the room says otherwise
/** What his room asks for at time t: { keys, from, until, move, time }, or null. It may be given before `from`, to be seen coming. */
export function askedOf(p, t) {
  const r = DANCES.length && t !== undefined && p.ground && !p.ladder && !p.behind && !p.lying && !p.rope ? roomOf(p) : null, q = r && DANCES.find((o) => o.file === r.file);
  const ask = q && attempt(q, `${q.file}: dance`, () => q.pick(p.minds[q.mind], t));
  return ask && t < ask.until && ask.from !== p.danced ? ask : null;
}
const KEYS = { jump: (i) => i.jump || i.held, up: (i) => i.y < -.5, down: (i) => i.y > .5, left: (i) => i.x < -.05, right: (i) => i.x > .05 };
/** One step of it. Gives the input that is left for moving, or null while he dances: `p.dance` is then
 *  { move, at, key, done, of, hit, time }, `at` the time of the latest right key and `hit` true once all are done. */
export function stepDance(p, input, t) {
  const was = p.keys ?? {}, keys = p.keys = {}, fresh = [];
  for (const k in KEYS) { keys[k] = !!KEYS[k](input); if (keys[k] && !was[k] && (k !== 'jump' || input.jump)) fresh.push(k); }
  if (p.spent && !keys[p.spent]) p.spent = null;
  const ask = p.dance?.ask ?? askedOf(p, t);
  if (p.dance) {
    const { done, of, at, time } = p.dance;
    if (done === of ? t >= at + time : t >= ask.until) p.dance = null;
  }
  if (ask && t >= ask.from && !(p.dance?.hit)) {
    const done = p.dance?.done ?? 0;
    if (fresh.includes(ask.keys[done]) && (p.dance || p.danced !== ask.from)) {
      const key = ask.keys[done], hit = done + 1 === ask.keys.length;
      p.dance = { ask, move: ask.move, at: t, key, done: done + 1, of: ask.keys.length, hit, time: ask.time ?? LASTS };
      Object.assign(p, { danced: ask.from, spent: key, vx: 0, vy: 0, buffer: 0, crouch: false });
      if (key === 'left' || key === 'right') p.face = key === 'left' ? -1 : 1;
    } else if (p.dance && fresh.length) p.dance = null; // another key: he goes on as told
  }
  if (p.dance) return null;
  if (!p.spent) return input;
  // the key of the move does nothing else until it is let up
  const left = { ...input }; if (p.spent === 'jump') left.jump = left.held = false; else if (p.spent === 'left' || p.spent === 'right') left.x = 0; else left.y = 0;
  return left;
}
