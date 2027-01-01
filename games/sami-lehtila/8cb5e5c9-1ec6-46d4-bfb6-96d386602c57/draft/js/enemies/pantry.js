// pantry: what moves there, when and where, and how it looks
import { eyes, line, place, poly, rect, ring, rnd } from '../props.js';
import { CHEESE, PI, cos, disc, floor, max, min, sin } from '../rooms/pantry-plan.js';

/** Seconds into the round of `loop` seconds. */
const round = (t, loop) => ((t % loop) + loop) % loop;

// ---- dangers
// A tin wakes in the box, rolls along each board, drops to the next and ends in the barrel.
export const TIN = { r: .4, rim: .42, speed: 2.9, wake: .8, splash: .5, every: 2.5, count: 3 };
const LEGS = (() => {
  const out = [], G = 26, r = TIN.r; let at = TIN.wake;
  const roll = (a, b, up) => { const time = Math.abs(b - a) / TIN.speed; out.push({ at, time, a, b, up: up + r, v: Math.sign(b - a) * TIN.speed }); at += time; };
  const drop = (a, b, from, to) => { const time = Math.sqrt(2 * (from - to) / G); out.push({ at, time, a, b, up: from + r, v: (b - a) / time, G }); at += time; };
  roll(2.75, 5.35, 7.9); drop(5.35, 5.75, 7.9, 5.2); roll(5.75, 3.55, 5.2); drop(3.55, 3.15, 5.2, 2.6); roll(3.15, 5.3, 2.6); drop(5.3, 5.98, 2.6, .6);
  return Object.assign(out, { end: at });
})();
export function tinAt(t0) {
  const t = round(t0, TIN.every * TIN.count), leg = LEGS.findLast((l) => l.at <= t), r = TIN.r;
  if (!leg) return { x: 2.25 + .5 * (t / TIN.wake) ** 2, up: 7.9 + r, r, safe: true, stage: 'wake', k: t / TIN.wake, turn: 0 };
  if (t >= LEGS.end) return { x: 5.98, up: 1.6, r, safe: true, stage: t < LEGS.end + TIN.splash ? 'splash' : 'gone', k: (t - LEGS.end) / TIN.splash, turn: 0 };
  const s = t - leg.at, x = leg.a + (leg.b - leg.a) * s / leg.time, fall = leg.G ? leg.G * s : 0;
  return { x, up: leg.up - fall * s / 2, r: TIN.rim, vx: leg.v, vy: fall, stage: leg.G ? 'fall' : 'roll', turn: x / r, sunk: leg === LEGS.at(-1) };
}
export function drawTin(g, h, t) {
  if (h.stage === 'gone') return;
  if (h.stage === 'splash') { for (let i = 0; i < 7; i++) { const a = -PI / 2 + (i - 3) * .3, d = h.k * 1.5, x = cos(a) * d, y = sin(a) * d * 1.1 + h.k * h.k * 1.7; poly(g, i % 2 ? '#a8d84a' : '#d8f28a', x - .09, y, x, y - .16, x + .09, y, x, y + .1); } return; }
  g.save();
  if (h.stage === 'wake') { g.beginPath(); g.rect(2.52 - h.x, -1, 3, 2); g.clip(); g.translate(sin(t * 60) * .04, 0); }
  // the last drop goes into the brine, behind the staves
  if (h.sunk) { g.beginPath(); g.rect(-2, -6, 4, 6 + h.up - 1.5); g.clip(); }
  g.save(); g.rotate(h.turn);
  poly(g, '#1f2f8f', ...ring(14, .42)); poly(g, '#4a6cff', ...ring(14, .4)); poly(g, '#ffd24a', ...ring(14, .34)); poly(g, '#8fa0b4', ...ring(14, .31)); poly(g, '#e6eef6', ...ring(14, .28));
  poly(g, '#b9c7d6', ...ring(14, .28).slice(0, 16)); line(g, '#5d6b7c', .05, -.02, -.22, .06, -.22, .06, -.08, -.02, -.08, -.02, -.22); for (const a of [0, 2.1, 4.2]) poly(g, '#ff5a4a', cos(a) * .34, sin(a) * .34, cos(a + .25) * .41, sin(a + .25) * .41, cos(a + .5) * .34, sin(a + .5) * .34);
  g.restore();
  eyes(g, [h.vx < 0 ? -.06 : .06, .03], h.stage === 'wake' ? min(1, h.k * 2) : 1);
  g.restore();
}

