// workshop: the furniture drawn for it
import { line, place, poly, rect, ring, rnd, shade } from '../props.js';
import { BEAM, CEILING, OAK, PINE, STEEL } from '../rooms/workshop-plan.js';

const IRON = '#4a555f', DARK = '#2c2622', RED = '#c8453b', BLUE = '#3f78a8', GREEN = '#4c8a5c';
// what only decorates is darker than what one stands on
const DIM = { blue: '#254661', green: '#2c5035', oak: '#613d1f', pine: '#83663d', red: '#742822', steel: '#656b71' };
const lit = (g, c, x, y, w, h, edge = .06) => { rect(g, c, x, y, w, h); rect(g, shade(c, .3), x, y, w, edge); };
const turned = (g, x, y, a, fn, size = 1) => place(g, x, y, size, fn, a);

// ---- the wall: dark stained boards over a footing of field stones. It is darker than
// everything in front of it and nearly plain, so that trash and dangers stand out.
export function wall(g, w, h) {
  rect(g, '#1d2c3a', 0, -h, w, h);
  for (let i = 0, x = 0; x < w; i++, x += .8) { const c = ['#2b4054', '#293d50', '#2e4459'][(i * 5) % 3]; rect(g, c, x + .02, -h, .76, h - 2.2); rect(g, shade(c, .07), x + .02, -h, .06, h - 2.2); }
  rect(g, '#1f2830', 0, -2.3, w, 2.3);
  for (let r = 0; r < 4; r++) for (let i = 0, x = r % 2 ? -.6 : 0; x < w; i++) {
    const b = 1 + rnd(r * 31 + i * 3.7) * .6, y = -.52 * r, c = ['#2c3740', '#303c46', '#29343d'][(i + r * 2) % 3];
    poly(g, c, x + .06, y - .06, x + .04, y - .4, x + .16, y - .5, x + b - .14, y - .5, x + b - .04, y - .36, x + b - .08, y - .05); x += b;
  }
  rect(g, '#1c2833', 0, -2.4, w, .24); rect(g, '#46607a', 0, -2.4, w, .06); rect(g, '#1a2632', 0, -h, w, .4);
}
export function lamp(g, { w }) {
  const m = w / 2; poly(g, '#ffe9a01c', m - .8, 1.15, m + .8, 1.15, m + 3, 8.6, m - 3, 8.6);
  line(g, DARK, .06, m, -.9, m, .3); poly(g, '#2f5f4c', m - .16, .25, m + .16, .25, m + .85, 1.1, m - .85, 1.1); poly(g, '#4f927a', m - .16, .25, m, .25, m - .2, 1.1, m - .85, 1.1); poly(g, '#fff3c0', m - .3, 1.1, m + .3, 1.1, m + .18, 1.36, m - .18, 1.36);
}
/** A plan of a chair pinned up. */
export function drawing(g, { w, h }) {
  poly(g, '#1b3751', 0, 0, .04, -h, w, -h + .05, w - .05, 0); poly(g, '#254661', 0, 0, .04, -h, w * .7, -h + .03, w * .3, 0);
  for (let x = .3; x < w; x += .3) line(g, '#405d74', .015, x, -.05, x, -h + .08); for (let y = .3; y < h; y += .3) line(g, '#405d74', .015, .05, -y, w - .06, -y);
  line(g, '#8e9091', .06, w * .3, -.3, w * .3, -h + .3); line(g, '#8e9091', .06, w * .3, -h * .46, w * .72, -h * .46, w * .72, -.3); for (const y of [.62, .74]) line(g, '#8e9091', .05, w * .3 - .12, -h * y - .1, w * .3 + .12, -h * y - .1);
  poly(g, '#877e61', w - .3, 0, w - .05, 0, w - .05, -.25); for (const x of [.12, w - .12]) poly(g, DIM.red, ...ring(6, .06).map((v, i) => v + (i % 2 ? -h + .12 : x)));
}
// ---- timber, ends on: planks laid across, each course a little askew
export function lumber(g, { w, h }) {
  for (const x of [.2, w - .5]) lit(g, '#6d4a26', x, -.2, .3, .2);
  const n = 5, th = (h - .2) / n;
  for (let i = 0; i < n; i++) {
    const y = -.2 - (i + 1) * th, top = i === n - 1, a = top ? 0 : (rnd(i + 2) - .5) * .3, b = top ? 0 : (rnd(i + 8) - .5) * .3, c = [PINE, '#cf9a55', '#d9a660', '#c78f4a', '#e6b974'][i];
    rect(g, shade(c, -.35), a, y, w - a + b, th); rect(g, c, a, y, w - a + b, th - .06); rect(g, shade(c, .3), a, y, w - a + b, .06);
    line(g, shade(c, -.18), .025, a + .4, y + .17, w * .5, y + .14 + rnd(i) * .06, w - .5, y + .19);
    const e = w + b - .3; poly(g, shade(c, .4), e, y, e + .3, y, e + .3, y + th - .06, e, y + th - .06); for (const r of [.05, .1]) line(g, shade(c, -.2), .02, e + .06, y + .1 + r, e + .15, y + .04 + r, e + .25, y + .1 + r);
    if (!top) rect(g, DARK, a + .1, y - .02, w - .4, .03);
  }
}
// ---- one enormous shaving, rolled up at both ends: its flat back is the spring
export function shaving(g, { w, h }) {
  const r = Math.min(h, w / 2) / 2 - .06;
  const roll = (x, way, from, c, wide, lift) => { const p = []; for (let i = 0; i <= 14; i++) { const a = -Math.PI / 2 - way * i * .72, q = r * (1 - i * .06); if (i >= from) p.push(x + Math.cos(a) * q, -h + r + .06 + Math.sin(a) * q - lift); } line(g, c, wide, ...p); };
  for (const [x, way] of [[r + .02, 1], [w - r - .02, -1]]) { roll(x, way, 0, '#7a5020', .13, -.03); roll(x, way, 0, '#d9a052', .09, 0); roll(x, way, 0, '#ffdf9c', .05, .03); }
  rect(g, '#b5803d', r, -h + .08, w - 2 * r, .07); rect(g, '#e8bd74', r - .1, -h, w - 2 * r + .2, .1); rect(g, '#ffe7b4', r - .1, -h, w - 2 * r + .2, .045);
}
// ---- the saw's table: a steel top with its slot, a cabinet, a wheel, a sack for the dust
export function sawTable(g, { w, h }) {
  for (const x of [.25, w - .5]) { poly(g, '#33403f', x, 0, x + .25, 0, x + .2, -h + .2, x + .05, -h + .2); }
  lit(g, '#3f6f68', .7, -h + .2, w - 1.4, h - .55); poly(g, '#2f544f', w - 1.7, -h + .2, w - .7, -h + .2, w - .7, -.35, w - 1.2, -.35); rect(g, DARK, 1, -h + .55, 1.3, .8);
  for (let i = 0; i < 4; i++) rect(g, '#55857d', 1.05, -h + .62 + i * .19, 1.2, .07);
  place(g, w - 1.45, -.95, 1, () => { poly(g, DARK, ...ring(10, .38)); poly(g, STEEL, ...ring(10, .33)); poly(g, '#2f544f', ...ring(10, .23)); line(g, STEEL, .07, -.28, 0, .28, 0); line(g, STEEL, .07, 0, -.28, 0, .28); rect(g, RED, .2, -.32, .13, .16); });
  poly(g, '#b8a37a', .75, -.35, 1.5, -.35, 1.6, 0, .6, 0); poly(g, '#e0b872', 2, 0, 2.3, -.24, 2.6, -.32, 2.95, -.18, 3.2, 0);
  rect(g, '#66737e', 0, -h, w, .24); rect(g, '#c3ced6', 0, -h, w, .08); rect(g, '#1d2226', .35, -h + .08, w - .7, .05);
  for (const x of [.1, w - .22]) rect(g, '#f0b82e', x, -h + .08, .12, .16);
}
// ---- a carpenter's bench with a vice at its end
export function bench(g, { w, h }) {
  for (const x of [.3, w - .75]) { rect(g, '#6d4422', x, -h, .45, h); rect(g, OAK, x, -h, .16, h); }
  lit(g, '#8d5a2d', .3, -.75, w - .6, .22);
  // on the lower board: a glue pot, a box of offcuts
  lit(g, '#505356', 1, -1.25, .5, .5); rect(g, '#8c8572', 1.05, -1.32, .4, .1); line(g, DIM.pine, .08, 1.3, -1.3, 1.5, -1.65); poly(g, '#5f4423', 2, -.75, 1.95, -1.2, 3.2, -1.2, 3.15, -.75); for (const [x, y, a] of [[2.2, -1.2, -.3], [2.6, -1.25, .2], [2.9, -1.2, .5]]) turned(g, x, y, a, () => lit(g, DIM.pine, -.08, -.25, .16, .35));
  lit(g, '#8d5a2d', .15, -h + .28, w - .3, .34); for (const x of [1.1, 2.7]) { rect(g, '#6d4422', x, -h + .32, .85, .26); rect(g, '#d9b45a', x + .34, -h + .42, .17, .06); }
  rect(g, OAK, 0, -h, w, .28); rect(g, '#dda468', 0, -h, w, .09); for (let x = .4; x < w; x += .5) rect(g, '#5a3717', x, -h + .13, .1, .08);
  lit(g, '#6d4422', -.22, -h + .06, .2, .6); line(g, STEEL, .07, -.36, -h + .36, 0, -h + .36); line(g, PINE, .07, -.36, -h + .12, -.36, -h + .62);
  for (const [x, y, r] of [[.9, 0, .12], [2.3, 0, .16], [3.4, 0, .11]]) place(g, x, y - r, 1, () => { poly(g, '#755024', ...ring(8, r)); poly(g, '#8d774e', ...ring(8, r * .7)); poly(g, '#533818', ...ring(8, r * .35)); });
}

