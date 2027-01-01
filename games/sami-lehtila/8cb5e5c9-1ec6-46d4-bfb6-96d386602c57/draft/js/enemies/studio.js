// studio: what moves there, when and where, and how it looks
import { ballRow, eyes, line, place, poly, rect, shade } from '../props.js';
import { EASEL, FLIGHT, LIFT, LONG, SHOTS, TAU, TIN, TUBES, beat, blob, clamp, firedAt, launch, mix, smooth, splash } from '../rooms/studio-plan.js';

// ---- the squirts of paint: a long spurt flies in an arc on to the canvas
const LAGS = [0, .055, .11, .165, .22], SIZES = [.42, .36, .3, .24, .17], TAIL = LAGS.at(-1), SPLAT = .4;
const along = ({ from, to }, arc, f) => ({ x: mix(from[0], to[0], f), up: mix(from[1], to[1], f) + 4 * arc * f * (1 - f) });
/** n: which tube; gap: seconds between shots; arc: how high it rises over the straight line. */
export const squirtAt = (n, gap, arc) => {
  const mine = SHOTS.map((_, i) => i).filter((i) => i % 3 === n).map((i) => ({ fired: firedAt(i, gap), ...launch(i, arc) }));
  return (t) => {
    const b = beat(t, gap), shot = mine.findLast((q) => b >= q.fired) ?? mine[0], s = b - shot.fired;
    const base = { x: 0, up: 0, n, s, vx: 0, vy: 0 };
    if (s < 0 || s > FLIGHT + TAIL) return { ...base, safe: true, landed: s > 0 && s < FLIGHT + TAIL + SPLAT ? shot.to : null, parts: [{ x: shot.from[0], up: shot.from[1], r: .1 }] };
    const parts = LAGS.map((lag, i) => ({ f: (s - lag) / FLIGHT, r: SIZES[i] })).filter(({ f }) => f >= 0 && f <= 1).map(({ f, r }) => ({ ...along(shot, arc, f), r }));
    const f = clamp(s / FLIGHT);
    return {
      ...base, parts: parts.length ? parts : [{ ...along(shot, arc, 1), r: .1 }], landed: s > FLIGHT ? shot.to : null,
      vx: (shot.to[0] - shot.from[0]) / FLIGHT, vy: -(shot.to[1] - shot.from[1] + 4 * arc * (1 - 2 * f)) / FLIGHT,
      // the same spurt in finer steps, to draw
      spurt: Array.from({ length: 13 }, (_, i) => ({ k: i / 12, f: (s - TAIL * i / 12) / FLIGHT })).filter((q) => q.f >= 0 && q.f <= 1).map((q) => ({ ...along(shot, arc, q.f), r: mix(.38, .13, q.k) })),
      strays: [.05, .13, .2, .29].map((lag, i) => ({ f: (s - lag) / FLIGHT, i })).filter((q) => q.f > 0 && q.f < .97).map(({ f: k, i }) => { const p = along(shot, arc, k); return { x: p.x + Math.sin(i * 5) * .28, up: p.up - .32 - k * .25 * (i % 2), r: .07 + (i % 2) * .04 }; }),
    };
  };
};
export function squirt(g, h) {
  const c = TUBES[h.n].color, dark = shade(c, -.35), pale = shade(c, .55);
  if (h.spurt) {
    for (const q of [...h.spurt].reverse()) blob(g, dark, q.x, -q.up + .05, q.r + .05, 9, q.x);
    for (const q of [...h.spurt].reverse()) blob(g, c, q.x, -q.up, q.r, 9, q.x);
    for (const q of h.spurt.slice(0, 9)) blob(g, pale, q.x - q.r * .2, -q.up - q.r * .42, q.r * .3, 6);
    for (const q of h.strays) { blob(g, dark, q.x, -q.up + .02, q.r + .03, 7); blob(g, c, q.x, -q.up, q.r, 7); }
  }
  // what flies off the canvas as it hits
  if (h.landed) {
    const k = clamp((h.s - FLIGHT) / (TAIL + SPLAT)), [x, up] = h.landed;
    if (k < .35) splash(g, pale, x, -up, .3 + k * 1.6, up * 7, 9);
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .3, d = .3 + k * (1 + (i % 3) * .35); blob(g, i % 3 ? c : pale, x + Math.cos(a) * d, -up + Math.sin(a) * d + k * k * .9, .13 * (1 - k), 6); }
  }
}
// ---- the tubes themselves aim, swell up and squeeze. They do not hurt
const WARN = .7;
export const tubeAt = (n, gap, arc) => {
  const mine = SHOTS.map((_, i) => i).filter((i) => i % 3 === n).map((i) => ({ fired: firedAt(i, gap), a: launch(i, arc).a })), [x, up] = TUBES[n].foot;
  return (t) => {
    const b = beat(t, gap), i = mine.findIndex((q) => b < q.fired + .5), next = mine[i < 0 ? 0 : i], last = mine.at(i < 0 ? -1 : i - 1);
    const turned = i === 0 ? 1 : smooth((b - last.fired - .5) / .5), since = b - next.fired;
    return { x, up, n, a: mix(last.a, next.a, turned), warn: since < 0 ? clamp(1 + since / WARN) : 0, squeeze: since >= 0 && since < .5 ? 1 - since / .5 : 0 };
  };
};
export function tube(g, h, t) {
  const c = TUBES[h.n].color, left = Math.cos(h.a) < 0, shake = Math.sin(t * 61) * .05 * h.warn, long = LONG * (1 - .12 * h.squeeze);
  const fat = .4 * (1 + .32 * h.warn - .4 * h.squeeze);
  // feet
  for (const d of [-.2, .2]) { line(g, '#3b2a4a', .1, d * .6, -LIFT, d, -.08); poly(g, '#3b2a4a', d - .14, 0, d - .1, -.13, d + .08, -.14, d + .19, 0); }
  place(g, shake, -LIFT, 1, () => {
    const k = long / LONG; g.scale(k, 1);
    // folded end, body, shoulders, neck
    poly(g, '#8b97a6', 0, -.4, .14, -.4, .14, .4, 0, .4); poly(g, '#dfe7ee', 0, -.4, .14, -.4, .14, -.05, 0, -.05); line(g, '#5f6b7a', .03, .07, -.38, .07, .38);
    poly(g, '#aab6c4', .14, -.38, .5, -fat, .98, -fat * .92, .98, fat * .92, .5, fat, .14, .38); poly(g, '#f4f8fb', .14, -.38, .5, -fat, .98, -fat * .92, .98, -fat * .1, .14, -.02);
    poly(g, shade(c, -.22), .3, -.38 - (fat - .38) * .5, .5, -fat, .86, -fat * .95, .86, fat * .95, .5, fat, .3, .38 + (fat - .38) * .5); poly(g, c, .3, -.38 - (fat - .38) * .5, .5, -fat, .86, -fat * .95, .86, fat * .2, .3, .1);
    poly(g, '#8b97a6', .98, -fat * .92, 1.16, -.15, 1.16, .15, .98, fat * .92); poly(g, '#dfe7ee', .98, -fat * .92, 1.16, -.15, 1.16, 0, .98, 0);
    rect(g, '#5f6b7a', 1.16, -.13, .24, .26); rect(g, '#c4ced8', 1.16, -.13, .24, .1);
    // paint showing in the nozzle
    blob(g, c, 1.41, 0, .1 + .12 * h.warn + .05 * h.squeeze, 8);
  }, left ? Math.PI - h.a : -h.a, left ? -1 : 1);
  place(g, shake + Math.cos(h.a) * .62, -LIFT - Math.sin(h.a) * .62, 1.7 + .5 * h.warn, () => eyes(g, [0, 0], .5 + .5 * Math.max(h.warn, h.squeeze)));
}

