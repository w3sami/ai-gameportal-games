// pantry: sizes, places and small helpers that its furniture and its enemies share
import { poly, ring } from '../props.js';

export const { sin, cos, PI, floor, min, max } = Math;
export const disc = (g, color, x, y, r, n = 10, from = PI / n) => { g.save(); g.translate(x, y); poly(g, color, ...ring(n, r, from)); g.restore(); };
// the corks explain the holes
export const CHEESE = { x: 8.55, r: .72 };
