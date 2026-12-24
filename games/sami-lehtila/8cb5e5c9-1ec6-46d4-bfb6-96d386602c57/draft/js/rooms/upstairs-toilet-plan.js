// upstairs-toilet: sizes, places and small helpers that its furniture and its enemies share
import { along } from '../motion.js';
import { poly, rect, ring, shade } from '../props.js';

export const TAU = Math.PI * 2;
export const GOLD = '#d9a93c';
export const CHINA = '#e6e4ea';
export const disc = (g, c, x, y, r, n = 10, from = .3) => poly(g, c, ...ring(n, r, from).map((v, i) => v + (i % 2 ? y : x)));
/** A gilded bar, light above and dark below. */
export const bar = (g, x, y, w, h, c = GOLD) => { rect(g, shade(c, -.3), x, y, w, h); rect(g, c, x, y, w, h * .65); rect(g, shade(c, .45), x, y, w, h * .25); };
/** A gilded post, light on its left. */
export const post = (g, x, y, w, h, c = GOLD) => { rect(g, shade(c, -.3), x, y, w, h); rect(g, c, x, y, w * .65, h); rect(g, shade(c, .4), x + w * .12, y, w * .18, h); };

// ---- the throne, in the middle of the room: two steps, the pot, the cistern and the canopy
export const MID = 10;
export const STEPS = [{ w: 7.4, up: .45 }, { w: 5.6, up: .9 }];
export const RIM = 2.5;
export const SEAT = 2.3;
export const TANK = { w: 3.4, up: 5.2, h: 1.45 };
export const CANOPY = { w: 4.8, up: 7.9 };

// ---- one round of the pot: the lid rests, opens, gapes, claps three times and then
// the pot flushes. `beat.rest` is set by the room's slider
export const beat = { rest: 1.6 };
const OPEN = .5, GAPE = 1.2, CLAP = 1;
export const RUN = 1.35, SUCK = 1.5;
const CLAPS = [[0, 1], [.13, 0], [.36, .6], [.48, 0], [.7, .4], [.8, 0], [1, 0]];
/** What the pot does at time t: phase, f: how far that is 0..1, k: how open the lid is. */
export function potAt(t) {
  let s = t % (beat.rest + OPEN + GAPE + CLAP + RUN + SUCK);
  for (const [phase, long] of [['rest', beat.rest], ['open', OPEN], ['gape', GAPE], ['clap', CLAP], ['run', RUN], ['suck', SUCK]]) {
    if (s < long) return { phase, s, f: s / long, k: phase === 'open' ? s / long : phase === 'gape' ? 1 : phase === 'clap' ? along(s, CLAPS) : 0 };
    s -= long;
  }
  return { phase: 'rest', s: 0, f: 0, k: 0 };
}
export const DRAIN = 15.9;

// ---- the shelves on the left and the paper that has rolled along the wall
export const BASIN = { x: 2.2, w: 2.2, h: 2.4 };
export const SHELF = { x: 2, w: 2.9, up: 4.9 };
export const HIGH = { x: 2, w: 2.5, up: 8.4 };
export const HAMMOCK = { x: 5.2, w: 1.7, up: 7.3 };
export const NOZZLE = [4.75, 5.95];
export const RACK = { x: 13.9, w: 1.4, h: 2.1 };
export const ROPE = { x: 17.2, top: 10, knots: [2.4, 4.9, 7.4] };
export const ATTIC = { x: 13.9, w: 2.3, up: 9.3 };
