// boiler room: what moves there, when and where, and how it looks
import { ballRow, eyes, line, place, poly, rect, rnd, shade } from '../props.js';
import { BEATS, BLOW, BRASS, CALM, DARK, EMBER_END, HATCH, RED, STEAM_TOP, STEEL, beat, blob, clamp, mix, smooth } from '../rooms/boiler-room-plan.js';

const TAU = Math.PI * 2;
// A puff of steam: lumps in a light and a shaded tone.
const puff = (g, x, y, r, a, seed) => { blob(g, `rgba(190,215,232,${a})`, x, y + r * .14, r, 8, seed); blob(g, `rgba(255,255,255,${a})`, x - r * .1, y - r * .08, r * .82, 8, seed + 1); };

// ---- the safety valve on top of the boiler. It hops when the pressure is up, then
// blows a column against the top wheel and a jet along the boiler to either side.
const VALVE = { x: 10, up: 4.5, wide: 1.3, side: 2.85 }, SPREAD = 1.5;
export const valveAt = (round) => (t) => {
  const b = beat(t, round), s = b - BLOW, on = s > 0 && b < CALM, k = on ? Math.min(smooth(s / .2), smooth((CALM - b) / .35)) : 0;
  const { x, up, wide, side } = VALVE, tall = Math.max(.2, (STEAM_TOP - up - .7) * k), parts = [{ x, up: up + .7, w: wide, h: tall }, { x, up: up + .7 + tall * .4, w: wide + .4, h: tall * .6 }, { x, up: up + .1, w: Math.max(wide, side * 2 * k), h: .75 }];
  if (k > .8) parts.push({ x, up: STEAM_TOP - .65, w: SPREAD * 2, h: .6 });
  return { x, up, parts, k, on, b, near: smooth((b - 5) / 1.8) * (b < BLOW ? 1 : 0), safe: k < .4, vy: -6 };
};
export function valve(g, h, t) {
  const hop = Math.abs(Math.sin(t * 21)) * .12 * h.near + .22 * h.k;
  if (h.on) {
    const high = STEAM_TOP - VALVE.up;
    for (let i = 0; i < 26; i++) {
      const a = (t * 2.6 + i / 26) % 1, r = .36 + a * .3;
      if (a < h.k) puff(g, (rnd(i) - .5) * (.5 + a * .5), -.8 - a * (high - 1.1), r, .8, i);
    }
    for (const d of [-1, 1]) {
      for (let i = 0; i < 12; i++) { const a = (t * 2.4 + i / 12) % 1; puff(g, d * (.4 + a * (VALVE.side - .75) * h.k), -.48 - Math.sin(i * 5) * .1 - a * .05, .2 + a * .2, .85 * h.k, i); }
      if (h.k > .6) for (let i = 0; i < 9; i++) { const a = (t * 1.9 + i / 9) % 1; puff(g, d * a * (SPREAD - .2), -high + .36 + Math.sin(i * 4) * .1, .34 - a * .1, .85 * (1 - a * a), i); }
    }
  }
  // seat, cap and a weight on the lever
  poly(g, shade(BRASS, -.35), -.42, 0, .42, 0, .34, -.3, -.34, -.3); poly(g, BRASS, -.42, 0, .05, 0, .03, -.3, -.34, -.3);
  for (const d of [-1, 1]) { rect(g, shade(BRASS, -.45), d * .46 - .14, -.62, .28, .3); rect(g, shade(BRASS, .2), d * .46 - .14, -.62, .28, .07); }
  g.translate(Math.sin(t * 59) * .03 * h.near, -hop);
  poly(g, shade(RED, -.3), -.4, -.3, .4, -.3, .42, -.72, .22, -.98, -.22, -.98, -.42, -.72); poly(g, '#ff5a45', -.4, -.3, .1, -.3, .1, -.98, -.22, -.98, -.42, -.72);
  g.save(); g.translate(0, -.98); g.rotate(-.1 - .22 * h.k - Math.sin(t * 43) * .06 * h.near);
  line(g, STEEL, .09, -.3, 0, 1.05, 0); poly(g, DARK, .8, -.06, 1.16, -.06, 1.22, .3, .74, .3); rect(g, '#6d7984', .8, -.06, .12, .32); g.restore();
  place(g, 0, -.62, 1.7, () => eyes(g, [0, 0], .3 + .7 * Math.max(h.near, h.k)));
}

// ---- the pipes leak: a thin jet warns first, then a thick one stands out of the hole. The leaks take
// turns all through the climb, and are silent when the valve has let the pressure out.
// A crouching man fits under the one that blows over the left hatch. The one over the left
// wheel passes above a standing man and hits one who jumps. The one that blows up reaches
// the ceiling.
const ROOF = 11.2;
export const LEAKS = [
  { x: 4.65, up: 8.84, dir: [1, 0], long: 2.6, beats: [1.6, 4.6] },
  { x: 4.15, up: 6.95, dir: [-1, 0], long: 2.8, beats: [.4, 3.1, 5.8] },
  { x: 13.05, up: 6.2, dir: [0, 1], long: ROOF - 6.2, beats: [.9, 3.8] },
  { x: 15.8, up: 8.42, dir: [0, -1], long: 1.42, beats: [2.3, 5.3] },
];
const JET = .5;
/** blow: seconds a jet stands; reach: how long the jets are, 1 as in LEAKS; warn: seconds
 *  the thin jet warns; thin: how far it reaches. It does not hurt. */
