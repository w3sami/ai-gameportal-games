// The player's map: the house as a cutaway with a little picture of each room (map-art.js). Until he has been in a room
// (world.seen) the house's outer wall or roof is seen in its place, and earth in that of the cellar and the sewer. The attic comes into sight a room's width at a time,
// where he has walked, and the loft once he has been under it (sightsAt). It has no words. devtools/route.html draws the same map to plan the way through on.
// The map has units of its own: a room of the house is 100 wide and 74 from floor to floor, 0,0 is the west end of the attic's floor.
import { chimney } from './chimney.js';
import { paintTiles, paintWall } from './facade.js';
import { CHIMNEYS, CLEANED, EAVE, FH, FLOORS, GATES, HOUSE_W as E, LADDERS, LAWN_W, LIFT, LOFT, MID, PASSAGE, ROOM_LIST, WALLED, X_MAX, X_MIN, isIn, pieceOf, roofTop } from './house.js';
import { ITEMS } from './items.js';
import { KEYS, goldKey } from './keys.js';
import { padlock } from './doors.js';
import { place, ring, rnd, shade } from './paint.js';
import { drawArt } from './map-art.js';
import { drawCleanMarks, outAt } from './clean.js';
import { drawHead } from './hero.js';
import { WISH, groundOf, nameScale } from './logo.js';

const FLOOR = 74, SEWER = 72, UNDER_ROOF = 4.2; // from floor to floor; from the cellar's floor to the sewer's; units a tile over the attic's floor
const toX = (x) => x * 5, fromX = (u) => u / 5;
// The west lawn is longer than the map: what is west of FOLD is drawn closer together, within the picture
const FOLD = -13, FOLDED = (X_MIN + 1.5 - FOLD) / (LAWN_W - FOLD), onLawn = (x, y) => x < FOLD && y < .6;
/** Where a place outdoors is on the map, in tiles, and the place at one of the map. */
const lawnX = (x, y) => (onLawn(x, y) ? FOLD + (x - FOLD) * FOLDED : x), fromLawnX = (x, y) => (onLawn(x, y) ? FOLD + (x - FOLD) / FOLDED : x);
const DOWN = [[FLOORS.attic - 60, -60 * UNDER_ROOF], [FLOORS.attic, 0], [FLOORS.cellar, FLOOR * 4], [FLOORS.sewer, FLOOR * 4 + SEWER], [FLOORS.sewer + 10, FLOOR * 4 + SEWER + 60]];
const between = (v, a, b) => { let i = 1; while (i < DOWN.length - 1 && v > DOWN[i][a]) i++; const p = DOWN[i - 1], q = DOWN[i]; return p[b] + (v - p[a]) * (q[b] - p[b]) / (q[a] - p[a]); };
const toY = (y) => between(y, 0, 1), fromY = (u) => between(u, 1, 0);
export const BOX = { x: toX(X_MIN), y: -140, w: toX(X_MAX - X_MIN), h: 140 + FLOOR * 4 + SEWER + 12 };

