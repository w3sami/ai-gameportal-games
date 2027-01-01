// The fountain in the west yard (house.js, FOUNTAIN): a round basin he wades in and a bowl on a stem over it. The water that runs over the bowl's edge
// falls on both sides as a stream he does not get through, so the trash between the streams is reached only by dropping through the bowl.
// It is drawn in two parts, he between them: drawFountain, and over his legs drawFountainFront. 0,0 is the middle of its foot.
import { on } from './events.js';
import { FOUNTAIN } from './house.js';
import { line, place, poly, ring } from './paint.js';

const { r: WIDE, rim: LOW, floor: FLOOR, bowl: { r: BOWL, up: HIGH } } = FOUNTAIN;
const STONE = ['#f0e9da', '#ddd5c6', '#c9c2b6', '#b4ada4', '#9b9590', '#827d7a'], DARK = '#6a6667', WATER = ['#2f7fb0', '#4aa8d6', '#8fd8f2', '#d9f6ff'];
const ROUND = .065; // how high a circle looks for its radius: he sees it a little from above
/** Where the fountain's water is that he is in, or null (splash.js): the height of its surface and its colours. */
export const fountainWater = (p) => (p.y > -FLOOR - .05 && p.y < .1 - FLOOR && Math.abs(p.x - FOUNTAIN.x) < WIDE ? { top: -LOW, colors: WATER.slice(1) } : null);
/** The same of the bowl, when he drops through it. */
export const bowlWater = (p) => (p.y > -HIGH - .1 && p.y < -HIGH + .6 && Math.abs(p.x - FOUNTAIN.x) < BOWL + .4 ? { top: -HIGH, colors: WATER.slice(1) } : null);
// as he drops through the bowl the fish spouts a gush: how long, in seconds, and when it began, null before the first picture of it
const GUSH = 1.5, FALL = 16; let gush;
on('gush', () => { gush = null; });

