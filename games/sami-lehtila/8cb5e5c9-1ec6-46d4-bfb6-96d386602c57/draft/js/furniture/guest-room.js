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
export function view(g) { painting(g, 'mountain'); }
/** The window with a roller blind that has stuck halfway. */
export function blindWindow(g, { w, h }) {
  slab(g, LINEN, 0, -h, w, h, .07); rect(g, '#22315a', .16, -h + .16, w - .32, h - .32); poly(g, '#31457a', .16, -h * .3, w * .8, -h + .16, w - .16, -h + .16, w - .16, -h * .6, .16, -.3);
  disc(g, '#fbeeb8', w * .3, -h * .42, .26, 12); disc(g, '#22315a', w * .3 + .13, -h * .42 - .05, .22, 12);
  poly(g, '#161e36', .16, -.16, .16, -.6, .7, -.95, 1.1, -.6, 1.7, -1, w - .16, -.55, w - .16, -.16); for (const [x, y] of [[.6, .45], [.8, .35], [.7, .55]]) rect(g, '#fbeeb8', w * x, -h * y, .05, .05);
  rect(g, LINEN, w / 2 - .05, -h, .1, h); rect(g, LINEN, 0, -h * .36, w, .1);
  poly(g, GREEN, .1, -h + .1, w - .1, -h + .1, w - .1, -h * .66, .1, -h * .58); poly(g, shade(GREEN, .25), .1, -h + .1, w * .4, -h + .1, w * .3, -h * .6, .1, -h * .58); line(g, BRASS, .07, .08, -h * .57, w - .08, -h * .65); line(g, LINEN, .03, w * .55, -h * .61, w * .55, -h * .45); disc(g, BRASS, w * .55, -h * .43, .06, 6);
  slab(g, OAK, -.12, -h - .12, w + .24, .22, .04); slab(g, LINEN, -.15, -.05, w + .3, .16, .04);
}

