// The house from outside: boards, windows and what hangs on the wall, and the tiles of the roof. Unit: tile, in the house's own places (house.js).
// `v` is what is in the picture, { x0, x1, y0, y1 }; nothing outside it is painted. `fine`: near enough for the small parts to be seen.
// No alpha is set here, for the wall fades as a whole (render.js).
import { EAVE, FH, FLOORS, HOUSE_W as E, ROOF_T, ROOM, roofTop } from './house.js';
import { line, poly, rect, ring, rnd, shade } from './paint.js';

const BOARD = '#c8b299', SEAM = '#a18b79', LIT = '#d8c5ad', TRIM = '#f0e4cc', TRIM_DARK = '#b7a48e', SHADOW = '#4b344055', DOOR = '#3b241c';
const PLINTH = '#8c857f', STONES = ['#a59d94', '#968f89', '#b1a89c', '#9c9189'];
const TILES = ['#9c4e4b', '#944848', '#a5554e', '#8b4245'], GAP = '#68303a', MOSS = '#85604a';
const SHUTTERS = ['#5d8684', '#4c7174'], GLASS = '#2b3860', GLINT = '#43548a', WARM = '#ffd98a';
const LEAVES = ['#3f6f4a', '#4f8455', '#32593f'], STOREYS = [FLOORS.second, FLOORS.first, FLOORS.ground], attic = FLOORS.attic, HALF = E / 2;
const PLANK = .6, ROW = .8, WIDE = 1, BAY = ROOM / 2;

/** Many shapes of one colour as one: each a list of corners. */
function shapes(g, color, list) { if (!list.length) return; g.fillStyle = color; g.beginPath(); for (const q of list) { g.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) g.lineTo(q[i], q[i + 1]); g.closePath(); } g.fill(); }
const box = (x, y, w, h) => [x, y, x + w, y, x + w, y + h, x, y + h];
const disc = (g, c, x, y, r, n = 8) => poly(g, c, ...ring(n, r, .3).map((k, i) => k + (i % 2 ? y : x)));
/** A number of its own for the window n from the west on the storey whose floor is f. */
const own = (n, f) => Math.floor(n / 2) * ROOM + Math.round(f - FH + .5) * 7 + n % 2 * 31;
/** Is there light in it? */
const isLit = (n, f) => rnd(own(n, f)) < .3;

/** Are its shutters shut? Then nothing is seen in it. */
export const isShut = (n, f) => !isLit(n, f) && !SPECIAL.has(`${n} ${f}`) && rnd(own(n, f) + 5) < .16;

