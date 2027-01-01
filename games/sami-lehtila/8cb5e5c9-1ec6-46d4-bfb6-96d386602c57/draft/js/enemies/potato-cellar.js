// potato cellar: what moves there, when and where, and how it looks
import { pendulum } from '../motion.js';
import { THINGS_GREY, eyes, greyed, line, place, poly, rect, shade } from '../props.js';
import { BARROW, BINS, BOARDS, BRAID, BUMP, DARK, FALLS, GROWS, LANDS, LOFT, MASHED, RAMP, SHIVERS, SOIL, SPROUT, SPUD, STARTS, blob, clamp, mix, smooth, treadUp } from '../rooms/potato-cellar-plan.js';

const TAU = Math.PI * 2;
// ---- the sprouts of a bin. They open their eyes when he comes by, on the floor or on the
// lid, and after `tell` seconds the nearest one snatches at him, a little ahead if he is
// moving: a run gets past, lingering does not. Then it hangs limp for `limp` seconds. The mind: `see` when they noticed him and
// `from` where; `hit` when the snatch began, `n` which sprout, `to` its target
const OUT = .17, HOLD = .3, BACK = .4, ASIDE = 1.6, UPWARD = 2.5, NEAR = .6; // ASIDE and UPWARD: how far a sprout reaches
export const greedy = ({ x, w, h, roots }, tell, limp) => (mind, him, t) => {
  const near = him.x > Math.max(2, x - NEAR) && him.x < Math.min(18, x + w + NEAR) && him.up > -.5 && him.up < h + 1.4;
  if (mind?.to && t - mind.hit < OUT + HOLD + BACK + limp) return mind;
  if (!near) return undefined;
  if (!mind || mind.to) return { see: t, from: [him.x] };
  if (t - mind.see < tell) return mind;
  const moved = him.x - mind.from[0], aim = him.x + (Math.abs(moved) > .6 ? Math.sign(moved) * .5 : 0);
  const n = roots.reduce((a, r, i) => (Math.abs(x + r - aim) < Math.abs(x + roots[a] - aim) ? i : a), 0), rx = x + roots[n], up = him.up + .6;
  const dx = aim - rx, dy = up - BOARDS, k = 1 / Math.max(1, Math.hypot(dx / ASIDE, dy / UPWARD));
  return { hit: t, to: [clamp(rx + dx * k, 2.6, 17.4), BOARDS + dy * k], n: [n] };
};
const bend = ([ax, ay], [bx, by], [cx, cy], k) => [mix(mix(ax, bx, k), mix(bx, cx, k), k), mix(mix(ay, by, k), mix(by, cy, k), k)];
export const sproutsAt = ({ x, roots }) => (t, mind) => {
  const s = mind?.to ? t - mind.hit : 0, hitting = mind?.to ? mind.n[0] : -1, awake = mind ? (mind.to ? 1 : clamp((t - mind.see) * 7)) : 0;
  const out = s < OUT ? smooth(s / OUT) : s < OUT + HOLD ? 1 : 1 - smooth((s - OUT - HOLD) / BACK);
  const limp = mind?.to ? clamp((s - OUT - HOLD) / BACK) : 0;
  const stems = roots.map((r, i) => {
    const root = [x + r, BOARDS - .05], sway = Math.sin(t * 2.1 + i * 2) * .1, k = i === hitting ? out : 0, sag = i === hitting ? limp : 0;
    const rest = [x + r + sway + sag * .42, BOARDS + mix(.52 + awake * .16, -.3, sag)], tip = mind?.to && i === hitting ? [mix(rest[0], mind.to[0], k), mix(rest[1], mind.to[1], k)] : rest;
    return { root, tip, k, sag, mid: [mix(root[0], tip[0], .35) - sway, Math.max(root[1], tip[1]) + .25 + k * .55] };
  });
  const it = stems[Math.max(0, hitting)];
  return { x: 0, up: 0, stems, awake, hitting, phase: !mind ? 'asleep' : !mind.to ? 'awake' : s < OUT + HOLD ? 'snatch' : 'limp', safe: !(hitting >= 0 && s > .04 && s < OUT + HOLD + .08),
    vx: hitting >= 0 && s < OUT ? Math.sign(it.tip[0] - it.root[0]) * 10 : 0, vy: 0,
    parts: [[.2, .15], [.3, .15], [.4, .15], [.5, .15], [.6, .15], [.7, .15], [.8, .15], [.9, .2], [1, .34]].map(([k, r]) => { const [px, up] = bend(it.root, it.mid, it.tip, k); return { x: px, up, r }; }) };
};
export function sprouts(g, s, t) {
  s.stems.forEach(({ root, tip, mid, k, sag }, i) => greyed(THINGS_GREY * (1 - s.awake), () => {
    const shake = s.phase === 'awake' ? Math.sin(t * 60 + i) * .035 : 0, pts = [0, .15, .3, .45, .6, .75, .9, 1].map((q) => bend(root, mid, tip, q)).map(([a, b]) => [a + shake, -b]);
    const flat = pts.flat(), c = sag > .5 ? '#9ab85a' : SPROUT;
    g.lineJoin = g.lineCap = 'round';
    line(g, shade(c, -.55), .3, ...flat); line(g, c, .2, ...flat); line(g, shade(c, .5), .06, ...flat.map((v, j) => (j % 2 ? v - .04 : v - .03)));
    // violet buds along the stem
    for (const j of [2, 4, 6]) { const [a, b] = pts[j], d = j % 4 ? 1 : -1; poly(g, '#9a3fb0', a - .06, b, a + d * .2, b - .16, a + .08, b + .02); poly(g, '#d678e0', a - .03, b - .02, a + d * .16, b - .14, a + .04, b); }
    // the head: a bud whose leaves are fingers
    const [hx, hy] = pts[7], [px, py] = pts[6], turn = k > .1 ? Math.atan2(hy - py, hx - px) + TAU / 4 : sag * 2.2, open = k > .1 ? 1 : .35 + .25 * s.awake;
    place(g, hx, hy, 1, () => {
      for (const d of [-1, -.35, .35, 1]) { const a = d * (.35 + open * .75), sx = Math.sin(a), sy = -Math.cos(a); poly(g, '#4d8a1e', -.12 * sy, .12 * sx, sx * .62, sy * .62, .12 * sy, -.12 * sx); poly(g, '#8ed13a', 0, 0, sx * .58, sy * .58, .1 * sy, -.1 * sx); }
      blob(g, '#6a2a80', 0, .03, .27, 9); blob(g, '#c25ad0', -.02, -.01, .22, 9);
    }, turn);
    place(g, hx, hy, 1.35, () => eyes(g, [0, 0], s.awake * (1 - sag * .65)));
  }));
}

