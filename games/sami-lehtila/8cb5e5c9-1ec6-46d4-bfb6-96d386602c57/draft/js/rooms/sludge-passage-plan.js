// sludge passage: sizes, places and small helpers that its furniture and its enemies share
import { poly, ring } from '../props.js';

export const clamp = (k) => Math.max(0, Math.min(1, k));
export const blob = (g, c, x, y, r, n = 8, from = .3) => poly(g, c, ...ring(n, r, from).map((v, i) => v + (i % 2 ? y : x)));
/** Sludge: its dark side, its own colour, its light side. */
export const SLUDGE = ['#5c4710', '#a3821c', '#e0c548'];

/** The sewer mouths seen from the front: x the middle, up the top of the lintel, just under the ceiling. */
export const MOUTHS = [{ x: 2.9, up: 4.8 }, { x: 9.5, up: 4.8 }, { x: 16.9, up: 4.8 }, { x: 20.6, up: 4.8 }, { x: 24.1, up: 4.8 }];
/** A mouth: the width of its lintel, the radius of the hole, how far its middle is under the lintel's top, and the width of what falls from it. */
export const MOUTH = { w: 2.5, r: .95, drop: 1.4, fall: 1.4 };
/** How high the lip is that the sludge falls over. */
export const lipOf = ({ up }) => up - MOUTH.drop - .5;

/** The iron gratings between the falls: x, height, width. */
export const GRATES = [[.2, 2.3, 1.7], [10.45, 2.2, 1.8], [17.85, 2.2, 1.8], [21.5, 1.9, 1.7], [25.3, 2.1, 1.9], [27.7, 3.2, 1.9]];
/** The stretches of floor that the crawlers go along, from and to. They stay off each other and off the two places where he comes back. */
export const CRAWLS = [[7.6, 12.6], [13.9, 18.9], [20.2, 24.6]];
