// The key that does something where he stands, shown as a small button with an arrow on it
// that floats over his head: up or down at the main switch, at the lift's call buttons and
// in its car. It shows only where pressing the key works.
import { ITEMS, reaches } from './items.js';
import { LIFT } from './house.js';
import { atLift, carHere } from './player.js';
import { place, poly, rect } from './paint.js';

const SIZE = .8, OVER = 3.15, HIGH = 3.45, APART = .92; // tiles from his feet to the middle of the button; HIGH clears the match's bar
const FADE = 6, FOLLOW = 14; // a second: how fast it comes and goes, and how closely it keeps up with him
const LAMPS = LIFT.x + 2.1; // left edge of the car's floor lamps, which the buttons leave in sight
/** The ways worth pressing at p: -1 for up, 1 for down, side by side in this order. */
export function hintsFor(p, world) {
  const { items, lift } = world, lever = ITEMS.find((it) => it.lever && reaches(it, p));
  if (lever) return [items.has(lever.id) ? 1 : -1];
  // a jump does not take him off his floor
  const floor = LIFT.stops.find((y) => p.y < y + .3 && p.y > y - 3);
  if (!items.has('power') || floor === undefined || lift.riding || !atLift(p)) return [];
  if (!carHere(floor, lift)) return lift.target === floor ? [] : [-1];
  // up shows on the second floor too, where it only makes the top button spark
  const i = LIFT.stops.indexOf(floor);
  return p.x < LIFT.x + LIFT.w ? [i > 0 && -1, i < LIFT.stops.length - 1 && 1].filter(Boolean) : [];
}
function key(g, way, t) {
  const nod = Math.max(0, Math.sin(t * 3.2)) ** 3 * .09;
  g.translate(0, nod);
  poly(g, '#11151c', -.5, -.38, -.38, -.5, .38, -.5, .5, -.38, .5, .5, .38, .6, -.38, .6, -.5, .5);
  poly(g, '#5b6672', -.44, -.34, -.34, -.44, .34, -.44, .44, -.34, .44, .34, .34, .44, -.34, .44, -.44, .34); rect(g, '#8d99a5', -.34, -.44, .68, .06);
  g.scale(1, way);
  poly(g, '#eef3f7', 0, .3, .28, .02, .1, .02, .1, -.28, -.1, -.28, -.1, .02, -.28, .02);
}
const shown = { ways: [], a: 0, x: 0, y: 0, t: 0 };
/** Draws them over him, a little behind his moves. `off`: he has just been hurt. */
export function drawHints(g, X, Y, S, p, world, t, off) {
  const ways = off ? [] : hintsFor(p, world), dt = Math.max(0, Math.min(.1, t - shown.t)), y = p.y - (world.burn > 0 ? HIGH : OVER);
  shown.t = t; shown.a = Math.max(0, Math.min(1, shown.a + (ways.length ? dt : -dt) * FADE));
  if (ways.length) shown.ways = ways;
  if (!shown.a || Math.hypot(p.x - shown.x, y - shown.y) > 4) Object.assign(shown, { x: p.x, y });
  const k = 1 - Math.exp(-FOLLOW * dt); shown.x += (p.x - shown.x) * k; shown.y += (y - shown.y) * k;
  if (!shown.a) return;
  const half = (shown.ways.length - 1) / 2 * APART, inShaft = p.x > LIFT.x && p.x < LIFT.x + LIFT.w;
  const x = inShaft ? Math.min(shown.x, LAMPS - half - SIZE / 2) : shown.x;
  shown.ways.forEach((way, i) => { g.globalAlpha = shown.a; place(g, X(x - half + i * APART), Y(shown.y), S * SIZE, () => key(g, way, t)); });
  g.globalAlpha = 1;
}
