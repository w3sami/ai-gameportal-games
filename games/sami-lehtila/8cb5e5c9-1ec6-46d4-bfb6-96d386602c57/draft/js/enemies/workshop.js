// workshop: what moves there, when and where, and how it looks
import { along } from '../motion.js';
import { ballRow, eyes, line, place, poly, rect, ring, rnd } from '../props.js';
import { BEAM, BENCH, DRILL, TABLE, moving, smooth } from '../rooms/workshop-plan.js';

const DUST = ['#ffe0a0', '#f2bd6c', '#d99a4a'];
/** Chips thrown from 0,0: n of them, each living `life` seconds. dir: -1 left, 1 right, 0 both ways. */
function chips(g, t, n, life, dir, far, high) {
  for (let i = 0; i < n; i++) {
    const q = t / life + i / n, f = q % 1, s = rnd(Math.floor(q) * 7 + i * 3.3), way = dir || (i % 2 ? 1 : -1), size = .05 + .05 * s;
    place(g, way * f * far * (.4 + s), -4 * high * (.5 + s * .6) * f * (1 - f), size * (1.15 - f * .6), () => poly(g, DUST[i % 3], -1, -.5, .6, -1, 1, .5, -.5, 1), f * 9 + i);
  }
}

// ---- the saw blade hides in its table with only the teeth showing, rises, runs
// along the slot to the other end and sinks again. The next run goes back.
const SAW = { r: .74, down: -.66, out: .34, rise: .32 };
/** wait: seconds in the table; run: seconds from end to end. */
export const sawAt = (wait, run) => moving((t) => {
  const { r, down, out, rise } = SAW, leg = wait + rise * 2 + run, n = Math.floor(t / leg), s = t - n * leg, back = n % 2;
  const f = smooth((s - wait - rise) / run), k = smooth((s - wait) / rise) * (1 - smooth((s - wait - rise - run) / rise)), wake = smooth((s - wait + .8) / .6) * (s < wait ? 1 : 0);
  const { from, to, up } = TABLE, tall = down + (out - down) * k + wake * .1;
  const x = back ? to + (from - to) * f : from + (to - from) * f, seen = Math.max(.3, tall + r), wide = (y) => 2 * Math.sqrt(Math.max(.01, r * r - (y - tall) ** 2));
  // only what stands out of the table, in slices; lasts: seconds until it sinks, for its sound
  return { x, up: up + tall, parts: [[0, .4], [.4, .7], [.7, .88], [.88, 1]].map(([a, b]) => ({ x, up: up + seen * a, w: wide(seen * (a + b) / 2), h: seen * (b - a) })), tall, wake, dir: back ? -1 : 1, runs: k > .95, safe: tall < 0, lasts: wait + rise + run - s, sinks: s > wait + rise + run, whirl: t * (back ? -1 : 1) * 13 };
});
export function saw(g, h, t) {
  const { r } = SAW;
  g.beginPath(); g.rect(-3, -3, 6, 3 + h.tall); g.clip();
  g.translate(Math.sin(t * 71) * .035 * h.wake, 0);
  const tooth = (i, q, d) => { const a = h.whirl + i / 14 * Math.PI * 2 + d * h.dir; return [Math.cos(a) * q, Math.sin(a) * q]; };
  for (let i = 0; i < 14; i++) { poly(g, '#7d8a95', ...tooth(i, r - .14, 0), ...tooth(i, r + .04, .3), ...tooth(i, r - .14, .44)); poly(g, '#ffffff', ...tooth(i, r - .14, .1), ...tooth(i, r + .04, .3), ...tooth(i, r - .14, .24)); }
  poly(g, '#93a1ad', ...ring(14, r - .11, h.whirl)); poly(g, '#dbe6ee', ...ring(14, r - .11, Math.PI).slice(0, 16));
  for (let i = 0; i < 4; i++) { const a = h.whirl + i * Math.PI / 2; line(g, '#6b7883', .04, Math.cos(a) * .42, Math.sin(a) * .42, Math.cos(a + .35) * .56, Math.sin(a + .35) * .56); }
  poly(g, '#b3202e', ...ring(8, .37, .39)); poly(g, '#f0444a', ...ring(8, .31, .39));
  place(g, 0, 0, 1.75, () => eyes(g, [0, 0], 1));
  if (h.runs) place(g, -h.dir * .55, h.tall, 1, () => chips(g, t, 9, .5, -h.dir, 1.1, .75));
}