// ---- the wall
function boards(g, v, fine) {
  const x0 = Math.max(0, v.x0), x1 = Math.min(E, v.x1), y0 = Math.max(attic, v.y0), y1 = Math.min(0, v.y1); if (x1 <= x0 || y1 <= y0) return;
  rect(g, BOARD, x0, y0, x1 - x0, y1 - y0); if (!fine) { const seams = []; for (let y = attic + PLANK * 2; y < y1; y += PLANK * 2) if (y > y0) seams.push(box(x0, y, x1 - x0, .1)); shapes(g, SEAM, seams); return; }
  const seams = [], lit = [], pale = [], worn = [];
  for (let n = Math.floor((y0 - attic) / PLANK), y = attic + n * PLANK; y < y1; n++, y += PLANK) {
    // the boards of a row are 7 long, and here and there one is of another age
    for (let i = Math.floor((x0 - n * 2.6 % 7) / 7), x = i * 7 + n * 2.6 % 7; x < x1; i++, x += 7) {
      const from = Math.max(0, x), to = Math.min(E, x + 7), k = rnd(n * 13 + i * 3.7); if (to <= from) continue;
      if (k < .16) pale.push(box(from, y, to - from, PLANK)); else if (k > .86) worn.push(box(from, y, to - from, PLANK));
      if (from > 0) seams.push(box(from, y, .04, PLANK));
    }
    seams.push(box(x0, y, x1 - x0, .07)); lit.push(box(x0, y + .07, x1 - x0, .05));
  }
  shapes(g, '#d0bba2', pale); shapes(g, '#bea78f', worn); shapes(g, LIT, lit); shapes(g, SEAM, seams);
}
/** The foot of the wall in stone. */
function plinth(g, v, fine) {
  if (v.y1 < -1.4 || v.y0 > 0) return; const x0 = Math.max(0, v.x0), x1 = Math.min(E, v.x1), rows = STONES.map(() => []);
  rect(g, fine ? '#6f6966' : PLINTH, x0, -1.2, x1 - x0, 1.2);
  if (fine) for (let row = 0; row < 2; row++) for (let i = Math.floor(x0 / 1.3) - 1; i * 1.3 < x1; i++) {
    const at = (n) => (n + row * .5 + (rnd(n * 3 + row * 71) - .5) * .4) * 1.3, a = Math.max(0, at(i) + .04), b = Math.min(E, at(i + 1) - .04), y = -1.1 + row * .56; if (b - a > .1) rows[Math.floor(rnd(i * 7 + row * 19) * 4)].push([a + .07, y, b - .05, y, b, y + .1, b - .04, y + .5, a + .05, y + .5, a, y + .38]);
  }
  rows.forEach((list, i) => shapes(g, STONES[i], list));
  rect(g, TRIM_DARK, x0, -1.2, x1 - x0, .12); rect(g, TRIM, x0, -1.34, x1 - x0, .16);
}
/** The moulding between two storeys, or under the eaves with a gutter over it. */
function moulding(g, v, fine, y) {
  if (v.y1 < y - .5 || v.y0 > y + 1.4) return; const x0 = Math.max(0, v.x0), x1 = Math.min(E, v.x1), eaves = y === attic, teeth = [], sides = [];
  rect(g, SHADOW, x0, y + .5, x1 - x0, eaves ? .5 : .26);
  if (fine) for (let n = Math.floor(x0 / (eaves ? 2 : .8)); ; n++) {
    const x = eaves ? n * 2 + .5 : n * .8 + .2; if (x > x1 || x + .4 > E) break; if (x < 0) continue;
    if (eaves) { teeth.push([x, y + .4, x + .4, y + .4, x + .4, y + .95, x + .26, y + 1.2, x, y + 1.2]); sides.push([x + .28, y + .4, x + .4, y + .4, x + .4, y + .95, x + .28, y + 1.16]); } else { teeth.push(box(x, y + .4, .4, .22)); sides.push(box(x + .3, y + .4, .1, .22)); }
  }
  shapes(g, TRIM, teeth); shapes(g, TRIM_DARK, sides);
  rect(g, TRIM, x0, y, x1 - x0, .44); rect(g, TRIM_DARK, x0, y + .34, x1 - x0, .1); rect(g, '#fff6e2', x0, y, x1 - x0, .07);
}
function gutter(g, v) {
  if (v.y1 < attic - .5 || v.y0 > attic + .4) return; const x0 = Math.max(1, v.x0), x1 = Math.min(E - 1, v.x1); if (x1 <= x0) return; // its ends are behind the roof's sloping edge, which is lower than the gutter nearer the corners
  rect(g, '#4f5f6b', x0, attic - .22, x1 - x0, .36); rect(g, '#8fa1ab', x0, attic - .22, x1 - x0, .09);
}
/** The corner of the house, its doors and a lamp by the front one. side: 1 in the west, -1 in the east. */
function corner(g, v, fine, x, side) {
  if (x < v.x0 - 3 || x > v.x1 + 3) return;
  g.save(); g.translate(x, 0); g.scale(side, 1);
  for (const f of STOREYS) {
    if (f < v.y0 - 1 || f - FH > v.y1 + 1) continue;
    for (let y = f - FH + .62, i = 0; y + .8 < f - 3.3; y += .9, i++) { const w = i % 2 ? .95 : 1.35; rect(g, TRIM, 0, y, w, .82); rect(g, TRIM_DARK, 0, y + .72, w, .1); rect(g, TRIM_DARK, w - .08, y, .08, .82); }
    rect(g, SHADOW, 0, f - 3, 1.3, .3); rect(g, TRIM_DARK, .9, f - 3, .24, 3); rect(g, TRIM, .9, f - 3, .16, 3); rect(g, DOOR, 0, f - 3, .9, 3);
    rect(g, TRIM, 0, f - 3.3, 1.3, .3); rect(g, '#fff6e2', 0, f - 3.36, 1.4, .1);
    if (!fine) continue;
    const at = 2.1, y = f - 2.9; disc(g, '#ffe09a26', at, y, 1.15, 14); disc(g, '#ffe09a33', at, y, .7, 12);
    line(g, '#333944', .07, at, y - .62, at, y - .34); rect(g, '#333944', at - .16, y - .7, .32, .12); poly(g, '#333944', at - .27, y - .2, at, y - .42, at + .27, y - .2); poly(g, WARM, at - .2, y - .2, at + .2, y - .2, at + .13, y + .22, at - .13, y + .22); rect(g, '#333944', at - .03, y - .2, .05, .42); rect(g, '#333944', at - .17, y + .2, .34, .09);
  }
  g.restore();
}

