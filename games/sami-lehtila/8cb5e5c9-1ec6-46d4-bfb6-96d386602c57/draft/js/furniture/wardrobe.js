// wardrobe: the furniture drawn for it, and the wellingtons
import { SHOES, line, place, poly, rect, ring, shade } from '../props.js';
import { SHIRT } from '../rooms/wardrobe-plan.js';

const disc = (g, c, x, y, r, n = 12) => poly(g, c, ...ring(n, r).map((v, i) => v + (i % 2 ? y : x)));
const WOOD = '#7d5529', LIT = '#a8783d', TOP = '#d3a35c', DARK = '#4a3020';
const board = (g, w) => { for (const x of [.4, w - .4]) poly(g, DARK, x - .07, .1, x + .07, .1, x + .07, .62, x - .07, .46); rect(g, '#6e4a26', 0, 0, w, .2); rect(g, TOP, -.05, 0, w + .1, .09); };
export function plank(g, { w }) { board(g, w); }

/** The shirt pattern on the wall: brown paper, and the dashed line the scissors follow. */
export function pattern(g) {
  const mid = [5, 5.6], grown = SHIRT.map(([x, up]) => { const dx = x - mid[0], dy = up - mid[1], far = Math.hypot(dx, dy); return [x + dx / far * .28, -up - dy / far * .28]; });
  poly(g, '#3d2f38', ...grown.map(([x, y]) => [x + .08, y + .1]).flat()); poly(g, '#c8a878', ...grown.flat());
  poly(g, '#d8bb8c', ...SHIRT.map(([x, up]) => [x, -up]).flat());
  // folds, the button line and the darts
  poly(g, '#cdae7e', 5, -7.9, 5.6, -7.9, 6.1, -8.3, 7.8, -6.4, 7.3, -5.2, 6.4, -5.9, 6.5, -2.95, 5, -2.95);
  for (const [a, b, c, d] of [[5, 7.7, 5, 3.1], [4.1, 7.9, 3.75, 6.1], [5.9, 7.9, 6.25, 6.1]]) line(g, '#a98a60', .035, a, -b, c, -d);
  for (const y of [7, 6.1, 5.2, 4.3, 3.5]) { line(g, '#8a6b48', .04, 4.92, -y, 5.08, -y); line(g, '#8a6b48', .04, 5, -y - .08, 5, -y + .08); }
  g.save(); g.setLineDash([.24, .16]); const edge = SHIRT.map(([x, up]) => [x, -up]).flat(); line(g, '#5a3140', .075, ...edge, edge[0], edge[1]); g.restore();
  for (const [x, y] of [[4.15, 8.05], [5.85, 8.05], [2.55, 6.3], [7.45, 6.3], [3.7, 3.2], [6.3, 3.2]]) { disc(g, '#c4505f', x, -y, .08, 8); disc(g, '#f0a0a8', x - .02, -y - .02, .035, 6); }
}

