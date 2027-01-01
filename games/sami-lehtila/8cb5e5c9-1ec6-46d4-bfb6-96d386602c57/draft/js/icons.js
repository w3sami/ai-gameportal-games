// The icons of the buttons and of the pause menu, 0,0 to 48,48 with a dark edge like the keys have. No words.
import { drawHead } from './hero.js';
import { barePiece } from './trash.js';
import { line, poly, rect, ring } from './paint.js';

const INK = '#10141f';
const GOLD = '#ffc52e', DEEP = '#d98a12', PALE = '#fff0a0', PAPER = '#f3dfae';
const at = (points, x, y) => points.map((v, i) => v + (i % 2 ? y : x));
/** A polygon with an edge round it. */
const cut = (g, c, ...pts) => { g.lineJoin = 'round'; poly(g, INK, ...pts); g.closePath(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); poly(g, c, ...pts); };
const disc = (g, c, x, y, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const pen = (g, c, w, path) => { g.lineCap = g.lineJoin = 'round'; for (const [q, more] of [[INK, 5], [c, 0]]) { g.strokeStyle = q; g.lineWidth = w + more; g.beginPath(); path(); g.stroke(); } g.lineCap = 'butt'; };

const DRAW = {
  map(g) { // a folded map: the house, the way to it in dashes, and a cross
    cut(g, PAPER, 4, 11, 17, 6, 31, 11, 44, 6, 44, 37, 31, 42, 17, 37, 4, 42); poly(g, '#d9bd84', 17, 6, 31, 11, 31, 42, 17, 37); poly(g, '#fff3cf', 4, 11, 7, 10, 7, 41, 4, 42);
    poly(g, '#5b3140', 20, 18.5, 27, 13, 34, 20.5); rect(g, '#8b6f63', 22, 18.5, 10, 8.5); rect(g, '#ffd98a', 25, 21, 4, 4);
    g.setLineDash([3.6, 3]); line(g, '#a34a2a', 2.6, 9, 20, 11, 30, 20, 33, 30, 32); g.setLineDash([]);
    for (const d of [-1, 1]) line(g, '#d8283a', 3.4, 34, 32 - d * 4, 41, 32 + d * 4);
  },
  pause(g) { // as the letters II of the names of the levels (choice-art.js): their stem and edge to their height
    g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = INK; for (const x of [9.5, 28.5]) g.strokeRect(x, 7, 10, 34); for (const x of [9.5, 28.5]) rect(g, '#ffd24a', x, 7, 10, 34);
  },
  jump(g) { cut(g, '#ffd24a', 24, 4, 42, 23, 31, 23, 31, 33, 17, 33, 17, 23, 6, 23); poly(g, PALE, 24, 8, 33, 18, 15, 18); cut(g, '#ffd24a', 11, 39, 37, 39, 37, 44, 11, 44); },
  play(g) { cut(g, '#58c86a', 12, 6, 41, 24, 12, 42); poly(g, '#b6f5b0', 14, 10, 17, 11.5, 17, 34, 14, 37); poly(g, '#2f8f4a', 12, 42, 41, 24, 34, 24, 12, 37); },
  fresh(g) { // he again, and an arrow round him
    pen(g, '#5fd0ff', 5, () => g.arc(24, 24, 18, -.35, Math.PI * 1.42)); cut(g, '#5fd0ff', 20, 1.5, 33, 6.5, 22, 15.5); drawHead(g, 24.5, 37, 27);
  },
  save(g) { // a disk, in the 80's
    cut(g, '#4a7fe0', 6, 6, 37, 6, 42, 11, 42, 42, 6, 42); rect(g, '#c9d2de', 14, 6, 19, 13); rect(g, '#34456e', 26, 8, 4.5, 9); rect(g, PAPER, 11, 24, 26, 18); for (const y of [29, 34]) rect(g, '#b08a54', 14, y, 20, 2); rect(g, '#9cc0ff', 7.5, 7.5, 2.5, 33);
  },
  load(g) { // the disk comes out of a box
    cut(g, '#4a7fe0', 13, 12, 33, 12, 36, 15, 36, 34, 13, 34); rect(g, '#c9d2de', 18, 12, 12, 8); rect(g, '#34456e', 25, 13, 3, 5.5);
    cut(g, '#b9793c', 5, 26, 43, 26, 40, 43, 8, 43); poly(g, '#e0a45c', 5, 26, 43, 26, 42.5, 30, 5.5, 30); cut(g, PALE, 24, 1, 32, 8.5, 16, 8.5); 
    rect(g, '#8a5526', 19, 33, 10, 3);
  },
  sound(g) { horn(g); for (const [r, a] of [[8, .75], [15, .8]]) pen(g, PALE, 3, () => g.arc(28, 21, r, -a, a)); },
  mute(g) { horn(g); for (const d of [-1, 1]) pen(g, '#ff5a5f', 4, () => { g.moveTo(33, 21 - d * 6); g.lineTo(44, 21 + d * 6); }); },
  pad(g) {
    g.lineJoin = 'round'; for (const [c, w] of [[INK, 5], ['#b45cff', 0]]) { g.fillStyle = g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(13, 12); g.lineTo(35, 12); g.bezierCurveTo(44, 13, 47, 30, 44, 37); g.bezierCurveTo(41, 42, 36, 37, 32, 31); g.lineTo(16, 31); g.bezierCurveTo(12, 37, 7, 42, 4, 37); g.bezierCurveTo(1, 30, 4, 13, 13, 12); if (w) g.stroke(); g.fill(); }
    g.strokeStyle = '#dcb0ff'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(12, 14.5); g.lineTo(36, 14.5); g.stroke();
    rect(g, INK, 11.8, 16.5, 4.4, 12); rect(g, INK, 8, 20.3, 12, 4.4); for (const [c, x, y] of [['#ffc52e', 34, 18], ['#58c86a', 34, 26.5], ['#ff5a5f', 30, 22.3], ['#5fd0ff', 38, 22.3]]) disc(g, c, x, y, 2.4);
  },
  saved(g) { cut(g, '#58c86a', 24, 4, 42, 23, 31, 23, 31, 43, 17, 43, 17, 23, 6, 23); poly(g, '#b6f5b0', 24, 8, 33, 18, 15, 18); }, // up, how many times
  loaded(g) { cut(g, '#5fd0ff', 24, 44, 42, 25, 31, 25, 31, 5, 17, 5, 17, 25, 6, 25); poly(g, '#c4efff', 19, 7, 23, 7, 23, 26, 19, 26); }, // down
  back(g) { cut(g, '#5fd0ff', 4, 24, 22, 7, 22, 17, 43, 17, 43, 31, 22, 31, 22, 41); poly(g, '#c4efff', 8, 23, 19.5, 12, 19.5, 19.5, 40, 19.5, 40, 22, 9, 23); },
};
/** The horn of an old gramophone: it is the house's. */
function horn(g) {
  cut(g, '#8a5526', 5, 34, 25, 34, 28, 42, 2, 42); pen(g, DEEP, 3.5, () => { g.moveTo(9, 33); g.quadraticCurveTo(4, 23, 12, 21); });
  cut(g, GOLD, 11, 18.5, 22, 8, 27, 7, 27, 35, 22, 33, 11, 24); poly(g, PALE, 12, 19.5, 22, 10, 23, 14, 12, 21); g.fillStyle = INK; g.beginPath(); g.ellipse(27, 21, 5.5, 15.5, 0, 0, 7); g.fill(); g.fillStyle = DEEP; g.beginPath(); g.ellipse(27, 21, 3.3, 12.8, 0, 0, 7); g.fill();
}
/** A stopwatch, its middle at 0,0 and its face 1 wide from the middle. `time` turns the hand, once in a second. */
export function stopwatch(g, time, lit = true) {
  rect(g, INK, -.3, -1.65, .6, .6); rect(g, DEEP, -.2, -1.55, .4, .5); g.save(); g.rotate(.7); rect(g, INK, -.2, -1.45, .4, .5); g.restore();
  disc(g, INK, 0, 0, 1.25); disc(g, lit ? GOLD : '#8d99a8', 0, 0, 1.08); disc(g, '#fffdf2', 0, 0, .82);
  for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2); rect(g, INK, -.05, -.78, .1, .2); g.restore(); }
  g.save(); g.rotate(time * Math.PI * 2); poly(g, '#d8283a', -.1, .15, 0, -.7, .1, .15); g.restore(); disc(g, INK, 0, 0, .13);
}
DRAW.globe = (g) => { // the languages
  disc(g, INK, 24, 24, 21); disc(g, '#3f8fe0', 24, 24, 18.5); g.save(); g.beginPath(); g.arc(24, 24, 18.5, 0, 7); g.clip();
  poly(g, '#58c86a', 9, 12, 20, 7, 27, 11, 23, 18, 25, 23, 18, 27, 15, 21, 6, 22); poly(g, '#58c86a', 29, 21, 38, 17, 45, 24, 38, 36, 31, 33); poly(g, '#58c86a', 14, 32, 23, 31, 25, 37, 19, 45, 13, 40); g.restore();
  g.strokeStyle = '#d5ecff'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(24, 24, 8.5, 18, 0, 0, 7); g.moveTo(6, 24); g.lineTo(42, 24); g.stroke(); disc(g, '#ffffff', 16, 13, 2.4);
};
DRAW.rec = (g) => { disc(g, INK, 24, 24, 21); disc(g, '#f4f6fb', 24, 24, 18); disc(g, INK, 24, 24, 14.5); disc(g, '#e5283c', 24, 24, 12); disc(g, '#ff7a80', 20, 19.5, 3); };
DRAW.skull = (g) => { // how many times he died
  for (const [c, o] of [[INK, 2.5], ['#f4f1e8', 0]]) { disc(g, c, 24, 20, 16 + o); rect(g, c, 14 - o, 28, 20 + o * 2, 14 + o); }
  for (const x of [17.4, 30.6]) disc(g, INK, x, 21, 4.8); poly(g, INK, 24, 25.5, 27, 31, 21, 31); for (const x of [19.4, 24, 28.6]) line(g, INK, 1.8, x, 35, x, 42);
};
DRAW.fall = (g) => { // a long fall kills: down, and a skull where it ends
  cut(g, '#ff4a4a', 18.5, 3, 29.5, 3, 29.5, 10, 36, 10, 24, 20.5, 12, 10, 18.5, 10);
  for (const [c, o] of [[INK, 2.5], ['#f4f1e8', 0]]) { disc(g, c, 24, 31.5, 9.5 + o); rect(g, c, 18.2 - o, 36, 11.6 + o * 2, 8.5 + o); }
  for (const x of [20, 28]) disc(g, INK, x, 32, 2.9); poly(g, INK, 24, 34.6, 25.7, 37.8, 22.3, 37.8); for (const x of [21.4, 24, 26.6]) line(g, INK, 1.2, x, 40.5, x, 44.5);
};
DRAW.stop = (g) => { disc(g, INK, 24, 24, 21); disc(g, '#f4f6fb', 24, 24, 18); disc(g, INK, 24, 24, 14.5); rect(g, '#e5283c', 16.5, 16.5, 15, 15); };
DRAW.house = (g) => { // the mansion: how many rooms are clean
  cut(g, '#e9d6b4', 7, 20, 41, 20, 41, 43, 7, 43); cut(g, '#c2453f', 2, 21, 24, 5, 46, 21); poly(g, '#e8706a', 9, 18.5, 24, 7.5, 24, 10.5, 14, 18.5);
  for (const x of [12, 30]) { rect(g, INK, x, 25, 7, 8); rect(g, '#ffd24a', x + 1.2, 26.2, 4.6, 5.6); } rect(g, INK, 20.5, 31, 7, 12); rect(g, '#8a5526', 21.7, 32.2, 4.6, 10.8);
};
DRAW.trash = (g) => { // a banana skin: how much is picked up
  g.save(); g.shadowColor = INK; for (const [x, y] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) { g.save(); g.shadowOffsetX = x * 1.6; g.shadowOffsetY = y * 1.6; g.translate(24, 36); g.scale(48, 48); barePiece(g, 'banana'); g.restore(); } g.restore();
};
DRAW.clock = (g) => { g.translate(24, 28); g.scale(14.5, 14.5); stopwatch(g, .12); };

DRAW.award = (g) => { // a medal on its ribbon: the achievements
  cut(g, '#e5483c', 12, 3, 22, 3, 28, 20, 18, 22); cut(g, '#4f9dff', 36, 3, 26, 3, 20, 20, 30, 22); disc(g, INK, 24, 31, 15); disc(g, GOLD, 24, 31, 12.5); disc(g, DEEP, 24, 31, 9); disc(g, PALE, 24, 31, 6);
};

/** A canvas with an icon in it, `size` pixels on the page. */
export function iconOf(name, size) {
  const c = document.createElement('canvas'), r = Math.max(2, devicePixelRatio || 1), g = c.getContext('2d'); c.width = c.height = Math.round(size * r); c.className = 'icon'; c.style.cssText = `width:${size}px;height:${size}px`; c.setAttribute('aria-hidden', 'true');
  g.scale(size * r / 48, size * r / 48); g.translate(1.9, 1.9); g.scale(.92, .92); /* room for the edge */ DRAW[name](g); return c;
}
export const ICONS = Object.keys(DRAW);
