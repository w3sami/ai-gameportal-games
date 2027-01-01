// sauna: sizes, places and small helpers that its furniture and its enemies share
import { poly, ring } from '../props.js';

export const mix = (a, b, k) => a + (b - a) * k;
export const clamp = (k) => Math.max(0, Math.min(1, k));
export const blob = (g, c, x, y, r, n = 8, from = .3, squash = 1) => { const p = ring(n, r, from); for (let i = 0; i < p.length; i += 2) { p[i] += x; p[i + 1] = y + p[i + 1] * squash; } poly(g, c, ...p); };

// ---- the round of the stove, in seconds from the moment the ladle leaves the pail
export const ROUND = 8;
export const beat = (t) => t % ROUND;
/** How angry the stove is, 0..1. */
export const temper = (t) => { const b = beat(t); return b < 1 ? 0 : b < 1.5 ? (b - 1) * 2 : b < 6 ? 1 : clamp(1 - (b - 6) * 1.6); };
export const PAIL = [8.98, 1.12];
export const HUB = [11.5, 11.1];