// ---- the wall of tools, and the shelf over it that one stands on
export function toolWall(g, { w }) {
  rect(g, '#3f2b16', .1, .2, w - .2, 2.15); rect(g, '#6b5739', .18, .28, w - .36, 1.99); poly(g, '#746143', .18, .28, w * .6, .28, w * .3, 2.27, .18, 2.27);
  for (let x = .35; x < w - .3; x += .25) for (let y = .45; y < 2.2; y += .25) rect(g, '#4e3c23', x, y, .04, .04);
  // hand saw, square, chisels, pliers; one outline where the hammer was
  poly(g, DIM.steel, .45, .95, .72, .95, .62, 2.1, .52, 2.1); poly(g, '#81878a', .45, .95, .56, .95, .55, 2.1, .52, 2.1); poly(g, DIM.red, .38, .95, .42, .5, .76, .5, .8, .95); rect(g, '#6b5739', .52, .62, .16, .18);
  line(g, '#948f82', .045, 1.12, 2.05, 1.12, .95, .98, .95, .98, .6, 1.46, .6, 1.46, .95, 1.24, .95, 1.24, 2.05, 1.12, 2.05);
  for (const [i, c] of [DIM.red, '#82601b', DIM.blue].entries()) { const x = 1.68 + i * .25; rect(g, DIM.steel, x - .04, .98, .08, .65 - i * .12); lit(g, c, x - .07, .55, .14, .45); }
  for (const d of [-1, 1]) { line(g, DIM.green, .09, 2.55, 1.3, 2.55 + d * .16, 1.7, 2.55 + d * .1, 2.1); poly(g, DIM.steel, 2.55, 1.35, 2.55 + d * .16, 1.15, 2.55 + d * .04, .8); }
  for (const x of [.3, w - .45]) poly(g, '#5a3717', x, .1, x + .15, .1, x + .15, .55, x, .35);
  lit(g, OAK, -.05, 0, w + .1, .2, .08);
  // a bird house waiting for its paint
  place(g, .75, 0, 1, () => { rect(g, '#73532b', -.32, -.62, .64, .62); rect(g, DIM.pine, -.32, -.62, .3, .62); poly(g, '#50251e', -.46, -.55, 0, -1.02, .46, -.55, .36, -.5, 0, -.86, -.36, -.5); poly(g, '#73532b', -.3, -.58, 0, -.88, .3, -.58); poly(g, DARK, ...ring(8, .12).map((v, i) => v - (i % 2 ? .4 : 0))); line(g, '#34200d', .05, 0, -.2, .12, -.16); });
}
export function paintShelf(g, { w }) {
  for (const x of [.35, w - .5]) { rect(g, IRON, x, .1, .1, .7); line(g, IRON, .07, x + .05, .75, x + .5, .18); }
  lit(g, OAK, -.05, 0, w + .1, .2, .08);
  const can = (x, y, c) => { rect(g, '#51585f', x, y - .55, .5, .55); rect(g, '#81878a', x, y - .55, .12, .55); rect(g, c, x, y - .42, .5, .3); rect(g, shade(c, .3), x, y - .42, .14, .3); rect(g, '#787e82', x - .03, y - .6, .56, .08); poly(g, c, x + .25, y - .6, x + .45, y - .6, x + .42, y - .25, x + .34, y - .2); };
  can(.15, 0, DIM.red); can(.72, 0, DIM.blue); can(.42, -.6, '#82601b'); lit(g, '#75777a', 1.35, -.3, .3, .3); for (const d of [0, .1]) { line(g, DIM.pine, .06, 1.45 + d, -.25, 1.4 + d * 2.4, -.75); rect(g, d ? DIM.green : DIM.red, 1.34 + d * 2.4, -.95, .12, .2); }
}
// ---- the beam that gets its nails, on two chains
export function beam(g, { w }) {
  const roof = CEILING - BEAM.up;
  for (const x of [.25, w - .25]) { for (let y = .1; y < roof; y += .26) { rect(g, IRON, x - .05, -y - .2, .1, .2); rect(g, '#8b98a3', x - .02, -y - .28, .04, .2); } }
  rect(g, '#7a4c22', 0, 0, w, .5); rect(g, '#bd8142', 0, 0, w, .36); rect(g, '#edc183', 0, 0, w, .1); line(g, '#94602c', .03, .5, .24, w * .45, .2, w - .5, .27);
  poly(g, '#e9c48c', w - .28, 0, w, 0, w, .5, w - .28, .5); for (const r of [.07, .14]) line(g, '#b07a3c', .025, w - .24, .24 + r, w - .14, .14 + r, w - .04, .24 + r);
  for (const x of [.17, w - .33]) rect(g, IRON, x, -.04, .16, .58);
}
// ---- long timber stored under the ceiling, on two iron arms
export function rack(g, { w }) {
  for (const x of [.4, w - .55]) { rect(g, IRON, x, -2, .14, 2.8); rect(g, '#7c8994', x, -2, .05, 2.8); poly(g, IRON, x, .3, x + .14, .3, x + .14, .8); }
  lit(g, '#9b6a36', -.35, .16, w + .5, .17); lit(g, '#d39d58', 0, 0, w, .17);
  place(g, w - .75, 0, 1, () => { for (const [x, y] of [[-.22, -.2], [.22, -.2], [0, -.55]]) place(g, x, y, 1, () => { poly(g, '#3f2714', ...ring(8, .23)); poly(g, '#836b4d', ...ring(8, .18)); poly(g, '#6b4d2a', ...ring(8, .1)); }); });
}
// ---- where a drill goes into the floor
export function bored(g) {
  poly(g, '#8f6129', -.62, 0, -.35, -.12, .35, -.12, .62, 0); poly(g, '#d9a660', -.62, 0, -.35, -.12, .1, -.12, -.1, 0); rect(g, '#1c130c', -.2, -.12, .4, .12);
}
