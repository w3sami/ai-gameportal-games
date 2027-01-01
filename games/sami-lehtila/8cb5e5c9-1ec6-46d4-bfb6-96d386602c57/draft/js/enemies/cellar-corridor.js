// cellar-corridor: what moves there, when and where, and how it looks
import { ballRow, eyes, line, place, poly, rect, ring, shade } from '../props.js';
import { JET, LEVELS, WEB, passes, smooth } from '../rooms/cellar-corridor-plan.js';

const TAU = Math.PI * 2, clamp = (k) => Math.max(0, Math.min(1, k));
const ringAt = (x, y, n, r, from) => ring(n, r, from).map((v, i) => v + (i % 2 ? y : x));

// ---- the valves. Each shakes and swells when the lump in the pipe comes near and blows
// as it goes by: the low ones over the head of whoever is crouched, the others upwards.
// The low ones turn round after each blow, so that every other round goes to the left.
const WARN = .75, TURN = [.3, .85]; // TURN: seconds after a blow when it begins and ends to turn
/** cycle: seconds from lump to lump; blow: how many seconds the steam lasts. */
export const steamAt = ({ x, s, rises }, cycle, blow) => (t) => {
  const since = ((t - passes(s, cycle)) % cycle + cycle) % cycle, left = cycle - since, on = since < blow;
  const side = rises || Math.floor((t - passes(s, cycle)) / cycle) % 2 === 0 ? 1 : -1, turned = rises ? 0 : smooth((since - blow - TURN[0]) / (TURN[1] - TURN[0])), face = side * Math.cos(turned * Math.PI);
  const power = on ? Math.min(clamp(since / .14), clamp((blow - since) / .22)) : 0;
  const base = { x, up: rises ? 5.2 : JET.up, rises, face, since, power, warn: left < WARN ? 1 - left / WARN : 0, phase: on ? 'blow' : left < WARN ? 'warn' : 'rest', safe: power < .5, vx: on && !rises ? side * 7 : 0, vy: on && rises ? -9 : 0 };
  // from the nozzle on, narrow at first and then wider: from and to are shares of its length
  const far = Math.max(.1, power) * (rises ? JET.tall - .4 : JET.long - .1), piece = (from, to, wide) => (rises ? { x, up: 5.62 + far * from, w: wide, h: far * (to - from) } : { x: x + side * (.42 + far * (from + to) / 2), up: JET.up - wide / 2, w: far * (to - from), h: wide });
  return { ...base, parts: [piece(0, .34, .36), piece(.32, 1, JET.h)] };
};
const puff = (g, x, y, r, a, turn) => {
  g.globalAlpha = clamp(a); poly(g, '#b9d3e4', ...ringAt(x, y, 8, r, turn)); poly(g, '#ffffff', ...ringAt(x - r * .12, y - r * .16, 8, r * .76, turn));
};
/** Steam to the right of 0,0, `long` tiles of it; wide: how it opens. */
function plume(g, long, wide, power, t) {
  g.save(); const all = g.globalAlpha;
  g.globalAlpha = all * .85 * power; poly(g, '#e4f3fb', 0, -.09, long * .55, -wide * .6, long * .55, wide * .6, 0, .09); g.globalAlpha = all;
  for (let i = 0; i < 11; i++) { const f = (t * 2.6 + i / 11) % 1; puff(g, f * long, Math.sin(i * 2.4 + t * 3) * wide * .3 * f, .1 + f * wide * .62, all * (.95 - f * f * .75) * power, i + t * 2); }
  g.restore();
}
export function valve(g, h, t) {
  const { rises, warn, power } = h, shake = (warn + power * .6) * Math.sin(t * 64) * .035, swell = 1 + warn * .14 + power * .06;
  g.save();
  if (rises) { g.save(); g.translate(0, -.42); g.rotate(-Math.PI / 2); plume(g, (JET.tall - .5) * power, .42, power, t); g.restore(); } else { g.save(); g.scale(h.face < 0 ? -1 : 1, 1); g.translate(.42, 0); plume(g, (JET.long - .25) * power, .4, power, t); g.restore(); }
  if (warn > .3) for (let i = 0; i < 3; i++) { const f = (t * 3 + i / 3) % 1; g.save(); if (rises) puff(g, Math.sin(i * 4) * .1, -.45 - f * .3, .07 + f * .07, .8 - f * .7, i); else puff(g, (h.face < 0 ? -1 : 1) * (.45 + f * .3), Math.sin(i * 4) * .1, .07 + f * .07, .8 - f * .7, i); g.restore(); }
  g.translate(shake, 0);
  const brass = '#e9a92f', dark = shade(brass, -.42), lit = shade(brass, .5);
  if (rises) {
    // a nozzle on the pipe with the face in the pipe's front
    poly(g, dark, -.24, .06, -.17, -.3, .17, -.3, .24, .06); poly(g, brass, -.24, .06, -.17, -.3, .02, -.3, .02, .06); rect(g, dark, -.24, -.42, .48, .14); rect(g, lit, -.24, -.42, .3, .06);
    g.translate(0, .42);
  } else {
    // hangs from the pipe by its neck, blows to the side its nozzle points to
    rect(g, dark, -.13, -.6, .26, .4); rect(g, brass, -.13, -.6, .14, .4); rect(g, dark, -.22, -.52, .44, .12); rect(g, lit, -.22, -.52, .28, .05);
    const k = h.face, nose = [.2, -.17, .42, -.13, .42, .13, .2, .17].map((v, i) => (i % 2 ? v : v * k));
    poly(g, dark, ...nose); rect(g, dark, .44 * k - .06, -.2, .12, .4); rect(g, lit, .44 * k - .06, -.2, .12, .12);
  }
  g.scale(swell, swell);
  poly(g, dark, ...ring(8, .36, TAU / 16)); poly(g, brass, ...ring(8, .31, TAU / 16)); poly(g, lit, -.28, -.1, -.13, -.28, .12, -.28, -.2, .06);
  // the red wheel turns open under the face
  place(g, 0, rises ? .5 : .43, 1, () => { rect(g, '#59646e', -.04, -.2, .08, .2); const w = .34 * Math.abs(Math.cos(h.power ? t * 9 : 0)) + .08; rect(g, '#8f1626', -w, -.06, w * 2, .15); rect(g, '#ff4b4b', -w, -.06, w * 2, .07); });
  place(g, rises ? 0 : h.face * .05, -.02, 1.45, () => eyes(g, [0, 0], .45 + .55 * Math.max(warn, power)));
  g.restore();
}