// ---- the giant potato
const BIG = .62;
export const spudAt = (round) => (t) => {
  const at = t % round, low = LOFT.up + BIG, go = GROWS + SHIVERS;
  if (at < go) { const k = smooth(at / GROWS); return { x: STARTS, up: LOFT.up + BIG * k, r: BIG, size: k, turn: 0, tell: clamp((at - GROWS) / .2), phase: at < GROWS ? 'grow' : 'warn', safe: true }; }
  const s = (at - go) / BUMP, i = Math.floor(s), f = s - i;
  if (i <= RAMP.n) {
    // the first bump takes it to the top tread, the last one off the lowest
    const place = (n) => (n === 0 ? [STARTS, low] : [RAMP.x + (RAMP.n - n + .5) * RAMP.tread, treadUp(RAMP.n - n) + BIG]);
    const a = place(i), b = i < RAMP.n ? place(i + 1) : [RAMP.x - .25, treadUp(0) + BIG - .1];
    return { x: mix(a[0], b[0], f), up: mix(a[1], b[1], f) + 4 * .26 * f * (1 - f), r: BIG, size: 1, turn: -s * 1.7, tell: 1, phase: 'roll', vx: (b[0] - a[0]) / BUMP, vy: (a[1] - b[1]) / BUMP };
  }
  const q = (at - go - BUMP * (RAMP.n + 1)) / FALLS, end = BARROW.x + BARROW.w / 2 - .1;
  if (q < 1) return { x: mix(RAMP.x - .25, end, q), up: mix(treadUp(0) + BIG - .1, BARROW.h + .35, q * q), r: BIG, size: 1, turn: -(RAMP.n + 1 + q) * 1.7, tell: 1, phase: 'fall', vx: -1.5, vy: 11 * q };
  const m = (at - LANDS) / MASHED;
  return { x: end, up: BARROW.h + .2, r: BIG, size: 0, mash: m, tell: 0, phase: m < 1 ? 'mash' : 'gone', safe: true };
};
export function spud(g, s, t) {
  if (s.phase === 'gone') return;
  if (s.phase === 'mash') {
    const k = s.mash;
    for (let i = 0; i < 13; i++) { const a = (i - 6) / 6, d = a * (.5 + k * 1.3), y = -Math.sin(Math.min(1, k * 1.15) * Math.PI) * (1.5 - Math.abs(a) * .7) - .1; blob(g, i % 3 ? '#ffe08a' : SPUD, d, y, .17 * (1 - k) + .02, 6, i); }
    poly(g, '#fff0b0', -.8 * (1 - k * .3), .1, -.5, -.42 * (1 - k), -.1, -.25 * (1 - k), .2, -.5 * (1 - k), .55, -.3 * (1 - k), .8 * (1 - k * .3), .1);
    return;
  }
  if (s.phase === 'warn') g.translate(Math.sin(t * 66) * .05 * s.tell, 0);
  if (s.phase === 'roll') for (const d of [-.3, 0, .3]) line(g, '#ffffff70', .05, .75, d, 1.15 + Math.sin(t * 30 + d * 9) * .1, d - .12);
  g.scale(s.size, s.size);
  g.save(); g.rotate(s.turn);
  // sprouts that stick out and go round with it
  for (const [a, l] of [[-2.2, .3], [-.9, .24], [.6, .28], [2.3, .22]]) { const x = Math.cos(a), y = Math.sin(a); line(g, '#6a2a80', .15, x * .5, y * .5, x * (.55 + l), y * (.55 + l)); line(g, '#d678e0', .08, x * .5, y * .5, x * (.55 + l), y * (.55 + l)); blob(g, SPROUT, x * (.57 + l), y * (.57 + l), .1, 6); }
  poly(g, shade(SPUD, -.38), -.66, .06, -.56, -.36, -.2, -.6, .24, -.58, .58, -.32, .68, .1, .5, .46, .1, .62, -.36, .54);
  poly(g, '#e0a044', -.6, .04, -.5, -.34, -.18, -.54, .22, -.52, .5, -.3, .54, .08, .34, .36, 0, .44, -.38, .38);
  poly(g, '#ffd07a', -.5, -.04, -.42, -.32, -.15, -.48, .16, -.46, -.02, -.3, -.3, -.18);
  for (const [x, y] of [[-.42, .22], [.4, -.26], [.2, .42], [.5, .16], [-.14, -.46]]) { blob(g, '#8a5520', x, y, .055, 6); rect(g, '#ffe0a0', x - .05, y + .05, .1, .02); }
  g.restore();
  if (s.tell) {
    place(g, 0, -.08, 2.3, () => eyes(g, [0, 0], s.tell));
    const o = s.phase === 'warn' ? .08 : .17; poly(g, '#3a1020', -.27, .2, .27, .2, .19, .22 + o, -.19, .22 + o); for (const x of [-.18, -.02, .14]) poly(g, '#fff', x - .06, .2, x + .06, .2, x, .29);
  }
}