/** A view: the map `k` pixels a unit, cx, cy the unit in the middle of a picture W by H. X, Y: tiles to pixels; x, y: back. */
export const viewOf = (W, H, k, cx, cy) => ({ k, W, H, cx, cy, X: (x) => (toX(x) - cx) * k + W / 2, Y: (y) => (toY(y) - cy) * k + H / 2, x: (px) => fromX((px - W / 2) / k + cx), y: (py) => fromY((py - H / 2) / k + cy) });
let still = null;
/** A star that falls across the sky, `age` seconds from its beginning. */
function fallingStar(g, W, H, age) {
  const k = age / .85; if (k <= 0 || k >= 1) return;
  const x = (q) => W * (.14 + .66 * q), y = (q) => H * (.045 + .1 * q + .05 * q * q), tail = Math.max(0, k - .3 * Math.min(1, k * 2.5)), size = Math.max(2, Math.min(W, H) * .0042), light = Math.min(1, k * 8, (1 - k) * 3.5);
  const fade = g.createLinearGradient(x(tail), y(tail), x(k), y(k)); fade.addColorStop(0, '#fff6c000'); fade.addColorStop(1, '#fffbe6'); g.save(); g.globalAlpha = light; g.fillStyle = fade;
  const a = Math.atan2(y(k) - y(tail), x(k) - x(tail)), dx = Math.sin(a) * size, dy = -Math.cos(a) * size; g.beginPath(); g.moveTo(x(tail), y(tail)); g.lineTo(x(k) + dx, y(k) + dy); g.lineTo(x(k) - dx, y(k) - dy); g.fill();
  g.translate(x(k), y(k)); g.rotate(age * 5); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const r = size * (i % 2 ? 1.1 : 4), b = i * Math.PI / 4; g.lineTo(Math.cos(b) * r, Math.sin(b) * r); } g.fill(); g.restore();
}
const ROOFED = 1.42; // how large the house is at least beside the name, so that OVER THE is before its roof
/** The house from outside as the name of the game is over it, its ground `ground` pixels down: all of its width, or its middle where the window is too narrow for that. `age`: seconds from the beginning of the name. */
function bareHouse(g, W, H, ground, t, age) {
  const k = Math.max(ROOFED * nameScale(W, H), (W - 16) / BOX.w), r = g.getTransform().a, id = [W, H, r, ground].join(), bare = { t: 0, seen: () => false, items: new Set(), open: new Set(), lift: 0, locks: false, stork: false };
  const view = viewOf(W, H, k, BOX.x + BOX.w / 2, FLOOR * 3 - (ground - H / 2) / k);
  if (still?.id !== id) { // it does not change, so it is painted once and then used as a picture
    const c = document.createElement('canvas'); c.width = Math.ceil(W * r); c.height = Math.ceil(H * r); const m = c.getContext('2d'); m.scale(r, r); paintMap(m, view, { ...bare, part: 'house' });
    const deep = FLOOR + SEWER, foot = view.Y(FLOORS.sewer) - 2 * k; m.fillStyle = EARTH; m.fillRect(0, foot, W, H); // the earth goes on with its stones as far as the window does
    for (let n = 1, y = view.Y(0) + deep * k; y < H; n++, y += deep * k) { m.save(); m.beginPath(); m.rect(0, foot, W, H); m.clip(); m.translate(view.X(0) + (n % 2 ? 1000 * k : 0), y - 12 * k); m.scale(n % 2 ? -k : k, k); stones(m); m.restore(); }
    still = { id, c };
  }
  paintMap(g, view, { ...bare, t, part: 'sky' }); fallingStar(g, W, H, age - WISH); g.drawImage(still.c, 0, 0, still.c.width / r, still.c.height / r); return view;
}
const LEAST = 88; // pixels: a room is never narrower, and on a small screen the map is then moved with a finger
/** The whole map if it fits with its rooms large enough, or as much of it as fits round x, y (tiles). `top`, `foot`: pixels kept free above and below. */
export function fitView(W, H, x, y, top = 0, least = LEAST, foot = 0) {
  const k = Math.max(least / 100, Math.min((W - 16) / BOX.w, (H - top - foot - 8) / BOX.h)), mid = (at, from, size, room) => (size * k <= room ? from + size / 2 : Math.max(from + room / 2 / k, Math.min(from + size - room / 2 / k, at)));
  return viewOf(W, H, k, mid(toX(x), BOX.x, BOX.w, W), mid(toY(y), BOX.y, BOX.h, H - top - foot) - (top - foot) / 2 / k);
}

/** The rooms a gate stands between; none for what is outdoors on both sides. */
export function roomsBy(q) {
  const x = q.x + q.w / 2, spots = q.w > q.h ? [{ x, y: q.y - .5 }, { x, y: q.y + 2 }] : [{ x: x - 1, y: q.y + q.h - .5 }, { x: x + 1, y: q.y + q.h - .5 }];
  return spots.map((s) => ROOM_LIST.find((r) => isIn(r, s))).filter(Boolean);
}
const ATTIC = ROOM_LIST.find((r) => r.slant), PIECES = CLEANED.filter((r) => r.whole);
/** What the map knows from now on (world.seen) as he is at p in room r: the room, in the attic the piece of it too, and the loft from under it. In no room (r undefined) it is the piece of the roof he is on, if any. */
export const sightsAt = (r, p) => (!r ? (p.x >= -EAVE && p.x <= E + EAVE && p.y <= roofTop(p.x) + .3 ? [outAt(Math.max(0, Math.min(E, p.x)))] : [])
  : r.file !== ATTIC.file ? [r.file] : [r.file, pieceOf(r, p.x), ...(p.x > LOFT.x && p.x < LOFT.x + LOFT.w ? [LOFT_FILE] : [])]);
/** Is the place at x in room r in sight on the map? */
const inSight = (seen, r, x) => seen(pieceOf(r, x));
const UNSEEN = '#1a1d2b', SLAB = '#d8c7a4', EARTH = '#3a2c22', TURN = { l: 0, r: Math.PI, t: Math.PI / 2, b: -Math.PI / 2 }; // the way through, by the side it opens from
/** A lock on the map, its middle at x, y pixels: gold, with the figure of its key on a plate of its colour, or grey with an arrow the way it opens. */
export function lockMark(g, x, y, s, q) {
  const key = KEYS[q.item], disc = (c, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r * s, 0, 7); g.fill(); };
  disc('#0b0d16', 9.4); disc(key ? key.color : '#8d99a8', 8.2); disc(key ? shade(key.color, -.45) : '#39434f', 6.7);
  if (key || !q.from) { place(g, x, y, s * 12.5, () => padlock(g, key)); return; }
  g.save(); g.translate(x, y); g.rotate(TURN[q.from]); g.scale(s, s); g.fillStyle = '#fff'; g.beginPath(); for (const [a, b] of [[5.6, 0], [0, -5], [0, -2], [-5, -2], [-5, 2], [0, 2], [0, 5]]) g.lineTo(a, b); g.closePath(); g.fill(); g.restore();
}
let head = null;
/** His head in a ring, its middle at x, y pixels. */
export function headMark(g, x, y, r, t) {
  if (!head) { head = document.createElement('canvas'); head.width = head.height = 128; drawHead(head.getContext('2d'), 68, 116, 134); }
  const wave = (t * .8) % 1; g.strokeStyle = `rgba(255,210,74,${1 - wave})`; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r * (1 + wave * .8), 0, 7); g.stroke();
  g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#1d2f55'; g.fill(); g.lineWidth = Math.max(2, r * .16); g.strokeStyle = '#ffd24a'; g.stroke(); g.drawImage(head, x - r * .95, y - r, r * 1.9, r * 1.9);
}

