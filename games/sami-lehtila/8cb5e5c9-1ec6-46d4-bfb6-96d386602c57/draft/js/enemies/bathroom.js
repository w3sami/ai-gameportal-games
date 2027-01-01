// bathroom: what moves there, when and where, and how it looks
import { ballRow, eyes, line, place, poly, rect, ring, rnd } from '../props.js';
import { CENTRE, TUB, blob, clamp, ease, flood, mix, surface } from '../rooms/bathroom-plan.js';

const FOAM = '#ffffff';
/** Balls [x, y, r] of a drawing, y down, as `parts` in the room's tiles, for a thing drawn at x, up by place(g, x, y, size, look, turn, flip). */
const placed = ({ x, up }, balls, turn = 0, flip = 1, size = 1) => balls.map(([u, v, r]) => { const a = u * flip * size, b = v * size; return { x: x + a * Math.cos(turn) - b * Math.sin(turn), up: up - a * Math.sin(turn) - b * Math.cos(turn), r: r * size }; });
// ---- the flood
/** Shallower than this only wets his feet, and it never hurts by the doors. */
const ANKLE = .2;
const REACHES = [2.6, 17.5];
const PIECES = 14;
export const waterAt = (t) => {
  const f = flood(t), from = Math.max(REACHES[0], CENTRE - f.reach), to = Math.min(REACHES[1], CENTRE + f.right), w = (to - from) / PIECES, parts = [];
  for (let i = 0; i < PIECES; i++) { const x = from + (i + .5) * w, h = surface(x, t, f); if (h > ANKLE) parts.push({ x, up: 0, w: w + .2, h }); }
  if (f.pour > .4) for (const [x, d] of [[TUB.x, -1], [TUB.x + TUB.w, 1]]) parts.push({ x: x + d * .45 * f.pour, up: 0, w: .9 * f.pour, h: TUB.h }); // what falls over the ends of the tub
  return parts.length ? { x: CENTRE, up: 0, parts } : { x: CENTRE, up: 0, safe: true, parts: [{ x: CENTRE, up: 0, w: 1, h: .1 }] };
};
export function water(g, h, t) {
  const f = flood(t), [left, right] = [TUB.x, TUB.x + TUB.w], heap = f.full * .3 + f.warn * .35 + f.pour * .25;
  g.translate(-CENTRE, 0);
  g.beginPath(); g.rect(0, -12, 20, 12); g.clip(); // it stays in the room and over the floor
  const at = (x) => -surface(x, t, f);
  if (f.high > .01) {
    const from = Math.max(0, CENTRE - f.reach), to = Math.min(20, CENTRE + f.right), n = 60, top = [], deep = [];
    for (let i = 0; i <= n; i++) { const x = mix(from, to, i / n), y = at(x); top.push(x, y); deep.push(x, y * (.62 + .08 * Math.sin(x * 2.3 + t * 4))); }
    poly(g, '#54b8f4c8', ...top, to, 0, from, 0); poly(g, '#1f78cfa8', ...deep, to, 0, from, 0);
    line(g, '#d8f4ff', .03 + .05 * clamp(f.high), ...top);
    // the front rolls in foam and throws drops ahead of it
    for (const d of [-1, 1]) {
      const front = CENTRE + d * (d > 0 ? f.right : f.reach);
      for (let i = 0; i < 8; i++) { const x = front - d * (.05 + i * .15), r = (.09 + .2 * clamp(f.high)) * (1 - i * .08) * (1 + .15 * Math.sin(t * 11 + i * 2)); blob(g, i % 2 ? '#d5ecf8' : FOAM, x, Math.min(-r * .7, at(x)), r * clamp(f.high * 6), 8, i + t * 3 * d); }
      for (let i = 0; i < 6; i++) { const a = (t * 2.1 + i / 6) % 1; blob(g, i % 2 ? '#8fdcff' : FOAM, front + d * (a * 1.1 - .2), -(f.high * .8 + Math.sin(a * Math.PI) * (.3 + rnd(i) * .5) * clamp(f.high * 1.4)), .09 * (1.1 - a) * clamp(f.high * 3), 6, i); }
    }
    for (let i = 0; i < 9; i++) { const u = (i + .5) / 9 * 2 - 1, x = CENTRE + u * (u > 0 ? f.right : f.reach) * .85; for (const [a, r] of [[-.15, .1], [0, .14], [.17, .09]]) blob(g, FOAM, x + a, at(x + a) - .01, r * clamp(f.high * 1.5), 8, i); }
  }
  // it falls over both ends of the tub: drops first, then all at once
  for (const [x, d] of [[left, -1], [right, 1]]) {
    if (f.warn > .3) for (let i = 0; i < 4; i++) { const a = (t * 1.9 + i / 4) % 1; blob(g, i % 2 ? '#8fdcff' : '#3fa3e8', x + d * (.08 + .1 * a), -TUB.h + a * a * TUB.h, .1 * f.warn, 6, i); }
    if (f.pour <= 0) continue;
    const k = f.pour, low = at(x + d * .6), w = (i) => Math.sin(t * 19 + i * 2) * .07;
    poly(g, '#3fa3e8', x - d * .5, -TUB.h - .22 * k, x + d * .3 * k, -TUB.h - .3 * k, x + d * (.85 * k + w(1)), -TUB.h * .7, x + d * (1.15 * k + w(2)), low, x - d * .05, low, x, -TUB.h * .7);
    poly(g, '#a9e2ff', x - d * .3, -TUB.h - .2 * k, x + d * .2 * k, -TUB.h - .24 * k, x + d * (.55 * k + w(3)), -TUB.h * .66, x + d * (.7 * k + w(4)), low, x + d * .35 * k, low, x + d * .25 * k, -TUB.h * .66);
    for (let i = 0; i < 7; i++) { const a = (t * 2.4 + i / 7) % 1; blob(g, i % 3 ? FOAM : '#d5ecf8', x + d * (.3 + a * .9), low - Math.sin(a * Math.PI) * .5, .2 * (1.15 - a) * k, 7, i); }
  }
  // foam over the rim beside the board, higher the fuller it is
  for (let i = 0; i < 7; i++) { const k = (i + .5) / 7, r = (.2 + .13 * Math.sin(i * 2.4) ** 2) * (.45 + heap * 1.4); blob(g, i % 2 ? '#d5ecf8' : FOAM, mix(left + 1.75, right - .2, k), -TUB.h - heap * .45 * Math.sin(k * Math.PI) + Math.sin(t * (5 + 9 * f.warn) + i) * (.03 + .04 * f.warn), r, 8, i); }
}

