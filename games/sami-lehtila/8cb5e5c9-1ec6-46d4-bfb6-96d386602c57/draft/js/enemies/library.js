// library: the globe that has left its stand, the librarian who wants silence, and a
// harmless bookworm that gives hints
import { eyes, gaze, greyed, line, place, poly, rect, ring, shade } from '../props.js';
import { bear } from '../furniture/nursery.js';
import { remote, urinal } from '../furniture/toilet.js';
import { television } from '../furniture/tv-room.js';
import { batteries } from '../quest.js';
import { CASE, WORM } from '../rooms/library-plan.js';
import { FIGURES, block } from '../rooms/nursery-plan.js';
import { TUBE } from '../rooms/tv-room-plan.js';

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
    disc(g, '#d6f1ff', 0, 0, R + .03, 16); disc(g, '#2f86dc', 0, 0, R - .03, 16);
    g.save(); g.beginPath(); const rim = ring(16, R - .03, .2); for (let i = 0; i < 32; i += 2) g.lineTo(rim[i], rim[i + 1]); g.clip();
    LANDS.forEach((land, i) => { poly(g, i % 2 ? '#f0b13c' : '#4fbf4a', ...land); poly(g, i % 2 ? '#ffd577' : '#8ae06a', ...land.slice(0, 6)); });
    line(g, '#bfe4ff70', .025, -R, 0, R, 0);
    g.restore();
    // the pins it used to turn on
    for (const d of [-1, 1]) { rect(g, '#7f9db5', -.06, d * (R + .02) - .06, .12, .12); }
  }, s.roll);
  // the light stays where it is while the world turns
  g.save(); g.globalAlpha *= .28; poly(g, '#0c2550', R * .98, 0, R * .7, R * .7, 0, R * .98, -R * .7, R * .7, -.1, R * .55, R * .5, R * .2, R * .7, -R * .7); g.restore();
  g.save(); g.globalAlpha *= .5; poly(g, '#ffffff', -.42, -.22, -.24, -.42, -.12, -.46, -.32, -.2); g.restore();
  const lean = Math.max(-.12, Math.min(.12, s.vx * .04));
  place(g, lean, -.06, 1.8, () => eyes(g, [0, 0], 1));
  const jaw = .05 + Math.abs(Math.sin(t * 5)) * .04;
  poly(g, '#14294f', lean - .2, .24, lean + .2, .24, lean + .14, .26 + jaw * 2, lean - .14, .26 + jaw * 2); for (const x of [-.12, 0, .12]) poly(g, '#ffffff', lean + x - .05, .24, lean + x + .05, .24, lean + x, .24 + jaw * 1.3);
}

