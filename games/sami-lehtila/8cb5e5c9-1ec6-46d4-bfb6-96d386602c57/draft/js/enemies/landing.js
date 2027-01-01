// landing: what moves there, when and where, and how it looks. All of it keeps
// time to the waltz of the gramophone
import { along } from '../motion.js';
import { ballRow, eyes, line, place, poly, rect, ring, shade } from '../props.js';
import { BAR, BEAT, FLIGHTS, HORN, LANTERN, RAIL, RUG, TAU, TICKER } from '../rooms/landing-plan.js';

const clamp = (v) => Math.max(0, Math.min(1, v));
const smooth = (v) => { const k = clamp(v); return k * k * (3 - 2 * k); };

// ---- the wave in the rug: the horn blasts at the rug on the first beat of every bar,
// and the rug rises and rolls away along the floor. It dies out before the next blast.
// high: how high its crest is, pace: tiles a second
const HALF = 1.15, LEAN = .34, START = HORN[0] + .25;
export const waveAt = (high, pace) => (t) => {
  const s = t % BAR, left = (RUG[1] - START) / pace - s, size = left > 0 ? smooth(.25 + s * 1.9) * clamp(left / .3) : 0, c = START + Math.min(s * pace, RUG[1] - START), top = high * size;
  // narrow at the crest, which leans forward, and wide below it: at the share k of its height as wide as the rug below draws it
  const parts = [.22, .5, .75, .95].map((k) => ({ x: c + LEAN * size * k ** 1.5, up: 0, w: HALF * 4 / Math.PI * Math.acos(Math.sqrt(k)), h: Math.max(.1, top * k) }));
  return { x: 0, up: 0, c, size, top, parts, safe: size < .5, vx: pace };
};
// how the horn draws breath before a wave and what is left of the blast after it
export function breathAt(t) { const s = t % BAR; return { breath: smooth((s - BAR + .75) / .7), blast: clamp(1 - s / .4) }; }
const WEAVE = 64, DEEP = .24;
/** The whole rug, flat where the wave is not. Its far edge is on the floor line, its near edge DEEP below. */
export function rug(g, s, t) {
  const [from, to] = RUG, { breath } = breathAt(t), pts = [];
  for (let i = 0; i <= WEAVE; i++) {
    const x = from + (to - from) * i / WEAVE, u = (x - s.c) / HALF, k = Math.abs(u) < 1 ? Math.cos(u * Math.PI / 2) ** 2 : 0;
    // it trembles in front of the horn while that draws breath
    const near = clamp(1 - Math.abs(x - START) / 1.1), fear = breath * near * (.05 + .05 * Math.sin(t * 50 + x * 9));
    pts.push([x + LEAN * s.size * k ** 1.5, -s.top * k - fear, k]);
  }
  // the dark under it, with the eyes in there
  if (s.size > .02) {
    const under = pts.filter(([, , k], i) => k || pts[i + 1]?.[2] || pts[i - 1]?.[2]);
    poly(g, '#2a0d1c', ...under.flatMap(([x, y]) => [x, y + DEEP]), under.at(-1)[0], DEEP, under[0][0], DEEP);
    place(g, s.c + LEAN * s.size * .45, DEEP - s.top * .42, 1.9 * s.size, () => eyes(g, [0, 0], 1));
  }
  // the pile, a strip at a time: light where it faces the lamp, dark where it falls forward
  for (let i = 0; i < WEAVE; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], slope = (by - ay) / Math.max(.05, Math.abs(bx - ax)), lit = Math.max(-.3, Math.min(.3, -slope * .16));
    const band = (c, p, q) => poly(g, shade(c, lit), ax, ay + DEEP * p, bx + .01, by + DEEP * p, bx + .01, by + DEEP * q, ax, ay + DEEP * q);
    band(i < 2 || i >= WEAVE - 2 ? '#ffc93a' : '#e0304a', 0, 1);
    if (i >= 2 && i < WEAVE - 2) { band('#ffc93a', .12, .26); const m = i % 4; if (m === 1 || m === 2) band('#ffe9a0', .42, .72); else band('#8a1f6a', .42, .72); }
  }
  // the hem, as thick as the rug
  const hem = pts.flatMap(([x, y]) => [x, y + DEEP]);
  g.lineJoin = 'round'; line(g, '#8f1730', .13, ...hem); line(g, '#ffb03a', .06, ...hem.map((v, i) => i % 2 ? v - .03 : v));
  // tassels
  for (const [[x, y], d] of [[pts[0], -1], [pts[WEAVE], 1]]) for (let i = 0; i < 4; i++) { const h = y + DEEP * (i + .5) / 4; line(g, '#ffe9a0', .035, x, h, x + d * .2, h + .02 - y * .3); }
  // dust off the crest, and what the wave kicks up in front of it
  if (s.size > .3) for (let i = 0; i < 5; i++) {
    const q = (t * 1.7 + i * .2) % 1, x = s.c - .2 - q * 1.1 - i * .06, y = -s.top * (.75 - q * .35) - Math.sin(i * 2.4) * .18 - q * .2;
    g.save(); g.globalAlpha *= (1 - q) * .75; place(g, x, y, s.size, () => poly(g, i % 2 ? '#fff3c0' : '#e8c9a0', ...ring(6, .05 + q * .08))); g.restore();
  }
}
rug.rug = true; // is not seen from the room below (render.js)

