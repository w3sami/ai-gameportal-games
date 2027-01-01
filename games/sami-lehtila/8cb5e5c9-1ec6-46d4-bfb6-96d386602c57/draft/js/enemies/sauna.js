// sauna: what moves there, when and where, and how it looks
import { eyes, line, place, poly, rect, ring, rnd, ballRow } from '../props.js';
import { HUB, PAIL, ROUND, beat, blob, clamp, mix, temper } from '../rooms/sauna-plan.js';

const TAU = Math.PI * 2;
const ease = (k) => (1 - Math.cos(clamp(k) * Math.PI)) / 2;
const POUR = .8;
const POURED = 1.45;
export const STEAM = [1.8, 2.7, 3.6];
const SPIT = [4.7, 5.6];
const HOP = .62;
const RISE = .9;
const FLIGHT = 1.15;
const COOL = .7;
const leaf = (g, c, x, y, a, s) => { const u = Math.cos(a) * s, v = Math.sin(a) * s; poly(g, c, x - u, y - v, x - v * .5, y + u * .5, x + u, y + v, x + v * .5, y - u * .5); };
/** A bath whisk of birch hanging down from its handle; 0,0 is the middle of its leaves. */
export function whisk(g, sway = 0) {
  poly(g, '#b98a5a', -.1, -1.12, .1, -1.12, .13, -.42, -.13, -.42); poly(g, '#efe6d6', -.1, -1.12, .01, -1.12, .01, -.42, -.13, -.42);
  for (const y of [-1, -.82]) rect(g, '#4a3a30', -.09, y, .1, .03);
  poly(g, '#1f6b34', -.16, -.6, .16, -.6, .52 + sway, -.12, .56 + sway, .36, .3 + sway, .66, 0 + sway, .74, -.32 + sway, .64, -.56 + sway, .3, -.5 + sway, -.14);
  for (let i = 0; i < 30; i++) {
    const v = rnd(i * 3.7), y = -.48 + v * 1.12, wide = .16 + .36 * Math.sin(Math.min(1, v * 1.25) * 1.9), x = (rnd(i * 5.3 + 1) * 2 - 1) * wide;
    leaf(g, x < -.12 ? '#8be04e' : x < .16 ? '#55bd46' : '#2f9141', x + sway * (.3 + v * .7), y, 1.57 - x * 1.5 + (rnd(i) - .5) * .7, .17);
  }
  poly(g, '#d8483e', -.15, -.62, .15, -.62, .17, -.5, -.17, -.5);
}

// The cord of the whisk from the hook to the handle, in the whisk's own turned frame,
// and the angle in which the whisk hangs from it: its handle carries on where the cord
// ends. The cord sags towards the floor at the sides, trails behind in a stroke and
// swings after it. The leaves stay at 0,0, where they hit.
const HANDLE = 1.12;
const rope = ({ turn, speed, since, slack }) => {
  const lean = Math.sin(turn), sag = slack * Math.abs(lean) * (1 + .7 * Math.sin(since * 11) * Math.exp(-since * 3)), trail = -speed * .06 * slack;
  let cord = [], tilt = 0;
  for (let round = 0; round < 6; round++) {
    const ex = Math.sin(tilt) * HANDLE, ey = -Math.cos(tilt) * HANDLE; cord = [];
    for (let i = 0; i <= 14; i++) { const k = i / 14, b = 2 * k * (1 - k) * (1 + 1.35 * (1 - k)); cord.push(ex * k + (trail - lean * sag) * b, -LONG + (LONG + ey) * k + Math.cos(turn) * sag * b); }
    const [px, py, qx, qy] = cord.slice(-4); tilt = Math.atan2(px - qx, qy - py);
  }
  return { cord, tilt };
};

