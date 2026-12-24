// cellar-corridor: the furniture drawn for it
import { line, place, poly, rect, ring, rnd, shade } from '../props.js';
import { LONG, PIPE, THICK, along, lumpAt } from '../rooms/cellar-corridor-plan.js';

const COPPER = '#d0703a', IRON = '#59646e', DARK = '#262d33', LIGHT = '#cdd6dd', RED = '#c93a35', WOOD = '#a9753f';
const ringAt = (x, y, n, r, from) => ring(n, r, from).map((v, i) => v + (i % 2 ? y : x));

// ---- the wall: old plaster that has come off the bricks in patches
const PATCHES = [[1.6, 7.1, 1.7, 1.1], [8.6, 4.5, 2.5, 1.2], [14.2, 9.4, 1.8, 1], [18.2, 3.2, 1.6, 1.7], [4.6, 1.5, 1.9, 1], [12, .9, 1.5, .8], [12.6, 6.7, 1.3, .7]];
export function wall(g, w, h) {
  g.save(); g.beginPath(); g.rect(0, -h, w, h); g.clip();
  rect(g, '#7d93a3', 0, -h, w, h);
  for (let i = 0; i < 26; i++) { const x = rnd(i * 3.1) * w, y = -rnd(i * 5.7 + 2) * h, s = .5 + rnd(i) * 1.1; poly(g, i % 2 ? '#869cab' : '#748a9a', x - s, y, x - s * .4, y - s * .5, x + s * .7, y - s * .35, x + s, y + s * .2, x, y + s * .45); }
  for (const [n, [x, up, a, b]] of PATCHES.entries()) {
    const edge = (k) => Array.from({ length: 14 }, (_, i) => { const v = i / 14 * Math.PI * 2, r = (.78 + rnd(n * 17 + i) * .34) * k; return [x + Math.cos(v) * a * r, -Math.max(0, up + Math.sin(v) * b * r)]; }).flat();
    poly(g, '#a7bac6', ...edge(1.08)); poly(g, '#59372f', ...edge(1));
    g.save(); g.beginPath(); const pts = edge(.97); for (let i = 0; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); g.clip();
    for (let r = Math.floor((up - b * 1.2) / .36); r * .36 < up + b * 1.2; r++) for (let q = Math.floor(x - a * 1.2) - 1; q < x + a * 1.2; q += .84) { const c = ['#a85642', '#96493a', '#b7644c'][Math.abs(Math.round(q * 7) + r * 5) % 3], bx = q + (r % 2) * .42; rect(g, c, bx, -r * .36 - .32, .79, .31); rect(g, shade(c, .2), bx, -r * .36 - .32, .79, .05); }
    g.restore();
  }
  // damp along the floor, and a gutter under the ceiling
  poly(g, '#5a7378', 0, 0, ...Array.from({ length: 27 }, (_, i) => [i * .8, -.6 - rnd(i + 4) * .75]).flat(), w + 1, 0);
  poly(g, '#4b6468', 0, 0, ...Array.from({ length: 27 }, (_, i) => [i * .8, -.4 - rnd(i + 9) * .45]).flat(), w + 1, 0);
  rect(g, '#39474c', 0, -.24, w, .24); rect(g, '#55686d', 0, -.28, w, .07); rect(g, '#56646d', 0, -h, w, .4); rect(g, '#8fa1ab', 0, -h + .4, w, .08);
  g.restore();
}

