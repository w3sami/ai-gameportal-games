// cellar hall: sizes, places and small helpers that its furniture and its enemies share
import { poly, rect, ring } from '../props.js';

export const clamp = (k) => Math.max(0, Math.min(1, k));
export const smooth = (f) => { const k = clamp(f); return k * k * (3 - 2 * k); };
export const mix = (a, b, k) => a + (b - a) * k;
export const blob = (g, c, x, y, r, n = 8, from = .3) => poly(g, c, ...ring(n, r, from).map((v, i) => v + (i % 2 ? y : x)));
/** A bone lying along x, 0,0 its middle. */
export const bone = (g, c = '#efe6cf') => { rect(g, c, -.24, -.06, .48, .12); for (const d of [-1, 1]) for (const v of [-1, 1]) blob(g, c, d * .27, v * .08, .1, 7); };
export const IRON = '#4b5560', STEEL = '#b9c4cd', BRASS = '#d9a03a', STONE = '#8a8f86', WOOD = '#9a6638';

/** The kennel; the dog's chain is fixed to a ring in front of its middle. */
export const KENNEL = { x: 6.4, w: 4, h: 2.8, mid: 8.4 };
/** From the dog's middle to the tip of its nose: the line on the floor is this far past its chain. */
export const NOSE = 1.36;
/** Where the dog's middle is when it stops by itself on the left, short of the door. */
export const LEFT = 3.6;
/** The arch, and the opening in it where the gate comes down. */
export const ARCH = { x: 14.8, w: 3, h: 5.2, mid: 16.3, open: 1.7, high: 3.2 };
/** The bone behind the wall: how far past the right sign it lies, and how much further he gets. */
export const BONE = { past: .9, more: .4 };
/** The dog's bowl, and the height at which a bone lies in it. */
export const BOWL = { x: 11.9, up: .3 };
export const CASK = { x: .9, w: 2.3, h: 2.6 };
export const CRATE = { x: 17.95, w: 1.7, h: 2.6 };
/** Both pipes: their ends and the height of the top. */
export const PIPES = [{ x: 2.1, w: 4.9, up: 5.3 }, { x: 9.8, w: 4.6, up: 7.9 }];
/** A stone that sticks out of the wall between the kennel and the arch. */
export const CORBEL = { x: 11.1, w: 2, up: 4 };
export const SHELF = { x: .5, w: 2.2, up: 7.9 };
/** The nail the lantern swings from, and the length of its chain. */
export const LANTERN = { x: 8.4, up: 11.35, long: 4 };
