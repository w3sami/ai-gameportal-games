// toilet: the furniture drawn for it
import { line, poly, rect, ring, rnd, shade } from '../props.js';
import { CHINA, POTS, TAU, WOOD, duckAt } from '../rooms/toilet-plan.js';

const BRASS = '#c9963c';
const MARBLE = '#c9b9b4';
// a cistern high on the wall, its flush pipe down to the pot and its chain
export function tank(g, { n }, t) {
  const m = .85, d = duckAt(t), near = d.phase === 'swim' && Math.abs(d.x - POTS[n]) < .1 && d.up > 2.4 && d.up < 4.6;
  rect(g, shade(BRASS, -.25), m - .13, 1, .26, 1.9); rect(g, shade(BRASS, .15), m - .13, 1, .09, 1.9);
  rect(g, shade(BRASS, -.25), m - .13, -2.5, .26, 2.5); rect(g, shade(BRASS, .15), m - .13, -2.5, .09, 2.5);
  for (const y of [1.55, -.6, -2.2]) { rect(g, shade(BRASS, -.4), m - .19, y, .38, .12); rect(g, shade(BRASS, .35), m - .19, y, .14, .12); }
  if (near) g.translate(Math.sin(t * 70) * .04, 0);
  for (const x of [.2, 1.36]) poly(g, '#4b4f57', x, .98, x + .14, .98, x + .14, 1.3, x + .04, 1.3);
  poly(g, shade(CHINA, -.28), 0, .12, 1.7, .12, 1.58, 1.02, .12, 1.02); poly(g, CHINA, 0, .12, 1.02, .12, .92, 1.02, .12, 1.02);
  poly(g, shade(CHINA, .5), .1, .24, .3, .24, .34, .86, .19, .86);
  poly(g, '#6f8fb5', .85, .32, 1.1, .56, .85, .8, .6, .56); poly(g, CHINA, .85, .42, 1, .56, .85, .7, .7, .56);
  rect(g, shade(WOOD, -.15), -.07, 0, 1.84, .16); rect(g, shade(WOOD, .35), -.07, 0, 1.84, .06);
  const pull = d.pot === n && d.phase === 'peek' ? Math.abs(Math.sin(t * 22)) * .14 : 0, sway = Math.sin(t * 1.7 + n) * .04;
  line(g, shade(BRASS, -.2), .07, 1.45, .2, 1.98, .2); for (let i = 0; i < 9; i++) rect(g, shade(BRASS, i % 2 ? .3 : -.15), 1.92 + sway * i / 5, .22 + i * .15 + pull, .07, .13);
  poly(g, shade(CHINA, -.15), 1.9 + sway * 1.8, 1.57 + pull, 2.02 + sway * 1.8, 1.57 + pull, 2.08 + sway * 1.8, 1.86 + pull, 1.96 + sway * 1.8, 1.96 + pull, 1.84 + sway * 1.8, 1.86 + pull);
}
// the shared pipe, thick enough to walk on
export function mainPipe(g, { w }) {
  for (const x of [.9, w / 2 - 1.3, w / 2 + 1.3, w - .9]) { rect(g, '#4b4f57', x - .05, -.12, .1, .66); rect(g, '#4b4f57', x - .16, .46, .32, .1); }
  rect(g, shade(BRASS, -.35), 0, 0, w, .4); rect(g, BRASS, 0, 0, w, .27); rect(g, shade(BRASS, .4), 0, .03, w, .08);
  for (const x of [0, w - .26]) { rect(g, shade(BRASS, -.45), x, -.08, .26, .56); rect(g, shade(BRASS, .1), x, -.08, .1, .56); }
  for (const p of POTS) { const x = p - 6.4; rect(g, shade(BRASS, -.4), x - .3, -.03, .6, .46); rect(g, shade(BRASS, .05), x - .3, -.03, .24, .46); rect(g, shade(BRASS, .5), x - .3, -.03, .6, .06); }
  // a valve
  g.save(); g.translate(1.95, -.3); poly(g, '#a8403c', ...ring(8, .3)); poly(g, '#6d2b2b', ...ring(8, .17)); rect(g, '#a8403c', -.26, -.04, .52, .08); rect(g, '#a8403c', -.04, -.26, .08, .52); g.restore(); rect(g, shade(BRASS, -.3), 1.89, -.06, .12, .1);
}

