// upstairs-toilet: what moves there, when and where, and how it looks
import { along } from '../motion.js';
import { ballRow, eyes, line, place, poly, rect, ring, shade } from '../props.js';
import { DRAIN, MID, NOZZLE, RACK, RIM, RUN, SEAT, TAU, disc, potAt } from '../rooms/upstairs-toilet-plan.js';

const WOOD = '#b5562a';
const WATER = ['#1f7fd0', '#46b4f5', '#c9f0ff'];
const clamp = (v) => Math.max(0, Math.min(1, v));
const smooth = (v) => { const k = clamp(v); return k * k * (3 - 2 * k); };
const bigEyes = (g, x, y, size, open) => place(g, x, y, size, () => eyes(g, [0, 0], open));
/** Adds the speed of a path to it, so that a hit throws the body the right way. */
const moving = (at) => (t) => { const a = at(t), b = at(t + .02); return { ...a, vx: (b.x - a.x) / .02, vy: (a.up - b.up) / .02 }; };

// ---- the lid: stands up against the cistern with its mouth open, shivers and claps
// down three times. Only the clapping hurts; shut, it is a seat like any other
const TALL = 1.8;
export function lidAt(t) {
  const p = potAt(t);
  // from a little over the rim, so that it does not reach the head of one who stands on the step before it; round shoulders
  const h = Math.max(.25, TALL * p.k) - .1, low = RIM + .1;
  return { ...p, x: MID, up: RIM, parts: h < .4 ? [{ x: MID, up: low, w: SEAT, h }] : [{ x: MID, up: low, w: SEAT, h: h * .6 }, { x: MID, up: low + h * .55, w: SEAT * .76, h: h * .45 }], safe: p.phase !== 'clap' || p.s > .82, vy: p.phase === 'clap' ? 9 : 0 };
}
export function lid(g, p, t) {
  const tense = p.phase === 'gape' ? clamp(p.f * 2 - .9) : p.phase === 'rest' ? clamp(p.f * 4 - 3) * .5 : 0, m = SEAT / 2;
  g.translate(Math.sin(t * 70) * .05 * tense, 0);
  if (p.k < .12) { // shut: seen from its edge, and it rattles while the water runs
    const wet = p.phase === 'run' || p.phase === 'suck' ? Math.abs(Math.sin(t * 31)) * .05 : 0; g.translate(0, -wet);
    poly(g, shade(WOOD, -.35), -m, .02, -m + .08, -.14, m - .08, -.14, m, .02); poly(g, WOOD, -m, -.04, -m + .1, -.17, m - .1, -.17, m, -.04); poly(g, shade(WOOD, .35), -m + .06, -.11, -m + .12, -.17, m - .12, -.17, m - .06, -.11);
    if (p.phase === 'clap') for (const s of [-1, 1]) for (const a of [.1, .5]) line(g, '#fff6c8', .06, s * (m + .1), -.1 - a * .3, s * (m + .35), -.2 - a * .8);
    if (tense) bigEyes(g, 0, -.2, 1.5, tense);
    return;
  }
  const h = TALL * p.k, oval = (r, c) => poly(g, c, -m * r, 0, -m * r * .98, -h * .5 * r, -m * r * .7, -h * .87 * r, -m * r * .3, -h * r, m * r * .3, -h * r, m * r * .7, -h * .87 * r, m * r * .98, -h * .5 * r, m * r, 0);
  oval(1, shade(WOOD, -.35)); oval(.93, WOOD); poly(g, shade(WOOD, .25), -m * .9, 0, -m * .88, -h * .46, -m * .64, -h * .8, -m * .28, -h * .92, 0, -h * .92, -m * .4, 0);
  // the mouth between the lid and the bowl, with a row of teeth in each
  poly(g, '#3a0f1f', -m * .8, .02, -m * .72, -h * .34, -m * .3, -h * .42, m * .3, -h * .42, m * .72, -h * .34, m * .8, .02); poly(g, '#ff5c7a', -.42, .02, -.28, -h * .15, .34, -h * .14, .5, .02);
  for (let i = 0; i < 7; i++) { const x = -m * .7 + i * m * .2; poly(g, '#fff', x, -h * (.36 + .05 * (1 - Math.abs(i - 3) / 3)), x + m * .2, -h * (.36 + .05 * (1 - Math.abs(i - 3) / 3)), x + m * .1, -h * .2); }
  for (let i = 0; i < 6; i++) { const x = -m * .66 + i * m * .22; poly(g, '#fff', x, .02, x + m * .2, .02, x + m * .1, -h * .13); }
  g.save(); g.translate(0, -h * .64); g.scale(2.3, 2.3 * Math.max(.4, p.k)); eyes(g, [0, 0], 1); g.restore();
  if (p.phase === 'clap') for (const s of [-1, 1]) line(g, '#ffffff90', .06, s * (m + .12), -h - .5, s * (m + .12), -h - .05);
}

