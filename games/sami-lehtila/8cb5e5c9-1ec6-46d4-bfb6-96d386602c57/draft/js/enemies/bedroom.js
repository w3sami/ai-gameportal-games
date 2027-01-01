// bedroom: what moves there, when and where, and how it looks
import { along } from '../motion.js';
import { ballRow, eyes, line, place, poly, rect, shade } from '../props.js';
import { BED, GLASS, STAND, TAU, disc, feather, slab, smooth } from '../rooms/bedroom-plan.js';

/** Adds the speed of a path to it, so that a hit throws the body the right way. */
const moving = (at) => (t) => { const a = at(t), b = at(t + .02); return { ...a, vx: (b.x - a.x) / .02, vy: (a.up - b.up) / .02 }; };
/** Balls [x, y, r] of a drawing, y down, as `parts` in the room's tiles, for a thing drawn at x, up by place(g, x, y, size, look, turn, flip). */
const placed = ({ x, up }, balls, turn = 0, flip = 1, size = 1) => balls.map(([u, v, r]) => { const a = u * flip * size, b = v * size; return { x: x + a * Math.cos(turn) - b * Math.sin(turn), up: up - a * Math.sin(turn) - b * Math.cos(turn), r: r * size }; });
const shut = (g, x, y, r = .09) => { for (const d of [-1, 1]) line(g, '#1a1018', .05, x + d * .14 - r, y - .02, x + d * .14, y + .04, x + d * .14 + r, y - .02); };

// ---- the canopy cloth hangs in two halves, rolled up under the roof of the bed. They
// take turns: one shivers for SHIVER seconds, slams on the mattress, lies there and rolls up
const SHIVER = .9, SLAM = .2, LIMP = .7, ROLL = .7, ROLLED = 5.35, CLOTH = 2.15;
export const clothAt = (side, gap) => (t) => {
  const s = (t + (side > 0 ? gap : 0)) % (gap * 2), hit = SHIVER + SLAM, up = hit + LIMP;
  const down = s < SHIVER ? 0 : s < hit ? ((s - SHIVER) / SLAM) ** 2 : s < up ? 1 : 1 - smooth((s - up) / ROLL);
  const bottom = ROLLED - down * (ROLLED - BED.up - .04), falls = s > SHIVER && s < hit;
  return {
    x: BED.x + BED.w / 2 + side * 1.13, up: bottom, w: CLOTH + .1, h: BED.roof - .35 - bottom, side, down, long: BED.roof - .35 - bottom,
    warn: s < SHIVER ? s / SHIVER : 0, limp: s >= hit && s < up + ROLL, since: s - hit, falls, safe: !(falls || (s >= hit && s < hit + .12)), vx: 0, vy: falls ? 16 : 0,
  };
};
export function cloth(g, s, t) {
  const c = '#d3203f', r = CLOTH / 2, n = 6, d = CLOTH / n, top = -s.long;
  if (s.warn) g.translate(Math.sin(t * 58) * .035 * s.warn, -Math.abs(Math.sin(t * 21)) * .06 * s.warn);
  // folds; a gold hem with tassels makes it heavy
  for (let i = 0; i < n; i++) {
    const x = -r + i * d, w = Math.sin(t * 3 + i * 1.7) * .03;
    poly(g, i % 2 ? shade(c, -.28) : c, x, top, x + d, top, x + d + w, -.2, x + w, -.2);
    if (!(i % 2)) poly(g, shade(c, .22), x, top, x + d * .35, top, x + d * .35 + w, -.2, x + w, -.2);
  }
  // what is not hanging is a roll, thick while the cloth is up
  const roll = .13 + .15 * (1 - s.down); slab(g, shade(c, -.12), -r - .05, -.2 - roll * 2, r * 2 + .1, roll * 2, .07);
  poly(g, shade(c, .25), -r - .05, -.2 - roll * 2, r + .05, -.2 - roll * 2, r - .05, -.2 - roll * 1.6, -r + .05, -.2 - roll * 1.6);
  slab(g, '#ffc83a', -r - .05, -.24, r * 2 + .1, .15, .04);
  for (let i = 0; i <= n; i++) { const x = -r + .06 + i * (r * 2 - .12) / n, w = Math.sin(t * 5 + i) * .02; poly(g, '#e09a1e', x - .03, -.1, x + .03, -.1, x + .07 + w, .1, x - .07 + w, .1); }
  const y = -.2 - roll - (s.down > .5 ? .5 : 0);
  if (s.limp || !s.warn && !s.falls) { place(g, 0, y, 1.7, () => shut(g, 0, 0)); }
  else place(g, 0, y, 1.6, () => eyes(g, [0, 0], s.falls ? 1 : Math.min(1, s.warn * 2.5)));
  if (s.since > 0 && s.since < .3) { const k = s.since / .3; for (const q of [-1, 1]) for (const i of [0, 1, 2]) disc(g, '#ffffffb0', q * (r * .5 + i * .22 + k * .5), -.02 - k * (.2 + i * .12), .15 * (1 - k) + .02, 7); }
}

