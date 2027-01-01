// reading room: its furniture. Each is drawn from the left end of what it stands on
import { greyed, line, place, poly, rect, ring, rnd, shade } from '../props.js';
import { embrace } from '../enemies/reading-room.js';
import { FRAME } from '../rooms/reading-room-plan.js';

const WOOD = '#8d5630', LIGHT = '#b87a45', DEEP = '#4e2c1a', GOLD = '#d3a546', MARBLE = '#cfc9bf';
const SPINES = ['#a83a3a', '#2f6f72', '#3b5c9a', '#c7923a', '#6c4a86', '#4f7d45', '#b5613a', '#d8c9a4'];

/** Books side by side from x to end, standing at y, at most `tall` high; some lean, some lie. */
function books(g, x, end, y, tall, seed) {
  for (let i = 0; x < end - .14; i++) {
    const r = rnd(seed + i * 3.1), c = SPINES[Math.floor(rnd(seed + i * 7.7) * SPINES.length)];
    if (r > .9 && end - x > .8) { for (let k = 0; k < 3; k++) { const q = SPINES[(i + k * 3) % SPINES.length]; rect(g, q, x + .03 * k, y - .15 * (k + 1), .66 - .07 * k, .13); rect(g, shade(q, .25), x + .03 * k, y - .15 * (k + 1), .66 - .07 * k, .04); } x += .74; continue; }
    if (r < .07) { x += .24; continue; }
    const w = Math.min(.14 + rnd(seed + i) * .14, end - x), h = tall * (.68 + rnd(seed + i * 5.3) * .3);
    rect(g, c, x, y - h, w - .015, h); rect(g, shade(c, .22), x, y - h, .045, h); rect(g, i % 3 ? GOLD : shade(c, -.35), x, y - h * .82, w - .015, .045); if (i % 2) rect(g, GOLD, x, y - h * .2, w - .015, .035);
    x += w;
  }
}
/** A bookcase with a cornice one can stand on. boards: how many rows of books. */
export function bookcase(g, { w, h, rows = 4, seed }) {
  rect(g, DEEP, .08, -h + .2, w - .16, h - .2);
  const from = .5, each = (h - .5 - from) / rows;
  for (let r = 0; r < rows; r++) { const y = -from - r * each; books(g, .24, w - .24, y, each - .2, seed + r * 31); rect(g, WOOD, .2, y, w - .4, .1); rect(g, LIGHT, .2, y, w - .4, .035); }
  for (const x of [.04, w - .24]) { rect(g, WOOD, x, -h + .3, .2, h - .3); rect(g, LIGHT, x, -h + .3, .06, h - .3); }
  rect(g, shade(WOOD, -.15), 0, -.4, w, .4); rect(g, LIGHT, 0, -.4, w, .06); for (let x = .3; x < w - .8; x += 1.05) rect(g, shade(WOOD, -.35), x, -.27, .8, .15);
  poly(g, shade(WOOD, -.1), -.1, -h + .14, w + .1, -h + .14, w, -h + .38, 0, -h + .38); rect(g, LIGHT, -.12, -h, w + .24, .15); rect(g, shade(LIGHT, .3), -.12, -h, w + .24, .05);
}
/** A shelf on brackets, bare or with books at its right end. */
export function wallshelf(g, { w, books: stocked, seed }) {
  for (const x of [.3, w - .3]) poly(g, DEEP, x - .07, .14, x + .07, .14, x + .07, .3, x - .07, .55);
  rect(g, WOOD, 0, 0, w, .17); rect(g, shade(LIGHT, .25), 0, 0, w, .055);
  if (stocked) books(g, w - 1, w - .1, 0, .75, seed);
}
/** Large old books in a pile, the top one flat and wide. */
export function pile(g, { w, h, seed }) {
  const n = Math.round(h / .34), each = h / n;
  for (let i = 0; i < n; i++) {
    const c = SPINES[(i * 3 + Math.floor(seed)) % 7], top = i === n - 1, d = top ? 0 : rnd(seed + i) * .22, x = d, long = top ? w : w - d - rnd(seed + i * 2.3) * .2, y = -i * each;
    rect(g, shade(c, -.3), x, y - each, long, each); rect(g, '#eadfc2', x + .1, y - each + .07, long - .1, each - .13); rect(g, '#c9ba95', x + .1, y - each * .5, long - .1, .025);
    rect(g, c, x, y - each, long, .075); rect(g, c, x, y - .07, long, .07); rect(g, c, x, y - each, .16, each); rect(g, GOLD, x + .04, y - each * .7, .08, each * .4);
  }
}
/** The library ladder with a step wide enough to stand on, its wheels on a rail. */
export function ladder(g, { w, h }) {
  for (const x of [.12, w - .24]) { rect(g, WOOD, x, -h, .13, h - .14); rect(g, LIGHT, x, -h, .045, h - .14); poly(g, GOLD, ...ring(8, .13).map((v, i) => (i % 2 ? v - .13 : v + x + .065))); }
  for (let y = .7; y < h - .4; y += .62) { rect(g, WOOD, .12, -y, w - .24, .11); rect(g, LIGHT, .12, -y, w - .24, .04); }
  rect(g, shade(WOOD, -.15), 0, -h, w, .2); rect(g, shade(LIGHT, .3), 0, -h, w, .06);
  for (const x of [.17, w - .19]) line(g, GOLD, .07, x, -h, x, -h - 1, x + (x < 1 ? .2 : -.2), -h - 1.12);
}
/** A wing chair one can stand on the back of. */
export function wingchair(g, { w, h }) {
  const c = '#8a3a4c', d = shade(c, -.28), l = shade(c, .16);
  for (const x of [.25, w - .35]) poly(g, DEEP, x - .08, -.3, x + .14, -.3, x + .08, 0, x, 0);
  poly(g, d, .16, -.3, .12, -h + .2, .3, -h, w - .3, -h, w - .12, -h + .2, w - .16, -.3); poly(g, c, .3, -.9, .28, -h + .16, w - .28, -h + .16, w - .3, -.9);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 3 - r; i++) { const x = w / 2 + (i - (2 - r) / 2) * .42, y = -h + .48 + r * .36; poly(g, l, x - .19, y, x, y - .17, x + .19, y, x, y + .17); poly(g, GOLD, x - .04, y, x, y - .04, x + .04, y, x, y + .04); }
  poly(g, l, .3, -.98, w - .3, -.98, w - .2, -.62, .2, -.62); rect(g, d, .2, -.62, w - .4, .36);
  for (const s of [0, 1]) { const x = s ? w - .4 : 0; rect(g, s ? d : c, x, -1.16, .4, .9); poly(g, l, x - .03, -1.12, x + .08, -1.28, x + .32, -1.28, x + .43, -1.12, x + .32, -1, x + .08, -1); }
  rect(g, l, .26, -h, w - .52, .08);
}
/** The chimney breast and the mantelpiece; the hearth itself is the room's item. */
export function mantel(g, { w, h }) {
  const m = w / 2;
  rect(g, '#33435f', m - 1.95, -11.5, 3.9, 11.5 - h); rect(g, '#52668a', m - 1.95, -11.5, .14, 11.5 - h); rect(g, '#253149', m + 1.79, -11.5, .16, 11.5 - h);
  for (const s of [-1, 1]) { const x = s < 0 ? m - 1.85 : m + 1.15; rect(g, MARBLE, x, -h + .4, .7, h - .4); rect(g, '#efebe3', x, -h + .4, .12, h - .4); rect(g, '#9f998e', x + .58, -h + .4, .12, h - .4); poly(g, '#efebe3', x + .35, -h + .95, x + .5, -h + 1.4, x + .35, -.6, x + .2, -h + 1.4); rect(g, '#b5aea1', x - .06, -.3, .82, .3); }
  rect(g, MARBLE, m - 1.85, -h + .15, 3.7, .65); rect(g, '#efebe3', m - 1.85, -h + .15, 3.7, .08); rect(g, '#9f998e', m - 1.15, -h + .74, 2.3, .06);
  // an owl over the hearth
  poly(g, '#efebe3', m - .3, -h + .2, m - .16, -h + .28, m + .16, -h + .28, m + .3, -h + .2, m + .24, -h + .66, m, -h + .86, m - .24, -h + .66); for (const s of [-.11, .11]) { poly(g, GOLD, ...ring(8, .1).map((v, i) => (i % 2 ? v - h + .42 : v + m + s))); rect(g, DEEP, m + s - .03, -h + .39, .06, .06); }
  poly(g, GOLD, m - .05, -h + .5, m + .05, -h + .5, m, -h + .62);
  rect(g, '#efebe3', 0, -h, w, .16); rect(g, '#ffffff', 0, -h, w, .05); rect(g, '#9f998e', .1, -h + .16, w - .2, .06);
}
/** The gentleman's portrait. The canvas shows only his chair and his dark shape: he is on his way.
 *  Once the fire is lit the two ghosts are in it, in each other's arms. */
