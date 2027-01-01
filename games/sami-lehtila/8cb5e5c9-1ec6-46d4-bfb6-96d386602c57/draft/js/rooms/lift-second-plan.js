// lift-second: sizes, places and small helpers that its furniture and its enemies share
import { line, poly, rect, ring, shade } from '../props.js';

export const TAU = Math.PI * 2;
export const BRASS = '#d9a63c', IRON = '#5b6672', DARK = '#262b33', RED = '#c8412f';
export const smooth = (f) => { const k = Math.max(0, Math.min(1, f)); return k * k * (3 - 2 * k); };
/** A movement that also knows how fast it goes, for the fall of whoever it hits. */
export const moving = (at) => (t) => { const a = at(t), b = at(t + .02); return { ...a, vx: (b.x - a.x) / .02, vy: (a.up - b.up) / .02 }; };
/** A block with a lit top and left edge and a dark right one. */
export const facet = (g, c, x, y, w, h, d = .06) => { rect(g, c, x, y, w, h); poly(g, shade(c, .25), x, y, x + w, y, x + w - d, y + d, x + d, y + d, x + d, y + h - d, x, y + h); poly(g, shade(c, -.28), x + w, y, x + w, y + h, x, y + h, x + d, y + h - d, x + w - d, y + h - d, x + w - d, y + d); };
/** A round thing of n corners about x, y. */
export const disc = (g, c, x, y, r, n = 12, from = 0) => poly(g, c, ...ring(n, r, from).map((v, i) => v + (i % 2 ? y : x)));

// ---- the lift's shaft, which stays clear from floor to ceiling
export const SHAFT = [8.5, 11.5];

// ---- cogwheels. All have teeth of one size, so any two of them fit together.
// x, up: the middle; n: teeth; the radius of the meeting line follows from them
export const TOOTH = .1;
export const radius = (n) => n * .07;
const wheel = (x, top, n, turn) => ({ x, n, r: radius(n), up: top - radius(n) - TOOTH, top, turn });
export const SMALL = wheel(1.75, 4.8, 12, -.9);
export const BIG = wheel(4.4, 7.5, 20, -.5);
export const RIGHT = wheel(14.7, 5.05, 15, .7);
export const FAR = wheel(18.7, 7.45, 12, -.8);
/** The little one that runs round the big one. */
export const RUNNER = { n: 6, r: radius(6), far: radius(26) };
/** How far on either side of its middle one can stand on a wheel. */
export const standing = (w) => (w.r + TOOTH) * .66;
/** A cogwheel about 0,0 with n teeth, a tooth pointing to the angle `a`. */
export function cog(g, n, a, c, spokes = 5) {
  const r = radius(n), p = [], s = TAU / n;
  for (let i = 0; i < n; i++) for (const [k, q] of [[-.3, -1], [-.17, 1], [.17, 1], [.3, -1]]) p.push(Math.cos(a + (i + k) * s) * (r + q * TOOTH), Math.sin(a + (i + k) * s) * (r + q * TOOTH));
  g.save(); g.translate(.05, .06); poly(g, shade(c, -.5), ...p); g.restore(); poly(g, c, ...p);
  if (n < 9) return;
  const rim = r - .24, hub = Math.min(.34, r * .3);
  disc(g, shade(c, .3), 0, 0, r - .13, 24, a); disc(g, c, .02, .03, r - .15, 24, a); disc(g, shade(c, -.6), 0, 0, rim, 20, a);
  for (let i = 0; i < spokes; i++) { const b = a + i * TAU / spokes, x = Math.cos(b), y = Math.sin(b); line(g, shade(c, -.2), .2, 0, 0, x * (rim + .03), y * (rim + .03)); line(g, shade(c, .15), .09, 0, 0, x * (rim + .03), y * (rim + .03)); }
  disc(g, shade(c, -.25), 0, 0, hub, 10, a); disc(g, shade(c, .25), -.02, -.02, hub * .72, 10, a); disc(g, DARK, 0, 0, hub * .3, 6, a);
}

// ---- the counterweights, one on either side of the shaft on the two ends of one
// rope: x of the rails, the height they stop at below and above, and the pulleys
export const WEIGHTS = { left: 7.4, right: 12.6, low: .45, high: 8.65, w: 1.16, h: 1.55, pulley: 10.72, r: .36 };

// ---- the hub the torn cable whirls round, over who crouches on the wheel below and under who stands on the beam above
export const HUB = { x: 14.7, up: 8.08 };
// ---- where the spanner turns cartwheels: its left end at the start, its length, the turns
export const SPANNER = { x: 2.65, long: 1.2, turns: 2 };

// ---- what else one can stand on: [left end, height, width]
export const WINCH = [3.9, 2.3, 2.6];
export const STEP_LEFT = [6.72, 4.9, 1.36];
export const OILS = [.4, 9.7, 2.4];
export const RELAYS = [13.6, 2.45, 2.3];
export const STEP_RIGHT = [11.94, 7.3, 1.36];
export const BEAM = [13.5, 9.75, 2.4];
