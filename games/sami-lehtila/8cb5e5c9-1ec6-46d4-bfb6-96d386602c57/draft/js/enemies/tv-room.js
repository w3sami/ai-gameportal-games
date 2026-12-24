// tv-room: what comes out of the television and what else moves there
import { eyes, line, place, poly, rect, ring, rnd } from '../props.js';
import { BOWL, CABLE, KICK, LEVELS, OUT, TAU, TUBE, TUNED_IN, TV, moving } from '../rooms/tv-room-plan.js';

const smooth = (k) => { const f = Math.max(0, Math.min(1, k)); return f * f * (3 - 2 * f); };
// What is on its way out is seen small and far away in the tube first, and grows.
const FAR = .22, NEAR = .72;
/** Its size while it is still behind the glass, s seconds into its show. */
const coming = (s) => FAR + (NEAR - FAR) * smooth((s - TUNED_IN) / (OUT - TUNED_IN));
const hidden = { x: TUBE.x, up: TUBE.up, r: .4, size: 0, inside: true, safe: true };
/** Draws in the tube only while s is inside it. 0,0 is where s is; s.mid is its x in the room. */
function behindGlass(g, s, draw) {
  if (!s.size) return;
  g.save();
  if (s.inside) { g.beginPath(); g.rect(TUBE.x - TUBE.w / 2 - s.mid, s.up - TUBE.up - TUBE.h / 2, TUBE.w, TUBE.h); g.clip(); }
  try { draw(); } finally { g.restore(); }
}
/** Leaps from stop to stop. stops: [time, x, up, height of the leap that starts there]. */
function leaps(s, stops) {
  const i = Math.max(0, stops.findLastIndex(([at]) => at <= s)), [t0, x0, up0, arc] = stops[i], [t1, x1, up1] = stops[Math.min(i + 1, stops.length - 1)];
  const f = t1 > t0 ? Math.min(1, (s - t0) / (t1 - t0)) : 0;
  return { x: x0 + (x1 - x0) * f, up: up0 + (up1 - up0) * f + 4 * arc * f * (1 - f), f, i, way: Math.sign(x1 - x0), air: t1 - t0 };
}

// ---- what the recliner and the television know of him. He lands on the chair: its
// footrest kicks. If the football is in front of it then, the ball flies into the goal on
// the screen and the television is out cold until its next show, and the popcorn maker
// gets no power from it. The mind: `on` that he stands on the chair, `at` when he landed,
// `from` where the ball was kicked from, `goal` when it went in, `until` when they wake.
export const FLIGHT = .5;
export const sitter = (air, path) => (mind, him, t) => {
  const on = LEVELS.some(([a, b, up]) => him.x > a - .3 && him.x < b + .3 && Math.abs(him.up - up) < .005);
  if (on && !mind?.on) {
    const foot = t + KICK, { show, s, next } = air(foot), q = path(s);
    if (show === 'football' && q.near && !(mind?.until > t)) return { on, at: t, from: [q.x, q.up], goal: foot + FLIGHT, until: next };
    return { ...mind, on, at: t };
  }
  if (!on && mind && t > mind.at + 1 && !(mind.until > t)) return undefined;
  return mind && mind.on !== on ? { ...mind, on } : mind;
};
/** at(t) that stays away while the television is out cold. */
const awake = (at, away) => (t, mind) => (mind?.until > t ? away : at(t));