const HAM = { x: 10.1, up: 6.8, long: 5.85, swing: .43, period: 4 };
const MEAT = [[.08, .6], [-.42, .38], [-.7, .18]]; // down from its middle along the string, radius
export function hamAt(t) {
  const w = 2 * PI / HAM.period, a = HAM.swing * sin(t * w), v = HAM.swing * w * cos(t * w) * HAM.long;
  const x = HAM.x + sin(a) * HAM.long, up = HAM.up - cos(a) * HAM.long;
  return { x, up, parts: MEAT.map(([d, r]) => ({ x: x + sin(a) * d, up: up - cos(a) * d, r })), a, vx: v * cos(a), vy: -v * sin(a) };
}
export function drawHam(g, h) {
  g.save(); g.rotate(-h.a);
  line(g, '#6e4a26', .1, 0, -HAM.long, 0, -.95); line(g, '#e8cf94', .05, -.015, -HAM.long, -.015, -.95);
  poly(g, '#d9ccb0', -.1, -.6, -.1, -.98, -.2, -1.08, -.1, -1.2, 0, -1.12, .1, -1.2, .2, -1.08, .1, -.98, .1, -.6); poly(g, '#fff8e8', -.1, -.6, -.1, -.98, -.2, -1.08, -.1, -1.2, 0, -1.12, 0, -.6);
  poly(g, '#a82848', -.16, -.8, .16, -.8, .4, -.42, .62, .08, .52, .46, .2, .68, -.2, .68, -.52, .46, -.62, .08, -.4, -.42);
  poly(g, '#e8506e', -.16, -.8, .04, -.8, .1, -.4, .22, .1, .1, .67, -.2, .68, -.52, .46, -.62, .08, -.4, -.42);
  poly(g, '#ff8aa0', -.16, -.8, -.02, -.8, -.18, -.4, -.4, .1, -.52, .46, -.62, .08, -.4, -.42);
  poly(g, '#ffe3c8', -.44, .52, .44, .52, .2, .68, -.2, .68); poly(g, '#f7bfa8', .1, .52, .44, .52, .2, .68, .06, .68);
  for (const [y, x] of [[-.5, .34], [.3, .57]]) line(g, '#fff1d0', .035, -x, y, 0, y + .1, x, y);
  line(g, '#fff1d0', .035, 0, -.8, .04, -.4); line(g, '#fff1d0', .035, .02, .4, 0, .68);
  g.save(); g.scale(1.5, 1.5); eyes(g, [0, -.06], 1); g.restore(); g.restore();
}