const stars = Array.from({ length: 90 }, (_, i) => [rnd(i), rnd(i + 200), rnd(i + 400)]);
/** What is under the roof beside the loft, in map units, 0,0 the west end of the floor. */
function attic(g, t) {
  const P = (c, ...p) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); }, L = (c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
  const disc = (c, x, y, r, n = 12) => P(c, ...ring(n, r).map((v, i) => v + (i % 2 ? y : x))), roof = (x) => -(500 - Math.abs(x - 500)) * .2016;
  P('#54403a', 0, 0, 500, -101, 1000, 0); for (let x = 30; x < 1000; x += 45) L('#48362f', 1, x, 0, x, roof(x));
  for (const x of [200, 350, 500, 800]) L('#7a5a44', 4, x, 0, x, roof(x)); L('#7a5a44', 4, 200, -36, 800, -36);
  for (let i = 0; i < 5; i++) { const x = 412 + i * 44, s = Math.sin(t * 1.1 + i * 1.7) * 6; L('#3f8f4a', 3, x, roof(x), x + s * .4, roof(x) / 2 - 16, x + s, -24); for (const k of [.3, .55, .8]) P('#5fc060', x + s * k, roof(x) * (1 - k) - 24 * k, x + s * k + 7, roof(x) * (1 - k) - 24 * k - 4, x + s * k + 5, roof(x) * (1 - k) - 24 * k + 3); }
  for (const [x, a] of [[478, 0], [566, 2]]) { const y = -52 + Math.sin(t * 1.5 + a) * 14; L('#dfe6ee', .7, x, roof(x), x, y); for (const d of [-1, 1]) for (let i = 0; i < 3; i++) L('#24182e', 1.7, x, y, x + d * (8 + i), y - 6 + i * 6); disc('#8d4fd0', x, y, 5.6); disc('#fff', x - 2, y - 1, 1.5, 6); disc('#fff', x + 2, y - 1, 1.5, 6); }
  // three sunflowers in pots under the vines, low tulips and pansies beside them, and a watering can
  [478, 522, 566].forEach((x, i) => {
    const s = Math.sin(t * 1.3 + i * 2) * 1.2, y = -21.5 - i % 2 * 5, cx = x + s; L('#3f8f4a', 2.6, x, -6, cx, y); P('#5fc060', x, -9, x + 5, -16, x + 12, -16, x + 8, -10); P('#4fae52', x, -11, x - 5, -18, x - 12, -17, x - 8, -11);
    for (const [c, r, w, o] of [['#f0a01e', 10, .3, .5], ['#ffd02e', 9.4, .28, 0]]) for (let k = 0; k < 11; k++) { const a = (k + o) * Math.PI * 2 / 11 + s * .08; P(c, cx + Math.cos(a - w) * 4.5, y + Math.sin(a - w) * 4.5, cx + Math.cos(a) * r, y + Math.sin(a) * r, cx + Math.cos(a + w) * 4.5, y + Math.sin(a + w) * 4.5); }
    disc('#4a2a1a', cx, y, 5.2); disc('#6b3f24', cx, y, 3);
    P('#c4663a', x - 5, 0, x - 6.5, -7, x + 6.5, -7, x + 5, 0); P('#de8353', x - 7.5, -6, x - 7.5, -8.5, x + 7.5, -8.5, x + 7.5, -6);
  });
  [['#e8434f', 604], ['#ff8fc0', 613], ['#e8434f', 622]].forEach(([c, x], i) => { const y = -11 - i % 2 * 2.5; L('#3f8f4a', 1.4, x, -4, x, y); P('#5fc060', x, -5, x + 4.5, -10, x + 2.5, -5); P(c, x - 2.6, y + 1, x - 3.2, y - 5, x - 1.2, y - 3, x, y - 5.6, x + 1.2, y - 3, x + 3.2, y - 5, x + 2.6, y + 1, x, y + 2.4); });
  P('#96693c', 598, 0, 598, -5, 628, -5, 628, 0); P('#b98a56', 597, -4, 597, -6, 629, -6, 629, -4);
  for (const [c, x] of [['#9b62e0', 500], ['#ff8fc0', 544]]) { P('#5fc060', x - 5, -5, x, -8, x + 5, -5); for (const [dx, dy] of [[-2.4, -1], [2.4, -1], [-1.5, 1.6], [1.5, 1.6]]) disc(c, x + dx, -9 + dy, 2.1, 8); disc('#ffd02e', x, -9, 1.2, 6); P('#c4663a', x - 3, 0, x - 4, -5, x + 4, -5, x + 3, 0); }
  L('#3f7f96', 1.8, 429, -10, 424, -9, 424, -3, 429, -2); L('#5aa6bf', 2.4, 440, -4, 449, -12); P('#7cc4da', 446.5, -11, 450, -15, 452.5, -12, 449, -9.5); P('#5aa6bf', 428, 0, 429.5, -12, 440.5, -12, 442, 0); P('#7cc4da', 428, 0, 429.5, -12, 433, -12, 432, 0);
  // cardboard boxes: x, how high its bottom is, width, height
  for (const [x, y, w, h] of [[166, 0, 30, 17], [172, -17, 18, 11], [226, 0, 24, 15], [846, 0, 30, 17]]) { P('#b98a56', x, y, x, y - h, x + w, y - h, x + w, y); P('#96693c', x + w * .72, y, x + w * .72, y - h, x + w, y - h, x + w, y); P('#d3a874', x, y - h + 1.6, x, y - h, x + w, y - h, x + w, y - h + 1.6); P('#e6cf9c', x + w * .31, y - h, x + w * .41, y - h, x + w * .41, y - h * .55, x + w * .31, y - h * .55); }
  L('#a87446', 2, 275, 0, 275, -12); P('#d3a26a', 268, -12, 270, -30, 280, -30, 283, -12); disc('#d3a26a', 275, -34, 3.4); P('#e9d28a', 764, 0, 772, -26, 780, 0);
}

