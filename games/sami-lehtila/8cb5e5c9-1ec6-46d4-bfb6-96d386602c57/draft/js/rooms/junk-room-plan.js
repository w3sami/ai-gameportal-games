// junk room: sizes, places and small helpers that its furniture and its enemies share
export const clamp = (f) => Math.max(0, Math.min(1, f));
export const smooth = (f) => { const k = clamp(f); return k * k * (3 - 2 * k); };
/** Adds the speed of a path to it, so that a hit throws the body the right way. */
export const moving = (at) => (t) => { const a = at(t), b = at(t + .02); return { ...a, vx: (b.x - a.x) / .02, vy: (a.up - b.up) / .02 }; };

// ---- the heap: a brow to walk on, a top on that, and an armchair on the very top.
// Its mouth is the way under it
export const HEAP = { x: 4.9, w: 9.7, brow: 4.4, top: 7, mouth: [7.5, 12.5, 2.55] };
export const TOP = { x: 7.2, w: 5.8 };
export const CHAIR = { x: 8.95, w: 1.75, up: 8.6 };
/** The stovepipe it breathes out through. */
export const PIPE = { x: 12.15, up: 7.45 };
/** How full of air the heap is, 0..1, at time t; one breath takes `round` seconds.
 *  It fills up during the first half and blows out during the second. */
export const lungs = (t, round) => { const s = (t / round) % 1; return s < .5 ? smooth(s / .5) : 1 - smooth((s - .5) / .4); };
/** How hard it blows, 0..1. */
export const blowing = (t, round) => { const s = (t / round) % 1; return s < .5 ? 0 : smooth((s - .5) / .1) * (1 - smooth((s - .87) / .13)); };

export const WASHER = { x: 2.9, w: 1.75, up: 2 };
export const FRIDGE = { x: 7.2, w: 1.5, up: HEAP.brow, h: 2.6 };
/** `up` is the mattress at rest and `sunk` how low his feet press it before it throws him. */
export const MATTRESS = { x: 14.75, w: 2.7, up: 1.1, sunk: .75, bounce: 6.95 };
export const BOAT = { x: 1, w: 3.3, up: 7 };
export const SHELF = { x: 16.8, w: 2.6, up: 5.6 };
