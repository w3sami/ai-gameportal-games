// The remote control: clean as he carries it, slimy as it comes out of the urinal. And the picture of the books that the
// television shows, with the thought that has it. 0,0 is the middle of each.
import { poly, rect, ring } from './paint.js';
import { BOOKS } from './level.js';
import { ROOM } from './house.js';

const SLIME = '#9be23c', LIT = '#d2ff7a', DEEP = '#5fae2a', blob = (g, c, x, y, r, n = 8) => poly(g, c, ...ring(n, r).map((v, i) => v + (i % 2 ? y : x)));
export function control(g) {
  poly(g, '#15171f', -.24, .51, .24, .51, .24, -.51, -.24, -.51); poly(g, '#4a5068', -.2, .47, .15, .47, .15, -.47, -.2, -.47); poly(g, '#6a7290', -.2, .47, -.13, .47, -.13, -.47, -.2, -.47);
  rect(g, '#ff3b46', -.1, -.41, .13, .11);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 2; i++) rect(g, ['#ffd24a', '#7df0c0', '#ffffff', '#9fdcff'][r], -.1 + i * .13, -.21 + r * .16, .09, .09);
}
/** Slime that runs down from x, y and lets a drop fall, over and over: `wait` its place in the round, 0..1, `long` how far it hangs. */
export function drip(g, t, x, y, wait, long) {
  const k = (t * .7 + wait) % 1, hangs = y + .04 + long * Math.min(1, k * 1.6) * .5; poly(g, SLIME, x - .05, y, x + .05, y, x + .015, hangs, x - .015, hangs);
  blob(g, SLIME, x, k < .62 ? hangs : hangs + (k - .62) ** 2 * 7, .045 * (k < .9 ? 1 : (1 - k) * 10), 7);
}
/** With what it has lain in, and what its batteries have leaked. */
export function slimyControl(g, t) {
  control(g);
  poly(g, DEEP, -.28, .3, -.12, .22, .02, .33, .16, .2, .29, .3, .27, .56, -.27, .56); poly(g, SLIME, -.27, .36, -.12, .28, .03, .39, .17, .27, .27, .36, .24, .54, -.25, .54);
  poly(g, SLIME, -.27, -.53, .1, -.55, .06, -.4, -.02, -.32, -.08, -.42, -.16, -.2, -.22, -.38, -.27, -.3); poly(g, LIT, -.24, -.51, -.06, -.52, -.1, -.46, -.22, -.44);
  blob(g, SLIME, .17, -.1, .09); blob(g, LIT, .15, -.13, .03, 6); blob(g, LIT, -.16, .42, .04, 6);
  for (const [x, wait, long] of [[-.17, 0, .3], [.05, .45, .42], [.2, .75, .26]]) drip(g, t, x, .5, wait, long);
}
/** The picture of the books, three wide and two high in its own units; `goal` has the numbers of those to turn. */
export function bookPicture(g, goal) {
  rect(g, '#9fdcff', -1.55, -1.05, 3.1, 2.1); rect(g, '#10202c', -1.5, -1, 3, 2);
  BOOKS.forEach((b, i) => rect(g, goal.has(i) ? '#ffd24a' : '#5d3a30', -1.35 + (b.x - 6 * ROOM - 4) / 9.8 * 2.45, -.82 + Math.floor(i / 3) * .6, .25, .475));
}
