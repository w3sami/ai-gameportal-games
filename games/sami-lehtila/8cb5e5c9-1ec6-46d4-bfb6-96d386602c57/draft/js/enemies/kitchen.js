// kitchen: the burners of the hob and the cleaver, when and where, and how they look
import { blade, flame } from './common.js';

const WARN = .7, WIDE = .7; // seconds of sputtering before a flame, and its width in tiles

/** The flame of burner i of n. A round has three figures: from left to right, from right
 *  to left, all at once. gap: seconds from one burner to the next, burn: how long each
 *  burns, pause: seconds without fire between two figures, high: height of a flame. */
export const burnerAt = (i, n, x, up, { gap, burn, pause, high }) => {
  const wave = (n - 1) * gap + burn + pause, round = 2 * wave + burn + pause;
  const starts = [i * gap, wave + (n - 1 - i) * gap, 2 * wave];
  return (t) => {
    const since = starts.map((s) => (((t - s) % round) + round) % round), at = Math.min(...since), left = round - Math.max(...since);
    const state = { x, up, w: WIDE };
    if (at >= burn) return { ...state, h: .1, safe: true, phase: left < WARN ? 'sputter' : 'off', near: Math.max(0, 1 - left / WARN) };
    const tall = Math.min(1, at / .12, (burn - at) / .18); // shoots up, stands and drops
    return { ...state, h: Math.max(.1, high * tall), safe: tall < .3, phase: 'fire', near: 1 };
  };
};
const same = (v) => v;
export const drawBurner = (g, s, t) => flame(g, same, same, 1, { ...s, x: -s.w / 2, y: -s.h }, t);

// ---- the cleaver flies to and fro over the pan rack
const STEPS = 200, TURN = .08; // TURN: part of the way's time that it takes to stop or to start
/** From one end x to the other and back in `period` seconds. In the middle it goes `swift`
 *  times as fast as near the ends, where it turns round softly. speed: radians a second. */
export const cleaverAt = ([from, to], up, { period, swift, speed }) => {
  const pace = (u) => (1 + (swift - 1) * Math.sin(Math.PI * u) ** 2) * Math.min(1, u / TURN, (1 - u) / TURN);
  const gone = [0];
  for (let i = 0; i < STEPS; i++) gone.push(gone[i] + pace((i + .5) / STEPS));
  const all = gone[STEPS], leg = period / 2;
  return (t) => {
    const u = t / leg - Math.floor(t / leg), way = Math.floor(t / leg) % 2 ? -1 : 1, i = Math.floor(u * STEPS);
    const f = (gone[i] + (gone[i + 1] - gone[i]) * (u * STEPS - i)) / all, v = pace(u) * STEPS / all / leg;
    // kind, spin and turn: only the edge of the blade hurts, as with every spinner
    return { x: way > 0 ? from + (to - from) * f : to - (to - from) * f, up, r: .7, vx: (to - from) * v * way, vy: 0, kind: 'cleaver', spin: speed, turn: t * speed };
  };
};
export const drawCleaver = (g, s) => blade(g, same, same, 1, { ...s, cx: 0, cy: 0 });
