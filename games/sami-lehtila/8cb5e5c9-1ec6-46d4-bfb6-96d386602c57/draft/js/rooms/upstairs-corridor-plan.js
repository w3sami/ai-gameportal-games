// upstairs-corridor: sizes, places and small helpers that its furniture and its enemies share
export const TAU = Math.PI * 2;
export const clamp = (v) => Math.max(0, Math.min(1, v));
export const smooth = (v) => { const k = clamp(v); return k * k * (3 - 2 * k); };
export const mix = (a, b, k) => a + (b - a) * k;
/** Adds the speed of a path to it, so that a hit throws the body the right way. */
export const moving = (at) => (t, mind) => { const a = at(t, mind), b = at(t + .02, mind); return { ...a, vx: (b.x - a.x) / .02, vy: (a.up - b.up) / .02 }; };

// ---- what one stands on: left end, width, heights
export const WINDOWS = [{ x: 2.1, w: 3.1 }, { x: 14.8, w: 3.1 }];
export const SILL = 2.5, PELMET = 7.3;
export const LINEN = { x: 6.3, w: 2.9, h: 4.9 };
export const GALLERY = { x: 10.4, w: 3.2, slab: 6, rail: 7.2 };
export const CLOSET = { x: 10.5, w: 2.2, h: 4.6 };
// ---- the lamp that the duster is tied to: the knot, and how far down its feathers are
export const LAMP = { x: 8.6, up: 11, long: 4.65 };

// ---- the vacuum cleaner drives from one end to the other, stops, draws breath and shoots
// its nozzle out. The whole room leans towards it while it draws breath
export const ENDS = [5.2, 9.4];
export const SHOOT = .16, HOLD = .3, REEL = .55, TURN = .3;
/** Where in its round it is. pace: tiles a second, breath: seconds of warning. */
export const vacuumAt = (t, pace, breath) => {
  const drive = (ENDS[1] - ENDS[0]) / pace, half = drive + breath + SHOOT + HOLD + REEL + TURN, n = Math.floor(t / half), s = t - n * half, dir = n % 2 ? -1 : 1;
  const from = dir > 0 ? ENDS[0] : ENDS[1], after = s - drive - breath;
  return { n, dir, after, x: from + dir * (ENDS[1] - ENDS[0]) * smooth(s / drive), drives: s < drive, breath: s > drive ? clamp((s - drive) / breath) : 0, suck: s < drive ? 0 : smooth((s - drive) / .3) * (1 - smooth((after - HOLD) / .3)) };
};
/** How hard a thing at x is drawn towards the vacuum cleaner, -1..1, right positive. */
export const draught = (t, x, [pace, breath]) => { const v = vacuumAt(t, pace, breath); return v.suck * Math.max(-1, Math.min(1, (v.x - x) / 2)) * (.85 + .15 * Math.sin(t * 31 + x)); };
