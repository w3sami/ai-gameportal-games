// outfall: the drain pipes that the sludge of the room comes from
import { line, poly, ring, shade } from '../props.js';
import { FLOORS } from '../house.js';
import { greyed } from '../paint.js';

const RUST = '#8a5a3c', IRON = '#6d7376', GOO = ['#53661c', '#8ea332', '#c3cf5a'];
const GREY = .35; // the sludge steps back less than the pipe, so that it is seen to be the same as on the floor
const round = (x, y, n, r, from) => ring(n, r, from).map((v, i) => v + (i % 2 ? y : x));

/** A drain pipe that sticks out of the wall, its mouth's middle at the middle of its width, and the sludge that pours out
 *  of it down to the floor, wherever the pipe is put. */
export function drainpipe(g, f, t) {
  const k = f.w / 1.6, down = (FLOORS.sewer - f.y) / k;
  g.save(); g.translate(f.w / 2, 0); g.scale(k, k);
  // the plate on the wall, with its bolts, and the pipe
  poly(g, shade(IRON, -.55), ...round(.05, .07, 8, .88, .39)); poly(g, IRON, ...round(0, 0, 8, .84, .39)); poly(g, shade(IRON, -.25), ...round(0, 0, 8, .76, .39));
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + .39; poly(g, shade(IRON, .3), ...round(Math.cos(a) * .72, Math.sin(a) * .72, 6, .06)); }
  poly(g, shade(RUST, -.45), ...round(0, .05, 14, .66)); poly(g, RUST, ...round(0, 0, 14, .64)); poly(g, shade(RUST, .3), ...round(-.02, -.03, 14, .59)); poly(g, shade(RUST, -.3), ...round(0, 0, 14, .55)); poly(g, '#0b0f0c', ...round(0, 0, 14, .5));
  greyed(GREY, () => pour(g, down, t));
  g.restore();
}
const wave = (y, n, t) => Math.sin(y * 3.1 - t * 5 + n) * .035 + Math.sin(y * 6.7 - t * 7.3 + n * 2) * .018;
/** The sludge from the mouth at 0,0 to the floor, `down` under it. */
function pour(g, down, t) {
  // it fills the lower half of the pipe, bends over the lip and falls, a little wider on its way
  const n = 14, half = (y) => .44 + .1 * Math.min(1, y / down), side = (d, inset) => Array.from({ length: n + 1 }, (_, i) => { const y = .28 + i / n * (down - .28); return [d * (half(y) - inset) + wave(y, d, t), y]; });
  const body = (l, r) => [...l, ...[...r].reverse()].flat(), top = Math.sin(t * 2.3) * .02;
  poly(g, GOO[0], -.49, .06 + top, -.2, .01 - top, .15, .05 + top, .49, .03, ...[...side(1, 0)].flat(), ...[...side(-1, 0)].reverse().flat());
  poly(g, GOO[1], -.42, .1 + top, -.18, .05 - top, .1, .09 + top, .3, .08, ...[...side(1, .2)].flat(), ...[...side(-1, .07)].reverse().flat());
  poly(g, GOO[2], ...body(side(-1, .12), side(-1, .2)));
  // lumps and streaks go down with it
  for (let i = 0; i < 6; i++) {
    const y = .3 + ((t * .75 + i / 6) % 1) ** 1.4 * (down - .4), x = [-.12, .2, .02, .3, -.04, .12][i] + wave(y, i, t) * .6;
    if (i % 2) poly(g, GOO[0], x - .07, y, x, y - .16, x + .07, y, x, y + .1); else line(g, GOO[2], .045, x, y - .22, x, y + .1);
  }
  // where it meets the floor it swells up and throws drops
  poly(g, GOO[0], -.95, down, -.7, down - .5 + top, -.35, down - .62, .3, down - .6, .68, down - .5 - top, .95, down); poly(g, GOO[1], -.72, down - .3, -.5, down - .52 + top, -.1, down - .57, .35, down - .53, .6, down - .42, .3, down - .4, -.3, down - .42);
  for (let i = 0; i < 4; i++) { const q = (t * 1.4 + i / 4) % 1, d = i % 2 ? 1 : -1, x = d * (.45 + q * (.35 + i * .06)), y = down - .5 - Math.sin(q * Math.PI) * (.22 + i * .05); poly(g, GOO[1], x - .045, y, x, y - .06, x + .045, y, x, y + .06); }
}