// Round lumps as one shape, so that a see-through colour stays even where they overlap.
const cloud = (g, c, lumps) => {
  g.fillStyle = c; g.beginPath();
  for (const [x, y, r, from] of lumps) { const p = ring(8, r, from); for (let i = 0; i < p.length; i += 2) g[i ? 'lineTo' : 'moveTo'](x + p[i], y + p[i + 1]); g.closePath(); }
  g.fill();
};
const PUFFS = [[-.6, .28, .46], [.6, .3, .44], [-.38, -.3, .54], [.36, -.34, .56], [0, .3, .62], [0, -.06, .66]];
// The vapour a steam sheds: every puff is born where the steam was, rises, spreads and thins out.
const SHED = .055;
const DRIFT = 1.1;
const vapour = (g, h) => {
  const now = flight(h.n, h.s), gap = SHED / Math.max(.05, h.amount);
  if (h.s > LIFE + DRIFT || !h.amount) return;
  for (let k = Math.max(0, Math.ceil((h.s - DRIFT) / gap)); k * gap <= h.s; k++) {
    const born = k * gap, a = (h.s - born) / DRIFT, q = flight(h.n, born), i = k * 3.1 + h.n * 17, side = rnd(i) * 2 - 1;
    if (q.gone) break;
    const x = q.x - now.x + side * q.r * .8 + Math.sin(a * 5 + i) * .14 * a, y = now.up - q.up - q.r * .3 * rnd(i + 1) - a * (.35 + .75 * rnd(i + 2)) - a * a * .4, thin = Math.min(1, a * 7) * (1 - a ** 3);
    const size = (q.r * (.22 + .2 * rnd(i + 3)) + a * .26) * (1 - a ** 3);
    if (k % 4) for (const [wide, dense] of [[1.25, .3], [.85, .7]]) blob(g, `rgba(255,255,255,${dense * thin * q.fade})`, x, y, size * wide, 8, i + a);
    else blob(g, `rgba(255,255,255,${.85 * thin * q.fade})`, x * 1.05, y - a * .3, .045, 5, i);
  }
};

// Soap bubbles: they come loose where the soap slides, sway upwards and pop.
const bubbles = (g, h) => {
  if (!h.many) return;
  const now = slip(h.clock), gap = .085 / h.many, long = 2.3;
  for (let k = Math.max(0, Math.ceil((h.clock - long) / gap)); k * gap <= h.clock; k++) {
    const born = k * gap, q = slip(born), i = (k % 997) * 2.7, age = h.clock - born, a = age / (long * (.5 + .5 * rnd(i)));
    if (a >= 1 || (!q.vx && k % 5)) continue; // at rest only a few
    const size = h.big * (.14 + .3 * rnd(i + 1) ** 1.6) * Math.min(1, .3 + a * 5), x = q.x - now.x + (rnd(i + 2) - .5) * .6 + q.vx * .05 * Math.min(1, age * 3) + Math.sin(age * 4 + i) * .1 * a, y = -.12 - h.high * a * (.45 + .55 * rnd(i + 3));
    if (a > .93) { for (let n = 0; n < 6; n++) { const u = Math.cos(n * TAU / 6 + i), v = Math.sin(n * TAU / 6 + i); line(g, '#ffffff', .025, x + u * size, y + v * size, x + u * size * 1.6, y + v * size * 1.6); } continue; }
    const rim = ring(10, size, i); for (let n = 0; n < rim.length; n += 2) { rim[n] += x; rim[n + 1] += y; }
    poly(g, k % 3 ? 'rgba(205,238,255,.28)' : 'rgba(255,190,228,.32)', ...rim); line(g, k % 3 ? '#e6f7ff' : '#ffd9ef', .012 + size * .1, ...rim, rim[0], rim[1]);
    blob(g, '#ffffff', x - size * .38, y - size * .4, size * .24, 5, i);
  }
};

