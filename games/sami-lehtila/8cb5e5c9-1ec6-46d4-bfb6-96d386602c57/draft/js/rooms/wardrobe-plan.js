// wardrobe: sizes, places and paths that its furniture and its enemies share

export const clamp = (f) => Math.max(0, Math.min(1, f));
export const smooth = (f) => { const k = clamp(f); return k * k * (3 - 2 * k); };

export const TABLE = { x: 2.3, w: 3.6, up: 2.2 };
export const SPOOLS = { x: 2.2, w: 2.7, up: 4.9 };
export const BOLTS = { x: 4.7, w: 3.2, up: 7.4 };
export const MIRROR = { x: 8.4, w: 3.2, up: 4.6 };
export const RIBBONS = { x: 12.4, w: 3, up: 4.9 };
export const SEWING = { x: 15.4, w: 2.9, up: 2.3 };
// the button tin stands on this one, its mouth at `mouth`
export const HIGH = { x: 15.7, w: 3, up: 7.4, tin: 18, mouth: 17.3 };
export const BASKET = { x: 11.5, w: 1, up: .8 };
/** The dummies: x their foot, tall: how far up the shoulders are. */
export const DUMMIES = [{ x: 7.1, tall: 2.2, stout: false }, { x: 13.45, tall: 2.15, stout: true }];

// ---- the pattern of a shirt pinned to the wall. The scissors follow its dashed edge
export const SHIRT = [[3.5, 2.95], [6.5, 2.95], [6.4, 5.9], [7.3, 5.2], [7.8, 6.4], [6.1, 8.3], [5.6, 7.9], [4.4, 7.9], [3.9, 8.3], [2.2, 6.4], [2.7, 5.2], [3.6, 5.9]];
const sides = SHIRT.map(([x, up], i) => { const [u, v] = SHIRT[(i + 1) % SHIRT.length]; return { x, up, dx: u - x, dup: v - up, long: Math.hypot(u - x, v - up) }; });
export const AROUND = sides.reduce((sum, s) => sum + s.long, 0);
/** The point `far` tiles along the edge of the shirt, from the left end of its hem. */
export function edgeAt(far) {
  let left = ((far % AROUND) + AROUND) % AROUND;
  for (const s of sides) { if (left <= s.long) return [s.x + s.dx * left / s.long, s.up + s.dup * left / s.long]; left -= s.long; }
  return SHIRT[0];
}