/** The bedside table: a lamp, a drawer and a book left open. */
export function nightstand(g, { w, h }) {
  for (const x of [.08, w - .22]) poly(g, shade(OAK, -.2), x, -.5, x + .14, -.5, x + .1, 0, x + .04, 0);
  slab(g, OAK, .04, -h + .1, w - .08, h - .5, .05); slab(g, shade(OAK, .15), .16, -h + .28, w - .32, .42, .05); disc(g, BRASS, w / 2, -h + .5, .07, 7);
  rect(g, shade(OAK, -.55), .16, -h + .78, w - .32, .42); for (const [x, k, c] of [[.24, .3, RUST], [.4, .36, BLUE], [.56, .26, GREEN]]) slab(g, c, x, -h + 1.2 - k, .14, k, .03);
  slab(g, shade(OAK, .25), -.06, -h, w + .12, .13, .04);
  place(g, .34, -h, 1, () => { poly(g, BLUE, -.16, 0, -.2, -.16, -.06, -.34, .06, -.34, .2, -.16, .16, 0); poly(g, '#ffe9a82c', -.4, -.4, .4, -.4, .7, 0, -.7, 0); poly(g, LINEN, -.17, -.92, .17, -.92, .36, -.38, -.36, -.38); poly(g, shade(LINEN, -.2), .05, -.92, .17, -.92, .36, -.38, .12, -.38); });
}
/** The wardrobe, one door ajar with a sleeve caught in it. */
export function wardrobe(g, { w, h }) {
  for (const x of [.1, w - .4]) poly(g, shade(OAK, -.3), x, -.35, x + .3, -.35, x + .22, 0, x + .08, 0);
  slab(g, OAK, 0, -h + .2, w, h - .5, .08); rect(g, '#20161a', w / 2 - .05, -h + .5, .3, h - 1.5);
  const door = (x, d) => { slab(g, shade(OAK, .12), x, -h + .46, d, h - 1.45, .07); slab(g, shade(OAK, .24), x + .16, -h + .68, d - .32, 1.25, .05); slab(g, shade(OAK, .24), x + .16, -h + 2.1, d - .32, 1.05, .05); };
  door(.12, w / 2 - .16); door(w / 2 + .2, w / 2 - .32);
  // a mirror in the left door
  poly(g, '#8fb7c4', .4, -h + .8, w / 2 - .16, -h + .8, w / 2 - .16, -h + 3, .4, -h + 3); poly(g, '#c3e0e6', .4, -h + .8, .95, -h + .8, .4, -h + 1.9);
  poly(g, RUST, w / 2 + .02, -2.7, w / 2 + .28, -2.8, w / 2 + .42, -1.7, w / 2 + .14, -1.62); rect(g, LINEN, w / 2 + .13, -1.75, .3, .12);
  disc(g, BRASS, w / 2 - .14, -2.4, .07, 7); disc(g, BRASS, w / 2 + .56, -2.4, .07, 7);
  slab(g, shade(OAK, -.08), .12, -.92, w - .24, .5, .06); for (const x of [.75, w - .75]) rect(g, BRASS, x - .14, -.7, .28, .06);
  slab(g, shade(OAK, .2), -.14, -h, w + .28, .26, .06); rect(g, BRASS, -.08, -h + .22, w + .16, .05);
}
/** The trunk under the suitcase. The suitcase is in enemies/. */
export function trunk(g, { w, h }) {
  slab(g, BLUE, -.1, -h, w + .2, h, .08); slab(g, shade(BLUE, .15), -.14, -h, w + .28, .32, .06);
  for (const x of [.25, w - .43]) { rect(g, LEATHER, x, -h, .18, h); rect(g, BRASS, x - .03, -h + .38, .24, .16); }
  for (const x of [-.1, w - .1]) { rect(g, BRASS, x, -.2, .2, .2); rect(g, BRASS, x, -h, .2, .2); }
  poly(g, LINEN, .7, -.66, 1.2, -.72, 1.24, -.36, .74, -.3); poly(g, RUST, .78, -.58, .96, -.6, .98, -.42, .8, -.4);
}
/** The dressing table: three drawers across, two below, and a round mirror at its left end. */
export function dresser(g, { w, h }) {
  for (const x of [.1, w - .3]) poly(g, shade(OAK, -.3), x, -.3, x + .2, -.3, x + .14, 0, x + .06, 0);
  for (const x of [.32, 1.3]) slab(g, shade(OAK, -.1), x, -h - 1.1, .1, 1.1, .03);
  disc(g, shade(OAK, .15), .86, -h - 1.35, .78, 14); disc(g, '#8fb7c4', .86, -h - 1.35, .64, 14); poly(g, '#c3e0e6', .4, -h - 1.2, .95, -h - 1.92, 1.2, -h - 1.8, .5, -h - .95);
  slab(g, OAK, 0, -h + .1, w, h - .36, .07);
  for (let i = 0; i < 3; i++) { const d = (w - .3) / 3, x = .15 + i * d; slab(g, shade(OAK, .16), x + .03, -h + .3, d - .06, .42, .05); disc(g, BRASS, x + d / 2, -h + .52, .06, 7); }
  for (const y of [-h + .82, -h + 1.36]) { slab(g, shade(OAK, .16), .18, y, w - .36, .46, .05); for (const x of [.65, w - .65]) rect(g, BRASS, x - .15, y + .2, .3, .06); }
  // a towel for the guest over the open drawer
  poly(g, RUST, w - 1.15, -h + .8, w - .7, -h + .8, w - .72, -h + 1.62, w - 1.13, -h + 1.62); rect(g, LINEN, w - 1.13, -h + 1.42, .42, .08);
  slab(g, shade(OAK, .25), -.08, -h, w + .16, .14, .04);
}
/** A dressing gown and a travelling coat on their pegs. */
export function pegs(g, { w }) {
  slab(g, OAK, 0, 0, w, .22, .05);
  for (const [x, c, long, b] of [[w * .27, GREEN, 1.75, LINEN], [w * .73, BLUE, 1.5, RUST]]) {
    disc(g, BRASS, x, .14, .07, 7);
    poly(g, shade(c, -.2), x - .1, .2, x + .1, .2, x + .42, .5, x + .5, long, x - .5, long, x - .42, .5); poly(g, c, x - .1, .2, x, .2, x + .06, long, x - .5, long, x - .42, .5);
    poly(g, b, x - .12, .2, x + .12, .2, x, .75); rect(g, b, x - .43, .95, .86, .1);
  }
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