// ---- the spider under the pipe. Whoever walks below wakes it: it scurries along the pipe
// to be over him, stops, and drops. After a while of snapping it is out of breath and
// climbs back, and then it can be passed. The mind: x where it is; `seen` when it woke,
// `hit` when it let go, `rest` when it was up again, `last` the moment of all this.
const SPIDER = { notice: 2.6, wake: .7, hold: .22, pace: 4.5, drop: .26, climb: 1.5, rest: .7 };
/** snap: how many seconds it stays down. */
export const lurker = (snap) => (mind, him, t) => {
  const { notice, wake, hold, pace, drop, climb, rest } = SPIDER, x = mind?.x ?? WEB.home;
  if (mind?.hit !== undefined) return t - mind.hit < drop + snap + climb ? mind : { x, rest: t };
  if (mind?.seen !== undefined) {
    const s = t - mind.seen, to = Math.max(WEB.from, Math.min(WEB.to, him.x)), far = pace * Math.max(0, Math.min(.1, t - mind.last));
    if (s >= wake) return { x, hit: t, snap };
    return { ...mind, x: s < wake - hold ? x + Math.max(-far, Math.min(far, to - x)) : x, last: t };
  }
  const near = him.up > -.5 && him.up < 3 && him.x > WEB.from - 1.2 && him.x < WEB.to + 1.2 && Math.abs(him.x - x) < notice;
  return near && !(t - mind?.rest < rest) ? { x, seen: t, last: t } : mind;
};
/** What of a spider at x, up hurts: its body and its jaws, not the legs. */
export const spiderParts = (x, up, size = 1) => [{ x, up: up + .05 * size, r: .46 * size }, { x, up: up - .24 * size, r: .2 * size }];
export function spiderAt(t, mind) {
  const { wake, drop, climb } = SPIDER, x = mind?.x ?? WEB.home, put = (up, more) => ({ x, up, parts: spiderParts(x, up), warn: 0, open: 0, safe: true, ...more });
  if (mind?.seen !== undefined) { const s = t - mind.seen; return put(WEB.up, { phase: 'wake', open: clamp(s / .15), warn: clamp(s / wake), runs: s < wake - SPIDER.hold }); }
  if (mind?.hit === undefined) return put(WEB.up, { phase: 'asleep' });
  const s = t - mind.hit, down = s - drop, deep = WEB.up - WEB.low;
  if (down < 0) return put(WEB.up - deep * (s / drop) ** 2, { phase: 'drop', open: 1, safe: false, vy: 20 });
  if (down < mind.snap) return put(WEB.low + Math.abs(Math.sin(down * 9)) * .3 * Math.max(0, 1 - down / .7), { phase: 'snap', open: 1, bite: Math.abs(Math.sin(down * 14)), safe: false });
  return put(WEB.low + deep * smooth((down - mind.snap) / climb), { phase: 'climb', open: .3, tired: true });
}
export function spider(g, h, t) {
  const top = h.up - WEB.hook, hung = h.phase === 'drop' || h.phase === 'snap' || h.phase === 'climb';
  if (hung) { line(g, '#ffffff', .045, 0, top, 0, -.3); for (let y = top + .3; y < -.5; y += .5) rect(g, '#cfe4f2', -.05, y, .1, .05); }
  g.save(); if (h.warn && !h.runs) g.translate(Math.sin(t * 62) * .04, 0);
  // eight legs: folded asleep, spread in the fall, paddling on the way up
  const wide = h.phase === 'asleep' ? .62 : hung ? 1.05 : .9, beat = h.phase === 'climb' ? 9 : h.runs ? 26 : h.phase === 'snap' ? 12 : 0;
  for (const d of [-1, 1]) for (let i = 0; i < 4; i++) {
    const swing = beat ? Math.sin(t * beat + i * 1.7 + d) * .09 : 0, a = -.75 + i * .42 + swing, kx = d * (.34 + wide * .32), ky = a * .55 - (hung ? .22 : .16), fx = d * (.28 + wide * (.5 - Math.abs(i - 1.5) * .06)), fy = hung ? a * .75 + .22 : -.36 + i * .1 + (h.phase === 'asleep' ? .12 : 0);
    line(g, '#2a0f3d', .1, d * .2, a * .24, kx, ky, fx, fy); line(g, '#ff8a2e', .045, kx, ky, fx, fy);
  }
  poly(g, '#2a0f3d', ...ringAt(0, -.05, 9, .46, .2)); poly(g, '#7a2fc0', ...ringAt(0, -.06, 9, .4, .2)); poly(g, '#a95cf0', -.36, -.1, -.26, -.34, 0, -.45, .16, -.4, -.1, -.1);
  poly(g, '#ffd23e', 0, -.44, .1, -.34, 0, -.24, -.1, -.34);
  // jaws
  const gape = h.bite === undefined ? .02 : .03 + h.bite * .09;
  poly(g, '#2a0f3d', -.24, .16, .24, .16, .16, .36, -.16, .36); for (const d of [-1, 1]) poly(g, '#fff8e2', d * (.03 + gape), .2, d * (.17 + gape), .2, d * (.07 + gape * .3), .46);
  if (h.open) place(g, 0, .02, 1.75, () => eyes(g, [0, 0], h.open)); else for (const d of [-1, 1]) line(g, '#2a0f3d', .05, d * .1, .02, d * .27, .02);
  if (h.tired) for (const d of [-1, 1]) { const f = (t * 1.5 + d * .25 + 1) % 1; poly(g, '#7fd4ff', d * (.4 + f * .3), -.3 + f * .4, d * (.4 + f * .3) + .05, -.2 + f * .4, d * (.4 + f * .3), -.15 + f * .4, d * (.4 + f * .3) - .05, -.2 + f * .4); }
  g.restore();
}

