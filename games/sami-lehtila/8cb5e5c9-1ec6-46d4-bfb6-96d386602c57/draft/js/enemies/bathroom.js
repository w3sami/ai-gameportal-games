// bathroom: what moves there, when and where, and how it looks
import { eyes, line, place, poly, rect, shade } from '../props.js';
import { pendulum } from '../motion.js';
import { BRASS, DEEP, RAZOR, SHORE, TUB, blob, clamp, ease, flood, mix, surface } from '../rooms/bathroom-plan.js';

const FOAM = '#ffffff';
// ---- the flood
const MIDDLE = 10;
export const waterAt = (t) => {
  const { level } = flood(t), h = Math.max(.02, DEEP * level);
  return { x: MIDDLE, up: 0, level, safe: level < .2, parts: [{ x: MIDDLE, up: 0, w: 12.4, h }] };
};
const FACES = [5.1, 7.95, 13, 16];
export function water(g, h, t) {
  const f = flood(t);
  g.translate(-MIDDLE, 0);
  // foam over the rim of the tub beside the board, higher the fuller it is
  const [left, right] = [TUB.x, TUB.x + TUB.w], heap = f.full * .3 + f.pour * .16;
  for (let i = 0; i < 7; i++) { const k = (i + .5) / 7, r = (.2 + .13 * Math.sin(i * 2.4) ** 2) * (.45 + heap * 1.4); blob(g, i % 2 ? '#d5ecf8' : FOAM, mix(left + 1.75, right - .2, k), -TUB.h - heap * .35 * Math.sin(k * Math.PI) + Math.sin(t * 5 + i) * .03, r, 8, i); }
  // it runs over at both ends
  if (f.pour > 0) for (const [x, d] of [[left, -1], [right, 1]]) {
    const low = -surface(x + d * .4, t, f.level), w = (n) => Math.sin(t * 17 + n * 2) * .05, k = f.pour;
    poly(g, '#3fa3e8', x - d * .25, -TUB.h - .1, x + d * .18, -TUB.h - .12, x + d * (.36 * k + w(1)), -TUB.h * .6, x + d * (.42 * k + w(2)), low, x - d * .04, low, x + d * .02, -TUB.h * .6);
    poly(g, '#a9e2ff', x - d * .1, -TUB.h - .1, x + d * .1, -TUB.h - .1, x + d * (.22 * k + w(3)), -TUB.h * .55, x + d * (.2 * k + w(4)), low, x + d * .08, low, x + d * .08, -TUB.h * .55);
    for (let i = 0; i < 4; i++) { const a = (t * 2.2 + i / 4) % 1; blob(g, FOAM, x + d * (.2 + a * .5), low - Math.sin(a * Math.PI) * .35, .12 * (1.2 - a), 7, i); }
  }
  // a film spreads over the floor first
  if (f.warn > .15) { const k = f.warn; poly(g, '#5bbcf0', mix(left, SHORE[0], k), 0, mix(left, SHORE[0], k * .9), -.09, mix(right, SHORE[1], k * .9), -.09, mix(right, SHORE[1], k), 0); for (const x of [mix(left, SHORE[0], k), mix(right, SHORE[1], k)]) for (const d of [-.16, .02, .18]) blob(g, FOAM, x + d, -.07, .1 + Math.sin(t * 13 + d * 20) * .02, 7, d); }
  if (f.level < .02) return;
  const at = (x, down = 0) => Math.min(0, down - surface(x, t, f.level)), top = [], deep = [], n = 46;
  for (let i = 0; i <= n; i++) { const x = mix(...SHORE, i / n); top.push(x, at(x)); deep.push(x, at(x, .3 + .07 * Math.sin(x * 1.7 + t * 2))); }
  poly(g, '#54b8f4b8', ...top, SHORE[1], 0, SHORE[0], 0); poly(g, '#1f78cf9c', ...deep, SHORE[1], 0, SHORE[0], 0);
  for (let i = 0; i < n; i++) { const x = mix(...SHORE, i / n), x2 = mix(...SHORE, (i + 1) / n); poly(g, '#d8f4ff', x, at(x), x2 + .01, at(x2), x2 + .01, at(x2, .07), x, at(x, .07)); }
  // foam along both shores and drifting on top
  for (const [x, d] of [[SHORE[0], 1], [SHORE[1], -1]]) for (let i = 0; i < 5; i++) blob(g, i % 2 ? '#d5ecf8' : FOAM, x + d * i * .19, at(x + d * i * .19) - .06, (.13 + .05 * Math.sin(i * 3 + t * 4)) * f.level, 8, i);
  for (let i = 0; i < 6; i++) { const x = 4.4 + i * 2.2 + Math.sin(t * .7 + i * 2) * .5; for (const [a, r] of [[-.15, .11], [0, .16], [.17, .1]]) blob(g, FOAM, x + a, at(x + a) - .02, r * f.level, 8, i); }
  // what looks out of the water, sinking as it drains away
  for (const [i, x] of FACES.entries()) {
    const y = at(x) + .1, open = clamp(f.level * 1.4 - .4);
    if (open <= 0) continue;
    poly(g, '#8bd6ff', x - .62, y + .2, x - .4, y - .2, x - .1, y - .42 + Math.sin(t * 6 + i) * .04, x + .3, y - .28, x + .62, y + .2); poly(g, '#2f8fe0', x - .62, y + .2, x + .1, y + .02, x + .62, y + .2, x + .4, y + .5, x - .4, y + .5); line(g, FOAM, .06, x - .42, y - .19, x - .1, y - .42, x + .3, y - .28);
    place(g, x, y + .08, 2.3, () => eyes(g, [0, 0], open));
    poly(g, '#123a6b', x - .2, y + .45, x, y + .34, x + .2, y + .45, x + .12, y + .54, x - .12, y + .54);
  }
}