// ---- the beetroot that swims in the soil like a shark: its leaves are the fin. It makes for
// him while he is on the floor, and wanders while he is higher up. Close by, the soil bulges
// and it leaps at him; then it sticks out of the soil upside down, and is harmless.
// The mind: `swim` when it set off, or `leap` when the soil began to bulge; `way` from where to where
const BULGE = .5, AIR = .75, STUCK = 1.7, DIG = .35, NOTICE = 4.8, ENDS = [3, 17];
const swimming = (mind, t, speed) => { const [a, b] = mind.way, d = b - a; return a + Math.sign(d) * Math.min(Math.abs(d), (t - mind.swim) * speed); };
export const shark = (speed) => (mind, him, t) => {
  if (!mind) return { swim: t, way: [10, 10] };
  if (mind.leap !== undefined) return t - mind.leap < BULGE + AIR + STUCK + DIG ? mind : { swim: t, way: [mind.way[1], mind.way[1]] };
  const x = swimming(mind, t, speed), low = him.up > -.5 && him.up < .8 && him.x > 2.1 && him.x < 17.9, d = him.x - x;
  if (low && Math.abs(d) < NOTICE) return { leap: t, way: [x, clamp(x + clamp(d, -2.4, 2.4), ...ENDS)] };
  if (t - mind.swim < .5) return mind;
  if (low) return { swim: t, way: [x, clamp(him.x, ...ENDS)] };
  return Math.abs(mind.way[1] - x) > .1 ? mind : { swim: t, way: [x, x > 10 ? 4 : 16] };
};
export const beetAt = (speed, high) => (t, mind) => {
  if (!mind || mind.leap === undefined) {
    const x = mind ? swimming(mind, t, speed) : 10, d = mind ? Math.sign(mind.way[1] - x) : 0;
    return { x, up: 0, r: .5, phase: 'swim', dir: Math.abs((mind?.way[1] ?? x) - x) > .02 ? d : 0, safe: true };
  }
  const [a, b] = mind.way, s = t - mind.leap, dir = Math.sign(b - a) || 1, f = (s - BULGE) / AIR;
  if (s < BULGE) return { x: a, up: 0, r: .5, phase: 'bulge', k: s / BULGE, dir, safe: true };
  if (f < 1) { const up = -.6 + 4 * high * f * (1 - f), x = mix(a, b, f), turn = dir * smooth((f - .45) / .55) * 2.7; return { x, up, turn, parts: [{ x, up, r: .52 }, { x: x + Math.sin(turn) * .68, up: up + Math.cos(turn) * .68, r: .32 }], phase: 'leap', f, dir, from: a, to: b, safe: up < -.1, vx: (b - a) / AIR, vy: -4 * high * (1 - 2 * f) / AIR }; }
  const q = s - BULGE - AIR;
  return { x: b, up: 0, r: .5, phase: 'stuck', since: q, sink: smooth((q - STUCK) / DIG), dir, safe: true };
};
const LEAF = [[-.42, .85], [.38, .9], [-.12, 1.15], [.14, 1.05]];
function leaves(g, t, lean, tall = 1) {
  LEAF.forEach(([d, l], i) => place(g, d * .25, 0, 1, () => {
    const h = l * tall; poly(g, '#1f6b2c', -.05, 0, -.25, -h * .45, -.17, -h * .8, 0, -h, .2, -h * .75, .24, -h * .42, .05, 0); poly(g, '#4fb83a', -.03, 0, -.2, -h * .47, -.13, -h * .78, 0, -h * .94, .02, -h * .4); line(g, '#ff4f8f', .06, 0, .1, 0, -h * .8); for (const k of [.35, .55]) line(g, '#ff4f8f', .03, -.14, -h * (k + .12), 0, -h * k, .14, -h * (k + .12));
  }, d * .75 + lean + Math.sin(t * 9 + i * 1.7) * .07));
}
// drawn about the middle of the bulb
function bulb(g, t, gape, open) {
  poly(g, '#7a0d40', -.1, .4, .14, .4, .1, .72, .2, .98, .02, .8); line(g, '#7a0d40', .04, .08, .66, .28, .74);
  poly(g, '#7a0d40', -.54, -.06, -.42, -.36, -.12, -.5, .2, -.48, .48, -.3, .55, .02, .4, .34, .08, .54, -.24, .48, -.46, .24);
  poly(g, '#cf1b66', -.49, -.07, -.38, -.33, -.1, -.45, .18, -.43, .38, -.26, .42, .02, .28, .28, .02, .43, -.24, .38, -.42, .18); poly(g, '#ff6fa6', -.42, -.1, -.33, -.31, -.1, -.41, .1, -.4, -.12, -.26);
  poly(g, '#2a0618', -.3, .06, .32, .06, .22, .1 + gape, -.2, .1 + gape);
  for (const x of [-.22, -.07, .08, .23]) { poly(g, '#fff', x - .07, .06, x + .07, .06, x, .17); if (gape > .15) poly(g, '#fff', x - .05, .1 + gape, x + .05, .1 + gape, x, gape); }
  place(g, 0, -.13, 1.75, () => eyes(g, [0, 0], open));
}
const clods = (g, k, wide, high) => { for (let i = 0; i < 10; i++) { const a = (i - 4.5) / 4.5; blob(g, i % 2 ? SOIL : '#8a5c38', a * (.2 + k * wide), -Math.sin(k * Math.PI) * high * (1 - Math.abs(a) * .5), .13 * (1 - k) + .01, 5, i); } };
const heap = (g, w, h) => { poly(g, SOIL, -w, 0, -w * .6, -h * .7, -w * .1, -h, w * .45, -h * .75, w, 0); poly(g, '#8a5c38', -w * .8, -h * .1, -w * .55, -h * .65, -w * .1, -h * .95, w * .1, -h * .8, -w * .3, -h * .35); };
export function beet(g, s, t) {
  // whatever is under the floor is out of sight
  const above = (fn) => { g.save(); g.beginPath(); g.rect(-4, -6, 8, 6 + s.up); g.clip(); fn(); g.restore(); };
  if (s.phase === 'swim') {
    above(() => place(g, 0, .12, 1, () => leaves(g, t, -s.dir * .35, .85)));
    heap(g, .55, .2); for (let i = 1; i < 5 && s.dir; i++) blob(g, i % 2 ? SOIL : '#8a5c38', -s.dir * (.45 + i * .3), -.04 - Math.abs(Math.sin(t * 14 + i)) * .06, .13 - i * .02, 6, i);
  } else if (s.phase === 'bulge') {
    const j = Math.sin(t * 70) * .05;
    above(() => { place(g, j, .1 - s.k * .15, 1, () => leaves(g, t * 3, 0, .85)); place(g, j, .5 - s.k * .28, 1, () => bulb(g, t, .1, 1)); });
    heap(g, .6 + s.k * .25, .12 + s.k * .1); clods(g, (s.k * 2) % 1, .6, .4);
  } else if (s.phase === 'leap') {
    above(() => place(g, 0, 0, 1, () => { place(g, 0, -.4, 1, () => leaves(g, t * 2, -s.dir * .3)); bulb(g, t, .14 + .2 * Math.sin(s.f * Math.PI), 1); }, s.turn));
    for (const [at, k] of [[s.from, s.f * 1.6], [s.to, (s.f - .82) * 3]]) if (k > 0 && k < 1) place(g, at - s.x, s.up, 1, () => { heap(g, .7, .16); clods(g, k, 1, 1); });
  } else {
    // head down, its root kicking in the air
    const kick = Math.sin(t * 17) * .16 * (1 - s.sink);
    above(() => place(g, 0, -.12 + s.sink * 1.3, 1, () => greyed(THINGS_GREY * .6, () => bulb(g, t, .05, 0)), Math.PI + kick));
    heap(g, .75, .24); if (s.since < .4) clods(g, s.since / .4, 1.1, .9); if (s.sink > 0 && s.sink < 1) clods(g, s.sink, .7, .6);
  }
}