// ---- what hides the rooms he has not been in, in map units
const pebbles = Array.from({ length: 150 }, (_, i) => [-108 + rnd(i + 900) * 1216, 12 + rnd(i + 1200) * (FLOOR + SEWER - 14), i % 3 ? '#4b3a2d' : '#5d4a3a', .7 + rnd(i + 1500) * .7]);
/** Earth with stones in it, 0,0 the west end of the lawn. */
function stones(g) {
  for (const [x, y, c, s] of pebbles) { g.fillStyle = c; g.beginPath(); for (const [j, p] of [[0, -4], [4, -2], [5, 2], [-1, 4], [-5, 1]].entries()) g.lineTo(x + p[0] * s * (1 + j * .06), y + p[1] * s); g.fill(); }
}
const WALL = 100.8; // a little over the next one, so that no seam shows between them
const RIDGE = 101, OUTSIDE = { w: 1000, h: RIDGE + FLOOR * 3 }; // the wall and the roof in map units, 0,0 over the west end of the wall at the height of the ridge
let outside = null; // a picture of them, painted once for a size: they are too much to paint for every frame
function paintOutside(g) {
  g.save(); g.scale(OUTSIDE.w / E, RIDGE / (FLOORS.attic - roofTop(E / 2))); g.translate(0, -roofTop(E / 2)); paintTiles(g, { x0: 0, x1: E, y0: roofTop(E / 2), y1: FLOORS.attic }, false); g.restore();
  g.save(); g.beginPath(); g.rect(0, RIDGE, OUTSIDE.w, FLOOR * 3); g.clip(); g.translate(0, RIDGE); g.scale(OUTSIDE.w / E, FLOOR / FH); g.translate(0, -FLOORS.attic); paintWall(g, { x0: 0, x1: E, y0: FLOORS.attic, y1: 0 }, false, 0); g.restore();
}
/** The part of it at x, y, w wide and h high, to the same size with its upper corner at 0,0. */
function outsidePart(g, x, y, w, h) {
  const need = Math.min(4, Math.abs(g.getTransform().a) || 1);
  if (typeof document === 'undefined') { paintOutside(g); return; } // a check without a browser
  if (!outside || need > outside.size * 1.01 || need < outside.size * .7) { const c = outside?.c ?? document.createElement('canvas'); c.width = Math.ceil(OUTSIDE.w * need); c.height = Math.ceil(OUTSIDE.h * need); const o = c.getContext('2d'); o.scale(need, need); paintOutside(o); outside = { c, size: need }; }
  const k = outside.size; g.drawImage(outside.c, x * k, y * k, Math.min(w, OUTSIDE.w - x) * k, h * k, 0, 0, Math.min(w, OUTSIDE.w - x), h);
}
/** The outer wall before room r, 0,0 the room's upper west corner. */
const wallPiece = (g, r) => outsidePart(g, toX(r.x), RIDGE + Math.round((r.y + r.h - FLOORS.second) / FH) * FLOOR, WALL, FLOOR);
/** The tiles of the roof before the attic, 0,0 the west end of its floor. */
function tiles(g) { g.save(); g.translate(0, -RIDGE); outsidePart(g, 0, 0, OUTSIDE.w, RIDGE); g.restore(); }