// ---- windows: the glass is 3 wide and 4.2 high, its sill 3.8 over the floor (intro.js, mess, fills it)
const CURTAINS = ['#c9786a', '#d9a15e', '#a9807f', '#8f9a78'], TOP = -4.2, SILL = '#fff6e2';
/** What is seen in a lit window, against the light: each in one window only, or it is soon known by heart. */
const INSIDE = {
  plant(g) { poly(g, '#8c5a3c', -.35, 0, -.45, -.55, .2, -.55, .1, 0); for (const [x, y] of [[-.75, -1.2], [-.4, -1.6], [0, -1.65], [.35, -1.25], [-.1, -1.15]]) poly(g, '#6b6a3c', -.12, -.5, x - .13, y + .1, x, y - .15, x + .14, y + .14); },
  cat(g, t) { const wag = Math.sin(t * 1.6) * .16; line(g, '#54384a', .12, .55, -.08, .85, -.2, .95 + wag, -.65); poly(g, '#54384a', -.05, 0, .02, -.55, .2, -.85, .5, -.6, .62, 0); poly(g, '#54384a', -.12, -.8, -.1, -1.22, .04, -1.08, .22, -1.08, .36, -1.22, .38, -.8, .13, -.62); },
  lamp(g) { rect(g, '#7d5745', -.04, -1.1, .1, 1.1); poly(g, '#7d5745', -.3, 0, -.2, -.14, .22, -.14, .32, 0); poly(g, '#fff0c0', -.35, -1.75, .37, -1.75, .6, -1, -.58, -1); rect(g, '#d99a58', -.58, -1.06, 1.18, .08); },
  // a mirror ball that still turns
  ball(g, t) { line(g, '#54384a', .04, 0, TOP, 0, -3.1); disc(g, '#6d6a86', 0, -2.6, .55, 14); for (let i = 0; i < 5; i++) for (let k = 0; k < 5; k++) { const y = (i - 2) * .2, half = Math.sqrt(.27 - y * y), a = ((k / 5 + t * .06) % 1) * 2 - 1; rect(g, (i * 2 + k) % 3 ? '#a9a8c0' : '#f4f0ff', a * half - .06, -2.67 + y, .12, .13); } },
  lava(g, t) { poly(g, '#54384a', -.28, 0, -.18, -.4, .18, -.4, .28, 0); poly(g, '#8f5a9a', -.26, -.4, -.16, -1.6, .16, -1.6, .26, -.4); for (const [n, r] of [[0, .13], [.45, .1], [.7, .08]]) disc(g, '#f08a5c', Math.sin(t * .5 + n * 9) * .05, -1 + Math.sin(t * .35 + n * 6) * .42, r, 9); poly(g, '#54384a', -.17, -1.58, -.1, -1.85, .1, -1.85, .17, -1.58); },
  guitar(g) { g.save(); g.rotate(.2); disc(g, '#8a4a34', 0, -.5, .5, 11); disc(g, '#8a4a34', 0, -1.1, .36, 10); disc(g, '#3f2830', 0, -.85, .15, 9); rect(g, '#54384a', -.06, -2.7, .12, 1.7); rect(g, '#54384a', -.12, -3, .24, .36); rect(g, '#54384a', -.2, -.42, .4, .07); g.restore(); },
  // a bust with a party hat on
  bust(g) { poly(g, '#a39a92', -.3, 0, -.22, -.2, .22, -.2, .3, 0); poly(g, '#b9afa4', -.55, -.2, -.45, -.55, -.14, -.7, -.14, -.9, .14, -.9, .14, -.7, .45, -.55, .55, -.2); poly(g, '#b9afa4', -.26, -.95, -.28, -1.35, -.1, -1.6, .15, -1.6, .28, -1.35, .36, -1.2, .27, -1.14, .22, -.86, -.05, -.8); poly(g, '#b8506a', -.27, -1.45, .06, -2.2, .28, -1.5); line(g, '#f0d27a', .06, -.13, -1.75, .18, -1.68); disc(g, '#f0d27a', .06, -2.22, .1, 7); },
  flamingo(g) { line(g, '#8a4a5c', .05, .05, 0, .05, -.85); poly(g, '#d97f92', -.55, -1.05, -.2, -1.35, .3, -1.25, .42, -1, .1, -.78, -.25, -.82); line(g, '#d97f92', .13, .32, -1.1, .55, -1.45, .35, -1.75, .42, -2.05); disc(g, '#d97f92', .46, -2.08, .14, 8); poly(g, '#54384a', .55, -2.14, .78, -1.94, .7, -1.86, .55, -2); },
  horn(g) { rect(g, '#6b4334', -.5, -.42, 1, .42); rect(g, '#54384a', -.4, -.5, .8, .08); line(g, '#8f6a3a', .09, .25, -.5, .35, -1, .05, -1.25); poly(g, '#b98a42', .12, -1.15, -.02, -1.35, -.55, -2.15, -.95, -1.55); poly(g, '#8f6a3a', -.55, -2.15, -.72, -1.95, -.86, -1.62, -.95, -1.55, -1, -1.85, -.8, -2.12); },
  telescope(g) { for (const x of [-.45, 0, .45]) line(g, '#54384a', .07, 0, -1, x, 0); g.save(); g.translate(0, -1.1); g.rotate(-.5); rect(g, '#6f5a74', -.75, -.13, 1.1, .26); rect(g, '#54384a', .3, -.18, .5, .36); rect(g, '#b98a42', .74, -.2, .08, .4); g.restore(); },
  books(g) { for (const [x, y, w, c] of [[-.6, 0, 1.2, '#7a4a52'], [-.5, .2, 1.05, '#4f6b70'], [-.62, .4, 1.1, '#9a7440'], [-.4, .6, .9, '#6a5270']]) rect(g, c, x, -y - .2, w, .18); poly(g, '#e8dfd0', -.15, -1.14, .2, -1.14, .16, -.8, -.11, -.8); line(g, '#e8dfd0', .05, .18, -1.06, .32, -1, .16, -.88); },
  // a balloon that has begun to sink
  balloon(g, t) { const x = Math.sin(t * .6) * .15, y = -2 + Math.sin(t * .45) * .12; line(g, '#7d5745', .03, x, y + .55, x * .5 + .08, y + 1.1, .1, 0); poly(g, '#c25a62', ...ring(12, 1, 0).map((k, i) => (i % 2 ? k * .55 + y : k * .44 + x))); poly(g, '#c25a62', x - .09, y + .66, x, y + .5, x + .09, y + .66); disc(g, '#e79a96', x - .15, y - .2, .1, 7); },
  // somebody sleeps there with his feet up
  feet(g, t) { const up = Math.sin(t * 1.2) * .03; for (const [x, c, a] of [[-.3, '#5b7a80', -.15], [.25, '#a8644f', .2]]) { g.save(); g.translate(x, 0); g.rotate(a); poly(g, c, -.17, 0, -.17, -.75 + up, -.22, -1.05 + up, 0, -1.15 + up, .2, -1 + up, .15, 0); rect(g, '#e8dfd0', -.17, -.35, .33, .1); g.restore(); } },
};
/** Which window has which, by its number from the west and its storey's floor; the others have only their curtains. */
const SHOWN = new Map([[0, FLOORS.second, 'telescope'], [5, FLOORS.second, 'flamingo'], [12, FLOORS.second, 'lava'], [16, FLOORS.second, 'books'], [1, FLOORS.first, 'ball'], [3, FLOORS.first, 'guitar'], [5, FLOORS.first, 'balloon'], [11, FLOORS.first, 'horn'], [17, FLOORS.first, 'plant'], [2, FLOORS.ground, 'bust'], [4, FLOORS.ground, 'cat'], [10, FLOORS.ground, 'feet'], [12, FLOORS.ground, 'lamp']].map(([n, f, what]) => [`${n} ${f}`, what]));
const ASIDE = { lava: -.45, balloon: .4, lamp: -.35, bust: .42, flamingo: -.42, cat: -.5, plant: .2 }; // clear of the bar in the middle of the window
function head(g, f) { // over the window: each storey has a shape of its own
  if (f === FLOORS.ground) { rect(g, TRIM, -2.05, TOP - .62, 4.1, .4); rect(g, TRIM_DARK, -2.05, TOP - .3, 4.1, .08); poly(g, TRIM_DARK, -.32, TOP - .82, .32, TOP - .82, .22, TOP - .14, -.22, TOP - .14); poly(g, TRIM, -.28, TOP - .82, .18, TOP - .82, .12, TOP - .18, -.18, TOP - .18); return; }
  if (f === FLOORS.first) { poly(g, TRIM_DARK, -2.3, TOP - .34, 0, TOP - 1.36, 2.3, TOP - .34); poly(g, TRIM, -2.3, TOP - .44, 0, TOP - 1.46, 2.3, TOP - .44, 1.7, TOP - .44, 0, TOP - 1.18, -1.7, TOP - .44); rect(g, TRIM, -2.3, TOP - .5, 4.6, .22); disc(g, TRIM, 0, TOP - .75, .16); return; }
  poly(g, TRIM_DARK, -2.1, TOP - .25, -1.8, TOP - .62, -.8, TOP - .92, .8, TOP - .92, 1.8, TOP - .62, 2.1, TOP - .25); poly(g, TRIM, -2.1, TOP - .33, -1.8, TOP - .7, -.8, TOP - 1, .8, TOP - 1, 1.8, TOP - .7, 2.1, TOP - .33);
}
/** One wing of the shutters, its hinge at x, side: which way it opens. */
function shutter(g, x, side, turn = 0) {
  g.save(); g.translate(x, TOP - .05); g.rotate(turn); g.scale(side, 1);
  rect(g, SHADOW, .1, .12, 1.12, 4.3); rect(g, SHUTTERS[1], 0, 0, 1.1, 4.3); for (const y of [.2, 2.25]) { const slats = []; for (let i = 0; i < 6; i++) slats.push(box(.16, y + i * .31, .78, .2)); shapes(g, SHUTTERS[0], slats); }
  rect(g, shade(SHUTTERS[0], .22), 0, 0, 1.1, .07); g.restore();
}
/** Red and pink flowers in a box under the sill. */
function flowerBox(g, t, n) {
  const stems = [], green = [], red = [], pink = [];
  for (let i = 0; i < 12; i++) { const x = -1.5 + i * .27, up = .3 + rnd(n + i) * .35, dx = Math.sin(t * 1.2 + i) * .02; green.push([x - .2, .3, x - .05, .3 - up * .7, x + .22, .3]); stems.push(box(x, .3 - up, .04, up)); (i % 3 ? red : pink).push(ring(6, .13, i).map((k, j) => k + (j % 2 ? .28 - up : x + dx))); }
  shapes(g, LEAVES[1], green); shapes(g, LEAVES[0], stems); shapes(g, '#c9525a', red); shapes(g, '#eaa0a6', pink);
  poly(g, '#7d4f3a', -1.75, .26, 1.75, .26, 1.6, .85, -1.6, .85); rect(g, '#a36c4e', -1.8, .22, 3.6, .16);
}
/** What sets one window apart, by its number from the west and its storey's floor. */
const SPECIAL = new Map([[3, FLOORS.second, 'paper'], [8, FLOORS.ground, 'broken'], [12, FLOORS.first, 'sheets'], [15, FLOORS.second, 'hanging'], [6, FLOORS.first, 'cooler']].map(([n, f, what]) => [`${n} ${f}`, what]));
const EXTRA = {
  // left of the party: a roll of paper thrown out
  paper(g, t) { const s = Math.sin(t * 1.1) * .12; poly(g, '#e9e3d8', .5, -.1, .95, -.1, 1 + s * .4, 1.2, .8 + s, 2.5, 1.05 + s * 1.6, 3.7, .7 + s * 1.7, 3.8, .45 + s, 2.5, .6 + s * .4, 1.2); poly(g, '#c5bcb0', .8 + s, 2.5, .45 + s, 2.5, .56 + s * .6, 1.6, .9 + s * .5, 1.6); },
  broken(g) { poly(g, '#141a30', -1.2, -3.1, -.7, -3.7, -.45, -3.1, -.1, -2.7, -.6, -2.4, -.8, -1.9, -1.1, -2.4); for (const [a, b, c, d] of [[-.7, -3.7, -.5, -4.1], [-.8, -1.9, -.9, -1.2], [-1.2, -3.1, -1.45, -3.3]]) line(g, '#8b9cc8', .04, a, b, c, d); g.save(); g.translate(-.75, -2.75); g.rotate(-.3); rect(g, '#b08a5c', -.85, -.24, 1.7, .5); rect(g, '#8f6d46', -.85, .16, 1.7, .1); rect(g, '#d6d0c0', -.95, -.24, .26, .5); rect(g, '#d6d0c0', .7, -.24, .26, .5); g.restore(); },
  // knotted sheets: somebody has left by the window
  sheets(g, t) { const s = Math.sin(t * .8) * .1, at = [[.3, 0], [.2, 2], [.4, 4], [.25, 6], [.4, 7.9]].map(([x, y]) => [x + s * y * .25, y]); at.slice(1).forEach(([x, y], i) => { const [a, b] = at[i], c = ['#d9d3c9', '#a9bfca', '#d6b3b0', '#d9d3c9'][i]; poly(g, c, a - .08, b, a + .08, b, x + .34, b + 1.2, x + .08, y, x - .08, y, x - .3, b + 1.1); poly(g, shade(c, -.16), a, b, a + .08, b, x + .34, b + 1.2, x + .08, y); if (i < 3) disc(g, shade(c, -.08), x, y, .17, 6); }); },
  // trousers and a sock over the sill
  hanging(g, t) { const s = Math.sin(t * 1.3) * .06; poly(g, '#66789a', -1.2, -.12, -.3, -.12, -.2 + s, 1.9, -.6 + s, 1.9, -.74, .6, -.95 + s, 1.9, -1.35 + s, 1.9); rect(g, '#4f6080', -1.2, -.12, .9, .16); poly(g, '#d3b86a', .5, -.1, .85, -.1, .85 + s, .8, 1.15 + s, 1.05, 1.05 + s, 1.25, .5 + s, 1.05); },
  cooler(g) { rect(g, SHADOW, -1.05, .35, 2.4, 1.5); rect(g, '#aeb4b6', -1.2, .22, 2.4, 1.45); rect(g, '#d2d6d4', -1.2, .22, 2.4, .12); for (let i = 0; i < 5; i++) rect(g, '#7f878c', -1, .5 + i * .2, 1.1, .08); disc(g, '#7f878c', .62, .95, .44, 12); disc(g, '#a0a7aa', .62, .95, .13); },
};
function window(g, n, f, t, fine) {
  const k = own(n, f), lit = isLit(n, f), more = rnd(k + 5), what = SPECIAL.get(`${n} ${f}`), closed = isShut(n, f);
  if (closed) { for (const side of [-1, 1]) shutter(g, side * 1.55, -side); rect(g, SHUTTERS[1], -.5, TOP, 1, 4.2); shapes(g, SHUTTERS[0], Array.from({ length: 6 }, (_, i) => box(-.38, TOP + .2 + i * .66, .76, .44))); rect(g, '#2f474b', -.025, TOP, .05, 4.2); }
  else {
    if (more < .74) for (const side of [-1, 1]) shutter(g, side * 1.88, side, more > .64 && side > 0 ? .1 : 0); // on one the hinge has given way
    rect(g, lit ? WARM : GLASS, -1.5, TOP, 3, 4.2);
    if (lit) {
      rect(g, '#ffe9b4', -1.5, TOP, 3, 1.5); const inside = SHOWN.get(`${n} ${f}`); if (inside) { g.save(); g.translate(ASIDE[inside] ?? 0, 0); INSIDE[inside](g, t); g.restore(); }
      for (const side of [-1, 1]) { const c = CURTAINS[Math.floor(rnd(k + 2) * CURTAINS.length)]; poly(g, c, side * 1.5, TOP, side * .35, TOP, side * .7, -2.7, side * 1.12, -1.8, side * 1.05, 0, side * 1.5, 0); poly(g, shade(c, -.18), side * 1.5, TOP, side * 1.1, TOP, side * 1.22, -1.8, side * 1.3, 0, side * 1.5, 0); }
    } else { poly(g, GLINT, -1.5, -.9, -1.5, -2.2, .4, TOP, 1.35, TOP); poly(g, GLINT, -1.2, 0, -.7, 0, 1.5, -2.6, 1.5, -3.1); if (more > .5) for (const side of [-1, 1]) poly(g, '#5b5f7c', side * 1.5, TOP, side * .8, TOP, side * 1.1, -1.8, side * 1.05, 0, side * 1.5, 0); }
    if (what === 'broken') EXTRA.broken(g);
    rect(g, TRIM, -.07, TOP, .14, 4.2); rect(g, TRIM, -1.5, TOP + 1.4, 3, .13); rect(g, '#2d1c3040', -1.5, TOP, 3, .16);
  }
  for (const side of [-1, 1]) { rect(g, TRIM, side * 1.7 - .2, TOP - .3, .4, 4.6); rect(g, TRIM_DARK, side * 1.7 + (side > 0 ? .13 : -.2), TOP - .3, .07, 4.5); }
  rect(g, TRIM, -1.9, TOP - .4, 3.8, .4); if (fine) head(g, f);
  rect(g, SHADOW, -1.9, .3, 4, .3); rect(g, TRIM_DARK, -2.1, .1, 4.2, .24); rect(g, SILL, -2.1, 0, 4.2, .15);
  if (what && what !== 'broken') EXTRA[what](g, t); else if (!what && !closed && rnd(k + 14) < (f === FLOORS.first ? .5 : .22)) flowerBox(g, t, k);
}