// ---- the librarian is a marble bust that has left its plinth. It floats from place to
// place in the whole room and listens. Steps fill its patience, `patience` seconds of them in a row, and
// standing still empties it; a fall of more than `quiet` tiles fills it at once. Then it draws a
// breath and goes for him, faster and faster for as long as he is heard. When he is silent it
// stops to listen, gives up and floats back to its round. The mind: `mode`, `puff` when the
// breath began, and `now`: where it is, the time, how full its patience is and how fast it
// comes, how long he has been silent, then his x and height, the level he last stood on, the
// top of his leap, whether he is in the air, and the seconds the finger still stays on the lips
const BREATH = .45, CALM = .5, HOP = .3; // seconds: the breath, from full patience to empty; HOP: how much of it a landing takes
const LOUD = 4, FASTEST = 12, EDGE = [2.6, 17.4]; // tiles a second: what it hears, the most it reaches. EDGE: by the doors he is left alone
const GIVE_UP = 1.1, BRAKE = 1.5, HUSHED = 1.6; // seconds it stops to listen before it leaves; BRAKE: how it slows down meanwhile; HUSHED: seconds the finger stays on the lips after the hunt
// The round: it picks a place in the room, sways over there, draws the gentleman's eight (the
// reading room) a third as wide and as high half to one and a half times, and picks the next.
// The places come from each ninth of the room in a random order, then again in another. All
// of it is drawn once from SEED, so that where it is depends on the time only
const NINTHS = [[4.8, 15.2], [3.2, 9.1]], EIGHT = [2.17, 1.43], LOWEST = 1.92, ROUNDS = 5, SEED = 20251; // NINTHS: where the middle of an eight may be; LOWEST: over one who crouches
const SWAY = .75, SWING = 1.5, SOFT = .3; // SWAY: tiles aside on the way, SWING: seconds for one sway; SOFT: seconds over which corners are rounded
/** lap: seconds for one eight, fly: tiles a second on the way, size: of the eight, 1 as said above. */
export const patrolAt = (lap, fly, size) => {
  let seed = SEED; const random = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; };
  const [wide, tall] = EIGHT.map((v) => v * size), stops = [];
  for (let n = 0; n < ROUNDS; n++) {
    const left = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    while (left.length) {
      const [cell] = left.splice(Math.floor(random() * left.length), 1), at = ([a, b], i) => a + (b - a) * clamp(i / 2 + (random() - .5) * .35);
      stops.push({ x: at(NINTHS[0], cell % 3), up: at(NINTHS[1], Math.floor(cell / 3)), turns: .5 + random(), side: random() < .5 ? 1 : -1, rise: random() < .5 ? 1 : -1 });
    }
  }
  const eight = (s, v) => { const half = Math.floor(v * 2), k = v * 2 - half; return [s.x + s.side * (half % 2 ? -1 : 1) * wide * Math.sin(k * Math.PI), s.up + s.rise * tall * Math.sin(k * TAU)]; };
  let round = 0;
  stops.forEach((s, i) => {
    s.to = stops[(i + 1) % stops.length]; s.from = eight(s, s.turns); s.stay = s.turns * lap; s.start = round;
    s.far = Math.hypot(s.to.x - s.from[0], s.to.up - s.from[1]); s.way = Math.max(.6, s.far / fly); round += s.stay + s.way;
  });
  const raw = (t) => {
    const u = ((t % round) + round) % round, s = stops.findLast((q) => q.start <= u), v = u - s.start;
    if (v < s.stay) return eight(s, v / lap);
    const f = (v - s.stay) / s.way, dx = s.to.x - s.from[0], dup = s.to.up - s.from[1], aside = SWAY * Math.sin((v - s.stay) / SWING * TAU) * Math.min(1, f * 5, (1 - f) * 5) / (s.far || 1);
    return [s.from[0] + dx * f - dup * aside, s.from[1] + dup * f + dx * aside];
  };
  return (t) => { let x = 0, up = 0; for (let i = -3; i <= 3; i++) { const q = raw(t + i / 3 * SOFT); x += q[0] / 7; up += q[1] / 7; } return [Math.max(EDGE[0], Math.min(EDGE[1], x)), Math.max(LOWEST, Math.min(10.6, up))]; };
};
/** own: patience (s), quiet (tiles), leaps (whether a fall is counted from the top of a leap),
 *  speed and more (tiles a second, and how much more each second), after (seconds it still comes when he is silent), way: patrolAt(…), home: tiles a second back to it. */