// ---- the flush: a wave runs from the bowl down the steps and along the floor, and goes
// round in the drain, which sucks everything near into itself
const WAY = [[0, MID + 1.05, 2.2], [.12, MID + 1.6, .9], [.24, MID + 2.7, .9], [.32, MID + 3.1, .45], [.4, MID + 3.6, .45], [.48, MID + 4.1, 0], [1, DRAIN, 0]];
const way = (f, k) => along(f, WAY.map((p) => [p[0], p[k]]));
export const waveAt = moving((t) => {
  const p = potAt(t);
  if (p.phase === 'run') { const x = way(p.f, 1), up = way(p.f, 2); return { ...p, x, up, parts: [{ x: x - .02, up, w: 1.32, h: .5 }, { x: x + .05, up: up + .45, w: .98, h: .66 }], safe: p.f < .1 }; }
  if (p.phase === 'suck') { const size = clamp((1 - p.f) / .3) * clamp(.4 + p.f * 5); return { ...p, size, x: DRAIN, up: 0, parts: [{ x: DRAIN, up: 0, w: 1.15 * size, h: .42 * size }, { x: DRAIN, up: .38 * size, w: 2 * size, h: .55 * size }], safe: size < .4 }; }
  return { ...p, x: MID + 1.2, up: 1.7, w: 1, h: .4, safe: true };
});
export function wave(g, p, t) {
  const w = (n) => Math.sin(t * 24 + n * 2.1) * .05;
  if (p.phase === 'run') {
    // what trails behind it, down the steps
    const tail = Array.from({ length: 15 }, (_, i) => Math.max(0, p.f - .5 + i / 28)), X = (f) => way(f, 1) - way(p.f, 1), Y = (f) => way(p.f, 2) - way(f, 2);
    for (const [c, thick] of [[WATER[0], .42], [WATER[1], .3], [WATER[2], .1]]) poly(g, c, ...tail.flatMap((f, i) => [X(f), Y(f) - thick * (.35 + i / 21) + w(i)]), ...[...tail].reverse().flatMap((f) => [X(f) - .1, Y(f) + (c === WATER[2] ? -.05 : .03)]));
    poly(g, WATER[0], -.72, .02, -.62, -.5 + w(0), -.3, -1 + w(1), .16, -1.16 + w(2), .52, -.98, .66, -.7, .38, -.78, .3, -.55, .5, -.24, .68, .02);
    poly(g, WATER[1], -.55, .02, -.46, -.46 + w(0), -.2, -.88, .14, -1.02, .3, -.9, .12, -.66, .14, -.3, .34, .02);
    poly(g, WATER[2], -.3, -1 + w(1), .16, -1.16 + w(2), .52, -.98, .66, -.7, .48, -.86, .14, -1.02, -.2, -.88);
    for (let i = 0; i < 4; i++) { const a = (t * 2.6 + i * .27) % 1; disc(g, i % 2 ? WATER[2] : '#fff', .5 + a * .4, -.85 - Math.sin(a * 3) * .4 + a * .5, .07 * (1 - a * .5), 6); }
    for (let i = 0; i < 4; i++) disc(g, '#fff', -.5 + i * .34, -.05 + w(i), .13, 7);
    bigEyes(g, -.02, -.58, 1.6, 1);
    return;
  }
  if (p.phase !== 'suck') return;
  const k = p.size;
  // the whirl: rings that shrink into the grating, turning
  for (let i = 0; i < 5; i++) {
    const r = (1.05 - i * .2) * k, y = -.62 * k + i * .15 * k; g.save(); g.translate(Math.sin(t * 15 - i) * .06, y); g.scale(1, .3);
    disc(g, i % 2 ? WATER[1] : WATER[0], 0, 0, r, 12, t * 12 + i); const a = t * 14 + i * 1.3; g.lineCap = 'round'; g.strokeStyle = WATER[2]; g.lineWidth = .12 * k; g.beginPath(); g.arc(0, 0, r * .85, a, a + 1.9); g.stroke(); g.restore();
  }
  if (k > .3) bigEyes(g, Math.cos(t * 8) * .25 * k, -.72 * k, 1.5 * k, 1);
}
/** Scraps of paper and bubbles that the drain pulls in from both sides. */
export const suctionAt = (t) => ({ x: DRAIN, up: 0, ...potAt(t) });
export function suction(g, p, t) {
  const late = p.phase === 'run' ? p.s / RUN * .35 : p.phase === 'suck' ? .35 + p.f * .65 : 0;
  if (!late) return;
  [[-1.9, 0, '#f1eef6'], [2.1, .2, '#f7a8c4'], [-1.4, .32, '#bfe9ff'], [1.6, .4, '#f1eef6'], [2.5, .1, '#bfe9ff']].forEach(([from, wait, c], i) => {
    const f = clamp((late - wait * .6) / (.95 - wait * .6)), x = from * (1 - f * f), y = -.12 - Math.sin(f * Math.PI) * (.35 + i % 3 * .22) + f * .2;
    if (f >= 1) return;
    if (c === '#bfe9ff') { disc(g, c, x, y, .1, 8); disc(g, '#fff', x - .03, y - .03, .035, 5); } else place(g, x, y, 1 - f * .5, () => poly(g, c, -.17, -.12, .14, -.15, .18, .1, -.13, .14), t * 5 + i + f * 9);
    if (f > .1) line(g, '#ffffff80', .035, x + Math.sign(from) * .22, y, x + Math.sign(from) * (.3 + f * .4), y - .03);
  });
}