// ---- the spring walks down the handrail end over end, a step to a beat, coils up at
// the foot of it, shivers and leaps back to the top. Its start is set so that
// a jump over a wave on the floor seldom ends in it
const STEPS = [[1.6, 0], [3.4, 0], [6.3, 1], [9.1, 2]].map(([x, i]) => [x, FLIGHTS[i][2] + RAIL]);
const COILS = 15, PITCH = .045, HOPS = STEPS.length - 1, ROUND = BEAT * 9, LEAP = BEAT * 5, LANDED = LEAP + 1.2;
// where coil i is, i counted from the one on top, and how far it has turned over
function coilAt(i, s) {
  if (s < HOPS * BEAT) {
    const n = Math.floor(s / BEAT), [ax, ah] = STEPS[n], [bx, bh] = STEPS[n + 1];
    // the top goes first and drags the rest along. Every step turns the stack over
    const f = smooth((s / BEAT - n - .06 - i / COILS * .36) / .5), from = ah + (COILS - 1 - i) * PITCH, to = bh + i * PITCH;
    return { x: ax + (bx - ax) * f, up: from + (to - from) * f + 4 * f * (1 - f) * (.75 + (ah - bh) * .22), turn: f * Math.PI, f };
  }
  const [ax, ah] = STEPS[HOPS], [bx, bh] = STEPS[0], high = (COILS - 1 - i) * PITCH;
  if (s < LEAP) return { x: ax, up: ah + high * (1 - .45 * smooth((s - LEAP + .7) / .5)), turn: 0, f: 0 };
  const f = clamp((s - LEAP - i * .016) / (LANDED - LEAP - .24));
  return { x: ax + (bx - ax) * f, up: ah + (bh - ah) * f + high + 4 * f * (1 - f) * 2.3, turn: Math.sin(f * Math.PI * 2) * .7, f };
}
export function springAt(t) {
  const s = (t + BEAT * 2) % ROUND, coils = Array.from({ length: COILS }, (_, i) => coilAt(i, s));
  // every step turns the stack over, so the colours change ends with it
  const step = Math.min(HOPS - 1, Math.floor(s / BEAT)), over = (Math.floor((t + BEAT * 2) / ROUND) * HOPS + step + (s >= HOPS * BEAT ? 1 : 0)) % 2 === 1;
  const walks = s < HOPS * BEAT, leaps = s >= LEAP && s < LANDED, warn = Math.max(clamp((s - LEAP + .9) / .8) * (s < LEAP), clamp((s - ROUND + .8) / .7));
  return {
    x: 0, up: 0, coils, over, rise: walks ? smooth((s / BEAT - step - .84) / .16) : 0, warn, walks, leaps, safe: !walks && !leaps, open: walks || leaps ? 1 : warn, vx: walks ? 4 : leaps ? -6 : 0, vy: walks ? 3 : 0,
    parts: coils.filter((_, i) => i % 2 === 0).flatMap(({ x, up, turn }) => { const u = Math.cos(turn) * .3, v = Math.sin(turn) * .3; return ballRow([x - u, up + .13 + v], [x + u, up + .13 - v], .17); }),
  };
}
const RAINBOW = ['#ff3b5c', '#ff7a1f', '#ffc81f', '#7ddc2e', '#19c6a4', '#2f9bff', '#9a5bff'];
export function spring(g, s, t) {
  const shake = s.warn * Math.sin(t * 64) * .05, { coils } = s;
  g.lineJoin = 'round'; g.lineCap = 'round';
  const color = (i) => RAINBOW[Math.floor((s.over ? COILS - 1 - i : i) / COILS * RAINBOW.length)];
  // the far half of every coil first, then the near half with its light
  for (const near of [false, true]) for (let i = COILS - 1; i >= 0; i--) {
    const c = coils[i], pts = [];
    for (let k = 0; k <= 7; k++) { const a = k / 7 * Math.PI; pts.push(Math.cos(a) * .44, Math.sin(a) * (near ? .13 : -.13)); }
    place(g, c.x + shake, -c.up - .13, 1, () => { line(g, near ? shade(color(i), -.3) : shade(color(i), -.5), .1, ...pts); if (near) line(g, color(i), .06, ...pts); if (near) line(g, shade(color(i), .6), .035, ...pts.slice(8, 14)); }, c.turn);
  }
  // it looks out from the half that goes first, and climbs to the new top before the next step
  const half = (key, from) => coils.slice(from, from + 8).reduce((sum, c) => sum + c[key], 0) / 8, mean = (key) => half(key, 0) + (half(key, COILS - 8) - half(key, 0)) * s.rise;
  place(g, mean('x') + shake, -mean('up') - .16, 1.7, () => eyes(g, [0, 0], s.open));
  g.lineCap = 'butt';
}

