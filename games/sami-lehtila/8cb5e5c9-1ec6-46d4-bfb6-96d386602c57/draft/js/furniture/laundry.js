// laundry: the wall and the furniture drawn for it
import { greyed, line, place, poly, rect, ring, rnd, shade, WALL_GREY } from '../props.js';
import { BANK, MANGLE } from '../rooms/laundry-plan.js';

const disc = (g, c, x, y, r, n = 12) => poly(g, c, ...ring(n, r).map((v, i) => v + (i % 2 ? y : x)));

/** Tiles to shoulder height, damp plaster over them and the pipes that feed the machines. */
export const wall = (g, w, h) => greyed(WALL_GREY, () => {
  rect(g, '#5a7f86', 0, -h, w, h);
  for (const [x, y, a, b] of [[.6, 9.4, 3.2, 1.3], [12.6, 10.6, 4.4, 1.5], [15.8, 6.4, 3, 1], [4.2, 6.7, 2, .8]]) poly(g, '#54777e', x, -y, x + a * .3, -y - b * .4, x + a, -y - b * .1, x + a * .85, -y + b * .6, x + a * .25, -y + b * .5);
  for (let r = 0; r < 6; r++) for (let i = 0; i < 25; i++) { const s = rnd(r * 31 + i); rect(g, s < .12 ? '#4f9aa0' : s < .5 ? '#3f6f7c' : '#44757f', i * .8 + .02, -4.8 + r * .8 + .02, .76, .76); rect(g, '#5b8d96', i * .8 + .02, -4.8 + r * .8 + .02, .76, .06); }
  rect(g, '#2f5560', 0, -5.05, w, .25); rect(g, '#8fb9bd', 0, -5.05, w, .08); rect(g, '#24404a', 0, -.22, w, .22);
  for (const [y, c] of [[10.75, '#a8643c'], [10.4, '#7f949c']]) { rect(g, shade(c, -.35), 0, -y, w, .2); rect(g, c, 0, -y, w, .11); for (let x = 1.3; x < w; x += 3.4) rect(g, shade(c, -.5), x, -y - .05, .14, .3); }
  for (const [x, c] of [[5.55, '#a8643c'], [11.62, '#7f949c']]) { rect(g, shade(c, -.35), x, -10.5, .2, 9.3); rect(g, c, x, -10.5, .1, 9.3); for (const y of [8.9, 4.6, 2.2]) rect(g, shade(c, -.5), x - .05, -y, .3, .14); }
  rect(g, '#40626a', 0, -h, w, .3);
});
export function lamp(g) {
  rect(g, '#22282e', -.03, -1.5, .06, 1.2); const light = g.createLinearGradient(0, 0, 0, 5); light.addColorStop(0, '#fff6d038'); light.addColorStop(1, '#fff6d000');
  poly(g, light, -.5, 0, .5, 0, 2.6, 5, -2.6, 5); poly(g, '#3f5a62', -.2, -.4, .2, -.4, .66, 0, -.66, 0); poly(g, '#6f929a', -.2, -.4, 0, -.4, -.12, 0, -.66, 0); poly(g, '#fff6d8', -.28, 0, .28, 0, .16, .18, -.16, .18);
}
/** Two washing machines on two, bolted to a plinth with drawers. The doors are the enemies'. */
export function bank(g, { w, h }, t) {
  const { plinth, w: mw, h: mh, rim, r } = BANK;
  rect(g, '#39474f', 0, -plinth, w, plinth); rect(g, '#22282e', .1, -.12, w - .2, .12);
  for (let i = 0; i < 2; i++) { const x = i * mw + .14; rect(g, '#5f727b', x, -plinth + .12, mw - .28, .58); rect(g, '#7f949c', x, -plinth + .12, mw - .28, .06); rect(g, '#c3ccd4', x + mw / 2 - .5, -plinth + .34, .72, .09); }
  for (let n = 0; n < 4; n++) {
    const x = (n % 2) * mw, y = -plinth - (n >> 1) * mh, m = x + mw / 2, c = y - rim - r;
    rect(g, '#8e9ca3', x + .03, y - mh + .03, mw - .06, mh - .06); poly(g, '#dfe7ea', x + .03, y - mh + .03, x + mw - .2, y - mh + .03, x + mw - .2, y - .1, x + .03, y - .1); poly(g, '#f6fafb', x + .03, y - mh + .03, x + mw * .62, y - mh + .03, x + mw * .2, y - .1, x + .03, y - .1);
    // the soap drawer and the knob, the drum behind the door
    rect(g, '#b4c0c6', x + .16, y - mh + .12, .7, .18); rect(g, '#7d8b93', x + .4, y - mh + .19, .22, .05); disc(g, '#7d8b93', x + mw - .45, y - mh + .22, .12, 8); line(g, '#f6fafb', .04, x + mw - .45, y - mh + .22, x + mw - .45 + Math.cos(t * .9 + n) * .1, y - mh + .22 + Math.sin(t * .9 + n) * .1);
    disc(g, '#7d8b93', m, c, r + .08, 18); disc(g, '#b4c0c6', m - .02, c - .02, r, 18); disc(g, '#28343b', m, c, r - .12, 18); disc(g, '#3f4f58', m + .04, c + .03, r - .24, 16);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; for (const k of [.42, .26]) rect(g, '#1b2429', m + .04 + Math.cos(a) * k - .02, c + .03 + Math.sin(a) * k - .02, .04, .04); }
    const cloth = ['#c4705f', '#7fa9c4', '#d9b45a', '#9a7fb8'][n]; poly(g, shade(cloth, -.25), m - .56, c + .3, m - .3, c + .1, m + .1, c + .22, m + .4, c + .12, m + .56, c + .32, m + .3, c + .58, m - .3, c + .58); poly(g, cloth, m - .56, c + .3, m - .3, c + .1, m + .1, c + .22, m, c + .58, m - .3, c + .58);
  }
  rect(g, '#5f727b', -.06, -h, w + .12, .16); rect(g, '#cfdadf', -.06, -h, w + .12, .07);
}
/** A wicker hamper with the wash of a week under its lid. */
export function hamper(g, { w, h }) {
  poly(g, '#7d5529', .16, 0, .02, -h + .3, w - .02, -h + .3, w - .16, 0); poly(g, '#a8783d', .16, 0, .02, -h + .3, w * .6, -h + .3, w * .56, 0);
  for (let r = 0; r < 5; r++) for (let i = 0; i < 7; i++) if ((r + i) % 2) rect(g, '#d3a35c', .2 + i * (w - .4) / 7, -.24 - r * .23, (w - .4) / 7, .12);
  for (const [x, c, l] of [[.3, '#c4705f', .5], [.85, '#e6dcc4', .34], [1.3, '#5f86b5', .62]]) { poly(g, shade(c, -.25), x - .16, -h + .16, x + .28, -h + .16, x + .22, -h + .2 + l, x + .02, -h + .12 + l, x - .1, -h + .24 + l); poly(g, c, x - .16, -h + .16, x + .06, -h + .16, x + .02, -h + .12 + l, x - .1, -h + .24 + l); }
  rect(g, '#6e4a26', -.06, -h, w + .12, .2); rect(g, '#edc684', -.06, -h, w + .12, .08);
}
const plank = (g, w) => { for (const x of [.35, w - .35]) poly(g, '#39474f', x - .06, .1, x + .06, .1, x + .06, .6, x - .06, .46); rect(g, '#6e4a26', 0, 0, w, .2); rect(g, '#d3a35c', -.05, 0, w + .1, .09); };
export function towels(g, { w }) {
  [['#d98ba8', 1.55], ['#7fa9c4', 1.6], ['#e6d3a0', 1.52]].forEach(([c, x], i) => { const y = -.24 * i; poly(g, shade(c, -.25), x - .42, y, x - .45, y - .22, x + .45, y - .22, x + .42, y); poly(g, c, x - .42, y, x - .45, y - .22, x + .2, y - .22, x + .16, y); rect(g, shade(c, .4), x - .44, y - .13, .6, .04); });
  plank(g, w);
}
/** Washing powder, a bottle and a jar of pegs. */
export function soaps(g, { w }) {
  poly(g, '#a8505a', 1.1, 0, 1.1, -.86, 1.62, -.86, 1.62, 0); rect(g, '#c4705f', 1.1, -.86, .36, .86); poly(g, '#f3ead2', 1.2, -.46, 1.36, -.66, 1.52, -.46, 1.36, -.24); rect(g, '#e6dcc4', 1.1, -.86, .52, .1);
  poly(g, '#4f8f9a', 1.82, 0, 1.78, -.46, 1.9, -.62, 2.06, -.62, 2.14, -.46, 2.12, 0); rect(g, '#d9b45a', 1.91, -.76, .14, .15); rect(g, '#cfe0e2', 1.84, -.36, .24, .2);
  plank(g, w);
}
/** A long table for folding, a crate of soap under it and the iron at rest on it. */
export function table(g, { w, h }) {
  rect(g, '#5a3a20', .2, -.62, w - .4, .14); rect(g, '#8a6231', .2, -.62, w - .4, .06);
  poly(g, '#8e9ca3', 1.1, -.62, .98, -1.24, 2.3, -1.24, 2.18, -.62); poly(g, '#b4c0c6', 1.1, -.62, .98, -1.24, 1.7, -1.24, 1.68, -.62); rect(g, '#dfe7ea', .92, -1.28, 1.44, .1); for (const [x, c] of [[1.2, '#d9b45a'], [1.62, '#e6dcc4'], [2, '#c4705f']]) poly(g, c, x - .24, -1.28, x - .14, -1.5, x + .14, -1.54, x + .26, -1.28);
  for (const x of [.12, w - .34]) { rect(g, '#5a3a20', x, -h, .22, h); rect(g, '#8a6231', x, -h, .08, h); }
  rect(g, '#cfc4ac', 0, -h, w, .42); for (let i = 0; i < 6; i++) poly(g, i % 2 ? '#b9ad94' : '#e6dcc4', i * w / 6, -h + .1, (i + 1) * w / 6, -h + .1, (i + .9) * w / 6, -h + .5, (i + .1) * w / 6, -h + .5);
  rect(g, '#f3ead2', -.06, -h, w + .12, .12);
}
/** The mangle: two rollers in an iron frame, turned by a great wheel. Its rollers turn with the sheet. */
export function mangle(g, { w, h }, t) {
  const m = -MANGLE.mouth, turn = t * .8;
  for (const x of [.12, w - .4]) { poly(g, '#24404a', x - .14, 0, x, -1.2, x, -h + .2, x + .28, -h + .2, x + .28, -1.2, x + .42, 0); poly(g, '#3f6f7c', x - .14, 0, x, -1.2, x, -h + .2, x + .1, -h + .2, x + .1, -1.2, x + .06, 0); }
  rect(g, '#2f5560', .1, -2.5, w - .2, .14); rect(g, '#2f5560', .1, -.7, w - .2, .16);
  rect(g, '#1b2f37', .1, m - .7, w - .2, 1.3); rect(g, '#3f6f7c', .16, m + .5, w - .32, .62); rect(g, '#5b8d96', .16, m + .5, w - .32, .08);
  place(g, w - .5, -1.25, .9, () => { const o = ring(14, .82); line(g, '#6d2a30', .17, ...o, o[0], o[1]); line(g, '#a8505a', .08, ...o, o[0], o[1]); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; line(g, '#a8505a', .08, 0, 0, Math.cos(a) * .8, Math.sin(a) * .8); } disc(g, '#d9b45a', 0, 0, .15, 8); }, turn);
  rect(g, '#24404a', -.05, -h, w + .1, .3); rect(g, '#6fa3ad', -.05, -h, w + .1, .1); for (const x of [.3, w - .3]) disc(g, '#d9b45a', x, -h + .2, .06, 6);
}