// ---- drops that grow until they have a face, fall and burst into two that hop aside
const DROP = { r: .3, small: .2, hop: .5, hops: 2, hang: .35 };
/** round: seconds from drop to drop; grow: how many of them it grows; aside: how far each half gets. */
export const dropAt = ([x, from, onto], offset, round, grow, aside) => (t) => {
  const { r, small, hop, hops, hang } = DROP, s = (t + offset * round) % round, high = from - r * 1.3, fall = Math.sqrt(Math.max(.1, high - onto - r) / 13), hit = grow + hang + fall;
  if (s < grow + hang) return { x, up: high, r, safe: true, size: smooth(s / grow) * .85 + .15 * clamp(s / .3), full: clamp((s - grow) / hang), phase: 'grow' };
  if (s < hit) { const f = s - grow - hang; return { x, up: high - 13 * f * f, r, size: 1, full: 1, vy: 26 * f, phase: 'fall' }; }
  const f = (s - hit) / hop;
  if (f >= hops) return { x, up: onto + small, r, safe: true, size: 0, burst: f - hops, aside, phase: 'gone' };
  const n = f % 1, out = aside * f / hops, up = onto + small + 4 * (f < 1 ? .55 : .35) * n * (1 - n);
  return { x, up: onto, halves: true, out, lift: up - onto, since: s - hit, parts: [-1, 1].map((d) => ({ x: x + d * out, up, r: small + .05 })), phase: 'split' };
};
const bead = (g, r, long) => {
  poly(g, '#0d4fa8', 0, -r - long, r * .62, -r * .55, r, .02, r * .7, r * .72, 0, r, -r * .7, r * .72, -r, .02, -r * .62, -r * .55);
  poly(g, '#2f9bff', 0, -r - long, r * .5, -r * .5, r * .82, .02, r * .5, r * .6, -r * .1, r * .84, -r * .66, r * .6, -r * .86, .02, -r * .55, -r * .5); poly(g, '#b8ecff', -r * .1, -r * .9 - long * .4, -r * .2, -r * .3, -r * .55, r * .3, -r * .7, 0, -r * .45, -r * .5);
};
export function drop(g, h, t) {
  if (h.halves) {
    if (h.since < .25) for (let i = 0; i < 6; i++) { const a = -.4 - i * .46, d = .2 + h.since * 3; rect(g, '#b8ecff', Math.cos(a) * d - .04, Math.sin(a) * d * .8 - .04, .09, .09); }
    for (const d of [-1, 1]) place(g, d * h.out, -h.lift, 1, () => { bead(g, DROP.small + .05, .05); place(g, 0, .02, .95, () => eyes(g, [0, 0], 1)); }, d * .18);
    return;
  }
  if (h.phase === 'gone') { if (h.burst < .5) { g.translate(0, DROP.small); for (const d of [-1, 1]) { const x = d * h.aside, k = 1 - h.burst * 2; poly(g, '#2f9bff', x - .35, 0, x - .15, -.1 * k, x + .15, -.1 * k, x + .35, 0); } } return; }
  const k = h.size, full = h.phase === 'fall' ? 0 : h.full;
  // it hangs by its tip, so it grows downwards
  g.translate(Math.sin(t * 58) * .035 * full, -DROP.r * 1.3 * (1 - k)); g.scale(k, k);
  bead(g, DROP.r, h.phase === 'fall' ? .28 : .1);
  place(g, 0, .03, 1.35, () => eyes(g, [0, 0], clamp((k - .55) * 2.6)));
}

