// kitchen: the burners of the hob, the slices of toast and the cleaver, when and where, and how they look
import { blade, critter, flame, moverOf } from './common.js';
import { eyes, gaze, line, poly } from '../paint.js';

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
    const h = Math.max(.1, high * tall);
    return { ...state, h, tongue: h, parts: [{ x, up, w: .82, h: h * .55 }, { x, up, w: .6, h: h * .97 }], safe: tall < .3, phase: 'fire', near: 1 };
  };
};
const same = (v) => v;
export const drawBurner = (g, s, t) => flame(g, same, same, 1, { ...s, x: -s.w / 2, y: -(s.tongue ?? s.h), h: s.tongue ?? s.h }, t);

// ---- a slice of toast is shot up from the toaster and falls back in
const LIE = .3, SLICE = { w: .72, h: .78 }; // seconds it lies in the toaster, and the size of the slice
/** x, up: its middle in the toaster, rim: height of the toaster's upper edge, below which it is
 *  never seen. pop: how high it flies, air: seconds in the air, late: seconds after the first one. */
export const toastAt = (x, up, rim, { pop, air }, late) => (t) => {
  const at = (t + late) % (air + LIE), f = at / air, state = { x, kind: 'toast', rim, vx: 0 };
  if (f >= 1) return { ...state, up, vy: 0, turn: 0, safe: true, warm: (at - air) / LIE };
  const mid = up + pop * 4 * f * (1 - f);
  return { ...state, up: mid, parts: [{ x, up: mid - SLICE.h / 2, ...SLICE }], vy: -pop * 4 * (1 - 2 * f) / air, turn: Math.sin(f * Math.PI * 2) * .35 };
};
export const drawToast = (g, s, t) => {
  g.beginPath(); g.rect(-1, -9, 2, 9 + s.up - s.rim); g.clip();
  critter(g, same, same, 1, { ...s, cx: 0, cy: 0 }, t);
};

// ---- the cleaver flies to and fro over the hood and the pan rack
/** From one end x to the other and back in `period` seconds: it turns softly at the ends and goes
 *  `top` tiles a second in the middle. A longer period is spent at the ends. speed: radians a second it spins.
 *  reach: radius of the disc that the blade and its handle sweep, which hurts whichever way they point. */
export const cleaverAt = ([from, to], up, { period, top, speed, reach }) => {
  const leg = period / 2, n = Math.max(1, top * leg / Math.abs(to - from)); // the way gone is a power of time, and n its steepness in the middle
  return (t) => {
    const k = Math.floor(t / leg), u = t / leg - k, way = k % 2 ? -1 : 1, near = Math.min(u, 1 - u) * 2, half = near ** n / 2;
    const f = u < .5 ? half : 1 - half, v = n * near ** (n - 1) / leg;
    return { x: way > 0 ? from + (to - from) * f : to - (to - from) * f, up, r: reach, vx: (to - from) * v * way, vy: 0, kind: 'cleaver', turn: t * speed };
  };
};
export const drawCleaver = (g, s) => blade(g, same, same, 1, { ...s, cx: 0, cy: 0 });

// ---- the mouse runs to and fro along the floor, and keeps away from the burning match
const RISE = .5, DUCK = .15; // seconds in which it gets up again and in which it cowers down
const ABOVE = 3.5, EASE = .7; // the fire does not scare it from higher than this; tiles beyond the gap at which it feels safe again
const CHASED = 2, SLOW = .8; // tiles a second at which he drives it, and the least it runs on its rounds
const BIG = moverOf('mouse').radius, SMALL = .3; // how large it is running and cowering
/** The mouse's way: left and right are the ends and period the seconds there and back. With the
 *  fire nearer than `gap` tiles it turns away and runs as fast as it takes to keep the gap, at most
 *  `flee` tiles a second, and otherwise goes on with its rounds. It cowers only when he drives it into
 *  a corner: beyond `den` or at the left end. Gives `at`, where it is, and `react`, its mind:
 *  undefined until the first fright, then { x, dir, v, t, his, afraid } as it was at t, his being where he
 *  was, with `down` from when it cowers or `up` from when it gets up, and { x, dir, calm, rise } once the fire is out. */
