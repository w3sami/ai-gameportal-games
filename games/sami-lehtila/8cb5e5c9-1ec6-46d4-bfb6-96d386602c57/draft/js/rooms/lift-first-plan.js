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

// ---- the lift boy's glass case and the two heights it stops at
export const CASE = { x: 4.4, half: 1, base: .3, tall: 2.95, stops: [0, 4.9], top: 9.3 };

// ---- what one can stand on: [left end, height, width]
export const CABINET = [6, 2.6, 2];
export const MASKS = [.5, 4.9, 2.5];
export const LEFT = [5.9, 7.1, 2.15];
export const CATS = [.6, 9.3, 2.6];
export const COLUMN = [12.55, 2.4, 2];
export const SLAB = [14.75, 4.9, 2.3];
export const RIGHT = [11.95, 7.1, 2.15];
export const BONES = [15.7, 9.3, 2.5];

// ---- the vases: middle of the bracket, its height, the way it falls and what it lands on
export const VASES = [{ x: 6.5, up: 9.5, way: 1, over: LEFT[1], offset: 0 }, { x: 13.5, up: 9.5, way: -1, over: RIGHT[1], offset: 3.1 }];
