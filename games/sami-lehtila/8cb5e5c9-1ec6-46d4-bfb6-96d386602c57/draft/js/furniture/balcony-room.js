// balcony-room: the furniture drawn for it
import { line, place, poly, rect, ring, rnd, shade } from '../props.js';
import { CLAY, IRON, LEAF, POT } from '../rooms/balcony-room-plan.js';

const WOOD = '#a97c4a';
// ---- plants and pots; 0,0 is the middle of the foot
function pot(g, w, h, c = CLAY) {
  const a = w / 2, b = a * .72, rim = Math.min(.3, h * .28);
  poly(g, shade(c, -.28), -a * .92, -h + rim, a * .92, -h + rim, b, 0, -b, 0); poly(g, c, -a * .92, -h + rim, a * .3, -h + rim, b * .3, 0, -b, 0); poly(g, shade(c, .25), -a * .92, -h + rim, -a * .55, -h + rim, -b * .6, 0, -b, 0);
  rect(g, shade(c, -.2), -a, -h, w, rim); rect(g, shade(c, .12), -a, -h, w * .64, rim); rect(g, shade(c, .4), -a, -h, w, .05);
}
const leaf = (g, x, y, long, turn, c, wide = .26) => place(g, x, y, long, () => { poly(g, shade(c, -.25), 0, 0, wide, -.35, wide * .8, -.7, 0, -1); poly(g, c, 0, 0, -wide, -.35, -wide * .8, -.7, 0, -1); }, turn);
const PLANTS = {
  fern(g, c) { for (let i = 0; i < 9; i++) { const a = (i - 4) * .36; leaf(g, 0, 0, .95 - Math.abs(i - 4) * .05, a, i % 2 ? c : shade(c, .15), .13); } },
  tongue(g, c) { [-.32, .3, -.12, .14, 0].forEach((a, i) => leaf(g, a * .5, 0, 1 + i * .08, a, i % 2 ? c : shade(c, -.12), .13)); },
  bush(g, c) { for (const [x, y, r, k] of [[-.32, -.3, .32, -.15], [.32, -.32, .33, -.25], [0, -.58, .38, .08]]) place(g, x, y, 1, () => { poly(g, shade(c, k), ...ring(7, r, .3)); poly(g, shade(c, k + .18), -r * .9, -r * .2, -r * .3, -r * .9, r * .2, -r * .7, -r * .3, 0); }); },
  tulips(g, c) { [[-.28, .75, '#d9566b'], [.26, .7, '#e0a63e'], [0, .95, '#c9669c']].forEach(([x, h, f]) => { line(g, c, .05, x * .4, 0, x, -h); poly(g, f, x - .14, -h - .24, x - .05, -h - .16, x, -h - .28, x + .05, -h - .16, x + .14, -h - .24, x + .1, -h + .04, x - .1, -h + .04); leaf(g, x * .3, 0, .55, x * 2, c, .16); }); },
};
const potted = (g, x, y, size, kind, c, clay) => place(g, x, y, size, () => { place(g, 0, -.5, 1, () => PLANTS[kind](g, c)); pot(g, .7, .55, clay); });