const roll = (g, x, y, r, c) => { disc(g, shade(c, -.3), x, y, r); disc(g, c, x - .02, y - .02, r * .84); disc(g, shade(c, -.2), x, y, r * .55); disc(g, shade(c, .25), x, y, r * .42); disc(g, '#5a3a20', x, y, r * .18, 8); };
/** The cutting table, rolls of cloth under it and a length of tweed over its edge. */
export function cuttingTable(g, { w, h }) {
  rect(g, DARK, .15, -.55, w - .3, .14); rect(g, LIT, .15, -.55, w - .3, .05);
  for (const [x, y, r, c] of [[.7, -.82, .27, '#c4705f'], [1.26, -.82, .27, '#5f86b5'], [1.82, -.84, .29, '#d9b45a'], [2.42, -.84, .29, '#6f9a72'], [2.95, -.8, .25, '#9a7fb8'], [.98, -1.28, .25, '#e6dcc4'], [1.54, -1.3, .26, '#8a5068'], [2.12, -1.34, .26, '#4f8f9a']]) roll(g, x, y, r, c);
  for (const x of [.08, w - .34]) { rect(g, WOOD, x, -h, .26, h); rect(g, LIT, x, -h, .1, h); }
  rect(g, '#6e4a26', -.05, -h, w + .1, .3); rect(g, TOP, -.08, -h, w + .16, .11);
  // the tweed
  const a = w - 1.5, y = -h; poly(g, '#5f7a74', a, y, a + 1.1, y, a + 1.16, y + 1.2, a + .85, y + 1.08, a + .55, y + 1.26, a + .25, y + 1.1, a - .04, y + 1.2); poly(g, '#7a958d', a, y, a + .5, y, a + .5, y + 1.22, a + .25, y + 1.1, a - .04, y + 1.2);
  for (const k of [.25, .55, .85]) line(g, '#d9c9a0', .03, a - .02, y + k, a + 1.13, y + k); for (const k of [.22, .55, .88]) line(g, '#a8505a', .03, a + k, y, a + k, y + 1.1);
  // chalk, and a flat iron that keeps the cloth in place
  poly(g, '#f3ead2', .95, y, 1.02, y - .1, 1.25, y - .1, 1.3, y); poly(g, '#3b4650', a + .2, y, a + .25, y - .16, a + .95, y - .1, a + 1.05, y); line(g, WOOD, .09, a + .35, y - .16, a + .4, y - .36, a + .78, y - .34, a + .8, y - .14);
}
const spool = (g, x, c, k) => place(g, x, 0, k, () => { rect(g, shade(c, -.28), -.17, -.52, .34, .46); rect(g, c, -.17, -.52, .2, .46); for (let i = 0; i < 4; i++) rect(g, shade(c, -.45), -.17, -.45 + i * .1, .34, .02); for (const y of [-.6, -.08]) { rect(g, WOOD, -.24, y, .48, .09); rect(g, TOP, -.24, y, .48, .04); } });
/** Reels of thread, one of them unwinding over the edge. */
export function spools(g, { w }) {
  [['#c4505f', 1.15, 1], ['#d9b45a', 1.62, .8], ['#5f86b5', 2.03, 1.1], ['#6f9a72', 2.46, .85]].forEach(([c, x, k]) => spool(g, x, c, k));
  board(g, w); line(g, '#5f86b5', .035, 2.2, -.1, 2.26, .2, 2.12, .6, 2.3, .95, 2.18, 1.3);
}
/** Bolts of cloth lying down, and a pincushion like a tomato. */
export function bolts(g, { w }) {
  [['#8a5068', .1, 0, 1.75], ['#4f8f9a', .22, -.34, 1.55]].forEach(([c, x, y, long], i) => { rect(g, shade(c, -.28), x, y - .34, long, .34); rect(g, c, x, y - .34, long, .2); rect(g, shade(c, .25), x, y - .34, long, .06); for (let k = .25; k < long - .1; k += .3) i ? disc(g, shade(c, .45), x + k, y - .16, .045, 6) : rect(g, shade(c, .35), x + k, y - .34, .05, .34); disc(g, '#e6dcc4', x + long, y - .17, .17, 10); disc(g, '#5a3a20', x + long, y - .17, .06, 6); });
  board(g, w); 
}
/** A tailor's mirror in three leaves, broad enough on top to stand on. */
export function mirror(g, { w, h }) {
  const glass = (x0, y0, x1, y1, b0, b1) => { poly(g, WOOD, x0, y0, x1, y1, x1, b1, x0, b0); const d = .13, s = Math.sign(x1 - x0); poly(g, '#7fa0ae', x0 + d * s, y0 + d * 1.3, x1 - d * s, y1 + d * 1.3, x1 - d * s, b1 - d * 1.3, x0 + d * s, b0 - d * 1.3); poly(g, '#a9c6d0', x0 + d * s, y0 + d * 1.3, x0 + (x1 - x0) * .55, y0 + (y1 - y0) * .55 + d * 1.3, x0 + d * s, y0 + 1.9); };
  glass(0, -h + .55, .78, -h + .25, -.12, -.42); glass(w, -h + .55, w - .78, -h + .25, -.12, -.42);
  rect(g, DARK, .72, -h + .16, w - 1.44, h - .3); rect(g, LIT, .72, -h + .16, .14, h - .3); rect(g, WOOD, w - .86, -h + .16, .14, h - .3);
  rect(g, '#7fa0ae', .9, -h + .36, w - 1.8, h - .86); poly(g, '#a9c6d0', .9, -h + .36, 1.9, -h + .36, .9, -h + 2.6); poly(g, '#94b4c0', 2.3, -.5, 2.3, -1.5, 1.5, -.5); poly(g, '#c6dbe2', 1.1, -h + .5, 1.3, -h + .5, 1.05, -h + 1.1);
  rect(g, WOOD, .6, -.36, w - 1.2, .36); rect(g, LIT, .6, -.36, w - 1.2, .08);
  // the cornice, a carved button in its middle
  rect(g, '#6e4a26', -.02, -h, w + .04, .3); rect(g, TOP, -.08, -h, w + .16, .12); disc(g, '#d9b45a', w / 2, -h + .3, .2, 10); for (const [x, y] of [[-.05, -.05], [.05, -.05], [-.05, .05], [.05, .05]]) rect(g, DARK, w / 2 + x - .02, -h + .3 + y - .02, .04, .04);
}
/** Ribbons and lace hang from a rail under the shelf. */
export function ribbons(g, { w }, t) {
  rect(g, '#c9a24a', .25, .34, w - .5, .07);
  [['#c4505f', .5, 1.2], ['#e6dcc4', .82, .8], ['#5f86b5', 1.16, 1.4], ['#d9b45a', 1.5, .95], ['#6f9a72', 1.84, 1.25], ['#9a7fb8', 2.18, .75], ['#d98ba8', 2.5, 1.1]].forEach(([c, x, long], i) => {
    const s = (k) => Math.sin(t * 1.4 + i + k * 2) * .06 * k;
    poly(g, shade(c, -.25), x - .1, .32, x + .1, .32, x + .1 + s(.5), long * .6, x + .1 + s(1), long + .1, x + s(1), long, x - .1 + s(1), long + .1, x - .1 + s(.5), long * .6); poly(g, c, x - .1, .32, x + .02, .32, x + .02 + s(.5), long * .6, x + s(1), long, x - .1 + s(1), long + .1, x - .1 + s(.5), long * .6);
  });
  board(g, w);
}
/** A treadle sewing machine that has not stopped since the party. */
export function sewingMachine(g, { w, h }, t) {
  const turn = t * 5, tread = Math.sin(turn) * .12, y = -h;
  for (const x of [.3, w - .3]) { line(g, '#2b3038', .12, x - .22, 0, x + .12, -h * .5, x - .16, -h + .2); line(g, '#2b3038', .12, x + .22, 0, x - .12, -h * .5, x + .16, -h + .2); rect(g, '#4a525c', x - .32, -.1, .64, .1); }
  rect(g, '#2b3038', .3, -.42, w - .6, .08);
  place(g, 1.05, -.42, 1, () => { poly(g, '#4a525c', -.5, 0, .5, 0, .44, -.1, -.44, -.1); }, tread);
  place(g, 2.05, -1.05, 1, () => { const o = ring(14, .52); line(g, '#4a525c', .1, ...o, o[0], o[1]); for (let i = 0; i < 4; i++) line(g, '#4a525c', .05, 0, 0, o[i * 7 - i % 2] ?? .5, o[i * 7 - i % 2 + 1] ?? 0); disc(g, '#c9a24a', 0, 0, .09, 8); }, turn);
  line(g, '#2b3038', .06, 1.3, -.45, 2.05 + Math.cos(turn) * .25, -1.05 + Math.sin(turn) * .25);
  rect(g, '#6e4a26', 0, y, w, .3); rect(g, TOP, -.06, y, w + .12, .11); rect(g, LIT, .2, y + .3, .7, .26); disc(g, '#d9b45a', .55, y + .43, .05, 6);
  // the machine itself: bed, arm, head with the needle, hand wheel
  rect(g, '#23262e', .2, y - .14, 1.75, .14); poly(g, '#23262e', 1.3, y - .1, 1.4, y - .72, .5, y - .72, .5, y - .4, .24, y - .4, .24, y - .92, .4, y - 1.04, 1.7, y - 1.04, 1.86, y - .9, 1.8, y - .1); poly(g, '#454b58', .24, y - .92, .4, y - 1.04, 1.7, y - 1.04, 1.86, y - .9, 1.7, y - .94, .42, y - .94);
  line(g, '#c9a24a', .035, .6, y - .84, 1.5, y - .84, 1.6, y - .5, 1.55, y - .22); disc(g, '#c9a24a', 1.05, y - .84, .07, 8);
  const dip = Math.abs(Math.sin(turn)) * .14; rect(g, '#cdd6dd', .345, y - .42 + dip, .045, .24); disc(g, '#8f99a3', 1.98, y - .72, .22, 10); disc(g, '#c9a24a', 1.98, y - .72, .08, 8);
  spool(g, 0, '#c4505f', 0); place(g, 1.2, y - 1.02, .5, () => spool(g, 0, '#c4505f', 1)); line(g, '#c4505f', .025, 1.2, y - 1.2, .5, y - 1.12, .36, y - .4 + dip);
  poly(g, '#a8505a', -.12, y - .05, .5, y - .15, .62, y - .06, .5, y, 0, y + .02, .08, y + .5, -.12, y + .42, -.28, y + .54); poly(g, '#c4705f', -.12, y - .05, .5, y - .15, .3, y - .02, -.04, y + .02, -.12, y + .42, -.28, y + .54);
}
/** The basket the buttons end in. */
export function basket(g, { w, h }) {
  disc(g, '#5f86b5', .3, -h + .02, .2, 8); disc(g, '#c4505f', .68, -h, .2, 8); disc(g, '#d9b45a', .5, -h - .04, .17, 8);
  poly(g, WOOD, .14, 0, 0, -h, w, -h, w - .14, 0); poly(g, LIT, .14, 0, 0, -h, w * .55, -h, w * .5, 0);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) if ((r + i) % 2) rect(g, TOP, .16 + i * .17, -h + .16 + r * .16, .17, .09);
  rect(g, '#6e4a26', -.05, -h, w + .1, .13); rect(g, '#edc684', -.05, -h, w + .1, .05);
}
/** The wellingtons in front of the mirror. When he has them, two footprints are left in the dust. */
export function boots(g, t, got) {
  if (got) { for (const x of [-.32, .22]) poly(g, '#00000030', x - .2, .02, x - .14, -.05, x + .26, -.05, x + .32, .02); return; }
  const tap = Math.max(0, Math.sin(t * 2.2)) ** 8 * -.16;
  for (const [x, c, a] of [[-.36, '#d99a00', 0], [.22, '#ffc400', tap]]) place(g, x, 0, 1.12, () => { SHOES.boot(g, c); poly(g, '#fff3b0', -.27, -.78, -.2, -.78, -.18, -.3, -.25, -.3); rect(g, '#e0303a', -.33, -.72, .43, .08); }, a);
}