// The bottle in the wine rack froths, shoots its cork into the cheese and calms down. The cork goes over who crouches on the meat rail.
export const CORK = { loop: 4.4, warn: 1.2, from: 16.5, to: CHEESE.x + CHEESE.r - .05, up: 8.77, speed: 9.5, stuck: 1.3 };
export function corkAt(t0) {
  const t = round(t0, CORK.loop), out = CORK.loop - CORK.warn - CORK.air, put = (x, more) => ({ x, up: CORK.up, parts: [{ x: x + .01, up: CORK.up - .215, w: .66, h: .43 }], vx: 0, vy: 0, ...more });
  if (t < CORK.air) return put(CORK.from - t * CORK.speed, { vx: -CORK.speed, stage: 'fly', k: t / CORK.air });
  if (t < CORK.air + CORK.stuck) return put(CORK.to, { safe: true, stage: 'stuck', k: (t - CORK.air) / CORK.stuck });
  return put(CORK.from, { safe: true, stage: 'rest', k: max(0, (t - CORK.air - out) / CORK.warn) });
}
function cork(g) { g.save(); g.scale(1.2, 1.2); poly(g, '#a85a1c', -.26, -.13, .1, -.13, .1, -.18, .28, -.2, .28, .2, .1, .18, .1, .13, -.26, .13); poly(g, '#ffa94a', -.26, -.13, .1, -.13, .1, -.18, .28, -.2, .28, .02, -.26, .02); for (const [x, y] of [[-.15, .05], [.02, -.07], [.2, .1]]) rect(g, '#7a3c10', x, y, .05, .04); g.restore(); }
export function drawCork(g, h, t) {
  if (h.stage === 'rest') { place(g, sin(t * 70) * .04 * h.k, 0, 1, () => cork(g)); return; }
  if (h.stage === 'stuck') { const s = max(0, h.k - .75) * 4; if (h.k < .25) for (let i = 0; i < 5; i++) { const a = -1.1 + i * .55, d = .2 + h.k * 2.4; rect(g, '#ffe37a', cos(a) * d, sin(a) * d, .1, .1); } place(g, s * .35 + sin(t * 60) * .05 * (1 - min(1, h.k * 4)), s * s * .7, 1, () => { g.globalAlpha *= 1 - s; cork(g); g.globalAlpha /= max(.001, 1 - s); }, s * 2); return; }
  g.rotate(sin(h.k * 40) * .25); cork(g);
}
export const bottleAt = (t) => ({ ...corkAt(t), x: 17.2, up: CORK.up, parts: undefined, r: .3, safe: true, vx: 0, vy: 0 });
export function drawBottle(g, h, t) {
  const shake = h.stage === 'rest' ? h.k : 0;
  g.save(); g.translate(sin(t * 63) * .05 * shake, sin(t * 47) * .04 * shake);
  poly(g, '#5a2aa8', 1, -.28, .22, -.28, -.1, -.13, -.5, -.12, -.5, .12, -.1, .13, .22, .28, 1, .28); poly(g, '#8f5cf0', 1, -.28, .22, -.28, -.1, -.13, -.5, -.12, -.5, -.02, 1, -.02); poly(g, '#d9c6ff', .9, -.23, .24, -.23, .02, -.13, .9, -.15);
  rect(g, '#ffd24a', -.52, -.15, .2, .3); rect(g, '#fff1c4', .36, -.28, .42, .56); disc(g, '#ff9a2e', .57, 0, .15, 8); disc(g, '#ffd98a', .57, 0, .08, 6);
  g.restore();
  // froth: beads before the shot, a jet right after it
  if (shake) for (let i = 0; i < 6; i++) { const a = (t * 1.9 + i / 6) % 1; disc(g, '#fffbe8', -.5 - a * .22 * shake + sin(i * 5) * .1, .1 + a * a * .9, .09 * shake * (1 - a * .5), 6); }
  // the pop: a flash and its ring, a spray of foam, drops that fall
  if (h.stage !== 'fly') return;
  const k = h.k, quick = 1 - (1 - k) ** 3, left = 1 - k;
  if (k < .3) { const f = k / .3; g.save(); g.globalAlpha *= 1 - f; poly(g, '#fff7d0', ...ring(18, 1, .1).map((v, i) => v * (Math.floor(i / 2) % 2 ? .35 : 1) * (.7 + f * 1.1) + (i % 2 ? 0 : -.75))); g.restore(); }
  if (k < .5) { g.save(); g.globalAlpha *= 1 - k * 2; g.translate(-.7, 0); line(g, '#fffbe8', .14 * (1 - k * 2) + .02, ...ring(16, .3 + quick * 2), .3 + quick * 2, 0); g.restore(); }
  for (let i = 0; i < 34; i++) { const d = quick * (.9 + rnd(i) * 3.4), a = (rnd(i + 40) - .5) * 1.5; disc(g, ['#fffbe8', '#ffe9a0', '#ffffff'][i % 3], -.55 - cos(a) * d, sin(a) * d + k * k * (1 + rnd(i + 9) * 2.2), (.12 + rnd(i + 20) * .2) * left, 6); }
}