const disc = (g, c, x, y, r, n = 6) => poly(g, c, ...ring(n, r, .2).map((v, i) => v + (i % 2 ? y : x)));
/** An arc of the circle of radius r at height `up`, from angle a to b: 0 is right, a quarter turn the side towards us. */
const arc = (r, up, a, b, n = 14) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n).flatMap((v) => [Math.cos(v) * r, -up + Math.sin(v) * r * ROUND]);
const PI = Math.PI, oval = (g, c, r, up) => poly(g, c, ...arc(r, up, 0, PI * 2, 24));
/** The front half of a flat ring between two circles. */
const lip = (g, c, r, inner, up, low = 0) => { const back = arc(inner, up, PI, 0), pts = arc(r, up - low, 0, PI); poly(g, c, ...pts, ...back); };
/** A turned stone body seen from the side, cut in facets that go from light to dark. profile: [height, radius] from its foot up. */
function turned(g, profile, facets) {
  for (let k = 1; k < profile.length; k++) poly(g, STONE[3], ...arc(profile[k - 1][1], profile[k - 1][0], 0, PI), ...arc(profile[k][1], profile[k][0], PI, 0)); // no sky between the facets
  for (let i = 0; i < facets; i++) {
    const a = PI - PI * i / facets, b = PI - PI * (i + 1) / facets, at = ([up, r], v) => [Math.cos(v) * r, -up + Math.sin(v) * r * ROUND], c = Math.min(5, Math.floor(i / facets * 5) + i % 2);
    for (let k = 1; k < profile.length; k++) poly(g, STONE[Math.min(5, c + (profile[k][1] - profile[k - 1][1] > .2 ? 1 : 0))], ...at(profile[k - 1], a), ...at(profile[k], a), ...at(profile[k], b), ...at(profile[k - 1], b));
  }
}
const ripples = (g, r, up, t, n) => { for (let i = 0; i < n; i++) { const x = -r + (i + .5) * r * 2 / n + Math.sin(t * 1.3 + i * 2) * .16, y = -up + (i % 3 - 1) * r * ROUND * .4; line(g, WATER[i % 2 + 1], .035, x - .2, y, x + .2, y); } };
/** A stone fish on its tail that spouts water straight up, in a gush much more of it. */
function fish(g, t) {
  if (gush === null) gush = t;
  const age = t - gush, k = age >= 0 && age < GUSH ? Math.min(1, age * 9) * (1 - age / GUSH) : 0; // how strong the gush is now
  if (k) {
    const top = -1.5 - k * 1.05; poly(g, WATER[1], -.09, -.98, -.09 - k * .08, top * .7, -.04, top, .06, top - .1, .09 + k * .08, top * .7, .09, -.98);
  }
  if (age >= 0 && age < GUSH + 1) { // its drops fall all the way down to the basin
    for (let i = 0; i < 46; i++) { const a = age - i % 12 * .045; if (a < 0) continue; const v = (i * 7 % 23 / 11 - 1) * 2.6, y = -1.3 - (6 + i * 5 % 9 * .45) * a + FALL * a * a / 2; if (y < HIGH - LOW) disc(g, WATER[1 + i % 3], v * a, y, .06 + i % 4 * .022); }
  }
  for (let i = 0; i < 14; i++) { const a = (t * .9 + i / 14) % 1, d = i % 2 ? 1 : -1, x = d * a * (.35 + i % 3 * .14), y = -1.02 - 3.4 * a * (.92 - a); disc(g, WATER[1 + i % 3], x, y, .07 + .03 * (i % 2)); }
  poly(g, WATER[2], -.06, -.98, -.09, -1.5, 0, -1.72 - Math.sin(t * 9) * .05, .09, -1.5, .06, -.98);
  poly(g, STONE[3], -.3, 0, -.12, -.24, .12, -.24, .3, 0); poly(g, STONE[2], -.16, -.18, -.34, -.5, -.24, -.84, -.1, -1.02, .12, -1.02, .27, -.8, .32, -.46, .14, -.18); poly(g, STONE[0], -.16, -.18, -.34, -.5, -.24, -.84, -.1, -1.02, -.04, -.6);
  poly(g, STONE[4], .3, -.62, .56, -.72, .46, -.36, .3, -.4); disc(g, DARK, .08, -.8, .055);
}
/** The stream over one edge of the bowl: it bends out over the edge and falls, a little wider below. */
function stream(g, t, side) {
  const x = (v) => side * (BOWL + v), top = -HIGH - .02, low = -LOW + .02, sway = Math.sin(t * 5 + side) * .02;
  g.save(); g.globalAlpha *= .8; poly(g, WATER[1], x(-.3), top - .02, x(.02), top - .03, x(.13), top + .14, x(.17 + sway), top + .8, x(.2 - sway), low, x(-.2 + sway), low, x(-.15), top + .8, x(-.13), top + .22);
  g.globalAlpha *= .8; poly(g, WATER[2], x(-.1), top + .02, x(.05), top + .06, x(.08 + sway), top + .9, x(.06), low, x(-.05), low, x(-.03), top + .6); g.restore();
  for (let i = 0; i < 7; i++) { const k = (t * 1.5 + i * .29) % 1, from = top + .12 + k * k * (low - top - .5); line(g, WATER[3], .04, x(-.1 + i % 4 * .07), from, x(-.1 + i % 4 * .07), from + .2 + k * .2); }
  for (let i = 0; i < 8; i++) { const k = (t * 1.9 + i / 8) % 1, d = (i % 2 ? 1 : -1) * (.1 + i % 3 * .12); disc(g, WATER[2 + i % 2], x(d * (.6 + k * 1.6)), low - Math.sin(k * PI) * (.16 + i % 3 * .09), .06 * (1 - k * .5)); }
}
/** Behind him: the basin's inside, the stem, the bowl and the fish. */
export const drawFountain = (g, X, Y, S, t) => place(g, X(FOUNTAIN.x), Y(0), S, () => {
  oval(g, STONE[1], WIDE, LOW); oval(g, STONE[4], WIDE - .26, LOW); oval(g, WATER[0], WIDE - .3, LOW - .02); ripples(g, WIDE - .8, LOW, t, 9);
  turned(g, [[LOW - .02, .62], [LOW + .16, .56], [LOW + .3, .3], [LOW + .85, .22], [LOW + 1.1, .36], [LOW + 1.2, .36], [HIGH - .72, .24], [HIGH - .6, .3]], 5);
  turned(g, [[HIGH - .66, .34], [HIGH - .58, .8], [HIGH - .42, 1.25], [HIGH - .2, 1.62], [HIGH - .12, BOWL - .1], [HIGH - .1, BOWL], [HIGH, BOWL]], 9);
  oval(g, STONE[1], BOWL, HIGH); oval(g, WATER[0], BOWL - .16, HIGH); ripples(g, BOWL - .5, HIGH, t, 4);
  g.translate(0, -HIGH); fish(g, t);
});
/** Before him: the streams, the water round his legs and the basin's side. */
export const drawFountainFront = (g, X, Y, S, t) => place(g, X(FOUNTAIN.x), Y(0), S, () => {
  for (const side of [-1, 1]) stream(g, t, side);
  g.save(); g.globalAlpha *= .72; poly(g, WATER[0], ...arc(WIDE - .3, LOW - .02, 0, PI)); g.restore(); ripples(g, WIDE - 1, LOW - .1, t + 2, 7);
  turned(g, [[-.04, 2.9], [.14, 2.9], [.16, 2.6], [.34, 2.55], [.58, 3.05], [.8, 3.75], [LOW - .24, WIDE - .12], [LOW - .22, WIDE], [LOW, WIDE]], 13);
  lip(g, STONE[0], WIDE, WIDE - .26, LOW, .02);
});