// ---- the hammer drives a row of nails. It hangs over one, shivering, high enough to
// be run under, then drops, and hops to the next. When the row is done it sails back,
// and the nails spring up again one after another.
const HAMMER = { drop: .13, sit: .28, hop: .45, back: 1.5, w: .96, h: .6, long: 1.25 }, NAIL = .42;
/** hang: seconds over each nail; high: how far over the beam its face hangs. */
export const hammerAt = (hang, high) => moving((t) => {
  const { drop, sit, hop, back, w, h, long } = HAMMER, { nails, up } = BEAM, last = nails.length - 1;
  const one = hang + drop + sit + hop, s = t % (one * last + hang + drop + sit + back), i = Math.min(last, Math.floor(s / one)), q = s - i * one, hit = hang + drop, go = q - hit - sit;
  const next = nails[i === last ? 0 : i + 1], f = Math.max(0, go) / (i === last ? back : hop), lift = smooth(f);
  const x = nails[i] + (next - nails[i]) * lift, over = go > 0 ? .08 + (high - .08) * smooth(f * 1.6) + (i === last ? Math.sin(f * Math.PI) * .35 : 0) : along(q, [[0, high], [hang, high], [hit, .08], [99, .08]]);
  const sunk = nails.map((_, n) => { if (n < i) return 1; if (n > i) return 0; return smooth((q - hang - drop * .75) / (drop * .25)); }).map((k, n) => (i === last && f > 0 ? k * (1 - smooth((f - .15 - n * .2) / .08)) : k));
  const lean = go > 0 ? Math.sin(f * Math.PI) * (i === last ? -.4 : .35) : 0, at = (far) => [x + Math.sin(lean) * far, up + over + Math.cos(lean) * far];
  return {
    x, up: up + over, over, parts: [{ x: at(h / 2)[0], up: up + over, w, h }, ...ballRow(at(h + .1), at(h + long - .15), .12)], nails: nails.map((at, n) => [at - x, sunk[n]]),
    shake: go > 0 ? 0 : smooth((q - hang * .3) / (hang * .5)) * (q < hang ? 1 : 0), hit: q > hit ? Math.max(0, 1 - (q - hit) / .25) : 0, lean, falls: q > hang && q < hit,
  };
});
export function hammer(g, h, t) {
  for (const [x, k] of h.nails) {
    const y = h.over - .06 - NAIL * (1 - k);
    rect(g, '#7f8c98', x - .045, y, .09, h.over - y); rect(g, '#e6eef4', x - .045, y, .04, h.over - y); rect(g, '#5e6a75', x - .15, y - .05, .3, .07); rect(g, '#e6eef4', x - .15, y - .05, .3, .03);
  }
  if (h.hit) for (const d of [-1, 1]) for (const [x, y] of [[.35, -.1], [.3, -.4]]) line(g, '#ffe37a', .07, d * (.5 + x * .3), y * .5, d * (.6 + x * (2 - h.hit)), y * 1.4);
  if (h.falls) for (const d of [-.35, 0, .35]) line(g, '#ffffff80', .06, d, -2, d, -2.7);
  g.translate(Math.sin(t * 67) * .045 * h.shake, 0); g.rotate(h.lean);
  const { long } = HAMMER;
  // the handle stands up from the head
  poly(g, '#a5642a', -.09, -.4, -.08, -.5 - long, .1, -.5 - long, .1, -.4); poly(g, '#efb873', -.09, -.4, -.08, -.5 - long, 0, -.5 - long, 0, -.4);
  rect(g, '#1f9e8f', -.11, -.5 - long, .23, .55); rect(g, '#4fd6c2', -.11, -.5 - long, .1, .55);
  // a heavy mallet of steel with its face down
  poly(g, '#4a3aa8', -.34, -.6, .34, -.6, .42, -.5, .42, -.18, -.42, -.18, -.42, -.5); poly(g, '#8a78ff', -.34, -.6, .1, -.6, .02, -.18, -.42, -.18, -.42, -.5); poly(g, '#b9adff', -.34, -.6, .34, -.6, .4, -.53, -.4, -.53);
  poly(g, '#8b98a3', -.42, -.18, .42, -.18, .48, -.12, .48, 0, -.48, 0, -.48, -.12); poly(g, '#f2f7fa', -.42, -.18, .05, -.18, .02, 0, -.48, 0, -.48, -.12);
  place(g, 0, -.36, 1.65, () => eyes(g, [0, 0], 1));
}

