// juice cellar: sizes, places and small helpers that its furniture and its enemies share
import { poly, ring } from '../props.js';

export const clamp = (k) => Math.max(0, Math.min(1, k));
export const smooth = (f) => { const k = clamp(f); return k * k * (3 - 2 * k); };
export const mix = (a, b, k) => a + (b - a) * k;
export const blob = (g, c, x, y, r, n = 8, from = .3) => poly(g, c, ...ring(n, r, from).map((v, i) => v + (i % 2 ? y : x)));
export const OAK = '#b9793a', IRON = '#46505a', STEEL = '#b9c4cd', COPPER = '#d07a44', CREAM = '#f1e6cc';
/** The juices; the bottle numbered n has the nth. */
export const JUICES = ['#e8344e', '#ff8a1f', '#8f3fc4', '#7fc32e', '#ffc928', '#e23a8c', '#3f7fe0'];

export const CRATE = { x: 2.1, w: 1.9, h: 1.5 };
export const CASK = { x: 4.3, w: 3, h: 3 };
export const KEGS = { x: 1, w: 3, up: 5.6 };
export const DEMIJOHNS = { x: 5.7, w: 3.5, up: 8 };
/** The plank with the banana peel, low over the middle of the floor. */
export const PLANK = { x: 10.5, w: 2.7, up: 2.7 };
/** The bottles' shelf, and where each bottle stands on it, by its number. The gap at 3 holds the trash. */
export const SHELF = { x: 10.6, w: 7.4, up: 5.3, bottles: { 1: 11.2, 2: 12.25, 4: 14.35, 5: 15.4, 6: 16.45, 7: 17.5 }, gap: 13.3 };
/** The numbers of the bottles in the order they go off. */
export const ORDER = [1, 6, 5, 2, 7, 4];
/** The top of a bottle's neck over the shelf, which a crouching man is lower than, and the height of the block under the bottle. */
export const NECK = 1.45, BLOCK = .4;
export const FRUIT = { x: 14.2, w: 3.6, up: 7.9 };

// ---- the juice extractor. Its round has three throws; `spin` is how fast it whirls, 0..1
export const PRESS = { x: 15, w: 2.7, h: 2.7 };
export const THROWS = [.45, .62, .79];
/** Its pipe turns on a joint at x, up and is `long` tiles; `rest` is its angle between the rounds, in radians up from pointing left. */
export const PIPE = { x: 15.05, up: 1.95, long: .85, rest: .2 };
/** Where the peels come down, how high they fly and for how many seconds. */
const LANDS = [{ x: 13.75, up: .28, high: 3.7, air: .95 }, { x: PLANK.x + 1.1, up: PLANK.up + .28, high: 4.6, air: 1.1 }, { x: CASK.x + 2.1, up: CASK.h + .28, high: 3.95, air: 1.2 }];
/** The throws, each with the place `from` of the pipe's mouth and the angle `aim` at which the peel leaves it: along the pipe. */
export const SHOTS = LANDS.map((q) => {
  let aim = 1, from;
  for (let i = 0; i < 60; i++) {
    from = { x: PIPE.x - Math.cos(aim) * PIPE.long, up: PIPE.up + Math.sin(aim) * PIPE.long };
    const a = Math.sqrt(q.high - from.up), b = Math.sqrt(q.high - q.up);
    aim = mix(aim, Math.atan2(2 * a * (a + b), from.x - q.x), .5);
  }
  return { ...q, from, aim };
});
/** The angle of the pipe: it is turned to each throw a moment before it, and sinks to rest after the last. */
export const aimAt = (t, round) => {
  const s = (t / round % 1) * round, [a, , c] = THROWS.map((k) => k * round), turns = [[a - .2 * round, a - .3, PIPE.rest, SHOTS[0].aim]];
  for (const n of [1, 2]) turns.push([THROWS[n - 1] * round + .15, THROWS[n] * round - .25, SHOTS[n - 1].aim, SHOTS[n].aim]);
  turns.push([c + .15, c + .19 * round, SHOTS[2].aim, PIPE.rest]);
  return turns.reduce((now, [from, to, , aim]) => mix(now, aim, smooth((s - from) / (to - from))), PIPE.rest);
};
export const spin = (t, round) => { const f = t / round % 1; return f < .12 ? .12 : f < .42 ? mix(.12, 1, smooth((f - .12) / .3)) : f < .82 ? 1 : mix(1, .12, smooth((f - .82) / .18)); };
/** How lately it threw: 1 at the throw, 0 a moment later. */
export const kick = (t, round) => Math.max(0, ...THROWS.map((at) => { const s = (t / round % 1 - at) * round; return s < 0 ? 0 : 1 - s / .3; }));

// ---- the hose hangs from under the demijohns
export const HOSE = { x: 9, up: 7.6, head: 4.7, spots: [8, 10, 9] };
