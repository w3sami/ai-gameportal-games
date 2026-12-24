// east bathroom: the round of the hot water, and the places that its furniture and its
// enemies share
import { poly, ring } from '../props.js';

export const mix = (a, b, k) => a + (b - a) * k;
export const clamp = (k) => Math.max(0, Math.min(1, k));
export const ease = (k) => (1 - Math.cos(clamp(k) * Math.PI)) / 2;
export const blob = (g, c, x, y, r, n = 8, from = .3, squash = 1) => { const p = ring(n, r, from); for (let i = 0; i < p.length; i += 2) { p[i] += x; p[i + 1] = y + p[i + 1] * squash; } poly(g, c, ...p); };
/** Like along() in motion.js, but it eases in and out of every point. */
export const glide = (t, points) => {
  const i = points.findIndex(([at]) => at > t);
  if (i < 1) return points.at(i)[1];
  const [[t0, a], [t1, b]] = [points[i - 1], points[i]];
  return mix(a, b, ease((t - t0) / (t1 - t0)));
};
export const BRASS = '#d09a34';
export const MINT = '#7fd0b4';
export const CHINA = '#f0ece0';

// ---- the hot water. There is enough for one at a time: the lever of the mixer sends it
// to the shower, then to the hose in the tub. The pipe reddens for WARM seconds first.
export const WARM = 1.1;
export const DANCE = 4;
const SHUT = .6;
/** Seconds that the shower pours; a slider can change it (east-bathroom.js). */
export const flow = { pour: 2.7 };
/** shower, hose: seconds since the water there began, negative before it. */
export function water(t) {
  const swap = WARM + flow.pour + SHUT, s = t % (swap + WARM + DANCE + .3);
  return { shower: s - WARM, hose: s - swap - WARM, lever: s < swap ? ease(s / .25) : 1 - ease((s - swap) / .25) };
}
export const SHOWER = { x: 4.7, up: 6.7, w: 1.4 };
export const TUB = { x: 7.6, w: 4.7, h: 2.1 };
export const MIXER = [9.9, 5.3];
export const SHELF = { x: 6.4, up: 7, w: 5.6 };
export const DRYER = { x: 9.2, up: 8.13 };
export const COUNTER = { x: 13.3, w: 4.2, h: 2.7 };
