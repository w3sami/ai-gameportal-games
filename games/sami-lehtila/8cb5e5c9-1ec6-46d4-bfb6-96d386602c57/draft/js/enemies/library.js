// library: the globe that has left its stand, the bust that wants silence, and a
// harmless bookworm
import { eyes, gaze, greyed, line, place, poly, rect, ring, shade, THINGS_GREY } from '../props.js';
import { BUST, CASE, MOUTH, PLINTH, WORM } from '../rooms/library-plan.js';

const TAU = Math.PI * 2;
const clamp = (k) => Math.max(0, Math.min(1, k));
const disc = (g, c, x, y, r, n = 10) => poly(g, c, ...ring(n, r, .2).map((v, i) => v + (i % 2 ? y : x)));

// ---- the globe rolls slowly from end to end of the great bookcase
const R = .62, LAP = 9, FROM = CASE.x + .8, FAR = CASE.w - 1.6; // LAP: seconds there and back
export const globeAt = (t) => {
  const k = t / LAP * TAU, x = FROM + FAR * (1 - Math.cos(k)) / 2;
  return { x, up: CASE.h + R, r: R, roll: (x - FROM) / R, vx: FAR * Math.sin(k) / 2 * TAU / LAP, vy: 0 };
};
const LANDS = [
  [-.5, -.3, -.3, -.52, -.02, -.5, .06, -.3, -.12, -.2, -.1, -.02, -.28, .06, -.36, -.12],
  [-.16, .12, .06, .1, .14, .28, .02, .56, -.1, .44],
  [.2, -.36, .44, -.42, .6, -.1, .5, .16, .34, .1, .3, -.1, .16, -.16],
  [.3, .3, .5, .28, .44, .46, .3, .46], [-.6, .16, -.42, .2, -.4, .38, -.54, .34],
];
export function globe(g, s, t) {
  place(g, 0, 0, 1, () => {
    disc(g, '#ffce4a', 0, 0, R + .03, 16); disc(g, '#2f86dc', 0, 0, R - .03, 16);
    g.save(); g.beginPath(); const rim = ring(16, R - .03, .2); for (let i = 0; i < 32; i += 2) g.lineTo(rim[i], rim[i + 1]); g.clip();
    LANDS.forEach((land, i) => { poly(g, i % 2 ? '#f0b13c' : '#4fbf4a', ...land); poly(g, i % 2 ? '#ffd577' : '#8ae06a', ...land.slice(0, 6)); });
    line(g, '#bfe4ff70', .025, -R, 0, R, 0);
    g.restore();
    // the pins it used to turn on
    for (const d of [-1, 1]) { rect(g, '#c98a1e', -.06, d * (R + .02) - .06, .12, .12); }
  }, s.roll);
  // the light stays where it is while the world turns
  g.save(); g.globalAlpha *= .28; poly(g, '#0c2550', R * .98, 0, R * .7, R * .7, 0, R * .98, -R * .7, R * .7, -.1, R * .55, R * .5, R * .2, R * .7, -R * .7); g.restore();
  g.save(); g.globalAlpha *= .5; poly(g, '#ffffff', -.42, -.22, -.24, -.42, -.12, -.46, -.32, -.2); g.restore();
  const lean = Math.max(-.12, Math.min(.12, s.vx * .04));
  place(g, lean, -.06, 1.8, () => eyes(g, [0, 0], 1));
  const jaw = .05 + Math.abs(Math.sin(t * 5)) * .04;
  poly(g, '#14294f', lean - .2, .24, lean + .2, .24, lean + .14, .26 + jaw * 2, lean - .14, .26 + jaw * 2); for (const x of [-.12, 0, .12]) poly(g, '#ffffff', lean + x - .05, .24, lean + x + .05, .24, lean + x, .24 + jaw * 1.3);
}

