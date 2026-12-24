// potato cellar: sizes, places and small helpers that its furniture and its enemies share
import { poly, ring } from '../props.js';

export const clamp = (k, a = 0, b = 1) => Math.max(a, Math.min(b, k));
export const smooth = (f) => { const k = clamp(f); return k * k * (3 - 2 * k); };
export const mix = (a, b, k) => a + (b - a) * k;
export const blob = (g, c, x, y, r, n = 8, from = .3) => poly(g, c, ...ring(n, r, from).map((v, i) => v + (i % 2 ? y : x)));
export const WOOD = '#a5763f', DARK = '#3b2616', SOIL = '#5a3a24', IRON = '#4b555c', JUTE = '#c2a26a', SPUD = '#c98f45', SPROUT = '#b7e04a';

/** The two bins; `roots`: where a sprout grows out of each, from the bin's left end. */
export const BINS = [{ x: 2.1, w: 2.9, h: 2.2, roots: [.5, 1.45, 2.4] }, { x: 12.8, w: 3.4, h: 2.7, roots: [.6, 1.7, 2.8] }];
export const BOARDS = .95; // the height of a bin's front boards, over which the sprouts look out
export const BARROW = { x: 5.4, w: 2.3, h: 1.6 };
export const SACKS = { x: 9.1, w: 2.4, h: 2.5 };
export const LEFT = { x: 1.9, w: 3, up: 7.3 };
export const RIGHT = { x: 16.6, w: 2.5, up: 5.2 };
export const LOFT = { x: 14.4, w: 3.6, up: 7.6 };
/** The sloping plank: `n` treads, each `tread` wide and `drop` lower than the one to its right. */
export const RAMP = { x: 7.4, n: 7, tread: 1, drop: .4 };
export const treadUp = (i) => LOFT.up - RAMP.drop * (RAMP.n - i); // i counts from the left
/** Where the onions hang from. */
export const BRAID = { x: 6.1, up: 11.1, long: 2.9 };

// ---- the big potato's round: grows on the loft, shivers, bumps down the plank, lands in the barrow
export const GROWS = 1.1, SHIVERS = .7, STARTS = 15.3, BUMP = .34, FALLS = .55, MASHED = .7;
export const LANDS = GROWS + SHIVERS + BUMP * (RAMP.n + 1) + FALLS;