export const leakAt = (n, round, blow, reach, warn, thin) => (t) => {
  const { x, up, dir: [dx, du], long, beats } = LEAKS[n], b = beat(t, round), last = Math.min(blow / round * BEATS, 2), early = warn / round * BEATS;
  // since each jet began, round the end of the round too, so that the first one also warns in full
  const since = beats.map((at) => (b - at + BEATS) % BEATS), s = since.find((q) => q < last) ?? since.map((q) => q - BEATS).find((q) => q > -early) ?? 99;
  const k = s < 0 || s > last ? 0 : Math.min(smooth(s / .18), smooth((last - s) / .2)), far = Math.max(.1, Math.min(long * reach, du > 0 ? ROOF - up : 99) * k);
  // narrow by the hole and wider further out: from and to are shares of its length
  const piece = (from, to, wide) => (dx ? { x: x + dx * far * (from + to) / 2, up: up - wide / 2, w: far * (to - from), h: wide } : { x, up: du > 0 ? up + far * from : up - far * to, w: wide, h: far * (to - from) });
  const parts = [piece(0, .32, .32), piece(.3, 1, JET + .1)];
  return { x, up, parts, dx, du, far, k, hiss: s < 0 ? smooth((s + early) / .25) : 0, thin: Math.min(thin, long * .9), safe: k < .4, vx: dx * 6, vy: -du * 6 };
};
export function leak(g, h, t) {
  g.save(); g.rotate(Math.atan2(-h.du, h.dx));
  // a hole in the pipe, as dull as the pipe itself, with a torn rim
  poly(g, '#54443f', -.36, -.06, -.29, -.2, -.17, -.17, -.06, -.23, -.03, -.05, -.07, .07, -.04, .2, -.18, .17, -.3, .21, -.33, .08);
  poly(g, '#150d10', -.31, -.05, -.26, -.15, -.17, -.12, -.09, -.17, -.07, -.04, -.11, .06, -.08, .15, -.18, .12, -.27, .15, -.28, .06);
  if (h.k) {
    // a straight cone, thinning out at its tip, with streaks that show which way it blows
    const L = h.far, w = (JET / 2 + .05) * Math.min(1, L / 1.2);
    poly(g, 'rgba(214,232,244,.75)', -.17, -.07, L * .55, -w, L * .9, -w - .06, L, -w * .4, L * .95, w * .3, L, w * .7, L * .88, w + .06, L * .55, w, -.17, .07);
    poly(g, 'rgba(255,255,255,.95)', -.17, -.04, L * .6, -w * .55, L * .86, -w * .3, L * .8, w * .2, L * .84, w * .5, L * .55, w * .6, -.17, .04);
    const n = Math.ceil(L * 3.6); for (let i = 0; i < n; i++) { const a = (t * 7.5 / Math.max(L, 1.4) + i / n) % 1, y = (rnd(i * 3) - .5) * 2 * w * (.3 + a * .7); if (i % 2) puff(g, .1 + a * (L - .2), y, .08 + a * .15, .9 - a * .5, i); else line(g, '#a9c6da', .035, a * L * .8, y * .6, a * L * .8 + .3 * h.k, y * .7); }
  }
  if (h.hiss) for (let i = 0; i < 12; i++) { const a = (t * 2.6 + i / 12) % 1; puff(g, -.15 + a * (h.thin + .15) * h.hiss, Math.sin(i * 5) * .04 * a, .05 + a * .07, .9 * (1 - a * a * .8), i); }
  g.restore();
}

