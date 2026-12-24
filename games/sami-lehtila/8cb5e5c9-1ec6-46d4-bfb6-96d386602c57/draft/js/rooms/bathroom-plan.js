// bathroom: sizes, places and small helpers that its furniture and its enemies share
import { poly, ring } from '../props.js';

export const mix = (a, b, k) => a + (b - a) * k;
export const clamp = (k) => Math.max(0, Math.min(1, k));
export const ease = (k) => (1 - Math.cos(clamp(k) * Math.PI)) / 2;
export const blob = (g, c, x, y, r, n = 8, from = .3, squash = 1) => { const p = ring(n, r, from); for (let i = 0; i < p.length; i += 2) { p[i] += x; p[i + 1] = y + p[i + 1] * squash; } poly(g, c, ...p); };
export const BRASS = '#c9963c';
export const CHINA = '#e6ecec';

// ---- the flood. The tub fills while the floor is dry, foams over for WARN seconds,
// and then the water stands on the floor for a while.
export const WARN = 1.3;
const RISE = .6;
const EBB = .9;
/** How deep the flood is, and how high the floating things' decks are: they
 *  draw more water than this, so they rock on it and keep their height. */
export const DEEP = .95;
export const DECK = 1.5;
export const SHORE = [3.1, 16.9];
export const TUB = { x: 8.7, w: 3.7, h: 2.1 };
/** Numbers of the flood that sliders can change; bathroom.js sets them. */
export const flow = { dry: 4.6, high: 2.3 };
/** level: the water on the floor, 0..1; warn: the foam running over before it, 0..1;
 *  full: the water in the tub, 0..1; pour: whether it runs over the rim, 0..1. */
export function flood(t) {
  const { dry, high } = flow, rise = dry + WARN, ebb = rise + RISE + high, s = t % (ebb + EBB);
  const level = s < rise ? 0 : s < ebb ? ease((s - rise) / RISE) : 1 - ease((s - ebb) / EBB);
  return { level, warn: s < rise ? clamp((s - dry) / WARN) : 0, full: s < ebb ? clamp(.25 + s / dry * .75) : 1 - .75 * clamp((s - ebb) / EBB), pour: s < ebb ? clamp((s - dry) / .35) : 1 - clamp((s - ebb) / .4), ebbing: s > ebb };
}
/** The surface of the flood at x, in tiles over the floor. */
export const surface = (x, t, level) => {
  const shore = ease(Math.min(x - SHORE[0], SHORE[1] - x) / 1.1);
  return level * shore * (DEEP + .05 * Math.sin(x * 2.1 - t * 3.4) + .035 * Math.sin(x * 3.7 + t * 2.3));
};

// the razor hangs from here on a strop, `long` tiles to its middle
export const RAZOR = { x: 4.4, up: 8.25, long: 4.2, reach: .74, period: 3.5 };