// ---- the pipe, drawn from the room's left end on the floor, with the lump going through it
/** cycle: seconds from one lump to the next. */
export const pipe = (cycle) => function putki(g, f, t) {
  const at = lumpAt(t, cycle), bands = [[-1, 1, shade(COPPER, -.45)], [-1, .55, COPPER], [-.72, -.3, shade(COPPER, .42)]];
  // side: -1 is the upper or left edge
  const strip = (s, e, thick, [from, to, c]) => { const m = along((s + e) / 2), a = along(s), b = along(e), up = !m.dup, p = (q, k, r) => (up ? [q.x, -q.up + k * r] : [q.x + k * r, -q.up]); poly(g, c, ...p(a, from, thick(s)), ...p(b, from, thick(e)), ...p(b, to, thick(e)), ...p(a, to, thick(s))); };
  const plain = () => THICK, lump = (s) => THICK + .2 * Math.cos(Math.max(-1, Math.min(1, (s - at) / .85)) * Math.PI / 2) ** 2;
  const corners = []; let far = 0;
  PIPE.slice(1).forEach(([x, up], i) => { const long = Math.hypot(x - PIPE[i][0], up - PIPE[i][1]); for (const b of bands) strip(far + .001, far + long - .001, plain, b); far += long; if (i < PIPE.length - 2) corners.push([x, up, far]); });
  // green where the copper has weathered, and rings that hold the lengths together
  for (const [x, y, s] of [[2.2, -4.72, 1], [8.1, -2.05, 1.2], [10.6, -2.3, .8], [17.2, -4.66, 1.1], [18.7, -4.9, .7]]) poly(g, '#5fa58c', x - .4 * s, y, x - .1 * s, y - .2 * s, x + .35 * s, y - .1 * s, x + .3 * s, y + .14 * s, x - .15 * s, y + .2 * s);
  if (at > -.9 && at < LONG + .9) for (const b of bands) for (let s = at - .85; s < at + .84; s += .17) { const a = Math.max(0, s), e = Math.min(LONG, s + .175); if (e > a && !corners.some(([, , c]) => a < c && e > c)) strip(a, e, lump, b); }
  const ringOf = (x, up, upright) => (upright ? [[-.5, -.11, 1, .22, -.45], [-.5, -.11, .72, .22, 0], [-.4, -.11, .2, .22, .45]] : [[-.11, -.5, .22, 1, -.45], [-.11, -.5, .22, .72, 0], [-.11, -.4, .22, .2, .45]]).forEach(([a, b, w, h, k]) => rect(g, k ? shade(COPPER, k - .1) : shade(COPPER, -.12), x + a, -up + b, w, h));
  for (const x of [.55, 3.3]) ringOf(x, 4.8); for (const x of [8.15, 10.55]) ringOf(x, 2.2); for (const x of [15.9, 17.6, 19.45]) ringOf(x, 4.8); for (const x of [6.25, 13]) ringOf(x, 3.5, true);
  for (const [x, up, s] of corners) {
    const k = lump(s) / THICK, r = .5 * (at > -.9 ? k : 1);
    poly(g, shade(COPPER, -.45), ...ringAt(x, -up, 8, r * 1.1, Math.PI / 8)); poly(g, COPPER, ...ringAt(x - .04, -up - .04, 8, r * .92, Math.PI / 8)); poly(g, shade(COPPER, .42), x - r * .7, -up - .05, x - r * .3, -up - r * .75, x + r * .2, -up - r * .75, x - r * .35, -up + .1);
    for (const [a, b] of [[-.26, -.26], [.26, -.26], [-.26, .26], [.26, .26]]) rect(g, DARK, x + a - .04, -up + b - .04, .08, .08);
  }
};
/** Iron straps that carry the pipe from the wall and the floor. */
export function straps(g) {
  for (const [x, up] of [[2, 4.8], [4.2, 4.8], [18, 4.8]]) { poly(g, DARK, x - .1, -up + .3, x + .1, -up + .3, x + .06, -up + 1.15, x - .06, -up + 1.15); rect(g, IRON, x - .2, -up + .95, .4, .24); }
}

