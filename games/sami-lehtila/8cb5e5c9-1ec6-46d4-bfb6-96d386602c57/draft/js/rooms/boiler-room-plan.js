// boiler room: sizes, places and small helpers that its furniture and its enemies share
import { poly, ring } from '../props.js';

export const clamp = (k) => Math.max(0, Math.min(1, k));
export const smooth = (f) => { const k = clamp(f); return k * k * (3 - 2 * k); };
export const mix = (a, b, k) => a + (b - a) * k;
export const blob = (g, c, x, y, r, n = 8, from = .3) => poly(g, c, ...ring(n, r, from).map((v, i) => v + (i % 2 ? y : x)));
export const IRON = '#3d7378', DARK = '#22282e', BRASS = '#d9a03a', STEEL = '#aab4bd', RED = '#cc3b30';

// ---- the round of the boiler. It has ten beats, however many seconds it takes.
export const BEATS = 10, BLOW = 7.3, CALM = 8.9;
export const beat = (t, round) => (t / round % 1) * BEATS;
/** The pressure at a beat, 0..1: it climbs, trembles at the top and falls when the valve blows. */
export const pressure = (b) => (b < 6.6 ? .08 + .92 * (b / 6.6) ** 1.25 : b < BLOW ? 1 : b < CALM ? mix(1, .08, (b - BLOW) / (CALM - BLOW)) : .08);

// ---- where things are
export const BOILER = { x: 7.4, w: 5.2, h: 4.5 };
// What floats, by its left end, its width and the height one stands at. The jumps came
// first: coal, hatch and boiler from the floor, the rest from the boiler or each other.
export const COAL = { x: 3.9, w: 2, up: 2.2 };
export const LEVELS = { leftWheel: { x: 1.3, w: 2.2, up: 4.9 }, leftHatch: { x: 4.8, w: 2.1, up: 7.2 }, topWheel: { x: 8.8, w: 2.4, up: 9.2 }, rightHatch: { x: 15.1, w: 2.2, up: 2.4 }, rightWheel: { x: 14.7, w: 2.2, up: 7 } };
/** The steam of the valve stops under the top wheel. */
export const STEAM_TOP = 8.35;

/** The pipes run in the wall and nobody stands on them: r half their thickness, and the
 *  corners of each from the boiler to the ceiling. */
export const PIPES = { r: .25, ways: [[[7.9, 4.3], [7.9, 5.9], [4.4, 5.9], [4.4, 11.5]], [[12.1, 4.3], [12.1, 5.9], [14, 5.9], [14, 8.65], [18.1, 8.65], [18.1, 11.5]]] };
const legs = (way) => way.slice(1).map(([x, up], i) => { const [x0, u0] = way[i], long = Math.hypot(x - x0, up - u0); return { x: x0, up: u0, dx: (x - x0) / long, du: (up - u0) / long, long }; });
const LEGS = PIPES.ways.map(legs);
/** The point `d` tiles along pipe n, and the direction of the pipe there. */
export const pipeAt = (n, d) => {
  let left = d; const l = LEGS[n].find((q) => left <= q.long || ((left -= q.long), false)) ?? LEGS[n].at(-1);
  return { x: l.x + l.dx * left, up: l.up + l.du * left, dx: l.dx, du: l.du };
};
/** The ash hatch hangs from its upper edge on the boiler's right side. */
export const HATCH = { x: 12.6, up: 1.55, long: 1.25 };
/** Where the embers of the hatch burn out, on the floor. Past 20 is the workshop. */
export const EMBER_END = 31.5;