// ---- what stands against the wall and hangs on it
/** Ivy from the ground up to `high`. */
function ivy(g, high, wide, n) {
  const leaves = LEAVES.map(() => []); line(g, '#5a4638', .12, 0, 0, .2, -high * .3, -.15, -high * .6, .1, -high * .92);
  for (let i = 0; i < high * 11; i++) { const up = rnd(n + i) ** 1.35, half = wide * (1 - up * .75) * (.7 + .3 * Math.sin(up * 17 + n)), x = (rnd(n + i * 1.7 + 3) * 2 - 1) * half, y = -up * high, r = .2 + rnd(i + n * 3) * .16; leaves[i % 3].push([x - r, y - r * .5, x, y - r, x + r, y - r * .4, x + r * .5, y + r * .5, x, y + r, x - r * .6, y + r * .5]); }
  leaves.forEach((list, i) => shapes(g, LEAVES[i], list));
}
const PROPS = {
  ivy: (g, t, a) => ivy(g, ...a),
  // the rain from the gutter: a pipe the whole way down, and a barrel under it
  pipe(g) { rect(g, SHADOW, .16, attic + .5, .3, -attic - 1.2); rect(g, '#566773', -.17, attic, .34, -attic - 1); rect(g, '#93a5ae', -.17, attic, .1, -attic - 1); for (let y = attic + 1.9; y < -2; y += 4) rect(g, '#3f4d58', -.25, y, .5, .18); poly(g, '#566773', -.17, -1.6, .17, -1.6, .55, -1.2, .35, -1.02); },
  barrel(g) { poly(g, '#7c5840', -.6, 0, -.74, -.7, -.6, -1.4, .6, -1.4, .74, -.7, .6, 0); poly(g, '#604232', .2, 0, .28, -1.4, .6, -1.4, .74, -.7, .6, 0); for (const y of [-.34, -1.14]) rect(g, '#46505a', -.7, y, 1.4, .13); poly(g, '#6fa3bd', -.55, -1.4, .55, -1.4, .48, -1.48, -.48, -1.48); },
  bush(g, t, [size, n]) { for (const [x, y, r, c] of [[-1, -.5, .7, 2], [.9, -.5, .75, 2], [0, -.85, .95, 0], [-.55, -.45, .6, 1], [.45, -.42, .62, 1]]) disc(g, LEAVES[c], x * size, y * size, r * size, 9); if (n) for (let i = 0; i < 9; i++) disc(g, i % 2 ? '#dfb4bd' : '#efd9d2', (rnd(i + n) - .5) * 2.4 * size, (-.3 - rnd(i + n * 2) * .95) * size, .13, 6); },
  dish(g) { line(g, '#59636e', .12, 0, .6, .5, .2, .5, -.2); poly(g, '#8f979c', ...ring(12, 1, 0).map((k, i) => (i % 2 ? k * .95 : k * .72 + .1))); poly(g, '#ccd1d1', ...ring(12, .95, 0).map((k, i) => (i % 2 ? k * .95 : k * .7))); line(g, '#59636e', .07, -.1, .3, -.95, -.15); disc(g, '#59636e', -.95, -.15, .15); },
  nestbox(g) { rect(g, SHADOW, -.35, -.75, 1, 1.4); rect(g, '#a87f56', -.45, -.85, .9, 1.4); rect(g, '#8c6746', .25, -.85, .2, 1.4); poly(g, '#7a4545', -.7, -.8, 0, -1.4, .7, -.8); disc(g, '#33241f', 0, -.35, .19, 10); line(g, '#5a4638', .08, -.1, 0, .25, 0); },
  // here the boards have been mended
  patch(g) { for (const [x, y, w] of [[-1.5, 0, 2.6], [-1.1, .6, 2.9]]) { rect(g, '#dccbb4', x, y + .07, w, .53); rect(g, '#7d6b60', x + .12, y + .28, .09, .09); rect(g, '#7d6b60', x + w - .22, y + .28, .09, .09); } },
  barrow(g) { line(g, '#6d4c38', .13, .3, -.75, 2, -.95); line(g, '#4b5560', .1, .7, -.6, 1, 0); poly(g, '#5e7f86', -1.2, -1.3, 1, -1.3, .6, -.55, -.7, -.55); rect(g, '#86a5a8', -1.25, -1.36, 2.3, .13); disc(g, '#3b3440', -1.05, -.32, .34, 10); disc(g, '#8d99a5', -1.05, -.32, .13); },
};
// [what, x, height of its foot over the ground, how far it reaches: up, down, aside, what it needs]
const AROUND = [
  ['pipe', 30, 0, 37, 0, 1], ['pipe', 100, 0, 37, 0, 1], ['pipe', 170, 0, 37, 0, 1], ['barrel', 30.7, 0, 2, 0, 1], ['barrel', 170.7, 0, 2, 0, 1],
  ['ivy', 20, 0, 21, 0, 4, [20, 2.6, 5]], ['ivy', 90.4, 0, 10, 0, 3, [9, 1.7, 40]], ['ivy', 140, 0, 30, 0, 4, [28, 2.4, 77]], ['ivy', 189.6, 0, 13, 0, 3, [12, 2, 113]],
  ['dish', 40, FLOORS.second - 6.4, 2, 1, 2], ['nestbox', 10, FLOORS.first - 7, 2, 1, 1], ['nestbox', 160, FLOORS.second - 6, 2, 1, 1], ['patch', 50, FLOORS.ground - 9, 1, 2, 3], ['patch', 120, FLOORS.second - 5, 1, 2, 3], ['patch', 80, FLOORS.first - 4, 1, 2, 3], ['patch', 180, FLOORS.first - 9, 1, 2, 3],
  ['bush', 9.6, 0, 3, 0, 3, [1, 3]], ['bush', 24.5, 0, 3, 0, 3, [.8]], ['bush', 44, 0, 3, 0, 3, [1.1, 9]], ['bush', 47, 0, 3, 0, 3, [.8]], ['bush', 70, 0, 3, 0, 3, [1.2]], ['bush', 111, 0, 3, 0, 3, [1, 21]], ['bush', 114, 0, 3, 0, 3, [.75]], ['bush', 131, 0, 3, 0, 3, [1.15]], ['bush', 156, 0, 3, 0, 3, [1, 33]], ['bush', 178, 0, 3, 0, 3, [1.1]], ['barrow', 61, 0, 2, 0, 3],
];

