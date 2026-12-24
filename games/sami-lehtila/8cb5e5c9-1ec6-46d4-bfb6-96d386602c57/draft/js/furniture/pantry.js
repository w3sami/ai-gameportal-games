// pantry: the furniture drawn for it
import { CORK } from '../enemies/pantry.js';
import { line, place, poly, rect, rnd, shade } from '../props.js';
import { disc, floor, max, sin } from '../rooms/pantry-plan.js';

export const nothing = () => {};

// ---- still things
const WOOD = '#a97c3f';
const IRON = '#59626a';
const TIN_ART = {
  fish(g) { poly(g, '#f4f1e8', -.24, 0, -.08, -.12, .1, -.08, .16, 0, .1, .08, -.08, .12); poly(g, '#f4f1e8', .12, 0, .26, -.12, .26, .12); rect(g, '#2a2f35', -.15, -.04, .04, .04); },
  tomato(g) { disc(g, '#e04a34', 0, .02, .16, 8); poly(g, '#5fa04a', -.12, -.12, 0, -.08, .12, -.12, .04, -.03, -.04, -.03); },
  peas(g) { poly(g, '#4f8a3f', -.26, -.04, -.1, .1, .1, .1, .26, -.04, .1, -.1, -.1, -.1); for (const x of [-.12, 0, .12]) disc(g, '#a8d86a', x, 0, .06, 6); },
  pear(g) { poly(g, '#d8c04a', -.06, -.16, .06, -.16, .15, .06, .08, .16, -.08, .16, -.15, .06); rect(g, '#6b4a22', -.015, -.23, .03, .08); },
};
const TIN_COLORS = [['fish', '#3f6f9f'], ['tomato', '#e8dcc0'], ['peas', '#e6d9a8'], ['pear', '#8a4f5d'], ['fish', '#b0573c'], ['pear', '#4a7a72']];
/** A tin on its base, `w` by `h`. */
function tin(g, w, h, n) {
  const [art, c] = TIN_COLORS[floor(rnd(n) * TIN_COLORS.length)], r = w / 2;
  rect(g, '#8f9aa4', -r, -h, w, h); rect(g, '#c9d3db', -r, -h, w * .38, h);
  rect(g, shade(c, -.22), -r, -h + .13, w, h - .26); rect(g, c, -r, -h + .13, w * .66, h - .26); rect(g, shade(c, .25), -r, -h + .13, w * .14, h - .26);
  place(g, 0, -h / 2, w * 1.15, () => TIN_ART[art](g));
  for (const y of [-h, -.06]) { rect(g, '#dde5eb', -r - .02, y, w + .04, .06); rect(g, '#6b757e', -r - .02, y + .045, w + .04, .02); }
}
const sack = (g, x, y, w, h, c, lean = 0) => place(g, x, y, 1, () => {
  const r = w / 2;
  poly(g, shade(c, -.2), -r * .9, 0, -r, -h * .3, -r * .82, -h * .74, -r * .3, -h * .86, r * .3, -h * .86, r * .86, -h * .72, r, -h * .28, r * .88, 0);
  poly(g, c, -r * .9, 0, -r, -h * .3, -r * .82, -h * .74, -r * .3, -h * .86, r * .1, -h * .86, r * .34, -h * .4, r * .2, 0);
  poly(g, shade(c, .25), -r, -h * .3, -r * .82, -h * .74, -r * .3, -h * .86, -r * .5, -h * .5);
  poly(g, shade(c, .12), -r * .3, -h * .86, -r * .44, -h, 0, -h * .95, r * .4, -h * 1.02, r * .3, -h * .86); rect(g, '#7a4b32', -r * .34, -h * .9, r * .68, .07);
  // an ear of wheat
  line(g, '#a8702c', .04, 0, -h * .16, 0, -h * .5); for (let i = 0; i < 3; i++) for (const d of [-1, 1]) poly(g, '#c98a2e', 0, -h * .3 - i * .13, d * .13, -h * .38 - i * .13, d * .1, -h * .3 - i * .13 - .14, 0, -h * .3 - i * .13 - .06);
}, lean);