export function portrait(g, f, t, done, mind) {
  const { w, h } = FRAME, m = w / 2;
  rect(g, '#9a7230', 0, -h, w, h); rect(g, GOLD, 0, -h, w, .12); rect(g, GOLD, 0, -h, .12, h); rect(g, '#6e4f20', .26, -h + .26, w - .52, h - .52);
  rect(g, '#2a2f3d', .34, -h + .34, w - .68, h - .68); poly(g, '#3a4254', .34, -h + .34, m + .2, -h + .34, .34, -.9);
  const home = mind?.from ? Math.max(0, Math.min(1, (t - mind.fled - 1) / .5)) : 0;
  if (home < 1) { poly(g, '#5e3040', m - .85, -.34, m - .85, -1.9, m - .55, -2.5, m + .55, -2.5, m + .85, -1.9, m + .85, -.34); poly(g, '#1d212c', m - .55, -.34, m - .58, -1.6, m - .3, -2.2, m + .3, -2.2, m + .58, -1.6, m + .55, -.34); }
  if (home) {
    g.save(); g.globalAlpha *= home; g.beginPath(); g.rect(.34, -h + .34, w - .68, h - .68); g.clip();
    rect(g, '#6b3a34', .34, -h + .34, w - .68, h - .68); poly(g, '#8a4c3a', .34, -h + .34, m + .5, -h + .34, .34, -.7);
    place(g, m, -1.55, .92, () => greyed(.12, () => embrace(g, t))); g.restore();
  }
  for (const [x, y] of [[.13, -.13], [w - .13, -.13], [.13, -h + .13], [w - .13, -h + .13]]) poly(g, '#f0cf72', x - .2, y, x, y - .2, x + .2, y, x, y + .2);
  rect(g, '#f0cf72', m - .34, -.24, .68, .2);
}
/** Bricks and ashes; logs that catch fire once they are lit: a small flame on the logs that
 *  spreads over them in CATCH seconds. 0,0 is the middle. */
