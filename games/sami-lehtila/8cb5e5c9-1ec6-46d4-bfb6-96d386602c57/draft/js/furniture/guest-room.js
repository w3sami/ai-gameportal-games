// guest room: the furniture drawn for it
import { line, place, poly, rect, shade } from '../props.js';
import { painting } from './paintings.js';
import { BRASS, LEATHER, LINEN, OAK, disc, slab } from '../rooms/guest-room-plan.js';

const EDGE = '#fff6dc', BLUE = '#4f7fa8', RUST = '#b5583c', GREEN = '#5d8a62';
/** What of the bed stays down: the board with the latch, the legs, the rail, the springs, and what is kept beneath. */
export function bedstead(g, { w, h }) {
  rect(g, '#00000028', .1, -h + .2, w - .2, h - .2);
  // the padded board that the mattress slams against, scuffed by it, and the latch at its top
  slab(g, shade(OAK, -.2), -.5, -5.9, .4, 5.9, .06); for (let y = 2; y < 5.6; y += .62) { slab(g, shade(RUST, -.1), -.42, -y - .5, .26, .52, .05); disc(g, BRASS, -.29, -y - .24, .035, 6); }
  line(g, BRASS, .08, -.3, -5.72, .02, -5.8, .06, -5.6);
  // a chamber pot and the guest's slippers
  poly(g, LINEN, 1.1, -.55, 2, -.55, 1.86, -.1, 1.7, 0, 1.4, 0, 1.24, -.1); poly(g, shade(LINEN, -.2), 1.6, -.55, 2, -.55, 1.86, -.1, 1.7, 0, 1.55, 0); rect(g, shade(LINEN, .4), 1.04, -.62, 1.02, .09); line(g, LINEN, .08, 1.98, -.45, 2.22, -.4, 2.16, -.18, 1.9, -.18); rect(g, BLUE, 1.17, -.38, .76, .07);
  for (const x of [2.8, 3.2]) { poly(g, RUST, x - .22, 0, x - .22, -.08, x, -.24, .2 + x, -.2, x + .26, 0); poly(g, shade(RUST, .4), x - .02, -.24, x + .1, -.32, x + .2, -.2); }
  for (const x of [0, w - .2]) { slab(g, OAK, x, -h + .1, .2, h - .1, .05); slab(g, shade(OAK, .2), x - .05, -.14, .3, .14, .03); }
  for (let x = .3; x < w - .4; x += .4) line(g, '#a9b4bd', .045, x, -h + .5, x + .1, -h + .2, x + .2, -h + .5, x + .3, -h + .2);
  slab(g, OAK, 0, -h, w, .16, .04); rect(g, EDGE, 0, -h, w, .07); slab(g, shade(OAK, -.15), 0, -h + .5, w, .12, .03);
}
// what only hangs on the wall is paler than what one can stand on
const veil = (g, x, y, w, h) => rect(g, '#52687a80', x, y, w, h);
export function view(g) { painting(g, 'mountain'); veil(g, -.95, -2.4, 1.9, 2.4); }
/** The window with a roller blind that has stuck halfway. */
export function blindWindow(g, { w, h }) {
  slab(g, LINEN, 0, -h, w, h, .07); rect(g, '#22315a', .16, -h + .16, w - .32, h - .32); poly(g, '#31457a', .16, -h * .3, w * .8, -h + .16, w - .16, -h + .16, w - .16, -h * .6, .16, -.3);
  disc(g, '#fbeeb8', w * .3, -h * .42, .26, 12); disc(g, '#22315a', w * .3 + .13, -h * .42 - .05, .22, 12);
  poly(g, '#161e36', .16, -.16, .16, -.6, .7, -.95, 1.1, -.6, 1.7, -1, w - .16, -.55, w - .16, -.16); for (const [x, y] of [[.6, .45], [.8, .35], [.7, .55]]) rect(g, '#fbeeb8', w * x, -h * y, .05, .05);
  rect(g, LINEN, w / 2 - .05, -h, .1, h); rect(g, LINEN, 0, -h * .36, w, .1);
  poly(g, GREEN, .1, -h + .1, w - .1, -h + .1, w - .1, -h * .66, .1, -h * .58); poly(g, shade(GREEN, .25), .1, -h + .1, w * .4, -h + .1, w * .3, -h * .6, .1, -h * .58); line(g, BRASS, .07, .08, -h * .57, w - .08, -h * .65); line(g, LINEN, .03, w * .55, -h * .61, w * .55, -h * .45); disc(g, BRASS, w * .55, -h * .43, .06, 6);
  slab(g, OAK, -.12, -h - .12, w + .24, .22, .04); slab(g, LINEN, -.15, -.05, w + .3, .16, .04);
  veil(g, -.15, -h - .12, w + .3, h + .23);
}

