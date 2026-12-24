// Quest things that more than one place draws.
import { poly, rect } from './paint.js';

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
/** The attic key: silver, square in the bow, on a blue ribbon. */
export function atticKey(g, t) {
  const hop = Math.max(0, Math.sin(t * 2.2)) ** 4;
  g.translate(-.1, -.2 - hop * .12); g.rotate(.42 + Math.sin(t * 2.2) * .05);
  const shape = (c, o) => { poly(g, c, 0, -1.62 - o * 1.4, .38 + o * 1.4, -1.24, 0, -.86 + o * 1.4, -.38 - o * 1.4, -1.24); rect(g, c, -.07 - o, -.95, .14 + o * 2, .95 + o); for (const y of [-.16, -.36]) rect(g, c, .05, y - o, .3 + o, .12 + o * 2); };
  shape('#1f2a3a', .055); shape('#b9c8d6', 0);
  poly(g, '#eef5fa', 0, -1.62, -.38, -1.24, 0, -1.24); rect(g, '#eef5fa', -.07, -.9, .05, .9); poly(g, '#1f2a3a', 0, -1.4, .16, -1.24, 0, -1.08, -.16, -1.24);
  poly(g, '#3f8cff', -.2, -1.2, -.06, -1.12, -.3, -.68, -.38, -.8, -.48, -.76); poly(g, '#1f55b8', -.2, -1.2, -.1, -1.14, -.26, -.56, -.34, -.64, -.4, -.58);
}
