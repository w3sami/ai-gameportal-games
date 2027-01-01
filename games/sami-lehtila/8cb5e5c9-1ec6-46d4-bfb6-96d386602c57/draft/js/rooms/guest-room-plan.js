// guest room: sizes, places and small helpers that its furniture and its enemies share
import { poly, ring, shade } from '../props.js';

export const OAK = '#8a5f3c', BRASS = '#dcae4c', LINEN = '#f0e8d6', LEATHER = '#a8623a';
/** A flat box with a light top edge and a dark right side. */
export function slab(g, c, x, y, w, h, edge = .06) {
  poly(g, c, x, y, x + w, y, x + w, y + h, x, y + h);
  poly(g, shade(c, .3), x, y, x + w, y, x + w - edge, y + edge, x + edge, y + edge);
  poly(g, shade(c, -.25), x + w, y, x + w, y + h, x + w - edge, y + h - edge, x + w - edge, y + edge);
}
export const disc = (g, c, x, y, r, n = 10, flat = 1) => poly(g, c, ...ring(n, r, .3).map((v, i) => (i % 2 ? y + v * flat : x + v)));
export const clamp = (k) => Math.max(0, Math.min(1, k));
export const smooth = (f) => { const k = clamp(f); return k * k * (3 - 2 * k); };

// ---- the folding bed: its hinge is at x, up, beside the board that it folds against.
// The rail under the mattress stays where it is, and is what one stands on
export const BED = { x: 4.5, w: 4.2, up: 1.5 };
export const NIGHTSTAND = { x: 1.9, w: 1.45, up: 1.6 };
export const DRESSER = { x: 9.5, w: 2.5, up: 2.2 };
export const WARDROBE = { x: 12.7, w: 2.6, up: 4.8 };
// ---- the suitcase that bites lies on a trunk: `low` is its bottom, `up` its top
export const LUGGAGE = { x: 15.6, w: 2, low: 1.5, up: 2.4 };
// ---- what floats: left end, width and the height one stands at. The way up goes from
// the dressing table or the suitcase to the wardrobe, and from there right to the case or left to
// the bolster and the topper
export const CASE = { x: 16.6, w: 2, up: 7.2 };
export const BOLSTER = { x: 10.2, w: 2.3, up: 7.3 }, TOPPER = { x: 5, w: 1.9, up: 7 };