/** The wall with all that is on it. */
export function paintWall(g, v, fine, t) {
  boards(g, v, fine); plinth(g, v, fine); for (const f of STOREYS) moulding(g, v, fine, f - FH);
  for (const f of STOREYS) if (f - 10 < v.y1 && f + 5 > v.y0) for (let n = Math.max(0, Math.floor((v.x0 - 3) / BAY)); n < E / BAY && n * BAY < v.x1; n++) { g.save(); g.translate((n + .5) * BAY, f - 3.8); window(g, n, f, t, fine); g.restore(); }
  corner(g, v, fine, 0, 1); corner(g, v, fine, E, -1);
  for (const [what, x, y, up, down, aside, a] of AROUND) if (x - aside < v.x1 && x + aside > v.x0 && y - up < v.y1 && y + down > v.y0) { g.save(); g.translate(x, y); PROPS[what](g, t, a); g.restore(); }
}

// ---- the roof
/** A window in the roof with a gable of its own, 0,0 the middle of its foot. */
function dormer(g, n) {
  const lit = rnd(n + .5) < .4;
  poly(g, '#43202f70', 1.9, 0, 1.9, -3, 3, -1.6, 3, .2); rect(g, BOARD, -1.9, -3, 3.8, 3); for (let y = -2.6; y < 0; y += .5) rect(g, SEAM, -1.9, y, 3.8, .05); poly(g, BOARD, -1.9, -3, 0, -4.5, 1.9, -3);
  rect(g, TRIM, -1.2, -2.9, 2.4, 2.5); rect(g, lit ? WARM : GLASS, -.95, -2.65, 1.9, 2); if (!lit) poly(g, GLINT, -.95, -1.2, -.95, -1.9, -.2, -2.65, .4, -2.65); rect(g, TRIM, -.06, -2.65, .12, 2); rect(g, TRIM, -.95, -1.75, 1.9, .1); rect(g, SILL, -1.4, -.5, 2.8, .15); disc(g, TRIM_DARK, 0, -3.55, .28, 10); disc(g, GLASS, 0, -3.55, .17, 10);
  poly(g, GAP, -2.4, -2.55, 0, -4.6, 2.4, -2.55, 2.4, -2.95, 0, -5, -2.4, -2.95); poly(g, TILES[2], -2.4, -2.8, 0, -4.86, 2.4, -2.8, 2.4, -3.05, 0, -5.12, -2.4, -3.05); rect(g, '#76808f', -2.1, -.1, 4.2, .2);
}
const DORMERS = [44, 64, 84, 116, 136, 156];

