// laundry: sizes, places and small helpers that its furniture and its enemies share

export const smooth = (f) => { const k = Math.max(0, Math.min(1, f)); return k * k * (3 - 2 * k); };
/** Adds the speed of a path to it, so that a hit throws the body the right way. */
export const moving = (at) => (t) => { const a = at(t), b = at(t + .02); return { ...a, vx: (b.x - a.x) / .02, vy: (a.up - b.up) / .02 }; };

// ---- four washing machines, two on two, on a plinth. A door folds down on its lower
// edge, `rim` above the foot of its machine, and is then a level to stand on
export const BANK = { x: 6, plinth: .9, w: 2.7, h: 2.4, rim: .5, r: .78, top: 5.7 };
/** The doors: x their middle, up their height when open, late: how much of a round after
 *  the first. One pile opens at a time, its lower door a moment before the upper. */
export const DOORS = [0, 1, 2, 3].map((n) => {
  const col = n % 2, row = n >> 1;
  return { x: BANK.x + (col + .5) * BANK.w, up: BANK.plinth + row * BANK.h + BANK.rim, late: col / 2 + row * .07 };
});

// ---- the clothes lines, the highest way through the room
export const LINES = { up: 8.4, ends: [[2.4, 9.3], [10.9, 17.7]] };
export const TABLE = { x: 12.5, w: 3.4, h: 2.4 };
// `mouth`: how high its rollers meet; the sheet flies out of them to the left
export const MANGLE = { x: 16.05, w: 1.9, h: 4.67, mouth: 3.93 };
export const TOWELS = { x: 2.1, w: 2.5, up: 4.2 };
export const SOAPS = { x: 12.3, w: 2.6, up: 6.6 };
