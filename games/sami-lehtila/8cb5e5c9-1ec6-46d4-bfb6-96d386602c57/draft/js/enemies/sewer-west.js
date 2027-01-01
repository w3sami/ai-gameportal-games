// sewer-west: what lives there, when and where, and how it looks
import { eyes, line, place, poly, rect, ring, rnd, ballRow } from '../props.js';
import { DEEP } from '../furniture/sewer.js';
import { PIPE } from '../rooms/sewer-west-plan.js';

const TAU = Math.PI * 2, ringAt = (x, y, n, r, from) => ring(n, r, from).map((v, i) => v + (i % 2 ? y : x));

// ---- the crocodile. It swims to and fro with its back out of the sludge. At either end it
// sinks, the sludge boils over it, and it shoots straight up with its jaws open.
const CROC = { from: 15.9, to: 20.3, boil: .95, leap: 1.15, rest: .5, long: 2.3, under: 2.1 }, gapeAt = (f) => .2 + .7 * Math.sin(Math.min(1, f * 1.3) * Math.PI);
/** What hurts in a crocodile that swims at x to the side d: body, head and the bump of the eyes. */
export const swimming = (x, d) => [[-.42, .08, 1.5, .58], [.64, .13, 1.24, .64], [.22, .55, .56, .38]].map(([u, up, w, h]) => ({ x: x + d * u, up, w: w * Math.abs(d), h }));
/** What hurts in one that stands upright, its nose at `tip`, f of its leap gone: chest, belly and the two jaws. */
export const leaping = (x, tip, f) => {
  const hinge = tip - 1.12, a = gapeAt(f) / 2, box = (w, from, to) => ({ x, up: Math.max(0, from), w, h: to - Math.max(0, from) });
  const jaws = [-1, 1].flatMap((k) => { const at = (l) => [x + k * (Math.sin(a) * l + Math.cos(a) * .1), hinge + Math.cos(a) * l - Math.sin(a) * .1]; return ballRow(at(.1), at(1.02), .2); });
  return [box(.92, hinge - 1.1, hinge + .1), box(.6, hinge - 2, hinge - 1.1), ...jaws].filter((b) => (b.r ? b.up > -.1 : b.h > .1));
};
/** speed: tiles a second; high: how high its nose gets at the right end, in the open. */
export const crocAt = (speed, high) => (t) => {
  const { from, to, boil, leap, rest, long, under } = CROC, swim = (to - from) / speed, half = swim + boil + leap + rest, n = Math.floor(t / half), s = t - n * half, d = n % 2 ? -1 : 1;
  const start = d > 0 ? from : to, end = d > 0 ? to : from;
  if (s < swim) { const x = start + d * speed * s; return { x, up: 0, phase: 'swim', d, vx: d * speed, parts: swimming(x, d) }; }
  const a = s - swim, still = { x: end, up: 0, d, safe: true, parts: [{ x: end, up: 0, w: long, h: .3 }] };
  if (a < boil) return { ...still, phase: 'boil', k: a / boil };
  const f = (a - boil) / leap; if (f >= 1) return { ...still, phase: 'gone', k: (a - boil - leap) / rest };
  const tip = Math.max(.1, Math.sin(f * Math.PI) * (d > 0 ? high : Math.min(high, under)));
  return { x: end, up: 0, phase: 'leap', d, f, tip, vy: f < .5 ? -10 : 10, parts: leaping(end, tip, f) };
};
const SKIN = '#3f9a4a', LIT = '#7fd06a', DEEPER = '#1f5a36', BELLY = '#e6dc8c';
function teeth(g, x, y, long, n, d) { for (let i = 0; i < n; i++) poly(g, '#ffffff', x + i * long / n, y, x + (i + .8) * long / n, y, x + (i + .4) * long / n, y + d * .15); }
/** One jaw to the right from 0,0. */
function jaw(g, upper) {
  const k = upper ? -1 : 1; teeth(g, .15, 0, .95, 5, -k); poly(g, upper ? DEEPER : '#9c8f4c', -.1, 0, 1.15, 0, 1.2, k * .16, .9, k * .27, 0, k * .4); poly(g, upper ? SKIN : BELLY, -.1, 0, 1.1, 0, 1.12, k * .13, .85, k * .2, 0, k * .3);
  if (upper) poly(g, LIT, .05, -.3, .85, -.2, 1.02, -.27, .96, -.34, .8, -.29, .1, -.4);
}
export function croc(g, h, t) {
  g.save(); g.beginPath(); g.rect(-4, -14, 8, 14); g.clip(); // nothing of it shows under the floor
  if (h.phase === 'boil' || h.phase === 'gone') {
    const k = h.phase === 'boil' ? h.k : (1 - h.k) * .5;
    for (let i = 0; i < 9; i++) { const f = (t * 2.4 + i / 9) % 1, x = (rnd(i * 3) - .5) * 1.7, r = (.08 + rnd(i) * .13) * (.4 + k) * (1 - f * .3); poly(g, '#a9c23a', ...ringAt(x, -DEEP - f * (.25 + k * .6), 8, r, i)); poly(g, '#e6f08c', ...ringAt(x - r * .3, -DEEP - f * (.25 + k * .6) - r * .3, 5, r * .4, i)); }
    if (h.phase === 'boil') { const up = -DEEP - .14 - Math.sin(t * 40) * .02; poly(g, DEEPER, -.42, 0, -.36, up - .12, .36, up - .12, .42, 0); poly(g, SKIN, -.34, 0, -.3, up - .06, .2, up - .06, .26, 0); place(g, 0, up, 1.5, () => eyes(g, [0, 0], .5 + h.k * .5)); }
    g.restore(); return;
  }
  if (h.phase === 'swim') {
    g.scale(h.d, 1); g.translate(0, Math.sin(t * 3) * .03);
    const s = (k) => Math.sin(t * 7 + k) * .05;
    poly(g, DEEPER, -1.2, -.42 + s(0), -.8, -.52, .3, -.66, .45, -.1, -.7, -.1); poly(g, SKIN, -1.2, -.42 + s(0), -.8, -.5, .3, -.62, .35, -.36, -.7, -.3);
    for (let i = 0; i < 6; i++) { const x = -.95 + i * .2, y = -.48 - i * .025; poly(g, LIT, x - .1, y, x, y - .19, x + .1, y - .02); }
    g.save(); g.translate(.12, -.44); g.scale(.92, .8); g.save(); g.rotate(.05); jaw(g, false); g.restore(); g.rotate(-.1 - Math.abs(s(2)) * 2); jaw(g, true); g.restore();
    poly(g, DEEPER, -.05, -.6, .02, -.88, .42, -.88, .5, -.62); g.scale(h.d, 1); place(g, h.d * .22, -.78, 1.25, () => eyes(g, [0, 0], .85));
    g.restore(); return;
  }
  // upright, its nose at `tip`; the drops that it threw up fall round it
  const wag = Math.sin(t * 16) * .08, gape = gapeAt(h.f);
  for (let i = 0; i < 8; i++) { const v = (rnd(i) - .5) * 3, f = h.f * 1.15, y = DEEP + f * (3 + rnd(i * 5) * 2) - f * f * 5; if (y > 0) poly(g, '#a9c23a', ...ringAt(v * f, -y, 6, .1, i)); }
  g.translate(0, -h.tip + 1.12); g.scale(h.d, 1);
  poly(g, DEEPER, -.42, -.1, .42, -.1, .46, .7, .3, 1.5, .1 + wag * 2, 3.2, -.1 + wag * 2, 3.2, -.36, 1.5, -.48, .7); poly(g, SKIN, -.42, -.1, .1, -.1, .12, .8, .02, 1.5, wag * 2, 3.1, -.3, 1.5, -.44, .7); poly(g, BELLY, .1, 0, .38, 0, .4, .7, .24, 1.4, .08 + wag, 2.3, .06, 1.4);
  for (let i = 0; i < 6; i++) poly(g, LIT, -.42 + i * .03, .1 + i * .25, -.62 + i * .03, .24 + i * .25, -.42 + i * .03, .34 + i * .25);
  for (const d of [-1, 1]) line(g, DEEPER, .15, d * .36, .65, d * .72, .45 + wag * d * 2, d * .82, .25 + wag * d * 2);
  g.save(); g.rotate(-Math.PI / 2 + gape * .5); jaw(g, false); g.restore(); g.save(); g.rotate(-Math.PI / 2 - gape * .5); jaw(g, true); g.restore();
  poly(g, '#c22f3f', -.14, .02, .14, .02, .06, -.4, -.06, -.4); g.scale(h.d, 1); place(g, -h.d * .12, .14, 1.5, () => eyes(g, [0, 0], 1));
  g.restore();
}