// ---- something breathes under the bed. It opens its eyes when he comes along the floor and
// `wait` seconds later lifts a paw over the spot where he is. The paw hangs there trembling
// for `hold` seconds, its spot already chosen, and slaps down; whoever keeps moving is gone by
// then. Then it lies spent, and that is the time to get by. The mind: `seen` is when it
// noticed him, `hit` when the paw set off and `to` where it lands.
const RAISED = .45, LANDED = .6, SPENT = 1.9, AWAY = 2.4, LIFT = 1.95, // seconds into the blow, the hold left out
  HAND = .54, EDGE = 1.3;
export const lurking = (wait, hold) => (mind, him, t) => {
  if (mind?.hit !== undefined && t - mind.hit < AWAY + hold) return mind;
  const near = him.up > -.5 && him.up < BED.up - .1 && him.x > BED.x - EDGE && him.x < BED.x + BED.w + EDGE;
  if (!near) return undefined;
  if (mind?.seen === undefined) return { seen: t };
  if (t - mind.seen < wait || him.x < BED.x - .4 || him.x > BED.x + BED.w + .4) return mind;
  return { hit: t, to: Math.max(BED.x + .7, Math.min(BED.x + BED.w - .5, him.x)) };
};
export const pawAt = (hold) => (t, mind) => {
  const gone = mind?.hit === undefined ? 99 : t - mind.hit, s = gone < RAISED ? gone : Math.max(RAISED, gone - hold), shake = s <= RAISED ? smooth((gone - RAISED * .7) / .25) : 0, to = mind?.to ?? BED.x + BED.w / 2, side = to < BED.x + BED.w / 2 ? 1 : -1;
  const root = { x: to + side * 1.25, up: .5 }, out = along(s, [[0, 0], [RAISED, .8], [LANDED, 1], [SPENT, 1], [AWAY, 0], [99, 0]]);
  const hop = along(s, [[0, 0], [RAISED * .7, LIFT * .9], [RAISED, LIFT], [LANDED, 0], [99, 0]]), strike = s > RAISED && s < LANDED + .1;
  const hand = { x: root.x + (to - root.x) * out, up: .5 + hop }, bow = [(root.x + hand.x) / 2 + side * .1, Math.max(root.up, hand.up) + .22]; // bow: where the arm bends
  return { x: 0, up: 0, root, hand, bow, to, side, s, shake, out, strike, awake: mind ? (mind.seen === undefined ? 1 : Math.min(1, (t - mind.seen) * 5)) : 0, safe: !strike, vx: strike ? -side * 6 : 0, vy: strike ? 12 : 0,
    parts: [{ ...hand, r: HAND }, ...ballRow([root.x, root.up], bow, .26), ...ballRow(bow, [hand.x, hand.up], .26)] };
};
const FUR = '#7a45d6';
export function paw(g, s, t) {
  // its breath: dust drawn in and blown out again, slowly while it sleeps
  const m = BED.x + BED.w / 2, pace = s.awake ? 5 : 1.9, breath = Math.sin(t * pace);
  for (let i = 0; i < 6; i++) { const a = (t * pace / TAU + i * .16) % 1, d = i % 2 ? 1 : -1; if (Math.cos(t * pace) < 0) disc(g, '#ffffff38', m + d * (.6 + a * 2.1), -.12 - a * .25, .06 + a * .1, 6); }
  g.save(); g.beginPath(); g.rect(BED.x + .3, -1.02, BED.w - .6, 1.02); g.clip();
  const swell = breath * .05, body = (k, c) => poly(g, c, ...Array.from({ length: 15 }, (_, i) => { const a = Math.PI + i / 14 * Math.PI, r = (i % 2 ? 1 : .9) * k; return [m + Math.cos(a) * 1.75 * r, Math.sin(a) * (.86 + swell) * r]; }).flat());
  body(1, '#33206b'); body(.86, '#452b8c');
  if (s.awake) place(g, m, -.52, 2.3, () => eyes(g, [0, 0], s.awake)); else place(g, m, -.5, 2, () => shut(g, 0, 0));
  // teeth show when it is awake
  const gape = s.awake ? .1 : .03 + Math.max(0, breath) * .05; poly(g, '#12091f', m - .34, -.2, m + .34, -.2, m + .24, -.2 + gape, m - .24, -.2 + gape);
  if (s.awake) for (const x of [-.24, -.08, .08, .24]) poly(g, '#ffffff', m + x - .06, -.2, m + x + .06, -.2, m + x, -.1);
  g.restore();
  if (s.out <= 0) return;
  // the shadow shows where it comes down
  if (s.s < LANDED) disc(g, '#12091f70', s.to, -.02, .35 + .3 * s.out, 12, .16);
  g.translate(Math.sin(t * 61) * .05 * s.shake, Math.sin(t * 47) * .03 * s.shake);
  const { root, hand, side, bow: [mx, high] } = s, my = -high;
  g.lineJoin = 'round'; g.lineCap = 'round';
  line(g, shade(FUR, -.35), .54, root.x, -root.up, mx, my, hand.x, -hand.up); line(g, FUR, .36, root.x, -root.up - .05, mx, my - .05, hand.x, -hand.up - .05);
  g.lineJoin = 'miter'; g.lineCap = 'butt';
  const spent = s.s > LANDED && s.s < SPENT, tap = spent ? Math.max(0, Math.sin(t * 9)) * .06 : 0;
  place(g, hand.x, -hand.up, 1, () => {
    // seen from above the knuckles: a shaggy palm, four toes and their claws
    poly(g, shade(FUR, -.3), -.5, .1, -.56, -.2, -.38, -.28, -.34, -.5, -.1, -.44, .1, -.56, .2, -.4, .46, -.36, .44, -.14, .6, 0, .46, .24, -.4, .28); poly(g, FUR, -.46, .06, -.48, -.2, -.3, -.26, -.28, -.42, -.08, -.38, .08, -.48, .16, -.32, .34, -.28, .3, .1, -.3, .18);
    for (let i = 0; i < 4; i++) { const x = -.42 + i * .28, y = .22 - (i % 2 ? tap : 0); poly(g, '#fff4d8', x - .08, y + .1, x + .08, y + .1, x - .02, y + .28); disc(g, shade(FUR, -.08), x, y, .17, 8); disc(g, shade(FUR, .3), x - .04, y - .05, .08, 7); }
  }, s.s < LANDED ? side * hand.up * .25 - side * .12 : 0, side);
  if (s.s > LANDED && s.s < LANDED + .3) { const k = (s.s - LANDED) / .3; for (const d of [-1, 1]) for (const i of [0, 1, 2]) disc(g, '#ffffffb0', hand.x + d * (.6 + i * .2 + k * .4), -.08 - k * (.15 + i * .1), .14 * (1 - k) + .02, 7); }
}

