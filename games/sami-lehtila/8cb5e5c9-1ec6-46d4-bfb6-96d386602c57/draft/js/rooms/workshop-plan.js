// workshop: sizes, places and small helpers that its furniture and its enemies share
export const smooth = (f) => { const k = Math.max(0, Math.min(1, f)); return k * k * (3 - 2 * k); };
/** Adds the speed of a path to it, so that a hit throws the body the right way. */
export const moving = (at) => (t) => { const a = at(t), b = at(t + .02); return { ...a, vx: (b.x - a.x) / .02, vy: (a.up - b.up) / .02 }; };
export const STEEL = '#aeb9c2', PINE = '#e2b06a', OAK = '#a86a35', CEILING = 11.4;

// ---- the levels, from the floor up
export const PILE = { x: 1.8, w: 2.7, up: 1.9 };
/** The big curled shaving: a spring that throws him to the left end of the beam. */
export const CURL = { x: 4.65, w: 1.85, up: .96, bounce: 6.6 };
/** The saw's table, and how far along it the blade's middle goes. */
export const TABLE = { x: 6.6, w: 4.4, up: 2.3, from: 7.5, to: 10.1 };
export const BENCH = { x: 13.4, w: 4.2, up: 2.3, from: 14.3, to: 16.85 };
export const TOOLS = { x: 1.9, w: 3, up: 4.6 };
export const PAINTS = { x: 14.7, w: 2.9, up: 4.9 };
export const BEAM = { x: 6.2, w: 5.2, up: 7.1, nails: [7.1, 8.3, 9.5, 10.7] };
export const RACK = { x: 14.2, w: 3.4, up: 9.4 };
/** Where the two drills come down: between the saw's table and the bench, and past the
 *  right ends of the bench and the shelves. high, low: how far up their tips go and come. */
export const DRILL = { xs: [12.2, 18.1], high: 7.7, low: .06, bit: 1.9, body: 1.4 };