// ---- the air freshener: shakes itself, presses its own cap and lets out a cloud that
// swells as it drifts towards the throne
const SHAKE = .9, PRESS = .35, DRIFT = 2.5, FAR = 4;
const spray = (t, rest) => { const s = t % (rest + SHAKE + DRIFT) - rest; return { shake: s > 0 && s < SHAKE ? s / SHAKE : 0, press: s >= SHAKE && s < SHAKE + PRESS, s: s - SHAKE }; };
export const canAt = (rest) => (t) => ({ x: NOZZLE[0] - .5, up: NOZZLE[1] - 1.05, ...spray(t, rest) });
export function can(g, p, t) {
  g.rotate(Math.sin(t * 48) * .13 * p.shake); g.translate(0, -Math.abs(Math.sin(t * 26)) * .14 * p.shake);
  poly(g, '#6a2fa0', -.34, 0, -.36, -.78, .36, -.78, .34, 0); poly(g, '#a35be0', -.34, 0, -.36, -.78, .1, -.78, .08, 0); poly(g, '#d3a3ff', -.28, -.04, -.29, -.74, -.18, -.74, -.17, -.04);
  rect(g, '#f4f0ff', -.35, -.24, .7, .1); for (let i = 0; i < 5; i++) disc(g, '#ff8cc8', -.16 + i * .09, -.19, .045, 5);
  poly(g, '#d9dfe8', -.36, -.78, -.2, -.92, .2, -.92, .36, -.78); const low = p.press ? .08 : 0;
  rect(g, '#ff4f9a', -.14, -1.12 + low, .3, .22); rect(g, '#ff9cc8', -.14, -1.12 + low, .3, .07); rect(g, '#5b1f3a', .16, -1.07 + low, .06, .07);
  bigEyes(g, 0, -.5, 1.5, p.shake || p.press ? 1 : .55);
  if (p.press) for (const a of [-.2, 0, .2]) line(g, '#ffd0ea', .05, .3, -1.02, .75, -1.02 + a);
}
const PUFFS = [[.05, 0, 1], [-.62, .12, .75], [.55, -.08, .7]];
export const cloudAt = (rest) => (t) => {
  const { s } = spray(t, rest), f = clamp(s / DRIFT), r = .3 + .42 * smooth(f * 1.8), on = s > 0 && s < DRIFT;
  const x = NOZZLE[0] + .5 + FAR * (1 - (1 - f) ** 1.5), up = NOZZLE[1] + .1 + Math.sin(f * 4) * .3;
  return { x, up, f, r0: r, on, vx: FAR / DRIFT, vy: 0, safe: !on || f > .86, parts: PUFFS.map(([a, b, k]) => ({ x: x + a * r * 1.2, up: up + b, r: r * k * 1.04 })) };
};
export function cloud(g, p, t) {
  if (!p.on) return;
  g.globalAlpha *= clamp((1 - p.f) / .16);
  const r = p.r0, puff = (c, k, dx, dy) => { for (const [i, [a, b, s]] of [...PUFFS, [-.15, .42, .6], [.3, -.42, .55]].entries()) disc(g, c, a * r * 1.2 + dx, -b * (i > 2 ? r : 1) + dy + Math.sin(t * 3 + i) * .04, r * s * k, 9, t * .7 + i); };
  puff('#a8418f', 1.06, .03, .06); puff('#ee7cc6', .96, 0, 0); puff('#ffc4e6', .55, -r * .2, -r * .28);
  // it smells of flowers, very strongly
  for (let i = 0; i < 3; i++) { const a = t * 1.3 + i * TAU / 3, x = Math.cos(a) * r * 1.55, y = Math.sin(a) * r * 1.05; for (let n = 0; n < 5; n++) disc(g, '#fff6a8', x + Math.cos(n / 5 * TAU + a) * .1, y + Math.sin(n / 5 * TAU + a) * .1, .07, 6); disc(g, '#ff8a2e', x, y, .06, 6); }
  bigEyes(g, r * .1, -r * .05, 1.1 + r * 1.3, 1);
}

