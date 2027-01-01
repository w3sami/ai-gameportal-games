// west-corridor: sizes and places that its furniture and its enemies share
export const TAU = Math.PI * 2;
export const clamp = (v) => Math.max(0, Math.min(1, v));
export const smooth = (v) => { const k = clamp(v); return k * k * (3 - 2 * k); };

// ---- the runner rug, left end and right end, clear of the checkpoints at the doors
export const RUG = [2.3, 17.7];

// ---- the paintings: left end, bottom, width, height. One stands on their top edges
export const LIGHTHOUSE = { x: 2.4, up: 4.9, w: 3.6, h: 2.3 };
export const STORM = { x: 13.2, up: 5.4, w: 3.7, h: 2.3 };
export const SHIP = { x: 8.3, up: 7.5, w: 3, h: 1.8 };
export const OCTOPUS = { x: 6.4, up: 2.9, w: 1.7, h: 1.7 };
export const WHALE = { x: 12.3, up: 2.2, w: 1.9, h: 1.8 };
export const topOf = (p) => p.up + p.h;
// The flying fish leaps between these two spots on the painted water [x, height].
export const POOLS = [[4.2, 6.05], [15.05, 6.55]];
// The ship's anchor hangs at x against the side of the ship. hole: height of the hole in the
// hull that its chain comes from; small: its size in the picture, against 1 outside it
export const ANCHOR = { x: 9.1, rest: 7.37, hole: 8.32, small: .74 };

// ---- what stands on the floor: left end, width, height
export const CONSOLE = { x: 3, w: 3, h: 2.2 };
export const CLOCK = { x: 9.9, w: 1.6, h: 5.6 };
export const CHEST = { x: 15.1, w: 2.5, h: 1.5 };

// ---- the sconces: where the flame sits [x, height], where it lands and where it dies
export const SCONCES = [
  [[2.3, 3.5], [4.4, CONSOLE.h], [6.5, 0]],
  [[12.35, 5], [13.5, topOf(WHALE)], [14.6, 0]],
  [[18.2, 3.9], [16.3, CHEST.h], [14.3, 0]],
];