// ---- snowfall: flakes sail up out of the tube and come down all over the room.
// [where it falls, seconds after the first one]
export const FLAKES = [[6, 0], [14.2, .15], [8.1, .5], [16.8, .55], [3.5, .8], [12.6, 1.05]];
const RISE = 1.05, MELT = .35;
/** speed: tiles a second on the way down */
export const snowTime = (speed) => OUT + FLAKES.at(-1)[1] + RISE + 9.5 / speed + MELT;
export const flakeAt = (air, [x, late], speed) => moving(awake((t) => {
  const { show, s } = air(t), up = s - OUT - late, top = 9.9, fall = (top - .4) / speed;
  if (show !== 'snow' || s < TUNED_IN || up > RISE + fall + MELT) return hidden;
  const turn = t * 1.1 + x;
  if (up < 0) return { ...hidden, x: TUBE.x + (x - 10) * .14, up: TUBE.up + Math.sin(t * 2 + x * 3) * .5, size: coming(s) * .55, turn };
  if (up < RISE) { const f = up / RISE, e = 1 - (1 - f) ** 2; return { x: TUBE.x + (x - TUBE.x) * f, up: TUBE.up + (top - TUBE.up) * e, r: .42, size: .4 + .6 * f, turn, safe: f < .75 }; }
  const down = up - RISE, melt = Math.max(0, down - fall) / MELT;
  return { x: x + Math.sin(down * 2.4) * .35, up: top - Math.min(down, fall) * speed, r: .42, size: 1, melt, turn, safe: melt > 0 };
}, hidden));
export function flake(g, s) {
  behindGlass(g, s, () => {
    if (s.melt) { g.translate(0, .4); g.scale(1 + s.melt * .7, Math.max(.05, 1 - s.melt)); g.translate(0, -.4); }
    g.scale(s.size, s.size);
    place(g, 0, 0, 1, () => {
      for (let i = 0; i < 6; i++) place(g, 0, 0, 1, () => {
        poly(g, '#4aa3e0', -.075, 0, -.075, -.5, 0, -.6, .075, -.5, .075, 0);
        for (const d of [-1, 1]) poly(g, '#4aa3e0', 0, -.26, d * .22, -.45, d * .27, -.36, 0, -.13);
        poly(g, '#e9f8ff', -.04, 0, -.04, -.49, 0, -.55, .04, -.49, .04, 0);
        for (const d of [-1, 1]) poly(g, '#e9f8ff', 0, -.25, d * .21, -.42, d * .235, -.37, 0, -.17);
      }, i * TAU / 6);
      poly(g, '#4aa3e0', ...ring(6, .34)); poly(g, '#bfe6fb', ...ring(6, .29)); poly(g, '#ffffff', ...ring(6, .29).slice(4, 10), 0, 0);
    }, s.turn);
    place(g, 0, .02, 1.45, () => eyes(g, [0, 0], 1));
  });
}
// The small snow that blows out with them harms nobody.
export const blizzardAt = (air) => (t) => { const { show, s } = air(t); return { x: 10, up: 0, r: .1, safe: true, s: show === 'snow' ? s : 0 }; };
export function blizzard(g, { s }) {
  for (let i = 0; i < 70; i++) {
    const up = s - OUT - rnd(i) * 1.9, x = 1.5 + rnd(i + .3) * 17, top = 7 + rnd(i + .6) * 4, fall = top / (2.4 + rnd(i + .8) * 1.4);
    if (up < 0 || up > .9 + fall) continue;
    const f = Math.min(1, up / .9), h = up < .9 ? 1.6 + (top - 1.6) * (1 - (1 - f) ** 2) : top - (up - .9) * top / fall, r = .04 + rnd(i + .1) * .055;
    place(g, (x - 10) * f + Math.sin(up * 3 + i) * .2, -h, 1, () => poly(g, '#e9f8ff', ...ring(5, r)), i + up);
  }
}

// ---- the football: out, a bounce, and then it hops in front of the footrest for a while
// before it goes back into the tube, unless it is kicked there
const R = .48, HOP = .55, SPOT = 6.65, THERE = 2.4;
/** The ball's way when nobody kicks it, s seconds into its show. stay: how long it hops in
 *  front of the footrest, high: how high. `near` while the footrest reaches it. */
