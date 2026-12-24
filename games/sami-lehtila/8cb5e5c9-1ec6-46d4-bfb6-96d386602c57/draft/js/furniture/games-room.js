// games-room: the furniture drawn for it
import { dartShape } from '../enemies/games-room.js';
import { line, place, poly, rect, ring, shade } from '../props.js';
import { BOARD, BUMPERS, CABINET, FLIPPERS, LANE, PIN, PULL, SUITS, TABLE, TAU, disc, roundOf, sinceMet } from '../rooms/games-room-plan.js';

const OAK = '#8a5a34', DARK = '#3a2418', BRASS = '#d9b45a', CLOTH = '#2f8f5a';
/** A flat box with a light top edge and a dark right side. */
function slab(g, c, x, y, w, h, e = .06) {
  rect(g, c, x, y, w, h); rect(g, shade(c, .3), x, y, w, e); poly(g, shade(c, -.28), x + w, y, x + w, y + h, x + w - e * 1.4, y + h, x + w - e * 1.4, y + e);
}

/** The billiard table from its long side; its cloth is what one stands on. */
export function billiardTable(g, { w, h }) {
  rect(g, '#00000030', .3, -.06, w - .6, .06);
  for (const x of [.55, w - .55]) {
    poly(g, shade(OAK, -.35), x - .3, -h + .75, x + .3, -h + .75, x + .2, -.75, x + .3, -.55, x + .16, -.16, x + .28, 0, x - .28, 0, x - .16, -.16, x - .3, -.55, x - .2, -.75);
    poly(g, OAK, x - .3, -h + .75, x + .05, -h + .75, x, -.75, x + .05, -.55, x - .02, -.16, x, 0, x - .28, 0, x - .16, -.16, x - .3, -.55, x - .2, -.75); rect(g, BRASS, x - .24, -.8, .48, .07);
  }
  poly(g, shade(OAK, -.3), .2, -h + .6, w - .2, -h + .6, w - .5, -h + .84, .5, -h + .84);
  slab(g, OAK, 0, -h + .16, w, .5);
  for (let i = 0; i < 7; i++) if (i !== 3) SUITS.diamond(g, '#f0e2bd', .65 + i * (w - 1.3) / 6, -h + .42, .1);
  // the cloth, a cushion at either end, and leather pockets with nets
  rect(g, CLOTH, 0, -h, w, .18); rect(g, shade(CLOTH, .25), 0, -h, w, .05);
  for (const x of [0, w - .25]) { slab(g, shade(OAK, -.1), x, -h - .24, .25, .34, .05); rect(g, CLOTH, x ? x - .07 : .25, -h - .18, .07, .18); }
  for (const x of [.12, w / 2, w - .12]) { poly(g, '#2a1a16', x - .24, -h + .14, x + .24, -h + .14, x + .17, -h + .34, x - .17, -h + .34); for (const d of [-.14, 0, .14]) line(g, '#d8c9a4', .025, x + d, -h + .32, x + d * .5, -h + .78); line(g, '#d8c9a4', .025, x - .13, -h + .48, x + .13, -h + .48); line(g, '#d8c9a4', .025, x - .1, -h + .64, x + .1, -h + .64); }
}
/** Three green shades on a brass beam that one can stand on. */
export function tableLamp(g, { w, up }) {
  const top = up - 11.5;
  for (const x of [.5, w - .5]) { for (let y = top; y < -.1; y += .26) rect(g, y % .52 < -.26 ? '#8f6a26' : BRASS, x - .035, y, .07, .2); disc(g, BRASS, x, -.06, .1, 8); }
  for (let i = 0; i < 3; i++) {
    const x = w * (i + .5) / 3, light = g.createLinearGradient(0, .85, 0, 2.7); light.addColorStop(0, '#fff0b038'); light.addColorStop(1, '#fff0b000');
    poly(g, light, x - .5, .85, x + .5, .85, x + .85, 2.7, x - .85, 2.7);
    rect(g, '#8f6a26', x - .05, .1, .1, .25);
    poly(g, shade('#2f8f5a', -.35), x - .16, .32, x + .16, .32, x + .54, .82, x - .54, .82); poly(g, '#3aa56a', x - .16, .32, x + .04, .32, x + .12, .82, x - .54, .82); poly(g, '#7fd0a0', x - .16, .32, x - .08, .32, x - .32, .82, x - .54, .82);
    poly(g, '#fff3c0', x - .4, .82, x + .4, .82, x + .28, .93, x - .28, .93);
  }
  rect(g, '#8f6a26', 0, 0, w, .18); rect(g, '#f0d488', -.05, 0, w + .1, .08); for (const x of [0, w]) disc(g, BRASS, x, .1, .13, 8);
}
/** A wall rack: a shelf with the triangle on it, the cues hanging below. */
export function cueRack(g, { w }) {
  slab(g, shade(OAK, -.35), .12, .25, w - .24, .5); slab(g, shade(OAK, -.35), .12, 2.9, w - .24, .35);
  for (let i = 0; i < 4; i++) if (i !== 2) { // one is missing
    const x = .5 + i * (w - 1) / 3; poly(g, '#e8c88e', x - .035, .4, x + .035, .4, x + .07, 2.3, x - .07, 2.3); poly(g, '#b98a4a', x + .01, .4, x + .035, .4, x + .07, 2.3, x + .02, 2.3);
    poly(g, ['#8e3a46', '#2f5a7a', '', '#3a2418'][i], x - .07, 2.3, x + .07, 2.3, x + .1, 3.7, x - .1, 3.7); rect(g, BRASS, x - .08, 2.28, .16, .06); rect(g, '#5f86b5', x - .035, .34, .07, .08);
  }
  // the triangle leans on nothing and holds what is left of the balls
  const m = w - .72; line(g, '#6a3f22', .1, m - .5, -.05, m, -.88, m + .5, -.05, m - .5, -.05); [['#c98a2e', -.22], ['#6f4a8f', .02], ['#b5493c', .26]].forEach(([c, x]) => { disc(g, c, m + x - .02, -.2, .12, 8); disc(g, shade(c, .4), m + x - .06, -.24, .045, 6); });
  rect(g, shade(OAK, -.3), 0, 0, w, .22); rect(g, shade(OAK, .45), -.05, 0, w + .1, .09);
}