// ---- the goldfish: leaps out of the foam in an arc and dives back in, there and back
const LEAP = 1.25;
const UNDER = 1.5;
const ENDS = [10.75, 11.95];
/** Its body, back fin and tail. */
const SHAPE = [[-.16, 0, .3], [.14, -.01, .37], [.38, .05, .19], [.08, -.42, .13], [-.55, 0, .15], [-.76, -.18, .15], [-.76, .18, .15]];
export const fishAt = (high) => (t) => {
  const turn = LEAP + UNDER, n = Math.floor(t / turn), s = t - n * turn, [a, b] = n % 2 ? [...ENDS].reverse() : ENDS, d = Math.sign(b - a), up = TUB.h - .1, q = { r: .43, d, vx: 0, vy: 0, turn: 0 };
  if (s > LEAP) return { ...q, x: b, up: up - .5, phase: 'under', since: s - LEAP, safe: true };
  const f = s / LEAP, vx = (b - a) / LEAP, vy = -high * 4 * (1 - 2 * f) / LEAP;
  const at = { x: mix(a, b, f), up: up + high * 4 * f * (1 - f) }, lean = mix(-1.35, 1.35, ease(f)), all = placed(at, SHAPE, lean * d, d, 1.15), out = all.filter((o) => o.up - o.r * .5 > TUB.h - .12);
  return { ...q, ...at, vx, vy, turn: lean, phase: 'leap', f, parts: out.length ? out : all, safe: !out.length }; // what is still in the tub hurts nobody
};
export function fish(g, h, t) {
  const drop = (since) => { for (let i = 0; i < 9; i++) { const a = (i - 4) * .27, y = since * 5 - since * since * 9; if (since < .6) blob(g, i % 2 ? '#8fdcff' : FOAM, a * (1 + since * 3), -.5 - y * (1 - Math.abs(a) * .4), .1 * (1 - since * 1.4), 6, i); } };
  if (h.phase === 'under') { drop(h.since); return; }
  if (h.phase === 'leap') for (let i = 1; i < 5; i++) blob(g, '#a9e2ffb0', -h.vx * .04 * i + Math.sin(i * 5) * .15, -h.vy * .035 * i + .2, .12 - i * .018, 6, i);
  g.save();
  // what is still under the rim is inside the tub
  g.beginPath(); g.rect(-2, -2, 4, 2 + h.up - TUB.h + .12); g.clip();
  g.scale(h.d * 1.15, 1.15); g.rotate(h.turn);
  const w = Math.sin(t * 24) * .13;
  poly(g, '#d94a12', -.36, 0, -.78, -.36 + w, -.98, -.3 + w, -.8, w, -.96, .34 + w, -.72, .34 + w); poly(g, '#ffb04a', -.36, 0, -.78, -.36 + w, -.98, -.3 + w, -.76, w * .8);
  poly(g, '#d94a12', -.2, -.3, -.04, -.6, .22, -.5, .2, -.28);
  poly(g, '#e85f16', -.46, 0, -.24, -.32, .14, -.38, .44, -.2, .54, .04, .36, .28, .02, .37, -.28, .26); poly(g, '#ff8a26', -.46, 0, -.24, -.32, .14, -.38, .44, -.2, .54, .04, .1, .08); poly(g, '#ffc66a', -.24, -.32, .14, -.38, .44, -.2, .1, -.16);
  for (const [x, y] of [[-.22, -.04], [-.08, -.16], [-.06, .08], [-.22, .14]]) poly(g, '#ffd58a', x - .06, y - .05, x + .05, y, x - .06, y + .05);
  poly(g, '#ffd58a', -.02, .1, -.26, .3 + w, -.02, .3);
  poly(g, '#5a1410', .38, .06, .56, .03, .5, .2, .4, .2); poly(g, FOAM, .42, .06, .47, .055, .45, .12); poly(g, FOAM, .48, .05, .53, .04, .51, .11);
  place(g, .2, -.08, 1.35, () => eyes(g, [0, 0], 1));
  g.restore();
}

