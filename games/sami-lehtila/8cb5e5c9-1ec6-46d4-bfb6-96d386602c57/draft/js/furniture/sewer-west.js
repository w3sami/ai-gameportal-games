// sewer-west: the furniture drawn for it
import { line, place, poly, rect, ring, rnd, shade } from '../props.js';
import { CATWALK } from '../rooms/sewer-west-plan.js';

const TAU = Math.PI * 2, GOO = '#8fb52c', RUST = '#a8592e', IRON = '#66717a', STONE = '#9a9a86', DARK = '#1c211c';
const ringAt = (x, y, n, r, from) => ring(n, r, from).map((v, i) => v + (i % 2 ? y : x));
// ---- furniture. Each is drawn from the left end of its place
/** Slime that hangs in drops from an edge `w` wide at y, and drips. */
function drips(g, w, y, t, n) {
  for (let i = 0; i < n; i++) { const x = (i + .3 + rnd(i * 5 + w) * .5) * w / n, f = (t * .22 + rnd(i + w)) % 1, long = .25 + rnd(i * 3 + 1) * .5 + f * .25; poly(g, '#5d7a24', x - .13, y, x - .05, y + long * .7, x, y + long, x + .07, y + long * .7, x + .15, y); poly(g, GOO, x - .11, y, x - .05, y + long * .65, x - .01, y + long * .85, x + .03, y); }
}
/** A pier of rough stone in the sludge, to stand on. */
export function pier(g, { w, h }, t) {
  rect(g, shade(STONE, -.55), .12, -h, w - .24, h);
  for (let r = 0; r * .42 < h - .5; r++) for (const [x, b] of r % 2 ? [[.17, w * .34], [w * .34 + .24, w * .66 - .42]] : [[.17, w * .62], [w * .62 + .24, w * .38 - .42]]) { const y = -r * .42 - .4; rect(g, shade(STONE, -.2), x, y, b, .36); rect(g, shade(STONE, .2), x, y, b, .06); }
  rect(g, STONE, 0, -h, w, .34); rect(g, shade(STONE, -.4), .06, -h + .34, w - .12, .1);
  drips(g, w, -h + .44, t, 2);
}
/** The mouth of a sewer pipe high in the wall, `h` up to its middle, and the sludge that pours out of it to the floor. */
export function spout(g, { w, h }, t) {
  const m = w / 2, wave = (k) => Math.sin(t * 3.2 + k) * .035, lip = -h + .3;
  // a ring of stones holds it
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, b = (i + .86) / 10 * TAU, p = (v, R) => [m + Math.cos(v) * R, -h + Math.sin(v) * R]; poly(g, shade(STONE, i > 4 ? .1 : -.3), ...p(a, .8), ...p(b, .8), ...p(b, .5), ...p(a, .5)); }
  poly(g, shade(RUST, -.5), ...ringAt(m, -h, 12, .66, .1)); poly(g, RUST, ...ringAt(m - .02, -h - .03, 12, .6, .1)); poly(g, shade(RUST, .35), m - .55, -h - .1, m - .35, -h - .48, m + .1, -h - .6, m + .1, -h - .5, m - .28, -h - .4, m - .45, -h - .08);
  poly(g, '#0b0f0b', ...ringAt(m, -h, 12, .47, .1));
  // the stream: over the lip, thinner and more ragged as it falls, wide again where it lands
  const n = 12, edge = (d, k, wide) => Array.from({ length: n + 1 }, (_, i) => { const f = i / n, y = lip + (h - .3) * f; return [m + d * wide * (1 - .55 * Math.sin(Math.min(1, f * 1.15) * Math.PI) ** .7 + f ** 6 * .5) + Math.sin(f * 9 - t * 7 + k) * .06 * f, y]; });
  const fall = (color, left, right, k) => poly(g, color, m - left, lip - .16, m + right, lip - .16, ...edge(1, k, right).flat(), ...edge(-1, k + 1.3, left).reverse().flat());
  fall('#54801a', .44, .44, 0); fall('#a4e01c', .36, .3, .5); fall('#e4ff6a', .24, -.06, .9);
  // and it splashes where it lands
  for (let i = 0; i < 6; i++) { const f = (t * 1.5 + i / 6) % 1, d = i % 2 ? 1 : -1, x = m + d * (.3 + f * (.25 + rnd(i) * .3)), y = -.4 - Math.sin(f * Math.PI) * (.25 + rnd(i * 3) * .25); poly(g, '#a4e01c', ...ringAt(x, y, 6, .1 * (1 - f * .5), i)); }
}
/** A red lamp in a cage of iron, the bulb's middle at 0,0, on an arm from the ceiling. */
export function redLamp(g, _, t) {
  const on = .85 + Math.sin(t * 17) * .05 + Math.sin(t * 2.1) * .1;
  rect(g, shade(IRON, -.4), -.05, -.9, .1, .6); poly(g, shade(IRON, -.3), -.3, -.22, -.2, -.42, .2, -.42, .3, -.22); rect(g, IRON, -.3, -.26, .6, .06);
  const all = g.globalAlpha; g.globalAlpha = all * .3 * on; poly(g, '#ff3b2a', ...ringAt(0, .05, 12, .62, 0)); g.globalAlpha = all;
  poly(g, '#c4182a', -.2, -.2, .2, -.2, .22, .12, .1, .3, -.1, .3, -.22, .12); poly(g, '#ff5a48', -.15, -.2, .12, -.2, .13, .1, .05, .24, -.07, .24, -.16, .1); poly(g, '#ffd8c8', -.09, -.14, .02, -.14, .02, .06, -.08, .06);
  for (const x of [-.24, 0, .24]) line(g, shade(IRON, -.45), .035, x, -.2, x * .5, .36); line(g, shade(IRON, -.45), .035, -.24, .06, .24, .06);
}
/** A ledge of stone on two corbels. */
export function cornice(g, { w }, t) {
  rect(g, STONE, 0, 0, w, .36); rect(g, shade(STONE, -.4), 0, .36, w, .12);
  for (const x of [.3, w - .75]) { poly(g, shade(STONE, -.25), x, .48, x + .45, .48, x + .4, .8, x + .1, 1.15, x, 1.15); poly(g, shade(STONE, .15), x, .48, x + .16, .48, x + .1, 1.15, x, 1.15); }
  drips(g, w, .48, t, 3);
}
/** A rusty pipe, thick enough to stand on. */
export function pipe(g, { w }, t) {
  const r = .74; for (const x of [.5, w - .8]) { rect(g, shade(IRON, -.45), x, -.02, .3, r + .3); rect(g, IRON, x, r + .14, .3, .1); }
  rect(g, shade(RUST, -.4), 0, 0, w, r); rect(g, RUST, 0, 0, w, r * .72); rect(g, shade(RUST, .3), 0, .14, w, .13);
  for (let i = 0; i < w; i++) { const s = .2 + rnd(i * 3) * .25, x = Math.min(i + rnd(i + w) * .5, w - s * 1.6 - .05); poly(g, '#6e3a22', x, .3, x + s, .24, x + s * 1.6, .42, x + s, .6, x + .05, .52); }
  for (const x of [0, w / 2 - .11, w - .22]) { rect(g, shade(IRON, -.45), x, -.02, .24, r + .12); rect(g, IRON, x, -.02, .15, r + .06); }
  drips(g, w, r, t, 4);
}
/** Two drums that somebody got rid of, one on the other. */
export function barrels(g, { w, h }, t) {
  for (const [y, x, c] of [[0, 0, '#5b6e76'], [-h / 2, .08, '#94803a']]) {
    const b = w - .16, k = h / 2; rect(g, shade(c, -.4), x, y - k, b, k); rect(g, c, x, y - k, b * .72, k); rect(g, shade(c, .35), x + .14, y - k, .16, k);
    for (const u of [.03, .5, .9]) { rect(g, shade(c, -.55), x - .04, y - k * u - .1, b + .08, .1); rect(g, shade(c, .2), x - .04, y - k * u - .1, b * .7, .04); }
  }
  // the upper one leaks
  const f = Math.sin(t * .8) * .06; poly(g, '#5d7a24', 1.1, -h * .72, 1.4, -h * .75, 1.46, -h * .3, 1.36, -.3 + f, 1.26, -h * .36, 1.16, -h * .25); poly(g, GOO, 1.13, -h * .72, 1.3, -h * .74, 1.32, -h * .34, 1.22, -h * .4);
}
/** A walkway of iron grating on chains. */
export function catwalk(g, { w }, t) {
  for (const x of [.25, w - .25]) for (let y = CATWALK[1] - 5; y < 0; y += .3) { rect(g, shade(IRON, -.4), x - .07, y, .14, .22); rect(g, IRON, x - .03, y + .22, .06, .09); }
  rect(g, shade(IRON, -.45), 0, .08, w, .4); for (let x = .12; x < w - .1; x += .32) poly(g, '#151a18', x, .18, x + .2, .18, x + .2, .38, x, .38); rect(g, IRON, 0, .4, w, .09);
  drips(g, w, .49, t, 3);
}
/** A lump of hardened fat and wet wipes, as springy as it looks. */
export function fatberg(g, { w, h }, t) {
  const j = (k) => Math.sin(t * 2.2 + k) * .04, side = [.1, 0, -.3 + j(1), -.3, -.16 + j(1), -.68, .02, -.74, -.04 + j(2), -1.05, .2, -h, w - .2, -h, w + .02 + j(3), -1.02, w - .04, -.8, w + .24 + j(4), -.62, w + .28 + j(4), -.25, w - .1, 0];
  poly(g, '#a8863a', ...side); poly(g, '#e8c766', .1, 0, -.3 + j(1), -.3, -.16 + j(1), -.68, .02, -.74, -.04 + j(2), -1.05, .2, -h, w - .7, -h, w * .7, -.6 + j(5), w * .76, 0); poly(g, '#fff0ae', -.04 + j(2), -1.05, .2, -h, w * .6, -h, w * .45, -.92, w * .2, -.8); poly(g, '#fff0ae', -.3 + j(1), -.3, -.16 + j(1), -.68, .2, -.66, .05, -.35);
  for (const [x, y, s, c] of [[.55, -.5, 1, '#8fa9a4'], [1.75, -.8, 1.2, '#a9bdb8'], [2.7, -.5, 1, '#8fa9a4']]) { poly(g, c, x - .25 * s, y, x, y - .16 * s, x + .3 * s, y - .06 * s, x + .22 * s, y + .3 * s, x + .02, y + .14 * s, x - .16 * s, y + .36 * s); poly(g, shade(c, .4), x - .25 * s, y, x, y - .16 * s, x + .3 * s, y - .06 * s, x + .04, y + .04); }
  for (const [x, y] of [[1.15, -.35], [2.3, -.95], [3.1, -.75], [.6, -.95]]) { poly(g, '#7a6c42', ...ringAt(x, y, 7, .1, x)); poly(g, '#5b7a26', ...ringAt(x + .02, y + .02, 6, .06, x)); }
}
/** A pier of the vault with a fish of stone on it. */
export function pillar(g, { w, h }) {
  rect(g, shade(STONE, -.5), .2, -h, w - .4, h);
  for (let r = 0; r * .62 < h - .5; r++) for (const [x, b] of r % 2 ? [[.25, .6], [.9, w - 1.15]] : [[.25, w - 1.15], [w - .85, .6]]) { const y = -r * .62 - .6; rect(g, shade(STONE, -.18), x, y, b, .55); rect(g, shade(STONE, .25), x, y, b, .08); rect(g, shade(STONE, -.4), x, y + .47, b, .08); }
  rect(g, STONE, 0, -h, w, .42); rect(g, shade(STONE, -.4), .08, -h + .42, w - .16, .12);
  g.save(); g.translate(w / 2, -h * .52); poly(g, shade(STONE, -.55), ...ring(10, .82)); poly(g, STONE, ...ring(10, .72)); poly(g, shade(STONE, -.45), -.5, 0, -.1, -.28, .28, 0, .52, -.24, .52, .24, .28, 0, -.1, .28); poly(g, shade(STONE, .35), -.5, 0, -.1, -.28, .28, 0); g.restore();
  poly(g, '#5d7a24', .5, -h + .42, 1.2, -h + .42, 1.1, -h + 1.5, .95, -h + 1, .8, -h + 1.9, .66, -h + .9);
}