export const listening = ({ patience, quiet, leaps, speed, more, after, way, home }) => (mind, him, t) => {
  if (him.x < 0 || him.x > 20 || him.up < -.5 || him.up > 11.5) {
    if (!mind || mind.mode === 'round') return undefined;
  }
  const [x, up, last, full0, fast0, silent0, hx, hup, level0, top0, air0, hush0] = mind?.now ?? [...way(t), t, 0, speed, 0, him.x, him.up, him.up, him.up, false, 0];
  const dt = Math.min(.1, t - last);
  if (dt <= 0) return mind ?? { mode: 'round', now: [x, up, t, 0, speed, 0, him.x, him.up, him.up, him.up, false, 0] };
  // what he sounds like
  const here = him.x > 0 && him.x < 20 && him.up < 11.5, air = Math.abs(him.up - hup) > .002, top = air ? Math.max(top0, him.up) : him.up;
  const landed = air0 && !air, crash = landed && (leaps ? Math.max(top0, level0) : level0) - him.up > quiet, step = !air && Math.abs(him.x - hx) / dt > LOUD;
  const level = air ? level0 : him.up, heard = here && (crash || step), silent = !here ? 9 : heard || (air && silent0 < after) ? 0 : silent0 + dt;
  const full = !here ? 0 : crash ? 1 : clamp(full0 + (landed ? HOP : 0) + (step ? dt / patience : air ? 0 : -dt / CALM));
  const go = (mode, [nx, nup], f, fast, extra) => ({ mode, ...extra, now: [nx, nup, t, f, fast, silent, him.x, him.up, level, top, air, mode === 'hunt' || mode === 'breath' ? HUSHED : Math.max(0, hush0 - dt)], go: [(nx - x) / dt, (nup - up) / dt] });
  const toward = ([tx, tup], v) => { const dx = tx - x, dup = tup - up, far = Math.hypot(dx, dup), k = far > .01 ? Math.min(1, v * dt / far) : 0; return [x + dx * k, up + dup * k]; };
  const mode = mind?.mode ?? 'round';
  if (mode === 'breath') return t - mind.puff < BREATH ? go('breath', [x, up], 1, speed, { puff: mind.puff }) : go('hunt', [x, up], 1, speed);
  if (mode === 'hunt') {
    if (silent > after + GIVE_UP) return go('back', [x, up], 0, speed);
    if (silent > after) return go('hunt', [x, up], 1, Math.max(speed, fast0 - BRAKE * dt));
    const fast = Math.min(FASTEST, fast0 + more * dt);
    return go('hunt', toward([Math.max(EDGE[0], Math.min(EDGE[1], him.x)), Math.min(10.6, him.up + .75)], fast), 1, fast);
  }
  if (full >= 1) return go('breath', [x, up], 1, speed, { puff: t });
  if (mode === 'back') { const to = way(t), at = toward(to, home); return Math.hypot(at[0] - to[0], at[1] - to[1]) < .15 ? go('round', to, full, speed) : go('back', at, full, speed); }
  return go('round', way(t), full, speed);
};
export const librarianAt = (way, speed, after) => (t, mind) => {
  const mode = mind?.mode ?? 'round', [x, up] = mind?.now ?? way(t), full = mind?.now[3] ?? 0, fast = mind?.now[4] ?? speed, silent = mind?.now[5] ?? 0, [nx, nup] = way(t + .05), [ox, oup] = way(t);
  const [vx, vup] = mind?.go ?? [(nx - ox) / .05, (nup - oup) / .05], angry = mode === 'hunt' || mode === 'breath';
  return { x, up, parts: [{ x, up: up + .23, r: .46 }, { x, up: up - .35, w: 1, h: .45 }, { x, up: up - .56, w: .6, h: .3 }], mode, phase: mode, full, vx, vy: -vup, listens: mode === 'hunt' && silent > after, hushing: clamp((mind?.now[11] ?? 0) / .4), breath: mode === 'breath' ? clamp((t - mind.puff) / BREATH) : 0, angry, rage: angry ? clamp((fast - speed) / 6) : 0 };
};

