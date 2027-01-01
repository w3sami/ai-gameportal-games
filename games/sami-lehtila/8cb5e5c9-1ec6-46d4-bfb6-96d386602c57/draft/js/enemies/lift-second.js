// lift-second: what moves there, when and where, and how it looks
import { along } from '../motion.js';
import { eyes, greyed, line, place, poly, rect, rnd, ballRow, shade } from '../props.js';
import { BIG, BRASS, DARK, HUB, RUNNER, SPANNER, TAU, WEIGHTS, cog, disc, facet, moving, smooth } from '../rooms/lift-second-plan.js';

const turned = (t, period) => ((t % period) + period) % period;

// ---- the counterweights. They hang on the two ends of one rope: while one drops the
// other is hauled up. Both rest at the ends, where they can be passed, and shake
// before they set off. side: -1 left of the shaft, 1 right of it
const SHAKE = .75, SQUASH = .4;
export const weightAt = (side, hold, go) => moving((t) => {
  const half = hold + go, n = Math.floor(t / half), s = t - n * half, falls = (n % 2 === 0) === (side > 0);
  const { low, high, w, h } = WEIGHTS, f = smooth((s - hold) / go), k = falls ? 1 - f : f, moves = s > hold;
  // the one that has just come down sinks into its springs
  const dip = !falls && s < SQUASH ? Math.sin(s / SQUASH * Math.PI) * .2 : 0;
  return { x: side < 0 ? WEIGHTS.left : WEIGHTS.right, up: low + (high - low) * k - dip, w, h, side, falls, moves, dip, landed: !falls && t > half && s < .5 ? s / .5 : 1,
    warn: moves ? 0 : smooth((s - hold + SHAKE) / .4), safe: s < hold + go * .12 || s > half - go * .06 };
});
export function weight(g, s, t) {
  const { h, pulley, r } = WEIGHTS, w = 1.16, c = s.side < 0 ? '#e8542f' : '#2f8fd8', gap = pulley - s.up;
  // its end of the rope and the pulley, which turns as the rope runs
  greyed(.35, () => {
    for (const d of [-.07, .07]) { line(g, '#2b3038', .07, d, -h - .2, d, -gap); line(g, '#a9b4be', .025, d - .01, -h - .2, d - .01, -gap); }
    place(g, -s.side * r, -gap, 1, () => { disc(g, DARK, .03, .04, r + .1, 14); disc(g, '#8a97a4', 0, 0, r + .08, 14); disc(g, '#56616c', 0, 0, r - .06, 14); const a = s.up / r * s.side; for (let i = 0; i < 4; i++) line(g, '#aab6c2', .07, 0, 0, Math.cos(a + i * TAU / 4) * .3, Math.sin(a + i * TAU / 4) * .3); disc(g, BRASS, 0, 0, .11, 8); });
  });
  if (s.landed < 1) for (let i = 0; i < 8; i++) { const d = i % 2 ? 1 : -1, q = .55 + s.landed * (.3 + rnd(i) * .6); g.globalAlpha = 1 - s.landed; disc(g, '#e6ddcc', d * q, .3 - rnd(i + 5) * .4 * s.landed, .1 + s.landed * .1, 7); } g.globalAlpha = 1;
  if (s.moves && s.falls && !s.safe) for (const x of [-.42, .42]) line(g, '#ffffff80', .05, x, -h - .2, x, -h - .8 - Math.min(.8, Math.abs(s.vy) * .1));
  g.translate(Math.sin(t * 61) * .035 * s.warn, 0);
  // yoke, then the slabs, each a little out of line
  poly(g, '#3a424d', -.2, -h - .02, 0, -h - .32, .2, -h - .02); poly(g, '#7d8996', -.2, -h - .02, 0, -h - .32, 0, -h - .02);
  for (let i = 0; i < 4; i++) { const y = -h + i * h / 4, x = -w / 2 + (i % 2 ? .035 : 0); facet(g, i % 2 ? shade(c, -.12) : c, x, y, w - .035, h / 4 - .02, .055); }
  for (const x of [-w / 2 + .1, w / 2 - .2]) { rect(g, DARK, x, -h - .02, .1, h + .02); rect(g, '#8a97a4', x, -h - .02, .035, h + .02); for (const y of [-h - .06, -.08]) rect(g, BRASS, x - .03, y, .16, .1); }
  // the face: gleeful on the way down, straining on the way up
  place(g, 0, -h * .62, 2, () => eyes(g, [0, 0], s.moves ? 1 : .55 + .45 * s.warn));
  const down = s.moves && s.falls, up = s.moves && !s.falls;
  if (down) { poly(g, '#3a0a12', -.3, -.62, .3, -.62, .2, -.24, -.2, -.24); poly(g, '#fff', -.28, -.62, .28, -.62, .24, -.51, -.24, -.51); poly(g, '#ff6a78', -.12, -.24, 0, -.33, .12, -.24); }
  else if (up) { rect(g, '#3a0a12', -.25, -.54, .5, .22); for (let i = 0; i < 4; i++) rect(g, '#fff', -.225 + i * .115, -.52, .1, .18); line(g, '#3a0a12', .03, -.25, -.43, .25, -.43); const q = (t * 1.8) % 1; for (const d of [-1, 1]) poly(g, '#8fdcff', d * (.5 + q * .3), -1.35 - q * .3, d * (.58 + q * .3), -1.2 - q * .3, d * (.46 + q * .3), -1.18 - q * .3); }
  else line(g, '#3a0a12', .06, -.22, -.4, -.08, -.46, .08, -.46, .22, -.4);
}

