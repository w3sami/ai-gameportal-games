// cellar-corridor: sizes, places and small helpers that its furniture and its enemies share

export const smooth = (f) => { const k = Math.max(0, Math.min(1, f)); return k * k * (3 - 2 * k); };

// ---- the one pipe that winds through the room, as the middle of it: [x, up]
export const PIPE = [[0, 4.8], [6.25, 4.8], [6.25, 2.2], [13, 2.2], [13, 4.8], [20, 4.8]];
export const THICK = .4; // half of its width
/** Its level stretches, where one can stand: [x, up, w]. */
export const LEVELS = [[.2, 5.2, 6.45], [5.85, 2.6, 7.55], [12.6, 5.2, 7.2]];
const LEGS = PIPE.slice(1).map(([x, up], i) => { const [a, b] = PIPE[i], long = Math.hypot(x - a, up - b); return { a, b, long, dx: (x - a) / long, dup: (up - b) / long }; });
export const LONG = LEGS.reduce((sum, l) => sum + l.long, 0);
/** The point s tiles along the pipe and the way it runs there. */
export function along(s) {
  let left = Math.max(0, Math.min(LONG, s));
  for (const l of LEGS) { if (left <= l.long || l === LEGS.at(-1)) return { x: l.a + l.dx * left, up: l.b + l.dup * left, dx: l.dx, dup: l.dup }; left -= l.long; }
}

// ---- a lump of steam travels through the pipe, and each valve blows as it goes by
const PAUSE = 1.1; // seconds from the end of the pipe to the next lump
/** Where the lump is, in tiles along the pipe; cycle: seconds from lump to lump. */
export const lumpAt = (t, cycle) => (t % cycle) / (cycle - PAUSE) * (LONG + 2) - 1;
/** When it gets to a point s tiles along the pipe. */
export const passes = (s, cycle) => (s + 1) / (LONG + 2) * (cycle - PAUSE);
/** x, how far along the pipe that is, and whether it blows up or sideways. */
export const VALVES = [
  { x: 5, s: 5, rises: true },
  { x: 6.95, s: 9.55 },
  { x: 9.35, s: 11.95 },
  { x: 11.75, s: 14.35 },
  { x: 14.4, s: 19.6, rises: true },
];
/** The steam: the middle of the sideways ones, which is the height of their valves; how thick it is; how far it gets sideways and upwards. */
export const JET = { up: 1.66, h: .64, long: 1.9, tall: 2.3 };

// ---- the rest of what one climbs on: [x, up, w]
export const TANK = [7.7, 7.9, 3.5], DUCT = [1.4, 9.4, 4.2], RACK = [15.7, 7.8, 2.9];

// ---- water: where a drop hangs and what it lands on: [x, from, onto]
export const LEAKS = [[2.5, 8.72, 5.2], [17.05, 11.35, 7.85], [9.9, 11, 7.9]];

// ---- the spider under the right hand stretch: how far it goes along it, and its thread
export const WEB = { from: 14.7, to: 17.1, home: 16, up: 3.86, low: .5, hook: 4.4 };