// ---- the slime that hops to and fro along the pipe
const SLIME = { w: 1.06, h: .8, hops: 4, wait: .32, edge: .65 };
/** air: seconds in one hop; high: how high it goes. */
export const slimeAt = (air, high) => (t) => {
  const { w, h, hops, wait, edge } = SLIME, one = air + wait, k = t / one, n = Math.floor(k), s = (k - n) * one, m = n % (hops * 2), d = m < hops ? 1 : -1, step = (PIPE[2] - edge * 2) / hops, i = m < hops ? m : hops * 2 - m, x0 = PIPE[0] + edge + i * step;
  const f = Math.max(0, (s - wait) / air), squash = s < wait ? Math.sin(s / wait * Math.PI) * .3 : -Math.sin(f * Math.PI) * .14;
  const x = x0 + d * step * f, up = PIPE[1] + 4 * high * f * (1 - f), wide = 1 + squash * .7, tall = 1 - squash;
  return { x, up, parts: [{ x, up, w: w * wide, h: h * .6 * tall }, { x, up, w: w * .7 * wide, h: h * tall }], squash, d, vx: f ? d * step / air : 0, vy: f ? (f - .5) * 8 * high / air : 0 };
};
export function slime(g, h, t) {
  g.save(); g.scale(1 + h.squash * .7, 1 - h.squash);
  const w = (k) => Math.sin(t * 6 + k) * .03;
  poly(g, '#3f6e12', -.54, 0, -.52 + w(1), -.34, -.34, -.66 + w(2), 0, -.8, .34, -.66 + w(3), .52 + w(4), -.34, .54, 0); poly(g, '#a6e02c', -.47, -.03, -.46 + w(1), -.33, -.3, -.6 + w(2), 0, -.73, .26, -.6, .34, -.3, .3, -.03); poly(g, '#e2ff86', -.38, -.38, -.26, -.57, -.04, -.66, -.16, -.46);
  for (const [x, y, r] of [[.34, -.2, .07], [-.32, -.14, .06], [.1, -.1, .05]]) poly(g, '#6fa81a', ...ringAt(x, y, 7, r, x));
  poly(g, '#26420c', -.2, -.24, .2, -.24, .12, -.09, -.12, -.09); place(g, 0, -.42, 1.55, () => eyes(g, [0, 0], 1)); g.restore();
}

