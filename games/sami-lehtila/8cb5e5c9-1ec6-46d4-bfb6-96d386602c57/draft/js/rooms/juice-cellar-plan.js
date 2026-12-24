// juice cellar: sizes, places and small helpers that its furniture and its enemies share
import { poly, ring } from '../props.js';

export const clamp = (k) => Math.max(0, Math.min(1, k));
export const smooth = (f) => { const k = clamp(f); return k * k * (3 - 2 * k); };
export const mix = (a, b, k) => a + (b - a) * k;
export const blob = (g, c, x, y, r, n = 8, from = .3) => poly(g, c, ...ring(n, r, from).map((v, i) => v + (i % 2 ? y : x)));
export const OAK = '#b9793a', IRON = '#46505a', STEEL = '#b9c4cd', COPPER = '#d07a44', CREAM = '#f1e6cc';
/** The juices, in the order the bottles stand. */
export const JUICES = ['#e8344e', '#ff8a1f', '#8f3fc4', '#7fc32e', '#ffc928', '#e23a8c', '#3f7fe0'];

export const CRATE = { x: 2.1, w: 1.9, h: 1.5 };
export const CASK = { x: 4.3, w: 3, h: 3 };
export const KEGS = { x: 1, w: 3, up: 5.6 };
export const DEMIJOHNS = { x: 5.7, w: 3.5, up: 8 };
/** The cask that rocks in its cradle. `bounce` throws him up to the demijohns. */
export const ROCKER = { x: 10.6, w: 2.5, h: 2.4, bounce: 6.2 };
/** The bottles' shelf, and where each bottle stands on it. */
export const SHELF = { x: 10.6, w: 7.4, up: 5.3, bottles: [11.2, 12.25, 13.3, 14.35, 15.4, 16.45, 17.5] };
/** The top of a bottle's neck over the shelf: a crouching man is lower. */
export const NECK = 1.05;
export const FRUIT = { x: 14.2, w: 3.6, up: 7.9 };

// ---- the juice extractor. Its round has three throws; `spin` is how fast it whirls, 0..1
export const PRESS = { x: 15, w: 2.7, h: 2.7 };
export const CHUTE = { x: 14.72, up: 2.05 };
export const THROWS = [.45, .62, .79];
export const spin = (t, round) => { const f = t / round % 1; return f < .12 ? .12 : f < .42 ? mix(.12, 1, smooth((f - .12) / .3)) : f < .82 ? 1 : mix(1, .12, smooth((f - .82) / .18)); };
/** How lately it threw: 1 at the throw, 0 a moment later. */
export const kick = (t, round) => Math.max(0, ...THROWS.map((at) => { const s = (t / round % 1 - at) * round; return s < 0 ? 0 : 1 - s / .3; }));

// ---- the hose hangs from under the demijohns
export const HOSE = { x: 9, up: 7.6, head: 4.7, spots: [8, 10, 9] };

/** The cask's roll at time t, radians. hit: seconds since he landed on it, side: which way it rolled then. */
export const roll = (t, mind) => {
  const s = mind ? t - mind.hit.at : 9;
  return Math.sin(t * 1.7) * .3 + (mind ? mind.hit.side * .75 * Math.exp(-s * 2.6) * Math.sin(s * 9) : 0);
};