// all of plaster, the wreath and the glasses too
const PLASTER = '#e9e5dc', PALE = '#fffdf7', SHADOW = '#b9b2a8', DEEP = '#7d766e';
export function librarian(g, s, t) {
  const alive = s.angry ? 1 : .4 + s.full * .6, puff = s.breath, hush = s.mode === 'hunt' && !s.listens, shiver = Math.sin(t * 58) * .03 * (puff || (s.angry ? 0 : s.full * .6));
  // the wake it leaves
  if (s.mode === 'hunt' && !s.listens) for (const i of [3, 2, 1]) { g.save(); g.globalAlpha *= .1 * (4 - i); g.translate(-s.vx * .05 * i, -s.vy * .05 * i); poly(g, SHADOW, -.5, .36, -.42, .14, -.3, -.5, 0, -.64, .3, -.5, .42, .14, .5, .36, .2, .56, -.2, .56); g.restore(); }
  g.translate(shiver, Math.sin(t * 2.4) * .06); g.rotate(Math.max(-.25, Math.min(.25, s.vx * .03)) + Math.sin(t * 4.2) * (s.angry ? .03 : .09));
  // broken off below, with chips of plaster that float along
  for (const [i, x] of [[0, -.22], [1, .02], [2, .24]]) { const y = .74 + Math.sin(t * 3 + i * 2) * .06, k = .07 - i * .012; poly(g, i % 2 ? PLASTER : SHADOW, x - k, y, x, y - k, x + k, y, x, y + k); }
  place(g, 0, .62, 1 + puff * .06, () => {
    // shoulders in a toga, cut off as busts are
    poly(g, SHADOW, -.16, 0, .16, 0, .2, -.12, -.2, -.12);
    poly(g, SHADOW, -.2, -.1, .2, -.1, .5, -.3, .42, -.5, 0, -.56, -.42, -.5, -.5, -.3); poly(g, PLASTER, -.2, -.1, .02, -.1, .06, -.54, -.42, -.5, -.5, -.3);
    for (const k of [0, .1, .2]) line(g, SHADOW, .03, -.44 + k, -.44, -.1 + k, -.14);
    // head, with a wreath on a bald crown
    poly(g, SHADOW, -.3, -.6, -.36, -.86, -.28, -1.14, 0, -1.28, .28, -1.14, .36, -.86, .3, -.6, .12, -.42, -.12, -.42); poly(g, PLASTER, -.3, -.6, -.36, -.86, -.28, -1.14, 0, -1.28, .12, -1.23, .1, -.42, -.12, -.42); poly(g, PALE, -.27, -1.1, 0, -1.26, .06, -1.1, -.16, -1.02);
    for (const d of [-1, 1]) for (let i = 0; i < 4; i++) { const a = .25 + i * .36, x = d * Math.sin(a) * .36, y = -.92 - Math.cos(a) * .26; poly(g, i % 2 ? SHADOW : PALE, x - d * .1, y - .03, x, y - .12, x + d * .1, y + .02, x, y + .05); line(g, DEEP, .014, x - d * .08, y - .02, x + d * .08, y + .01); }
    // cheeks fill with the breath
    for (const d of [-1, 1]) if (puff) disc(g, d < 0 ? PALE : PLASTER, d * (.22 + puff * .07), -.6, .08 + puff * .09, 8);
    const beard = [-.3, -.6, -.2, -.62, 0, -.54, .2, -.62, .3, -.6, .2, -.3, .06, -.2, -.06, -.2, -.2, -.3];
    poly(g, shade(SHADOW, -.12), ...beard); poly(g, PLASTER, -.3, -.6, -.2, -.62, 0, -.54, 0, -.2, -.06, -.2, -.2, -.3); for (const x of [-.12, .1]) line(g, SHADOW, .025, x, -.48, x * .7, -.27);
    // the mouth is a small round o as it hushes
    disc(g, '#4a443f', 0, -.56, hush ? .085 : .04 + puff * .02, 8);
    poly(g, SHADOW, -.02, -.86, .08, -.66, -.06, -.66);
    place(g, 0, -.86, 1.55, () => eyes(g, [0, 0], alive));
    // reading glasses on a cord
    for (const d of [-1, 1]) { g.strokeStyle = SHADOW; g.lineWidth = .06; g.beginPath(); ring(10, .17).forEach((v, i, a) => { if (!(i % 2)) g.lineTo(v + d * .17, a[i + 1] - .85); }); g.closePath(); g.stroke(); line(g, SHADOW, .035, d * .33, -.84, d * .4, -.6, d * .3, -.42); }
    // it cracks the more the faster it comes
    for (const [from, ...way] of [[.08, .12, -1.2, .06, -1.08, .14, -1, .1, -.96], [.3, -.42, -.46, -.3, -.4, -.33, -.3, -.2, -.24], [.5, .3, -.72, .2, -.66, .23, -.56, .14, -.5], [.75, -.3, -.98, -.2, -1.06, -.22, -1.14]]) if (s.rage > from) line(g, DEEP, .026, ...way);
    // the finger comes to the lips as patience runs out, and stay there a while after the hunt
    const k = Math.max(s.hushing, clamp(s.full * 1.2)), hx = .46 - .4 * k, hy = -.2 - .22 * k;
    line(g, SHADOW, .17, .4, -.26, .5 - .08 * k, -.1 - .06 * k, hx + .03, hy + .04); poly(g, PLASTER, hx - .1, hy + .1, hx - .11, hy - .06, hx + .08, hy - .08, hx + .12, hy + .08); poly(g, PALE, hx - .1, hy - .04, hx - .08, hy - .28, hx, hy - .3, hx + .01, hy - .04); for (const y of [0, .05]) line(g, SHADOW, .018, hx, hy + y, hx + .1, hy + y);
  });
}