/** The chimney breast of brick, the burning hearth and the oak shelf over it. */
export function chimney(g, { w, h }, t) {
  const m = w / 2, l = m - 1.85, r = m + 1.85, brick = '#7a4c44';
  rect(g, shade(brick, -.25), l, -11.5, r - l, 11.5);
  for (let y = 0, k = 0; y < 11.4; y += .36, k++) for (let x = l - (k % 2) * .42, i = 0; x < r; x += .84, i++) { const a = Math.max(l, x + .03), b = Math.min(r, x + .81); if (b > a) rect(g, (i * 7 + k * 5) % 6 ? brick : shade(brick, (i + k) % 2 ? .12 : -.1), a, -y - .33, b - a, .3); }
  rect(g, shade(brick, .2), l, -11.5, .1, 11.5); rect(g, shade(brick, -.4), r - .12, -11.5, .12, 11.5);
  // the opening under a flat arch, and the fire that never goes out
  poly(g, '#d2c2a4', m - 1.35, 0, m - 1.35, -1.7, m - .9, -2.12, m + .9, -2.12, m + 1.35, -1.7, m + 1.35, 0); poly(g, '#160f0e', m - 1.08, 0, m - 1.08, -1.6, m - .78, -1.88, m + .78, -1.88, m + 1.08, -1.6, m + 1.08, 0);
  poly(g, '#efe2c6', m - .2, -2.24, m + .2, -2.24, m + .13, -1.86, m - .13, -1.86);
  const s = (n) => Math.sin(t * 11 + n * 2.1) * .06, u = (n) => Math.sin(t * 8 + n * 1.7) * .1;
  poly(g, '#c9401c', m - .75, -.25, m - .8 + s(0), -.6, m - .5 + s(1), -1.05 + u(1), m - .3, -.75, m - .02 + s(2), -1.5 + u(2), m + .3, -.85, m + .52 + s(3), -1.2 + u(3), m + .8 + s(4), -.55, m + .72, -.25);
  poly(g, '#f08a2e', m - .55, -.25, m - .5 + s(2), -.7 + u(3), m - .25, -.5, m + s(3), -1.1 + u(4), m + .28, -.55, m + .5 + s(1), -.8 + u(1), m + .55, -.25); poly(g, '#ffd069', m - .3, -.25, m - .2 + s(4), -.52, m + .04, -.72 + u(2), m + .3, -.25);
  for (const [x, y, a] of [[-.1, -.13, .05], [.08, -.32, -.13]]) place(g, m + x, y, 1, () => { rect(g, '#4d2c1c', -.7, -.12, 1.4, .25); rect(g, '#7a4a2c', -.7, -.12, 1.4, .08); disc(g, '#c4966a', .7, 0, .13, 7); }, a);
  for (const x of [-1, 1]) { rect(g, '#2a2622', m + x * .86 - .04, -.6, .08, .6); disc(g, BRASS, m + x * .86, -.64, .09, 8); }
  // the shelf on two corbels, and what stands on it: a king who has lost, and dice
  for (const x of [m - 1.75, m + 1.45]) poly(g, shade(OAK, -.2), x, -h + .3, x + .3, -h + .3, x + .3, -h + .55, x + .15, -h + .85, x, -h + .55);
  slab(g, OAK, 0, -h, w, .32, .1);
  place(g, .42, -h, 1, () => { poly(g, '#e9dfc6', -.2, 0, .2, 0, .17, -.1, .09, -.16, .06, -.5, .14, -.56, .1, -.74, -.1, -.74, -.14, -.56, -.06, -.5, -.09, -.16, -.17, -.1); poly(g, '#b9ab8c', .04, 0, .2, 0, .17, -.1, .09, -.16, .06, -.5, .14, -.56, .1, -.74, .03, -.74); rect(g, '#e9dfc6', -.025, -.94, .05, .2); rect(g, '#e9dfc6', -.08, -.88, .16, .05); });
  for (const [x, y, a, dots] of [[w - .62, -.17, 0, [[0, 0]]], [w - .27, -.17, .1, [[-.08, -.08], [.08, .08]]], [w - .45, -.52, -.12, [[-.08, -.08], [0, 0], [.08, .08]]]]) place(g, x, -h + y, 1, () => { slab(g, '#c4503f', -.16, -.16, .32, .32, .04); for (const [p, q] of dots) rect(g, '#fff6e0', p - .03, q - .03, .06, .06); }, a);
}
/** The dartboard in its cabinet with both doors open; the top of it is a shelf. */
export function dartCabinet(g, f, t, done, mind) {
  const { w, h } = f, m = w / 2, by = -(BOARD.up - CABINET.up);
  for (const d of [-1, 1]) { const x = d < 0 ? 0 : w, o = d * .78; poly(g, shade(OAK, d < 0 ? -.1 : -.35), x, -h + .15, x + o, -h + .32, x + o, .12, x, 0); poly(g, '#26352f', x + d * .1, -h + .38, x + o - d * .08, -h + .48, x + o - d * .08, -.06, x + d * .1, -.16); for (let i = 0; i < 4; i++) for (let k = 0; k < 4 - i; k++) line(g, '#cfd8cf', .025, x + d * (.2 + k * .11), -h + .75 + i * .42, x + d * (.22 + k * .11), -h + .98 + i * .42); }
  slab(g, shade(OAK, -.3), 0, -h, w, h); rect(g, '#2d2220', .14, -h + .22, w - .28, h - .34);
  const n = 20, wedge = (c, r0, r1, i) => { const a = (i - .5) / n * TAU - TAU / 4, b = a + TAU / n; poly(g, c, m + Math.cos(a) * r0, by + Math.sin(a) * r0, m + Math.cos(a) * r1, by + Math.sin(a) * r1, m + Math.cos(b) * r1, by + Math.sin(b) * r1, m + Math.cos(b) * r0, by + Math.sin(b) * r0); };
  const { r } = BOARD; disc(g, '#14100f', m, by, r + .1, 20, 0);
  for (let i = 0; i < n; i++) { const dark = i % 2; wedge(dark ? '#e8dcbc' : '#26201e', .1, r, i); for (const [a, b] of [[r * .56, r * .65], [r * .9, r]]) wedge(dark ? '#2f8f5a' : '#c8343c', a, b, i); }
  disc(g, '#2f8f5a', m, by, .15, 10); disc(g, '#c8343c', m, by, .08, 8);
  // the darts that wait for their turn
  const away = mind?.n ?? 0; BOARD.darts.forEach(([dx, dy], i) => { if (i !== away) place(g, m + dx, by - dy - .12, 1, () => dartShape(g, i, 1)); });
  rect(g, shade(OAK, -.2), -.12, -h, w + .24, .2); rect(g, shade(OAK, .45), -.16, -h, w + .32, .09);
}

