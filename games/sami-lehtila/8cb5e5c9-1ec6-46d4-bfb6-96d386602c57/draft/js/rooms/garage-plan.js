// garage: sizes, places and small helpers that its furniture and its enemies share
export const smooth = (f) => { const k = Math.max(0, Math.min(1, f)); return k * k * (3 - 2 * k); };
/** Adds the speed of a path to it, so that a hit throws the body the right way. */
export const moving = (at) => (t) => { const a = at(t), b = at(t + .02); return { ...a, vx: (b.x - a.x) / .02, vy: (a.up - b.up) / .02 }; };
export const STEEL = '#aab4bd', PAINT = '#ff7a2e', RUBBER = '#343a45';

// ---- the car on its lift, nose to the right: the heights of its levels.
// lid: the shut bonnet, which is also where one stands on the engine while it is open
export const CAR = { x: 6.4, up: 2, w: 7.2, boot: 3.9, roof: 4.9, bay: 3.5, lid: 3.98 };
/** The hinge of the bonnet and how long the bonnet is. */
export const HINGE = { x: 11.3, up: 3.8, long: 2.35 };

// ---- the stack that the tyres hop from
export const STACK = { x: 2.1, w: 1.8, up: 2.1 };

// ---- the wire that the spanner runs along, from its high end to its low one
export const WIRE = { from: [4.2, 9.1], to: [10.5, 6.15] };

// ---- the right hand shelf, and the vice on it that holds the hammer by its handle
export const SHELF = { x: 14.2, w: 3.7, up: 7.1 };
export const VICE = { x: 16.45, up: SHELF.up + .46 };
