// studio: sizes, places and small helpers that its furniture and its enemies share
import { poly, ring, rnd } from '../props.js';

export const TAU = Math.PI * 2;
export const clamp = (k) => Math.max(0, Math.min(1, k));
export const mix = (a, b, k) => a + (b - a) * k;
export const smooth = (v) => { const k = clamp(v); return k * k * (3 - 2 * k); };
export const blob = (g, c, x, y, r, n = 9, from = .3, squash = 1) => { const p = ring(n, r, from); for (let i = 0; i < p.length; i += 2) { p[i] += x; p[i + 1] = y + p[i + 1] * squash; } poly(g, c, ...p); };
/** A splash with uneven spikes, r from its middle to the tips. */
export const splash = (g, c, x, y, r, seed, n = 11) => {
  const p = [];
  for (let i = 0; i < n * 2; i++) { const a = i / n / 2 * TAU, d = r * (i % 2 ? .72 : .86 + rnd(seed + i) * .3); p.push(x + Math.cos(a) * d, y + Math.sin(a) * d); }
  poly(g, c, ...p);
};

// ---- the easel: its tray and its top beam can be stood on, the canvas is between them
export const EASEL = { x: 6.9, w: 6.2, tray: 2.6, top: 8.9 };
export const CANVAS = { x: 7.3, w: 5.4, low: 2.85, high: 8.6 };

// ---- the tubes of paint. foot: where one stands
export const ORANGE = '#ff8a1e', TEAL = '#12c4b4', PINK = '#ff3f8e';
export const TUBES = [
  { foot: [3.3, 2.4], color: ORANGE },
  { foot: [16.5, 5.2], color: TEAL },
  { foot: [14.9, 0], color: PINK },
];
export const LIFT = .32, LONG = 1.3; // it stands LIFT up on its feet, and the nozzle is LONG from there

// ---- the picture is painted shot by shot, the tubes taking turns. Then it is
// looked at, runs down the canvas, and the round starts over. The spots are where
// the shots land
export const SHOTS = [
  { part: 'face', at: [10, 5.7] }, { part: 'eye', at: [9.25, 6.1] }, { part: 'cheek', at: [11.15, 5.2] },
  { part: 'ear', at: [8.75, 7.45] }, { part: 'eye', at: [10.75, 6.1] }, { part: 'cheek', at: [8.85, 5.2] },
  { part: 'ear', at: [11.25, 7.45] }, { part: 'bow', at: [10, 3.6] }, { part: 'nose', at: [10, 5.45] },
];
export const LEAD = .8, FLIGHT = 1.1, SHOW = 2.8, WASH = 1.5;
/** When shot i leaves its tube, in seconds of the round. gap: seconds between shots. */
export const firedAt = (i, gap) => LEAD + i * gap;
export const landsAt = (i, gap) => firedAt(i, gap) + FLIGHT;
export const doneAt = (gap) => landsAt(SHOTS.length - 1, gap) + .3;
export const beat = (t, gap) => t % (doneAt(gap) + SHOW + WASH);
/** How shot i leaves: from the nozzle, at the angle a, up being positive. */
export function launch(i, arc) {
  const [fx, low] = TUBES[i % 3].foot, fup = low + LIFT, [tx, tup] = SHOTS[i].at;
  let from = [fx, fup + LONG], a = TAU / 4;
  for (let n = 0; n < 4; n++) { a = Math.atan2(tup - from[1] + 4 * arc, tx - from[0]); from = [fx + Math.cos(a) * LONG, fup + Math.sin(a) * LONG]; }
  return { from, to: [tx, tup], a };
}

// ---- the tin whose brushes juggle themselves
export const TIN = { x: 5.9, w: .95, h: .95 };