// ---- the bust listens to feet on the floor. Running fills its patience, standing still
// empties it. When it is full, the bust draws a breath and hushes to both sides. The mind:
// `now` holds where he was, when, and how full it is, 0..1; `puff` is when the breath began
const BREATH = .3, CALM = .5, SULK = 1.2; // seconds: the breath, from full to empty, harmless after a hush
const LOUD = 4, LOW = 1.9; // tiles a second that it hears; whoever is higher goes unheard
const ENDS = [2.6, 17.4], LIPS = .5; // how far the hush goes; where it starts from the middle
const lasts = (speed) => BREATH + (Math.max(BUST - ENDS[0], ENDS[1] - BUST) - LIPS) / speed;
export const attentive = ({ reach, patience, speed }) => (mind, him, t) => {
  if (mind?.puff !== undefined && t - mind.puff < lasts(speed) + SULK) return mind;
  const near = Math.abs(him.x - BUST) < reach && him.up > -.5 && him.up < LOW;
  const [x, last, full] = mind?.now ?? [him.x, t, 0], dt = t - last;
  if (dt <= 0) return mind ?? (near ? { now: [him.x, t, 0] } : undefined);
  const loud = near && Math.abs(him.x - x) / dt > LOUD, next = clamp(full + (loud ? dt / patience : -dt / CALM));
  if (next >= 1) return { puff: t, speed };
  return near || next > 0 ? { now: [him.x, t, next] } : undefined;
};
export function hushAt(t, mind) {
  const since = mind?.puff === undefined ? -1 : t - mind.puff, full = mind?.now?.[2] ?? 0, base = { x: BUST, up: 0, full, since, breath: since < 0 ? 0 : clamp(since / BREATH) };
  const far = since < BREATH ? 0 : LIPS + (since - BREATH) * mind.speed;
  const waves = far ? [-1, 1].filter((d) => BUST + d * far > ENDS[0] && BUST + d * far < ENDS[1]) : [];
  const phase = since < 0 ? (full > .05 ? 'listen' : 'quiet') : !far ? 'breath' : waves.length ? 'hush' : 'sulk';
  // it bears down on him from both sides, so no single speed tells its way
  if (!waves.length) return { ...base, phase, waves, far, safe: true, parts: [{ x: BUST, up: MOUTH, r: .3 }] };
  return { ...base, phase, waves, far, parts: waves.map((d) => ({ x: BUST + d * far, up: MOUTH, r: .42 })) };
}

// one wave of the hush, bulging to the right
const crescent = (g, c, x, r, thick) => {
  const out = [], back = [];
  for (let i = -3; i <= 3; i++) { const a = i / 3 * 1.05; out.push(x + Math.cos(a) * r - r, Math.sin(a) * r); back.unshift(x + Math.cos(a) * r * (1 - thick * (1 - Math.abs(i) / 3)) - r, Math.sin(a) * r); }
  poly(g, c, ...out, ...back);
};
const MARBLE = '#d9d4ea', PALE = '#fbf8ff', SHADOW = '#9c94bd';
export function bust(g, s, t) {
  const alive = s.since >= 0 && s.phase !== 'sulk' ? 1 : s.full, puff = s.phase === 'breath' ? s.breath : 0, hush = s.phase === 'hush';
  const shiver = Math.sin(t * 58) * .025 * (puff || s.full * .6);
  for (const d of s.waves) place(g, d * s.far, -MOUTH, 1, () => {
    for (const [x, r, a] of [[-.5, .3, .35], [-.24, .4, .6], [0, .5, 1]]) { g.save(); g.globalAlpha *= a; crescent(g, '#37b6d6', x + .3, r, .55); crescent(g, '#d8fbff', x + .3, r, .28); g.restore(); }
    for (let i = 0; i < 4; i++) { const k = (t * 3 + i * .25) % 1; rect(g, '#d8fbff', -.3 - k * .7, Math.sin(i * 4) * .26, .16 * (1 - k), .04); }
  }, 0, d);
  greyed(THINGS_GREY * (1 - clamp(alive * 2)), () => place(g, shiver, -PLINTH, 1 + puff * .05, () => {
    // shoulders in a toga, cut off as busts are
    poly(g, SHADOW, -.16, 0, .16, 0, .2, -.12, -.2, -.12);
    poly(g, SHADOW, -.2, -.1, .2, -.1, .5, -.3, .42, -.5, 0, -.56, -.42, -.5, -.5, -.3); poly(g, MARBLE, -.2, -.1, .02, -.1, .06, -.54, -.42, -.5, -.5, -.3);
    for (const k of [0, .1, .2]) line(g, SHADOW, .03, -.44 + k, -.44, -.1 + k, -.14);
    // head, with a wreath on a bald crown
    poly(g, SHADOW, -.3, -.6, -.36, -.86, -.28, -1.14, 0, -1.28, .28, -1.14, .36, -.86, .3, -.6, .12, -.42, -.12, -.42); poly(g, MARBLE, -.3, -.6, -.36, -.86, -.28, -1.14, 0, -1.28, .12, -1.23, .1, -.42, -.12, -.42); poly(g, PALE, -.27, -1.1, 0, -1.26, .06, -1.1, -.16, -1.02);
    for (const d of [-1, 1]) for (let i = 0; i < 4; i++) { const a = .25 + i * .36, x = d * Math.sin(a) * .36, y = -.92 - Math.cos(a) * .26; poly(g, i % 2 ? '#e0a82e' : '#ffce4a', x - d * .1, y - .03, x, y - .12, x + d * .1, y + .02, x, y + .05); }
    // cheeks fill with the breath
    for (const d of [-1, 1]) if (puff) disc(g, d < 0 ? '#ff9fb0' : '#e67c92', d * (.22 + puff * .07), -.6, .08 + puff * .09, 8);
    const beard = [-.3, -.6, -.2, -.62, 0, -.54, .2, -.62, .3, -.6, .2, -.3, .06, -.2, -.06, -.2, -.2, -.3];
    poly(g, shade(SHADOW, -.12), ...beard); poly(g, MARBLE, -.3, -.6, -.2, -.62, 0, -.54, 0, -.2, -.06, -.2, -.2, -.3); for (const x of [-.12, .1]) line(g, SHADOW, .025, x, -.48, x * .7, -.27);
    // the mouth is a small round o as it hushes
    disc(g, '#3a2f5c', 0, -.56, hush ? .085 : .04 + puff * .02, 8);
    poly(g, SHADOW, -.02, -.86, .08, -.66, -.06, -.66);
    if (alive > .04) place(g, 0, -.86, 1.5, () => eyes(g, [0, 0], clamp(alive * 1.3))); else for (const d of [-1, 1]) line(g, '#6d6590', .035, d * .15 - .08, -.87, d * .15, -.84, d * .15 + .08, -.87);
    // the finger comes to the lips as patience runs out
    const k = clamp(alive * 1.1), hx = .46 - .4 * k, hy = -.2 - .22 * k;
    line(g, SHADOW, .17, .4, -.26, .5 - .08 * k, -.1 - .06 * k, hx + .03, hy + .04); poly(g, MARBLE, hx - .1, hy + .1, hx - .11, hy - .06, hx + .08, hy - .08, hx + .12, hy + .08); poly(g, PALE, hx - .1, hy - .04, hx - .08, hy - .28, hx, hy - .3, hx + .01, hy - .04); for (const y of [0, .05]) line(g, SHADOW, .018, hx, hy + y, hx + .1, hy + y);
  }));
}

