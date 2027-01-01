// The earth of the two yards, on both sides of the cellar: its layers and stones, and what lies buried in it.
// Unit: tile, 0,0 the yard's west end at the lawn. What is buried is in proportion to Viljo, 1.5 tall. Nothing moves, so each yard is drawn once for a scale and kept.
import { line, poly, rect, ring, rnd, shade } from './paint.js';

const W = 20, SHAFT = [9.4, 10.6]; // how wide a yard is, and where the ladder down to the sewer goes through it
const disc = (g, c, x, y, r, n = 10) => poly(g, c, ...ring(n, r, .2).map((v, i) => v + (i % 2 ? y : x)));
const at = (g, x, y, turn, draw, size = 1) => { g.save(); g.translate(x, y); g.rotate(turn); g.scale(size, size); draw(); g.restore(); };

// ---- the ground itself
const LAYERS = [[1.5, '#4a3626', .35], [4.4, '#3a2c22', .5], [7.6, '#493227', .55], [10.6, '#332a2a', .45]]; // from this depth on, the colour, how uneven
function layers(g, seed) {
  rect(g, '#2b2019', 0, 0, W, 13.5);
  LAYERS.forEach(([y, color, rough], n) => {
    const edge = Array.from({ length: 15 }, (_, i) => [i / 14 * W, y + (rnd(seed + n * 40 + i) - .5) * rough * 2]);
    poly(g, shade(color, .13), ...edge.flat(), W, 13.5, 0, 13.5); poly(g, color, ...edge.flatMap(([x, d]) => [x, d + .13]), W, 13.5, 0, 13.5);
  });
  // facets a little lighter or darker than what they lie in
  for (let i = 0; i < 70; i++) { const x = rnd(seed + i * 3.1) * W, y = 1 + rnd(seed + i * 5.7) * 12, r = .25 + rnd(seed + i) * .75; poly(g, i % 2 ? '#0000001c' : '#ffffff0b', x - r, y, x - r * .2, y - r * .45, x + r, y - r * .1, x + r * .3, y + r * .4); }
}
/** A stone of angles: its lit side up to the left. */
function stone(g, x, y, r, seed, color) {
  const n = 7, p = Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 + rnd(seed) * 2, k = r * (.75 + rnd(seed + i) * .4); return [Math.cos(a) * k * 1.25, Math.sin(a) * k * .85]; });
  at(g, x, y, 0, () => {
    poly(g, '#00000048', ...p.flatMap(([a, b]) => [a * 1.07 + .03, b * 1.07 + .07])); poly(g, color, ...p.flat());
    p.forEach(([a, b], i) => { const [c, d] = p[(i + 1) % n], light = -(a + c) * .5 - (b + d) * .9; poly(g, shade(color, Math.max(-.38, Math.min(.3, light / r * .24))), a, b, c, d, r * -.12, r * -.16); });
  });
}
function stones(g, seed, free) {
  const colors = ['#6f6a68', '#7d7266', '#5c5f68', '#80705a'];
  for (let i = 0, put = []; i < 420 && put.length < 48; i++) {
    const r = i < 60 ? .45 + rnd(seed + i * 1.7) * .4 : .1 + rnd(seed + i * 1.7) * .22, x = r * 1.3 + rnd(seed + i * 2.3) * (W - r * 2.6), y = 1.4 + r + rnd(seed + i * 4.1) * (11.8 - r * 2);
    if (x + r * 1.4 > SHAFT[0] && x - r * 1.4 < SHAFT[1]) continue;
    if ([...free, ...put].some(([a, b, q]) => Math.hypot(a - x, b - y) < q + r * 1.5)) continue;
    put.push([x, y, r]); stone(g, x, y, r, seed + i, colors[i % 4]);
  }
}

