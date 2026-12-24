// preserves store: sizes, places and small helpers that its furniture and its enemies share
import { poly, ring } from '../props.js';

export const clamp = (k) => Math.max(0, Math.min(1, k));
export const smooth = (f) => { const k = clamp(f); return k * k * (3 - 2 * k); };
export const mix = (a, b, k) => a + (b - a) * k;
export const blob = (g, c, x, y, r, n = 8, from = .3) => poly(g, c, ...ring(n, r, from).map((v, i) => v + (i % 2 ? y : x)));
export const OAK = '#b9793a', DARK = '#4a2c16', IRON = '#46505a', STEEL = '#b9c4cd', COPPER = '#d07a44', RED = '#d8323f', CLOTH = '#f4ead6';

/** The range with its copper bath: four jars boil in it, and one walks on their lids. */
export const BATH = { x: 2.1, w: 5, h: 2.4, rim: 1.2, jars: [2.65, 3.95, 5.25, 6.55], jams: ['#e8344e', '#ff8a1f', '#8f3fc4', '#7fc32e'] };
export const NOOK = { x: .45, w: 1.6, up: 5 };
export const HIGH = { x: 2.6, w: 3.6, up: 7.6 };
/** The giant jar of cucumbers: a board covers its left half, the right one is open. */
export const JAR = { x: 7.9, w: 3.2, h: 5, water: 4.35, board: 1.65 };
export const MID = { x: 7.6, w: 2, up: 7.6 };
/** The sealing machine: he walks through its frame. */
export const SEALER = { x: 11.55, w: 2.35, h: 5.2 };
export const CABINET = { x: 16.3, w: 3.2, h: 2.6 };
export const RIGHT = { x: 16.6, w: 2.8, up: 5.2 };
/** The mouths of the two jars between which the rubber ring shoots, over a crouching man on the high shelves. */
export const MOUTHS = { a: 2.3, b: 13.2, up: 8.98 };
/** The straight paths of what whirls to and fro, [x, up] at either end: one along the floor,
 *  one up and down between the bath and the giant jar, one aslant over the right-hand shelves. */
export const PATHS = { lid: [[9.1, .72], [13.4, .72]], beet: [[7.5, .85], [7.5, 6.7]], fork: [[16.55, 6.5], [19, 3.6]] };
