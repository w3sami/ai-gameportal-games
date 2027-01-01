// upstairs-corridor: windows, the linen cupboard, the banisters and the empty broom cupboard
import { greyed, line, place, poly, rect, ring, rnd, shade } from '../props.js';
import { ropeAt } from '../rope.js';
import { TAU, draught } from '../rooms/upstairs-corridor-plan.js';

const CREAM = '#e6dcc4', WOOD = '#9a5a34', BRASS = '#e0b04a', CLOTH = '#c8485a';

/** A tall window over a deep sill, its curtains under a pelmet as wide as the sill. */
export function tallWindow(g, { w, h, air, left }, t) {
  const l = .5, r = w - .5, top = -h + .5, low = -.1, pull = (x) => draught(t, left + x, air);
  // night: moon, stars, a snowy roof with a chimney
  rect(g, '#22305e', l, top, r - l, low - top); poly(g, '#34488a', l, top, r, top, l, low - 1); poly(g, '#fff4c8', ...ring(9, .32).map((v, i) => v + (i % 2 ? top + .95 : r - .6)));
  for (const [x, y] of [[.3, .5], [.75, 1.3], [1.5, 1.9], [.45, 2.2]]) rect(g, '#ffffff', l + x, top + y, .05, .05);
  rect(g, '#46305a', l + .35, low - 1.35, .3, .7); rect(g, '#f4f8ff', l + .3, low - 1.42, .4, .12); poly(g, '#3a2850', l, low, l, low - .5, l + 1.1, low - 1.05, r, low - .3, r, low); poly(g, '#f4f8ff', l, low - .5, l + 1.1, low - 1.05, r, low - .3, r, low - .14, l + 1.1, low - .85, l, low - .32);
  for (let i = 0; i < 9; i++) { const k = (t * .12 + rnd(i)) % 1; rect(g, '#ffffff', l + ((rnd(i + 5) * 2 + Math.sin(t + i) * .1 + 2) % 1) * (r - l - .1), top + k * (low - top - .1), .05, .05); }
  // frame and bars
  for (const x of [l - .12, w / 2 - .05, r - .02]) { rect(g, CREAM, x, top, .13, low - top); rect(g, shade(CREAM, -.25), x + .09, top, .04, low - top); }
  for (const y of [top + 1.2, top + 2.5]) rect(g, CREAM, l, y, r - l, .1);
  // curtains tied back; the hems go where the air goes
  for (const [x, d] of [[.08, 1], [w - .08, -1]]) {
    const hem = pull(x) * .5, tie = low - 1.5;
    poly(g, shade(CLOTH, -.25), x, top - .2, x + d * 1.0, top - .2, x + d * .72, top + 1.2, x + d * .34, tie, x + d * .5 + hem, low, x - d * .04 + hem * .8, low, x, tie);
    for (const v of [0, .34, .66]) poly(g, v === .34 ? shade(CLOTH, .22) : CLOTH, x + d * v, top - .2, x + d * (v + .2), top - .2, x + d * (v * .7 + .16), top + 1.2, x + d * (v * .3 + .1), tie, x + d * (v * .5 + .12) + hem, low, x + d * v * .5 + hem, low, x + d * v * .3, tie, x + d * v * .7, top + 1.2);
    poly(g, BRASS, x - d * .04, tie - .08, x + d * .38, tie - .12, x + d * .38, tie + .06, x - d * .04, tie + .1);
  }
  // pelmet
  poly(g, shade(WOOD, -.2), .02, -h + .12, w - .02, -h + .12, w - .02, -h + .62, w - .5, -h + .5, w / 2 + .4, -h + .74, w / 2 - .4, -h + .74, .5, -h + .5, .02, -h + .62); poly(g, WOOD, .02, -h + .12, w * .6, -h + .12, w / 2, -h + .7, w / 2 - .4, -h + .7, .5, -h + .46, .02, -h + .56);
  poly(g, BRASS, ...ring(6, .12).map((v, i) => v + (i % 2 ? -h + .42 : w / 2))); rect(g, shade(WOOD, .1), -.06, -h, w + .12, .17); rect(g, shade(WOOD, .55), -.06, -h, w + .12, .06);
  // the sill on two brackets
  for (const x of [.4, w - .4]) { poly(g, shade(CREAM, -.35), x - .13, .2, x + .13, .2, x + .1, .5, x - .05, .72, x - .13, .72); poly(g, shade(CREAM, -.1), x - .13, .2, x, .2, x - .05, .72, x - .13, .72); }
  rect(g, shade(CREAM, -.25), 0, .08, w, .14); rect(g, CREAM, -.08, 0, w + .16, .13); rect(g, shade(CREAM, .5), -.08, 0, w + .16, .05);
}
/** A pile of folded linen of `n` pieces, 0,0 the middle of its foot. */
function pile(g, n, w, seed) { for (let i = 0; i < n; i++) { const c = ['#f2ece0', '#a9c9d6', '#e8b4b4', '#d8d0a0', '#b9d2b0'][Math.floor(rnd(seed + i * 1.7) * 5)], y = -i * .17, k = w / 2 - rnd(seed + i) * .06; rect(g, shade(c, -.25), -k, y - .17, k * 2, .17); rect(g, c, -k, y - .17, k * 2, .11); poly(g, shade(c, .3), -k, y - .17, -k + .16, y - .17, -k + .1, y - .06, -k, y - .06); } }
/** The linen cupboard, one door open and a sheet hanging out of it. */
export function linenCupboard(g, { w, h, air, left }, t) {
  const m = w / 2, pull = draught(t, left + m, air), c = '#6f93a0';
  for (const x of [.08, w - .3]) poly(g, shade(c, -.4), x, -.22, x + .22, -.22, x + .17, 0, x + .05, 0);
  rect(g, shade(c, -.2), 0, -h + .2, w, h - .4); rect(g, c, 0, -h + .2, .1, h - .4);
  // inside on the right: three shelves
  rect(g, '#33251f', m, -h + .5, m - .12, h - .9);
  for (const [i, y] of [-.62, -1.75, -2.85, -3.9].entries()) { if (y > -h + .9) { g.save(); g.translate(m + .4, y); pile(g, [3, 4, 5, 2][i], .6, i * 9 + 2); g.restore(); g.save(); g.translate(m + 1.02, y); pile(g, [4, 3, 4, 3][i], .5, i * 5 + 3); g.restore(); } rect(g, shade(c, .15), m, y, m - .12, .08); }
  // the closed door on the left, painted with a wreath
  rect(g, shade(c, .08), .12, -h + .5, m - .16, h - .9); poly(g, shade(c, .3), .12, -h + .5, m - .04, -h + .5, m - .12, -h + .58, .2, -h + .58, .2, -.5, .12, -.4);
  for (const [y, k] of [[-h + .78, 1.55], [-h + 2.5, h - 3.15]]) { rect(g, shade(c, -.14), .28, y, m - .48, k); rect(g, shade(c, .2), .34, y + .06, m - .6, k - .12); }
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; poly(g, i % 3 ? '#5f8a5a' : '#d8606a', ...ring(5, .09, a).map((v, k) => v + (k % 2 ? -h + 1.55 + Math.sin(a) * .42 : m / 2 + .02 + Math.cos(a) * .32))); }
  rect(g, BRASS, m - .2, -h * .46, .07, .3);
  // the open door, seen on edge, and the sheet
  poly(g, shade(c, -.3), w - .12, -h + .5, w + .3, -h + .36, w + .3, -.26, w - .12, -.4); poly(g, shade(c, .12), w - .04, -h + .6, w + .22, -h + .52, w + .22, -.44, w - .04, -.52);
  const sx = m + .42, sy = -1.75, a = pull * .7, b = pull * 1.1, flap = Math.sin(t * 20) * .06 * Math.abs(pull);
  poly(g, '#cfc6b4', sx - .22, sy - .06, sx + .3, sy - .06, sx + .32 + a * .5, sy + .5, sx + .3 + b, sy + 1.05 + flap - Math.abs(b) * .3, sx - .2 + b, sy + 1.15 - flap - Math.abs(b) * .3, sx - .24 + a * .5, sy + .5); poly(g, '#fbf6ea', sx - .22, sy - .06, sx + .12, sy - .06, sx + .1 + a * .5, sy + .5, sx + .04 + b, sy + 1.08 - Math.abs(b) * .3, sx - .2 + b, sy + 1.15 - flap - Math.abs(b) * .3, sx - .24 + a * .5, sy + .5);
  rect(g, shade(c, -.35), -.02, -.4, w + .04, .18); poly(g, shade(c, -.1), 0, -h + .5, -.1, -h + .14, w + .1, -h + .14, w, -h + .5); rect(g, shade(c, .15), -.1, -h, w + .2, .16); rect(g, shade(c, .6), -.1, -h, w + .2, .06);
}
/** The broom cupboard, wide open and empty but for what did not want to come along. */
export function broomCupboard(g, { w, h }) {
  rect(g, CREAM, -.18, -h, w + .36, h); rect(g, shade(CREAM, -.3), w + .02, -h + .16, .16, h - .16); rect(g, '#241b22', 0, -h + .18, w, h - .18); poly(g, '#3a2d36', 0, -h + .18, .5, -h + .5, .5, -.3, 0, 0); poly(g, '#4a3a42', 0, 0, .5, -.3, w - .3, -.3, w, 0);
  // a shelf of polish and soap, hooks with nothing on them, a dustpan
  rect(g, WOOD, .5, -h + 1.35, w - .5, .1); for (const [x, c, k] of [[.75, '#5f9a6a', .5], [1.05, '#d8a03a', .38], [1.4, '#b8566a', .55], [1.8, '#6a86b8', .42]]) { rect(g, c, x - .11, -h + 1.35 - k, .22, k); rect(g, shade(c, .35), x - .11, -h + 1.35 - k, .07, k); rect(g, '#e8e0d0', x - .06, -h + 1.27 - k, .12, .09); }
  rect(g, shade(WOOD, -.2), .5, -h + 1.75, w - .6, .12); for (const x of [.75, 1.2, 1.65]) line(g, BRASS, .05, x, -h + 1.8, x, -h + 2.02, x + .1, -h + 2.04, x + .12, -h + 1.95);
  poly(g, '#8a94a8', 1.45, -h + 2.1, 1.85, -h + 2.1, 1.95, -h + 2.6, 1.35, -h + 2.6); rect(g, '#b85a4a', 1.6, -h + 1.95, .1, .24);
  // a broom fast asleep in the corner
  line(g, '#b98a54', .08, .78, -.7, .66, -2.5); poly(g, '#c8a45a', .6, -.72, .96, -.7, 1.05, -.12, .5, -.14); rect(g, '#b8485a', .62, -.76, .34, .1);
  // the door hangs open to the right
  poly(g, shade(CREAM, -.35), w, -h + .18, w + .72, -h - .02, w + .72, .1, w, 0); poly(g, shade(CREAM, -.12), w + .1, -h + .36, w + .62, -h + .22, w + .62, -h * .55, w + .1, -h * .55 - .03); poly(g, shade(CREAM, -.12), w + .1, -h * .5, w + .62, -h * .5 + .03, w + .62, -.1, w + .1, -.18); poly(g, BRASS, ...ring(6, .07).map((v, i) => v + (i % 2 ? -h * .52 : w + .6)));
}
/** A small gallery on corbels before the door to the attic stairs; one stands on its rail. */
export function gallery(g, { w, h }) {
  // the low door behind it
  poly(g, shade(CREAM, -.1), .85, 0, .85, -1.9, 1.15, -2.45, w - 1.15, -2.45, w - .85, -1.9, w - .85, 0); poly(g, '#6a3f2c', 1, 0, 1, -1.85, 1.22, -2.3, w - 1.22, -2.3, w - 1, -1.85, w - 1, 0); poly(g, '#8a5a3c', 1, 0, 1, -1.85, 1.22, -2.3, w / 2 - .03, -2.3, w / 2 - .03, 0); poly(g, BRASS, ...ring(6, .06).map((v, i) => v + (i % 2 ? -1.45 : w - 1.16)));
  for (const x of [.45, w - .45]) { poly(g, shade(WOOD, -.35), x - .17, .2, x + .17, .2, x + .14, .5, x - .02, .95, x - .17, 1); poly(g, WOOD, x - .17, .2, x, .2, x - .06, .95, x - .17, 1); }
  rect(g, shade(WOOD, -.25), 0, .06, w, .2); rect(g, shade(WOOD, .25), -.06, 0, w + .12, .1);
  for (let x = .42; x < w - .3; x += .34) { rect(g, CREAM, x - .04, -h, .08, h); poly(g, CREAM, x, -h + .2, x + .1, -h * .5, x + .04, -.1, x - .04, -.1, x - .1, -h * .5); poly(g, shade(CREAM, -.3), x, -h + .2, x + .1, -h * .5, x + .04, -.1, x, -.1); }
  for (const x of [.1, w - .1]) { rect(g, shade(WOOD, -.1), x - .13, -h, .26, h); rect(g, shade(WOOD, .25), x - .13, -h, .09, h); }
  rect(g, shade(WOOD, -.1), -.1, -h + .08, w + .2, .1); rect(g, shade(WOOD, .15), -.12, -h, w + .24, .12); rect(g, shade(WOOD, .6), -.12, -h, w + .24, .05);
}
/** The ceiling lamp, a brass bell with glass cups; something is tied to its hook. */
export function lampBell(g) {
  const light = g.createLinearGradient(0, 0, 0, 5); light.addColorStop(0, '#fff0b038'); light.addColorStop(1, '#fff0b000'); poly(g, light, -1, 0, 1, 0, 3, 5, -3, 5);
  poly(g, shade(BRASS, -.25), -.4, -.45, .4, -.45, .16, -.2, -.16, -.2); poly(g, BRASS, -.4, -.45, 0, -.45, 0, -.2, -.16, -.2);
  for (const d of [-1, 1]) { line(g, BRASS, .07, 0, -.22, d * .5, -.08, d * .85, -.2); place(g, d * .85, -.2, 1, () => { poly(g, '#f6e6b8', -.3, .34, -.16, 0, .16, 0, .3, .34); poly(g, '#fffbe6', -.3, .34, -.16, 0, .02, 0, -.04, .34); rect(g, BRASS, -.13, -.07, .26, .09); }); }
  line(g, BRASS, .06, 0, -.24, 0, -.04); g.strokeStyle = shade(BRASS, .2); g.lineWidth = .05; g.beginPath(); g.arc(0, .02, .09, 0, TAU); g.stroke();
}
/** A runner down the corridor, rucked up where the wheels go. */
export function longRug(g, { w }) {
  poly(g, '#234a52', .1, 0, w - .1, 0, w, .24, 0, .24); poly(g, '#3f7f86', .28, .04, w - .28, .04, w - .22, .2, .22, .2);
  for (let x = .5; x < w - .5; x += .62) { poly(g, x % 1.24 < .62 ? '#e0b04a' : '#e6dcc4', x, .12, x + .1, .07, x + .3, .07, x + .4, .12, x + .3, .17, x + .1, .17); }
  for (const [x, d] of [[.04, -1], [w - .04, 1]]) for (let y = .03; y < .24; y += .07) line(g, '#e8d3a0', .03, x, y, x + d * .16, y + .01);
}
/** A thick curtain cord to climb, twisted of red and gold, with a tassel at its end. 0,0 where it
 *  hangs from. It keeps its full colour, for he has to see at once what to take hold of. */
