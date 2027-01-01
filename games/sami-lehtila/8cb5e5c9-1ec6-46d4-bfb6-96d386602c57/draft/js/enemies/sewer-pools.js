// sewer-pools: the crocodiles and the rats in the sludge and the spider over it, when and where, and how they look.
// A crocodile looks as in the west end of the sewer, and the spider is that of the junction
import { hanger, yoyoAt } from './sewer-junction.js';
import { croc, leaping, swimming } from './sewer-west.js';
import { eyes, line, place, poly, ring } from '../props.js';
import { DEEP } from '../furniture/sewer.js';

export { croc, hanger, yoyoAt };
const LONG = 2.3, BOIL = .95, LEAP = 1.15, REST = .5, ringAt = (x, y, n, r) => ring(n, r, 0).map((v, i) => v + (i % 2 ? y : x));

/** The boiling, the leap and the sinking at x, `s` seconds after the boiling began. high: how high its nose gets. */
function burst(x, d, high, s) {
  const still = { x, up: 0, d, safe: true, parts: [{ x, up: 0, w: LONG, h: .3 }] };
  if (s < BOIL) return { ...still, phase: 'boil', k: s / BOIL };
  const f = (s - BOIL) / LEAP; if (f >= 1) return { ...still, phase: 'gone', k: Math.min(1, (s - BOIL - LEAP) / REST) };
  const tip = Math.max(.1, Math.sin(f * Math.PI) * high);
  return { x, up: 0, phase: 'leap', d, f, tip, vy: f < .5 ? -10 : 10, parts: leaping(x, tip, f) };
}
const BURST = BOIL + LEAP + REST;

// ---- the swimmer: to and fro, and a leap at either end
const SWIM = { from: 2.6, to: 6.2 };
/** speed: tiles a second; high: how high it leaps. */
export const swimmerAt = (speed, high) => (t) => {
  const { from, to } = SWIM, swim = (to - from) / speed, half = swim + BURST, n = Math.floor(t / half), s = t - n * half, d = n % 2 ? -1 : 1;
  if (s >= swim) return burst(d > 0 ? to : from, d, high, s - swim);
  const x = (d > 0 ? from : to) + d * speed * s; return { x, up: 0, phase: 'swim', d, vx: d * speed, parts: swimming(x, d) };
};

// ---- the lurker: never seen swimming. The sludge boils and it leaps, always in the same place
const LURK = 14.4;
/** wait: seconds under the sludge between two leaps; high: how high it leaps. */
export const lurkerAt = (wait, high) => (t) => {
  const s = t % (BURST + wait); if (s < BURST) return burst(LURK, 1, high, s);
  return { x: LURK, up: 0, d: 1, safe: true, phase: 'away', parts: [{ x: LURK, up: 0, w: LONG, h: .3 }] };
};
export const lurker = (g, h, t) => { if (h.phase !== 'away') croc(g, h, t); };

/** How a rat leans, and what hurts in one with its feet at x, up: rump, chest, snout and ears. */
const leanOf = (air) => (air ? -.12 : -.28);
const furry = (x, up, d, air) => { const a = leanOf(air); return [[-.2, 0, .34], [.18, .04, .35], [.64, -.03, .18], [.22, .41, .17]].map(([u, v, r]) => ({ x: x + d * (u * Math.cos(a) + v * Math.sin(a)), up: up + .36 + v * Math.cos(a) - u * Math.sin(a), r })); };

// ---- the rat on the back of a crocodile, which hops for joy
const RIDE = { from: 19.1, to: 21.7, turn: .5, seat: .6, behind: .45, hop: 1.5, air: .6 };
/** speed: of the crocodile, tiles a second; high: how high the rat hops. */
export const riderAt = (speed, high) => (t) => {
  const { from, to, turn, seat, behind, hop, air } = RIDE, swim = (to - from) / speed, half = swim + turn, n = Math.floor(t / half), s = t - n * half, way = n % 2 ? -1 : 1;
  const x = way > 0 ? Math.min(to, from + speed * s) : Math.max(from, to - speed * s), k = s < swim ? 1 : 1 - (s - swim) / turn * 2, d = way * (Math.abs(k) < .15 ? (k < 0 ? -.15 : .15) : k);
  const f = Math.min(1, t % hop / air), lift = 4 * high * f * (1 - f);
  return { x, up: 0, phase: 'swim', d, lift, seat: seat + lift, ratX: -d * behind, vx: s < swim ? way * speed : 0, parts: [...swimming(x, d), ...furry(x - d * behind, seat + lift, d, lift > .02)] };
};
export function rider(g, h, t) {
  croc(g, h, t);
  g.save(); g.translate(h.ratX, -h.seat); rat(g, h.d, t, h.lift > .02 ? 1 : 0); g.restore();
}