export function ballPath(stay, high) {
  const hops = Math.max(1, Math.round(stay / HOP)), left = THERE + hops * HOP;
  const stops = [[OUT, TUBE.x, TUBE.up, .7], [1.95, 8.3, R, .55], ...Array.from({ length: hops }, (_, i) => [THERE + i * HOP, SPOT, R, high]), [left, SPOT, R, .55], [left + .5, 8.3, R, .9], [left + 1.1, TUBE.x, TUBE.up, 0], [left + 1.4, TUBE.x, TUBE.up, 0]];
  const path = (s) => {
    if (s < TUNED_IN || s >= left + 1.4) return hidden;
    if (s < OUT) return { ...hidden, r: R, size: coming(s), turn: s * 5 };
    const q = leaps(s, stops), home = s - left - .85, size = s < 1.7 ? NEAR + (1 - NEAR) * (s - OUT) / .3 : home > 0 ? Math.max(FAR, 1 - home / .5) : 1;
    const touch = q.i > 0 && q.i < hops + 4 ? Math.max(0, 1 - q.f * q.air / .09) : 0;
    return { x: q.x, up: q.up, r: R, size, turn: q.x * 1.9, inside: home > .25, safe: s < OUT + .12 || home > .15, touch, near: s > THERE - .2 && s < left + .12 };
  };
  return Object.assign(path, { time: left + 1.4 });
}
export const ballAt = (air, path) => moving((t, mind) => {
  const { show, s } = air(t), from = mind?.until > t && mind.from;
  if (!from || t < mind.goal - FLIGHT) return show === 'football' ? path(s) : hidden;
  const f = (t - mind.goal) / FLIGHT + 1, net = t - mind.goal;
  if (net > .45) return hidden;
  if (net > 0) return { ...hidden, r: R, x: TUBE.x + .2, up: TUBE.up - net ** 2 * 3, size: .5, turn: 9 };
  return { x: from[0] + (TUBE.x + .2 - from[0]) * f, up: from[1] + (TUBE.up - from[1]) * f + 3.2 * f * (1 - f), r: R, size: 1 - .5 * f ** 2, turn: 3 + f * 6, fast: 1, safe: f > .75 };
});
export function ball(g, s) {
  behindGlass(g, s, () => {
    if (s.fast) { const v = Math.hypot(s.vx, s.vy) || 1, u = s.vx / v, w = s.vy / v; for (const [k, l] of [[-.28, .9], [0, 1.3], [.28, .8]]) line(g, '#ffffff90', .06, -u * .6 - w * k, -w * .6 + u * k, -u * (.6 + l) - w * k, -w * (.6 + l) + u * k); }
    g.scale(s.size * (1 + (s.touch ?? 0) * .18), s.size * (1 - (s.touch ?? 0) * .22));
    place(g, 0, 0, 1, () => {
      poly(g, '#20242e', ...ring(14, .55)); poly(g, '#ffffff', ...ring(14, .5));
      poly(g, '#20242e', ...ring(5, .19, .3));
      for (let i = 0; i < 5; i++) { const a = .3 + i * TAU / 5, p = (r, d) => [Math.cos(a + d) * r, Math.sin(a + d) * r]; line(g, '#20242e', .035, ...p(.18, 0), ...p(.36, 0)); poly(g, '#20242e', ...p(.34, 0), ...p(.42, -.3), ...p(.5, -.26), ...p(.5, .26), ...p(.42, .3)); }
    }, s.turn);
    // the light stays on the upper left while it rolls
    poly(g, '#1b2a5030', ...ring(14, .5, -.4).slice(0, 14), 0, .1);
    place(g, 0, -.04, 2.1, () => eyes(g, [0, 0], 1));
    line(g, '#20242e', .05, -.13, .27, 0, .21, .13, .27);
  });
}