// ---- what is buried in the east: a pirate's treasure
const GOLD = ['#fff0a0', '#ffc933', '#c98a12'];
const coin = (g, x, y, r = .13) => { poly(g, GOLD[2], ...ring(9, r).map((v, i) => (i % 2 ? v * .62 + y + .04 : v + x))); poly(g, GOLD[1], ...ring(9, r).map((v, i) => (i % 2 ? v * .62 + y : v + x))); poly(g, GOLD[0], x - r * .55, y - r * .1, x, y - r * .4, x + r * .2, y - r * .3, x - r * .3, y + r * .1); };
function gem(g, x, y, r, c) { poly(g, shade(c, -.3), x - r, y - r * .3, x - r * .5, y - r * .8, x + r * .5, y - r * .8, x + r, y - r * .3, x, y + r); poly(g, c, x - r, y - r * .3, x + r * .3, y - r * .3, x, y + r); poly(g, shade(c, .5), x - r * .5, y - r * .8, x + r * .5, y - r * .8, x + r * .3, y - r * .3, x - r * .5, y - r * .3); }
function chest(g) {
  const wood = '#8a4f28', iron = '#d9a637';
  const glow = g.createRadialGradient(0, -1.3, .2, 0, -1.3, 3.2); glow.addColorStop(0, '#ffdc6a80'); glow.addColorStop(1, '#ffdc6a00'); g.fillStyle = glow; g.fillRect(-3.4, -4.6, 6.8, 5.6);
  // the lid, thrown open behind
  poly(g, shade(wood, -.5), -1.75, -1.35, -1.95, -2.35, -1.5, -2.95, 1.5, -2.95, 1.95, -2.35, 1.75, -1.35); poly(g, shade(wood, -.68), -1.5, -1.35, -1.65, -2.25, -1.3, -2.68, 1.3, -2.68, 1.65, -2.25, 1.5, -1.35);
  for (const x of [-1.05, .8]) rect(g, shade(iron, -.35), x, -2.95, .25, 1.6);
  // the gold heaped in it
  poly(g, GOLD[2], -1.6, -1.25, -1.2, -1.75, -.5, -2.1, .3, -2.2, 1, -1.85, 1.6, -1.25); poly(g, GOLD[1], -1.5, -1.25, -1.1, -1.68, -.45, -2, .1, -2.1, .3, -1.25);
  for (let i = 0; i < 26; i++) { const x = -1.35 + rnd(i + 3) * 2.7; coin(g, x, -1.3 - rnd(i * 7) * (.75 - Math.abs(x) * .42), .15); }
  gem(g, -.75, -1.75, .2, '#e23b5a'); gem(g, .65, -1.85, .22, '#35b7e8'); gem(g, 1.1, -1.5, .15, '#46d07a');
  poly(g, GOLD[2], -.45, -2.02, -.55, -2.6, -.25, -2.32, -.02, -2.75, .22, -2.32, .52, -2.6, .42, -2.02); poly(g, GOLD[0], -.45, -2.02, -.55, -2.6, -.25, -2.32, -.02, -2.75, -.02, -2.02); rect(g, GOLD[1], -.45, -2.14, .87, .14); disc(g, '#e23b5a', -.02, -2.2, .09, 6);
  // the box
  poly(g, shade(wood, -.35), -1.75, -1.35, 1.75, -1.35, 1.6, .15, -1.6, .15); poly(g, wood, -1.75, -1.35, 1.75, -1.35, 1.72, -1, -1.72, -1);
  for (const y of [-.95, -.45]) rect(g, shade(wood, -.08), -1.66, y, 3.3, .36);
  for (const x of [-1.7, -.98, .74, 1.43]) { rect(g, iron, x, -1.38, .27, 1.55); rect(g, shade(iron, .4), x, -1.38, .08, 1.55); for (const y of [-1.2, -.6, -.05]) disc(g, shade(iron, -.45), x + .14, y, .05, 6); }
  rect(g, iron, -1.8, -1.42, 3.6, .16); poly(g, shade(iron, -.25), -.28, -1.42, .28, -1.42, .28, -.85, 0, -.68, -.28, -.85); poly(g, iron, -.28, -1.42, 0, -1.42, 0, -.68, -.28, -.85); disc(g, '#2a1a10', 0, -1.12, .08, 7); rect(g, '#2a1a10', -.035, -1.1, .07, .2);
}
function skull(g) {
  poly(g, '#efe6cc', -.42, -.1, -.38, -.5, -.05, -.68, .32, -.55, .43, -.15, .3, .08, .28, .28, -.2, .28, -.24, .08); poly(g, '#c4b797', .1, -.65, .32, -.55, .43, -.15, .3, .08, .28, .28, .12, .28);
  disc(g, '#2c211c', -.15, -.1, .11, 7); disc(g, '#2c211c', .19, -.1, .1, 7); poly(g, '#2c211c', .03, .02, .09, .13, -.03, .13); for (const x of [-.1, .02, .14]) line(g, '#2c211c', .025, x, .18, x, .28);
}
function hat(g) { poly(g, '#1c1a26', -.75, -.42, -.35, -.62, -.3, -1.02, .1, -1.15, .42, -.95, .42, -.6, .78, -.42, .3, -.3, -.3, -.3); poly(g, '#33304a', -.75, -.42, -.35, -.62, -.3, -1.02, .1, -1.15, 0, -.5); line(g, GOLD[1], .05, -.72, -.42, -.3, -.32, .3, -.32, .75, -.42); }
function sword(g) { poly(g, '#c9d3de', -.08, 0, .08, 0, .13, -1.6, .02, -2.1, -.13, -1.6); poly(g, '#8593a3', 0, 0, .08, 0, .13, -1.6, .02, -2.1); rect(g, GOLD[1], -.36, 0, .72, .13); rect(g, '#6a3a22', -.07, .13, .14, .42); disc(g, GOLD[1], 0, .6, .11, 7); }
function amphora(g) {
  g.strokeStyle = '#8f4a2a'; g.lineWidth = .09; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * .16, -1.35); g.lineTo(d * .5, -1.2); g.lineTo(d * .42, -.85); g.stroke(); }
  poly(g, '#b5643a', -.14, 0, -.5, -.6, -.45, -.95, -.17, -1.15, -.2, -1.5, .2, -1.5, .17, -1.15, .45, -.95, .5, -.6, .14, 0); poly(g, '#d08a58', -.14, 0, -.5, -.6, -.45, -.95, -.17, -1.15, -.2, -1.5, -.06, -1.5, -.1, -.5);
  poly(g, '#2f2430', -.49, -.72, .49, -.72, .5, -.58, -.5, -.58); for (let i = 0; i < 5; i++) poly(g, '#f0d9a0', -.4 + i * .18, -.6, -.32 + i * .18, -.7, -.24 + i * .18, -.6);
  poly(g, '#3a2c22', .1, -1.5, .22, -1.5, .18, -1.28);
}
/** A mole in its tunnel, a lamp on its helmet. */
function mole(g) {
  poly(g, '#17110f', -2.6, -.35, -1.9, -.75, -.6, -.85, .7, -.8, 1.15, -.35, 1, .3, .2, .48, -1.6, .45, -2.5, .2);
  const beam = g.createLinearGradient(.45, 0, 1.1, 0); beam.addColorStop(0, '#fff2a8c0'); beam.addColorStop(1, '#fff2a800'); poly(g, beam, .42, -.42, 1.12, -.68, 1.12, 0);
  poly(g, '#4d4658', -.95, .42, -.98, -.1, -.6, -.5, 0, -.55, .4, -.25, .55, .1, .3, .42); poly(g, '#6c6379', -.98, -.1, -.6, -.5, 0, -.55, .4, -.25, -.2, -.1); poly(g, '#f09aa8', .5, 0, .74, .08, .52, .2);
  disc(g, '#14101a', .28, -.06, .05, 6); poly(g, '#ffce3a', -.28, -.42, -.2, -.72, .12, -.76, .38, -.42); rect(g, '#d99a12', -.34, -.44, .82, .08); disc(g, '#fffbe0', .34, -.52, .09, 7); for (const x of [.1, -.55]) poly(g, '#f0b6b0', x, .44, x + .02, .26, x + .3, .34, x + .34, .46);
}
function east(g) {
  const hoard = (x, y, turn, draw) => at(g, x, y, turn, draw, .43);
  hoard(6.4, 6.6, -.13, () => chest(g));
  for (const [x, y] of [[5.4, 6.75], [5.55, 6.9], [7.35, 6.6], [7.5, 6.75], [7.7, 6.5], [6.9, 6.95], [5.9, 7.05], [8, 6.95], [8.3, 7.4], [8.1, 8.1]]) coin(g, x, y, .06);
  gem(g, 7.25, 6.9, .07, '#a55ce8'); gem(g, 5.75, 7.15, .06, '#46d07a');
  at(g, 7.6, 4.7, .3, () => { skull(g); hat(g); }, .38); at(g, 5, 5.4, .55, () => sword(g), .4); // his, who hid it
  at(g, 13.4, 8.9, .32, () => amphora(g), .55); at(g, 14.3, 9.25, -.5, () => amphora(g), .42); at(g, 12.5, 9.3, 1.3, () => amphora(g), .45);
  at(g, 13.2, 3.9, 0, () => mole(g), .4);
  at(g, 3, 10.2, .4, () => skull(g), .36); at(g, 2.3, 10.3, 1.5, () => sword(g), .36); at(g, 16.8, 5.9, -.8, () => amphora(g), .45);
  for (const [x, y] of [[12.9, 6.3], [16.3, 7.2], [2.9, 4], [17.6, 10.6]]) coin(g, x, y, .06);
}