// ---- the rat that bounds through the sludge, and sits up to sniff at either end
const RUN = { from: 8.4, to: 12.6, bounds: 4, sniff: .8 };
/** speed: tiles a second; high: how high it bounds. */
export const ratAt = (speed, high) => (t) => {
  const { from, to, bounds, sniff } = RUN, run = (to - from) / speed, half = run + sniff, n = Math.floor(t / half), s = t - n * half, d = n % 2 ? -1 : 1, start = d > 0 ? from : to;
  if (s >= run) { const x = d > 0 ? to : from, face = s - run > sniff * .6 ? -d : d; return { x, up: .12, parts: furry(x, .12, face, 0), d: face, air: 0, sniffs: true }; }
  const f = s / run * bounds % 1; const x = start + d * speed * s, up = .12 + 4 * high * f * (1 - f); return { x, up, parts: furry(x, up, d, 1), d, air: 1, f, vx: d * speed };
};
export function runner(g, h, t) {
  if (h.air) for (let i = 0; i < 5; i++) { const y = DEEP + Math.sin(h.f * Math.PI) * (.12 + i % 3 * .1); poly(g, '#a9c23a', ...ringAt(-h.d * (.35 + i * .13), h.up - y, 6, .08 - i * .008)); }
  g.save(); g.translate(0, h.sniffs ? Math.sin(t * 22) * .02 : 0); rat(g, h.d, t, h.air); g.restore();
}

/** A sewer rat, its feet at 0,0, looking to the side d. air: 1 stretched in a jump, 0 sitting. */
function rat(g, d, t, air) {
  const w = (k, n = 9) => Math.sin(t * n + k);
  g.save(); g.scale(d, 1); g.save(); g.translate(0, -.36); g.rotate(leanOf(air));
  for (const [c, wide] of [['#7c2f4a', .12], ['#ff8fa6', .07]]) line(g, c, wide, -.42, .12, -.66, .1 + w(0) * .04, -.84, -.1 + w(1) * .07, -.8, -.34 + w(2) * .08, -.94, -.5 + w(3) * .09);
  for (const x of [-.26, .24]) { const out = air ? (x < 0 ? -.16 : .16) : .04; line(g, '#7c2f4a', .12, x, .18, x + out, .36); line(g, '#ff8fa6', .07, x, .18, x + out, .36); }
  poly(g, '#4b2430', -.54, .26, -.56, -.06, -.34, -.34, -.02, -.4, .3, -.36, .52, -.24, .82, .04, .72, .16, .4, .24, .1, .3);
  poly(g, '#a5604a', -.48, .2, -.5, -.05, -.31, -.29, -.02, -.35, .29, -.31, .49, -.2, .75, .04, .66, .1, .3, .14); poly(g, '#dd9a6a', -.44, -.08, -.29, -.27, -.02, -.34, .28, -.3, .1, -.17, -.22, -.12);
  poly(g, '#f0d2a8', -.2, .24, .1, .1, .66, .1, .42, .2, .1, .27);
  for (const [x, a] of [[-.24, -.38], [-.08, -.42]]) poly(g, '#4b2430', x - .07, a + .1, x - .06, a - .07, x + .07, a + .06); // tufts
  for (const [x, y] of [[.12, -.4], [.32, -.42]]) { poly(g, '#4b2430', ...ringAt(x, y, 8, .17)); poly(g, '#ff8fa6', ...ringAt(x + .01, y + .01, 8, .11)); }
  poly(g, '#ff6f8c', ...ringAt(.79, .03, 6, .07)); frontTeeth(g, .6, .13);
  for (const k of [-.06, .06]) line(g, '#fff2dc', .025, .64, .04, .9, k * 2.2 + w(k, 14) * .03 + .06);
  g.restore(); g.scale(Math.sign(d), 1); place(g, d * .36, -.46 - (air ? .04 : .1), 1.35, () => eyes(g, [0, 0], 1)); g.restore();
}
/** Its two front teeth. */
function frontTeeth(g, x, y) { for (const k of [0, .08]) poly(g, '#ffffff', x + k, y, x + k + .07, y, x + k + .06, y + .15, x + k + .01, y + .15); }