// ---- what one climbs on, 0,0 the left end of the level
export function tank(g, { w, up }) {
  const h = 1.7, top = up - 11.5;
  for (const x of [.55, w - .55]) { rect(g, DARK, x - .07, top, .14, -top); rect(g, IRON, x - .07, top, .06, -top); }
  poly(g, '#2d5a52', 0, .16, .16, 0, w - .16, 0, w, .16, w, h - .3, w - .3, h, .3, h, 0, h - .3); poly(g, '#4d8f80', 0, .16, .16, 0, w * .62, 0, w * .62, h, .3, h, 0, h - .3); rect(g, '#8cc7b5', .18, .2, w * .4, .12); rect(g, '#8cc7b5', .1, 0, w - .2, .07);
  for (const x of [.55, w - .55]) { rect(g, DARK, x - .1, 0, .2, h); for (const y of [.25, .8, 1.35]) rect(g, LIGHT, x - .04, y, .08, .08); }
  // a glass that shows how full it is
  rect(g, DARK, w / 2 - .17, .3, .34, 1.1); rect(g, '#d8eef4', w / 2 - .1, .37, .2, .96); rect(g, '#3f9fd0', w / 2 - .1, .78, .2, .55);
  poly(g, IRON, 1.05, h, 1.35, h, 1.28, h + .13, 1.12, h + .13);
}
export function duct(g, { w, up }) {
  const h = .68, top = up - 11.5;
  for (const x of [.5, w - .5]) rect(g, DARK, x - .04, top, .08, -top + h);
  rect(g, '#5f6f7b', 0, 0, w, h); rect(g, '#a9b8c2', 0, 0, w, .3); rect(g, '#dfe8ee', 0, 0, w, .07);
  for (let x = 0; x <= w; x += w / 4) { rect(g, '#4a5863', x - .07, -.03, .14, h + .06); rect(g, '#c5d1d9', x - .07, -.03, .05, h + .06); }
  rect(g, DARK, w * .55, .16, .75, .38); for (let i = 0; i < 4; i++) rect(g, '#a9b8c2', w * .55 + .05, .2 + i * .09, .65, .04);
}
/** A plank on brackets with a paint pot, a brush in it, and an oil lamp. */
export function rack(g, { w }) {
  for (const x of [.4, w - .4]) { rect(g, DARK, x - .06, .1, .12, .8); line(g, IRON, .07, x, .82, x + (x < w / 2 ? .45 : -.45), .2); }
  rect(g, '#75491f', 0, 0, w, .24); rect(g, WOOD, -.05, 0, w + .1, .13); rect(g, shade(WOOD, .4), -.05, 0, w + .1, .05);
  place(g, .55, 0, 1, () => { line(g, LIGHT, .04, -.26, -.5, 0, -.72, .26, -.5); rect(g, '#7b8b95', -.28, -.52, .56, .52); rect(g, '#b6c3cb', -.28, -.52, .3, .52); poly(g, '#d9a93a', -.3, -.55, .3, -.55, .3, -.42, .12, -.44, .08, -.2, -.02, -.22, -.06, -.44, -.3, -.42); });
  place(g, 1.25, 0, 1, () => { rect(g, DARK, -.2, -.12, .4, .12); poly(g, '#e8c56a', -.17, -.12, -.2, -.4, -.1, -.6, .1, -.6, .2, -.4, .17, -.12); poly(g, '#fff0b8', -.1, -.14, -.12, -.38, 0, -.52, .02, -.14); poly(g, RED, -.16, -.6, 0, -.78, .16, -.6); line(g, DARK, .03, -.2, -.3, -.24, -.7, 0, -.92, .24, -.7, .2, -.3); });
}

