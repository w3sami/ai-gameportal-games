// The hall's own hazard: a shoe that leaps from place to place, every leap with a height and a pace of its own.
import { THINGS_GREY, eyes, greyed, line, place } from '../props.js';
import { moverOf, turned } from './common.js';

const WAKE = 1; // seconds it shivers before it leaves

/** kind: a name in MOVERS. speed: 1 is the pace of `legs`, 2 twice that; offset: seconds into the round at the start.
 *  legs: its leaps round and round, { from: [x, height], rest, arc, fly }: the seconds it sleeps before the leap, 0 to go
 *  straight on, how high it rises over the straight line to where the next leap starts, and its seconds in the air. */
export const leaperAt = (kind, { speed = 1, offset = 0 }, legs) => {
  const leaps = legs.map((l, i) => ({ ...l, to: legs[(i + 1) % legs.length].from, fly: l.fly / speed }));
  const { w, h } = moverOf(kind), loop = leaps.reduce((sum, l) => sum + l.rest + l.fly, 0);
  return (t) => {
    let at = (t + offset) % loop, i = 0; while (i < leaps.length - 1 && at >= leaps[i].rest + leaps[i].fly) at -= leaps[i].rest + leaps[i++].fly;
    const { from: [x, up], to: [tx, tup], rest, arc, fly } = leaps[i], side = Math.sign(tx - x), left = rest - at;
    if (left > 0) return { x, up, w, h, safe: true, phase: left > WAKE ? 'sleep' : 'wake', wake: Math.max(0, 1 - left / WAKE), turn: 0, side };
    const f = Math.min(1, -left / fly);
    const now = { x: x + (tx - x) * f, up: up + (tup - up) * f + 4 * arc * f * (1 - f) };
    return { ...now, w, h, parts: turned(now.x, now.up, w, h, f * Math.PI * 2 * side), phase: 'fly', wake: 1, turn: f * Math.PI * 2 * side, side, vx: (tx - x) / fly, vy: (up - tup - 4 * arc * (1 - 2 * f)) / fly };
  };
};
export const leaper = (kind, color) => (g, s, t) => {
  const look = moverOf(kind), fly = s.phase === 'fly', shake = fly ? 0 : s.wake, awake = Math.min(1, s.wake * 2.5);
  if (fly) for (const [k, d] of [[.25, .3], [.5, .55], [.75, .8]]) line(g, '#ffffff70', .04, -s.vx * .05, -look.h * (1 - k), -s.vx * (.08 + .07 * d), -look.h * (1 - k) - s.vy * .1);
  place(g, Math.sin(t * 71) * .06 * shake, -Math.abs(Math.sin(t * 37)) * .06 * shake, 1, () => {
    greyed(THINGS_GREY * (1 - awake), () => look.draw(g, color));
    eyes(g, look.eyes, awake);
  }, s.turn + Math.sin(t * 53) * .13 * shake, s.side, look.h / 2);
};