// ---- the wall is glass from knee height to the ceiling, with a winter night behind it
export function glasshouse(g, w, h) {
  const low = 1.5;
  ['#26375c', '#2d416a', '#37507b', '#46638d'].forEach((c, i) => rect(g, c, 0, -h + i * (h - low) / 4, w, (h - low) / 4 + .02));
  place(g, 14.7, -9.2, 1, () => { poly(g, '#5b7299', ...ring(12, .95)); poly(g, '#efe6c4', ...ring(12, .66)); poly(g, '#d5caa4', .1, -.2, .34, -.1, .28, .16, .06, .1); });
  for (let i = 0; i < 26; i++) rect(g, '#dfe8f5', rnd(i) * w, -h + .4 + rnd(i + .5) * 5, .05, .05);
  poly(g, '#53698f', 0, -4.6, 3, -6, 5.4, -4.7, 8.6, -6.4, 12, -4.5, 15.6, -5.8, 20, -4.3, 20, 0, 0, 0); poly(g, '#8fa5c4', 1.9, -5.45, 3, -6, 4.1, -5.4, 3.2, -5.5, 2.7, -5.2); poly(g, '#8fa5c4', 7.4, -5.75, 8.6, -6.4, 9.8, -5.7, 8.8, -5.8, 8.2, -5.4); poly(g, '#8fa5c4', 14.6, -5.45, 15.6, -5.8, 17, -5.3, 15.7, -5.4);
  for (let i = 0; i < 15; i++) { const x = i * 1.42 + rnd(i * 3) * .6, k = .8 + rnd(i * 7) * .5; for (let j = 0; j < 3; j++) { const y = -2.2 - j * .55 * k, r = (.62 - j * .15) * k; poly(g, '#23364a', x - r, y, x, y - .9 * k, x + r, y); poly(g, '#a9bdd4', x - r * .5, y - .45 * k, x, y - .9 * k, x + r * .3, y - .55 * k, x, y - .5 * k); } }
  poly(g, '#b9c9dc', 0, -2.4, 4, -2.1, 9, -2.5, 14, -2.15, 20, -2.45, 20, 0, 0, 0);
  // light on the panes
  for (const x of [.8, 5.8, 10.8, 15.8]) poly(g, '#ffffff12', x, -low, x + 1.5, -low, x + 3.4, -h, x + 1.9, -h);
  // the iron frame: posts, a bar, fans of glass over it
  const n = 8, d = w / n, bar = 7.9;
  for (let i = 0; i < n; i++) { const m = (i + .5) * d, arch = []; for (let k = 0; k <= 8; k++) { const a = Math.PI * (1 + k / 8); arch.push(m + Math.cos(a) * d / 2, -bar + Math.sin(a) * 1.9); } line(g, IRON, .1, ...arch); line(g, IRON, .07, m, -bar, m, -bar - 1.9); for (const s of [-1, 1]) line(g, IRON, .06, m, -bar, m + s * d * .36, -bar - 1.32); line(g, IRON, .06, m, -bar, m, -low); }
  for (const y of [bar, 4.7]) { rect(g, shade(IRON, -.2), 0, -y, w, .16); rect(g, shade(IRON, .25), 0, -y, w, .05); }
  for (let i = 0; i <= n; i++) { rect(g, shade(IRON, -.2), i * d - .1, -h, .2, h); rect(g, shade(IRON, .25), i * d - .1, -h, .07, h); }
  rect(g, IRON, 0, -h, w, .35);
  // a low brick wall under it
  rect(g, '#6d4a40', 0, -low, w, low);
  for (let r = 0; r < 4; r++) for (let i = -1; i < 21; i++) { const x = i + (r % 2) * .5; rect(g, ['#8a5d4e', '#94685a', '#7f5547'][Math.floor(rnd(i * 5 + r) * 3)], Math.max(0, x + .03), -.28 - (r + 1) * .3 + .03, Math.min(w, x + 1) - Math.max(0, x + .03) - .03, .25); }
  rect(g, '#4d352e', 0, -.28, w, .28); rect(g, '#c9c0ac', 0, -low - .06, w, .2); rect(g, '#e6dfcd', 0, -low - .06, w, .07);
}
/** Snow falling behind the glass; it is drawn over the frame, so the flakes are small. */
export function snow(g, { w, h }, t) {
  for (let i = 0; i < 40; i++) {
    const y = (rnd(i) + t * (.045 + rnd(i + .3) * .04)) % 1, x = (rnd(i + .7) * w + Math.sin(t * .7 + i) * .4 + w) % w, r = .025 + rnd(i + .1) * .03;
    rect(g, '#dfe8f5b0', x - r, -h + y * h - r, r * 2, r * 2);
  }
}