// ---- the moth goes round the lantern on a square-cornered path, and over its roof so
// low that one has to duck
const ORBIT = { wide: 1.8, high: 1.92, over: 1.94, period: BEAT * 6 };
export function mothAt(t) {
  const at = (q) => { const a = q / ORBIT.period * TAU, c = Math.cos(a), s = Math.sin(a), k = (c ** 4 + s ** 4) ** -.25; return [LANTERN.x + c * k * ORBIT.wide, LANTERN.top + ORBIT.over - ORBIT.high + s * k * ORBIT.high]; };
  const [x, up] = at(t), [x2, up2] = at(t + .02);
  const wide = (.72 + Math.sin(t * 24) * .28) * .95;
  return { x, up, parts: [{ x, up: up - .1, w: 1.8 * wide, h: .68 }, { x, up: up - .55, w: wide, h: .6 }], vx: (x2 - x) / .02, vy: (up - up2) / .02 };
}
export function moth(g, s, t) {
  const flap = Math.sin(t * 24), way = s.vx < 0 ? -1 : 1;
  g.rotate(clamp(Math.abs(s.vx) / 4) * way * .22); g.scale(.95, .95);
  for (const d of [-1, 1]) {
    g.save(); g.scale(d * (.72 + flap * .28), 1); g.rotate(-flap * .16);
    poly(g, '#8a1f6a', .06, .02, .5, .1, .62, .42, .34, .62, .08, .34); poly(g, '#d8469c', .06, .02, .5, .1, .5, .34, .28, .46, .08, .3);
    poly(g, '#a32a5e', .04, -.2, .5, -.66, .96, -.6, .9, -.12, .56, .16, .06, .1); poly(g, '#ff5f9e', .04, -.2, .5, -.66, .96, -.6, .72, -.2, .3, -.02); poly(g, '#ffb03a', .8, -.56, .96, -.6, .9, -.12, .78, -.04, .8, -.3);
    g.translate(.56, -.3); poly(g, '#ffe9a8', ...ring(7, .15)); poly(g, '#4a1450', ...ring(6, .08)); g.restore();
    line(g, '#ffe9a8', .045, d * .06, -.36, d * .16, -.6, d * .34, -.7); for (const k of [.2, .28]) line(g, '#ffe9a8', .03, d * k, -.62, d * (k + .02), -.74);
  }
  poly(g, '#6a3a8a', -.16, -.02, .16, -.02, .13, .36, 0, .56, -.13, .36); poly(g, '#a06ad0', -.16, -.02, 0, -.02, 0, .56, -.13, .36); for (const y of [.14, .28]) rect(g, '#f0c8ff', -.13, y, .26, .05);
  poly(g, '#f4dcff', -.22, -.08, -.14, -.02, -.08, .1, 0, .02, .08, .1, .14, -.02, .22, -.08, .14, -.2, -.14, -.2);
  poly(g, '#7d48a8', -.24, -.22, -.14, -.42, .14, -.42, .24, -.22, .12, -.06, -.12, -.06); poly(g, '#b586e0', -.24, -.22, -.14, -.42, .02, -.42, -.02, -.06, -.12, -.06);
  place(g, 0, -.24, 1.3, () => eyes(g, [0, 0], 1));
}