// ---- the fat fly over the lump of fat: a lying figure of eight
const FLY = { x: 25.3, up: 3.5, wide: 1.6, tall: .6 };
export const flyAt = (period) => (t) => { const a = t / period * TAU, { wide, tall } = FLY, k = TAU / period, x = FLY.x + Math.sin(a) * wide, up = FLY.up + Math.sin(a * 2) * tall, vx = Math.cos(a) * wide * k, d = vx < 0 ? -1 : 1;
  // its tail end, its head and its wings
  return { x, up, parts: [{ x: x - d * .27, up: up + .04, r: .34 }, { x: x + d * .25, up: up + .02, r: .35 }, { x: x - d * .36, up: up + .62, r: .28 }], vx, vy: -Math.cos(a * 2) * 2 * tall * k }; };
export function fly(g, h, t) {
  const d = h.vx < 0 ? -1 : 1; g.save(); g.scale(d, 1); g.rotate(.12);
  const beat = Math.sin(t * 70) * .3; for (const k of [0, 1]) { g.save(); g.translate(-.05 - k * .12, -.28); g.rotate(-.5 - k * .35 + beat * (k ? -1 : 1)); const all = g.globalAlpha; g.globalAlpha = all * .8; poly(g, '#dff3ff', 0, 0, -.2, -.5, -.02, -.8, .2, -.5); g.globalAlpha = all; line(g, '#7fa6c4', .03, 0, 0, 0, -.7); g.restore(); }
  for (const x of [-.18, .02, .2]) line(g, '#171226', .06, x, .22, x - .08, .4, x + .04, .54);
  poly(g, '#1b2350', -.62, .08, -.46, -.24, -.08, -.34, .14, -.1, .06, .28, -.36, .32); poly(g, '#3f62d8', -.55, .04, -.42, -.2, -.08, -.29, .06, -.08, -.14, .06); poly(g, '#7fe0d0', -.42, -.13, -.32, -.22, -.1, -.26, -.16, -.12);
  poly(g, '#1b2350', ...ringAt(.24, -.02, 9, .32, 0)); poly(g, '#4a3a8c', ...ringAt(.22, -.04, 9, .26, 0)); line(g, '#171226', .08, .4, .18, .5, .4);
  g.scale(d, 1); place(g, d * .26, -.06, 1.6, () => eyes(g, [0, 0], 1)); g.restore();
}