// ---- the sponge: hops from one place to the next and back, squashing before each hop.
export const HOPS = [[17.5, 2.6], [14.6, 5], [17.6, 7.6], [14.6, 5]];
const FLY = .8;
export const spongeAt = (rest, many, stays) => (t) => { const q = hop(t, rest); return { ...q, parts: soaked(q), clock: t, rest, many, stays }; };
/** What of it hurts: a box as flat as it is squashed, and as it turns in the air its middle and four corners. */
function soaked({ x, up, r, squash, turn, vx }) {
  const wide = 1 / Math.sqrt(squash), foot = up - r; if (!vx) return [{ x, up: foot, w: 1.04 * wide, h: r * 2 * squash }];
  return placed({ x: 0, up: 0 }, [[0, 0, .42], ...[-1, 1].flatMap((d) => [[d * .34, -.24, .18], [d * .34, .24, .18]])], turn).map((o) => ({ x: x + o.x * wide, up: foot + (r + o.up) * squash, r: o.r }));
}
const hop = (t, rest) => {
  const one = rest + FLY, n = Math.floor(t / one), s = t - n * one, [ax, ah] = HOPS[n % 4], [bx, bh] = HOPS[(n + 1) % 4], r = .42, q = { r, vx: 0, vy: 0, turn: 0, d: Math.sign(bx - ax), near: 0 };
  if (s < rest) { const land = Math.max(0, 1 - s / .25), near = clamp((s - rest + .55) / .55); return { ...q, near, squash: 1 - .3 * land - .32 * near, x: ax, up: ah + r }; }
  const f = (s - rest) / FLY, arc = 1.35;
  return { ...q, squash: 1.18, x: mix(ax, bx, f), up: mix(ah, bh, f) + r + 4 * arc * f * (1 - f), vx: (bx - ax) / FLY, vy: -(bh - ah + 4 * arc * (1 - 2 * f)) / FLY, turn: f * Math.PI * 2 * q.d };
};
// The soap bubbles of the sauna's soap (enemies/sauna.js), squeezed out where the sponge flies:
// they sway upwards and pop.
const BIG = .25;
const HIGH = 1.1;
/** One soap bubble: bluish, or pink when `blue` is 0; `pop` draws it bursting. i is its seed. */
function soap(g, x, y, size, i, blue, pop) {
  if (pop) { for (let n = 0; n < 6; n++) { const u = Math.cos(n * Math.PI / 3 + i), v = Math.sin(n * Math.PI / 3 + i); line(g, '#ffffff', .025, x + u * size, y + v * size, x + u * size * 1.6, y + v * size * 1.6); } return; }
  const rim = ring(10, size, i); for (let n = 0; n < rim.length; n += 2) { rim[n] += x; rim[n + 1] += y; }
  poly(g, blue ? 'rgba(205,238,255,.28)' : 'rgba(255,190,228,.32)', ...rim); line(g, blue ? '#e6f7ff' : '#ffd9ef', .012 + size * .1, ...rim, rim[0], rim[1]);
  blob(g, '#ffffff', x - size * .38, y - size * .4, size * .24, 5, i);
}
function bubbles(g, h) {
  if (!h.many) return;
  const now = hop(h.clock, h.rest), gap = .085 / h.many, long = 2.3;
  for (let k = Math.max(0, Math.ceil((h.clock - long) / gap)); k * gap <= h.clock; k++) {
    const i = (k % 997) * 2.7, age = h.clock - k * gap, a = age / (long * (.5 + .5 * rnd(i)));
    if (a >= 1) continue;
    const q = hop(k * gap, h.rest); if (!q.vx && k % 5) continue; // at rest only a few
    const size = BIG * (.14 + .3 * rnd(i + 1) ** 1.6) * Math.min(1, .3 + a * 5), x = q.x - now.x + (rnd(i + 2) - .5) * .6 + Math.sin(age * 4 + i) * .1 * a, y = now.up - q.up - .12 - HIGH * a * (.45 + .55 * rnd(i + 3));
    soap(g, x, y, size, i, k % 3, a > .93);
  }
}
// Where it comes down it leaves four to six dabs of foam and as many twice their size behind them.
// Two or three of the big ones are soap bubbles. The foam shrinks away and the bubbles pop, each in its own time, in about `stays` seconds.
function dabs(g, h) {
  const now = hop(h.clock, h.rest), one = h.rest + FLY, last = Math.floor(h.clock / one);
  for (let n = Math.max(0, Math.ceil((h.clock - h.stays * 1.35) / one)); n <= last; n++) {
    const [x, up] = HOPS[n % 4], age = h.clock - n * one, seed = (n % 997) * 7.3, many = 4 + Math.floor(rnd(seed) * 3), clear = 2 + Math.floor(rnd(seed + .5) * 2);
    for (const big of [2, 1]) for (let i = 0; i < many; i++) {
      const own = seed + i * 1.9 + big * 23.7, k = age / (h.stays * (.65 + .7 * rnd(own))); if (k >= 1) continue;
      if (big > 1 && Math.floor((i + 1) * clear / many) > Math.floor(i * clear / many)) {
        const size = (.12 + .07 * rnd(own + .7)) * Math.min(1, age / .2) * (1 + .04 * Math.sin(h.clock * 7 + i));
        soap(g, x - now.x + ((i + .5) / many - .5) * 1.2, now.up - up - size, size, own, i % 3, k > .92);
        continue;
      }
      const r = big * (.09 + .08 * rnd(own + .7)) * Math.min(1, age / .12) * (1 - k) ** .6, px = x - now.x + ((i + .5) / many - .5) * (big > 1 ? 1.1 : 1.35) + (rnd(own + 1.3) - .5) * .14, py = now.up - up;
      blob(g, '#d5ecf8', px + r * .95, py - r * .55, r * .62, 7, own); blob(g, FOAM, px, py - r * .8, r, 8, own);
    }
    if (age < .45) for (let i = 0; i < 6; i++) { const d = (i - 2.5) / 2.5; blob(g, i % 2 ? '#8fdcff' : FOAM, x - now.x + d * (.5 + age * 2), now.up - up - .1 - age * 2.6 + age * age * 6, .06 * (1 - age * 2), 6, i); }
  }
}
export function sponge(g, h, t) {
  dabs(g, h); bubbles(g, h);
  const fly = h.vx !== 0;
  g.translate(Math.sin(t * 61) * .03 * h.near, h.r); g.scale(1 / Math.sqrt(h.squash), h.squash); g.translate(0, -h.r); g.rotate(h.turn);
  poly(g, '#d98a12', -.5, .4, -.54, .1, -.48, -.2, -.52, -.36, -.2, -.42, .1, -.39, .46, -.43, .53, -.14, .48, .12, .53, .4, .14, .43, -.2, .4); poly(g, '#ffd23f', -.5, .3, -.54, .1, -.48, -.2, -.52, -.36, -.2, -.42, .1, -.39, .46, -.43, .4, -.14, .38, .28, 0, .31); poly(g, '#ffec94', -.52, -.36, -.2, -.42, .1, -.39, .46, -.43, .42, -.3, -.48, -.25);
  for (const [x, y, r] of [[-.36, -.1, .07], [-.38, .16, .05], [.3, .2, .08], [.33, -.14, .045], [-.12, .22, .05], [.12, -.31, .045]]) blob(g, '#c47a0c', x, y, r, 7);
  place(g, 0, -.04, 1.75, () => eyes(g, [0, 0], fly ? 1 : .7 + .3 * h.near)); poly(g, '#6b3206', -.15, .24, 0, .17, .16, .24, .1, .3, -.1, .3);
}