// ---- what lives here
export const draws = {
  // the face of the stove: its door is a mouth full of embers
  face(g, h, t) {
    const k = temper(t), j = Math.sin(t * 63) * .035 * k, open = .3 + .62 * k, w = .62 + .1 * k;
    g.translate(j, 0);
    poly(g, '#1a1418', -w - .1, .1, -w, -.12, w, -.12, w + .1, .1, w, .12 + open, -w, .12 + open);
    poly(g, '#b32a16', -w, .1, -w + .06, -.04, w - .06, -.04, w, .1, w - .08, .04 + open, -w + .08, .04 + open);
    for (let i = 0; i < 6; i++) { const x = -w + .14 + i * (w * 2 - .28) / 5, v = open * (.4 + .5 * Math.abs(Math.sin(t * (3 + k * 5) + i * 2.1))); poly(g, i % 2 ? '#ff7a26' : '#ffb03a', x - .13, .04 + open, x + .02, .04 + open - v, x + .14, .04 + open); }
    for (let i = 0; i < 5; i++) { const x = -w + .1 + i * (w * 2 - .2) / 4; poly(g, '#cdd6dd', x - .09, -.06, x + .09, -.06, x, .1 + .06 * k); if (i < 4) poly(g, '#8b98a4', x + .06, .06 + open, x + .22, .06 + open, x + .14, open - .08 * k); }
    // awake always, wide open when it rages
    place(g, 0, -.42, 2.1 + k * .5, () => eyes(g, [0, 0], .45 + .55 * k));
    if (k) for (let i = 0; i < 5; i++) { const a = (t * 1.6 + i * .21) % 1; rect(g, '#ffce4a', -1 + i * .5 + Math.sin(i * 7) * .2, -1.2 - a * 1.1 * k, .07 * (1 - a), .07 * (1 - a)); }
  },
  ladle(g, h, t) {
    const b = beat(t);
    // the water between ladle and stones
    if (b > POUR && b < POURED + .1) for (let i = 0; i < 7; i++) { const a = ((b - POUR) * 2.6 + i / 7) % 1; poly(g, i % 2 ? '#bfeaff' : '#58b7ff', -.36 - a * .1 + Math.sin(i * 5) * .1, .1 + a * 1.05, -.28 - a * .1 + Math.sin(i * 5) * .1, .28 + a * 1.05, -.44 - a * .1 + Math.sin(i * 5) * .1, .28 + a * 1.05); }
    g.rotate(h.turn);
    line(g, '#8a4f22', .1, .2, -.14, 1.25, -.62); line(g, '#e9a75a', .05, .2, -.17, 1.25, -.65); blob(g, '#d8483e', 1.25, -.63, .08, 7);
    poly(g, '#c06a24', -.32, -.2, .32, -.2, .22, .16, -.22, .16); poly(g, '#f09a48', -.32, -.2, .02, -.2, 0, .16, -.22, .16); poly(g, '#ffd08a', -.35, -.24, .35, -.24, .32, -.16, -.32, -.16);
  },
  steam(g, h, t) {
    vapour(g, h);
    if (h.gone) return;
    const r = h.r, w = (k) => Math.sin(t * 7 + k + h.n * 2) * .07 * r, solid = 1 - h.clear;
    g.scale(1 / h.squash, h.squash);
    for (const [c, d, s, a] of [['255,255,255', 0, 1.22, .45], ['222,240,255', 0, 1, 1.15], ['255,255,255', -.3, .84, 1.25]])
      cloud(g, `rgba(${c},${Math.min(1, a * solid) * h.fade})`, PUFFS.filter(([, y]) => d === 0 || y < -.1).map(([x, y, k]) => [x * r * s + w(x * 5), y * r * s + d * r + w(y * 7), k * r * s, x]));
    if (h.fade < .7) return;
    place(g, .06 * Math.sign(h.vx || 1), r * .24, r * 2.9, () => eyes(g, [0, 0], 1));
    poly(g, '#4a2233', -r * .24, r * .68, 0, r * .56, r * .26, r * .68, r * .16, r * .8, -r * .14, r * .8);
  },
  stone(g, h, t) {
    if (h.phase === 'off') return;
    const hot = h.hot;
    if (h.phase === 'fly') for (const i of [1, 2, 3]) blob(g, ['#ffce4a90', '#ff8a2e70', '#ff5a2640'][i - 1], -h.vx * .035 * i, -h.vy * .035 * i, .34 - i * .07, 7);
    if (h.phase === 'cool') for (let i = 0; i < 3; i++) { const a = (t * 1.5 + i / 3) % 1; blob(g, `rgba(255,255,255,${.5 * (1 - a) * hot})`, (i - 1) * .2, -.25 - a * .7, .09 + a * .12, 7); }
    g.globalAlpha *= h.phase === 'cool' ? clamp(hot * 3) : 1;
    g.save(); g.rotate(h.turn); g.scale(1.12, 1.12);
    poly(g, '#3a2a38', -.34, .12, -.36, -.12, -.16, -.33, .14, -.34, .36, -.1, .33, .16, .1, .33, -.18, .31); poly(g, '#6d5268', -.36, -.12, -.16, -.33, .14, -.34, .06, -.12, -.2, .02);
    g.globalAlpha *= .35 + .65 * hot;
    poly(g, '#ff5a26', -.34, .12, -.2, .02, -.06, .14, .1, .33, -.18, .31); poly(g, '#ff9a2e', .06, -.12, .36, -.1, .33, .16, .16, .06); line(g, '#ffe37a', .045, -.27, .06, -.1, .19, -.06, .31); line(g, '#ffe37a', .045, -.1, .19, .1, .14, .3, .12);
    g.restore();
    if (h.phase !== 'cool') place(g, 0, -.02, 1.3, () => eyes(g, [0, 0], h.phase === 'peek' ? h.near : 1));
  },
  soap(g, h, t) {
    const go = Math.abs(h.vx), d = Math.sign(h.vx) || h.face;
    bubbles(g, h);
    if (go) for (let i = 1; i < 4; i++) { const a = i / 7; blob(g, i % 2 ? '#ffffffd0' : '#ffd6eec0', -d * (.3 + i * .27 * Math.min(1, go / 4)), .2 - Math.abs(Math.sin(i * 2.3 + t * 5)) * .32 * a, .17 - a * .09, 7, i); }
    g.translate(Math.sin(t * 66) * .05 * h.near, 0); g.rotate(-d * .1 * Math.min(1, go / 5) + Math.sin(t * 51) * .1 * h.near); g.scale(1.1, 1.1);
    poly(g, '#c22f7c', -.44, .02, -.34, -.2, .36, -.2, .46, .02, .4, .3, -.38, .3); poly(g, '#ff62ae', -.44, .02, -.34, -.2, .36, -.2, .3, .08, .24, .3, -.38, .3); poly(g, '#ffa8d6', -.34, -.2, .36, -.2, .3, -.08, -.36, -.06);
    for (const [x, y, r] of [[-.34, -.18, .13], [-.17, -.25, .1], [.33, -.19, .11], [-.42, .24, .11], [.3, .27, .12], [.42, .2, .08]]) blob(g, '#ffffff', x, y, r, 8);
    place(g, d * .1, .08, 1.3, () => eyes(g, [0, 0], .25 + .75 * Math.max(h.near, go ? 1 : 0)));
  },
  whisk(g, h, t) {
    // the leaves the last stroke shook off
    for (let i = 0; i < 5; i++) { const a = h.since + i * .12; if (a < h.life) leaf(g, i % 2 ? '#8be04e' : '#55bd46', h.hub - h.x0 + (i - 2) * .55 * h.side * -1 + Math.sin(a * 6 + i) * .2, h.up - 8.1 + a * 1.5 + i * .1, a * 5 + i, .13 * clamp((h.life - a) * 3)); }
    if (Math.abs(h.speed) > 2) for (const [r, a] of [[LONG + .35, .34], [LONG - .1, .22]]) { const d = Math.sign(h.speed), from = Math.PI / 2 - h.turn; g.strokeStyle = `rgba(200,255,170,${a})`; g.lineWidth = .09; g.beginPath(); g.arc(-Math.sin(h.turn) * LONG, -Math.cos(h.turn) * LONG, r, from + (d > 0 ? .2 : -.55), from + (d > 0 ? .55 : -.2)); g.stroke(); }
    const { cord, tilt } = rope(h);
    g.rotate(-h.turn); line(g, '#f3d9a0', .05, ...cord); g.rotate(tilt);
    g.translate(0, -HANDLE); g.rotate(Math.sin(t * 58) * .12 * h.near); g.translate(0, HANDLE); g.scale(1.05, 1.05); whisk(g, -h.speed * .022); place(g, 0, .08, 1.45, () => eyes(g, [0, 0], 1));
  },
};

