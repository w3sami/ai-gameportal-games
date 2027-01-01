// bathroom: sizes, places and small helpers that its furniture and its enemies share
import { poly, ring } from '../props.js';

export const mix = (a, b, k) => a + (b - a) * k;
export const clamp = (k) => Math.max(0, Math.min(1, k));
export const ease = (k) => (1 - Math.cos(clamp(k) * Math.PI)) / 2;
export const blob = (g, c, x, y, r, n = 8, from = .3, squash = 1) => { const p = ring(n, r, from); for (let i = 0; i < p.length; i += 2) { p[i] += x; p[i + 1] = y + p[i + 1] * squash; } poly(g, c, ...p); };
export const BRASS = '#c9963c';
export const CHINA = '#e6ecec';

// ---- the flood. The tub fills while the floor is dry and foams up for WARN seconds. Then it
// gushes over: a mound of water that runs out to both ends of the room, the thinner the wider,
// stands there for a while and sinks away.
export const WARN = 1.1;
const SINK = .9;
/** Height of the basket, the boat and the keg. */
export const TALL = 1.5;
export const TUB = { x: 8.7, w: 3.7, h: 2.1 };
export const CENTRE = TUB.x + TUB.w / 2;
const FROM = 2.3;
/** Where the water stops, just inside the doors; the tub is not in the middle of the room. */
const ENDS = [.3, 19.6];
const FAR = CENTRE - ENDS[0];
const FAR_RIGHT = ENDS[1] - CENTRE;
/** Numbers of the flood that sliders can change; bathroom.js sets them. */
export const flow = { dry: 3.2, spread: 2.8, stand: 1, gush: 1.4 };
/** reach, right: tiles from the middle of the tub to the front of the water on the left and on the right; high: its depth there;
 *  warn: the foam swelling before it, 0..1; full: the water in the tub, 0..1; pour: how
 *  much runs over the rim, 0..1. */
export function flood(t) {
  const { dry, spread, stand, gush } = flow, rise = dry + WARN, sink = rise + spread + stand, s = t % (sink + SINK), f = clamp((s - rise) / spread);
  const out = 1 - (1 - f) ** 1.8, reach = mix(FROM, FAR, out), right = mix(FROM, FAR_RIGHT, out), high = s < rise ? 0 : gush * clamp((s - rise) / .22) * (FROM / reach) ** .8 * (1 - clamp((s - sink) / SINK));
  return { reach, right, high, warn: s < rise ? clamp((s - dry) / WARN) : 0, full: s < rise ? clamp(.25 + s / dry * .75) : mix(1, .25, clamp((f - .3) / .7)), pour: s < rise ? 0 : clamp((s - rise) / .12) * clamp((.62 - f) / .25) };
}
/** The surface at x, in tiles over the floor, for what flood(t) gives. */
export const surface = (x, t, { reach, right, high }) => {
  const d = Math.abs(x - CENTRE) / (x > CENTRE ? right : reach);
  return d >= 1 ? 0 : high * Math.sqrt(1 - d ** 6) * (.72 + .42 * d * d) * (1 + .06 * Math.sin(x * 2.6 - t * 7) + .04 * Math.sin(x * 4.3 + t * 5));
};