// ---- the razor blade: whirrs round and round a letter B in one stroke: up along the wall, over the
// bottle shelf and back under it, round a small loop at the waist, past the mirror and close over
// the washstand, and up again. It turns the same way all along, so that no corner is sharp
const WAY = [[1, 7.3], [1.02, 9.3], [2, 10.52], [4.3, 10.56], [6.6, 10.52], [7.7, 9.15], [7, 7.7], [5.3, 6.85], [3.8, 6.45], [2.65, 6.75], [2.4, 7.4], [3.05, 7.88], [4.3, 7.75], [5.8, 7], [6.95, 5.65], [6.1, 4.5], [4.4, 4.46], [2.7, 4.5], [1.45, 5.7]];
// the way as a smooth closed curve in short steps, each [x, up, tiles from the start]
const TRACK = (() => {
  const out = [], at = (i) => WAY[(i + WAY.length) % WAY.length];
  for (let i = 0; i < WAY.length; i++) for (let k = 0; k < 16; k++) {
    const u = k / 16, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    out.push([0, 1].map((n) => (2 * b[n] + (c[n] - a[n]) * u + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * u * u + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * u ** 3) / 2));
  }
  out.push([...WAY[0]]); out[0].push(0);
  for (let i = 1; i < out.length; i++) out[i].push(out[i - 1][2] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
  return out;
})();
const LONG = TRACK.at(-1)[2];
/** period: seconds for the whole letter; speed: radians a second it spins. Over the bottle shelf and
 *  the washstand the blade clears his hair when he crouches, and cuts when he stands, whichever way it points. */
export const bladeAt = ({ period, speed }) => (t) => {
  const v = LONG / period, gone = (t * v) % LONG, i = Math.max(1, TRACK.findIndex((q) => q[2] >= gone)), [p, q] = [TRACK[i - 1], TRACK[i]], step = q[2] - p[2], k = (gone - p[2]) / step;
  const x = mix(p[0], q[0], k), up = mix(p[1], q[1], k), turn = t * speed, d = [Math.cos(turn) * .27, Math.sin(turn) * .27];
  return { x, up, parts: ballRow([x - d[0], up + d[1]], [x + d[0], up - d[1]], .3), vx: (q[0] - p[0]) / step * v, vy: -(q[1] - p[1]) / step * v, turn };
};
const HOLE = '#2b3a47';
/** An old double-edged blade: both long sides cut, and the pattern of holes is for the razor. */
export function blade(g, h, t) {
  for (let i = 1; i < 4; i++) { g.strokeStyle = `rgba(230,244,255,${.42 - i * .1})`; g.lineWidth = .05; g.beginPath(); g.arc(0, 0, .6 - i * .07, h.turn - .5 - i * .25, h.turn - .1); g.stroke(); g.beginPath(); g.arc(0, 0, .6 - i * .07, h.turn + Math.PI - .5 - i * .25, h.turn + Math.PI - .1); g.stroke(); }
  g.translate(Math.sin(t * 83) * .015, Math.cos(t * 71) * .015); g.rotate(h.turn);
  poly(g, '#9fb4c4', -.45, -.31, .45, -.31, .45, -.2, .57, -.2, .57, .2, .45, .2, .45, .31, -.45, .31, -.45, .2, -.57, .2, -.57, -.2, -.45, -.2);
  poly(g, '#d3e2ec', -.45, -.31, .45, -.31, .45, -.2, .57, -.2, -.57, .2, -.57, -.2, -.45, -.2);
  for (const d of [-1, 1]) { poly(g, '#ffffff', -.45, d * .31, .45, d * .31, .42, d * .235, -.42, d * .235); line(g, '#7f95a6', .015, -.42, d * .23, .42, d * .23); }
  // the slot from end to end, a round hole in the middle and one at each side, and the notches
  rect(g, HOLE, -.4, -.03, .8, .06); blob(g, HOLE, 0, 0, .1, 10);
  for (const d of [-1, 1]) { blob(g, HOLE, d * .25, 0, .075, 10); poly(g, HOLE, d * .36, -.1, d * .44, -.06, d * .44, .06, d * .36, .1); rect(g, HOLE, d * .125 - .02, -.085, .04, .17); }
}