// ---- a wooden seat that has come loose: rolls to the steps and back, and at each end
// falls over and spins like a coin
const ROLL = 1.25, SPIN = 1.5, ENDS = [2.9, 5.45], BIG = .66;
export const ringAt = (t) => {
  const n = Math.floor(t / (ROLL + SPIN)), s = t - n * (ROLL + SPIN), [a, b] = n % 2 ? [ENDS[1], ENDS[0]] : ENDS, dir = Math.sign(b - a);
  if (s < ROLL) { const f = s / ROLL, x = a + (b - a) * f; return { x, up: BIG, r: BIG, vx: (b - a) / ROLL, dir, flat: 1, turn: (x - ENDS[0]) / BIG }; }
  const f = (s - ROLL) / SPIN, flat = f < .3 ? 1 - .82 * f / .3 : f < .75 ? .18 : .18 + .82 * smooth((f - .75) / .25);
  return { x: b, up: BIG * flat, r: BIG * .8, safe: true, dir: f < .75 ? dir : -dir, flat, f, turn: (b - ENDS[0]) / BIG };
};
export function seatRing(g, p, t) {
  const down = p.flat < .95, wobble = down ? Math.sin(t * 34) * .16 * (1 - p.f * .6) * (p.f < .75 ? 1 : 0) : 0;
  if (!down) for (const y of [-.3, 0, .3]) line(g, '#ffffff80', .05, -p.dir * (BIG + .12), y, -p.dir * (BIG + .5 - Math.abs(y)), y);
  g.save(); g.rotate(wobble); g.scale(1, Math.max(.2, p.flat));
  g.save(); g.rotate(p.turn);
  const hoop = (c, out, inn, dx = 0) => { g.fillStyle = c; g.beginPath(); const o = ring(14, out), i = ring(14, inn); for (let k = 0; k < o.length; k += 2) g.lineTo(o[k], o[k + 1]); g.closePath(); for (let k = i.length - 2; k >= 0; k -= 2) k === i.length - 2 ? g.moveTo(i[k] + dx, i[k + 1]) : g.lineTo(i[k] + dx, i[k + 1]); g.closePath(); g.fill(); };
  for (const x of [-.22, .1]) rect(g, '#ffd24a', x, -BIG - .06, .13, .2);
  hoop('#8a3512', BIG, BIG * .5); hoop('#e8762c', BIG * .93, BIG * .56); hoop('#ffb066', BIG * .88, BIG * .76);
  g.restore(); g.restore();
  bigEyes(g, 0, down ? -.02 : 0, 1.35, clamp(p.flat * 1.4));
}

