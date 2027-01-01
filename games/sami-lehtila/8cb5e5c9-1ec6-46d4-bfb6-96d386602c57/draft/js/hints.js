// The key that does something where he stands, shown as a small button with an arrow on it
// that floats over his head: up or down at the main switch, at the lift's call buttons and
// in its car, up at the library's big books and at an opening to behind a wall, down at a bed and at a lock in the floor he has the key of and at the shut lid of a manhole. It shows only where pressing the key works.
// Up with a picture of the thing beside it is a deed done anywhere in the room, such as the television's.
// On a level that teaches it, down and jump side by side, every time he stands on it.
// On the skateboard at the east eaves, jump twice and then left: so he gets off it before it takes him over the edge.
// Who plays with a controller sees its buttons (`pad`).
// While a room asks for a dance (dance.js) the keys of the move are there instead, those already done dimmer.
import { ITEMS, reaches } from './items.js';
import { BOOKS, LIFT } from './house.js';
import { HALF, atLift, carHere, onewaysAt } from './player.js';
import { openingAt } from './behind.js';
import { deedAt, pressAt } from './danger.js';
import { icon, isCarried } from './carried.js';
import { lockAt } from './byhand.js';
import { restAt } from './rest.js';
import { askedOf } from './dance.js';
import { place, poly, rect } from './paint.js';

const SIZE = .8, OVER = 3.15, HIGH = 3.45, APART = .92; // tiles from his feet to the middle of the button; HIGH clears the match's bar
const FADE = 6, FOLLOW = 14; // a second: how fast it comes and goes, and how closely it keeps up with him
const LAMPS = LIFT.x + 2.1; // left edge of the car's floor lamps, which the buttons leave in sight
const LEAP = { x: 197.1, y: -44.2, w: 14.5, h: 9.2 }; // where the skateboard has to be left, in the house's places (Sami 1.1.2027)
/** Is he on the skateboard, or in the air by it, where it has to be left? */
export const isLeaving = (p) => (p.board?.on || p.board?.over) && p.x > LEAP.x && p.x < LEAP.x + LEAP.w && p.y > LEAP.y && p.y < LEAP.y + LEAP.h;
/** Does he stand on a level that teaches to drop through it (kit.js, `teach`)? */
const isTaught = (p) => p.ground && p.thin && onewaysAt(p.x).some((o) => o.teach && Math.abs(o.y - p.y) < .03 && p.x + HALF > o.x && p.x - HALF < o.x + o.w);
/** The keys worth pressing at p, side by side in this order: -1 for up, 1 for down, or { k, a, beat } of a dance: the key, how
 *  strongly it is seen and how lately the beat was, 1..0. { icon } is a picture of what he carries. */