// The steam hops from the stones to every bench, then climbs to the ceiling.
const HOPS = [[7.1, 3], [10.6, 1.6], [12.8, 3.2], [14.9, 4.8], [16.9, 4.8]];
const LIFE = HOP * (HOPS.length - 1) + RISE;
export const steamAt = (n, clear, amount) => (t) => ({ ...flight(n, (t - STEAM[n] + ROUND * 9) % ROUND), clear, amount });
const flight = (n, s) => {
  const r = .34 + .26 * clamp(s / 1.2), base = { n, s, r, fade: 1, squash: 1, vx: 0, vy: 0 };
  if (s >= LIFE) return { ...base, x: 7.1, up: 3.4, safe: true, gone: true };
  const i = Math.floor(s / HOP), f = s / HOP - i;
  if (i >= HOPS.length - 1) { const k = (s - HOP * (HOPS.length - 1)) / RISE, [x, up] = HOPS.at(-1); return { ...base, r: r + k * .25, x: x + k * .3, up: up + r + k * 1.9, fade: 1 - k, vx: .3, vy: -2, safe: k > .35 }; }
  const [[ax, ah], [bx, bh]] = [HOPS[i], HOPS[i + 1]], arc = i ? 1.1 : 1.3;
  return { ...base, x: mix(ax, bx, f), up: mix(ah, bh, f) + r + 4 * arc * f * (1 - f), vx: (bx - ax) / HOP, vy: -(bh - ah + 4 * arc * (1 - 2 * f)) / HOP, squash: 1 - .2 * Math.max(0, 1 - Math.min(f, 1 - f) * 7) };
};
// A stone rattles among the others, is spat out and cools where it lands.
export const stoneAt = (n, [ax, ah], [bx, bh], arc) => (t) => {
  const s = beat(t) - SPIT[n], r = .36, still = { r: .39, vx: 0, vy: 0, turn: 0, hot: 1, safe: true };
  if (s < -.9 || s > FLIGHT + COOL) return { ...still, x: ax, up: ah, phase: 'off' };
  if (s < 0) { const near = 1 + s / .9; return { ...still, x: ax + Math.sin(t * 57) * .06 * near, up: ah - .2 + .28 * near + Math.abs(Math.sin(t * 31)) * .08, phase: 'peek', near }; }
  if (s > FLIGHT) return { ...still, x: bx, up: bh + r, turn: TAU * Math.sign(bx - ax), phase: 'cool', hot: 1 - (s - FLIGHT) / COOL };
  const f = s / FLIGHT;
  return { ...still, safe: false, x: mix(ax, bx, f), up: mix(ah, bh + r, f) + 4 * arc * f * (1 - f), vx: (bx - ax) / FLIGHT, vy: -(bh + r - ah + 4 * arc * (1 - 2 * f)) / FLIGHT, turn: f * TAU * Math.sign(bx - ax), phase: 'fly' };
};
// Soap shoots the length of the floor under the benches, stops, shivers and comes back.
const SOAP = { a: 10.2, b: 16.9, rest: 1.1, slide: 1.35 };
export const soapAt = (many, high, big) => (t) => ({ ...slip(t), clock: t, many, high, big });
const slip = (t) => {
  const { a, b, rest, slide } = SOAP, half = rest + slide, s = t % (half * 2), back = s >= half, u = s % half, from = back ? b : a, to = back ? a : b, d = Math.sign(to - from), q = { r: .36, face: d, up: .33, vx: 0, vy: 0 };
  if (u < rest) return { ...q, x: from, near: clamp((u - rest + .6) / .6), safe: true };
  const f = (u - rest) / slide;
  const x = mix(from, to, 1 - (1 - f) ** 1.7); return { ...q, x, parts: [{ x, up: 0, w: 1.04, h: .7 }], vx: (to - from) * 1.7 * (1 - f) ** .7 / slide, near: 0 };
};
// The whisk swings from side to side like a pendulum, `swing` seconds a way. With a
// `pause` it waits cocked at each end and rustles before it strikes.
const LONG = 3.1;
const COCK = 1.38;
export const whiskAt = (slack, pause, swing) => (t) => {
  const half = pause + swing, s = (t + .6) % (half * 2), side = s < half ? -1 : 1, u = s % half, f = clamp((u - pause) / swing), turn = side * COCK * (1 - 2 * ease(f)), speed = f > 0 && f < 1 ? -side * COCK * Math.PI * Math.sin(f * Math.PI) / swing : 0;
  const rustle = Math.min(.7, pause), near = f || !pause ? 0 : clamp((u - pause + rustle) / rustle);
  const x = HUB[0] + Math.sin(turn) * LONG;
  const up = HUB[1] - Math.cos(turn) * LONG, a = rope({ turn, speed, since: u, slack }).tilt - turn, on = (v) => [x + v * Math.sin(a), up + v * Math.cos(a)];
  return { x, up, parts: [{ x: on(-.08)[0], up: on(-.08)[1], r: .64 }, ...ballRow(on(.6), on(1.06), .12)], turn, speed, side, slack, near, since: u, life: Math.min(1.5, half), hub: HUB[0], x0: x, vx: Math.cos(turn) * LONG * speed, vy: Math.sin(turn) * -LONG * speed };
};
export const ladleAt = (t) => {
  const b = beat(t), k = b < POUR ? ease(b / POUR) : b < POURED ? 1 : 1 - ease((b - POURED) / .8), tip = b < POURED ? ease((b - POUR + .15) / .3) : 1 - ease((b - POURED) / .3);
  return { x: mix(PAIL[0], 7.65, k), up: mix(PAIL[1], 4.2, k) + Math.sin(k * Math.PI) * .7, w: 1.4, h: 1, turn: -tip * 1.05 - (1 - k) * .55, safe: true };
};