// ---- the bookworm looks up from what it is eating
const MEAL = 8;
export const wormAt = (t) => {
  const s = t % MEAL, out = clamp((s - 1) / .7) * clamp((7 - s) / .5);
  return { x: WORM[0], up: WORM[1], out, chew: s > 3.2 && s < 5.6 };
};
export function worm(g, s, t) {
  if (!s.out) return;
  g.beginPath(); g.rect(-.8, -1.2, 1.6, 1.2); g.clip();
  const y = .62 * (1 - s.out), sway = Math.sin(t * 1.7) * .05;
  for (const [i, x, up] of [[0, 0, .02], [1, .03, .18], [2, -.02 + sway, .34]]) { disc(g, i % 2 ? '#8fd14a' : '#6fb23a', x, y - up, .15, 8); disc(g, '#b9ea6c', x - .05, y - up - .04, .06, 6); }
  const hx = sway * 1.6, hy = y - .55 + (s.chew ? Math.abs(Math.sin(t * 11)) * .03 : 0);
  disc(g, '#6fb23a', hx, hy, .2, 9); disc(g, '#8fd14a', hx - .03, hy - .03, .16, 9);
  const [lx, ly] = gaze(g, hx, hy);
  for (const d of [-1, 1]) { disc(g, '#3a2a55', hx + d * .11, hy - .05, .115, 9); disc(g, '#f4fbff', hx + d * .11, hy - .05, .09, 9); disc(g, '#2a1d3a', hx + d * .11 + lx * .035, hy - .05 + ly * .035, .04, 6); }
  line(g, '#3a6a20', .03, hx - .06, hy + .1, hx, hy + (s.chew ? .15 : .13), hx + .06, hy + .1);
  // a corner of the page it is at
  if (s.chew) poly(g, '#fff3cf', hx + .05, hy + .08, hx + .3, hy + .02, hx + .34, hy + .2, hx + .1, hy + .22);
}
