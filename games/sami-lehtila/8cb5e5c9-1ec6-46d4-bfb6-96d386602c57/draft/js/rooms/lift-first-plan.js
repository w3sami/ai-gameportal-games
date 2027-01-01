// lift-first: sizes, places and small helpers that its furniture and its enemies share
import { poly, rect, shade } from '../props.js';

export const TAU = Math.PI * 2;
export const BRASS = '#d9a63c';
export const PLASTER = '#e4dfd3';
export const smooth = (f) => { const k = Math.max(0, Math.min(1, f)); return k * k * (3 - 2 * k); };
/** A movement that also knows how fast it goes, for the fall of whoever it hits. */
export const moving = (at) => (t) => { const a = at(t), b = at(t + .02); return { ...a, vx: (b.x - a.x) / .02, vy: (a.up - b.up) / .02 }; };
/** A block with a lit top and left edge and a dark right one. */
export const facet = (g, c, x, y, w, h, d = .06) => { rect(g, c, x, y, w, h); poly(g, shade(c, .25), x, y, x + w, y, x + w - d, y + d, x + d, y + d, x + d, y + h - d, x, y + h); poly(g, shade(c, -.28), x + w, y, x + w, y + h, x, y + h, x + d, y + h - d, x + w - d, y + h - d, x + w - d, y + d); };

// ---- the lift's shaft, which stays clear from floor to ceiling
export const SHAFT = [8.5, 11.5];

// ---- what one can stand on: [left end, height, width]
export const CABINET = [6, 2.6, 2];
export const MASKS = [.5, 4.9, 2.5];
export const LEFT = [5.9, 7.1, 2.15];
export const CATS = [.6, 9.3, 2.6];
export const COLUMN = [12.55, 2.4, 2];
export const SLAB = [14.75, 4.9, 2.3];
export const RIGHT = [11.95, 7.1, 2.15];
export const BONES = [15.7, 9.3, 2.5];

// ---- the vases: every level on the way down as [height, where it lands, the edge it
// leaves by], from the bracket to the floor. near: from where to where he stirs it, at any height
export const VASES = [
  { stops: [[9.5, 6.5, 7.12], [LEFT[1], 7.12, 5.5], [MASKS[1], 2.3, 3.25], [CABINET[1], 6.7, 5.55], [0, 5]], near: [3.6, 5.6] },
  { stops: [[9.5, 13.5, 12.88], [RIGHT[1], 12.88, 14.4], [SLAB[1], 15.7, 14.45], [COLUMN[1], 13.5, 14.95], [0, 15.4]], near: [12.1, 16.9] },
];