// ---- the braid of onions swings between the left shelf and the plank
const ONIONS = [[-.2, -2.05, .2, '#e0913a'], [.2, -1.78, .22, '#b8437a'], [-.23, -1.45, .24, '#e0913a'], [.24, -1.1, .26, '#e0913a'], [-.27, -.78, .27, '#b8437a']]; // about the lowest: to the side, down, radius, colour
export const braidAt = (period, reach) => (t) => {
  const q = pendulum(t, { ...BRAID, reach, period }), v = Math.cos(t / period * TAU) * reach * TAU / period * BRAID.long;
  const parts = [[0, 0, .53], ...ONIONS].map(([a, b, r]) => ({ x: q.x + a * Math.cos(q.a) + b * Math.sin(q.a), up: q.up + a * Math.sin(q.a) - b * Math.cos(q.a), r }));
  return { ...q, parts, vx: v * Math.cos(q.a), vy: v * Math.sin(-q.a) };
};
const onion = (g, r, c) => { poly(g, shade(c, -.35), -r, .05 * r, -r * .75, -r * .6, -r * .2, -r * .95, 0, -r * 1.35, r * .2, -r * .95, r * .75, -r * .6, r, .05 * r, r * .65, r * .75, 0, r, -r * .65, r * .75); poly(g, c, -r * .88, 0, -r * .65, -r * .55, -r * .15, -r * .88, 0, -r * 1.2, r * .1, -r * .5, r * .2, r * .3, 0, r * .85, -r * .58, r * .65); poly(g, shade(c, .45), -r * .75, -.05 * r, -r * .55, -r * .5, -r * .25, -r * .72, -r * .45, -r * .1, -r * .4, r * .35); };
export function braid(g, s) {
  g.rotate(-s.a);
  line(g, '#6e5526', .12, 0, -.5, 0, -BRAID.long); for (let y = .6; y < BRAID.long; y += .18) line(g, '#e6cc80', .05, -.07, -y, .07, -y - .1);
  for (const [x, y, r, c] of ONIONS) place(g, x, y, 1, () => onion(g, r, c));
  onion(g, .54, '#f0a030'); for (const d of [-.14, 0, .14]) line(g, '#fff0c0', .035, d * .4, .52, d * 1.6, .72);
  place(g, 0, -.05, 1.9, () => eyes(g, [0, 0], 1)); poly(g, DARK, -.16, .24, 0, .19, .16, .24, .11, .3, 0, .26, -.11, .3);
}
