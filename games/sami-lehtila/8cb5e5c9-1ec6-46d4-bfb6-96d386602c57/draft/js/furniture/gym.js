// gym: the furniture drawn for it
import { barAt, barbell } from '../enemies/gym.js';
import { line, place, poly, rect, ring, shade } from '../props.js';
import { TRAMPOLINE, STEEL } from '../rooms/gym-plan.js';

const IRON = '#3b444c';
const PAD = '#8e3a46';
const WOOD = '#b98a4a';
const DARKWOOD = '#4a311a';
/** What the canvas knows: `hit`, when his feet last came down on it. It rests again in a second. */
export function trodden(mind, him, t) {
  const { x, w, up } = TRAMPOLINE, on = him.x > x - .3 && him.x < x + w + .3 && him.up > up - .05 && him.up < up + .4;
  if (on && !(t - mind?.hit < .3)) return { hit: t };
  return mind && t - mind.hit < 1 ? mind : undefined;
}
/** A round trampoline seen a little from above: he lands on the middle of its canvas,
 *  which gives way under him and trembles after the throw. */
export function trampoline(g, { w, h }, t, done, mind) {
  const m = w / 2, s = mind ? t - mind.hit : 9, dip = .5 * Math.exp(-4.5 * s) * Math.cos(s * 17), y = -h + .03, n = 20;
  const oval = (r, flat, down = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [m + Math.cos(a) * r, y + down + Math.sin(a) * flat]; });
  const leg = (x, foot, top, c) => { line(g, c, .1, x - .16, top, x - .16, foot, x + .16, foot, x + .16, top); };
  for (const x of [.62, w - .62]) leg(x, -.16, y, '#4a545d');
  // the canvas bulges out below the frame as he comes down
  if (dip > .05) poly(g, '#14181d', m - m * .72, y + .1, m - m * .4, y + .14 + dip * .8, m, y + .18 + dip, m + m * .4, y + .14 + dip * .8, m + m * .72, y + .1);
  for (const x of [.34, w - .34]) { leg(x, -.04, y + .1, '#7d8892'); line(g, '#cdd6dd', .03, x - .19, y + .1, x - .19, -.06); }
  poly(g, '#1c4f8c', ...oval(m, .25, .09).flat()); poly(g, '#3f86f7', ...oval(m, .25).flat());
  // light falls on the far half of the padding
  poly(g, '#8fbcff', ...oval(m, .25).slice(n / 2).flat(), m + m, y); poly(g, '#59646e', ...oval(m - .24, .185).flat());
  const rim = oval(m - .25, .18), mat = oval(m - .44, .13, Math.max(-.1, dip * .25));
  rim.forEach((q, i) => line(g, '#e8eef2', .025, ...q, ...mat[i]));
  poly(g, '#20262c', ...mat.flat()); poly(g, '#39434c', ...mat.slice(n / 2).flat(), ...mat[0]);
}
// the bench under it, its two uprights and a mat
export function bench(g, { w }) {
  poly(g, '#35566e', -.5, 0, w + .5, 0, w + .7, .22, -.7, .22); poly(g, '#5b86a3', -.5, 0, w + .5, 0, w + .54, .06, -.54, .06);
  for (const x of [.5, w - .66]) { rect(g, '#4a545d', x, -2.3, .16, 2.3); rect(g, '#87939d', x, -2.3, .06, 2.3); rect(g, '#2c343b', x - .24, -.12, .64, .12); poly(g, '#d9b45a', x - .06, -2.3, x - .06, -2.62, x + .04, -2.62, x + .04, -2.42, x + .16, -2.42, x + .16, -2.62, x + .26, -2.62, x + .26, -2.3); }
  for (const x of [.95, w - 1.13]) { rect(g, '#59646e', x, -.75, .18, .75); rect(g, '#87939d', x, -.75, .06, .75); }
  rect(g, IRON, .8, -.8, w - 1.6, .1);
  poly(g, shade(PAD, -.3), .7, -.8, .7, -1, .82, -1.1, w - .82, -1.1, w - .7, -1, w - .7, -.8); poly(g, PAD, .7, -.94, .82, -1.1, w - .82, -1.1, w - .7, -.94); poly(g, shade(PAD, .3), .75, -1.02, .82, -1.1, w - .82, -1.1, w - .75, -1.02);
}
// a wall of mirrors; the bar trains in them too
export function mirrors(g, { w, h }, t) {
  rect(g, '#6f7a83', -.1, -h - .1, w + .2, h + .2); rect(g, '#9ba7b0', -.1, -h - .1, w + .2, .07);
  for (let i = 0; i < 3; i++) {
    const d = w / 3, x = i * d + .03; g.save(); g.beginPath(); g.rect(x, -h, d - .06, h); g.clip();
    rect(g, '#7fa3b0', x, -h, d, h); poly(g, '#92b4bf', x, -h * .3, x + d * .8, -h, x + d * 1.3, -h, x, -h * .06); poly(g, '#abc8d0', x, -h * .62, x + d * .42, -h, x + d * .58, -h, x, -h * .5);
    g.restore();
  }
  const b = barAt(t); g.save(); g.beginPath(); g.rect(0, -h, w, h); g.clip(); g.globalAlpha *= .3;
  place(g, w / 2 + .22, -b.up * .82 - .28, .8, () => barbell(g, b, t)); g.restore();
}
// where the glove lives: an open box bolted to the wall
export function gloveBox(g, { w, h }) {
  rect(g, '#4a545d', 0, -h, w, h); rect(g, '#22282e', 0, -h + .14, w - .3, h - .28); rect(g, '#87939d', 0, -h, w, .1); rect(g, '#6b757e', w - .3, -h + .1, .3, h - .1);
  for (const y of [-h + .25, -.3]) rect(g, '#d9b45a', w - .2, y, .09, .09);
}