// ---- the brushes: the tin stirs them, throws one up, and they come down spinning
export const JUGGLE = 3.4;
const AIR = 1.5, DIP = 1.05, HANDS = [[-.77, .11], [-.6, .11], [-.43, .11], [-.26, .11], [-.09, .11], [.08, .14], [.27, .16], [.56, .27], [.84, .19]]; // along the handle to the bristles: how far from the middle, how thick
export const brushAt = (n, high) => (t) => {
  const s = (t + n * JUGGLE / 2) % JUGGLE, near = clamp((s - JUGGLE + .7) / .7), flying = s < AIR;
  if (!flying) { const stir = Math.sin(t * (6 + n)) * .16 + Math.sin(t * 34) * .14 * near; return { x: TIN.x + (n ? .2 : -.2), up: DIP + near * .12, n, turn: stir, near, safe: true, parts: [{ x: TIN.x, up: DIP, r: .2 }] }; }
  const f = s / AIR, turn = f * TAU * 2, x = TIN.x + Math.sin(f * TAU) * .18, up = DIP + 4 * high * f * (1 - f);
  return { x, up, n, turn, near: 1, flying, vy: -4 * high * (1 - 2 * f) / AIR, vx: 0, parts: HANDS.map(([d, r]) => ({ x: x + Math.sin(turn) * d, up: up + Math.cos(turn) * d, r })) };
};
const HANDLES = [['#e0304a', '#ffd21f'], ['#3f6fe0', '#7ddc3a']];
/** 0,0 is its middle, the bristles point up. */
export function brush(g, h, t) {
  const [wood, paint] = HANDLES[h.n];
  if (h.flying) { g.lineWidth = .08; for (const [r, o] of [[.8, '66'], [.6, '40']]) { g.strokeStyle = paint + o; g.beginPath(); g.arc(0, 0, r, h.turn - TAU / 4 - 1.3, h.turn - TAU / 4 - .25); g.stroke(); } for (let i = 1; i < 4; i++) { const a = h.turn - TAU / 4 - i * .5; blob(g, paint, Math.cos(a) * (.8 + i * .12), Math.sin(a) * (.8 + i * .12), .09 - i * .015, 6); } }
  g.rotate(h.turn); g.scale(1.12, 1.12);
  poly(g, shade(wood, -.3), -.05, .78, .05, .78, .11, .1, .08, -.16, -.08, -.16, -.11, .1); poly(g, wood, -.05, .78, 0, .78, .02, -.16, -.08, -.16, -.11, .1);
  rect(g, '#8b97a6', -.14, -.36, .28, .22); rect(g, '#f4f8fb', -.14, -.36, .12, .22); rect(g, '#5f6b7a', -.14, -.27, .28, .03);
  poly(g, '#7a4a2a', -.14, -.36, -.21, -.56, .21, -.56, .14, -.36);
  poly(g, shade(paint, -.25), -.2, -.5, -.24, -.66, -.1, -.84, .03, -.95, .12, -.82, .24, -.66, .2, -.5, .08, -.44, -.06, -.5); poly(g, paint, -.2, -.5, -.24, -.66, -.1, -.84, .03, -.95, .04, -.5, -.06, -.5);
  place(g, 0, -.62, 1.35, () => eyes(g, [0, 0], h.flying ? 1 : h.near));
}
/** The front of the tin, so that what is in it goes behind. */
export const tinAt = () => ({ x: TIN.x, up: 0, w: TIN.w, h: TIN.h, safe: true });
export function tin(g, h, t) {
  const w = TIN.w / 2, near = Math.max(...[0, 1].map((n) => { const s = (t + n * JUGGLE / 2) % JUGGLE; return clamp((s - JUGGLE + .7) / .7); }));
  g.translate(Math.sin(t * 57) * .035 * near, 0); g.rotate(Math.sin(t * 43) * .04 * near);
  poly(g, '#7f8b99', -w, 0, -w, -TIN.h, w, -TIN.h, w, 0); poly(g, '#c3ced8', -w, 0, -w, -TIN.h, -w * .1, -TIN.h, -w * .3, 0);
  rect(g, '#6d4bb8', -w, -.72, w * 2, .46); rect(g, '#9a78ea', -w, -.72, w * .8, .46); splash(g, '#ffd21f', .02, -.49, .2, 4, 7);
  rect(g, '#5f6b7a', -w - .04, -TIN.h - .04, w * 2 + .08, .1); rect(g, '#eef3f7', -w - .04, -TIN.h - .04, w, .05); rect(g, '#5f6b7a', -w - .02, -.06, w * 2 + .04, .06);
  for (const [x, l, c] of [[-.3, .34, '#ffd21f'], [.18, .24, '#7ddc3a'], [.33, .42, '#ffd21f']]) { rect(g, c, x - .05, -TIN.h - .04, .1, l); blob(g, c, x, -TIN.h - .04 + l, .06, 6); }
}