export function curtainCord(g, f, t) {
  const { x, y, long } = f.rope, at = (d) => { const q = ropeAt(f.rope, t, d); return [q.x - x, q.y - y, q.a]; };
  greyed(0, () => {
    g.lineJoin = g.lineCap = 'round';
    const n = Math.ceil(long * 3), cord = Array.from({ length: n + 1 }, (_, i) => at(long * i / n).slice(0, 2)).flat();
    line(g, '#5e1426', .27, ...cord); line(g, '#d42f4c', .2, ...cord);
    for (let d = .12; d < long - .1; d += .24) { const [px, py, a] = at(d); place(g, px, py, 1, () => { poly(g, '#ffc83d', -.11, -.1, -.11, -.01, .11, .11, .11, .02); poly(g, '#fff0a8', -.11, -.1, -.11, -.06, 0, 0, 0, -.04); }, -a); }
    // the knot and the tassel
    const [px, py, a] = at(long);
    place(g, px, py, 1, () => {
      for (let i = 0; i < 7; i++) { const u = (i - 3) / 3, w = Math.sin(t * 2.2 + i) * .02; poly(g, i % 2 ? '#d42f4c' : '#ffc83d', u * .13 - .05, .2, u * .13 + .05, .2, u * .27 + .06 + w, .78, u * .27 - .06 + w, .78); }
      poly(g, '#c98a12', ...ring(8, .2)); poly(g, '#ffc83d', ...ring(8, .15).map((v) => v - .03)); rect(g, '#5e1426', -.17, .16, .34, .1); rect(g, '#d42f4c', -.17, .16, .2, .1);
    }, -a);
  });
  // the brass rose on the ceiling
  poly(g, shade(BRASS, -.3), -.42, -.12, .42, -.12, .2, .14, -.2, .14); poly(g, BRASS, -.42, -.12, .1, -.12, .04, .14, -.2, .14);
}
