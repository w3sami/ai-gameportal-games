// sludge passage: the sewer mouths and the gratings
import { line, poly, rect, ring, shade } from '../props.js';
import { MOUTH, SLUDGE } from '../rooms/sludge-passage-plan.js';

const STONE = '#8d9180', IRON = '#5d676b';
/** A sewer mouth from the front: a ring of stones round a hole that goes into the dark, and a lintel over it. */
export function mouth(g, f) {
  const m = f.w / 2, y = MOUTH.drop, r = MOUTH.r, lip = MOUTH.drop + .5, low = f.long;
  // what has run down the bricks before
  for (const [x, wide, k] of [[-.52, .2, .4], [-.2, .13, .25], [.12, .24, .55], [.5, .16, .32]]) poly(g, '#5a5a24', m + x - wide / 2, lip, m + x + wide / 2, lip, m + x + wide * .4, lip + low * k * .8, m + x, lip + low * k, m + x - wide * .4, lip + low * k * .8);
  g.save(); g.translate(m, y);
  poly(g, shade(STONE, -.55), ...ring(14, r + .36, .1));
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2, b = a + Math.PI / 6 - .05, o = r + .31, k = -Math.sin(a + .2) * .16 - .06;
    poly(g, shade(STONE, k), Math.cos(a) * r, Math.sin(a) * r, Math.cos(a) * o, Math.sin(a) * o, Math.cos(b) * o, Math.sin(b) * o, Math.cos(b) * r, Math.sin(b) * r);
  }
  poly(g, IRON, ...ring(14, r, .1)); poly(g, '#2c3230', ...ring(14, r - .1, .1)); poly(g, '#1c211f', ...ring(12, r * .74, .1).map((v, i) => v + (i % 2 ? -.05 : 0))); poly(g, '#0c0f0e', ...ring(10, r * .5, .1).map((v, i) => v + (i % 2 ? -.1 : 0)));
  // what always lies at the bottom of the pipe
  poly(g, SLUDGE[0], -.7, .5, -.4, .38, .1, .43, .5, .36, .7, .5, .4, .82, -.4, .82);
  g.restore();
  rect(g, shade(STONE, -.1), 0, 0, f.w, .3); rect(g, shade(STONE, -.4), 0, .24, f.w, .08);
}
/** An iron grating on two brackets. */
export function grate(g, f) {
  rect(g, IRON, 0, 0, f.w, .26); rect(g, shade(IRON, -.4), 0, .2, f.w, .08);
  for (let x = .14; x < f.w - .1; x += .24) rect(g, '#20272a', x, .1, .11, .1);
  for (const [x, d] of [[.22, 1], [f.w - .22, -1]]) { poly(g, shade(IRON, -.2), x, .26, x + d * .36, .26, x, .78); line(g, shade(IRON, .15), .05, x, .26, x, .85); }
}