// ---- the bookworm looks up from what it is eating, and at once when he comes beside it. Then it tells
// in a bubble, by pictures, what the television needs next. Which of them is the first depends
// on the clock, so that he who has had to flee comes back to another of them
const MEAL = 8, PEEK = .3; // seconds: between its looks, to come up for him
const BESIDE = { side: 2, from: 4.5, to: 8.8 }; // tiles: from the shelf under it to the top of the case
/** The mind's `now`: the last moment, how far it is up for him 0..1, and when he came. */
export const beside = (mind, him, t) => {
  const near = Math.abs(him.x - WORM[0]) < BESIDE.side && him.up > BESIDE.from && him.up < BESIDE.to;
  if (!mind && !near) return undefined;
  const [last, up, since] = mind?.now ?? [t, 0, t], out = clamp(up + (near ? 1 : -1) * Math.max(0, t - last) / PEEK);
  return near || out ? { now: [t, out, up ? since : t] } : undefined;
};
const HINTS = { remote: [theRemote, whereIsIt], batteries: [someToy, which, newBatteries], code: [theTelevision] };
const OPENS = .5, CLOSES = .35; // seconds a bubble takes to come and to go
/** The bubble at time t for who came at `since`: { picture, open 0..1, closing, way: which of WAYS }, `picture` null for the three dots.
 *  Null between two bubbles, undefined when there is nothing to tell. waits, shown: seconds the dots and a picture stay, gap: between two bubbles. */
