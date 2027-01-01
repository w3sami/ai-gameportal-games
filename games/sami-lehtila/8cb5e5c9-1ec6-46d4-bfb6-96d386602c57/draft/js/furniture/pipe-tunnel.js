// pipe-tunnel: the pipes. Each is drawn from the left end of its place
import { poly, rect, rnd, shade } from '../props.js';
import { COPPER, IRON, MOUTHS, RED, STAND, TEAL, THICK } from '../rooms/pipe-tunnel-plan.js';

const CEILING = 5;
/** A length of pipe lying down, its upper side at y, with a flange at either end. */
function lying(g, x, y, w, r, c, flanges = true) {
  rect(g, shade(c, -.45), x, y, w, r); rect(g, c, x, y, w, r * .7); rect(g, shade(c, .3), x, y + r * .18, w, r * .16);
  if (!flanges) return;
  for (const q of [x, x + w - .24]) { rect(g, shade(c, -.55), q, y, .24, r + .1); rect(g, shade(c, -.1), q, y, .15, r + .02); }
}
/** Slime that has run over the edge at y and hangs there, dripping. */
function drip(g, x, y, t, n) {
  const f = (t * .25 + rnd(n)) % 1, long = .28 + rnd(n * 3) * .3 + f * .2;
  poly(g, '#5d7a24', x - .16, y, x - .06, y + long * .6, x, y + long, x + .07, y + long * .6, x + .17, y); poly(g, '#8fb52c', x - .12, y, x - .05, y + long * .55, x - .01, y + long * .8, x + .03, y);
}
/** A thick pipe hung from the ceiling on two straps. */
const hung = (c) => function pipe(g, { w, up }, t) {
  for (const x of [w * .2, w * .8]) { rect(g, shade(IRON, -.4), x - .07, up - CEILING, .14, CEILING - up); rect(g, shade(IRON, .05), x - .07, up - CEILING, .05, CEILING - up); }
  lying(g, 0, 0, w, THICK, c);
  for (const x of [w * .2, w * .8]) { rect(g, shade(IRON, -.4), x - .15, 0, .3, THICK + .08); rect(g, IRON, x - .15, 0, .2, THICK); }
  for (const [i, u] of [.36, .62].entries()) drip(g, w * u, THICK, t, i + Math.round(w * 7));
};
export const copper = hung(COPPER), teal = hung(TEAL);
/** The pipe low along the floor that joins the standing ones. */
export function joint(g, { w }) {
  lying(g, 0, -.24, w, .48, RED, false);
  for (let x = 1.6; x < w - .5; x += 3.2) { rect(g, shade(RED, -.5), x - .13, -.29, .26, .58); rect(g, shade(RED, -.05), x - .13, -.29, .16, .5); }
}
/** What drips from under the rim, at y, of the standing pipe h high whose middle is at m. */
export const mouthDrips = (g, m, h, y, t) => { drip(g, m + .32, y, t, h * 9); drip(g, m - .2, y, t, h * 5); };
/** A standing pipe, open at the top. */
export function mouth(g, { w, h }, t) {
  const m = w / 2, r = STAND.w / 2, c = RED;
  rect(g, shade(c, -.45), m - r, -h, r * 2, h); rect(g, c, m - r, -h, r * 1.45, h); rect(g, shade(c, .3), m - r + .16, -h, .17, h);
  rect(g, shade(c, -.55), 0, -h, w, .42); rect(g, shade(c, .05), 0, -h, w * .74, .36); rect(g, shade(c, .35), .14, -h, .2, .36);
  mouthDrips(g, m, h, -h + .42, t);
}
export const JOINT = [MOUTHS[0][0], STAND.low, MOUTHS.at(-1)[0] - MOUTHS[0][0]];