// ---- what he climbs on
/** The potting bench: tools and seedlings on it, bags of soil under it. */
export function pottingBench(g, { w, h }) {
  for (const x of [.1, w - .28]) { rect(g, '#5e4327', x, -h, .18, h); rect(g, '#8a6438', x, -h, .07, h); }
  rect(g, '#5e4327', .1, -.62, w - .2, .14); rect(g, '#8a6438', .1, -.62, w - .2, .05);
  // a bag of soil, a stack of pots
  poly(g, '#6f5a86', .36, -.62, .3, -1.3, .46, -1.72, 1.12, -1.7, 1.24, -1.25, 1.18, -.62); poly(g, '#8e78a6', .36, -.62, .3, -1.3, .46, -1.72, .8, -1.71, .74, -.62); place(g, .78, -1.12, 1, () => leaf(g, 0, .2, .42, .2, '#7fb069', .3));
  for (let i = 0; i < 3; i++) place(g, 1.82, -.62 - i * .24, 1, () => pot(g, .72, .5));
  rect(g, '#6e4e2c', 0, -h + .1, w, .3); rect(g, '#8a6438', 0, -h + .1, w, .06); rect(g, WOOD, -.08, -h, w + .16, .14); rect(g, '#d9b57e', -.08, -h, w + .16, .05);
  for (const [x, c] of [[.7, '#b8513f'], [1.2, '#5b86a3']]) { line(g, '#8d9cab', .05, x, -h + .36, x, -h + .5); poly(g, c, x - .05, -h + .18, x + .05, -h + .18, x + .05, -h + .4, x - .05, -h + .4); poly(g, '#c3ccd4', x - .1, -h + .48, x + .1, -h + .48, x, -h + .82); }
  potted(g, w - .35, -h, .7, 'tulips', LEAF, '#5b86a3');
}
export function wateringCan(g) {
  const c = '#6a9bb5'; line(g, shade(c, -.25), .09, -.3, -.5, -.62, -.62, -.6, -.2, -.32, -.12); poly(g, shade(c, -.15), .26, -.2, .82, -.72, .9, -.62, .3, -.02); poly(g, shade(c, .2), .7, -.72, .92, -.86, 1.04, -.62, .88, -.54);
  poly(g, shade(c, -.2), -.34, 0, -.3, -.66, .3, -.66, .34, 0); poly(g, c, -.34, 0, -.3, -.66, .06, -.66, .08, 0); poly(g, shade(c, .3), -.34, 0, -.3, -.66, -.18, -.66, -.2, 0); line(g, shade(c, -.25), .07, -.24, -.66, -.1, -.92, .16, -.92, .26, -.66);
}
/** The flytrap's pot, gnawed bones about its foot. */
export function bigPot(g, { w, h }) {
  for (const [x, a] of [[-.35, .3], [w + .25, -.4], [w + .55, .5]]) place(g, x, -.09, 1, () => { rect(g, '#d8cba6', -.22, -.035, .44, .07); for (const d of [-1, 1]) for (const y of [-.05, .05]) place(g, d * .24, y, 1, () => poly(g, '#efe6cc', ...ring(6, .07))); }, a * .5);
  place(g, w / 2, 0, 1, () => {
    pot(g, w, h, '#b05c3a');
    for (let i = 0; i < 5; i++) { const x = -w * .36 + i * w * .18; poly(g, '#e0b070', x - .13, -.72, x, -.9, x + .13, -.72, x, -.54); }
    rect(g, '#7d3d25', -w * .43, -.48, w * .86, .06);
  });
}
export const cactusPot = (g, { w, h }) => place(g, w / 2, 0, 1, () => pot(g, w, h, '#4f86a0'));
/** The plant stand: iron legs, a board on each step, pots under and beside them. steps: [left end, height, width] */
export function stand(g, { h, steps }) {
  const metal = '#4c5f58';
  steps.forEach(([x, up, w], i) => {
    for (const d of [.08, w - .08]) { rect(g, metal, x + d - .05, -up, .1, up); rect(g, shade(metal, .3), x + d - .05, -up, .035, up); }
    if (i) for (const s of [-1, 1]) line(g, metal, .05, x + w / 2, -up + .3, x + w / 2 + s * .28, -up + .55, x + w / 2 + s * .12, -up + .8, x + w / 2, -up + .62);
    for (let y = 1.3; y < up; y += 1.3) rect(g, shade(metal, .1), x, -y, w, .08);
  });
  // the side board that stops the needles
  rect(g, '#6e4e2c', 0, -1.7, .2, .95); rect(g, '#a97c4a', 0, -1.7, .08, .95);
  potted(g, 1.8, 0, .95, 'bush', '#4f9a58', '#a3705a'); potted(g, 3.05, 0, 1, 'fern', '#5fae5c'); potted(g, .6, 0, .72, 'tongue', '#6fae7c', '#5b86a3');
  potted(g, 3.05, -1.3, .9, 'tulips', LEAF, '#8a6ea0'); potted(g, 3.05, -2.6, .85, 'bush', '#6fae5a');
  potted(g, 1.8, -1.3, .85, 'tongue', '#5fa06a', '#c99a4a');
  for (const [x, up, w] of steps) { rect(g, '#7d5a34', x - .05, -up, w + .1, .2); rect(g, '#d9b57e', x - .05, -up, w + .1, .07); }
}
/** A basket hung from the ceiling on three chains; drop: how far up the hook is. */
export function basket(g, { w, drop, bloom }, t) {
  const m = w / 2;
  for (const x of [.12, m, w - .12]) line(g, '#9aa88f', .05, x, 0, m, -drop + .5);
  rect(g, '#6f7d74', m - .05, -drop, .1, .55);
  // moss in a frame of wire
  poly(g, '#4d6b3c', .04, 0, w - .04, 0, w * .78, .62, w * .22, .62); poly(g, '#6b8f50', .04, 0, m, 0, m, .62, w * .22, .62); poly(g, '#88ab66', .04, 0, .45, 0, w * .36, .62, w * .22, .62);
  for (const x of [.3, .5, .7]) line(g, '#c9b98e', .035, w * x, .02, w * (.5 + (x - .5) * .6), .62); line(g, '#c9b98e', .035, w * .13, .32, w * .87, .32);
  // what hangs over its edge
  for (let i = 0; i < 7; i++) {
    const x = .1 + i * (w - .2) / 6, long = .55 + rnd(i * 3 + w * drop) * .75, s = Math.sin(t * 1.2 + i) * .05;
    line(g, '#3f7a45', .05, x, .06, x + s, .06 + long);
    for (let y = .2; y < long; y += .2) { const d = Math.round(y * 5) % 2 ? 1 : -1; poly(g, d > 0 ? '#5fae5c' : '#4a944e', x + s * y, y, x + d * .17, y + .02, x + d * .1, y + .15); }
    if (i % 2) place(g, x + s, .1 + long, 1, () => { poly(g, bloom, ...ring(5, .13, t * .1)); poly(g, '#f3dc9a', ...ring(5, .05)); });
  }
  rect(g, '#8a6438', -.04, 0, w + .08, .16); rect(g, '#d9b57e', -.04, 0, w + .08, .06);
}
/** A shelf on curled iron brackets. things: [kind, x, size, colour, pot] */
export function shelf(g, { w, things = [] }) {
  for (const [x, d] of [[.35, 1], [w - .35, -1]]) { line(g, '#4c5f58', .08, x, .1, x, .8, x + d * .1, .82); line(g, '#4c5f58', .06, x, .7, x + d * .3, .5, x + d * .42, .16); }
  for (const [kind, x, size, c = LEAF, clay] of things) potted(g, x, 0, size, kind, c, clay);
  rect(g, '#7d5a34', 0, 0, w, .2); rect(g, '#d9b57e', -.04, 0, w + .08, .07);
}
/** The box the snapdragons grow in: he walks on its edge. */
export function flowerBox(g, { w }) {
  for (const x of [.5, w - .5]) { line(g, '#4c5f58', .1, x, .7, x, 1.3); line(g, '#4c5f58', .07, x, 1.25, x + .45, .7); }
  poly(g, '#3d5f72', 0, 0, w, 0, w - .16, .78, .16, .78); poly(g, '#557f95', 0, 0, w * .7, 0, w * .66, .78, .16, .78);
  for (let x = .45; x < w - .3; x += .6) poly(g, '#8fb3c4', x - .12, .42, x, .26, x + .12, .42, x, .58);
  for (let i = 0; i < 16; i++) { const x = .15 + i * (w - .3) / 15; poly(g, i % 2 ? '#4a944e' : '#5fae5c', x - .14, .06, x + (i % 3 - 1) * .06, -.22, x + .14, .06); }
  rect(g, '#6d98ad', -.05, 0, w + .1, .13); rect(g, '#a9c9d6', -.05, 0, w + .1, .05);
}
export function palm(g, _, t) {
  for (let i = 0; i < 8; i++) { const y = -.8 - i * .42, x = Math.sin(i * .25) * .22; poly(g, i % 2 ? '#8a6a48' : '#9c7a54', x - .17, y, x + .17, y, x + .22, y - .44, x - .22, y - .44); }
  const top = -4.2;
  for (let i = 0; i < 9; i++) {
    const a = -2.75 + i * .59 + Math.sin(t * .8 + i) * .03, dx = Math.cos(a), dy = Math.sin(a), n = 6;
    for (let k = 1; k <= n; k++) { const f = k / n, x = .3 + dx * 1.5 * f, y = top + dy * .9 * f + f * f * .75; for (const s of [-1, 1]) poly(g, s < 0 ? '#5a9a5c' : '#417d4a', x, y, x + dx * .22 - dy * s * .1, y + s * .34 * (1.1 - f * .5) + .08, x + dx * .32, y + .06); }
  }
  pot(g, 1.1, .9, '#8a6ea0');
}
