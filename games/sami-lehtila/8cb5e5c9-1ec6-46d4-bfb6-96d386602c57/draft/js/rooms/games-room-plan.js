// games-room: sizes, places and small helpers that its furniture and its enemies share
import { poly, ring } from '../props.js';

export const TAU = Math.PI * 2;
export const disc = (g, c, x, y, r, n = 10, from = .3) => poly(g, c, ...ring(n, r, from).map((v, i) => v + (i % 2 ? y : x)));
/** The four suits of a pack of cards about x, y, r high to either side. */
export const SUITS = {
  heart: (g, c, x, y, r) => poly(g, c, x, y + r, x - r * .95, y - r * .15, x - r * .55, y - r * .85, x, y - r * .4, x + r * .55, y - r * .85, x + r * .95, y - r * .15),
  spade: (g, c, x, y, r) => { poly(g, c, x, y - r, x + r * .9, y + r * .15, x + r * .5, y + r * .6, x, y + r * .3, x - r * .5, y + r * .6, x - r * .9, y + r * .15); poly(g, c, x, y, x + r * .35, y + r, x - r * .35, y + r); },
  diamond: (g, c, x, y, r) => poly(g, c, x, y - r, x + r * .7, y, x, y + r, x - r * .7, y),
  club: (g, c, x, y, r) => { for (const [a, b] of [[0, -.45], [-.45, .15], [.45, .15]]) disc(g, c, x + a * r, y + b * r, r * .46, 7); poly(g, c, x, y - r * .2, x + r * .35, y + r, x - r * .35, y + r); },
};

// ---- the billiard table: left end, width, height of the cloth; r: a ball
export const TABLE = { x: 2.4, w: 5, up: 1.9, cushion: .25 };
export const R = .29;

// ---- the ball that leaves the table: from deep in its corner pocket, two wide hops past the
// fire to the foot of the pinball machine and back the same way, [x, height of its middle]
export const POCKET = { x: 7.28, half: .32, lip: 1.78, foot: 1.48 };
export const HOPS = [[POCKET.x, 1.55], [8.1, R], [10.5, R], [12.9, R], [10.5, R], [8.1, R], [POCKET.x, 1.55]];

// ---- the chess knight: the levels it leaps along, and from the last one straight to the first, [x, height]
export const LEAPS = [[2.35, 7.3], [5.5, 4.6], [8.95, 2.8], [9.55, 7]];

// ---- the dartboard over the fireplace; darts: where three stick in it
export const BOARD = { up: 5.55, r: .98, darts: [[-.12, .1], [.38, -.32], [-.42, -.42]] };
export const CABINET = { x: 8.7, w: 2.6, up: 4.35, top: 7 };

// ---- the pinball machine, as tall as the room. LANE: where the ball is shot up
export const PIN = { x: 13.2, w: 4.8, low: 1.5, top: 9.4 };
export const LANE = 17.45;
// left end, width and height of each flipper; side 1 hangs by its left end; bounce: how high it throws him
export const FLIPPERS = [
  { x: 13.85, w: 1.3, up: 2.6, side: 1, bounce: 4 }, { x: 15.7, w: 1.3, up: 2.6, side: -1, bounce: 4 },
  { x: 13.85, w: 1.3, up: 5, side: 1, bounce: 4 }, { x: 15.7, w: 1.3, up: 6.9, side: -1, bounce: 3.4 },
];
export const BUMPERS = [[14.35, 7.85], [15.35, 4.15], [16.45, 5.35]];
/** The way of the steel ball: where to, seconds, how high it rises over the straight
 *  line, and the flipper (f) or bumper (b) it meets there. */
export const START = [LANE, 2.1], PULL = .8;
const LEGS = [
  { to: [LANE, 8.35], time: .4, arc: 0 }, { to: [15.75, 8.8], time: .3, arc: .22 }, { to: [14.65, 8.2], time: .3, arc: .1, b: 0 },
  { to: [16.2, 7.18], time: .55, arc: .5, f: 3 }, { to: [14.7, 5.28], time: .7, arc: .7, f: 2 }, { to: [15.4, 4.75], time: .4, arc: .55, b: 1 },
  { to: [16.2, 2.88], time: .6, arc: .3, f: 1 }, { to: [16.2, 4.95], time: .35, arc: .1, b: 2 }, { to: [14.75, 2.88], time: .6, arc: .4, f: 0 },
  { to: [15.42, 1.75], time: .7, arc: 1.3 },
];
let sum = 0, from = START;
export const PATH = LEGS.map((l) => { const leg = { ...l, from, start: sum }; sum += l.time; from = l.to; return leg; });
export const FLIGHT = sum, BACK = .5;
/** Seconds into the round of the steel ball, which waits `wait` seconds in its lane first. */
export const roundOf = (t, wait) => t % (wait + FLIGHT + BACK) - wait;
/** Seconds since the ball last met flipper or bumper i. */
export function sinceMet(t, wait, kind, i) {
  const s = roundOf(t, wait), leg = PATH.find((l) => l[kind] === i), d = s - leg.start - leg.time;
  return d < 0 ? 99 : d;
}
