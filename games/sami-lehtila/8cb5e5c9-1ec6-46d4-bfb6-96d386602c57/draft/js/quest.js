// Quest things that more than one place draws.
import { line, poly, rect, ring } from './paint.js';

/** A match, its foot at 0,0; `left` 1..0 is how much of it has not burnt. */
export function burningMatch(g, t, left) {
  const top = -.2 - .38 * left, w = (k) => Math.sin(t * 21 + k) * .03;
  poly(g, '#e9cf9a', -.035, .05, .035, .05, .035, top, -.035, top); poly(g, '#c4a468', .005, .05, .035, .05, .035, top, .005, top); poly(g, '#3a2a22', -.04, top, .04, top, .03, top - .09, -.03, top - .09);
  poly(g, '#ff5a26', -.13, top + .02, -.17 + w(0), top - .16, -.05 + w(1), top - .32, w(2), top - .52, .09 + w(3), top - .3, .17 + w(4), top - .14, .12, top + .02);
  poly(g, '#ffb03a', -.08, top + .01, -.1 + w(1), top - .13, w(2), top - .36, .1 + w(3), top - .12, .08, top + .01); poly(g, '#fff1b8', -.04, top, w(2), top - .19, .04, top);
}
/** The matchbox, askew in the gap beside the hob, matches sticking out. */
export function matchbox(g, t) {
  const rock = Math.max(0, Math.sin(t * 1.9)) ** 6 * Math.sin(t * 30) * .05;
  g.translate(-.18, -.42); g.rotate(-.42 + rock);
  for (const [x, y] of [[.12, -.5], [-.02, -.36], [.22, -.34]]) { rect(g, '#e9cf9a', x - .03, y, .06, .4); poly(g, '#d8323f', x - .055, y + .03, x - .04, y - .09, x + .04, y - .09, x + .055, y + .03); }
  poly(g, '#f3e7c4', -.24, -.16, .36, -.16, .36, -.02, -.24, -.02);
  poly(g, '#2f6fc0', -.28, -.08, .4, -.08, .4, .4, -.28, .4); poly(g, '#4d93e6', -.28, -.08, .4, -.08, .12, .4, -.28, .4); rect(g, '#6b4a3a', -.28, .31, .68, .09);
  poly(g, '#ffd24a', -.04, .24, -.1, .1, .03, .14, .06, -.03, .17, .12, .24, .08, .18, .24);
}
/** The two batteries where the toy robot's belly holds them. */
export function batteries(g) {
  for (const x of [-.3, .04]) { rect(g, '#2b2f3f', x, -.86, .27, .56); rect(g, '#4a5068', x, -.86, .09, .56); rect(g, '#ffb52e', x, -.86, .27, .2); rect(g, '#ffd98a', x, -.86, .09, .2); rect(g, '#dfe6ec', x + .08, -.93, .11, .07); poly(g, '#ffe14a', x + .16, -.62, x + .07, -.47, x + .13, -.47, x + .1, -.34, x + .2, -.51, x + .14, -.51); }
}
/** How high the storm lantern is, up to the top of its bail. */
export const BAIL = 1.32;
/** The storm lantern, lit, its foot at 0,0. */
export function stormLantern(g, t) {
  const RED = '#d8402f', LIT = '#f47a58', DEEP = '#8f2320', WIRE = '#c9d2d8', BRASS = '#e0a83a', disc = (c, x, y, r, n = 10) => poly(g, c, ...ring(n, r).map((v, i) => v + (i % 2 ? y : x)));
  const f = (k) => Math.sin(t * 13 + k) * .025;
  // faint enough that the picture's size in the row is measured from the lantern alone (carried.js)
  for (const [r, a] of [[1.5, '0f'], [1.05, '14'], [.68, '18']]) disc(`#ffd76a${a}`, 0, -.5, r, 14);
  line(g, WIRE, .05, -.33, -.82, -.27, -1.18, 0, -1.32, .27, -1.18, .33, -.82); // the bail
  poly(g, '#ffe9a0', -.2, -.26, -.27, -.5, -.17, -.8, .17, -.8, .27, -.5, .2, -.26); poly(g, '#fff6d2', -.2, -.26, -.27, -.5, -.17, -.8, -.07, -.8, -.14, -.5, -.1, -.26);
  poly(g, '#ff8a2a', -.1, -.27, -.12 + f(0), -.42, f(1), -.7, .12 + f(2), -.42, .1, -.27); poly(g, '#fffbe6', -.05, -.27, f(1), -.5, .05, -.27);
  line(g, WIRE, .03, -.27, -.5, .27, -.5);
  for (const d of [-1, 1]) line(g, d < 0 ? LIT : DEEP, .075, d * .28, -.2, d * .37, -.34, d * .36, -.78, d * .2, -.92); // the air tubes
  poly(g, RED, -.36, 0, -.33, -.2, -.2, -.28, .2, -.28, .33, -.2, .36, 0); poly(g, LIT, -.36, 0, -.33, -.2, -.2, -.28, -.08, -.28, -.16, 0); poly(g, DEEP, .36, 0, .33, -.2, .2, -.28, .24, 0);
  disc(BRASS, .1, -.13, .06, 8);
  poly(g, RED, -.24, -.78, -.17, -.95, .17, -.95, .24, -.78); poly(g, LIT, -.24, -.78, -.17, -.95, -.05, -.95, -.09, -.78); poly(g, DEEP, .24, -.78, .17, -.95, .1, -.95, .14, -.78);
  rect(g, BRASS, -.11, -1.04, .22, .1);
}