// ---- the cactus climbs out of its western and stamps along the sofa and back
const cactusSize = (x, up, size, more) => ({ x, up, size, way: 1, f: 0, touch: 0, parts: [{ x, up: up + .45, r: .4 }, { x, up: up + 1.1, r: .42 }, { x: x - .55, up: up + .95, r: .2 }, { x: x + .55, up: up + .95, r: .2 }], ...more });
const gone = cactusSize(TUBE.x, .9, 0, { safe: true, inside: true });
export const CACTUS_TIME = 5;
export const cactusAt = (air, hop) => moving(awake((t) => {
  const { show, s } = air(t), put = cactusSize, stops = [[OUT, TUBE.x, .9, 1.1], [2, 13.4, 0, hop], [2.45, 14.6, 0, hop], [2.9, 15.8, 0, 0], [3.2, 15.8, 0, hop], [3.65, 14.6, 0, hop], [4.1, 13.4, 0, 1.3], [4.65, TUBE.x, .9, 0], [4.9, TUBE.x, .9, 0]];
  if (show !== 'desert' || s < TUNED_IN || s >= 4.9) return gone;
  if (s < OUT) return put(TUBE.x, .75, coming(s), { safe: true, inside: true });
  const q = leaps(s, stops), size = s < 1.7 ? NEAR + (1 - NEAR) * (s - OUT) / .3 : s > 4.4 ? Math.max(FAR, 1 - (s - 4.4) / .4) : 1;
  return put(q.x, q.up, size, { way: s < 3.05 ? 1 : -1, f: q.f, safe: s < OUT + .12 || s > 4.55, inside: s > 4.65, stand: s > 2.9 && s < 3.2 ? 1 : 0, touch: q.i > 0 && q.i < 7 ? Math.max(0, 1 - q.f * q.air / .12) : 0 });
}, gone));
export function cactus(g, s, t) {
  behindGlass(g, s, () => {
    g.scale(s.size * (1 + s.touch * .16), s.size * (1 - s.touch * .18));
    if (s.touch > .1) for (const d of [-1, 1]) for (const k of [.5, .8]) poly(g, '#e8c48a', d * k, -.02, d * (k + .1), -.2 * s.touch, d * (k + .22), -.02);
    const wave = Math.sin(t * 11) * .07;
    place(g, 0, 0, 1, () => {
      // boots
      for (const d of [-1, 1]) { poly(g, '#7a3416', d * .1 - .13, -.28, d * .1 + .13, -.28, d * .1 + .15, 0, d * .1 - .15, 0); poly(g, '#b5562a', .1 + d * .1 - .06, -.13, d * .1 + .33, -.1, d * .1 + .33, 0, d * .1 - .1, 0); }
      const limb = (d, c, lit) => {
        const y = -.82 + d * wave, top = -1.36 + d * wave;
        poly(g, c, d * .25, y + .14, d * .62, y + .14, d * .76, y, d * .78, top + .06, d * .67, top - .06, d * .55, top + .06, d * .52, y - .12, d * .25, y - .12);
        poly(g, lit, d * .25, y - .02, d * .56, y - .02, d * .62, top + .02, d * .55, top + .06, d * .52, y - .12, d * .25, y - .12);
      };
      limb(-1, '#23a04c', '#5fd873'); limb(1, '#17803d', '#23a04c');
      poly(g, '#17803d', -.4, -.24, -.44, -.8, -.4, -1.36, -.2, -1.62, .2, -1.62, .4, -1.36, .44, -.8, .4, -.24, .25, -.14, -.25, -.14);
      poly(g, '#23a04c', -.4, -.24, -.44, -.8, -.4, -1.36, -.2, -1.62, .08, -1.62, .16, -.8, .1, -.14, -.25, -.14);
      poly(g, '#5fd873', -.4, -.24, -.44, -.8, -.4, -1.36, -.2, -1.62, -.14, -1.62, -.24, -.8, -.22, -.14, -.25, -.14);
      // its spines stand out as it stamps
      const long = .11 + s.touch * .1 + s.stand * .05;
      for (const [x, y, u, v] of [[-.42, -.5, -1, .2], [-.43, -.78, -1, 0], [.42, -.5, 1, .2], [.43, -.7, 1, 0], [-.77, -1.1, -1, -.1], [.77, -1.1, 1, -.1], [-.66, -1.4, -.3, -1], [.66, -1.4, .3, -1], [-.68, -.72, -.5, .8], [.68, -.72, .5, .8]]) line(g, '#fff3c9', .045, x, y, x + u * long, y + v * long);
      for (const [x, y] of [[-.2, -.5], [.1, -.42], [.26, -.66], [-.05, -.68]]) { line(g, '#fff3c9', .03, x - .05, y - .05, x + .05, y + .05); line(g, '#fff3c9', .03, x + .05, y - .05, x - .05, y + .05); }
      // neckerchief, hat
      poly(g, '#e0263a', -.44, -.94, .44, -.94, .43, -.8, .06, -.76, -.02, -.52, -.18, -.76, -.43, -.8); poly(g, '#ff6a6a', -.44, -.94, 0, -.94, -.1, -.84, -.43, -.82);
      poly(g, '#a86a1c', -.86, -1.56, -.7, -1.46, .7, -1.46, .86, -1.56, .4, -1.62, -.4, -1.62); poly(g, '#f2b632', -.86, -1.6, -.68, -1.52, .68, -1.52, .86, -1.6, .36, -1.66, -.36, -1.66);
      poly(g, '#d9922a', -.36, -1.62, -.26, -2, -.08, -1.93, .08, -2.02, .27, -1.97, .36, -1.62); poly(g, '#f8cc55', -.36, -1.62, -.26, -2, -.08, -1.93, -.1, -1.62); rect(g, '#e0263a', -.36, -1.72, .72, .1);
    }, 0, s.way);
    place(g, s.way * .06, -1.22, 2, () => eyes(g, [0, 0], 1));
    line(g, '#0b3d1c', .05, s.way * .06 - .14, -.98, s.way * .06, -1.03, s.way * .06 + .14, -.98);
  });
}