// ---- what he climbs on
/** Wall bars; the bars he can stand on carry a board. */
export function wallBars(g, { w, h, boards }) {
  rect(g, '#2b1b1230', .1, -h, w - .2, h);
  for (let y = .42; y < h - .1; y += .4) { rect(g, '#7a5428', .1, -y, w - .2, .13); rect(g, '#cda25e', .1, -y, w - .2, .06); }
  for (const x of [0, w / 2 - .09, w - .18]) { rect(g, '#7d5529', x, -h - .25, .18, h + .25); rect(g, WOOD, x, -h - .25, .07, h + .25); }
  for (const b of boards) { for (const x of [.09, w - .09]) poly(g, '#5a3a20', x - .09, -b + .1, x + .09, -b + .1, x, -b + .52); rect(g, '#7d5529', -.12, -b, w + .24, .22); rect(g, '#edc684', -.14, -b, w + .28, .09); }
}
/** A vaulting box: tapering wooden frames under a padded leather top. */
export function vault(g, { w, h }) {
  const n = 4, cap = .5, side = (y) => (1 - y / h) * .34, step = (h - cap) / n;
  for (let i = 0; i < n; i++) {
    const a = i * step, b = a + step - .03, l = .34 - side(a), l2 = .34 - side(b);
    poly(g, '#8a6231', l, -a, l2, -b, w - l2, -b, w - l, -a); poly(g, '#c4965a', l, -a, l2, -b, w * .62, -b, w * .5, -a); poly(g, '#e2b878', l2, -b, w - l2, -b, w - l2, -b + .06, l2, -b + .06);
    if (i % 2) { poly(g, DARKWOOD, w / 2 - .42, -a - .14, w / 2 - .34, -b + .12, w / 2 + .34, -b + .12, w / 2 + .42, -a - .14); }
    for (const x of [l2 + .13, w - l2 - .2]) rect(g, '#5a3a20', x, -a - step / 2, .07, .07);
  }
  poly(g, '#5a3524', .1, -h + cap, .02, -h + .2, .16, -h, w - .16, -h, w - .02, -h + .2, w - .1, -h + cap); poly(g, '#9a5a38', .1, -h + cap, .02, -h + .2, .16, -h, w * .66, -h, w * .58, -h + cap); poly(g, '#c98356', .02, -h + .2, .16, -h, w - .16, -h, w - .02, -h + .2, w - .2, -h + .12, .2, -h + .12);
  for (let x = .3; x < w - .1; x += .32) rect(g, '#e0c070', x, -h + cap - .1, .06, .06);
}
/** A balance beam hung from the ceiling by two climbing ropes, f.up being its top. */
export function beam(g, { w, up }) {
  const top = up - 11.5;
  for (const [x, tail] of [[.55, 1.7], [w - .55, 1.2]]) {
    rect(g, '#8f7850', x - .09, top, .18, -top); rect(g, '#cbb183', x - .09, top, .08, -top); for (let y = top + .1; y < 0; y += .3) line(g, '#7a6340', .035, x - .09, y + .12, x + .09, y);
    rect(g, '#8f7850', x - .08, .2, .16, tail); rect(g, '#cbb183', x - .08, .2, .07, tail); poly(g, '#b0986a', x - .17, .2 + tail, x - .1, tail, x + .1, tail, x + .17, .2 + tail, x + .08, .4 + tail, x - .08, .4 + tail);
    for (const d of [-.1, 0, .1]) line(g, '#cbb183', .04, x + d * .5, .4 + tail, x + d, .66 + tail);
  }
  rect(g, '#7d5529', 0, 0, w, .32); rect(g, WOOD, 0, 0, w, .2); rect(g, '#edc684', -.04, 0, w + .08, .09);
  for (const x of [.55, w - .55]) { rect(g, '#b0986a', x - .17, -.05, .34, .42); rect(g, '#d8c090', x - .17, -.05, .14, .42); for (const y of [.07, .2]) rect(g, '#7a6340', x - .17, y, .34, .03); }
}
/** A dumbbell lying on its hexagonal heads, r high to its middle. */
const dumbbell = (g, c, r) => {
  rect(g, '#c3ccd4', -.16, -r - .045, .32, .09); rect(g, '#7d8892', -.16, -r, .32, .045);
  for (const d of [-1, 1]) { const x = d * .23, w = .1; poly(g, shade(c, -.3), x - w, -r * 2 + .05, x - w + .04, -r * 2, x + w - .04, -r * 2, x + w, -r * 2 + .05, x + w, -.05, x + w - .04, 0, x - w + .04, 0, x - w, -.05); rect(g, c, x - w, -r * 2 + .05, w * 1.3, r * 2 - .1); rect(g, shade(c, .35), x - w, -r * 2 + .05, w * .5, r * 1.1); }
};
/** A rack of dumbbells, heavier towards the floor. */
export function rack(g, { w, h }) {
  for (const x of [.1, w - .28]) { rect(g, '#4a545d', x, -h, .18, h); rect(g, '#87939d', x, -h, .07, h); rect(g, '#2c343b', x - .14, -.12, .46, .12); }
  // the gap in the middle row is where one was never put back
  [[.3, .24, '#8a5fb0'], [1.05, .2, '#4f94a0'], [1.75, .16, '#c0743f']].forEach(([y, r, c], i) => {
    for (let k = 0; k < 2; k++) if (i !== 1 || k) place(g, .3 + (k + .5) * (w - .6) / 2, -y, 1.2, () => dumbbell(g, c, r));
    rect(g, '#59646e', .1, -y, w - .2, .15); rect(g, '#aab4bd', .1, -y, w - .2, .05);
  });
  rect(g, '#59646e', 0, -h, w, .24); rect(g, '#cdd6dd', -.05, -h, w + .1, .09);
}
/** A basketball hoop: he stands on the rim, before the board. */
export function hoop(g, { w }) {
  const m = w / 2;
  poly(g, '#59646e', m - .2, .1, m + .2, .1, m + .1, .7, m - .1, .7);
  rect(g, '#7d5529', m - 1.15, -1.75, 2.3, 1.7); rect(g, '#e6e0d0', m - 1.05, -1.65, 2.1, 1.5); poly(g, '#f6f2e6', m - 1.05, -1.65, m + .5, -1.65, m - .5, -.15, m - 1.05, -.15);
  for (const [x, y, a, b] of [[-.45, -1.2, .9, .08], [-.45, -.35, .9, .08], [-.45, -1.2, .08, .9], [.37, -1.2, .08, .9]]) rect(g, '#c4503f', m + x, y, a, b);
  for (let i = 0; i < 5; i++) { const a = -.6 + i * .3, b = -.36 + i * .18; line(g, '#f3efe2', .04, m + a, .1, m + b + .09, .5, m + b * .9 - .05, .95); line(g, '#cfc9ba', .04, m + a, .1, m + b - .09, .5, m + b * .9 + .05, .95); }
  rect(g, '#a8431c', 0, 0, w, .2); rect(g, '#f0703a', -.05, 0, w + .1, .1);
}
const cup = (g, c, s) => { poly(g, shade(c, -.25), -.2, 0, -.14, -.12, .14, -.12, .2, 0); rect(g, shade(c, -.35), -.04, -.32, .08, .22); poly(g, shade(c, -.2), -.1, -.3, -.27, -.5, -.29, -.86, .29, -.86, .27, -.5, .1, -.3); poly(g, c, -.1, -.3, -.27, -.5, -.29, -.86, .04, -.86, 0, -.3); rect(g, shade(c, .35), -.32, -.9, .64, .07); for (const d of [-1, 1]) line(g, shade(c, d < 0 ? .1 : -.25), .06, d * .28, -.78, d * .46, -.74, d * .42, -.52, d * .22, -.44); if (s) poly(g, '#fff6e0', -.14, -.7, 0, -.76, .02, -.56, -.1, -.5); };
const towel = (g, c) => { poly(g, shade(c, -.25), ...ring(8, .2, .39)); poly(g, c, ...ring(8, .15, .39)); poly(g, shade(c, -.35), ...ring(6, .06)); };
/** A steel shelf: prizes or rolled towels. */
export function shelf(g, { w, holds }) {
  for (const x of [.35, w - .35]) poly(g, '#4a545d', x - .07, .05, x + .07, .05, x + .07, .6, x - .07, .46);
  if (holds === 'prizes') { place(g, .5, 0, 1.05, () => cup(g, '#d9a93a', true)); place(g, 1.22, 0, .72, () => cup(g, '#b9c3cb')); }
  else { const colors = ['#d98ba8', '#7fa9c4', '#e6d3a0', '#8fb58a', '#c98a5a']; colors.forEach((c, i) => place(g, .45 + (i < 3 ? i * .41 : (i - 3) * .41 + .2), i < 3 ? -.18 : -.53, 1, () => towel(g, c))); }
  rect(g, '#59646e', 0, 0, w, .2); rect(g, '#cdd6dd', -.05, 0, w + .1, .09);
}
/** A framed picture of the master of the house as he remembers himself. */
export function champion(g) {
  rect(g, '#5a3a20', -1.05, -2.7, 2.1, 2.7); rect(g, WOOD, -1.05, -2.7, 2.1, .1); rect(g, WOOD, -1.05, -2.7, .1, 2.7); rect(g, '#c9b98e', -.88, -2.53, 1.76, 2.36); poly(g, '#dccda4', -.88, -2.53, .5, -2.53, -.88, -.7);
  const skin = '#e9a681', lit = '#ffcda6';
  for (const d of [-1, 1]) {
    const c = d < 0 ? lit : skin;
    poly(g, c, d * .3, -1.46, d * .62, -1.5, d * .8, -1.38, d * .74, -1.2, d * .34, -1.18); poly(g, shade(c, -.08), d * .58, -1.42, d * .8, -1.38, d * .74, -1.98, d * .54, -1.98); poly(g, c, d * .5, -1.96, d * .5, -2.16, d * .74, -2.2, d * .8, -1.96); line(g, '#c07f5c', .03, d * .54, -1.98, d * .76, -1.98); line(g, '#c07f5c', .03, d * .4, -1.46, d * .52, -1.36, d * .5, -1.24);
    poly(g, c, d * .04, -.72, d * .28, -.72, d * .34, -.4, d * .26, -.17, d * .1, -.17);
  }
  poly(g, skin, -.4, -1.5, 0, -1.56, .4, -1.5, .36, -1.14, .2, -.84, -.2, -.84, -.36, -1.14); poly(g, lit, -.4, -1.5, 0, -1.56, 0, -.84, -.2, -.84, -.36, -1.14); line(g, '#c07f5c', .03, -.3, -1.2, -.02, -1.2, 0, -1.46, .02, -1.2, .3, -1.2); for (const y of [-1.08, -.97]) line(g, '#c07f5c', .025, -.14, y, .14, y);
  poly(g, '#2f7f82', -.24, -.88, .24, -.88, .3, -.6, .04, -.56, 0, -.66, -.04, -.56, -.3, -.6); rect(g, '#d9b45a', -.25, -.92, .5, .12);
  poly(g, skin, -.17, -1.52, -.2, -1.92, .2, -1.92, .17, -1.52, 0, -1.44); poly(g, lit, -.17, -1.52, -.2, -1.92, 0, -1.92, 0, -1.44);
  poly(g, '#c9682c', -.23, -1.86, -.36, -2.1, -.18, -2.06, -.14, -2.34, .02, -2.12, .16, -2.38, .19, -2.1, .36, -2.18, .23, -1.86); rect(g, '#23253a', -.19, -1.82, .16, .1); rect(g, '#23253a', .03, -1.82, .16, .1); rect(g, '#23253a', -.04, -1.8, .08, .03); rect(g, '#ffffff', -.07, -1.6, .14, .04);
}
/** Pennants on a slack string between two nails. */
export function pennants(g, { w }) {
  const n = 7, y = (u) => .5 * (1 - (u * 2 - 1) ** 2), pts = []; for (let i = 0; i <= n * 2; i++) pts.push(i / n / 2 * w, y(i / n / 2));
  for (let i = 0; i < n; i++) { const a = (i + .12) / n, b = (i + .88) / n, m = (i + .5) / n, c = ['#c4503f', '#d9a93a', '#4f8f9a'][i % 3]; poly(g, shade(c, -.2), a * w, y(a), b * w, y(b), m * w, y(m) + .62); poly(g, c, a * w, y(a), m * w, y(m), m * w, y(m) + .62); }
  line(g, '#e6dcc4', .04, ...pts); for (const x of [0, w]) rect(g, '#d9b45a', x - .05, -.05, .1, .1);
}
export function lamp(g, { w }) {
  for (const x of [.4, w - .4]) rect(g, '#4a545d', x - .02, -1, .04, 1); const light = g.createLinearGradient(0, 0, 0, 4.5); light.addColorStop(0, '#fff6d030'); light.addColorStop(1, '#fff6d000');
  poly(g, light, 0, .2, w, .2, w + 1.3, 4.5, -1.3, 4.5); poly(g, '#59646e', .15, -.12, w - .15, -.12, w, .14, 0, .14); rect(g, '#fff6d8', .1, .14, w - .2, .1);
}