// ---- and in the west: what was dumped there, and what was there long before
function drum(g, open) {
  const y = '#f2c21c'; poly(g, shade(y, -.45), -.75, -2, .75, -2, .75, 0, -.75, 0); poly(g, y, -.75, -2, .3, -2, .3, 0, -.75, 0); poly(g, shade(y, .35), -.62, -2, -.4, -2, -.4, 0, -.62, 0);
  for (const h of [-2.05, -1.42, -.7, -.1]) { rect(g, shade(y, -.6), -.81, h, 1.62, .14); rect(g, shade(y, -.15), -.81, h, 1.1, .05); }
  disc(g, '#1b1b1f', -.12, -1.02, .33, 12); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 - Math.PI / 2; poly(g, y, -.12 + Math.cos(a - .5) * .08, -1.02 + Math.sin(a - .5) * .08, -.12 + Math.cos(a - .5) * .28, -1.02 + Math.sin(a - .5) * .28, -.12 + Math.cos(a) * .3, -1.02 + Math.sin(a) * .3, -.12 + Math.cos(a + .5) * .28, -1.02 + Math.sin(a + .5) * .28, -.12 + Math.cos(a + .5) * .08, -1.02 + Math.sin(a + .5) * .08); }
  poly(g, '#a4551d', .3, -1.9, .55, -1.75, .5, -1.5, .32, -1.55); poly(g, '#a4551d', -.72, -.4, -.45, -.35, -.5, -.14, -.72, -.14);
  if (open) { poly(g, '#1d2a12', .2, -.62, .5, -.72, .75, -.5, .62, -.25, .3, -.3); poly(g, '#8dff3a', .3, -.52, .55, -.6, .72, -.45, .6, -.28, .38, -.32); }
}
function ooze(g) {
  const glow = g.createRadialGradient(0, .8, .2, 0, .8, 3); glow.addColorStop(0, '#8dff3a66'); glow.addColorStop(1, '#8dff3a00'); g.fillStyle = glow; g.fillRect(-3, -2.2, 6, 6);
  poly(g, '#3f8f1c', -1.5, .2, -.9, -.1, .2, -.15, 1.2, .1, 1.7, .5, 1.1, .75, .95, 1.7, .7, 1.75, .6, .85, .1, .95, -.05, 2.5, -.3, 2.55, -.42, 1, -.95, .85, -1.1, 1.4, -1.3, 1.35, -1.3, .7); poly(g, '#7be22c', -1.3, .25, -.8, .02, .2, -.02, 1.05, .2, 1.4, .45, .95, .6, .86, 1.45, .76, 1.45, .68, .7, 0, .78, -.12, 2.1, -.26, 2.1, -.36, .8, -1.1, .62);
  poly(g, '#d2ff8a', -1, .22, -.5, .1, .1, .1, -.3, .24); for (const [x, y, r] of [[.6, .32, .13], [-.7, .5, .1], [-.2, 1.5, .06], [.25, .48, .08]]) { disc(g, '#c8ff7a', x, y, r, 8); disc(g, '#f4ffd8', x - r * .3, y - r * .3, r * .3, 6); }
}
const BONE = ['#f2e8cd', '#cdbf9c', '#95876a'];
const bone = (g, x, y, a, b, w) => { line(g, BONE[2], w * 1.5, x, y + .04, a, b + .04); line(g, BONE[1], w * 1.15, x, y, a, b); line(g, BONE[0], w * .5, x, y - w * .2, a, b - w * .2); for (const [p, q] of [[x, y], [a, b]]) disc(g, BONE[1], p, q, w * .95, 7); };
/** A dinosaur as it lay down, much larger than he: some seven tiles from nose to tail. */
function dinosaur(g) {
  const spine = Array.from({ length: 19 }, (_, i) => { const k = i / 18; return [1.2 + k * 6, -1.1 - Math.sin(k * 2.6) * 1.15 + k * k * 1.5]; });
  for (let i = 4; i < 11; i++) { const [x, y] = spine[i], long = 1.35 - Math.abs(i - 7) * .13; g.strokeStyle = i % 2 ? BONE[1] : BONE[0]; g.lineWidth = .09; g.beginPath(); g.moveTo(x, y); g.lineTo(x - .22, y + long * .5); g.lineTo(x - .05, y + long * .85); g.lineTo(x + .2, y + long); g.stroke(); }
  spine.forEach(([x, y], i) => { const r = .17 * (1 - Math.max(0, i - 9) / 13); poly(g, BONE[2], x - r, y - r * .2, x - r * .2, y - r * 2.3, x + r, y - r * .2); disc(g, BONE[i % 2], x, y, r, 6); });
  bone(g, 5, -1.7, 4.6, -.6, .13); bone(g, 4.6, -.6, 5.1, .25, .1); bone(g, 5.1, .25, 4.65, .35, .07); bone(g, 5.35, -1.55, 5.75, -.55, .12); bone(g, 5.75, -.55, 5.5, .2, .09); bone(g, 2.75, -1.6, 2.4, -.95, .07); bone(g, 2.4, -.95, 2.05, -1.05, .05);
  // the head, its jaws apart
  poly(g, BONE[2], 1.3, -1.6, .8, -2.05, .1, -1.95, -.75, -1.45, -.8, -1.12, .2, -1.05, 1.25, -.95); poly(g, BONE[0], 1.25, -1.6, .8, -1.98, .1, -1.9, -.7, -1.42, -.72, -1.2, .2, -1.18, 1.1, -1.2);
  disc(g, '#2c211c', .62, -1.55, .17, 7); disc(g, '#2c211c', -.05, -1.52, .1, 6); disc(g, '#2c211c', -.55, -1.36, .05, 6);
  poly(g, BONE[1], 1.2, -.98, .9, -.62, -.1, -.42, -.62, -.52, -.55, -.66, .2, -.72, 1, -1); for (let i = 0; i < 7; i++) { const x = -.62 + i * .19; poly(g, '#fffbe8', x, -1.2, x + .13, -1.2, x + .06, -.98 + i % 2 * .05); if (i) poly(g, '#fffbe8', x, -.58 - i * .012, x + .12, -.6 - i * .012, x + .06, -.78); }
}
function ammonite(g, r, c) { for (let i = 0; i < 26; i++) { const a = i * .5, k = r * (1 - i / 30); disc(g, i % 2 ? c : shade(c, -.25), Math.cos(a) * k * .62, Math.sin(a) * k * .62, k * .4, 7); } disc(g, shade(c, .3), 0, 0, r * .12, 6); }
function anthill(g) {
  const rooms = [[0, 1.6, .5], [-1.1, 2.5, .42], [.9, 2.9, .55], [-.3, 3.7, .45]];
  g.lineJoin = 'round'; for (const way of [[.1, .2, 0, 1.6, .9, 2.9, -.3, 3.7], [0, 1.6, -1.1, 2.5]]) line(g, '#17100d', .2, ...way);
  for (const [x, y, r] of rooms) poly(g, '#17100d', ...ring(8, r, .3).map((v, i) => (i % 2 ? v * .55 + y : v + x)));
  for (const [x, y] of [[-1.25, 2.6], [-1.05, 2.62], [-.85, 2.58], [.75, 3.08], [.95, 3.1], [1.15, 3.05]]) poly(g, '#f3ead2', ...ring(7, .09).map((v, i) => (i % 2 ? v * .65 + y : v + x)));
  for (const [x, y] of [[-.15, 1.72], [.2, 1.7], [.6, 3], [-.45, 3.82], [-.1, 3.8], [.42, 2.2]]) { for (const d of [-.09, 0, .08]) disc(g, '#b8452a', x + d, y, d ? .055 : .04, 6); line(g, '#b8452a', .015, x - .12, y + .1, x, y, x + .12, y + .1); }
}
function west(g) {
  at(g, 1.35, 11, .06, () => dinosaur(g), 1.02);
  for (const [x, y, turn, r, c] of [[7.8, 5, 0, .24, '#b58a5e'], [7.2, 5.35, 2, .15, '#9a8f86'], [2, 6.2, 1, .18, '#9a8f86'], [13, 11.6, 2, .22, '#a87f6a'], [12.2, 3.2, .5, .17, '#b58a5e'], [18.2, 10.6, 3, .2, '#a87f6a']]) at(g, x, y, turn, () => ammonite(g, r, c));
  at(g, 7.6, .4, 0, () => anthill(g), .4);
  at(g, 14.2, 7.1, 0, () => ooze(g), .6); at(g, 15, 7, .2, () => drum(g, false), .53); at(g, 14, 7.15, -.42, () => drum(g, true), .55); at(g, 15.9, 7.2, 1.5, () => drum(g, false), .53);
  for (const [x, y, turn] of [[12.4, 5.6, .5], [12.9, 5.9, -1.2], [4.2, 4.1, 1.9]]) at(g, x, y, turn, () => { poly(g, '#5b6a4a', -.3, 0, -.3, -.55, .3, -.55, .3, 0); poly(g, '#7d8f66', -.3, 0, -.3, -.55, -.05, -.55, -.05, 0); rect(g, '#3a4430', -.36, -.62, .72, .12); }, .45); // tins
}