// ---- the plane shoots along the bench spitting curls, rests, and is dragged back slower
const PLANE = { w: 1.48, h: .52 };
/** wait: seconds at rest at each end; push: seconds of the fast way. */
export const planeAt = (wait, push) => moving((t) => {
  const drag = push * 1.7, s = t % (wait * 2 + push + drag), { from, to, up } = BENCH;
  const x = s < wait ? from : s < wait + push ? from + (to - from) * smooth((s - wait) / push) : s < wait * 2 + push ? to : to + (from - to) * smooth((s - wait * 2 - push) / drag);
  const cuts = s > wait && s < wait + push, rests = s < wait || (s > wait + push && s < wait * 2 + push), left = s < wait ? wait - s : wait * 2 + push - s;
  // the body, and on it the tote, the iron and the knob
  return { x, up, parts: [{ x, up, ...PLANE }, ...[[-.51, .36, .42], [-.2, .28, .47], [.44, .34, .31]].map(([d, w, h]) => ({ x: x + d, up: up + .5, w, h }))], cuts, since: s - wait, shake: rests ? smooth((.7 - left) / .5) : 0, safe: rests, tilt: rests || cuts ? 0 : -.05 };
});
/** A curl of wood about 0,0, turned by a. */
function curl(g, size, a) {
  g.save(); g.rotate(a); g.scale(size, size);
  for (const [c, w, d] of [['#c98a3e', .3, .06], ['#ffdf9c', .22, 0]]) { const p = []; for (let i = 0; i < 12; i++) { const q = i * .75, r = 1 - i * .07; p.push(Math.cos(q) * r + d, Math.sin(q) * r + d); } line(g, c, w, ...p); }
  g.restore();
}
export function plane(g, h, t) {
  // curls fly up out of the throat and come down behind
  if (h.since > 0) for (let i = 0; i < 9; i++) {
    const born = i * .11, age = h.since - born; if (age < 0 || age > .75 || !h.cuts) continue;
    curl(g, .16 + .05 * rnd(i), -age * 11); place(g, -.1 - age * (1.4 + rnd(i + 4)), -.75 - 5.2 * age + 6.4 * age * age, 1, () => curl(g, .15 + .07 * rnd(i), -age * 9 - i));
  }
  g.translate(Math.sin(t * 69) * .04 * h.shake, -Math.abs(Math.sin(t * 41)) * .03 * h.shake); g.rotate(h.tilt);
  const w = 1.45, a = -w / 2, b = w / 2;
  // the tote behind, the knob in front, the iron between them
  poly(g, '#7a3f1a', a + .1, -.45, a + .02, -.86, a + .2, -.94, a + .34, -.78, a + .4, -.45); poly(g, '#b8652c', a + .1, -.45, a + .02, -.86, a + .2, -.94, a + .22, -.45);
  poly(g, '#7a3f1a', b - .42, -.45, b - .46, -.72, b - .34, -.82, b - .18, -.8, b - .1, -.68, b - .18, -.45); poly(g, '#b8652c', b - .42, -.45, b - .46, -.72, b - .34, -.82, b - .28, -.45);
  poly(g, '#8794a0', -.22, -.3, -.34, -.95, -.2, -1, .06, -.3); poly(g, '#f2f7fa', -.22, -.3, -.34, -.95, -.27, -.98, -.08, -.3);
  poly(g, '#1c5f3f', a, -.1, a, -.46, a + .1, -.52, b - .22, -.52, b, -.32, b, -.1); poly(g, '#35b070', a, -.1, a, -.46, a + .1, -.52, b - .22, -.52, b - .1, -.42, a + .5, -.36, a + .36, -.1); 
  poly(g, '#84e3ac', a, -.46, a + .1, -.52, b - .22, -.52, b - .16, -.47);
  rect(g, '#dfe8ee', a - .03, -.1, w + .08, .1); rect(g, '#7f8c98', a - .03, -.04, w + .08, .04);
  // a mouth full of teeth at its nose
  poly(g, '#3a1020', .3, -.24, b + .01, -.24, b + .01, -.1, .3, -.1); for (let i = 0; i < 4; i++) poly(g, '#fff8e2', .31 + i * .105, -.24, .41 + i * .105, -.24, .36 + i * .105, -.13);
  place(g, .12, -.4, 1.7, () => eyes(g, [0, 0], h.safe ? .55 + .45 * h.shake : 1));
}

// ---- the drills float in the air asleep when he comes in, and stay awake once they have
// woken. They dive faster and faster to the floor and climb back at an even speed. The
// right one wakes first, so many rounds earlier that one is down while the other is up.
const TURN = .8, LINGER = .1, HOVER = .15, SPEED = 8, AHEAD = 1.5;
/** The mind of the drills: the time he came in. Out of the room they fall asleep again. */
export const visited = (was, him, t) => (him.x > 0 && him.x < 20 ? was ?? { since: t } : undefined);
/** n: 0 the left one, 1 the right one. sleep: seconds until the left one opens its eyes;
 *  peak: speed at the end of the dive, in times that at its start; climb: seconds up. */
