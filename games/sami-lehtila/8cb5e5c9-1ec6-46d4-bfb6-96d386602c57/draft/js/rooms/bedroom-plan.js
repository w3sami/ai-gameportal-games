// bedroom: sizes, places and small helpers that its furniture and its enemies share
import { poly, ring, shade } from '../props.js';

export const TAU = Math.PI * 2;
export const GOLD = '#e0b04a', WALNUT = '#7d4f35';
/** A flat box with a light top edge and a dark right side. */
export function slab(g, c, x, y, w, h, edge = .06) {
  poly(g, c, x, y, x + w, y, x + w, y + h, x, y + h);
  poly(g, shade(c, .3), x, y, x + w, y, x + w - edge, y + edge, x + edge, y + edge);
  poly(g, shade(c, -.25), x + w, y, x + w, y + h, x + w - edge, y + h - edge, x + w - edge, y + edge);
}
export const disc = (g, c, x, y, r, n = 10, flat = 1) => poly(g, c, ...ring(n, r, .3).map((v, i) => (i % 2 ? y + v * flat : x + v)));
export function feather(g, c, size) {
  poly(g, c, -size, 0, -size * .4, -size * .34, size * .5, -size * .3, size, 0, size * .3, size * .28, -size * .5, size * .22);
  poly(g, shade(c, -.2), -size * 1.35, .012, size * .8, -.012, size * .8, .012, -size * 1.35, .035);
}
export const smooth = (f) => { const k = Math.max(0, Math.min(1, f)); return k * k * (3 - 2 * k); };

// ---- the four-poster: left end, width, top of the mattress and of the canopy. The
// mattress throws him `bounce` tiles up, which is just over the canopy
// once he has fallen `drop` tiles: a jump from the floor leaves him standing on it
export const BED = { x: 2, w: 5, up: 1.7, roof: 6.3, bounce: 5.5, drop: 2 };
// ---- the bedside table with the glass, and the chest of drawers with the goldfish
export const STAND = { x: 7.4, w: 1.3, up: 1.9 };
export const GLASS = { x: STAND.x + .65, high: 1 };
export const CHEST = { x: 9, w: 2.8, up: 2.5 };