export function hintsFor(p, world, t) {
  const ask = p.dance?.ask ?? askedOf(p, t);
  if (ask) return p.dance?.hit ? [] : ask.keys.map((k, i) => ({ k, a: i < (p.dance?.done ?? 0) ? .3 : t < ask.from ? .55 : 1, beat: i === (p.dance?.done ?? 0) && t >= ask.from ? 1 - (t - ask.from) / (ask.beat ?? .5) % 1 : 0 }));
  // the one to press now is the brightest: a jump on the ground, another in the air, and left, which works only after them
  if (isLeaving(p)) { const now = p.ground ? 0 : p.board.spent ? 2 : 1; return ['jump', 'jump', 'left'].map((k, i) => (i === now ? { k, beat: 1 - t / .6 % 1 } : { k, a: i < now ? .3 : .45 })); }
  const { items, lift } = world, lever = ITEMS.find((it) => it.lever && reaches(it, p));
  if (lever) return [items.has(lever.id) ? 1 : -1];
  if (lockAt(p, world)) return [1];
  if (!world.open.has('passage') && !p.ladder && BOOKS.some((b) => Math.abs(p.x - b.x) < .9 && Math.abs(p.y - b.y) < .1)) return [-1];
  if (openingAt(p, t) || pressAt(p)) return [-1];
  const deed = deedAt(p, items);
  if (deed) return [-1, { icon: deed.needs.find(isCarried) }];
  if (restAt(p)) return [1];
  if (isTaught(p)) return ['down', 'jump'].map((k) => ({ k, beat: 1 - t / 1.2 % 1 }));
  // a jump does not take him off his floor
  const floor = LIFT.stops.find((y) => p.y < y + .3 && p.y > y - 3);
  if (!items.has('power') || floor === undefined || lift.riding || !atLift(p)) return [];
  if (!carHere(floor, lift)) return lift.target === floor ? [] : [-1];
  // up shows on the second floor too, where it only makes the top button spark
  const i = LIFT.stops.indexOf(floor);
  return p.x < LIFT.x + LIFT.w ? [i > 0 && -1, i < LIFT.stops.length - 1 && 1].filter(Boolean) : [];
}
const TURN = { up: Math.PI, down: 0, left: Math.PI / 2, right: -Math.PI / 2 };
/** on: does he play with a controller, jump: the name of its button for a jump (input.js, `padNow`). */
export const pad = { on: false, jump: 'A' };
const ROUND = Array.from({ length: 20 }, (_, i) => [Math.cos(i * Math.PI / 10), Math.sin(i * Math.PI / 10)]), FACES = { A: '#7ee06a', B: '#ff7a6b', X: '#6fb4ff', Y: '#ffd24a' };
const round = (g, color, r, y = 0) => poly(g, color, ...ROUND.flatMap(([a, b]) => [a * r, b * r + y]));
/** One button: way is as hintsFor gives it. */
export function key(g, way, t) {
  const { k, beat = 0 } = way;
  if (k) g.scale(1 + beat ** 3 * .22, 1 + beat ** 3 * .22); else g.translate(0, Math.max(0, Math.sin(t * 3.2)) ** 3 * .09);
  if (pad.on) {
    round(g, '#11151c', .5, .06); round(g, '#11151c', .5); round(g, '#8d99a5', .44, -.02); round(g, '#5b6672', .44, .03);
    if (k === 'jump') { g.fillStyle = FACES[pad.jump] ?? '#eef3f7'; g.font = `800 ${pad.jump.length > 1 ? .4 : .66}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(pad.jump, 0, .05); return; }
  } else {
  poly(g, '#11151c', -.5, -.38, -.38, -.5, .38, -.5, .5, -.38, .5, .5, .38, .6, -.38, .6, -.5, .5);
  poly(g, '#5b6672', -.44, -.34, -.34, -.44, .34, -.44, .44, -.34, .44, .34, .34, .44, -.34, .44, -.44, .34); rect(g, '#8d99a5', -.34, -.44, .68, .06);
  }
  if (k === 'jump') { poly(g, '#eef3f7', -.32, .02, -.22, .02, -.22, .16, .22, .16, .22, .02, .32, .02, .32, .27, -.32, .27); return; } // the space bar's sign
  if (k) g.rotate(TURN[k]); else g.scale(1, way);
  poly(g, '#eef3f7', 0, .3, .28, .02, .1, .02, .1, -.28, -.1, -.28, -.1, .02, -.28, .02);
}
const shown = { ways: [], a: 0, x: 0, y: 0, t: 0 };
/** Draws them over him, a little behind his moves. `off`: he has just been hurt. */
export function drawHints(g, X, Y, S, p, world, t, off) {
  const ways = off ? [] : hintsFor(p, world, t), dt = Math.max(0, Math.min(.1, t - shown.t)), y = p.y - (world.burn > 0 ? HIGH : OVER);
  shown.t = t; shown.a = Math.max(0, Math.min(1, shown.a + (ways.length ? dt : -dt) * FADE));
  if (ways.length) shown.ways = ways;
  if (!shown.a || Math.hypot(p.x - shown.x, y - shown.y) > 4) Object.assign(shown, { x: p.x, y });
  const k = 1 - Math.exp(-FOLLOW * dt); shown.x += (p.x - shown.x) * k; shown.y += (y - shown.y) * k;
  if (!shown.a) return;
  const half = (shown.ways.length - 1) / 2 * APART, inShaft = p.x > LIFT.x && p.x < LIFT.x + LIFT.w;
  const x = inShaft ? Math.min(shown.x, LAMPS - half - SIZE / 2) : shown.x;
  shown.ways.forEach((way, i) => { g.globalAlpha = shown.a * (way.a ?? 1); const at = X(x - half + i * APART); if (way.icon) icon(g, way.icon, at, Y(shown.y), S * SIZE, t, 1); else place(g, at, Y(shown.y), S * SIZE, () => key(g, way, t)); });
  g.globalAlpha = 1;
}