// ---- the false teeth chatter in their glass until the water boils over, leap out
// biting and fall back in
const CHATTER = 1.7, LEAP = 1.15, IN = STAND.up + .5;
export const dentureAt = (high) => moving((t) => {
  const s = t % (CHATTER + LEAP), f = Math.max(0, (s - CHATTER) / LEAP);
  const at = { x: GLASS.x, up: IN + 4 * high * f * (1 - f) }, bite = Math.abs(Math.sin(t * 16)) * .2, turn = Math.sin(f * TAU) * .22;
  // the eyes, the upper and the lower teeth, and the mouth between them
  const balls = [-1, 1].flatMap((d) => [[d * .15, -.52 - bite, .18], [d * .21, -.17 - bite, .21], [d * .21, .2 + bite, .21]]);
  return { ...at, parts: placed(at, [[0, 0, .24 + bite * .5], ...balls], turn), bite, turn, s, f, above: 4 * high * f * (1 - f), warn: smooth((s - .8) / .9) * (f ? 0 : 1), safe: f < .07 || f > .93 };
});
function denture(g, gape) {
  const row = (tilt) => { poly(g, '#c92f55', -.4, .02, -.42, -.12, -.26, -.27, .26, -.27, .42, -.12, .4, .02); poly(g, '#ff7f9c', -.4, .02, -.42, -.12, -.26, -.27, .06, -.27, -.04, .02); for (let i = 0; i < 6; i++) { const big = i === 2 || i === 3 ? .04 : 0; poly(g, i % 2 ? '#ffffff' : '#e6edf4', -.37 + i * .124, -.05, -.25 + i * .124, -.05, -.26 + i * .124, .13 + big, -.36 + i * .124, .13 + big); } if (tilt) poly(g, '#ffd23a', -.12, -.05, -.005, -.05, -.015, .17, -.11, .17); };
  place(g, 0, -.12 - gape, 1, () => row(true)); place(g, 0, .14 + gape, 1, () => { g.scale(1, -1); row(false); });
}
export function teeth(g, s, t) {
  const inside = s.above < .55, y = s.above, bite = s.f ? s.bite : .01 + Math.abs(Math.sin(t * 26)) * .06 * (.25 + s.warn);
  place(g, s.f ? 0 : Math.sin(t * 50) * .025 * s.warn, 0, s.f ? 1 : .86, () => { denture(g, bite); if (s.f) place(g, 0, -.5 - bite, 1.7, () => eyes(g, [0, 0], 1)); }, s.f ? s.turn : 0);
  // the front of the glass and its water, in front of the teeth
  const foot = y + .5;
  if (inside) poly(g, '#7fd4ff55', -.42, foot - .72, .42, foot - .72, .34, foot - .04, -.34, foot - .04);
  line(g, '#ffffff90', .04, -.36, foot - .9, -.29, foot - .1);
  if (!s.f && s.warn > 0) for (let i = 0; i < 6; i++) { const a = (t * 2.2 + i * .17) % 1; disc(g, '#e6f8ff', -.3 + i * .12, foot - .1 - a * 1.05, .035 + .03 * s.warn, 6); }
  const splash = s.f ? Math.min(1, s.f * 3) : s.s < .4 ? s.s / .4 : 1;
  if (splash < 1) for (let i = 0; i < 7; i++) { const a = -Math.PI * (.15 + i * .116), x = Math.cos(a) * splash * 1.1, up = -Math.sin(a) * splash * 1.1 - splash * splash * .8; poly(g, '#7fd4ff', x, foot - 1 - up - .1, x + .06, foot - 1 - up + .03, x, foot - 1 - up + .08, x - .06, foot - 1 - up + .03); }
}