// The tin of fermented herring swells, bursts and lets out a cloud.
const STINK = { loop: 4.8, swell: 1.5, out: 1.5, r: 1.15 };
const PUFFS = [[0, .1, .72], [-.62, .16, .46], [.62, .1, .48], [-.4, -.42, .5], [.38, -.48, .5], [0, -.66, .42], [0, .62, .4]]; // to the side, down, radius, at its full size
/** x, up: what the tin stands on. */
export const stinkAt = ([x, up], late) => (t0) => {
  const t = round(t0 + late, STINK.loop), quiet = STINK.loop - STINK.out - STINK.swell, put = (r, rise, more) => ({ x, up: up + .42 + rise, r, rise, ...more });
  if (t >= STINK.out) return put(.3, .1, { safe: true, stage: 'tin', k: max(0, (t - STINK.out - quiet) / STINK.swell), rest: (t - STINK.out) / quiet });
  const f = t / STINK.out, r = STINK.r * min(1, .35 + f * 3.2);
  return put(r, r * .66, { parts: PUFFS.map(([a, b, c]) => ({ x: x + a * r / STINK.r, up: up + .42 + r * .66 - b * r / STINK.r, r: c * r / STINK.r })), safe: f > .78, stage: 'cloud', k: f, vy: -3 });
};
// one on top of the pyramid and one below on the sacks, by turns
export const STINKERS = [[[16.48, 3.8], 0], [[13.05, 1.1], STINK.loop / 2]];
export function drawStink(g, h, t) {
  const swell = h.stage === 'tin' ? h.k : 0, open = h.stage === 'cloud', y0 = .42 + h.rise;
  g.save(); g.translate(sin(t * 58) * .05 * swell, y0); g.rotate(sin(t * 41) * .07 * swell);
  const b = .02 + swell * .2;
  poly(g, '#c88a10', -.4, 0, -.42 - b * .5, -.21, -.4, -.42, .4, -.42, .42 + b * .5, -.21, .4, 0); poly(g, '#ffd23a', -.4, 0, -.42 - b * .5, -.21, -.4, -.42, .12, -.42, .14, 0);
  poly(g, '#e0342e', -.41 - b * .4, -.13, -.41 - b * .4, -.29, .41 + b * .4, -.29, .41 + b * .4, -.13);
  poly(g, '#ffffff', -.2, -.21, -.06, -.29, .1, -.21, .22, -.3, .22, -.12, .1, -.21, -.06, -.13); rect(g, '#1a1018', -.12, -.23, .04, .04);
  if (open) place(g, .38, -.42, 1, () => { poly(g, '#aab4bd', 0, 0, .78, 0, .74, -.07, .04, -.07); poly(g, '#eef5fa', 0, -.02, .78, -.02, .74, -.07, .04, -.07); }, -1.15 + sin(t * 30) * .06);
  else { poly(g, '#eef5fa', -.42, -.42, -.22, -.44 - b * 1.3, .22, -.44 - b * 1.3, .42, -.42); poly(g, '#aab4bd', .1, -.42, .12, -.44 - b * 1.3, .22, -.44 - b * 1.3, .42, -.42); }
  if (swell) for (let i = 0; i < 4; i++) { const a = (t * 1.5 + i / 4) % 1, d = i % 2 ? 1 : -1; disc(g, '#a6e22e', d * (.45 + a * .3), -.45 - a * .6, .11 * swell * (1 - a), 6); }
  g.restore();
  if (!open) return;
  const fade = h.safe ? 1 - (h.k - .78) / .22 : 1; g.save(); g.globalAlpha *= .92 * fade; g.scale(h.r / STINK.r, h.r / STINK.r);
  for (const [color, dx, dy, k] of [['#4f8a12', .05, .07, 1.06], ['#8fd01e', 0, 0, .98], ['#c8f04a', -.09, -.11, .62]]) PUFFS.forEach(([x, y, r], i) => disc(g, color, x + dx + sin(t * 5 + i * 2) * .04, y + dy + cos(t * 4 + i) * .04, r * k, 9, i + t * .5));
  g.scale(2.1, 2.1); eyes(g, [0, -.06], 1); poly(g, '#2f5208', -.12, .14, -.05, .1, .05, .1, .12, .14, .07, .22, -.07, .22);
  g.restore();
}

// The trap stands set on the floor at `x` and never moves. Stepping into it springs it: the mind is
// the moment it did.
const TRAP = { up: 0, w: 1.45, h: .75 };
export const springTrap = (x) => (sprung, him, t) => sprung ?? (Math.abs(him.x - x) < TRAP.w / 2 + .15 && him.up > TRAP.up - .1 && him.up < TRAP.up + TRAP.h ? { at: t } : undefined);
export const trapAt = (x) => (t, sprung) => {
  const bar = sprung ? min(1, (t - sprung.at) / .07) : 0, { up } = TRAP;
  // the board, the eyes over the spring, and the bar on the side it lies on
  return { ...TRAP, x, bar, parts: [{ x, up, w: 1.52, h: .24 }, { x: x - .02, up, w: .5, h: .78 }, { x: x + (bar > .5 ? .4 : -.4), up, w: .74, h: bar > .5 ? .5 : .4 }] };
};
export function drawTrap(g, h) {
  g.save();
  poly(g, '#8a4a1c', -.76, 0, -.76, -.2, .76, -.2, .76, 0); poly(g, '#f0a04a', -.76, -.1, -.7, -.24, .7, -.24, .76, -.1); poly(g, '#c9702a', -.76, -.1, .76, -.1, .76, -.03, -.76, -.03);
  // bait on its pan
  rect(g, '#7d8893', .26, -.3, .34, .06); poly(g, '#e8a81e', .24, -.3, .62, -.3, .62, -.52); poly(g, '#ffe066', .24, -.3, .56, -.3, .58, -.49); rect(g, '#c98a12', .46, -.38, .06, .05);
  // the bar turns about the spring, from flat on the left over to the bait
  const a = PI + h.bar * (PI - .16); g.save(); g.translate(0, -.28); g.rotate(a);
  line(g, '#4a5560', .13, 0, 0, .74, 0); line(g, '#eef5fa', .06, 0, -.025, .74, -.025); rect(g, '#ff3f3f', .62, -.12, .16, .24); for (const x of [.34, .5]) poly(g, '#dfe9f2', x - .06, .05, x, .17, x + .06, .05); g.restore();
  for (const x of [-.13, 0, .13]) { rect(g, '#4a5560', x - .06, -.4, .1, .22); rect(g, '#c3ccd4', x - .06, -.4, .04, .22); }
  g.save(); g.translate(0, -.5); g.scale(1.15, 1.15); eyes(g, [-.02, 0], 1); g.restore();
  g.restore();
}