// ---- the roller goes to and fro along the top of the easel. It shivers before it goes
const END = [EASEL.x + .55, EASEL.x + EASEL.w - .55], REST = 1.2, R = .4;
/** cross: seconds from end to end. */
export const rollerAt = (cross) => (t) => {
  const half = REST + cross, s = t % (half * 2), back = s >= half, u = s % half, d = back ? -1 : 1, from = back ? END[1] : END[0], to = back ? END[0] : END[1];
  const f = clamp((u - REST) / cross), k = smooth(f), x = mix(from, to, k);
  return { x, mid: x, up: EASEL.top + R, parts: [{ x, up: EASEL.top + R, r: R * 1.05 }, ...ballRow([x - d * .34, EASEL.top + R + .65], [x - d * .72, EASEL.top + R + 1.08], .12)], d, from, turn: (x - END[0]) / R, near: f ? 1 : clamp((u - REST + .7) / .7), safe: !f, dry: f ? 0 : u, vx: f ? (to - from) * 6 * f * (1 - f) / cross : 0, vy: 0, last: back ? END[0] : END[1], cross, rolled: f ? u - REST : u + cross };
};
// where paint gathers on the edge: x, how long it runs and how wide it is
const DRIPS = [[7.72, .5, .08], [8.05, .24, .06], [8.9, .8, .1], [9.62, .34, .07], [9.85, .58, .08], [10.9, .28, .07], [11.45, .9, .1], [11.75, .4, .06], [12.4, .55, .08]];
/** A run of paint: wide where it leaves the edge, thin below, with a heavy drop at its end. */
function drip(g, c, x, y, long, w) {
  const drop = w * 1.15, side = (k, d) => [x - w * 2.2 * k + d, y, x - w * .75 * k + d, y + Math.min(.1, long * .4), x - w * .5 * k + d, y + long, x + w * .5 * k + d, y + long, x + w * .75 * k + d, y + Math.min(.1, long * .4), x + w * 2.2 * k + d, y];
  poly(g, shade(c, -.28), ...side(1, .02)); blob(g, shade(c, -.28), x + .02, y + long + .015, drop + .015, 8, .3, 1.25);
  poly(g, c, ...side(.85, -.01)); blob(g, c, x - .01, y + long, drop * .88, 8, .3, 1.25); blob(g, shade(c, .55), x - drop * .35, y + long - drop * .2, drop * .25, 6);
}
export function roller(g, h, t) {
  const c = '#ffd21f', go = !h.safe;
  // the wet stripe behind it, which dries while it rests
  const a = (go ? h.from : h.last) - h.mid, keep = go ? 1 : clamp(1 - h.dry / .9);
  g.save(); g.globalAlpha *= keep; rect(g, shade(c, -.2), Math.min(0, a), R - .07, Math.abs(a), .1); rect(g, c, Math.min(0, a), R - .07, Math.abs(a), .05);
  // paint runs over the edge where the roller has been: a drip starts as it passes, and stays put
  const start = go ? h.from : h.last, end = start === END[0] ? END[1] : END[0];
  for (const [x, long, w] of DRIPS) {
    const k = (x - start) / (end - start), passed = (.5 - Math.sin(Math.asin(1 - 2 * k) / 3)) * h.cross, age = h.rolled - passed - .12;
    if (age > 0) drip(g, c, x - h.mid, R - .04, long * (1 - Math.exp(-age * 1.7)), w * Math.min(1, age * 5));
  }
  g.restore();
  g.translate(go ? 0 : Math.sin(t * 60) * .05 * h.near, 0);
  // the wire bends up from the hub to the handle, which leans back
  place(g, 0, 0, 1, () => {
    line(g, '#5f6b7a', .09, 0, 0, -.12, -.5, -.34, -.62); line(g, '#dfe7ee', .04, -.02, 0, -.14, -.5, -.34, -.63);
    place(g, -.32, -.6, 1, () => { poly(g, '#a81f36', -.09, .04, .09, .04, .13, -.5, .05, -.72, -.08, -.72, -.13, -.5); poly(g, '#ff4a5e', -.09, .04, 0, .04, 0, -.72, -.08, -.72, -.13, -.5); }, -.7);
  }, 0, h.d);
  const n = 16, p = []; for (let i = 0; i < n; i++) { const b = h.turn + i / n * TAU, r = i % 2 ? R * .94 : R * 1.1; p.push(Math.cos(b) * r, Math.sin(b) * r); }
  poly(g, shade(c, -.28), ...p); blob(g, c, -.03, -.05, R * .84, 10, h.turn);
  for (let i = 0; i < 4; i++) { const b = h.turn + i * TAU / 4; blob(g, shade(c, .5), Math.cos(b) * R * .72, Math.sin(b) * R * .72, .06, 6); }
  place(g, .04 * h.d, 0, 2, () => eyes(g, [0, 0], .35 + .65 * h.near));
}