export function slide(t, since, done, { waits, shown, gap }) {
  const need = Object.keys(HINTS).find((id) => !done?.has(id)); if (!need) return undefined;
  const moves = OPENS + CLOSES, dotted = moves + waits + gap, round = dotted + moves + shown + gap, u = t - since - PEEK; if (u < 0) return null;
  const n = Math.floor(u / round), v = u - n * round, late = v >= dotted, w = late ? v - dotted : v, stays = OPENS + (late ? shown : waits);
  if (w >= stays + CLOSES) return null;
  const first = Math.floor(since * 1.7);
  return { picture: late ? HINTS[need][(first + n) % HINTS[need].length] : null, closing: w > stays, open: w > stays ? 1 - (w - stays) / CLOSES : Math.min(1, w / OPENS), way: (first + n * 2 + late) % WAYS.length };
}
export function bookworm(g, f, t, done, mind) {
  const s = t % MEAL, [, up, since] = mind?.now ?? [0, 0, 0], said = up ? slide(t, since, done, f) : undefined;
  greyed(0, () => {
    g.save(); worm(g, Math.max(up, clamp((s - 1) / .7) * clamp((7 - s) / .5)), !up && s > 3.2 && s < 5.6, !!said, t); g.restore();
    if (said) bubble(g, up, t, said);
  });
}
function worm(g, out, chews, talks, t) {
  if (!out) return;
  g.beginPath(); g.rect(-.8, -1.2, 1.6, 1.2); g.clip();
  const y = .62 * (1 - out), sway = Math.sin(t * 1.7) * .05;
  for (const [i, x, up] of [[0, 0, .02], [1, .03, .18], [2, -.02 + sway, .34]]) { disc(g, i % 2 ? '#8fd14a' : '#6fb23a', x, y - up, .15, 8); disc(g, '#b9ea6c', x - .05, y - up - .04, .06, 6); }
  const hx = sway * 1.6, hy = y - .55 + (chews ? Math.abs(Math.sin(t * 11)) * .03 : 0);
  disc(g, '#6fb23a', hx, hy, .2, 9); disc(g, '#8fd14a', hx - .03, hy - .03, .16, 9);
  const [lx, ly] = gaze(g, hx, hy);
  for (const d of [-1, 1]) { disc(g, '#3a2a55', hx + d * .11, hy - .05, .115, 9); disc(g, '#f4fbff', hx + d * .11, hy - .05, .09, 9); disc(g, '#2a1d3a', hx + d * .11 + lx * .035, hy - .05 + ly * .035, .04, 6); }
  if (talks) disc(g, '#2f5419', hx, hy + .12, .03 + Math.abs(Math.sin(t * 8)) * .03, 7);
  else line(g, '#3a6a20', .03, hx - .06, hy + .1, hx, hy + (chews ? .15 : .13), hx + .06, hy + .1);
  // a corner of the page it is at
  if (chews) poly(g, '#fff3cf', hx + .05, hy + .08, hx + .3, hy + .02, hx + .34, hy + .2, hx + .1, hy + .22);
}
// ---- what it says. The bubble is on the wall beside the case, clear of the globe and the books; its pictures are about 0,0
const BUBBLE = { x: 2.5, y: -1.55, w: 1.2, h: .86, small: .84 }; // its middle seen from the worm, half its size, and the scale of its pictures
const TIP = [.6, -.68]; // where its tail ends, beside the worm's mouth
const over = (k) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2; // comes a little too far and back
/** How a bubble comes, k 0..1, about the tip of its tail: [turn, how wide, how high]. It goes the same way back. */
const WAYS = [
  (k) => [0, over(k), over(k)], // pops up
  (k) => [(1 - over(k)) * 1.5, clamp(k * 1.6), clamp(k * 1.6)], // swings up from below
  (k) => [0, over(clamp(k * 1.7)), .12 * clamp(k * 4) + .88 * over(clamp(k * 1.7 - .7))], // a flat strip that swells
  (k) => [Math.sin(k * Math.PI * 4) * .22 * (1 - k), clamp(k * 2.2), clamp(k * 2.2)], // shakes itself still
];
function bubble(g, up, t, { picture, open, closing, way }) {
  const { x, y, w, h, small } = BUBBLE, [turn, wide, high] = WAYS[way](closing ? open * open * (3 - 2 * open) : open), breath = Math.sin(t * 2.2) * .02;
  if (wide * up < .01 || high * up < .01) return;
  g.save(); g.translate(...TIP); g.rotate(turn); g.scale(wide * up, high * up); g.translate(-TIP[0], -TIP[1]);
  for (const [color, m] of [['#8fa6bd', .055], ['#fbfcff', 0]]) {
    g.fillStyle = color; g.beginPath(); // the tail comes out of its lower corner and bends to the worm
    g.moveTo(TIP[0] - m * 1.6, TIP[1]); g.quadraticCurveTo(1.12, -.78 - m, x - 1 - m, y + .22); g.lineTo(x - .72 + m, y + .72); g.quadraticCurveTo(1.32 + m, -.62 + m, TIP[0] - m * 1.6, TIP[1]); g.fill();
    g.beginPath(); g.roundRect(x - w - m - breath, y - h - m + breath, (w + m + breath) * 2, (h + m - breath) * 2, .66 + m); g.fill();
  }
  place(g, x, y, small, () => (picture ?? dots)(g, t));
  g.restore();
}
function dots(g, t) { for (const i of [0, 1, 2]) disc(g, '#5b6f86', (i - 1) * .5, -Math.max(0, Math.sin(t * 9 - i * .9)) * .16, .15, 14); }
function theRemote(g) { place(g, -.15, 2.4, 1.6, () => remote(g, 0, false)); }
function whereIsIt(g) {
  rect(g, '#5fa9bf', -.98, -.88, 1.96, 1.76); for (let i = 0; i < 20; i++) rect(g, i % 3 ? '#8fcbdb' : '#a9dbe7', -.96 + i % 5 * .39, -.86 + Math.floor(i / 5) * .435, .36, .405);
  place(g, -.39, .88, .82, () => urinal(g, { w: .95, h: 2.05 }));
}
function theTelevision(g) { place(g, -.09, .8, .5, () => { rect(g, '#7fd0ee', -TUBE.w / 2, -TUBE.up - TUBE.h / 2, TUBE.w, TUBE.h); television(g, 0, true, () => ({ s: 5, show: 'football', end: 99 })); }); }
function someToy(g) {
  place(g, -.6, .74, .88, () => bear(g));
  for (const [c, x, y, turn, i] of [['#2f8fe0', .3, .47, 0, 0], ['#35b04a', .26, -.06, .14, 2]]) place(g, x, y, 1, () => block(g, c, .52, FIGURES[i]), turn);
  disc(g, '#ffce4a', .86, .47, .26, 14); poly(g, '#e8323f', .61, .42, 1.11, .42, 1.11, .53, .61, .53);
}
function which(g, t) {
  place(g, 0, 0, 1.5, () => { line(g, '#e0762f', .16, -.26, -.24, -.2, -.42, 0, -.5, .2, -.42, .25, -.22, .12, -.05, .01, .06, 0, .2); disc(g, '#e0762f', 0, .42, .1, 10); }, Math.sin(t * 4) * .1);
}
function newBatteries(g) { place(g, 0, 1.2, 2, () => batteries(g)); }