// ---- a pair of pliers that walks to and fro on its handles along the low pipe, jaws up.
// At each end it stands, turns and snaps twice before it sets off again.
const WALK = [6.75, 12.35], STAND = 1.1;
/** pace: tiles a second. */
export const pliersAt = (pace) => (t) => {
  const [a, b] = WALK, go = (b - a) / pace, s = t % (2 * (go + STAND)), back = s >= go + STAND, q = back ? s - go - STAND : s, walks = q < go, f = Math.min(1, q / go), dir = back ? -1 : 1;
  const x = back ? b + (a - b) * f : a + (b - a) * f, since = q - go, up = LEVELS[1][1], step = walks ? Math.sin((x - a) * TAU / 1.1) : 0;
  const way = walks || since < STAND * .5 ? dir : -dir, gape = walks ? .16 + .1 * Math.sin(t * 7) : .42 * Math.abs(Math.sin(since / STAND * TAU)), hip = up + .8 + Math.abs(step) * .07;
  // the face, the jaws turned about it and the bent handles
  const parts = [{ x, up: hip + .06, r: .33 }, ...[-1, 1].flatMap((d) => {
    const jaw = (u, v) => [x + way * d * (u * Math.cos(gape) + v * Math.sin(gape)), hip + .12 + v * Math.cos(gape) - u * Math.sin(gape)], knee = [x + way * d * .3, up + .45];
    return [...ballRow(jaw(.17, .2), jaw(.18, .6), .17), ...ballRow([x + way * d * .06, hip], knee, .12), ...ballRow(knee, [x + way * d * (.24 + .16 * step * d), up + .12], .12)];
  })];
  return { x, up, dir: way, step, walks, gape, phase: walks ? 'walk' : 'snap', vx: walks ? dir * pace : 0, parts };
};
export function pliers(g, h, t) {
  const lift = Math.abs(h.step) * .07;
  g.scale(h.dir, 1);
  const hip = -.8 - lift;
  // the handles are its legs
  for (const d of [-1, 1]) {
    const swing = .24 + .16 * h.step * d, foot = d * swing, y = -Math.max(0, h.step * -d) * .1, c = d < 0 ? '#c81e36' : '#ff3f4f';
    line(g, shade(c, -.45), .24, d * .04, hip, d * .3, -.45 + y, foot, -.04 + y); line(g, c, .15, d * .04, hip, d * .3, -.45 + y, foot, -.04 + y); poly(g, shade(c, -.45), foot - .13, y, foot - .1, y - .14, foot + .16, y - .14, foot + .24, y);
  }
  // jaws, toothed on the inside, hinged at the face
  for (const d of [-1, 1]) place(g, 0, hip - .12, 1, () => {
    poly(g, '#3d6b8c', d * -.1, .1, d * .32, .02, d * .42, -.34, d * .3, -.7, d * .03, -.78, d * .05, -.3); poly(g, d < 0 ? '#d6f0ff' : '#8cc6e8', d * -.04, .04, d * .26, -.02, d * .35, -.34, d * .25, -.64, d * .05, -.7, d * .08, -.28);
    for (let i = 0; i < 4; i++) poly(g, '#ffffff', d * .06, -.32 - i * .1, d * -.02, -.37 - i * .1, d * .06, -.42 - i * .1);
  }, d * h.gape);
  poly(g, '#234a66', ...ringAt(0, hip - .06, 8, .32, TAU / 16)); poly(g, '#5fa8d3', ...ringAt(0, hip - .06, 8, .26, TAU / 16));
  place(g, 0, hip - .06, 1.45, () => eyes(g, [0, 0], 1));
}
