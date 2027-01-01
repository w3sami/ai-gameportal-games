// What the scenes that go along a chimney share (smoke-scene.js, hearth-scene.js): a picture that glides between the
// hearth and the chimney's mouth through all the floors, and the black at the end. No DOM.
import { roofTop } from './house.js';

export const DIP = .3; // seconds to black, and from it
export const smooth = (v) => { const k = Math.max(0, Math.min(1, v)); return k * k * (3 - 2 * k); }, mix = (a, b, k) => a + (b - a) * k;
export const between = (a, b, k) => ({ x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), scale: mix(a.scale, b.scale, k) });
export const mouthOf = (x) => roofTop(x) - 2.4;
/** The picture of the chimney at x, `up` tiles over its mouth, and that of the hearth on `floor`. */
export const atMouth = (x, up, W, H) => ({ x, y: mouthOf(x) - up, scale: Math.max(22, Math.min(H / 13, W / 13)) });
export const atHearth = (x, floor, W, H) => ({ x, y: floor - 3.6, scale: Math.max(22, Math.min(H / 9, W / 10)) });
/** The black round the cut back to him at `back`. */
export function cutBack(g, W, H, t, back) {
  const k = Math.max(0, Math.min(1, t < back ? (t - back + DIP) / DIP : 1 - (t - back) / DIP)); if (!k) return;
  g.globalAlpha = k; g.fillStyle = '#05060c'; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
}