// ---- the cog that has got away: runs round the biggest wheel, tooth in tooth with it,
// over whoever stands on top
export const runnerAt = (round) => moving((t) => {
  const a = t / round * TAU - TAU / 4 + 2;
  return { x: BIG.x + Math.cos(a) * RUNNER.far, up: BIG.up - Math.sin(a) * RUNNER.far, r: RUNNER.r + .08, a };
});
export function runner(g, s, t) {
  // its tooth goes in the big one's gap wherever they meet
  const turn = s.a + Math.PI - (Math.PI - BIG.n * (s.a - t * BIG.turn)) / RUNNER.n;
  for (let i = 1; i < 4; i++) { const b = s.a - i * .13; g.globalAlpha = .34 - i * .09; disc(g, '#ffd98a', (Math.cos(b) - Math.cos(s.a)) * RUNNER.far, (Math.sin(b) - Math.sin(s.a)) * RUNNER.far, RUNNER.r - i * .04, 9); } g.globalAlpha = 1;
  cog(g, RUNNER.n, turn, '#ff9d1e'); disc(g, '#ffc65a', -.02, -.03, .31, 10, turn); disc(g, '#ff9d1e', .02, .03, .27, 10, turn);
  place(g, 0, -.04, 1.75, () => eyes(g, [0, 0], 1)); poly(g, '#5a1a10', -.13, .15, .13, .15, .08, .24, -.08, .24); rect(g, '#fff', -.09, .15, .18, .035);
  // sparks where the teeth meet
  const mx = -Math.cos(s.a) * RUNNER.r, my = -Math.sin(s.a) * RUNNER.r;
  for (let i = 0; i < 4; i++) { const f = (t * 3.1 + i / 4) % 1, b = s.a - TAU / 4 + (rnd(i + Math.floor(t * 3.1 + i / 4) * 3) - .5) * 1.6; rect(g, '#fff0a0', mx + Math.cos(b) * f * .6 - .03, my + Math.sin(b) * f * .6 - .03, .06, .06); }
}

