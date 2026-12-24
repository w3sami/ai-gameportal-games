// balcony-room: sizes, places and small helpers that its furniture and its enemies share

export const smooth = (f) => { const k = Math.max(0, Math.min(1, f)); return k * k * (3 - 2 * k); };
/** Adds the speed of a path to it, so that a hit throws the body the right way. */
export const moving = (at) => (t) => { const a = at(t), b = at(t + .02); return { ...a, vx: (b.x - a.x) / .02, vy: (a.up - b.up) / .02 }; };

export const LEAF = '#3fa34d', IRON = '#5d7a70', CLAY = '#c4693f';
// the flytrap's pot: its middle, width and height
export const POT = { x: 6.8, w: 2, h: 1.8 };
export const CACTUS = 11.6;
// the plant stand on the right: [left end, height] of each step, and where the last ends
export const STEPS = [[14.9, 1.75], [16.1, 2.95], [17.3, 4.15]], END = 18.6;
// hanging baskets: left end, height, width
export const BASKETS = [[7.7, 6.7, 1.8], [12, 5.6, 1.8]];
// the flower box high on the left, and where the snapdragons grow in it
export const BOX = { x: 1.3, w: 4.4, up: 7.7 }, DRAGONS = [2.2, 3.55, 4.9];
