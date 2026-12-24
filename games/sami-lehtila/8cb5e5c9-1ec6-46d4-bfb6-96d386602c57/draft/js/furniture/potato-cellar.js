// potato cellar: the furniture drawn for it
import { line, place, poly, rect, rnd, shade } from '../props.js';
import { BOARDS, DARK, GROWS, IRON, JUTE, LANDS, RAMP, SOIL, SPUD, WOOD, blob } from '../rooms/potato-cellar-plan.js';

// ---- the wall: field stones laid in clay, with the roots of the garden hanging through the ceiling
export function wall(g, w, h) {
  rect(g, '#57401f', 0, -h, w, h);
  for (let r = 0; r * .98 < h; r++) for (let x = -rnd(r) * 1.2, i = 0; x < w; i++) {
    const s = r * 19 + i * 3.7, a = 1.1 + rnd(s) * .9, y = -r * .98 - .05, c = shade(['#7a5a2c', '#84642f', '#6c5a2a', '#7f5730'][Math.floor(rnd(s + 2) * 4)], (rnd(s + 1) - .5) * .12), l = Math.max(.02, x + .05), e = Math.min(w - .02, x + a - .05);
    if (e - l > .3) { poly(g, c, l + .12, y, l, y - .3, l + .06, y - .74, l + .24, y - .88, e - .2, y - .88, e, y - .66, e, y - .2, e - .14, y); poly(g, shade(c, .09), l + .06, y - .74, l + .24, y - .88, e - .2, y - .88, e - .34, y - .74, l + .28, y - .68, l + .14, y - .4); }
    x += a;
  }
  // an air vent up in the wall, night behind its bars
  rect(g, '#a08a58', 11.6, -10.5, 2, 1.3); rect(g, '#1f2a4c', 11.75, -10.35, 1.7, 1); blob(g, '#dfe3cf', 12.9, -9.95, .2, 9); for (const x of [12.15, 12.6, 13.05]) rect(g, '#35322a', x, -10.35, .07, 1);
  // damp earth at the foot
  poly(g, '#3a2a1c', 0, 0, 0, -.6, 1.6, -.45, 3.2, -.75, 5.5, -.4, 8, -.7, 10.4, -.45, 13, -.8, 15.4, -.42, 18, -.72, w, -.5, w, 0);
  // soil and roots under the ceiling
  poly(g, '#3a2a1c', 0, -h, w, -h, w, -h + .7, 18.2, -h + .45, 16, -h + .8, 13.5, -h + .5, 11, -h + .75, 8, -h + .45, 5, -h + .8, 2.4, -h + .5, 0, -h + .8);
  for (let i = 0; i < 15; i++) { const x = .6 + i * 1.33 + rnd(i) * .5, l = .5 + rnd(i + 9) * 1.1, y = -h + .4; line(g, i % 3 ? '#8a7350' : '#a08a62', .05, x, y, x + .1, y + l * .4, x - .08, y + l * .75, x + .05, y + l); line(g, '#8a7350', .03, x + .08, y + l * .4, x + .26, y + l * .62); }
}
/** Loose soil along the floor, which the beetroot swims in. */
export function soil(g, { w }) {
  const top = []; for (let x = 0, i = 0; x <= w; x += .5, i++) top.push(x, x && x < w ? -.06 - rnd(i) * .1 : 0);
  poly(g, SOIL, ...top); for (let i = 0; i < 30; i++) blob(g, i % 3 ? '#7d5434' : '#3f2817', .3 + rnd(i) * (w - .6), -.02 - rnd(i + 5) * .05, .05 + rnd(i + 3) * .04, 5, i);
}
export const potato = (g, x, y, r, n) => place(g, x, y, r, () => { const c = shade(SPUD, (rnd(n) - .5) * .25); poly(g, shade(c, -.35), -1.1, .1, -.8, -.6, 0, -.85, .85, -.55, 1.1, .15, .7, .75, -.3, .8, -.9, .6); poly(g, c, -.95, .05, -.7, -.52, 0, -.74, .7, -.45, .75, .1, .3, .5, -.5, .55); poly(g, shade(c, .3), -.75, -.1, -.55, -.48, 0, -.62, .25, -.5, -.3, -.25); blob(g, shade(c, -.5), .4, .1, .1, 5); blob(g, shade(c, -.5), -.35, .35, .09, 5); }, rnd(n + 4) * 3);
export function bin(g, { w, h, seed }) {
  rect(g, '#22160e', .05, -h + .1, w - .1, h - .1);
  for (let r = 0; r < 3; r++) for (let i = 0; i < (w - .75) / .42; i++) { const y = -BOARDS + .1 - r * .27; if (y > -h + .5) potato(g, .34 + i * .42 + (r % 2) * .2, y, .25, seed + r * 11 + i); }
  for (let i = 0; i < 2; i++) { const y = -BOARDS + i * .475; rect(g, DARK, 0, y, w, .475); rect(g, shade(WOOD, -.08 - i * .06), 0, y + .02, w, .42); rect(g, shade(WOOD, .22), 0, y + .02, w, .06); line(g, shade(WOOD, -.35), .03, w * .2, y + .26, w * .45, y + .22, w * .7, y + .27); }
  for (const x of [0, w - .22]) { rect(g, shade(WOOD, -.3), x, -h, .22, h); rect(g, WOOD, x, -h, .08, h); for (const y of [-.7, -.24]) blob(g, IRON, x + .11, y, .05, 6); }
  rect(g, DARK, -.05, -h + .1, w + .1, .12); rect(g, '#d0a060', -.1, -h, w + .2, .13); rect(g, '#ecc58a', -.1, -h, w + .2, .045);
}
/** The wheelbarrow: it squats when the big potato lands in it. */
export function barrow(g, { w, h, round }, t) {
  const s = t % round - LANDS, hit = s > 0 && s < .6 ? Math.sin(s * 26) * .12 * Math.exp(-s * 6) : 0, y = -h + hit;
  // wheel, legs and handles
  line(g, shade(WOOD, -.3), .13, .3, -.42, w * .6, -.75, w + .95, y + .35); line(g, WOOD, .06, .3, -.45, w * .6, -.79, w + .95, y + .31); rect(g, '#7a2f28', w + .75, y + .24, .34, .16);
  line(g, IRON, .12, w - .45, -.7, w - .3, -.04, w - .05, -.04);
  blob(g, '#23211f', .3, -.42, .42, 12); blob(g, '#8a8f8c', .3, -.42, .28, 12); for (const a of [0, 1.05, 2.1]) line(g, '#23211f', .05, .3 - Math.cos(a) * .27, -.42 - Math.sin(a) * .27, .3 + Math.cos(a) * .27, -.42 + Math.sin(a) * .27);
  // what became of the earlier ones
  poly(g, '#d8bd72', .15, y + .14, .5, y - .04, 1, y + .03, 1.5, y - .05, w - .2, y + .14);
  const c = '#4f8a63'; poly(g, shade(c, -.35), 0, y, w, y, w - .42, -.5, .62, -.5); poly(g, c, 0, y, w * .72, y, w * .62, -.5, .62, -.5); poly(g, shade(c, .25), .1, y + .1, w * .5, y + .1, w * .46, y + .35, .3, y + .35);
  rect(g, shade(c, -.5), -.04, y + .06, w + .08, .07); rect(g, shade(c, .5), -.06, y, w + .12, .09); poly(g, '#a8603a', 1.5, -.9, 1.75, -1, 1.9, -.75, 1.6, -.6);
}
const sack = (g, x, y, w, h, c) => place(g, x, y, 1, () => {
  poly(g, shade(c, -.35), .08, 0, -.04, -h * .4, .06, -h + .08, .2, -h, w - .2, -h, w - .06, -h + .08, w + .04, -h * .4, w - .08, 0); poly(g, c, .08, 0, -.02, -h * .4, .08, -h + .08, .2, -h, w * .7, -h, w * .62, -h * .5, w * .7, 0); poly(g, shade(c, .25), .1, -h * .45, .16, -h + .12, w * .5, -h + .1, w * .3, -h * .6);
  for (let i = 0; i < 3; i++) line(g, shade(c, -.25), .025, w * (.25 + i * .22), -h * .12, w * (.28 + i * .2), -h * .4); poly(g, shade(c, -.2), w * .46, -h * .32, w * .72, -h * .34, w * .7, -h * .6, w * .48, -h * .58);
});
export function sacks(g, { w, h }) {
  const low = h * .54; sack(g, 0, 0, w * .52, low, JUTE); sack(g, w * .48, 0, w * .52, low, shade(JUTE, -.12));
  sack(g, .06, -low + .05, w * .5, h - low + .05, shade(JUTE, -.06)); sack(g, w * .48, -low + .05, w * .49, h - low + .05, JUTE);
  // tied ears, and a few that got out
  for (const x of [.14, w - .14]) { const d = x < 1 ? -1 : 1; poly(g, shade(JUTE, .1), x, -h + .1, x + d * .3, -h - .04, x + d * .26, -h + .26); }
  potato(g, w + .22, -.16, .2, 3); potato(g, -.2, -.14, .17, 8);
}
/** The plank from the loft down to the barrow, with a wedge nailed on it for every step. */
export function ramp(g) {
  const { n, tread, drop } = RAMP, W = n * tread, slope = drop / tread;
  for (const x of [.5, W * .52]) { line(g, '#8f7440', .08, x, -x * slope, x, -6.4); line(g, '#d8bd7c', .03, x - .02, -x * slope, x - .02, -6.4); }
  poly(g, DARK, -.05, .42, W, .42 - W * slope, W, .16 - W * slope, -.05, .16); poly(g, shade(WOOD, -.12), -.05, .32, W, .32 - W * slope, W, .1 - W * slope, -.05, .1);
  for (let i = 0; i < n; i++) { const x = i * tread, y = -i * drop; poly(g, shade(WOOD, -.25), x, y, x + tread, y, x + tread, y + .2 - drop * .3, x, y + .26); poly(g, WOOD, x, y, x + tread, y, x + tread * .9, y + .07, x, y + .18); rect(g, '#ecc58a', x - .04, y, tread + .04, .06); blob(g, IRON, x + .14, y + .13, .04, 5); }
}
const plank = (g, w) => { rect(g, DARK, 0, .04, w, .22); rect(g, '#d0a060', -.05, 0, w + .1, .12); rect(g, '#ecc58a', -.05, 0, w + .1, .04); };
/** Where the big one grows: a heap of soil at the left end, seed trays in the corner. */
export function loft(g, { w, round }, t) {
  for (const x of [.15, w - .15]) { line(g, '#8f7440', .09, x, 0, x, -3.6); line(g, '#d8bd7c', .035, x - .02, 0, x - .02, -3.6); }
  plank(g, w); for (const x of [.6, 1.7, 2.8]) rect(g, shade(WOOD, -.3), x, .12, .2, .24);
  const k = t % round < GROWS ? Math.sin(t * 40) * .03 : 0; poly(g, SOIL, .1, 0, .35 + k, -.2, .9, -.3, 1.45 + k, -.2, 1.8, 0); poly(g, '#7d5434', .25, -.05, .4 + k, -.18, .9, -.28, 1, -.12);
}
export function shelf(g, { w, pots }) {
  for (const x of [.4, w - .4]) { poly(g, DARK, x - .07, .1, x + .07, .1, x + .07, .75, x - .07, .6); poly(g, shade(WOOD, -.25), x - .35, .2, x + .35, .2, x, .55); }
  pots.forEach((x, i) => place(g, x, 0, 1, () => {
    const c = '#b8643c'; poly(g, shade(c, -.3), -.28, -.5, .28, -.5, .2, 0, -.2, 0); poly(g, c, -.28, -.5, .06, -.5, .03, 0, -.2, 0); rect(g, shade(c, .15), -.32, -.6, .64, .14);
    if (i % 2) for (const d of [-1, 1]) { line(g, '#5c8a3a', .05, 0, -.6, d * .12, -.95); poly(g, '#6fa042', d * .1, -.9, d * .4, -1.1, d * .16, -1.15); } else { potato(g, 0, -.68, .2, x); line(g, '#a8c060', .05, .05, -.8, .1, -1.05, .02, -1.15); }
  }));
  plank(g, w);
}
/** A garden fork leaning on the wall. */
export function fork(g) { g.rotate(.12); line(g, shade(WOOD, -.1), .1, 0, -1, 0, -3.1); line(g, WOOD, .04, -.02, -1, -.02, -3.1); rect(g, '#7a2f28', -.2, -3.22, .4, .14); line(g, IRON, .08, -.3, 0, -.3, -.85, -.2, -1, .2, -1, .3, -.85, .3, 0); for (const x of [-.1, .1]) line(g, IRON, .07, x, 0, x, -1); }
export function lantern(g) {
  const light = g.createLinearGradient(0, 0, 0, 5); light.addColorStop(0, '#ffdf9040'); light.addColorStop(1, '#ffdf9000'); poly(g, light, -.35, 0, .35, 0, 2.4, 5, -2.4, 5);
  line(g, IRON, .05, 0, -1.9, 0, -.8); line(g, IRON, .05, -.25, -.55, -.2, -.85, .2, -.85, .25, -.55); poly(g, IRON, -.3, -.5, -.15, -.72, .15, -.72, .3, -.5); rect(g, '#ffe9a8', -.22, -.5, .44, .42); poly(g, '#ff9a3a', -.09, -.1, 0, -.42, .09, -.1); for (const x of [-.24, .18]) rect(g, IRON, x, -.5, .06, .45); rect(g, IRON, -.3, -.1, .6, .12);
}