const CATCH = 1.6;
let cold = -Infinity; // when the logs were last seen unlit
export function hearth(g, t, got) {
  if (!got || t < cold) cold = got ? -Infinity : t;
  const k = got ? Math.min(1, (t - cold) / CATCH) : 0, full = g.globalAlpha;
  rect(g, '#16110f', -1.15, -2, 2.3, 2);
  for (const [c, a] of [['#2c2628', 1], ['#5a2a1c', k]]) if (a) {
    g.globalAlpha = full * a;
    for (let r = 0; r < 6; r++) for (let i = 0; i < 5; i++) { const from = -1.15 + i * .55 - (r % 2) * .27, x = Math.max(-1.15, from), e = Math.min(1.15, from + .5); if (e > x) rect(g, c, x, -1.96 + r * .32, e - x, .27); }
  }
  g.globalAlpha = full;
  if (k < 1) poly(g, '#7d7a7c', -.8, 0, -.4, -.14, .1, -.1, .5, -.16, .85, 0);
  if (k) {
    // narrow at first and on top of the logs, then wide and from under them
    const wide = .16 + .84 * k * k, tall = .3 + .7 * k, foot = -.2 - .3 * (1 - k);
    for (const [c, z] of [['#c9401c', 1], ['#ec7a26', .72], ['#ffd069', .42]]) { const p = [-.75 * z * wide, foot]; for (let i = 0; i < 7; i++) p.push((-.75 + i * .25) * z * wide, foot - .05 - (z * (i % 2 ? 1.15 : .5) + Math.sin(t * 11 + i * 2.1) * .1 * z) * tall); p.push(.75 * z * wide, foot); poly(g, c, ...p); }
  }
  for (const [x, y, a] of [[-.05, -.18, .06], [.05, -.4, -.14]]) place(g, x, y, 1, () => { rect(g, '#4d2c1c', -.7, -.14, 1.4, .28); rect(g, '#7a4a2c', -.7, -.14, 1.4, .09); poly(g, '#b98254', ...ring(7, .15).map((v, i) => (i % 2 ? v : v + .7))); }, a);
  for (const s of [-1, 1]) { line(g, '#3c3a42', .1, s * .9, 0, s * .9, -.62); poly(g, GOLD, ...ring(8, .11).map((v, i) => (i % 2 ? v - .7 : v + s * .9))); }
  line(g, '#3c3a42', .08, -.95, -.12, .95, -.12);
}
/** A tall window with the moon behind it. */
export function pane(g) {
  const w = 1.7, h = 4;
  rect(g, '#5d3a24', -.14, -h - .1, w + .28, h + .2); rect(g, '#1f2c4a', 0, -h, w, h); poly(g, '#2d3f66', 0, -h, w, -h, 0, -1); poly(g, '#e9e3c4', ...ring(10, .34).map((v, i) => (i % 2 ? v - 3 : v + 1.1)));
  poly(g, '#141d33', 0, 0, 0, -.9, .4, -1.3, .7, -.8, 1.1, -1.1, w, -.6, w, 0);
  rect(g, '#8d5630', w / 2 - .05, -h, .1, h); for (const y of [-1.35, -2.7]) rect(g, '#8d5630', 0, y, w, .09);
  for (const s of [0, 1]) { const x = s ? w + .28 : -.28, d = s ? -1 : 1; poly(g, '#6c2f42', x - d * .1, -h - .2, x + d * .62, -h - .2, x + d * .5, -2.4, x + d * .14, -1.5, x + d * .3, .3, x - d * .1, .3); poly(g, '#8c4358', x - d * .1, -h - .2, x + d * .2, -h - .2, x + d * .06, -1.5, x + d * .1, .3, x - d * .1, .3); rect(g, GOLD, Math.min(x - d * .1, x + d * .2), -1.56, .3, .12); }
  rect(g, GOLD, -.6, -h - .3, w + 1.2, .12);
}
export function carpet(g, { w }) {
  poly(g, '#6c2f42', 0, 0, w, 0, w - .25, .2, .25, .2); poly(g, GOLD, .3, .05, w - .3, .05, w - .4, .1, .4, .1);
}
/** Firelight over the whole room: `colour` gives the wall and the furniture more of their own
 *  colours, `glow` is the warm light round the hearth. Both 0..1. Drawn after all other furniture. */
export function firelight(g, { w, tall, glow, colour }, t, done, mind) {
  const lit = mind?.lit ? Math.max(0, Math.min(1, (t - mind.lit) / 2)) : 0; if (!lit) return;
  const flick = 1 + Math.sin(t * 7.3) * .035 + Math.sin(t * 17.9) * .025, near = [w / 2, -1, .5, w / 2, -1, 11 * flick], full = g.globalAlpha;
  const wash = (mode, alpha, fill) => { g.globalCompositeOperation = mode; g.globalAlpha = full * Math.min(1, alpha * lit); g.fillStyle = fill; g.fillRect(0, -tall, w, tall); };
  const round = (...stops) => { const q = g.createRadialGradient(...near); stops.forEach(([at, c]) => q.addColorStop(at, c)); return q; };
  wash('saturation', colour, '#e06a10');
  wash('soft-light', glow, round([0, '#ffc070'], [.5, '#ff9a4acc'], [1, '#ff8a3a55']));
  wash('lighter', glow * flick, round([0, '#ff7a2070'], [.35, '#ff6a1a30'], [1, '#ff5a1000']));
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = full;
}