/** The tiles before the attic. from: how deep the roof's own edge is, which is left out. */
export function paintTiles(g, v, fine, from = 0) {
  const x0 = Math.max(-EAVE, v.x0), x1 = Math.min(E + EAVE, v.x1); if (v.y0 > attic + .4 || x1 <= x0) return;
  g.save(); g.beginPath(); for (const x of [-EAVE, HALF, E + EAVE]) g.lineTo(x, roofTop(x) + from); g.lineTo(E, attic); g.lineTo(0, attic); g.closePath(); g.fillStyle = fine ? GAP : TILES[1]; g.fill(); g.clip();
  const y0 = Math.max(roofTop(HALF), v.y0), y1 = Math.min(attic, v.y1), tones = TILES.map(() => []), moss = [], lit = [], rows = [];
  for (let n = Math.max(0, Math.floor((attic - y1) / ROW)), y = attic - (n + 1) * ROW; y + ROW > y0; n++, y -= ROW) {
    // the row reaches as far as the slope does at its foot
    const half = (y + ROW - roofTop(HALF)) / .24 + 1, a = Math.max(x0, HALF - half), b = Math.min(x1, HALF + half);
    if (!fine) { rows.push(box(a, y, b - a, .13)); continue; }
    for (let i = Math.floor(a / WIDE - n % 2 * .5), x = (i + n % 2 * .5) * WIDE; x < b; i++, x += WIDE) {
      const k = rnd(i * 1.37 + n * 29.3); if (k < .004) continue; // one has fallen off
      const low = y + ROW + (k > .985 ? .14 : 0), tile = [x + .03, y, x + WIDE - .03, y, x + WIDE - .03, low - .24, x + WIDE - .26, low - .05, x + .26, low - .05, x + .03, low - .24];
      if (n < 5 && rnd(i * .7 + n * 3) < .1 - n * .018) moss.push(tile); else tones[Math.floor(k * 41) % 4].push(tile); lit.push(box(x + .03, y, WIDE - .06, .06));
    }
  }
  tones.forEach((list, i) => shapes(g, TILES[i], list)); shapes(g, MOSS, moss); shapes(g, '#7c3a4080', lit); shapes(g, GAP, rows); // each row lies in the shade of the one over it
  const seen = (x, y) => x > v.x0 - 3 && x < v.x1 + 3 && y > v.y0 && y < v.y1 + 6, at = (x, y, fn) => { if (seen(x, y)) { g.save(); g.translate(x, y); fn(g, x); g.restore(); } };
  for (const x of DORMERS) at(x, attic - 1.6, dormer);
  g.restore(); gutter(g, v);
}
/** The edge of the roof that he walks on: tiles in a row, each over the next one down. */
export function paintEdge(g, v, fine) {
  const strip = (c, a, b) => poly(g, c, -EAVE, roofTop(-EAVE) + a, HALF, roofTop(HALF) + a, E + EAVE, roofTop(E + EAVE) + a, E + EAVE, roofTop(E + EAVE) + b, HALF, roofTop(HALF) + b, -EAVE, roofTop(-EAVE) + b);
  strip('#b5574f', 0, ROOF_T);
  if (fine) { const gaps = [], pale = []; for (let x = Math.max(-EAVE, Math.floor(v.x0)); x < Math.min(E + EAVE, v.x1); x++) { const y = roofTop(x), z = roofTop(x + 1); gaps.push(box(x, y + .06, .08, ROOF_T - .06)); if (rnd(x + .3) < .3) pale.push([x + .08, y + .1, x + 1, z + .1, x + 1, z + ROOF_T, x + .08, y + ROOF_T]); } shapes(g, '#a64d49', pale); shapes(g, '#7c343c', gaps); }
  strip('#7c343c', ROOF_T - .09, ROOF_T); strip('#e08a72', 0, .1);
}