// ---- the lines and what has been drying on them for a while
const WASH = {
  shirt(g, c) { for (const d of [-1, 1]) poly(g, shade(c, d < 0 ? .08 : -.3), d * .3, 0, d * .62, .62, d * .42, .74, d * .26, .42); poly(g, shade(c, -.2), -.34, 0, .34, 0, .32, 1.3, -.32, 1.3); poly(g, c, -.34, 0, .04, 0, 0, 1.3, -.32, 1.3); poly(g, shade(c, -.5), -.12, 0, .12, 0, 0, .18); for (const y of [.4, .7, 1]) rect(g, '#f3ead2', .04, y, .05, .05); },
  johns(g, c) { poly(g, shade(c, -.25), -.32, 0, .32, 0, .38, 1.45, .12, 1.45, 0, .55, -.12, 1.45, -.38, 1.45); poly(g, c, -.32, 0, .04, 0, 0, .55, -.12, 1.45, -.38, 1.45); rect(g, shade(c, .4), -.33, 0, .66, .1); for (const d of [-1, 1]) rect(g, shade(c, -.45), d * .25 - .13, 1.36, .26, .1); poly(g, '#c4705f', .08, .3, .24, .28, .25, .46, .09, .47); },
  briefs(g, c) { poly(g, shade(c, -.22), -.34, 0, .34, 0, .36, .26, .1, .52, -.1, .52, -.36, .26); poly(g, c, -.34, 0, .02, 0, 0, .52, -.1, .52, -.36, .26); rect(g, shade(c, .45), -.35, 0, .7, .08); for (const [x, y] of [[-.18, .2], [.12, .24], [-.02, .36]]) rect(g, '#c4505f', x, y, .07, .07); },
  towel(g, c) { poly(g, shade(c, -.2), -.36, 0, .36, 0, .35, 1.1, -.35, 1.1); poly(g, c, -.36, 0, .1, 0, .02, 1.1, -.35, 1.1); for (const y of [.8, .94]) rect(g, shade(c, .5), -.35, y, .7, .06); },
  bib(g, c) { poly(g, shade(c, -.2), -.24, 0, .24, 0, .34, .5, .3, .95, -.3, .95, -.34, .5); poly(g, c, -.24, 0, .02, 0, 0, .95, -.3, .95, -.34, .5); rect(g, shade(c, -.35), -.16, .5, .32, .26); },
};
const HUNG = [
  [['briefs', '#e6dcc4', 1.25], ['shirt', '#c4705f', 2.35], ['johns', '#d9b0a8', 3.35], ['towel', '#d9b45a', 4.45], ['briefs', '#7fa9c4', 5.4], ['bib', '#8fb58a', 6.2]],
  [['johns', '#8fb58a', .7], ['briefs', '#d98ba8', 2.3], ['briefs', '#e6d3a0', 3.3], ['shirt', '#5f86b5', 4.55], ['towel', '#c98a5a', 5.55]],
];
/** A line between two brackets hung from the ceiling, tight enough to walk on. */
export function clothesLine(g, { w, up, n }, t) {
  const top = up - 11.5;
  for (const [x, d] of [[0, 1], [w, -1]]) { rect(g, '#24404a', x - .07, top, .14, -top + .1); rect(g, '#6f929a', x - .07, top, .05, -top + .1); poly(g, '#24404a', x, -.7, x + d * .6, -.02, x + d * .46, -.02, x, -.5); disc(g, '#6d2a30', x, .05, .17, 8); disc(g, '#d9b45a', x, .05, .07, 6); }
  for (const [kind, c, x] of HUNG[n]) { place(g, x, .06, 1, () => WASH[kind](g, c), Math.sin(t * 1.3 + x) * .035); for (const d of [-.24, .24]) { rect(g, '#8a6231', x + d - .04, -.12, .08, .3); rect(g, '#edc684', x + d - .04, -.12, .035, .3); } }
  rect(g, '#8f8468', 0, 0, w, .1); rect(g, '#f3ead2', 0, 0, w, .05);
}
