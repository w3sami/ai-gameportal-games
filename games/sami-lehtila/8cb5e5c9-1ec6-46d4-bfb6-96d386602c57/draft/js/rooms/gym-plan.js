// gym: sizes, places and small helpers that its furniture and its enemies share


export const smooth = (f) => { const k = Math.max(0, Math.min(1, f)); return k * k * (3 - 2 * k); };
/** Adds the speed of a path to it, so that a hit throws the body the right way. */
export const moving = (at) => (t) => { const a = at(t), b = at(t + .02); return { ...a, vx: (b.x - a.x) / .02, vy: (a.up - b.up) / .02 }; };
export const STEEL = '#aab4bd';

// ---- the trampoline under the punch bag. It throws him as high as the bag hangs,
// `bounce` tiles above its canvas, so he goes up while the bag is at the far side.
export const TRAMPOLINE = { x: 4.65, w: 2.9, up: .85, bounce: 5.9 };

// ---- the barbell does its reps: up with a struggle, held shaking, dropped
export const BAR = { x: 14.9, low: .42, high: 3.05, period: 4.4 };
