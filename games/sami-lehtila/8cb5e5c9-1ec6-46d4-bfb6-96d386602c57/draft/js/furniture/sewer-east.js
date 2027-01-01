// sewer-east: its furniture drawn
import { poly, rect, rnd, shade } from '../props.js';
import { NOZZLES, PIPE } from '../rooms/sewer-east-plan.js';

const RUST = '#a9603a', IRON = '#7c8a86';
/** The steam pipe, hung from the ceiling; both ends turn up through it. 0,0 is its top left corner. */
export function steamPipe(g, { w }) {
  const r = PIPE.thick, top = -.45;
  for (const x of [0, w - r]) { rect(g, shade(RUST, -.4), x, top, r, r - top); rect(g, RUST, x, top, r * .7, r - top); rect(g, shade(RUST, .3), x + .1, top, .1, r - top); }
  rect(g, shade(RUST, -.45), 0, 0, w, r); rect(g, RUST, 0, 0, w, r * .7); rect(g, shade(RUST, .35), .1, .09, w - .2, .1);
  for (let i = 1; i < w - 1; i++) { const s = .15 + rnd(i * 3) * .2, x = i + rnd(i + 9) * .5; poly(g, '#6e3a22', x, .22, x + s, .17, x + s * 1.6, .3, x + s, .42, x + .05, .36); }
  // hangers between the nozzles, and a flange over every nozzle
  for (const n of NOZZLES.slice(1)) { const x = n - PIPE.x - 1.7; rect(g, shade(IRON, -.5), x, top, .1, -top); rect(g, shade(IRON, -.4), x - .08, -.04, .26, r + .08); }
  for (const n of NOZZLES) { const x = n - PIPE.x; rect(g, shade(IRON, -.45), x - .3, -.06, .6, r + .12); rect(g, IRON, x - .3, -.06, .4, r + .06); rect(g, shade(IRON, .3), x - .3, -.06, .4, .06); }
}