// ---- popcorn: a seed flies up out of the popcorn maker, bursts at the top and comes down big.
// [where it lands, seconds after the first one]
export const CORNS = [[13.9, 0], [17.2, .3], [15, .6], [16.6, .9], [14.4, 1.2]];
const CORN_AIR = 1.25, POP = 1; // POP: seconds it rattles before the first one
/** high: how far over the bowl it bursts */
const unpopped = { x: BOWL[0], up: BOWL[1], r: .34, size: 0, safe: true };
export const cornAt = (air, [to, late], high) => moving(awake((t) => {
  const s = air(t).pop - POP - late, [x0, up0] = BOWL, land = .3;
  if (s < 0 || s > CORN_AIR + .3) return unpopped;
  const f = Math.min(1, s / CORN_AIR), peak = .42, up = f < peak ? up0 + high * (1 - (1 - f / peak) ** 2) : land + (up0 + high - land) * (1 - ((f - peak) / (1 - peak)) ** 2);
  const open = smooth((f - .34) / .1), gone = Math.max(0, s - CORN_AIR) / .3;
  return { x: x0 + (to - x0) * f, up, r: .34, size: 1 - gone, open, turn: f * 7 * Math.sign(to - x0), pop: f > .36 && f < .52 ? (f - .36) / .16 : 0, safe: open < .8 || gone > 0 };
}, unpopped));
export function corn(g, s) {
  if (!s.size) return;
  if (s.pop) for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .2, r = .42 + s.pop * .4; line(g, '#ffe37a', .06 * (1 - s.pop) + .01, Math.cos(a) * r, Math.sin(a) * r, Math.cos(a) * (r + .18), Math.sin(a) * (r + .18)); }
  g.scale(s.size, s.size);
  if (s.open < 1) place(g, 0, 0, 1.1 - s.open * .5, () => { poly(g, '#d9820f', 0, -.17, .13, .02, .08, .14, -.08, .14, -.13, .02); poly(g, '#ffc62e', 0, -.17, .02, .14, -.08, .14, -.13, .02); }, s.turn);
  if (!s.open) return;
  place(g, 0, 0, s.open, () => {
    const puffs = [[-.2, -.14, .22], [.19, -.17, .23], [.22, .14, .2], [-.18, .17, .21], [0, .02, .25]];
    for (const [x, y, r] of puffs) poly(g, '#e0a53a', ...ring(7, r + .045, x).map((v, i) => v + (i % 2 ? y : x)));
    for (const [x, y, r] of puffs) { const p = ring(7, r, x).map((v, i) => v + (i % 2 ? y : x)); poly(g, '#ffeeb8', ...p); poly(g, '#fffdf2', ...p.slice(6, 14), x, y); }
    poly(g, '#f0a51e', -.08, .2, .1, .18, .04, .32);
  }, s.turn * .5);
  place(g, 0, -.02, 1.6 * s.open, () => eyes(g, [0, 0], 1));
}

// ---- the power on its way along the cable, a lump in it that crackles. It hurts nobody
const LONG = CABLE.slice(1).map(([x, up], i) => Math.hypot(x - CABLE[i][0], up - CABLE[i][1])), WHOLE = LONG.reduce((a, b) => a + b);
export const surgeAt = (air) => (t, mind) => {
  const { surge } = air(t);
  if (surge === null || mind?.until > t) return { x: CABLE[0][0], up: CABLE[0][1], r: .2, safe: true, off: true };
  let far = Math.abs(surge) * WHOLE, i = 0;
  while (i < LONG.length - 1 && far > LONG[i]) far -= LONG[i++];
  const [x, up] = CABLE[i], [u, v] = CABLE[i + 1], f = Math.min(1, far / LONG[i]);
  return { x: x + (u - x) * f, up: up + (v - up) * f, r: .2, safe: true, turn: Math.atan2(up - v, u - x) };
};
export function surge(g, s, t) {
  if (s.off) return;
  place(g, 0, 0, 1, () => { poly(g, '#1c93d8', -.34, 0, -.14, -.17, .14, -.17, .34, 0, .14, .17, -.14, .17); poly(g, '#8fe6ff', -.24, 0, -.1, -.11, .1, -.11, .24, 0, .1, .11, -.1, .11); poly(g, '#ffffff', -.12, 0, 0, -.06, .12, 0, 0, .06); }, s.turn);
  const n = Math.floor(t * 18);
  for (let i = 0; i < 4; i++) { const a = rnd(n + i * 3.7) * TAU, p = (r, d) => [Math.cos(a + d) * r, Math.sin(a + d) * r]; line(g, i % 2 ? '#ffffff' : '#8fe6ff', .045, ...p(.18, 0), ...p(.3, .35), ...p(.38, -.15), ...p(.54, .15)); }
}