const CASE = '#8f2f4a', FIELD = '#2b2f66';
/** The pinball machine: legs, apron, playing field under an arch, and its plunger. It
 *  rattles whenever the ball meets something. */
export function pinball(g, { w, h, wait }, t) {
  const X = (x) => x - PIN.x, met = BUMPERS.map((_, i) => sinceMet(t, wait, 'b', i)), struck = Math.min(...met, ...FLIPPERS.map((_, i) => sinceMet(t, wait, 'f', i))), s = roundOf(t, wait);
  for (const x of [.3, w - .5]) { poly(g, '#59646e', x - .06, -PIN.low - .1, x + .26, -PIN.low - .1, x + .18, -.08, x + .02, -.08); poly(g, '#aab4bd', x - .06, -PIN.low - .1, x + .06, -PIN.low - .1, x + .08, -.08, x + .02, -.08); rect(g, '#2c343b', x - .06, -.1, .32, .1); }
  g.translate(Math.sin(t * 95) * .035 * Math.max(0, 1 - struck / .25), 0);
  slab(g, CASE, 0, -h, w, h - PIN.low, .1); rect(g, shade(CASE, .25), 0, -h, .1, h - PIN.low);
  // the field, dark blue with a pack of cards painted on it
  const l = .32, r = X(LANE) + .33, top = -h + .3, bot = -PIN.low - .75;
  poly(g, shade(FIELD, -.35), l, bot, l, top + .7, l + .7, top, r - .7, top, r, top + .7, r, bot); poly(g, FIELD, l + .07, bot, l + .07, top + .74, l + .74, top + .08, r - .74, top + .08, r - .07, top + .74, r - .07, bot);
  poly(g, shade(FIELD, .12), l + .07, -5.4, 2.6, top + .08, 3.4, top + .08, l + .07, -4.2);
  SUITS.heart(g, '#7a3a66', X(15.35), -5.9, .42); SUITS.spade(g, '#474c92', X(14.4), -3.75, .34); SUITS.diamond(g, '#7a3a66', X(16.4), -3.9, .34); SUITS.club(g, '#474c92', X(16.5), -8.35, .36);
  for (const [x, y] of [[13.8, 6.4], [16.95, 6.3], [13.8, 4.1], [15.4, 8.1]]) for (let i = 0; i < 3; i++) disc(g, (Math.floor(t * 3) + i) % 3 ? '#6a6440' : '#ffd24a', X(x), -y + i * .24, .07, 6);
  // the wall of the lane, the slings beside the lower flippers
  rect(g, '#aab4bd', X(LANE) - .39, -7.9, .08, 7.9 + bot); rect(g, '#e4eef5', X(LANE) - .39, -7.9, .03, 7.9 + bot);
  for (const { x, w: fw, up, side } of FLIPPERS) { const px = X(side > 0 ? x : x + fw), wall = side > 0 ? l + .07 : X(LANE) - .39; poly(g, '#c4503f', wall, -up - .75, wall, -up + .16, px, -up + .16, px, -up); poly(g, '#f0a08a', wall, -up - .75, wall, -up - .62, px, -up + .06, px, -up); }
  BUMPERS.forEach(([x, y], i) => { const hit = Math.max(0, 1 - met[i] / .35), k = 1 + hit * .18; place(g, X(x), -y, k, () => { disc(g, '#8f1f34', 0, .05, .4, 12); disc(g, '#f4ead2', 0, 0, .37, 12); disc(g, hit > .1 ? '#ffd24a' : '#e0565a', 0, -.02, .26, 10); SUITS[['heart', 'spade', 'diamond'][i]](g, '#fff6e0', 0, -.02, .13); }); });
  // the plunger: pulled down before the shot
  const pull = s < 0 ? Math.max(0, 1 + s / PULL) : 0, py = -1.86 + pull * .28; for (let i = 0; i < 4; i++) line(g, '#cdd6dd', .045, X(LANE) - .14, py + .06 + i * .1, X(LANE) + .14, py + .11 + i * .1);
  // the apron hides where the ball rolls back
  poly(g, shade(CASE, -.2), 0, -PIN.low, 0, bot, X(14.6), bot + .02, X(15.1), bot + .42, X(15.75), bot + .42, X(16.2), bot + .02, r - .72, bot, r - .72, bot + .4, w, bot + .4, w, -PIN.low);
  rect(g, shade(CASE, -.35), 0, -PIN.low - .1, w, .1); slab(g, '#aab4bd', X(LANE) - .14, -PIN.low + .02 + pull * .2, .28, .16, .04); rect(g, '#7d8892', X(LANE) - .04, -PIN.low - .1, .08, .14 + pull * .2);
  // the crest and the board one stands on
  rect(g, '#7d5529', -.1, -h, w + .2, .24); rect(g, '#f0d488', -.14, -h, w + .28, .1);
}
/** One flipper: it goes up under his feet and when the ball meets it. */
export function flipper(g, { w, side, i, wait }, t, done, mind) {
  const s = Math.min(t - (mind?.[`f${i}`] ?? -9), sinceMet(t, wait, 'f', i)), up = s < .06 ? s / .06 : Math.max(0, 1 - (s - .06) / .3);
  place(g, side > 0 ? .08 : w - .08, .15, 1, () => {
    poly(g, '#a8283c', -.12, .17, -.17, 0, w - .22, -.02, w - .1, .06, w - .2, .14); poly(g, '#fff6e0', -.17, 0, -.1, -.15, w - .22, -.12, w - .1, 0, w - .22, .08, -.1, .1); poly(g, '#e0404a', .22, -.14, w - .42, -.125, w - .42, .08, .22, .095); poly(g, '#ff8a86', .22, -.14, w - .42, -.125, w - .42, -.07, .22, -.08);
    disc(g, '#8f6a26', 0, -.01, .12, 8); disc(g, '#ffe9a8', -.02, -.03, .06, 6);
  }, side * (.05 - up * .62), side);
}
/** Five aces in one hand, in oils. */
export function aces(g) {
  ['heart', 'spade', 'diamond', 'club', 'heart'].forEach((s, i) => place(g, 0, -.35, 1, () => { rect(g, '#b9ab8c', -.24, -1.42, .52, .82); rect(g, '#fff6e0', -.26, -1.42, .5, .8); SUITS[s](g, i % 2 ? '#2a2230' : '#c8343c', -.02, -1.06, .17); SUITS[s](g, i % 2 ? '#2a2230' : '#c8343c', -.17, -1.33, .055); }, (i - 2) * .29));
  poly(g, '#e9a681', -.3, -.2, -.34, -.66, -.16, -.84, .2, -.82, .34, -.6, .28, -.2); poly(g, '#ffcda6', -.3, -.2, -.34, -.66, -.16, -.84, 0, -.83, -.04, -.2); for (const x of [-.14, .04, .2]) line(g, '#c07f5c', .03, x, -.76, x + .01, -.5); poly(g, '#2f6f72', -.36, -.2, -.36, -.4, .36, -.4, .36, -.2);
}