/** A jar of jam under its cloth cap. */
function jamjar(g, x, y, c, h = .62) { rect(g, '#c9dbe0', x - .2, y - h, .4, h); rect(g, c, x - .17, y - h * .82, .34, h * .78); rect(g, shade(c, .3), x - .17, y - h * .82, .09, h * .78); rect(g, '#f0e6cc', x - .13, y - h * .55, .26, .2); poly(g, '#b8483a', x - .26, y - h + .06, x - .19, y - h - .13, x + .19, y - h - .13, x + .26, y - h + .06); poly(g, '#d98a7a', x - .26, y - h + .06, x - .19, y - h - .13, x, y - h - .13, x - .06, y - h + .06); }

// The rack is a stair of three boards; each leaves the next one's end open.
export const RACK = { x: 1.7, w: 5.6, boards: [[0, 3.5, 2.6], [2, 3.6, 5.2], [0, 3.5, 7.9]] };
export function rack(g, { seed }) {
  rect(g, '#2b1b1238', 0, -7.9, 3.5, 7.9); rect(g, '#2b1b1238', 3.5, -5.2, 2.1, 5.2);
  for (const [x, h] of [[0, 7.9], [3.32, 7.9], [5.42, 5.2]]) { rect(g, '#7d5529', x, -h, .18, h); rect(g, '#a8783d', x, -h, .06, h); }
  poly(g, '#6e4a26', 2.1, -5.05, 2.35, -5.05, 3.36, -4.05, 3.36, -3.75);
  // potatoes and apples in crates below, the kept goods against the back wall
  for (const [x, w, c] of [[.3, 1.45, '#b98a52'], [1.86, 1.35, '#b8483a']]) {
    for (let r = 0; r < 2; r++) for (let i = 0; i < 5 - r; i++) { const s = seed + x + i * 3 + r * 7, px = x + .2 + (i + r * .5) * (w - .4) / 4, py = -.98 - r * .2 - rnd(s) * .05; disc(g, shade(c, -.2 + rnd(s + 1) * .15), px, py, .2, 7, rnd(s)); disc(g, shade(c, .15), px - .05, py - .05, .11, 6); }
    for (const y of [-.94, -.48]) { rect(g, '#6e4a26', x, y, w, .44); rect(g, '#b98a4a', x + .03, y + .03, w - .06, .36); rect(g, '#cfa05c', x + .03, y + .03, w - .06, .07); }
    for (const dx of [0, w - .13]) rect(g, '#8a6231', x + dx, -.98, .13, .98);
  }
  const jam = (x, y, c, h) => jamjar(g, x, y, c, h);
  [[.45, '#8e2f4a'], [.92, '#c4611f'], [2.2, '#5b7d4b']].forEach(([x, c]) => jam(x, -2.6, c)); jam(.7, -3.32, '#c79a45', .5);
  for (const [x, k] of [[4.05, 0], [4.6, 1], [5.12, 2]]) place(g, x, -5.2, 1, () => tin(g, .5, .62, seed + k * 2.3)); place(g, 4.86, -5.82, 1, () => tin(g, .5, .62, seed + 9));
  for (const [x, w, h] of RACK.boards) { rect(g, '#7d5529', x, -h, w, .22); rect(g, '#d3a35c', x - .05, -h, w + .1, .09); rect(g, '#5a3a20', x, -h + .19, w, .04); }
  rect(g, '#7d5529', 0, -.14, 5.6, .14);
  // the burst cardboard box the tins come from
  poly(g, '#8a6231', .5, -8.98, 1.3, -8.98, 1.42, -8.9, 1.42, -7.9, .5, -7.9); poly(g, '#3a2517', .5, -8.88, 1.24, -8.88, 1.3, -8.82, 1.3, -8.0, .5, -8.0); poly(g, '#9c7440', .12, -7.9, .12, -9, .95, -9, .8, -8.7, .92, -8.45, .76, -8.2, .86, -7.9); poly(g, '#c09355', .12, -7.9, .12, -9, .48, -9, .4, -7.9);
  poly(g, '#d3a96a', .12, -9, .95, -9, 1.36, -9.3, .44, -9.24); rect(g, '#e6d3a4', .12, -8.54, .7, .13);
}
export function barrel(g, { w, h }) {
  const m = w / 2;
  poly(g, '#7d5529', .1, 0, 0, -h * .5, .1, -h, w - .1, -h, w, -h * .5, w - .1, 0); poly(g, '#a8783d', .1, 0, 0, -h * .5, .1, -h, m * .9, -h, m * .8, -h * .5, m * .9, 0); poly(g, '#c59a55', .1, 0, 0, -h * .5, .1, -h, .32, -h, .24, -h * .5, .32, 0);
  for (const x of [.42, .74, 1.02]) line(g, '#5a3a20', .025, x, 0, x + (x - m) * .12, -h * .5, x, -h);
  for (const y of [.2, .74]) { rect(g, IRON, .02, -h * y - .14, w - .04, .14); rect(g, '#8f9aa4', .02, -h * y - .14, w * .4, .05); }
  poly(g, '#c59a55', .1, -h, .24, -h - .2, w - .24, -h - .2, w - .1, -h, w - .24, -h + .1, .24, -h + .1); poly(g, '#2b1b12', .2, -h, .3, -h - .13, w - .3, -h - .13, w - .2, -h, w - .3, -h + .04, .3, -h + .04);
  poly(g, '#7fae3a', .24, -h + .01, .36, -h - .06, w - .36, -h - .06, w - .24, -h + .01, w - .32, -h + .04, .32, -h + .04); poly(g, '#b5d66a', .4, -h - .02, .5, -h - .05, w - .62, -h - .05, w - .7, -h - .02);
}
export const PYRAMID = { x: 13.9, w: .86, h: .95, rows: [5, 4, 3, 2] };
export function pyramid(g, { seed }) {
  const { w, h, rows } = PYRAMID;
  rows.forEach((n, r) => { for (let i = 0; i < n; i++) place(g, (r * .5 + i + .5) * w, -r * h, 1, () => tin(g, w - .04, h, seed + r * 7.7 + i * 2.9)); });
}
export function sacks(g) { sack(g, .5, 0, 1.15, 1.15, '#cbb98e', -.03); sack(g, 1.3, 0, 1, 1, '#b9a678', .05); }
// hangs from the ceiling; you walk on the plank, the meat hangs from the bar below
export function meatrail(g, { w }) {
  for (const x of [.35, w - .35]) { rect(g, IRON, x - .03, -4.2, .06, 4.2); for (let y = -4; y < 0; y += .34) rect(g, '#8f9aa4', x - .06, y, .12, .16); }
  rect(g, IRON, .1, .36, w - .2, .08); for (const x of [.35, w - .35]) rect(g, IRON, x - .04, .1, .08, .3);
  const hook = (x) => line(g, '#c3ccd4', .05, x, .36, x + .08, .46, x, .6);
  // a string of sausages, a salami in its net, garlic
  hook(.85); let sx = .85; for (let i = 0; i < 4; i++) { const y = .62 + i * .5, d = i % 2 ? .1 : -.1; place(g, sx + d * .4, y, 1, () => { poly(g, '#8e4030', -.12, .08, 0, 0, .12, .08, .14, .38, 0, .48, -.14, .38); poly(g, '#c06a4c', -.12, .08, 0, 0, .02, .02, -.02, .46, -.14, .38); }, d); }
  hook(3.35); poly(g, '#7a3038', 3.17, .7, 3.35, .6, 3.53, .7, 3.55, 1.95, 3.35, 2.08, 3.15, 1.95); poly(g, '#a84a50', 3.17, .7, 3.35, .6, 3.37, 2.07, 3.15, 1.95); for (const y of [.86, 1.2, 1.54, 1.86]) line(g, '#e8dcc0', .03, 3.15, y, 3.55, y + .06);
  hook(4.05); line(g, '#b9a678', .06, 4.05, .58, 4.05, 1.8); for (let i = 0; i < 4; i++) for (const d of [-1, 1]) { const x = 4.05 + d * .13, y = .9 + i * .28 + (d > 0 ? .1 : 0); poly(g, '#d9d0c0', x - .15, y, x, y - .19, x + .15, y, x + .08, y + .12, x - .08, y + .12); poly(g, '#f4eee2', x - .15, y, x, y - .19, x, y + .12, x - .08, y + .12); }
  rect(g, '#6e4a26', 0, 0, w, .22); rect(g, '#d3a35c', -.05, 0, w + .1, .09);
}
export function cheese(g) {
  disc(g, '#b5882e', .1, -.7, .72, 12); disc(g, '#e8c25a', 0, -.7, .72, 12); disc(g, '#f3d784', -.03, -.73, .58, 12);
  for (const [x, y, r] of [[-.25, -1, .13], [.2, -1.08, .09], [-.32, -.5, .1], [.05, -.36, .12], [.02, -.78, .08]]) { disc(g, '#b5882e', x, y, r, 8); disc(g, '#8f6a22', x + .02, y + .02, r * .7, 8); }
  poly(g, '#6e4a26', -.62, 0, -.42, -.2, .42, -.2, .62, 0);
}
export function shelf(g, { w }) {
  for (const x of [.35, w - .35]) poly(g, '#6e4a26', x - .07, 0, x + .07, 0, x + .07, .62, x - .07, .5);
  [[2.45, '#8e2f4a'], [2.9, '#c79a45'], [3.3, '#5b7d4b']].forEach(([x, c], i) => jamjar(g, x, 0, c, .6 + (i % 2) * .16));
  rect(g, '#7d5529', 0, 0, w, .2); rect(g, '#d3a35c', -.05, 0, w + .1, .09);
}
export function winerack(g, { w, h }) {
  rect(g, '#3a2517', 0, -h, w, h); g.save(); g.beginPath(); g.rect(.08, -h + .1, w - .16, h - .2); g.clip();
  for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) { const x = .3 + i * .6 + (r % 2) * .3, y = -.35 - r * .6; if (r === 1 && i === 0) continue; const c = ['#3f6a4a', '#5a2f45', '#4a5a34'][(r + i) % 3]; disc(g, c, x, y, .23, 8); disc(g, shade(c, .3), x - .04, y - .04, .14, 8); disc(g, shade(c, -.4), x, y, .08, 8); }
  for (let k = -3; k < 6; k++) { line(g, '#a8783d', .07, k * .6, 0, k * .6 + h, -h); line(g, '#8a6231', .07, k * .6, -h, k * .6 + h, 0); }
  g.restore();
  for (const x of [0, w - .12]) rect(g, '#8a6231', x, -h, .12, h); rect(g, '#8a6231', 0, -.12, w, .12); rect(g, '#7d5529', -.05, -h, w + .1, .2); rect(g, '#d3a35c', -.08, -h, w + .16, .09);
}
// dried herbs from a nail, heads down
export const herbs = (g, { tint }) => { line(g, '#b9a678', .04, 0, 0, 0, .3); for (const [a, k] of [[-.32, 0], [.3, 0], [-.14, .1], [.12, .1]]) place(g, 0, .28, 1, () => { poly(g, shade(tint, a < 0 ? .15 : -.15), -.05, 0, .05, 0, .17, .75 + k, 0, 1.1 + k, -.17, .75 + k); }, a); rect(g, '#b8483a', -.12, .3, .24, .1); };
CORK.air = (CORK.from - CORK.to) / CORK.speed;