// ---- the magazine: sleeps on the rack, wakes and flaps a round between the throne and the paper rope
const DOZE = 1.7, STIR = .6, LEGS = [[0, RACK.x + .7, RACK.h + .05], [.14, 13.5, 4.1], [.32, 13.1, 6.4], [.47, 13.6, 7.9], [.6, 14.9, 8], [.74, 15.7, 6.6], [.88, 15.3, 4.3], [1, RACK.x + .7, RACK.h + .05]];
// a smooth curve through the points
const curve = (f, k) => { const i = Math.min(LEGS.length - 2, LEGS.findLastIndex((l) => l[0] <= f)), q = (n) => LEGS[Math.max(0, Math.min(LEGS.length - 1, n))], a = q(i), b = q(i + 1), u = (f - a[0]) / (b[0] - a[0]), m = (n) => (q(n + 1)[k] - q(n - 1)[k]) / (q(n + 1)[0] - q(n - 1)[0]) * (b[0] - a[0]); return a[k] * (1 + 2 * u) * (1 - u) ** 2 + m(i) * u * (1 - u) ** 2 + b[k] * u * u * (3 - 2 * u) + m(i + 1) * u * u * (u - 1); };
const flapOf = (p, t) => (p.flying ? Math.sin(t * 17) : p.awake ? Math.sin(t * 40) * .15 - .25 : -.3), tiltOf = (p) => (p.flying ? Math.max(-.5, Math.min(.5, p.vx * .08)) : 0);
const flight = (fly) => moving((t) => {
  const s = t % (DOZE + STIR + fly) - DOZE - STIR, f = clamp(s / fly);
  return { x: curve(f, 1), up: curve(f, 2), safe: s < 0 || f > .95, awake: s < 0 ? clamp((s + STIR) / .25) : 1, flying: s >= 0 };
});
export const paperAt = (fly) => {
  const at = flight(fly);
  return (t) => {
    const p = at(t), beat = flapOf(p, t), a = tiltOf(p), turn = (u, v) => [p.x + u * Math.cos(a) + v * Math.sin(a), p.up + .3 + v * Math.cos(a) - u * Math.sin(a)], wing = 1 - Math.abs(beat) * .2, [x, up] = turn(0, .12);
    return { ...p, parts: [{ x, up, r: .3 }, ...[-1, 1].flatMap((s) => ballRow(turn(s * .25, .14 + beat * .17), turn(s * (.84 * wing - .23), .14 + beat * .4), .25))] };
  };
};
export function paper(g, p, t) {
  const beatNow = flapOf(p, t), tilt = tiltOf(p);
  g.translate(0, -.3); g.rotate(tilt);
  for (const s of [-1, 1]) {
    const x = s * .82 * (1 - Math.abs(beatNow) * .2), y = -beatNow * .55;
    poly(g, '#8c1f3c', 0, .16, x * 1.04, y + .22, x * 1.04, y - .4, 0, -.38); poly(g, s < 0 ? '#ffffff' : '#dcd8ee', 0, .08, x, y + .12, x, y - .42, 0, -.42);
    rect(g, s < 0 ? '#ffcf3d' : '#39b9d8', Math.min(x * .3, x * .82), y * .6 - .3, Math.abs(x) * .5, .22);
    for (const k of [.02, .1]) line(g, '#6c6690', .035, x * .22, y * .3 - .05 + k, x * .85, y * .88 - .05 + k);
  }
  poly(g, '#ff3d63', -.24, .2, -.26, -.44, .26, -.44, .24, .2); poly(g, '#ff8296', -.24, .2, -.26, -.44, -.06, -.44, -.06, .2); bigEyes(g, 0, -.16, 1.35, p.awake);
  if (p.awake) for (let i = 0; i < 3; i++) poly(g, '#fff', -.17 + i * .12, .04, -.06 + i * .12, .04, -.115 + i * .12, .14);
}