const SIDES = [{ name: 'west', seed: 11, draw: west, free: [[1.4, 9.4, 1.5], [3.8, 9.2, 1.8], [6.2, 10, 1.9], [8.2, 11.6, 1], [7.6, 5.1, .7], [2, 6.2, .3], [13, 11.6, .35], [12.2, 3.2, .3], [18.2, 10.6, .3], [7.6, 1.3, .9], [14.1, 6.7, .9], [14.4, 7.9, .9], [15.6, 6.8, .9], [12.6, 5.7, .6], [4.2, 4.1, .35]] },
  { name: 'east', seed: 47, draw: east, free: [[5.7, 6.3, .9], [6.5, 6, 1], [7.5, 6.6, .8], [6.3, 7, .6], [8.1, 7.7, .6], [7.6, 4.6, .5], [5.2, 5.1, .6], [13.4, 8.7, .7], [12.6, 9.2, .6], [14.2, 9.1, .6], [13, 3.8, .8], [2.7, 10.2, .8], [16.7, 5.7, .5], [12.9, 6.3, .15], [16.3, 7.2, .15], [2.9, 4, .15], [17.6, 10.6, .15]] }];
const pictures = new Map(), DEEP = 13.5;
const paint = (g, side) => { layers(g, side.seed); stones(g, side.seed, side.free); side.draw(g); };
function pictureOf(side, scale) {
  const old = pictures.get(side.name); if (old?.scale === scale) return old.canvas;
  const canvas = old?.canvas ?? document.createElement('canvas'), g = canvas.getContext('2d'); canvas.width = W * scale; canvas.height = DEEP * scale; g.scale(scale, scale);
  paint(g, side); pictures.set(side.name, { scale, canvas }); return canvas;
}
/** A yard's earth, 'west' or 'east', on both sides of the way down. Its west end is at x, y in pixels, and S is a tile. */
export function drawEarth(g, name, x, y, S) {
  const side = SIDES.find((q) => q.name === name);
  if (typeof document === 'undefined') { paint(g, side); return; } // the checks draw without a page
  const need = S * Math.abs(g.getTransform().a), scale = need > 72 ? 128 : need > 36 ? 64 : 32, c = pictureOf(side, scale);
  for (const [a, b] of [[0, SHAFT[0]], [SHAFT[1], W]]) g.drawImage(c, a * scale, 0, (b - a) * scale, c.height, x + a * S, y, (b - a) * S, DEEP * S);
}
// pebbles of three angles of light, spread evenly: one in each square of a loose grid
const PEBBLES = ['west', 'east'].map((name, side) => ({ name, list: Array.from({ length: 40 }, (_, i) => { const n = side * 90 + i; return { x: (i % 8 + .18 + rnd(n) * .64) * W / 8, y: 1 + (Math.floor(i / 8) + .15 + rnd(n + 300) * .7) * 2.4, r: .16 + rnd(n + 600) ** 2 * .42, c: i % 3 ? '#4b3a2d' : '#5d4a3a', flip: rnd(n + 700) < .5 ? -1 : 1 }; }) }));
/** The same yard as it is seen from the house: only earth and pebbles, as on the map, nothing buried and no way down. */
export function drawDullEarth(g, name, x, y, S) {
  g.save(); g.translate(x, y); g.scale(S, S); rect(g, '#3a2c22', 0, 0, W + .01, DEEP);
  for (const q of PEBBLES.find((p) => p.name === name).list) {
    const at = (...v) => v.map((k, i) => (i % 2 ? q.y + k * q.r : q.x + k * q.r * q.flip));
    poly(g, q.c, ...at(-1.25, .2, -.3, -.8, .9, -.5, 1.3, .35, .1, .75)); poly(g, shade(q.c, .13), ...at(-1.25, .2, -.3, -.8, .9, -.5, -.1, -.1)); poly(g, shade(q.c, -.14), ...at(-1.25, .2, -.1, -.1, 1.3, .35, .1, .75));
  }
  g.restore();
}
