// The balconies of the west and the east wall, one for each floor. Unit: tile, 0,0 where the slab's outer edge meets its walking surface, x towards the wall.
import { line, poly, rect, ring } from './paint.js';

const disc = (g, c, x, y, r, n = 8) => poly(g, c, ...ring(n, r, .2).map((v, i) => v + (i % 2 ? y : x)));
const WIDE = 5, HIGH = 1.05;
// the slab with its moulding, and what carries it from the wall
function slab(g, [lit, plain, dark]) {
  for (const x of [1, 4.5]) { poly(g, dark, x - .22, .3, x + .34, .3, x + .34, 1.25, x + .1, 1.25, x - .06, .8, x - .22, .62); poly(g, plain, x - .22, .3, x + .12, .3, x + .12, 1.05, x - .06, .8, x - .22, .62); }
  rect(g, dark, .1, .24, WIDE - .1, .2); rect(g, plain, -.08, 0, WIDE + .08, .3); rect(g, lit, -.08, 0, WIDE + .08, .1);
}
/** The first floor's: stone balusters, geraniums on the rail. */
function flowers(g, t) {
  const stone = ['#f6e7c4', '#cdbb98', '#8f7f69'];
  for (let x = .75; x < WIDE - .2; x += .5) { poly(g, stone[2], x - .09, 0, x - .15, -.3, x - .05, -.62, x - .1, -HIGH + .12, x + .1, -HIGH + .12, x + .05, -.62, x + .15, -.3, x + .09, 0); poly(g, stone[1], x - .09, 0, x - .15, -.3, x - .05, -.62, x - .1, -HIGH + .12, x, -HIGH + .12, x, 0); }
  rect(g, stone[2], .2, -.1, WIDE - .2, .1); rect(g, stone[1], .1, -HIGH, WIDE - .1, .16); rect(g, stone[0], .1, -HIGH, WIDE - .1, .05);
  for (const [x, w] of [[.95, 1.35], [3.05, 1.35]]) {
    for (let i = 0; i < 9; i++) { const a = x + (i + .5) * w / 9, up = .16 + (i * 7 % 4) * .06, sway = Math.sin(t * 1.3 + i) * .015; line(g, '#3f7a3c', .04, a, -HIGH - .1, a + sway, -HIGH - .2 - up); poly(g, i % 2 ? '#4f9448' : '#3b7a3f', a - .13, -HIGH - .12, a - .02, -HIGH - .3, a + .13, -HIGH - .14); disc(g, i % 3 ? '#d8434a' : '#f08a94', a + sway, -HIGH - .24 - up, .095, 7); }
    for (let i = 0; i < 3; i++) { const a = x + .2 + i * .45; line(g, '#3f7a3c', .035, a, -HIGH + .1, a - .05, -HIGH + .42 + i % 2 * .12); disc(g, '#d8434a', a - .05, -HIGH + .44 + i % 2 * .12, .06, 6); }
    poly(g, '#7d4a30', x, -HIGH - .16, x + w, -HIGH - .16, x + w - .06, -HIGH + .12, x + .06, -HIGH + .12); rect(g, '#a4663f', x - .03, -HIGH - .18, w + .06, .07);
  }
  slab(g, stone);
  // the post at the end, a ball on it
  rect(g, stone[2], -.05, -HIGH - .12, .4, HIGH + .12); rect(g, stone[1], -.05, -HIGH - .12, .26, HIGH + .12); rect(g, stone[0], -.11, -HIGH - .2, .52, .1); disc(g, stone[1], .15, -HIGH - .4, .21, 9); disc(g, stone[0], .1, -HIGH - .46, .1, 7);
}
/** The second floor's: wrought iron, and the washing out to dry. */
function laundry(g, t) {
  const iron = '#39424f', lit = '#7e8b9c', from = [.15, -3.05], to = [WIDE, -3.2], at = (k) => [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k + Math.sin(k * Math.PI) * .22];
  line(g, iron, .11, .15, 0, .15, -3.2); line(g, lit, .035, .13, 0, .13, -3.2); disc(g, lit, .15, -3.25, .1);
  line(g, '#d9d2c4', .035, ...Array.from({ length: 11 }, (_, i) => at(i / 10)).flat());
  const hang = (k, draw) => { const [x, y] = at(k); g.save(); g.translate(x, y); g.rotate(Math.sin(t * 1.4 + k * 5) * .05); draw(); for (const d of [-.24, .24]) rect(g, '#c98a3e', d - .025, -.07, .05, .17); g.restore(); };
  hang(.2, () => { poly(g, '#c9c3b4', -.34, 0, .34, 0, .4, 1.35, .12, 1.35, 0, .5, -.12, 1.35, -.4, 1.35); poly(g, '#aaa495', .06, 0, .34, 0, .4, 1.35, .12, 1.35); rect(g, '#8d8779', -.34, 0, .68, .1); });
  hang(.5, () => { rect(g, '#6d8fa8', -.42, 0, .84, 1); for (const y of [.2, .7]) rect(g, '#c3d0d6', -.42, y, .84, .12); poly(g, '#0002', .1, 0, .42, 0, .42, 1, .2, 1); });
  hang(.8, () => { poly(g, '#9a6f7d', -.3, 0, .3, 0, .62, .34, .46, .52, .3, .38, .32, 1, -.32, 1, -.3, .38, -.46, .52, -.62, .34); poly(g, '#7f5866', .08, 0, .3, 0, .62, .34, .46, .52, .3, .38, .32, 1, .12, 1); });
  for (let x = .55; x < WIDE; x += .4) line(g, iron, .055, x, 0, x, -HIGH);
  for (let x = .75; x < WIDE - .3; x += .8) for (const d of [-1, 1]) { g.strokeStyle = lit; g.lineWidth = .045; g.beginPath(); g.arc(x + d * .1, -.55 + d * .16, .13, d > 0 ? Math.PI : 0, d > 0 ? Math.PI * 2.4 : Math.PI * 1.4); g.stroke(); }
  rect(g, iron, .1, -HIGH, WIDE - .1, .1); rect(g, lit, .1, -HIGH, WIDE - .1, .035); rect(g, iron, .1, -.16, WIDE - .1, .06);
  slab(g, ['#f6e7c4', '#8b7a6c', '#54474a']);
}
export const BALCONIES = { flowers, laundry };
