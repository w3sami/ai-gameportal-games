// The keys, and what tells which lock each one opens. All are golden, and the ribbon of a key and the iron
// of its door are of the same colour. The lock (doors.js) has a figure round its keyhole. The iron of a
// door without a key is grey.
import { poly, rect, ring, shade } from './paint.js';

export const KEYS = {
  cellarKey: { color: '#2f8bff', figure: 'circle' },
  atticKey: { color: '#ee3b4a', figure: 'diamond' },
  libraryKey: { color: '#2fc46c', figure: 'triangle' },
  junkKey: { color: '#b45cff', figure: 'square' },
  eastKey: { color: '#ff7ac8', figure: 'pentagon' },
  orangeKey: { color: '#ff9a2e', figure: 'star' },
  whiteKey: { color: '#f4f6fa', figure: 'cross' },
};
const FIGURES = { pentagon: [5, 1.15, -Math.PI / 2], circle: [10, .95, .2], diamond: [4, 1.12, 0], square: [4, 1.2, Math.PI / 4], triangle: [3, 1.25, -Math.PI / 2] }; // corners, radius, turn
const A = .42, B = 1.15, SHAPES = { star: ring(10, 1.3, -Math.PI / 2).map((v, i) => (Math.floor(i / 2) % 2 ? v * .5 : v)), cross: [-A, -B, A, -B, A, -A, B, -A, B, A, A, A, A, B, -A, B, -A, A, -B, A, -B, -A, -A, -A] };
/** The figure of a key about x, y, `r` its size. */
export function figure(g, name, c, x, y, r) { const [n, k, turn] = FIGURES[name] ?? []; poly(g, c, ...(n ? ring(n, r * k, turn) : SHAPES[name].map((v) => v * r)).map((v, i) => v + (i % 2 ? y : x))); }

/** The size of every key in the house: smaller than Viljo, who is 1.5 tall. */
export const KEY_SIZE = .75;
/** A big old golden key standing on its bit at 0,0, 1.55 tall before KEY_SIZE, on a ribbon in the colour of its door. */
export function goldKey(g, id) {
  const bows = [[-.17, -1.12], [.17, -1.12], [0, -1.36]], { color } = KEYS[id], disc = (c, x, y, r) => poly(g, c, ...ring(10, r).map((v, i) => v + (i % 2 ? y : x)));
  for (const [c, o] of [['#4a2a08', .055], ['#ffc52e', 0]]) {
    for (const [x, y] of bows) disc(c, x, y, .19 + o);
    rect(g, c, -.075 - o, -1, .15 + o * 2, 1 + o); rect(g, c, -.15 - o, -.92 - o, .3 + o * 2, .1 + o * 2);
    rect(g, c, .05, -.38 - o, .3 + o, .14 + o * 2); rect(g, c, .05, -.15 - o, .36 + o, .15 + o * 2); rect(g, c, .27 - o, -.3 - o, .08 + o * 2, .1 + o);
  }
  rect(g, '#fff0a0', -.075, -.8, .05, .78); rect(g, '#d98a12', .03, -.8, .045, .8); rect(g, '#fff0a0', -.15, -.92, .3, .035);
  for (const [x, y] of bows) { disc('#fff0a0', x - .02, y - .03, .13); disc('#4a2a08', x, y, .085); }
  poly(g, color, -.24, -1.14, -.1, -1.06, -.34, -.62, -.42, -.74, -.52, -.7); poly(g, shade(color, -.35), -.24, -1.14, -.14, -1.08, -.3, -.5, -.38, -.58, -.44, -.52);
}
/** The same in its size, lying in wait to be found: askew, with a hop now and then. */
export const waitingKey = (id) => (g, t) => { g.translate(-.1, -.24 - Math.max(0, Math.sin(t * 2.2)) ** 4 * .12); g.rotate(.42 + Math.sin(t * 2.2) * .05); g.scale(KEY_SIZE, KEY_SIZE); goldKey(g, id); };
/** The same on its side with its middle just over 0,0, low enough for what holds it to shut over it. */
export function lyingKey(g, id) { g.translate(-.56, -.1); g.rotate(Math.PI / 2); g.scale(KEY_SIZE, KEY_SIZE); goldKey(g, id); }