// ---- the rest of the furniture
// tiles from the floor to the rail, with a band of dark ones and a wet patch
export function tiles(g, { w, seed }) {
  rect(g, '#5f8078', 0, -2.8, w, 2.55);
  for (let r = 0; r < 5; r++) for (let i = 0; i < w * 2; i++) { const n = seed + r * 41 + i * 1.7, y = -2.76 + r * .5, band = r === 0; rect(g, band ? (i % 2 ? '#2f4a4c' : '#b9a56c') : shade('#87a79c', (rnd(n) - .5) * .13), i / 2 + .025, y, .45, band ? .43 : .45); if (!band && rnd(n + 3) < .16) poly(g, '#a9c3b9', i / 2 + .07, y + .05, i / 2 + .3, y + .05, i / 2 + .07, y + .3); }
}
export function puddle(g, { w }) { poly(g, '#86aebc', 0, .1, .3, .03, w - .5, .02, w, .11, w - .4, .2, .5, .21); poly(g, '#b5d3da', .4, .1, .6, .06, w * .5, .06, w * .4, .1); }
// low walls between the pots, on brass feet
export function stall(g, { h, seed }) {
  rect(g, shade(BRASS, -.2), -.06, -.3, .12, .3);
  rect(g, '#4a5f63', -.13, -h, .26, h - .28); rect(g, '#6f888b', -.13, -h, .1, h - .28); rect(g, shade(WOOD, .1), -.18, -h - .06, .36, .12); g.save(); g.translate(0, -h - .18); poly(g, BRASS, ...ring(8, .14)); poly(g, shade(BRASS, .5), -.09, -.02, -.03, -.1, .04, -.08, -.02, .02); g.restore();
  if (seed) { poly(g, '#d9d4e4', -.2, -h - .1, .2, -h - .08, .24, -h + .5, .16, -h + 1.1, .22, -h + 1.5, -.02, -h + 1.42, -.06, -h + .8, -.2, -h + .3); poly(g, '#f1eef6', -.2, -h - .1, .02, -h - .09, .04, -h + .6, .02, -h + 1.4, -.06, -h + .8, -.2, -h + .3); for (const y of [.35, .85]) line(g, '#aaa3bd', .025, -.14, -h + y, .2, -h + y + .03); }
}
// a marble top with two bowls hanging under it
export function basins(g, { w, h }, t) {
  for (const x of [.22, w - .34]) { rect(g, shade(BRASS, -.25), x, -h, .12, h); rect(g, shade(BRASS, .25), x, -h, .05, h); }
  rect(g, shade(BRASS, -.2), .22, -.55, w - .44, .08);
  for (const x of [.85, w - .85]) {
    line(g, shade(BRASS, -.1), .1, x, -h + .8, x, -.72, x + .2, -.6, x + .3, -.75, x + .3, -h + .9);
    poly(g, shade(CHINA, -.26), x - .58, -h + .15, x + .58, -h + .15, x + .44, -h + .62, x + .16, -h + .82, x - .16, -h + .82, x - .44, -h + .62); poly(g, CHINA, x - .58, -h + .15, x + .18, -h + .15, x + .08, -h + .82, x - .16, -h + .82, x - .44, -h + .62);
    poly(g, shade(CHINA, .55), x - .46, -h + .24, x - .3, -h + .24, x - .22, -h + .62, x - .36, -h + .55);
    line(g, shade(BRASS, -.1), .09, x, -h, x, -h - .42, x + .1, -h - .52, x + .26, -h - .5, x + .3, -h - .36); for (const d of [-.2, .02]) { rect(g, BRASS, x + d, -h - .14, .16, .06); }
    const a = (t * .8 + x) % 1; if (a < .5) poly(g, '#9fd4e6', x + .3, -h - .34 + a * .56, x + .34, -h - .26 + a * .56, x + .26, -h - .26 + a * .56);
  }
  rect(g, shade(MARBLE, -.25), -.08, -h, w + .16, .2); rect(g, shade(MARBLE, .3), -.08, -h, w + .16, .08); for (const x of [.5, 1.5, 2.3]) line(g, shade(MARBLE, -.4), .025, x, -h + .19, x + .12, -h + .12, x + .3, -h + .1);
  poly(g, '#b06a8f', w / 2 - .16, -h, w / 2 + .16, -h, w / 2 + .1, -h - .2, w / 2 - .1, -h - .2); // soap
}
// mirror doors, a kiss on one of them, and a shelf-like top
export function cabinet(g, { w, h }) {
  rect(g, shade(WOOD, -.35), 0, -h, w, h); rect(g, shade(WOOD, .05), 0, -h, .08, h);
  const d = (w - .16) / 3;
  for (let i = 0; i < 3; i++) {
    const x = .08 + i * d; rect(g, WOOD, x + .02, -h + .2, d - .04, h - .28); rect(g, '#7fa6b2', x + .1, -h + .28, d - .2, h - .44);
    poly(g, '#b8d6dc', x + .1, -h + .8, x + .1 + d * .5, -h + .28, x + .1 + d * .72, -h + .28, x + .1, -h + 1.1); poly(g, '#a4c6ce', x + d - .1, -h + .7, x + d - .1, -h + .95, x + .3, -.16, x + .12, -.16);
    rect(g, BRASS, x + (i ? .03 : d - .08), -h * .5, .05, .22);
  }
  g.save(); g.translate(w * .5, -h * .4); g.rotate(-.25); poly(g, '#c2344c', -.24, 0, -.1, -.14, 0, -.08, .1, -.14, .24, 0, .1, .15, -.1, .15); poly(g, '#7fa6b2', -.13, .01, 0, -.03, .13, .01, 0, .05); g.restore();
  rect(g, shade(WOOD, -.1), -.08, -h, w + .16, .18); rect(g, shade(WOOD, .4), -.08, -h, w + .16, .07);
}
export function urinal(g, { w, h, hat }) {
  const m = w / 2;
  rect(g, shade(BRASS, -.2), m - .06, -.55, .12, .55); rect(g, shade(BRASS, -.35), m - .12, -.1, .24, .1);
  poly(g, shade(CHINA, -.26), .04, -h + .1, w - .04, -h + .1, w - .02, -1.1, w - .14, -.66, m + .16, -.45, m - .16, -.45, .14, -.66, .02, -1.1); poly(g, CHINA, .04, -h + .1, m + .08, -h + .1, m, -.45, m - .16, -.45, .14, -.66, .02, -1.1);
  poly(g, shade(CHINA, -.5), .2, -h + .46, m, -h + .3, w - .2, -h + .46, w - .16, -1.12, .16, -1.12); poly(g, shade(CHINA, -.34), .2, -h + .46, m, -h + .3, m - .04, -1.12, .16, -1.12);
  poly(g, shade(CHINA, .5), 0, -1.16, w, -1.16, w - .07, -.96, .07, -.96); for (const x of [-.09, 0, .09]) rect(g, '#4b4f57', m + x - .02, -1.3, .04, .04);
  rect(g, shade(CHINA, -.1), -.04, -h, w + .08, .17); rect(g, shade(CHINA, .65), -.04, -h, w + .08, .07);
  if (hat) { poly(g, '#b0457f', .16, -1.14, .74, -1.2, .56, -1.84); poly(g, '#d777a8', .16, -1.14, .42, -1.17, .56, -1.84); for (const [x, y] of [[.42, -1.34], [.56, -1.5]]) rect(g, '#d9b45a', x, y, .08, .08); }
}
/** The remote control in the middle one, its batteries leaking, and a shine out of the bowl that tells of it. 0,0 is the floor under it.
 *  In the row and in a thought (carried.js) there is no trash to tell of, and it is drawn without the shine. */
