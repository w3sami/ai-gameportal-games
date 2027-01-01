// The lift's car. It is dark until the mains are on. No text: the lamps by its buttons
// tell the floor. The one for the top floor blows when he first tries to go there, and its
// wire sparks each time he tries again.
import { line, place, poly, rect, ring, rnd, shade } from './paint.js';
import { LIFT } from './house.js';
import { inCar } from './player.js';

const BRASS = '#d9a441', WOOD = '#8a4a2c', DARK = '#1d222b', H = 4;
const disc = (g, c, x, y, r, n = 9) => poly(g, c, ...ring(n, r, .2).map((v, i) => v + (i % 2 ? y : x)));

const LAMP = [2.39, -3.15], POP = 2.2, SPARK = .9, SMOKES = 10.5, WISP = 1; // the top button; seconds the wire sparks after the pop, and after a press
/** What is left of the top lamp: a hole and its wire, which jerks while it sparks. */
function blownLamp(g, { blown, sparked }) {
  const [x, y] = LAMP, long = blown === sparked ? POP : SPARK, live = Math.max(0, 1 - sparked / long), n = Math.floor(sparked * 22);
  const jerk = live && (rnd(n) - .5) * .16, tip = [x + .07 + jerk, y + .3];
  poly(g, '#4a3a34', x - .1, y - .06, x - .03, y + .1, x + .01, y + .02); line(g, '#c9543c', .045, x, y, x + .11, y + .1, ...tip);
  // each spark leaves a wisp of smoke that goes on when the wire is still
  const spark = (i) => ({ age: sparked - i / 16 * long * .8, life: .3 + rnd(i) * .25, at: (a) => [x + .07 + (rnd(i + 20) - .6) * 3 * a, y + .3 + (-1 - rnd(i + 40) * 1.6) * a + 5 * a * a] });
  const alpha = g.globalAlpha;
  for (let i = 0; i < 16; i++) {
    const { age, life, at } = spark(i), a = age - life * .6, k = a / WISP; if (k < 0 || k > 1) continue;
    const [wx, wy] = at(life * .6); g.globalAlpha = alpha * .45 * (1 - k) * Math.min(1, a * 8);
    for (const d of [0, .14]) disc(g, '#b9bec6', wx + Math.sin(a * 5 + i) * .06, wy - a * .75 - d, .05 + k * .1 - d * .15, 7);
  }
  g.globalAlpha = alpha;
  if (!live) return;
  // a flicker at the wire's end, and sparks that fly off it and fall
  if (rnd(n + 9) < .35 + live * .6) { disc(g, '#6fd4ff70', ...tip, .2 + rnd(n) * .12, 7); disc(g, '#f2fcff', ...tip, .08, 6); }
  for (let i = 0; i < 16; i++) {
    const { age, life, at } = spark(i); if (age < 0 || age > life) continue;
    line(g, i % 3 ? '#ffd23a' : '#fff6cf', .045, ...at(Math.max(0, age - .05)), ...at(age));
  }
}
/** The pop itself: a flash, glass, and a black cloud, after which the lamp smokes for SMOKES seconds, less and less. */
function pop(g, age) {
  const [x, y] = LAMP, alpha = g.globalAlpha;
  for (let i = 0; i < 12; i++) {
    const a = age - .05 - i * .09, k = a / (1.3 + rnd(i) * .7); if (k < 0 || k > 1) continue;
    g.globalAlpha = alpha * .8 * (1 - k) * Math.min(1, a * 8);
    disc(g, i % 3 ? '#15171c' : '#2c2f36', x - .1 + (rnd(i + 5) - .5) * .3 + Math.sin(a * 3 + i) * .16 * k, y - k * 1.9, .13 + k * .34, 8);
  }
  for (let i = Math.max(0, Math.floor((age - 3) / .11)); i * .11 < Math.min(age, SMOKES) - .6; i++) {
    const born = .6 + i * .11, a = age - born, left = 1 - born / (SMOKES + 1), k = a / (1.5 + rnd(i) * .7); if (k > 1) continue;
    g.globalAlpha = alpha * (.25 + .45 * left) * (1 - k) * Math.min(1, a * 6);
    disc(g, shade(i % 3 ? '#1d2026' : '#3a3e46', Math.min(.4, k)), x + (rnd(i + 5) - .5) * .1 + Math.sin(age * 1.3 + k * 4) * .22 * k, y - .05 - k * 1.7, .06 + k * (.12 + .16 * left), 8);
  }
  g.globalAlpha = alpha;
  if (age < .5) for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + .2, r = age * 2.4; rect(g, '#ffe37a', x + Math.cos(a) * r, y + Math.sin(a) * r + age * age * 5, .07, .05); }
  const f = 1 - age / .22; if (f <= 0) return;
  g.globalAlpha = alpha * f; disc(g, '#ffe37a90', x, y, 1.5 - f * .5, 12); poly(g, '#fffbe6', ...ring(16, .95).map((v, i) => v * (i % 4 < 2 ? 1 : .45) + (i % 2 ? y : x))); g.globalAlpha = alpha;
}
const WAKES = 1; // seconds in which all the lamps blink three times
const FOLDS = 6; // the slats of one gate; every second one hides behind its neighbour while the gate is open
/** The folding gates at the posts: at the sides when `shut` is 0, meeting in the middle when it is 1. */
function gates(g, on, shut) {
  const w = LIFT.w, brass = on ? BRASS : shade(BRASS, -.55), s = shut * shut * (3 - 2 * shut), out = .26 + (w / 2 - .16 - .26) * s;
  g.save(); g.beginPath(); g.rect(0, -H + .34, w, H - .34); g.clip(); // nothing over the roof or the floor
  for (const d of [0, 1]) for (let k = 0, was = 0; k <= FOLDS; k++) {
    const place = (d ? -out : out) * (k % 2 ? k - 1 + s : k) / FOLDS, x = (d ? w - .16 : .1) + place, v = x - place + was; was = place;
    rect(g, shade(brass, -.25), x, -H + .4, .06, H - .4);
    if (x !== v) for (let y = -3.3; y < -.4; y += .7) line(g, brass, .03, v + .03, y, x + .03, y + .35, v + .03, y + .7);
  }
  g.restore();
}
/** The car with 0,0 at the left end of its floor. `floor` counts the stops from the top. */
function car(g, { on, t, floor, moving, lift, front }) {
  const w = LIFT.w, dim = (c) => (on ? c : shade(c, -.55)), wood = dim(WOOD), brass = dim(BRASS), lx = w / 2;
  // yoke and pulley over the roof
  poly(g, dim('#59626a'), lx - .7, -H, lx - .12, -H - .5, lx + .12, -H - .5, lx + .7, -H); disc(g, dim('#aab4bd'), lx, -H - .42, .24); disc(g, DARK, lx, -H - .42, .09);
  // back wall: boards below, a mirror above
  rect(g, shade(wood, -.25), .14, -H + .3, w - .28, H - .3);
  for (let i = 0; i < 4; i++) { const x = .22 + i * .65; rect(g, wood, x, -1.42, .6, 1.3); rect(g, shade(wood, .18), x, -1.42, .6, .05); rect(g, shade(wood, .18), x, -1.42, .05, 1.3); }
  rect(g, brass, .14, -1.6, w - .28, .12); rect(g, shade(brass, .4), .14, -1.6, w - .28, .04);
  rect(g, brass, .3, -3.4, 1.62, 1.66); rect(g, on ? '#a9cdd6' : '#26323c', .37, -3.33, 1.48, 1.52);
  poly(g, on ? '#d9eef2' : '#33424e', .5, -1.81, 1.1, -3.33, 1.4, -3.33, .8, -1.81); poly(g, on ? '#d9eef2' : '#33424e', .98, -1.81, 1.58, -3.33, 1.68, -3.33, 1.08, -1.81);
  // the buttons, a lamp to each floor
  rect(g, brass, 2.12, -3.4, .54, 1.66); rect(g, shade(brass, -.45), 2.17, -3.35, .44, 1.56);
  const woke = t - lift.woke, blinks = woke >= 0 && woke < WAKES; // as the mains come on
  for (let i = 0; i < 4; i++) {
    const y = -3.15 + i * .39, here = on && (blinks ? woke / WAKES * 3 % 1 < .5 : i === floor && (!moving || Math.sin(t * 14) > 0));
    disc(g, DARK, 2.39, y, .16); if (i || lift.blown === undefined) disc(g, here ? '#ffe37a' : on ? '#a8791f' : '#4a3a34', 2.39, y, .12);
  }
  // the lamp, and its light over everything behind him
  rect(g, dim('#e6dcc4'), .14, -H + .3, w - .28, .14); poly(g, on ? '#fff6cf' : '#4b525c', lx - .5, -H + .44, lx + .5, -H + .44, lx + .34, -H + .62, lx - .34, -H + .62);
  if (on) { const l = g.createLinearGradient(0, -H + .5, 0, 0); l.addColorStop(0, '#fff0b480'); l.addColorStop(1, '#fff0b410'); poly(g, l, lx - .4, -H + .6, lx + .4, -H + .6, w - .2, 0, .2, 0); }
  if (!front) gates(g, on, lift.shut || 0);
  // posts, roof and floor
  for (const x of [0, w - .14]) { rect(g, dim('#2f6a62'), x, -H + .2, .14, H - .2); rect(g, dim('#58988c'), x, -H + .2, .045, H - .2); }
  rect(g, dim('#2f6a62'), -.02, -H, w + .04, .34); rect(g, dim('#58988c'), -.02, -H, w + .04, .07); rect(g, brass, -.02, -H + .28, w + .04, .06);
  rect(g, dim('#8b949e'), 0, 0, w, .3); rect(g, dim('#dfe5ea'), 0, 0, w, .07); for (let x = .15; x < w - .1; x += .3) rect(g, DARK, x, .15, .16, .06);
  if (lift.blown !== undefined) { blownLamp(g, lift); pop(g, lift.blown); }
}
/** The car alone, its lamps lit, for a picture of it: `blown` is how many seconds ago the top lamp blew, if it did. */
export const liftCar = (g, t, blown) => car(g, { on: true, t, floor: 0, moving: false, lift: { y: 0, shut: 0, blown, sparked: blown }, front: false });
/** Whether the gates are drawn in front of him by drawGates: while they move and he is in the car. */
const inFront = (lift, p) => lift.shut > 0 && inCar(p, lift);
/** X and Y turn tiles into pixels, S is a tile, p is Viljo. */
export function drawLift(g, X, Y, S, lift, on, t, p) {
  const { stops } = LIFT, floor = stops.reduce((a, y, i) => (Math.abs(y - lift.y) < Math.abs(stops[a] - lift.y) ? i : a), 0);
  // the cables up to the winch
  for (const d of [-.09, .05]) { g.fillStyle = '#20262d'; g.fillRect(X(LIFT.x + LIFT.w / 2 + d), Y(stops[0] - 11.5), S * .05, S * (lift.y - H - .4 - stops[0] + 11.5)); }
  place(g, X(LIFT.x), Y(lift.y), S, () => car(g, { on, t, floor, moving: lift.y !== lift.target, lift, front: inFront(lift, p) }));
}
/** The closing gates, drawn after Viljo, who is seen through them. */
export function drawGates(g, X, Y, S, lift, on, p) {
  if (inFront(lift, p)) place(g, X(LIFT.x), Y(lift.y), S, () => gates(g, on, lift.shut));
}