// ---- the torn cable: hangs limp from its hub, twitches, and whirls round three times.
// Every joint follows the one above it a little later. Who crouches on the wheel under
// it is let be
const JOINTS = 7, CABLE = 1.43, LINK = CABLE / JOINTS, LAG = .012, TWITCH = .8, TURNS = 3;
const angleAt = (t, rest, whirl) => {
  const s = turned(t, rest + whirl), f = (s - rest) / whirl;
  if (f < 0) return Math.sin(t * 2) * .07 * Math.min(1, s * 2) + (s > rest - TWITCH ? Math.sin((s - rest) * 15.7) * .4 * (1 - (rest - s) / TWITCH) : 0);
  // gathers speed, holds it and slows down
  const e = .18, q = f < e ? f * f / (2 * e) : f > 1 - e ? 1 - e - (1 - f) ** 2 / (2 * e) : f - e / 2;
  return q / (1 - e) * TAU * TURNS;
};
export const cableAt = (rest, whirl) => (t) => {
  const s = turned(t, rest + whirl), f = (s - rest) / whirl, pts = [[HUB.x, HUB.up]];
  let a = 0;
  for (let i = 1; i <= JOINTS; i++) { a = angleAt(t - i * LAG, rest, whirl); const [x, y] = pts[i - 1]; pts.push([x + Math.sin(a) * LINK, y - Math.cos(a) * LINK]); }
  const [x, y] = pts[JOINTS], out = f > .05 && f < .94;
  return { x: HUB.x, up: HUB.up, pts, a, f, whirls: out, warn: f < 0 ? smooth((s - rest + TWITCH) / .4) : 1 - smooth((f - .9) * 10), parts: [...pts.slice(1).flatMap((q, i) => ballRow(pts[i], q, .11).slice(1)), { x, up: y, r: .24 }], safe: !out, vx: out ? -(y - HUB.up) * 7 : 0, vy: out ? -(x - HUB.x) * 7 : 0 };
};
export function cable(g, s, t) {
  if (s.whirls) for (const [r, o] of [[.96, 'aa'], [.74, '70'], [.52, '48']]) { g.strokeStyle = '#eaf4ff' + o; g.lineWidth = .06; g.beginPath(); g.arc(0, 0, r * CABLE, TAU / 4 - s.a + .12, TAU / 4 - s.a + 1.15); g.stroke(); }
  const p = s.pts.map(([x, up]) => [x - HUB.x, HUB.up - up]).flat();
  g.lineJoin = 'round'; line(g, '#22303c', .2, ...p); line(g, '#4fc3d8', .13, ...p); line(g, '#c8f4ff', .04, ...p.map((v) => v - .025));
  for (let i = 0; i < JOINTS; i++) for (const k of [.2, .7]) { const x = p[i * 2] + (p[i * 2 + 2] - p[i * 2]) * k, y = p[i * 2 + 1] + (p[i * 2 + 3] - p[i * 2 + 1]) * k; place(g, x, y, 1, () => line(g, '#22303c', .03, -.07, -.05, .07, .05), -s.a); }
  disc(g, DARK, 0, 0, .13, 8); disc(g, BRASS, -.01, -.01, .09, 8);
  const [x, y] = p.slice(-2);
  // the torn end: a clamp with a face and wires that stand out like hair
  place(g, x, y, 1, () => { for (let i = -3; i <= 3; i++) { const q = i * .3 + Math.sin(t * 23 + i * 2) * .1 * (s.whirls ? 1.5 : .4); line(g, i % 2 ? '#c8f4ff' : '#4fc3d8', .045, i * .045, .1, Math.sin(q) * .24 + i * .05, .3, Math.sin(q * 1.5) * .36, .44 + (i % 2) * .05); } facet(g, '#ff4f5e', -.19, -.2, .38, .34, .05); rect(g, BRASS, -.21, .08, .42, .08); }, -s.a);
  place(g, x, y - .03, 1.5, () => eyes(g, [0, 0], .35 + .65 * s.warn));
}