export function remote(g, t, got, trash) {
  if (got) return;
  const LIP = -1.14, pulse = .5 + .5 * Math.sin(t * 2.4), drip = (t * .5) % 1, shines = !!trash?.of;
  // the shine: rays that turn slowly, and a halo
  if (shines) {
  g.save(); g.translate(0, LIP - .35);
  for (const [r, a] of [[1.15, .1], [.85, .14], [.55, .2]]) { g.save(); g.globalAlpha *= a * (.6 + pulse * .7); poly(g, '#ffe27a', ...ring(18, r * (1 + pulse * .08))); g.restore(); }
  g.globalAlpha *= .22 + pulse * .2; g.rotate(t * .25);
  for (let i = 0; i < 8; i++) { g.rotate(TAU / 8); poly(g, '#fff3b0', -.05, -.3, .05, -.3, .16, i % 2 ? -1.35 : -1.05, -.16, i % 2 ? -1.35 : -1.05); }
  g.restore();
  }
  // it stands in the bowl, whose lip hides its lower end
  g.save(); g.beginPath(); g.rect(-1, LIP - 2, 2, 2); g.clip(); g.translate(0, LIP + .2 - Math.abs(Math.sin(t * 2.4)) * .04); g.rotate(.2);
  poly(g, '#15171f', -.24, 0, .24, 0, .24, -1.02, -.24, -1.02); poly(g, '#4a5068', -.2, 0, .13, 0, .13, -.98, -.2, -.98); rect(g, '#ff3b46', -.14, -.92, .13, .11);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 2; i++) rect(g, ['#ffd24a', '#7df0c0', '#ffffff'][r], -.14 + i * .16, -.72 + r * .16, .1, .09);
  g.restore();
  poly(g, '#9be23c', .1, LIP, .34, LIP, .3, LIP + .16, .24, LIP + .1, .18, LIP + .24, .13, LIP + .1); if (drip < .7) poly(g, '#9be23c', ...ring(6, .05).map((v, i) => v + (i % 2 ? LIP + .24 + drip * 1.2 : .18)));
  // glints that go up from it
  if (shines) for (let i = 0; i < 3; i++) { const k = (t * .45 + i / 3) % 1, x = Math.sin(i * 2.6 + 1) * .5, y = LIP - .5 - k * 1.1, r = .13 * Math.sin(k * Math.PI); poly(g, '#ffffff', x, y - r, x + r * .3, y - r * .3, x + r, y, x + r * .3, y + r * .3, x, y + r, x - r * .3, y + r * .3, x - r, y, x - r * .3, y - r * .3); }
}
const paperRoll = (g, x, y) => { g.save(); g.translate(x, y - .25); poly(g, '#a8a3b4', ...ring(10, .25)); poly(g, '#e6e2ee', ...ring(10, .22)); poly(g, '#b98a5a', ...ring(8, .1)); poly(g, '#4a3222', ...ring(8, .065)); g.restore(); };
/** A shelf with a pile of spare paper; `rolls` is how many lie side by side at the bottom. */
export function paperShelf(g, { w, rolls, at = .2 }) {
  for (const x of [.28, w - .28]) { rect(g, shade(BRASS, -.25), x - .04, 0, .08, .55); poly(g, shade(BRASS, -.1), x - .04, .55, x + .04, .55, x + .3, .14, x + .2, .14); }
  for (let r = 0; r < rolls; r++) for (let i = 0; i < rolls - r; i++) paperRoll(g, at + .25 + i * .5 + r * .25, -r * .43);
  rect(g, shade(MARBLE, -.3), 0, 0, w, .18); rect(g, shade(MARBLE, .3), -.05, 0, w + .1, .08);
}
// folded towels and a bottle of scent
export function towelShelf(g, { w }) {
  for (const x of [.28, w - .28]) { rect(g, shade(BRASS, -.25), x - .04, 0, .08, .55); poly(g, shade(BRASS, -.1), x - .04, .55, x + .04, .55, x + .3, .14, x + .2, .14); }
  ['#9a5f74', '#d0b98c', '#5f8f8a', '#c9c3cf'].forEach((c, i) => { const x = 1.12 + (i % 2) * .05, y = -.24 * (i + 1); rect(g, shade(c, -.2), x, y, .85, .23); rect(g, c, x, y, .6, .23); rect(g, shade(c, .35), x, y, .85, .05); rect(g, shade(c, -.4), x, y + .11, .85, .02); });
  for (const [x, c, k] of [[2.2, '#7f6fae', .5]]) { poly(g, shade(c, -.2), x - .13, 0, x - .18, -k + .1, x - .07, -k, x + .07, -k, x + .18, -k + .1, x + .13, 0); poly(g, shade(c, .3), x - .13, 0, x - .18, -k + .1, x - .07, -k, x - .01, -k, x - .03, 0); rect(g, BRASS, x - .06, -k - .16, .12, .16); }
  rect(g, shade(MARBLE, -.3), 0, 0, w, .18); rect(g, shade(MARBLE, .3), -.05, 0, w + .1, .08);
}
// the founder of the house's bath, crowned, in a gilded frame
export function ancestor(g) {
  poly(g, shade(BRASS, -.25), ...ring(10, 1.2)); poly(g, shade(BRASS, .25), ...ring(10, 1.12)); poly(g, shade(BRASS, -.35), ...ring(10, .96)); poly(g, '#3f5a52', ...ring(10, .9)); poly(g, '#4f6e64', -.73, .53, -.9, 0, -.73, -.53, -.28, -.86, .1, -.88, -.3, .84);
  poly(g, '#8a3f4c', -.52, .73, -.42, .3, -.1, .12, .34, .16, .5, .4, .52, .73, .28, .86, -.28, .86); poly(g, '#efe6d2', -.36, .28, -.1, .1, .34, .14, .44, .3, .2, .4, -.1, .4);
  poly(g, '#d9b13a', -.26, .24, -.36, -.12, -.2, -.42, .12, -.46, .32, -.24, .26, .22, .04, .32); poly(g, '#f0d47a', -.26, .24, -.36, -.12, -.2, -.42, .12, -.46, -.08, -.1, -.04, .28);
  poly(g, '#d07a3a', .2, -.16, .62, -.08, .56, .06, .2, .06); rect(g, '#2a2230', -.17, -.19, .09, .11); poly(g, '#d9b45a', ...ring(8, .13).map((v, i) => v + (i % 2 ? -.14 : .08))); poly(g, '#dfe9ea', ...ring(8, .09).map((v, i) => v + (i % 2 ? -.14 : .08))); rect(g, '#2a2230', .05, -.18, .07, .09); line(g, '#d9b45a', .03, .02, -.03, -.04, .16, .06, .34);
  poly(g, '#e0b94e', -.24, -.42, -.32, -.72, -.14, -.58, -.02, -.78, .08, -.6, .26, -.74, .18, -.44);
}
// a swimming ring somebody hung up to dry
export function swimRing(g) {
  const at = (r, a) => [Math.cos(a) * r, Math.sin(a) * r];
  rect(g, shade(BRASS, -.2), -.05, -.78, .1, .2);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, b = a + TAU / 12 + .01, c = i % 3 ? '#e8e2da' : '#c4574a'; poly(g, shade(c, a > 5 || a < 2 ? -.22 : -.05), ...at(.72, a), ...at(.72, b), ...at(.36, b), ...at(.36, a)); poly(g, shade(c, a > 3 && a < 5.5 ? .4 : .1), ...at(.62, a), ...at(.62, b), ...at(.5, b), ...at(.5, a)); }
}
// frosted glass, with the night behind it
export function pane(g) {
  poly(g, shade(WOOD, -.2), ...ring(8, 1.08, Math.PI / 8)); poly(g, shade(WOOD, .3), ...ring(8, 1, Math.PI / 8)); poly(g, '#3f5f86', ...ring(8, .84, Math.PI / 8));
  poly(g, '#5d80a6', -.78, .3, -.32, -.78, .3, -.78, -.6, .56); poly(g, '#e8e0b0', ...ring(8, .2).map((v, i) => v + (i % 2 ? -.3 : .36)));
  rect(g, shade(WOOD, .1), -.05, -.9, .1, 1.8); rect(g, shade(WOOD, .1), -.9, -.05, 1.8, .1);
}
export function reel(g) { rect(g, '#4b4f57', -.06, -1.5, .12, 1.1); poly(g, shade(BRASS, -.2), -.1, -.5, .1, -.5, .42, .06, .3, .1, 0, -.3, -.3, .1, -.42, .06); poly(g, shade(BRASS, .3), -.1, -.5, .0, -.5, -.3, .1, -.42, .06); }
export function hook(g) { poly(g, shade(BRASS, -.2), -.34, -.34, .34, -.34, .2, -.12, -.2, -.12); rect(g, shade(BRASS, .2), -.06, -.16, .12, .2); }
