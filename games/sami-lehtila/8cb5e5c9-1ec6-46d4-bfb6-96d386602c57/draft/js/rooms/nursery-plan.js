// nursery: sizes, places and small helpers that its furniture and its enemies share
import { poly, ring, shade } from '../props.js';

export const TAU = Math.PI * 2;
/** A flat box with a light top edge and a dark right side. */
export function slab(g, c, x, y, w, h, edge = .06) {
  poly(g, c, x, y, x + w, y, x + w, y + h, x, y + h);
  poly(g, shade(c, .35), x, y, x + w, y, x + w - edge, y + edge, x + edge, y + edge);
  poly(g, shade(c, -.25), x + w, y, x + w, y + h, x + w - edge, y + h - edge, x + w - edge, y + edge);
}
export const disc = (g, c, x, y, r, n = 10) => poly(g, c, ...ring(n, r, .3).map((v, i) => v + (i % 2 ? y : x)));
export const starPoints = (x, y, r) => Array.from({ length: 10 }, (_, i) => { const a = i * TAU / 10 - TAU / 4, k = i % 2 ? r * .45 : r; return [x + Math.cos(a) * k, y + Math.sin(a) * k]; }).flat();
/** The picture on a building block, about x, y. */
export const FIGURES = [
  (g, c, x, y, r) => poly(g, c, ...starPoints(x, y, r)),
  (g, c, x, y, r) => disc(g, c, x, y, r * .8),
  (g, c, x, y, r) => poly(g, c, x, y - r * .85, x + r * .9, y + r * .7, x - r * .9, y + r * .7),
  (g, c, x, y, r) => poly(g, c, x, y + r * .85, x - r * .9, y - r * .1, x - r * .5, y - r * .75, x, y - r * .3, x + r * .5, y - r * .75, x + r * .9, y - r * .1),
];
/** A building block `size` wide, 0,0 at its middle. */
export function block(g, c, size, figure) {
  const r = size / 2;
  slab(g, c, -r, -r, size, size, size * .1);
  poly(g, shade(c, .6), -r * .68, -r * .68, r * .68, -r * .68, r * .68, r * .68, -r * .68, r * .68);
  figure?.(g, shade(c, -.1), 0, 0, r * .55);
}

// ---- the bunk bed: left end, width, heights of the two mattresses
export const BED = { x: 2, w: 4.3, low: 1.7, high: 4.4 };

// ---- the railway: on the floor to the right, through the tunnel, along the shelf to
// the left. from, to: the middles of the tunnels, where the train goes out of sight
export const RAILS = { from: 6.95, to: 12.15, shelf: 7.1 };
export const TUNNEL = { half: .55, high: 1.25 };

// ---- the steps of big blocks
export const STEP = { x: 12.75, size: 1.25 };

// ---- the jack-in-the-box: its middle, half its width and its height
export const BOX = { x: 16.1, half: .55, high: 1 };

// ---- the shelf where the tower stands, and the tower's foot
export const LEDGE = { x: 14.3, w: 4.9, up: 4.9 };
export const TOWER = { x: 18.4, size: .75, blocks: 4 };
