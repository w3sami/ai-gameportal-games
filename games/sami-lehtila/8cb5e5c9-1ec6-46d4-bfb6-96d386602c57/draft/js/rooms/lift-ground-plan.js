// lift-ground: sizes, places and small helpers that its furniture and its enemies share
import { poly, rect, ring, shade } from '../props.js';

export const TAU = Math.PI * 2;
export const BRASS = '#dba53a';
/** A block with a lit top and left edge and a dark right one. */
export const facet = (g, c, x, y, w, h, d = .06) => { rect(g, c, x, y, w, h); poly(g, shade(c, .25), x, y, x + w, y, x + w - d, y + d, x + d, y + d, x + d, y + h - d, x, y + h); poly(g, shade(c, -.28), x + w, y, x + w, y + h, x, y + h, x + d, y + h - d, x + w - d, y + h - d, x + w - d, y + d); };
/** A round thing of n corners about x, y. */
export const disc = (g, c, x, y, r, n = 10, from = 0) => { g.save(); g.translate(x, y); poly(g, c, ...ring(n, r, from)); g.restore(); };

// ---- the lift's shaft, which stays clear from floor to ceiling
export const SHAFT = [8.5, 11.5];

// ---- what one can stand on: [left end, height, width]
export const SIDEBOARD = [4.3, 2.3, 3.6];
export const KEEPSAKES = [5.2, 4.9, 2.7];
export const POLE = [1.75, 4.9, 1.7];
export const PRESENTS = [.9, 7.7, 2.5];
export const SURFBOARD = [4.6, 9.4, 3];
export const PILE = [15, 2.3, 2.8];
export const WARDROBE = [14.9, 4.8, 3];
export const PALM = [11.95, 7, 2.5];
export const SKIS = [15.4, 9, 4.35];

// ---- the way of the mask: from x to x, and the height of its middle. Its chin goes over who
// crouches on the pole or the keepsakes, and its brow stays under who stands on the presents
export const DRIFT = [.8, 7.4, 6.96];

// ---- the bags that bite. x, up: where it sits; land: the height it bites at; far: how
// far from x its teeth reach; near: how close he may come; wake: how far off it
// opens its eyes, and below: from how far below; size; strap: what it is tied to
export const CASE = { x: 16.4, up: 0, land: 0, far: 2.15, near: 2.3, wake: 4, below: .5, size: 1, color: '#e8622a', strap: [16.4, .6] };
// it sits at the far end of the skis and guards what lies on them: only the end by the
// palm is out of its reach, and it is awake as soon as he is on the palm
export const SATCHEL = { x: 19, up: SKIS[1], land: SKIS[1], far: 2.45, near: 2.6, wake: 6.4, below: 2.5, size: .82, color: '#8a4fe0', strap: null };