// ---- the spanner from the tool board: turns cartwheels along the floor and back,
// planting one end and then the other
const FLIP = .55, WAIT = .9, THICK = .3;
export const spannerAt = (rest) => (t) => {
  const { x: from, long, turns } = SPANNER, half = WAIT + turns * FLIP + (turns - 1) * rest, n = Math.floor(t / half), s = t - n * half, way = n % 2 ? -1 : 1;
  const a = Math.max(0, s - WAIT), i = Math.min(turns - 1, Math.floor(a / (FLIP + rest))), f = Math.min(1, (a - i * (FLIP + rest)) / FLIP), k = f * f * (3 - 2 * f);
  // it goes over the end that is ahead
  const start = way > 0 ? from : from + (turns + 1) * long, pivot = start + way * (i + 1) * long, turn = k * Math.PI;
  const tip = [pivot - way * Math.cos(turn) * long, THICK + Math.sin(turn) * long];
  const wide = way * Math.sin(turn) * Math.PI / FLIP * long;
  // which end is the head changes with every turn
  const done = n * turns + i, head = done % 2 === 0;
  // q: how far from the ring towards the jaws
  const [from0, to0] = head ? [[pivot, THICK], tip] : [tip, [pivot, THICK]], at = (q) => from0.map((v, j) => v + (to0[j] - v) * q);
  const parts = [{ x: from0[0], up: from0[1], r: .23 }, ...ballRow(at(.25), at(.7), .13), ...[[.88, .24], [1.08, .22]].map(([q, r]) => ({ x: at(q)[0], up: at(q)[1], r }))];
  return { x: pivot, up: THICK, way, turn, tip: [tip[0] - pivot, THICK - tip[1]], head, flying: s > WAIT && f < 1, warn: s < WAIT ? smooth((s - WAIT + .6) / .5) : 1, thump: f === 1 ? (a - i * (FLIP + rest) - FLIP) : 9, parts, vx: s > WAIT && f < 1 ? wide : 0, vy: 0 };
};
export function spanner(g, s, t) {
  const [tx, ty] = s.tip, { long } = SPANNER, C = '#b45cff', L = '#e0b8ff', D = '#6d2bb0';
  if (s.flying) for (const [r, o] of [[long, 'b0'], [long * .75, '60']]) { g.strokeStyle = '#f0dcff' + o; g.lineWidth = .06; g.beginPath(); const a = Math.atan2(ty, tx), b = Math.min(.9, s.turn); g.arc(0, 0, r, s.way > 0 ? a - b : a + b * .15, s.way > 0 ? a - b * .15 : a + b); g.stroke(); }
  if (s.thump < .25) for (const d of [-1, 1]) poly(g, '#ffffffb0', tx + d * .25, .22, tx + d * (.4 + s.thump), .02, tx + d * .45, .22);
  const [hx, hy, ex, ey] = s.head ? [tx, ty, 0, 0] : [0, 0, tx, ty], a = Math.atan2(hy - ey, hx - ex), shake = s.flying ? 0 : s.warn * .025 * Math.sin(t * 57);
  // drawn from its ring at 0,0 to its jaws at the right
  place(g, ex, ey + shake, 1, () => {
    poly(g, D, .1, -.09, long - .15, -.13, long - .15, .13, .1, .09); poly(g, C, .1, -.09, long - .15, -.13, long - .15, .03, .1, .02); rect(g, D, .3, -.03, long * .45, .06);
    disc(g, D, 0, 0, .23, 10); disc(g, C, -.01, -.02, .2, 10); disc(g, '#3a1a5a', 0, 0, .1, 6);
    const gape = s.flying ? .05 : .035 * Math.abs(Math.sin(t * 14)) * s.warn;
    poly(g, D, long - .32, -.2, long - .05, -.3 - gape, long + .26, -.24 - gape, long + .24, -.07 - gape, long + .02, -.05, long + .02, .07, long + .24, .09 + gape, long + .22, .26 + gape, long - .05, .29 + gape, long - .32, .18);
    poly(g, C, long - .32, -.2, long - .05, -.3 - gape, long + .26, -.24 - gape, long + .22, -.13 - gape, long - .02, -.08, long - .06, .12, long - .3, .1); poly(g, L, long - .3, -.19, long - .05, -.29 - gape, long + .26, -.24 - gape, long - .04, -.22);
    disc(g, BRASS, long - .13, .17, .06, 6);
  }, a);
  place(g, hx - Math.cos(a) * .12, hy - Math.sin(a) * .12 - .04 + shake, 1.5, () => eyes(g, [0, 0], .5 + .5 * s.warn));
}