// ---- the arm of the metronome, there and back in four beats. size: 1 is its full size
export const armAt = (size) => (t) => {
  const { x, reach } = TICKER, pivot = TICKER.shelf + TICKER.pivot * size, k = t / (BEAT * 4) * TAU, a = Math.sin(k) * reach, part = (far, r) => ({ x: x + Math.sin(a) * far * size, up: pivot + Math.cos(a) * far * size, r: r * size });
  return { x, up: pivot, a, size, speed: Math.cos(k), edge: Math.abs(Math.sin(k)), parts: [...[.2, .32, .44, .56, .68, .8].map((far) => part(far, .08)), part(1.3, .43), part(1.8, .1), part(1.95, .1), part(2.08, .08)] };
};
export function arm(g, s) {
  const { long } = TICKER, way = Math.sign(s.speed);
  g.scale(s.size, s.size);
  // the sweep behind it
  if (Math.abs(s.speed) > .4) for (const [r, o] of [[1.9, '70'], [1.5, '4c'], [1.1, '30']]) { g.strokeStyle = '#ffffff' + o; g.lineWidth = .07; const a = s.a - TAU / 4, b = a - way * Math.abs(s.speed) * .42; g.beginPath(); g.arc(0, 0, r, Math.min(a, b), Math.max(a, b)); g.stroke(); }
  // a click at either end
  if (s.edge > .96) for (const a of [-.2, 0, .2]) { const b = s.a + a, k = long + .12; line(g, '#ffe37a', .055, Math.sin(b) * k, -Math.cos(b) * k, Math.sin(b) * (k + .2), -Math.cos(b) * (k + .2)); }
  g.rotate(s.a);
  rect(g, '#7d8b98', -.055, -long, .11, long + .2); rect(g, '#f2f7fb', -.055, -long, .045, long + .2); poly(g, '#ff3b4a', -.1, -long + .1, 0, -long - .2, .1, -long + .1); poly(g, '#ff9a90', -.1, -long + .1, 0, -long - .2, 0, -long + .1);
  g.save(); g.translate(0, -1.3); g.scale(1.05, 1.05);
  poly(g, '#a3141f', -.42, -.28, .42, -.28, .32, .34, -.32, .34); poly(g, '#f0323c', -.42, -.28, .2, -.28, .1, .34, -.32, .34); poly(g, '#ff7d74', -.42, -.28, .42, -.28, .38, -.2, -.38, -.2);
  poly(g, '#ffce4a', -.33, .22, .33, .22, .32, .34, -.32, .34); eyesOn(g); g.restore();
  poly(g, '#ffce4a', ...ring(8, .13)); poly(g, '#fff0b0', ...ring(6, .06));
}
const eyesOn = (g) => place(g, 0, .02, 1.75, () => eyes(g, [0, 0], 1));