// ---- the pillows fly, flapping their corners and losing feathers. One crosses the
// room high up, the other swoops down over the armchair low enough to be ducked
const HIGH = { from: 6.9, to: 15.9, up: 6.95, sway: .75 }, SWOOP = { x: 14.3, reach: 2, low: 1.88, high: 3.9 };
const FLAP = 13, leaning = (s) => Math.max(-.35, Math.min(.35, s.vy * .04)) * s.dir;
/** Adds what of a pillow hurts: its plump middle and its corners, two a side, which flap. */
const plump = (at) => (t) => {
  const s = at(t), y = Math.sin(t * FLAP) * .2;
  return { ...s, parts: placed(s, [[0, 0, .49], ...[-1, 1].flatMap((d) => [[d * .33, 0, .43], [d * .66, -.24 + y * .8, .14], [d * .65, .27 - y * .5, .14]])], leaning(s)) };
};
export const highPillowAt = (period) => plump(moving((t) => { const a = t / period * TAU; return { x: (HIGH.from + HIGH.to) / 2 - Math.cos(a) * (HIGH.to - HIGH.from) / 2, up: HIGH.up + Math.sin(a * 3) * HIGH.sway, r: .52, dir: Math.sin(a) < 0 ? -1 : 1, path: 'high', period, clock: t }; }));
export const swoopAt = (period) => plump(moving((t) => { const a = t / period * TAU, k = Math.cos(a); return { x: SWOOP.x - k * SWOOP.reach, up: SWOOP.low + (SWOOP.high - SWOOP.low) * k * k, r: .52, dir: Math.sin(a) < 0 ? -1 : 1, path: 'swoop', period, clock: t }; }));
const PATHS = { high: highPillowAt, swoop: swoopAt };
export const pillow = (c) => (g, s, t) => {
  // the feathers hang where it has been and sink, rocking
  const path = PATHS[s.path](s.period), t0 = s.clock, now = path(t0), every = .24;
  for (let i = 0; i < 7; i++) {
    const age = t0 % every + i * every, was = path(Math.max(0, t0 - age)), n = Math.floor(t0 / every) - i, k = 1 - age / (every * 7);
    if (k > 0) place(g, was.x - now.x + Math.sin(age * 5 + n) * .16, now.up - was.up + age * .55, 1, () => feather(g, '#ffffff', .07 + .11 * k), Math.sin(age * 4 + n * 2) * .8);
  }
  const y = Math.sin(t0 * FLAP) * .2;
  g.rotate(leaning(s));
  // plump in the middle, its four corners are the wings
  poly(g, shade(c, -.3), -.8, -.36 + y, -.56, -.4, 0, -.5, .56, -.4, .8, -.36 + y, .72, -.08, .7, .16, .78, .4 - y * .6, .5, .42, 0, .5, -.5, .42, -.78, .4 - y * .6, -.7, .16, -.72, -.08);
  poly(g, c, -.8, -.36 + y, -.56, -.4, 0, -.5, .56, -.4, .8, -.36 + y, .6, -.1, .46, .24, 0, .34, -.5, .3, -.78, .4 - y * .6, -.7, .16, -.72, -.08);
  poly(g, shade(c, .6), -.8, -.36 + y, -.56, -.4, 0, -.5, .2, -.47, -.2, -.33, -.56, -.24);
  // a torn seam with the down coming out
  line(g, shade(c, -.5), .04, -.3, .33, -.1, .37, .12, .35, .3, .32); for (const [x, a] of [[-.16, .9], [.04, 1.5], [.22, 2.1]]) place(g, x, .43, 1, () => feather(g, '#ffffff', .11), a);
  place(g, s.dir * .08, -.06, 1.75, () => eyes(g, [0, 0], 1)); line(g, '#4a2540', .05, s.dir * .08 - .12, .22, s.dir * .08, .16, s.dir * .08 + .12, .22);
};