export const drillAt = (n, sleep, peak, climb) => {
  const { xs, high, low, bit } = DRILL, long = high - low, dive = long / SPEED / ((1 + peak) / 2), round = dive + LINGER + climb + HOVER;
  const nap = n ? Math.max(.3, sleep - AHEAD * round) : sleep;
  return (t, mind) => {
    const awake = mind ? t - mind.since - nap : -1, s = awake - TURN, q = s < 0 ? -1 : s % round, wake = smooth(awake / .3);
    const f = q < 0 ? 0 : q < dive ? (q / dive + (peak - 1) / 2 * (q / dive) ** 2) / ((1 + peak) / 2) : q < dive + LINGER ? 1 : Math.max(0, 1 - (q - dive - LINGER) / climb);
    const up = high - long * f + Math.sin(t * 2 + n * 2) * .1 * (1 - wake), dives = q >= 0 && q < dive;
    const vy = dives ? SPEED * (1 + (peak - 1) * q / dive) : f > 0 && f < 1 ? -long / climb : 0;
    return { x: xs[n], up, parts: [[0, .4, bit], [bit - .02, .46, .24], [bit + .2, .92, 1.18], [bit + .62, 1.34, .38]].map(([low, w, h]) => ({ x: xs[n], up: up + low, w, h })), spun: Math.max(0, awake) * 16, wake, shake: s < 0 ? wake : 0, dives, bores: up < low + .5 && s > 0, safe: s < 0, vy };
  };
};
export function drill(g, h, t) {
  const { bit, body } = DRILL, top = -bit - body;
  if (h.dives) for (const d of [-.3, 0, .3]) line(g, '#ffffff70', .06, d, top - .35, d, top - 1);
  if (h.bores) chips(g, t, 12, .45, 0, .95, .8);
  g.translate(Math.sin(t * 73) * .035 * (h.safe ? h.shake : 1), 0);
  // the bit: a lead screw, a core and flights that climb as it turns
  poly(g, '#5e6a75', -.07, -.3, .07, -.3, 0, 0); poly(g, '#eef4f8', -.07, -.3, 0, -.3, 0, 0);
  rect(g, '#5e6a75', -.08, -bit, .16, bit - .28);
  const pitch = .36, shift = ((h.spun / (Math.PI * 2)) % 1 + 1) % 1 * pitch;
  g.save(); g.beginPath(); g.rect(-.3, -bit, .6, bit - .24); g.clip();
  for (let y = -bit - pitch; y < pitch; y += pitch) { const q = y - shift + pitch; poly(g, '#8b98a3', -.2, q, .2, q - .2, .2, q - .04, -.2, q + .16); poly(g, '#f4f9fc', -.2, q, .2, q - .2, .2, q - .13, -.2, q + .07); }
  g.restore();
  // chuck, body with its eyes, a stub on top and the two grips
  poly(g, '#3f4a54', -.15, -bit + .05, .15, -bit + .05, .24, -bit - .22, -.24, -bit - .22); poly(g, '#9aa7b2', -.15, -bit + .05, 0, -bit + .05, 0, -bit - .22, -.24, -bit - .22);
  g.translate(0, -bit - .2);
  for (const d of [-1, 1]) { poly(g, '#2b333b', d * .3, -.42, d * .62, -.5, d * .66, -.72, d * .3, -.7); rect(g, '#59656f', d * .56 - .07, -.82, .14, .42); }
  poly(g, '#b8470f', -.3, 0, .3, 0, .46, -.25, .46, -.9, .3, -1.18, -.3, -1.18, -.46, -.9, -.46, -.25); poly(g, '#ff8a2a', -.3, 0, .06, 0, .1, -1.18, -.3, -1.18, -.46, -.9, -.46, -.25); poly(g, '#ffc06e', -.3, -1.18, .3, -1.18, .38, -1.04, -.38, -1.04);
  rect(g, '#2b333b', -.46, -.26, .92, .1); for (const x of [-.24, -.08, .08, .24]) rect(g, '#7a2d08', x - .04, -.98, .08, .12);
  rect(g, '#59656f', -.14, -1.32, .28, .16); rect(g, '#9aa7b2', -.14, -1.32, .11, .16);
  // lids while it sleeps
  if (h.wake < .3) for (const d of [-1, 1]) line(g, '#7a2d08', .06, d * .34, -.6, d * .22, -.53, d * .08, -.6);
  place(g, 0, -.58, 2, () => eyes(g, [0, 0], h.wake));
}