// ---- embers roll out of the ash hatch and hop along the floor, through the door and on.
// At a door they hop high, over the place where he comes back to life
const EMBER = .3, COOL = .7, STEP = [.38, .55], LEAP = [.71, 2.25];
/** Where an ember comes down: [x, beats in the air, height of the hop]. */
const HOPS = [[13.9, ...STEP], [15.07, ...STEP], [16.23, ...STEP], [17.4, ...STEP], [20, ...LEAP], [22.6, ...LEAP], ...Array.from({ length: 8 }, (_, i) => [23.7 + i * 1.1, ...STEP])].filter(([x]) => x <= EMBER_END);
/** The claps of the hatch that let an ember out, in beats. */
export const EMBERS = [1, 4.8, BLOW];
/** high: how high the small hops are, 1 as in STEP. */
export const emberAt = (n, round, high) => (t) => {
  let s = (beat(t, round) - EMBERS[n] + BEATS) % BEATS, x0 = HATCH.x + .25, up0 = .75;
  const sec = round / BEATS, still = { r: EMBER + .02, vx: 0, vy: 0, turn: 0, hot: 1 };
  for (const [x, long, tall] of HOPS) {
    const f = s / long, arc = tall === STEP[1] ? tall * high : tall;
    if (f < 1) return { ...still, x: mix(x0, x, f), up: mix(up0, EMBER, f) + 4 * arc * f * (1 - f), vx: (x - x0) / long / sec, vy: -(EMBER - up0 + 4 * arc * (1 - 2 * f)) / long / sec, turn: mix(x0, x, f) * 2.6 };
    s -= long; x0 = x; up0 = EMBER;
  }
  return { ...still, x: x0, up: up0, safe: true, hot: clamp(1 - s / COOL), cool: true, turn: x0 * 2.6, off: s > COOL };
};
export function ember(g, h, t) {
  if (h.off) return;
  if (!h.cool) for (const i of [1, 2, 3]) blob(g, ['#ffce4ab0', '#ff8a2e80', '#ff5a2650'][i - 1], -h.vx * .03 * i, h.vy * -.03 * i, .28 - i * .055, 7, t * 9 + i);
  else for (let i = 0; i < 3; i++) { const a = (t * 1.5 + i / 3) % 1; blob(g, `rgba(210,205,205,${.5 * (1 - a) * h.hot})`, (i - 1) * .15, -.2 - a * .6, .08 + a * .1, 7); }
  g.globalAlpha *= clamp(h.hot * 3);
  g.save(); g.rotate(h.turn);
  poly(g, '#7a1f16', -.3, .1, -.3, -.14, -.08, -.32, .2, -.27, .33, .02, .2, .28, -.12, .3); poly(g, h.cool ? '#a5402a' : '#ff5a26', -.3, -.14, -.08, -.32, .2, -.27, .33, .02, .05, .1, -.2, .08);
  poly(g, h.cool ? '#c96a34' : '#ffc04a', -.2, -.12, -.06, -.26, .14, -.22, .06, -.06); line(g, '#ffe37a', .035, -.22, .14, -.02, .12, .1, .24); g.restore();
  if (!h.cool) place(g, 0, 0, 1.35, () => eyes(g, [0, 0], 1));
}

// ---- the ash hatch claps faster as the pressure climbs and stays open for the blow
const CLAPS = [[1, .45], [3, .45], [4.8, .45], [6.2, .4], [BLOW, 1.5]], RATTLE = .6, SWING = .14, SHUT = .25;
export const hatchAt = (round) => (t) => {
  const b = beat(t, round), [at, long] = CLAPS.find(([q, l]) => b < q + l + SHUT) ?? [99, 1], s = b - at;
  const k = s < 0 ? 0 : s < SWING ? (s / SWING) ** 2 : s < long ? 1 : 1 - smooth((s - long) / SHUT), a = k * 1.45, { x, up, long: far } = HATCH;
  const on = (d) => [x + Math.sin(a) * d + Math.cos(a) * .1, up - Math.cos(a) * d + Math.sin(a) * .1], parts = ballRow(on(.12), on(far - .1), .13);
  const open = s > SWING * .5 && s < long; if (open) parts.push({ x: x + .7, up: 0, w: 1.4, h: 1.15 });
  return { x, up, parts, a, k, since: s, open, shake: s < 0 ? smooth((s + RATTLE) / .3) : 0, safe: !open, vx: open ? 7 : 0, vy: open ? -3 : 0 };
};
export function hatch(g, h, t) {
  const floor = HATCH.up;
  // the hole behind it glows
  poly(g, '#3a1512', -.16, .02, .06, .02, .06, floor - .28, -.16, floor - .28); if (h.k) poly(g, '#ff8a2e', -.12, .1, .05, .1, .05, floor - .34, -.12, floor - .34);
  if (h.open) for (let i = 0; i < 15; i++) {
    const a = (t * 2.2 + i / 15) % 1, r = .18 + a * .22, x = .1 + a * 1.1, y = floor - r - rnd(i * 3) * (.8 - r * .5);
    blob(g, i % 3 ? `rgba(${i % 2 ? '214,204,200' : '164,150,150'},${1 - a * .4})` : `rgba(255,122,38,${1 - a * .5})`, x, y, r, 7, i); if (i % 2) rect(g, '#ffd24a', x + .1, y - .2 - a * .2, .07, .07);
  }
  g.rotate(-h.a - Math.abs(Math.sin(t * 31)) * .16 * h.shake);
  poly(g, shade(RED, -.4), 0, 0, .2, .03, .2, HATCH.long, 0, HATCH.long); poly(g, '#e2503c', .07, .03, .2, .03, .2, HATCH.long, .07, HATCH.long);
  for (const y of [.18, HATCH.long - .2]) rect(g, '#ffd9a0', .1, y, .07, .07);
  line(g, STEEL, .07, .2, .5, .36, .56, .36, .82, .2, .88); blob(g, BRASS, 0, 0, .11, 7);
}