/** Draws the map. m: { t, seen(file), items, open: Sets of ids, lift: the height of the car, gates, k(file)?: how far a room has come into sight 0..1, locks: false leaves them out, met(id): whether he has been at a gate outside the rooms, stork: false the stork, marks?(): draws on the rooms }. */
export function paintMap(g, v, m) {
  const { X, Y, k, W, H } = v, { t, seen, items, open } = m, tile = (r, c) => { g.fillStyle = c; g.fillRect(X(r.x), Y(r.y), X(r.x + r.w) - X(r.x), Y(r.y + r.h) - Y(r.y)); };
  const inUnits = (x, y, fn) => { g.save(); g.translate(X(x), Y(y)); g.scale(k, k); try { fn(); } finally { g.restore(); } };
  const now = { power: items.has('power'), west: items.has('fireWest'), middle: !items.has('fireOut') };
  // the night and the earth. part: 'sky' or 'house' alone
  if (m.part !== 'house') {
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#0b1030'); sky.addColorStop(1, '#2c3a78'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  g.fillStyle = '#fff'; for (const [a, b, c] of stars) { g.globalAlpha = .35 + .4 * Math.sin(t * 1.3 + a * 90) ** 2; g.fillRect(a * W, b * H * .6, 1 + c * 1.6, 1 + c * 1.6); } g.globalAlpha = 1;
  } if (m.part === 'sky') return;
  inUnits(E + 6, FLOORS.attic, () => { g.fillStyle = '#f6ecc4'; g.beginPath(); g.arc(0, -58, 17, 0, 7); g.fill(); g.fillStyle = '#e6d9a6'; for (const [x, y, r] of [[-5, -63, 3.4], [5, -55, 2.6], [-2, -50, 2]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } });
  inUnits(0, 0, () => { g.fillStyle = '#1b2650'; for (const [a, b, h] of [[-900, -20, 60], [1020, 1900, 74]]) { g.beginPath(); g.moveTo(a, 0); for (let x = a; x <= b; x += 40) g.lineTo(x, -h * (.5 + .5 * Math.abs(Math.sin(x * .021)))); g.lineTo(b, 0); g.fill(); } });
  g.fillStyle = EARTH; g.fillRect(0, Y(0), W, H); g.fillStyle = '#4c9a45'; g.fillRect(0, Y(0) - 1, W, 5 * k); g.fillStyle = '#7cc95c'; g.fillRect(0, Y(0) - 1, W, 1.6 * k);
  inUnits(0, 0, () => { for (let i = 0; i < 26; i++) { const west = i % 2, x = (west ? -100 : 1000) + rnd(i) * 92, y = 14 + rnd(i + 50) * 76; g.fillStyle = i % 3 ? '#4b3a2d' : '#5d4a3a'; g.beginPath(); for (const [j, p] of [[0, -4], [4, -2], [5, 2], [-1, 4], [-5, 1]].entries()) g.lineTo(x + p[0] * (1 + j * .06), y + p[1]); g.fill(); } });
  // the yards: the bush he slept in, the fountain, a tree, manholes and balconies
  inUnits(X_MIN, 0, () => {
    const P = (c, ...q) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < q.length; i += 2) g.lineTo(q[i], q[i + 1]); g.fill(); }, n = Math.sin(t * 3);
    P('#c9c2b6', 24.5, -8, 25, -18, 27, -18, 27.5, -8); P('#8fd8f2', 18.4, -20, 20, -20, 20, -7, 17.8, -7); P('#8fd8f2', 33.6, -20, 32, -20, 32, -7, 34.2, -7);
    P('#c9c2b6', 18, -20, 34, -20, 31, -16, 27, -14, 25, -14, 21, -16); P('#4aa8d6', 19, -20, 33, -20, 31, -18.8, 21, -18.8);
    P('#4aa8d6', 13, -8, 39, -8, 38, -6, 14, -6); P('#c9c2b6', 12, -7, 40, -7, 37, -3.4, 32, -1.6, 33, 0, 19, 0, 20, -1.6, 15, -3.4); P('#e4dccd', 12, -7, 40, -7, 39.4, -5.8, 12.6, -5.8);
    g.strokeStyle = '#8fd8f2'; g.lineWidth = 1.6; g.beginPath(); for (const d of [-1, 1]) { g.moveTo(26, -20); g.quadraticCurveTo(26 + d * 1.5, -31 - n, 26 + d * 5, -21); } g.stroke();
  });
  inUnits(X_MIN, 0, () => { g.translate(-7, 0); g.scale(.6, .6); g.fillStyle = '#2f7a3f'; for (const [x, y, r] of [[14, -7, 9], [25, -11, 11], [36, -7, 9]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.fillStyle = '#4fae55'; for (const [x, y, r] of [[21, -14, 5], [33, -10, 4]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } });
  inUnits(E, 0, () => { g.fillStyle = '#6b4a2f'; g.fillRect(74, -34, 6, 34); g.fillStyle = '#2f7a4f'; for (const [y, w] of [[-24, 22], [-40, 18], [-55, 13]]) { g.beginPath(); g.lineTo(77 - w, y); g.lineTo(77, y - 25); g.lineTo(77 + w, y); g.fill(); } });
  for (const f of [FLOORS.first, FLOORS.second]) for (const from of [-5, E]) { tile({ x: from, y: f, w: 5, h: .5 }, '#c7b590'); for (let i = 0; i < 6; i++) tile({ x: from + .1 + i * .9, y: f - 1.6, w: .16, h: 1.6 }, '#dfe3ea'); tile({ x: from, y: f - 1.8, w: 5, h: .25 }, '#dfe3ea'); }
  for (const x of [-5, E + 2]) tile({ x, y: FLOORS.attic + .5, w: 3, h: .4 }, '#8d99a8');
  // the house; a gap between two rooms shows it
  tile({ x: -.6, y: FLOORS.attic - .3, w: E + 1.2, h: FLOORS.ground + .3 - FLOORS.attic }, SLAB); tile({ x: -.6, y: 0, w: E + 1.2, h: FLOORS.cellar + .6 }, '#b7a98f'); tile({ x: X_MIN, y: FLOORS.cellar + 1.1, w: X_MAX - X_MIN, h: FLOORS.sewer + .5 - FLOORS.cellar - 1.1 }, '#59655f');
  inUnits(0, FLOORS.attic, () => { g.save(); g.beginPath(); g.lineTo(0, 0); g.lineTo(500, -101); g.lineTo(1000, 0); g.clip(); 
    const pieces = PIECES.map(({ file, x, w }) => [toX(x), seen(file) ? m.k?.(file) ?? 1 : 0, toX(x + w) - toX(x)]);
    const through = (some, alpha, fn) => { if (!some.length) return; g.save(); g.beginPath(); for (const [x, , wide] of some) g.rect(x, -110, wide, 110); g.clip(); g.globalAlpha = alpha; fn(); g.restore(); };
    through(pieces.filter(([, on]) => on < 1), 1, () => tiles(g)); through(pieces.filter(([, on]) => on === 1), 1, () => attic(g, t));
    for (const p of pieces) if (p[1] > 0 && p[1] < 1) through([p], p[1], () => attic(g, t));
    g.restore(); });
  // a room comes into sight through what hides it
  const hidden = ROOM_LIST.filter((r) => !r.slant && r.file !== LOFT_FILE && (!seen(r.file) || (m.k?.(r.file) ?? 1) < 1)), under = hidden.filter((r) => r.y + r.h > 1);
  for (const r of hidden) if (r.y + r.h < 1) inUnits(r.x, r.y, () => { wallPiece(g, r); g.fillStyle = '#3b241c'; if (r.x === 0) g.fillRect(0, FLOOR - 19, 4, 19); if (r.x + r.w === E) g.fillRect(96, FLOOR - 19, 4, 19); });
  if (under.length) {
    g.save(); g.beginPath();
    for (const r of under) { const west = r.x === 0 || r.x === X_MIN ? 6 : .3, east = r.x + r.w === E || r.x + r.w === X_MAX ? 6 : .3, top = Y(r.open ? FLOORS.cellar + 1 : 0) + (r.open ? 0 : 3 * k), foot = r.open ? Y(r.y + r.h) + 6 * k : Y(FLOORS.cellar + 1); g.rect(X(r.x) - west * k, top, X(r.x + r.w) - X(r.x) + (west + east) * k, foot - top); }
    g.clip(); g.fillStyle = EARTH; g.fillRect(0, Y(0), W, H); inUnits(0, 0, () => stones(g)); g.restore();
  }
  for (const r of ROOM_LIST) if (!r.slant) {
    const loft = r.file === LOFT_FILE; if (loft && !seen(r.file)) continue; // nobody knows of it until he has seen it
    const x = X(r.x) + 1.5 * k, w = X(r.x + r.w) - X(r.x) - 3 * k, y = Y(r.y) + (loft ? -13 : 1.5) * k, h = Y(r.y + r.h) - y, [aw, ah] = loft ? [65, 48] : r.open ? [150, 52] : [100, 70];
    if (x > W || x + w < 0) continue;
    g.save(); g.beginPath(); if (loft) { g.lineTo(x, y + h); g.lineTo(x, Y(roofTop(r.x)) + 3 * k); g.lineTo(x + w, Y(roofTop(r.x + r.w)) + 3 * k); g.lineTo(x + w, y + h); g.closePath(); } else if (r.open) g.rect(X(r.x), y, X(r.x + r.w) - X(r.x), h); else g.rect(x, y, w, h);
    if (seen(r.file)) { const on = m.k?.(r.file) ?? 1; g.globalAlpha = on; g.fillStyle = UNSEEN; g.fill(); g.clip(); if (r.open) { g.translate(X(r.x), y); g.scale((X(r.x + r.w) - X(r.x)) / aw, h / ah); } else { g.translate(x + w / 2, y + h); g.scale(w / aw * (1.12 - .12 * on), h / ah * (1.12 - .12 * on)); g.translate(-aw / 2, -ah); } drawArt(g, m.art?.(r.file) ?? r.file, t, now); } g.restore();
  }
  // the way from room to room: a doorway in each wall that is not walled up
  for (const f of [FLOORS.second, FLOORS.first, FLOORS.ground, FLOORS.cellar]) for (let i = f === FLOORS.cellar ? 1 : 0; i < (f === FLOORS.cellar ? 10 : 11); i++) if (!WALLED.some(([y, n]) => y === f && n === i) && ROOM_LIST.some((r) => !r.open && r.y + r.h === f && (r.x === i * 20 || r.x + r.w === i * 20) && seen(r.file))) { g.fillStyle = '#12131d'; g.fillRect(X(i * 20) - 2.4 * k, Y(f) - 19 * k, 4.8 * k, 19 * k); }
  // the roof, its chimneys and the stork
  g.lineJoin = 'round'; g.strokeStyle = '#7c2f33'; g.lineWidth = 7 * k; g.beginPath(); for (const x of [-EAVE, E / 2, E + EAVE]) g.lineTo(X(x), Y(roofTop(x)) - 1 * k); g.stroke(); g.strokeStyle = '#b5574f'; g.lineWidth = 3.4 * k; g.beginPath(); for (const x of [-EAVE, E / 2, E + EAVE]) g.lineTo(X(x), Y(roofTop(x)) - 3 * k); g.stroke();
  CHIMNEYS.forEach((c, i) => inUnits(c.x, roofTop(c.x), () => {
    g.save(); g.scale(7, 7); g.translate(0, -2.75); chimney(g, i, c.x < E / 2 ? -.2 : .2, c.smokes(items), t); g.restore(); // larger than the house, as he is
    if (c.id === 'west' && m.stork !== false && !items.has('fireWest')) { const n = Math.sin(t * 1.6) * 1.5; g.strokeStyle = '#ff7a2e'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-2, -20); g.lineTo(-2, -30); g.moveTo(2, -20); g.lineTo(3, -30); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); for (const p of [[-11, -34], [-4, -40], [6, -38], [9, -32], [0, -28]]) g.lineTo(...p); g.fill(); g.fillStyle = '#20242c'; g.beginPath(); for (const p of [[-14, -31], [-6, -37], [-1, -32]]) g.lineTo(...p); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(6, -36); g.lineTo(9 + n * .4, -48); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(10 + n * .5, -49, 3.4, 0, 7); g.fill(); g.fillStyle = '#ff7a2e'; g.beginPath(); for (const p of [[12 + n * .5, -51], [26 + n, -46 + n], [12 + n * .5, -47.4]]) g.lineTo(...p); g.fill(); g.fillStyle = '#c3152b'; g.fillRect(10.4 + n * .5, -50.4, 1.5, 1.5); }
  }));
  // ladders, where the room they are in is known
  const known = (q) => { const r = ROOM_LIST.find((o) => isIn(o, q)); return !r || inSight(seen, r, q.x); };
  const rungs = (x, top, bottom, c = '#f0d79a') => { g.strokeStyle = '#1b1420'; for (const [w, col] of [[2.8, '#1b1420'], [1.3, c]]) { g.strokeStyle = col; g.lineWidth = w * k; g.beginPath(); for (const d of [-2.7, 2.7]) { g.moveTo(X(x) + d * k, Y(top)); g.lineTo(X(x) + d * k, Y(bottom)); } for (let y = Y(top) + 3 * k; y < Y(bottom) - k; y += 5 * k) { g.moveTo(X(x) - 2.7 * k, y); g.lineTo(X(x) + 2.7 * k, y); } g.stroke(); } };
  for (const l of LADDERS) if (l.bottom > FLOORS.cellar + 1 ? ROOM_LIST.some((r) => r.y + r.h === FLOORS.sewer && l.x > r.x && l.x <= r.x + r.w && seen(r.file)) : known({ x: l.x, y: l.bottom - 1 }) || known({ x: l.x, y: l.top + 2 })) { if (l.top === FLOORS.ground && l.bottom === FLOORS.sewer) tile({ x: l.x - .9, y: 0, w: 1.8, h: FLOORS.cellar + 1.5 }, '#1c140f'); rungs(l.x, l.top, l.bottom); }
  if (open.has('passage')) rungs(PASSAGE.x, PASSAGE.top, PASSAGE.bottom, '#b98fff');
  for (const x of [-10, E + 10]) { g.fillStyle = '#20242c'; g.fillRect(X(x) - 7 * k, Y(0) - 2 * k, 14 * k, 4 * k); g.fillStyle = '#8d99a8'; g.fillRect(X(x) - 7 * k, Y(0) - 2 * k, 14 * k, 1.4 * k); }
  // the lift's car
  if (known({ x: LIFT.x + 1.5, y: m.lift - .5 })) inUnits(LIFT.x + LIFT.w / 2, m.lift, () => { const R = (c, ...q) => { g.fillStyle = c; g.fillRect(...q); }; R('#8a5a22', -11, -43, 22, 41); R(now.power ? '#fff0a8' : '#5a4d5e', -8.6, -39.6, 17.2, 35); R('#e0a83a', -11, -43, 22, 3.2); R('#e0a83a', -11, -5, 22, 3); R('#c98a3a', -8.6, -17, 17.2, 2); R('#8a2f36', -8.6, -15, 17.2, 10); for (const x of [-11, -.7, 9.2]) R('#e0a83a', x, -43, 1.8, 41); });
  m.marks?.(); // what is clean, under the locks and keys
  // locks and keys
  if (m.locks !== false) for (const q of m.gates ?? GATES) if (!q.secret && !q.look && !q.lid && !open.has(q.id)) { const by = roomsBy(q); if (m.met && !by.some((r) => inSight(seen, r, q.x + q.w / 2)) && !m.met(q.id)) continue; gateMark(g, v, q); }
  for (const it of ITEMS) if (KEYS[it.id] && !items.has(it.id)) { const r = ROOM_LIST.find((o) => isIn(o, it, .3)); if (r && inSight(seen, r, it.x)) keyMark(g, v, it, t); }
}
const LOFT_FILE = ROOM_LIST.find((r) => r.tall).file;
/** Where the mark of a gate is, in pixels. */
export const gateSpot = (v, q) => (q.w > q.h ? [v.X(q.x + q.w / 2), v.Y(q.y) - 1 * v.k] : [v.X(q.x + q.w / 2), v.Y(q.y + q.h) - 11 * v.k]);
/** A gate that is shut: its door or lid, and its lock over it. */
export function gateMark(g, v, q, big = 1) {
  const { k } = v, [x, y] = gateSpot(v, q), c = KEYS[q.item]?.color ?? '#8d99a8';
  g.fillStyle = '#0b0d16'; if (q.w > q.h) { g.fillRect(x - 9 * k, y - 2 * k, 18 * k, 5 * k); g.fillStyle = c; g.fillRect(x - 8 * k, y - 1 * k, 16 * k, 3 * k); } else { g.fillRect(x - 3 * k, y - 9 * k, 6 * k, 20 * k); g.fillStyle = c; g.fillRect(x - 2 * k, y - 8 * k, 4 * k, 19 * k); }
  lockMark(g, x, y, k * big, q);
}
/** A key that waits in its room, in a circle of its colour. */
export function keyMark(g, v, it, t) {
  const { k } = v, x = v.X(it.x), y = v.Y(it.y) - (13 + Math.sin(t * 2.4) * 1.2) * k; g.beginPath(); g.arc(x, y, 9.6 * k, 0, 7); g.fillStyle = '#0b0d16d0'; g.fill(); g.lineWidth = 1.6 * k; g.strokeStyle = KEYS[it.id].color; g.stroke();
  place(g, x + .8 * k, y + 6.6 * k, 9.4 * k, () => goldKey(g, it.id));
}