// ---- the goldfish: peeps out of the foam, leaps in an arc and dives back in, there and back
const PEEP = .7;
const LEAP = 1.25;
const UNDER = .8;
const ENDS = [10.75, 11.95];
export const fishAt = (high) => (t) => {
  const turn = PEEP + LEAP + UNDER, n = Math.floor(t / turn), s = t - n * turn, [a, b] = n % 2 ? [...ENDS].reverse() : ENDS, d = Math.sign(b - a), up = TUB.h - .1, q = { r: .46, d, vx: 0, vy: 0, turn: 0 };
  if (s < PEEP) return { ...q, x: a, up: up - .5 + .95 * ease(s / .35), phase: 'peep', near: s / PEEP, safe: true };
  if (s > PEEP + LEAP) return { ...q, x: b, up: up - .5, phase: 'under', since: s - PEEP - LEAP, safe: true };
  const f = (s - PEEP) / LEAP, vx = (b - a) / LEAP, vy = -high * 4 * (1 - 2 * f) / LEAP;
  return { ...q, x: mix(a, b, f), up: up + high * 4 * f * (1 - f), vx, vy, turn: mix(-1.35, 1.35, ease(f)), phase: 'leap', f };
};
export function fish(g, h, t) {
  const drop = (since) => { for (let i = 0; i < 9; i++) { const a = (i - 4) * .27, y = since * 5 - since * since * 9; if (since < .6) blob(g, i % 2 ? '#8fdcff' : FOAM, a * (1 + since * 3), -.5 - y * (1 - Math.abs(a) * .4), .1 * (1 - since * 1.4), 6, i); } };
  if (h.phase === 'under') { drop(h.since); return; }
  if (h.phase === 'leap') for (let i = 1; i < 5; i++) blob(g, '#a9e2ffb0', -h.vx * .04 * i + Math.sin(i * 5) * .15, -h.vy * .035 * i + .2, .12 - i * .018, 6, i);
  g.save();
  if (h.phase === 'peep') { g.beginPath(); g.rect(-1, -2, 2, 2 + h.up - TUB.h + .12); g.clip(); g.translate(Math.sin(t * 60) * .03 * h.near, 0); }
  g.scale(h.d * 1.15, 1.15); g.rotate(h.phase === 'peep' ? -.35 : h.turn);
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
// It drinks from the flood and is fat for a while after.
export const HOPS = [[17.5, 2.6], [14.6, 5], [17.6, 7.6], [14.6, 5]];
const FLY = .8;
export const spongeAt = (rest) => (t) => {
  const one = rest + FLY, n = Math.floor(t / one), s = t - n * one, [ax, ah] = HOPS[n % 4], [bx, bh] = HOPS[(n + 1) % 4], r = .42, q = { r, vx: 0, vy: 0, turn: 0, d: Math.sign(bx - ax), near: 0 };
  if (s < rest) { const land = Math.max(0, 1 - s / .25), near = clamp((s - rest + .55) / .55); return { ...q, near, squash: 1 - .3 * land - .32 * near, x: ax, up: ah + r }; }
  const f = (s - rest) / FLY, arc = 1.35;
  return { ...q, squash: 1.18, x: mix(ax, bx, f), up: mix(ah, bh, f) + r + 4 * arc * f * (1 - f), vx: (bx - ax) / FLY, vy: -(bh - ah + 4 * arc * (1 - 2 * f)) / FLY, turn: f * Math.PI * 2 * q.d };
};
export function sponge(g, h, t) {
  const fly = h.vx !== 0;
  if (fly) for (let i = 1; i < 6; i++) blob(g, i % 2 ? '#8fdcff' : FOAM, -h.vx * .035 * i + Math.sin(i * 4) * .12, -h.vy * .035 * i + .1, .13 - i * .017, 7, i);
  g.translate(Math.sin(t * 61) * .03 * h.near, h.r); g.scale(1 / Math.sqrt(h.squash), h.squash); g.translate(0, -h.r); g.rotate(h.turn);
  poly(g, '#d98a12', -.5, .4, -.54, .1, -.48, -.2, -.52, -.36, -.2, -.42, .1, -.39, .46, -.43, .53, -.14, .48, .12, .53, .4, .14, .43, -.2, .4); poly(g, '#ffd23f', -.5, .3, -.54, .1, -.48, -.2, -.52, -.36, -.2, -.42, .1, -.39, .46, -.43, .4, -.14, .38, .28, 0, .31); poly(g, '#ffec94', -.52, -.36, -.2, -.42, .1, -.39, .46, -.43, .42, -.3, -.48, -.25);
  for (const [x, y, r] of [[-.36, -.1, .07], [-.38, .16, .05], [.3, .2, .08], [.33, -.14, .045], [-.12, .22, .05], [.12, -.31, .045]]) blob(g, '#c47a0c', x, y, r, 7);
  place(g, 0, -.04, 1.75, () => eyes(g, [0, 0], fly ? 1 : .7 + .3 * h.near)); poly(g, '#6b3206', -.15, .24, 0, .17, .16, .24, .1, .3, -.1, .3);
}

// ---- the razor: hangs open on its strop and swings in front of the mirror
export const razorAt = (reach) => (t) => {
  const { x, up, long } = RAZOR, q = pendulum(t, { ...RAZOR, reach }), v = Math.cos(t / RAZOR.period * Math.PI * 2) * reach * Math.PI * 2 / RAZOR.period, part = (d) => ({ x: x + Math.sin(q.a) * (long + d), up: up - Math.cos(q.a) * (long + d), r: .3 });
  return { ...q, vx: v * long * Math.cos(q.a), vy: -v * long * Math.sin(q.a), v, parts: [part(-.45), part(0), part(.32)] };
};
export function razor(g, h, t) {
  const { long } = RAZOR;
  g.rotate(-h.a);
  if (Math.abs(h.v) > .5) for (const [r, a] of [[.55, .4], [.25, .28], [-.1, .18]]) { const d = Math.sign(h.v); g.strokeStyle = `rgba(230,244,255,${a})`; g.lineWidth = .06; g.beginPath(); const from = Math.PI / 2 + (d > 0 ? .06 : -.06), to = from + d * .22 * Math.min(1, Math.abs(h.v)); g.arc(0, -long, long + r, Math.min(from, to), Math.max(from, to)); g.stroke(); }
  // the strop and its brass ends
  poly(g, '#6e3b22', -.11, -long, .11, -long, .13, -1.55, -.13, -1.55); poly(g, '#a5623a', -.11, -long, -.02, -long, -.02, -1.55, -.13, -1.55); for (let y = -long + .4; y < -1.7; y += .5) rect(g, '#d9a066', -.07, y, .03, .22);
  rect(g, shade(BRASS, .2), -.17, -1.62, .34, .14);
  // handle, bolt, blade
  poly(g, '#8e1f2c', -.1, -1.5, .1, -1.5, .17, -1, .14, -.62, -.14, -.62, -.17, -1); poly(g, '#e0485a', -.1, -1.5, .01, -1.5, 0, -.62, -.14, -.62, -.17, -1);
  poly(g, '#8ea6b8', -.26, -.66, .24, -.66, .28, .52, .14, .62, -.32, .56); poly(g, '#dcebf5', -.26, -.66, .06, -.66, .06, .6, -.32, .56); poly(g, '#ffffff', -.26, -.66, -.17, -.66, -.21, .57, -.32, .56); blob(g, '#ffce4a', .02, -.68, .1, 8);
  place(g, .0, -.1, 1.75, () => eyes(g, [0, 0], 1), h.a);
}