export const mouseWays = ({ left, right, period, gap, flee, den }) => {
  const run = right - left, w = Math.PI * 2 / period;
  const round = (k) => ({ x: left + run * (1 - Math.cos(k)) / 2, vx: run * Math.sin(k) / 2 * w, low: 0 });
  const usual = (x) => Math.max(SLOW, w * Math.sqrt(Math.max(0, (x - left) * (right - x)))); // its speed at x on its rounds
  const lowness = (t, m) => (m.down !== undefined ? Math.min(1, (t - m.down) / DUCK) : m.up !== undefined ? Math.max(0, 1 - (t - m.up) / RISE) : 0);
  const where = (t, mind) => {
    if (!mind) return round(t * w);
    if (mind.calm === undefined) return { x: mind.x, vx: mind.v, low: lowness(t, mind), afraid: mind.afraid };
    const since = t - mind.calm;
    if (since < mind.rise) return { x: mind.x, vx: 0, low: 1 - since / RISE - (1 - mind.rise / RISE) };
    const k = Math.acos(Math.max(-1, Math.min(1, 1 - 2 * (mind.x - left) / run))); // goes on from here
    return round((mind.dir > 0 ? k : -k) + (since - mind.rise) * w);
  };
  // from its feet to its back, and its ears; it is lower as it cowers
  const body = ({ x, vx, low }) => { const way = Math.sign(vx), q = 1 - .32 * low; return [{ x: x + .06 * way, up: 0, w: 1.3, h: .64 * q }, { x: x + .1 * way, up: .76 * q, r: .25 * q }]; };
  return {
    at: (t, mind) => { const s = where(t, mind), r = BIG + (SMALL - BIG) * s.low; return { ...s, up: r, tall: r, parts: body(s), vy: 0 }; },
    react: (mind, him, t) => {
      const now = where(t, mind), { x, low } = now, noticed = mind && mind.calm === undefined;
      let dir = noticed ? mind.dir : now.vx < 0 ? -1 : 1;
      if (!him.done.has('flame')) return noticed ? { x, dir, calm: t, rise: low * RISE } : mind;
      const far = him.up > ABOVE ? Infinity : Math.abs(him.x - x), near = far < gap;
      if (!near && !noticed) return mind;
      const dt = noticed ? Math.min(.05, t - mind.t) : 0, state = { x, dir, v: 0, t, his: him.x, afraid: far < gap + EASE };
      if (dt === 0 && noticed) return mind;
      const away = him.x > x ? -1 : 1, comes = dt ? (him.x - mind.his) / dt * away : 0; // tiles a second towards it
      const corner = away > 0 ? x >= den : x <= left + .01;
      const down = mind?.down !== undefined;
      if (down ? far < gap + EASE : near && corner && (comes > CHASED || far < gap - EASE)) return { ...state, dir: away, down: down ? mind.down : t - low * DUCK };
      if (down) return { ...state, up: t };
      if (low > 0) return { ...state, up: mind.up ?? t - (1 - low) * RISE };
      if (near) dir = away;
      const v = near ? Math.max(usual(x), Math.min(flee, Math.max(0, comes) + (gap - far) * 6)) : usual(x);
      let next = x + dir * v * dt;
      if (next >= right || next <= left) { next = Math.max(left, Math.min(right, next)); if (!near) dir = -dir; }
      return { ...state, x: next, dir, v: next === x ? 0 : Math.sign(next - x) * v };
    },
  };
};
export const drawMouse = (g, s, t) => {
  const look = moverOf('mouse'), k = s.low, toHim = gaze(g, 0, 0)[0] < 0 ? -1 : 1;
  g.translate(k * Math.sin(t * 70) * .025, s.tall); // stands on the floor, trembling
  g.scale(s.vx ? Math.sign(s.vx) : toHim, 1 - .32 * k); g.translate(0, -BIG);
  look.draw(g, s.vx ? t : 0);
  if (!s.afraid && k < .5) { eyes(g, look.eyes, 1); return; }
  const [x, y] = look.eyes, [lx, ly] = gaze(g, x, y);
  for (const d of [-1, 1]) { // wide and round, the brows up in the middle
    const ex = x + d * .12, r = .12;
    poly(g, '#fff', ex - r, y, ex - r * .6, y - r * 1.3, ex + r * .6, y - r * 1.3, ex + r, y, ex + r * .6, y + r, ex - r * .6, y + r);
    const ix = ex + lx * .05, iy = y - .01 + ly * .05;
    poly(g, '#1a1018', ix - .035, iy - .045, ix + .035, iy - .045, ix + .035, iy + .045, ix - .035, iy + .045);
    line(g, '#1a1018', .04, ex - d * .06, y - .25, ex + d * .12, y - .17);
  }
  if (k > .5) for (const [px, py] of [[.5, .16], [.68, .2]]) poly(g, '#ff9db0', px - .07, py + .1, px - .05, py - .06, px + .05, py - .08, px + .08, py + .08); // paws before its mouth
};