// ---- the statue under the easel moves only behind his back. Once he turns away
// it wakes, and then it comes after him; when he turns to it, it stands still, in
// another pose, and does no harm. The mind: `mode` is still, wake or go, `since` when
// that began, `spot` holds where it then was, `him` where he was last, `face` which way he
// went last and `pose` which pose it stands in.
const HOME = 10, WALK = [7.7, 12.3], NOTICE = 5.5, LOW = 1.9;
const statueX = (m, t, speed) => (m.mode === 'go' ? Math.max(WALK[0], Math.min(WALK[1], m.spot.x + m.spot.side * speed * (t - m.since))) : m.spot.x);
/** speed: tiles a second; wait: how long it wakes. */
export const sly = (speed, wait) => (was, him, t) => {
  const m = was ?? { mode: 'still', since: t, spot: { x: HOME, side: 1 }, him: { x: him.x }, face: { x: Math.sign(HOME - him.x) || 1 }, pose: { n: 0 } };
  const moved = him.x - m.him.x, face = Math.abs(moved) > .004 && Math.abs(moved) < 1 ? { x: Math.sign(moved) } : m.face;
  const x = statueX(m, t, speed), d = him.x - x, side = Math.sign(d) || 1, now = { ...m, him: { x: him.x }, face };
  const unseen = side === face.x && him.up > -.5 && him.up < LOW && Math.abs(d) < NOTICE;
  if (!unseen) return m.mode === 'still' ? now : { ...now, mode: 'still', since: t, spot: { x, side: m.spot.side }, pose: { n: m.pose.n + (m.mode === 'go' ? 1 : 0) } };
  if (m.mode === 'still') return { ...now, mode: 'wake', since: t, spot: { x, side } };
  if (m.mode === 'wake' && t - m.since >= wait) return { ...now, mode: 'go', since: t, spot: { x, side } };
  return now;
};
export const statueAt = (speed, wait) => (t, m) => {
  const mode = m?.mode ?? 'still', x = m ? statueX(m, t, speed) : HOME, side = m?.spot.side ?? 1, s = m ? t - m.since : 9;
  return {
    x, up: 0, phase: mode, side, s, n: m?.pose.n ?? 0, near: mode === 'wake' ? clamp(s / wait) : mode === 'go' ? 1 : 0, safe: mode !== 'go', vx: mode === 'go' ? side * speed : 0, vy: 0,
    // as it chases: the plinth, the legs, the body that leans his way, the head and the arms it reaches out
    parts: [{ x, up: 0, w: 1.06, h: .48 }, { x: x + side * .05, up: .46, w: .7, h: .5 }, { x: x + side * .18, up: .94, w: .88, h: .84 }, { x: x + side * .37, up: 2.1, r: .39 }, ...ballRow([x + side * .65, 1.47], [x + side * 1.38, 1.29], .13)],
  };
};
// lean, tilt of the head, and for either arm the angles of its upper and lower half:
// 0 hangs down, positive swings to the right
const POSES = [
  [0, .1, -.9, .9, .9, -.9], // hands on hips
  [.06, -.25, -2.7, -3.5, 2.6, 3.4], // a dancer
  [.1, .3, -.3, .8, .7, 2.9], // thinking
  [-.08, -.1, -1.57, -1.57, 1.2, 2.9], // pointing the other way
];
const STONE = '#e9e2f7', SHADE = '#a596cf', DARK = '#6d5da0';
export function statue(g, h, t) {
  const go = h.phase === 'go', k = go ? smooth(h.s / .18) : 0, grab = Math.sin(t * 19) * .22;
  const pose = POSES[h.n % POSES.length], chase = [h.side * .2, h.side * .1, h.side * (1.5 + grab), h.side * (1.75 - grab), h.side * (1.65 - grab), h.side * (1.4 + grab)];
  const [lean, tilt, la, lb, ra, rb] = pose.map((v, i) => mix(v, chase[i], k)), shake = Math.sin(t * 64) * .05 * (h.phase === 'wake' ? h.near : 0);
  // stone dust as it stops, streaks as it goes
  if (h.phase === 'still' && h.s < .5) for (let i = 0; i < 6; i++) blob(g, `rgba(230,222,250,${.6 * (1 - h.s * 2)})`, (i - 2.5) * .25 * (1 + h.s * 2), -.1 - h.s * (.5 + i % 2 * .5), .1 + h.s * .2, 7);
  if (go) for (const y of [.5, 1.1, 1.7]) line(g, '#ffffff70', .05, -h.side * .65, -y, -h.side * (1.1 + Math.sin(t * 30 + y * 5) * .15), -y);
  // the plinth on its castors
  for (const d of [-.32, .32]) { blob(g, '#3b2a4a', d, -.1, .1, 8, h.px * 9); blob(g, '#ffd21f', d, -.1, .04, 6); }
  rect(g, '#4b3a68', -.5, -.42, 1, .26); rect(g, '#7d66ad', -.5, -.42, .5, .26); rect(g, '#b9a5e6', -.54, -.48, 1.08, .09);
  g.translate(shake, -.46); g.rotate(lean); g.lineJoin = 'round';
  const arm = (x, a, b) => { const ex = x + Math.sin(a) * .42, ey = -1.12 + Math.cos(a) * .42, hx = ex + Math.sin(b) * .42, hy = ey + Math.cos(b) * .42; line(g, DARK, .21, x, -1.12, ex, ey, hx, hy); line(g, STONE, .13, x - .02, -1.14, ex - .02, ey - .02, hx - .02, hy - .02); blob(g, SHADE, ex, ey, .12, 6); blob(g, STONE, hx, hy, .14, 6); for (const d of [-.4, 0, .4]) line(g, STONE, .06, hx, hy, hx + Math.sin(b + d) * .24, hy + Math.cos(b + d) * .24); };
  arm(-.3, la, lb);
  // one leg a cone, the other a stack of cubes, then a body with a hole through it
  poly(g, SHADE, -.36, 0, -.06, 0, -.12, -.52, -.24, -.52); poly(g, STONE, -.36, 0, -.22, 0, -.18, -.52, -.24, -.52);
  for (const [y, d] of [[0, .02], [-.18, -.03], [-.36, .03]]) { rect(g, SHADE, .06 + d, y - .17, .27, .17); rect(g, STONE, .06 + d, y - .17, .14, .17); }
  poly(g, SHADE, -.3, -.5, .3, -.5, .46, -.86, .38, -1.22, .1, -1.32, -.2, -1.3, -.44, -1.1, -.4, -.76); poly(g, STONE, -.3, -.5, -.02, -.5, -.16, -.86, .02, -1.31, -.2, -1.3, -.44, -1.1, -.4, -.76);
  blob(g, DARK, .1, -.88, .17, 8); blob(g, '#332650', .12, -.87, .13, 8);
  arm(.34, ra, rb);
  place(g, 0, -1.3, 1, () => {
    rect(g, SHADE, -.08, -.12, .16, .16);
    // two profiles in one: a square half and a round half
    poly(g, SHADE, .02, -.08, .3, -.12, .42, -.3, .36, -.56, .18, -.68, .02, -.66); poly(g, STONE, .02, -.08, -.3, -.08, -.3, -.3, -.42, -.34, -.3, -.44, -.3, -.66, .02, -.66);
    poly(g, '#ff8a1e', -.3, -.66, .02, -.66, -.1, -.8); poly(g, '#12c4b4', .02, -.66, .18, -.68, .36, -.56, .2, -.8);
    if (h.near > .15) { place(g, .02, -.4, 2, () => eyes(g, [0, 0], h.near)); poly(g, '#332650', -.16, -.21, .2, -.21, .14, -.1 - .04 * h.near, -.1, -.1 - .04 * h.near); for (const x of [-.08, .06]) poly(g, '#fff', x, -.21, x + .09, -.21, x + .045, -.15); }
    // innocent: lids down, lips pursed
    else { for (const x of [-.17, .19]) line(g, DARK, .045, x - .09, -.42, x, -.38, x + .09, -.42); blob(g, DARK, .02, -.18, .05, 7); }
  }, tilt);
}