// ---- what floats in the air to be stood on. 0 is the top, which stays where it is; what hangs
// below it sways a little. The pale edge says that it carries
const sway = (t, n) => Math.sin(t * 1.3 + n) * .035;
export const pillow = (c, n) => function tyyny(g, { w }, t) {
  const m = w / 2, d = sway(t, n);
  poly(g, shade(c, -.28), 0, 0, w, 0, w + .1, .1, w - .12, .34, w + .06, .62 + d, w * .7, .56 + d, m, .64 + d, w * .3, .56 + d, -.06, .62 + d, .12, .34, -.1, .1);
  poly(g, c, 0, 0, w, 0, w + .1, .1, w - .3, .32, w * .7, .4 + d, m, .46 + d, w * .3, .42 + d, -.06, .62 + d, .12, .34, -.1, .1);
  for (let x = .35; x < w - .2; x += .5) poly(g, shade(c, .4), x, .1, x + .14, .1, x + .1, .42 + d, x + .02, .42 + d);
  poly(g, EDGE, -.02, 0, w + .02, 0, w + .1, .1, -.1, .1);
  for (const x of [-.06, w + .06]) for (const k of [-.07, 0, .07]) line(g, BRASS, .045, x, .6 + d, x + k, .82 + d);
};
/** A hat upside down: one stands on its brim. deep: how far the crown hangs. */
export const hatDown = (c, band, deep, n) => function hattu(g, { w }, t) {
  const m = w / 2, d = sway(t, n), r = w * .31, wide = deep > .8 ? 1.12 : 1;
  poly(g, c, m - r, .1, m + r, .1, m + r * wide, deep + d, m - r * wide, deep + d); poly(g, shade(c, .28), m - r, .1, m - r * .3, .1, m - r * .36, deep + d, m - r * wide, deep + d); poly(g, shade(c, -.28), m + r * .55, .1, m + r, .1, m + r * wide, deep + d, m + r * .6, deep + d);
  rect(g, band, m - r * 1.02, .16, r * 2.04, .24); poly(g, shade(band, .35), m + r * .3, .1, m + r * .62, .28, m + r * .3, .46);
  poly(g, shade(c, -.2), 0, .06, w, .06, w - .16, .2, .16, .2); rect(g, EDGE, 0, 0, w, .1);
};
/** A closed suitcase with its handle below. */
export function floatingCase(g, { w }, t) {
  const d = sway(t, 2); line(g, shade(LEATHER, -.35), .09, w / 2 - .28, .76, w / 2 - .22, .98 + d, w / 2 + .22, .98 + d, w / 2 + .28, .76);
  slab(g, LEATHER, 0, 0, w, .8, .07); rect(g, shade(LEATHER, -.4), 0, .4, w, .05);
  for (const x of [.36, w - .52]) { rect(g, LINEN, x, 0, .16, .8); rect(g, BRASS, x - .03, .36, .22, .16); }
  for (const x of [0, w - .2]) for (const y of [.62, .06]) rect(g, BRASS, x, y, .2, .18);
  disc(g, BLUE, w / 2 - .14, .26, .15, 8); poly(g, GREEN, w / 2 + .08, .5, w / 2 + .36, .54, w / 2 + .32, .72, w / 2 + .04, .68); rect(g, EDGE, 0, 0, w, .09);
}