// ---- on the walls and the floor
/** Three gauges on a board; the needles jump as the lump goes by. */
export const gauges = (cycle) => function mittaritaulu(g, { w, h }, t) {
  rect(g, '#22333c', -.08, -h - .08, w + .16, h + .16); rect(g, '#3f6472', 0, -h, w, h); rect(g, '#6a95a5', 0, -h, w, .08);
  const at = lumpAt(t, cycle);
  [[.52, 5], [1.45, 11.9], [2.38, 19.6]].forEach(([x, s], i) => {
    const k = Math.exp(-(((at - s) / 2.2) ** 2)), a = -2.2 + k * 4.2 + Math.sin(t * 40) * .06 * k, y = -h * .58;
    poly(g, '#b98a35', ...ringAt(x, y, 10, .42)); poly(g, '#f7f1e0', ...ringAt(x, y, 10, .35)); poly(g, RED, x, y, x + .34, y - .02, x + .28, y + .2);
    for (let j = 0; j < 6; j++) { const v = -3.6 + j * .75; rect(g, DARK, x + Math.cos(v) * .27 - .015, y + Math.sin(v) * .27 - .015, .04, .04); }
    line(g, DARK, .045, x, y, x + Math.sin(a) * .27, y - Math.cos(a) * .27); rect(g, k > .5 ? '#ff5a46' : '#4d3a34', x - .08, -.24, .16, .12);
    rect(g, IRON, x - .05, i % 2 ? 0 : -h - .3, .1, .3);
  });
};
export function lamp(g) {
  rect(g, DARK, -.05, -1.05, .1, .7); poly(g, IRON, -.32, -.1, -.16, -.4, .16, -.4, .32, -.1);
  const light = g.createRadialGradient(0, .15, .1, 0, .15, 3); light.addColorStop(0, '#ffe9a838'); light.addColorStop(1, '#ffe9a800'); poly(g, light, ...ringAt(0, .15, 14, 3));
  poly(g, '#ffe7a0', -.2, -.1, .2, -.1, .22, .2, .1, .4, -.1, .4, -.22, .2); poly(g, '#fffbe4', -.2, -.1, 0, -.1, -.04, .34, -.22, .2);
  for (const x of [-.24, 0, .24]) line(g, DARK, .035, x, -.1, x * 1.05, .22, x * .4, .46); rect(g, DARK, -.26, .1, .52, .035);
}
export function window_(g, { w, h }) {
  rect(g, '#4c5a62', -.16, -h - .16, w + .32, h + .32); rect(g, '#1b2742', 0, -h, w, h); poly(g, '#f3edd2', ...ringAt(w * .7, -h * .62, 9, .22)); poly(g, '#33496d', 0, -h, w * .55, -h, 0, -h * .3);
  poly(g, '#16261f', 0, 0, .1, -.4, .22, -.06, .34, -.55, .46, -.05, .9, -.1, 1, -.42, 1.1, -.06, 1.3, -.5, 1.42, 0);
  for (let x = w / 5; x < w - .1; x += w / 5) { rect(g, DARK, x - .045, -h, .09, h); rect(g, '#7f8d97', x - .045, -h, .035, h); } rect(g, '#93a3ad', -.25, .1, w + .5, .14);
}
/** A fire hose wound on its reel. */
export function hose(g) {
  poly(g, '#7c1f1d', ...ringAt(.05, .05, 12, .86)); poly(g, RED, ...ringAt(0, 0, 12, .84));
  for (const [r, c] of [[.7, '#e3d3a4'], [.6, '#a8966a'], [.52, '#e3d3a4'], [.42, '#a8966a'], [.34, '#e3d3a4']]) poly(g, c, ...ringAt(0, 0, 12, r)); poly(g, RED, ...ringAt(0, 0, 8, .24)); poly(g, LIGHT, ...ringAt(0, 0, 6, .1));
  line(g, '#a8966a', .13, .66, .1, .74, .7, .62, 1.15); poly(g, '#d9a93a', .5, 1.1, .74, 1.1, .7, 1.55, .56, 1.55);
}
/** A plumber's open box with a wrench and pipe ends in it. */
export function toolbox(g, { w, h }) {
  line(g, LIGHT, .1, .4, -h + .1, .62, -h - .5); poly(g, LIGHT, .48, -h - .42, .5, -h - .78, .66, -h - .6, .84, -h - .72, .78, -h - .36);
  for (const [x, l] of [[1.05, .42], [1.3, .62]]) { rect(g, COPPER, x, -h - l, .17, l); rect(g, shade(COPPER, .4), x, -h - l, .06, l); rect(g, DARK, x - .02, -h - l, .21, .07); }
  poly(g, '#23507c', 0, -h, w, -h, w - .1, 0, .1, 0); poly(g, '#3a7cb8', 0, -h, w * .6, -h, w * .55, 0, .1, 0); rect(g, '#86b9e2', 0, -h, w, .09); rect(g, LIGHT, w / 2 - .16, -h + .2, .32, .16);
}
export function bucket(g, { w, h }) {
  line(g, IRON, .05, .04, -h, w * .5, -h - .42, w - .04, -h); poly(g, '#66757f', 0, -h, w, -h, w - .14, 0, .14, 0); poly(g, '#aebbc4', 0, -h, w * .5, -h, w * .48, 0, .14, 0); rect(g, LIGHT, -.03, -h, w + .06, .08); rect(g, '#3f9fd0', .06, -h + .08, w - .12, .07);
  poly(g, '#3f7f9a', -.35, 0, -.1, -.06, w + .2, -.06, w + .5, 0);
}
/** An old web in the corner between the pipe and the wall; 0,0 is that corner. */
export function web(g, { w }) {
  const rays = [[0, w * .62], [.38 * w, w * .55], [.72 * w, w * .36], [w, 0]];
  for (const [x, y] of rays) line(g, '#dfeaf0', .025, 0, 0, x, y);
  for (const k of [.35, .6, .85]) line(g, '#dfeaf0', .025, ...rays.flatMap(([x, y], i) => [x * k * (i % 3 ? .94 : 1), y * k * (i % 3 ? .94 : 1)]));
}