// ---- the television after a goal: the net shakes, then a test card and eyes that go round
export const dazedAt = (t, mind) => ({ x: TUBE.x, up: 0, w: TV.left + TV.right, h: TV.top, safe: true, since: mind?.until > t && mind.goal <= t ? t - mind.goal : -1, left: mind?.until - t });
export function dazed(g, { since, left }, t) {
  if (since < 0) return;
  const w = TUBE.w / 2, h = TUBE.h;
  g.translate(0, TUBE.h / 2 - TUBE.up);
  g.save(); g.beginPath(); g.rect(-w, -h, w * 2, h); g.clip();
  ['#e6ebf2', '#f2d13c', '#3cc8d8', '#3fbf5a', '#d14fc0', '#e0463c', '#3a5fd0'].forEach((c, i) => rect(g, c, -w + i * w * 2 / 7, -h, w * 2 / 7 + .01, h));
  rect(g, '#1a1c26', -w, -.42, w * 2, .42); for (let i = 0; i < 6; i++) rect(g, ['#1a1c26', '#4a4f5e', '#7d8494', '#aab1bf', '#d5dae3', '#ffffff'][i], -w + i * w / 3, -.42, w / 3 + .01, .2);
  for (const d of [-1, 1]) {
    poly(g, '#1a1018', ...ring(12, .5).map((v, i) => v + (i % 2 ? -1.2 : d * .62))); poly(g, '#ffffff', ...ring(12, .45).map((v, i) => v + (i % 2 ? -1.2 : d * .62)));
    const spiral = Array.from({ length: 22 }, (_, i) => { const a = i * .62 * d + t * 5 * d, r = .02 + i * .019; return [d * .62 + Math.cos(a) * r, -1.2 + Math.sin(a) * r]; }).flat(); line(g, '#c3152b', .06, ...spiral);
  }
  poly(g, '#1a1018', -.3, -.5, -.18, -.62, .16, -.62, .3, -.5); poly(g, '#ff5fa8', .02, -.52, .24, -.52, .2, -.24, .08, -.24); // its tongue hangs out
  if (since < .3) rect(g, '#ffffff' + Math.round((1 - since / .3) * 255).toString(16).padStart(2, '0'), -w, -h, w * 2, h);
  for (let y = -h; y < 0; y += .16) rect(g, '#00000022', -w, y, w * 2, .05);
  g.restore();
  // stars go round over it; confetti at the goal
  const k = Math.min(1, since * 3, left * 2);
  for (let i = 0; i < 5; i++) { const a = t * 2.6 + i * TAU / 5; place(g, .35 + Math.cos(a) * 1.7, -h - 1.05 + Math.sin(a) * .28, k * (.8 + Math.sin(a) * .25), () => poly(g, '#ffd24a', ...ring(10, .24, -TAU / 4 + t).map((v, n) => (Math.floor(n / 2) % 2 ? v * .45 : v)))); }
  if (since < 1.5) for (let i = 0; i < 36; i++) { const a = -TAU / 4 + (rnd(i) - .5) * 2.6, v = 4 + rnd(i + .5) * 4; place(g, Math.cos(a) * v * since * .8, -1 + Math.sin(a) * v * since + 5 * since ** 2, 1 - since / 1.5, () => rect(g, ['#ff5a3c', '#ffd24a', '#5fd873', '#5fc8ff', '#ff5fa8'][i % 5], -.07, -.05, .14, .1), i + since * 9); }
}