/** The cellar key: big, old and golden, on a red ribbon. */
export function cellarKey(g, t) {
  const hop = max(0, sin(t * 2.2)) ** 4;
  g.translate(-.1, -.24 - hop * .12); g.rotate(.42 + sin(t * 2.2) * .05);
  const shape = (c, o) => {
    for (const [x, y] of [[-.17, -1.12], [.17, -1.12], [0, -1.36]]) disc(g, c, x, y, .19 + o, 10);
    rect(g, c, -.075 - o, -1, .15 + o * 2, 1 + o); rect(g, c, -.15 - o, -.92 - o, .3 + o * 2, .1 + o * 2);
    rect(g, c, .05, -.38 - o, .3 + o, .14 + o * 2); rect(g, c, .05, -.15 - o, .36 + o, .15 + o * 2); rect(g, c, .27 - o, -.3 - o, .08 + o * 2, .1 + o);
  };
  shape('#4a2a08', .055); shape('#ffc52e', 0);
  rect(g, '#fff0a0', -.075, -.8, .05, .78); rect(g, '#d98a12', .03, -.8, .045, .8); rect(g, '#fff0a0', -.15, -.92, .3, .035);
  for (const [x, y] of [[-.17, -1.12], [.17, -1.12], [0, -1.36]]) { disc(g, '#fff0a0', x - .02, y - .03, .13, 10); disc(g, '#4a2a08', x, y, .085, 8); }
  poly(g, '#ff3f4a', -.24, -1.14, -.1, -1.06, -.34, -.62, -.42, -.74, -.52, -.7); poly(g, '#b8182c', -.24, -1.14, -.14, -1.08, -.3, -.5, -.38, -.58, -.44, -.52);
}
