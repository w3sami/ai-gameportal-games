// fuse room: sizes, places and small helpers that its furniture and its enemies share
import { poly, rect, ring, shade } from '../props.js';

export const TAU = Math.PI * 2;
export const clamp = (k) => Math.max(0, Math.min(1, k));
export const smooth = (f) => { const k = clamp(f); return k * k * (3 - 2 * k); };
export const mix = (a, b, k) => a + (b - a) * k;
export const COPPER = '#d07a3c', BRASS = '#dba53a', DARK = '#20272e', STEEL = '#8d9ba7', CHINA = '#efe8d8', TEAL = '#2f7f7a', BOLT = '#ffd23a', RED = '#d8322f', GREEN = '#4fd65a';
/** A block with a lit top and left edge and a dark right one. */
export const facet = (g, c, x, y, w, h, d = .06) => { rect(g, c, x, y, w, h); poly(g, shade(c, .25), x, y, x + w, y, x + w - d, y + d, x + d, y + d, x + d, y + h - d, x, y + h); poly(g, shade(c, -.28), x + w, y, x + w, y + h, x, y + h, x + d, y + h - d, x + w - d, y + h - d, x + w - d, y + d); };
/** A round thing of n corners about x, y. */
export const disc = (g, c, x, y, r, n = 10, from = .2) => poly(g, c, ...ring(n, r, from).map((v, i) => v + (i % 2 ? y : x)));
/** The flash of the warning signs, `s` tall about x, y. */
export const flash = (g, c, x, y, s) => poly(g, c, ...[.12, -.5, -.26, .08, -.02, .08, -.12, .5, .28, -.12, .04, -.12].map((v, i) => v * s + (i % 2 ? y : x)));

// ---- the mains. The switch tells whether they are on each time it is drawn, and what
// wakes up with them counts its time from the moment they came on
export const MAINS = { since: null, until: null, ran: 0 };
export const tellMains = (on, t) => { if (!on && MAINS.since !== null) Object.assign(MAINS, { until: t, ran: t - MAINS.since }); MAINS.since = on ? MAINS.since ?? t : null; };
/** Seconds the power has been on, or -1. */
export const powered = (t) => (MAINS.since === null ? -1 : Math.max(0, t - MAINS.since));
/** The current in what wakes up `wait` seconds after the power comes and drops when it goes.
 *  charge: 0..1 over the wait; k: 0 is asleep, 1 is up; run: seconds it has been up, which stand still when the power goes. */
export const currentIn = (wait) => (t) => {
  const on = MAINS.since !== null, lived = on ? powered(t) : MAINS.ran, up = Math.max(0, lived - wait);
  const left = on ? 1 : MAINS.until === null || t < MAINS.until ? 0 : 1 - smooth((t - MAINS.until) / .35);
  return { charge: left * clamp(lived / Math.max(.01, wait)), k: left * smooth(up / .6), run: up };
};

// ---- the lift's shaft, which stays clear from floor to ceiling
export const SHAFT = [8.5, 11.5];

// ---- where things are before anyone has moved them. Each is an anchor of the room, and all
// the rest is measured from the anchors by `measure`.
// What one can stand on, all of it in the air: [left end, height, width]. Each is one jump from
// the next: a zigzag up either side, and over the shaft between the third ones
export const DECKS = {
  transformer: [5.8, 2.3, 2.1], meters: [1.3, 4.6, 2.9], coils: [6.1, 6.9, 2],
  jars: [12.4, 2.4, 2.1], locker: [16.3, 4.7, 2.2], reels: [12.4, 7, 2.4], bars: [16.4, 9.2, 2.3],
};
/** What the anchors are called in the wishes view. */
export const NAMES = { transformer: 'muuntaja', meters: 'mittarit', coils: 'kaapelikelat vasemmalla', jars: 'akkulasit', locker: 'sähkökaappi', reels: 'kaapelikelat oikealla', bars: 'kuparikiskot' };
/** On the wall behind them: [left end, upper edge]; and how wide it is. */
export const BOARD = [2.8, 10.5], BOARD_W = 3.2;
/** The foot of the loose cable. */
export const CABLE = [15.3, 0];
const HEAD = 1.74, CEILING = 11.3; // how high the arc goes over a level
/** Everything that follows from where the levels and the board are. */
export function measure(decks, board) {
  const { jars: j, locker: k, reels: r, bars: b } = decks;
  return {
    board, decks,
    /** The point `aside` tiles from the left end of a level, on it. */
    on: (name, aside) => [decks[name][0] + aside, decks[name][1]],
    // the electrodes in the order the arc goes round them, from the lowest level of the right side up
    poles: [[j[0] - .4, j[1] + HEAD], [j[0] + j[2] + .9, j[1] + HEAD], [k[0] - .9, k[1] + HEAD], [Math.min(19.6, k[0] + k[2] + .5), k[1] + HEAD], [r[0] + r[2] + .6, r[1] + HEAD], [r[0] - .4, r[1] + HEAD]],
    bulb: { x: b[0] + 1.1, up: CEILING, long: Math.max(.8, CEILING - b[1] - .65) },
  };
}
/** The sockets of the board, from its left end and its top; `fires` is the number of the fuse that jumps out. */
export const SOCKETS = [.55, 1.25, 1.95, 2.65].flatMap((x, i) => [.62, 1.55].map((y, j) => ({ x, y, fires: { 1: 0, 0: 1, 5: 2 }[i * 2 + j] })));
export const SWING = { reach: 1, period: 3.2 }; // of the bulb: radians to either side, seconds there and back