const ALL_IN = .35; // seconds within which the last of the new rooms begins to come into sight, however many there are
/** The map in the game. `s` is the state of main.js; `s.allRooms` shows the rooms he has not been in too. */
export function createMap() {
  const shown = new Map(); let pan = null, view = null, was = 0; // shown: when a room was first seen on the map, so that it comes into sight as the map is opened
  return {
    /** He opened it: the picture is round him. */
    open() { pan = null; was = 0; },
    /** Moves it under a finger. */
    drag(dx, dy) { if (view && pan) { pan.x -= dx / view.k; pan.y -= dy / view.k; } },
    /** The place at a pixel, in tiles. */
    at: (px, py) => (view ? { x: fromLawnX(view.x(px), view.y(py)), y: view.y(py) } : null),
    /** The room whose picture is at a pixel, or undefined. */
    roomAt(px, py) { const q = this.at(px, py); return q && (ROOM_LIST.find((r) => r.file === LOFT_FILE && isIn(r, q)) ?? ROOM_LIST.find((r) => isIn(r, q, .3))); },
    /** Where the picture of a room is, in pixels. */
    boxOf(r) { return view && { x: view.X(r.x), y: view.Y(r.slant ? roofTop(MID) : r.y), w: view.X(r.x + r.w) - view.X(r.x), h: view.Y(r.y + r.h) - view.Y(r.slant ? roofTop(MID) : r.y) }; },
    draw(g, wide, H, s) {
      const W = wide - (s.beside ?? 0); if (s.beside) { g.fillStyle = EARTH; g.fillRect(W, 0, s.beside, H); } // beside: pixels on the right that a panel covers
      const { world, player: p } = s, t = s.t + (s.stood ?? 0); if (t < was) shown.clear(); was = t;
      for (const f of shown.keys()) if (!world.seen.has(f)) shown.delete(f); // a new game
      if (!s.unfolding) { const news = [...world.seen].filter((f) => !shown.has(f)), gap = Math.min(.18, ALL_IN / news.length); news.forEach((f, i) => shown.set(f, t + .1 + i * gap)); }
      if (s.bare) { // the name of the game or the choice of a new one is over it: the house alone
        if (!s.unfolding) s.bare.at ??= t; view = bareHouse(g, W, H, groundOf(W, H), t, t - (s.bare.at ?? t)); return;
      }
      const free = s.free ?? { top: 46, foot: 0 }; // pixels that the choices of the pause take
      pan ??= { x: toX(p.x), y: toY(p.y) }; view = fitView(W, H, fromX(pan.x), fromY(pan.y), free.top, s.beside ? 0 : LEAST, free.foot); if (BOX.w * view.k > W) pan.x = view.cx; if (BOX.h * view.k > H) pan.y = view.cy + (free.top - free.foot) / 2 / view.k;
      const seen = (f) => !!s.allRooms || world.seen.has(f);
      paintMap(g, view, { t, seen, k: (f) => { if (s.allRooms) return 1; const a = Math.max(0, Math.min(1, (t - (shown.get(f) ?? t)) / .45)); return a * a * (3 - 2 * a); }, items: world.items, open: world.open, lift: world.lift.y, met: (id) => !!s.allRooms || !!world.met?.has(id), stork: !!s.allRooms || world.open.has('roof-west'),
        marks: () => drawCleanMarks(g, view.X, view.Y, world.trash, CLEANED.filter((r) => seen(r.file)), t, seen) }); // the player knows of the stork once the way up to the roof is open
      headMark(g, view.X(lawnX(p.x, p.y)), view.Y(p.y) - 19 * view.k, Math.max(20, 18 * view.k) * (1 + .16 * Math.sin(t * 4.5)), t); // large, and its size beats: he is found at a glance
    },
  };
}
