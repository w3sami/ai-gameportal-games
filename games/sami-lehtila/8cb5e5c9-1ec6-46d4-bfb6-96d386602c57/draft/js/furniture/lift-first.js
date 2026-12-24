// lift-first: the furniture drawn for it
import { line, place, poly, rect, ring, rnd, shade } from '../props.js';
import { BRASS, CASE, PLASTER, TAU, facet } from '../rooms/lift-first-plan.js';

const MARBLE = '#cfc6b8', WOOD = '#7a4428', VELVET = '#a3243c';
const ball = (g, c, x, y, r, n = 8) => { g.save(); g.translate(x, y); poly(g, c, ...ring(n, r, .2)); poly(g, shade(c, .4), ...ring(n, r * .5, .2).map((v) => v - r * .25)); g.restore(); };

// ---- the lift: bricks, rails and cables in the shaft, a marble pilaster and a
// folded gate on either side. 0,0 is the shaft's left edge on the floor
export function shaft(g, { w, h }) {
  rect(g, '#6b4a42', 0, -h, w, h);
  for (let r = 0; r < h / .42; r++) for (let i = -1; i < 4; i++) { const x = Math.max(0, i * .9 + (r % 2) * .45), e = Math.min(w, i * .9 + (r % 2) * .45 + .84), n = r * 7 + i; if (e > x) rect(g, shade('#8a5f52', (rnd(n) - .5) * .3), x, -h + r * .42, e - x, .36); }
  for (const x of [.5, w - .62]) { rect(g, '#59626a', x, -h, .12, h); rect(g, '#aab4bd', x, -h, .045, h); for (let y = -h + .6; y < -.2; y += 1.7) rect(g, '#3f474e', x - .08, y, .28, .14); }
  for (const x of [w / 2 - .22, w / 2 - .06, w / 2 + .1]) { rect(g, '#2f353b', x, -h, .07, h); rect(g, '#87919a', x, -h, .02, h); }
  // the gate, folded away
  for (const d of [-1, 1]) {
    const x0 = d < 0 ? .03 : w - .37;
    for (let k = 0; k < 3; k++) { rect(g, shade(BRASS, -.3), x0 + k * .13, -3.5, .07, 3.5); rect(g, shade(BRASS, .25), x0 + k * .13, -3.5, .025, 3.5); }
    for (let y = -3.4; y < -.2; y += .42) for (const s of [0, 1]) line(g, shade(BRASS, s ? .1 : -.2), .035, x0, y + s * .4, x0 + .33, y + (1 - s) * .4);
  }
}
export function pilaster(g, { h, w, button }, t, done) {
  rect(g, shade(MARBLE, -.12), 0, -h, w, h); rect(g, shade(MARBLE, .3), 0, -h, .1, h); rect(g, shade(MARBLE, -.4), w - .07, -h, .07, h); for (const x of [.16, .25]) rect(g, shade(MARBLE, -.35), x, -h + 1, .035, h - 1.9);
  facet(g, MARBLE, -.08, -.5, w + .16, .5, .05); facet(g, MARBLE, -.08, -h + .3, w + .16, .42, .05); rect(g, BRASS, -.08, -h + .72, w + .16, .07);
  if (!button) return;
  facet(g, BRASS, .02, -1.95, w - .04, .72, .04);
  const blink = done?.has('power') && Math.sin(t * 2.4) > .3;
  poly(g, blink ? '#ffe9a8' : '#5a3a20', w / 2 - .1, -1.65, w / 2 + .1, -1.65, w / 2, -1.83); poly(g, '#5a3a20', w / 2 - .1, -1.52, w / 2 + .1, -1.52, w / 2, -1.34);
}
/** The dial that tells where the lift is; its needle has got stuck and twitches. */
export function dial(g, f, t) {
  g.scale(.88, .88);
  const at = (a, r) => [-Math.cos(a) * r, -Math.sin(a) * r], arc = (r) => Array.from({ length: 11 }, (_, i) => at(i / 10 * Math.PI, r)).flat();
  poly(g, shade(BRASS, -.35), -1.08, .16, ...arc(1.08), 1.08, .16); poly(g, BRASS, -1, .1, ...arc(1), 1, .1); poly(g, '#f1e8d2', ...arc(.84)); poly(g, '#dccfb2', 0, 0, ...Array.from({ length: 6 }, (_, i) => at(Math.PI * (.5 + i / 10), .84)).flat());
  for (let i = 0; i < 4; i++) { const a = Math.PI * (.14 + i * .24); ball(g, i === 2 ? '#c33a3a' : '#5a3a28', ...at(a, .66), .075); }
  const a = Math.PI * (.38 + Math.max(0, Math.sin(t * 1.3)) * Math.sin(t * 31) * .025); line(g, '#3a2420', .06, 0, 0, ...at(a, .58)); ball(g, shade(BRASS, -.1), 0, 0, .13);
}

// ---- the two rails the lift boy's case climbs along
export function rails(g) {
  const h = CASE.top;
  // boards behind them, close together, so that nobody takes it for a ladder
  rect(g, shade(WOOD, -.3), -.6, -h, 1.2, h); for (const x of [-.52, -.16, .2]) { rect(g, shade(WOOD, -.1), x, -h, .32, h); rect(g, shade(WOOD, .08), x, -h, .05, h); }
  for (const x of [-.66, .54]) { rect(g, shade(WOOD, -.35), x - .05, -h, .22, h); rect(g, shade(BRASS, -.25), x, -h, .12, h); rect(g, shade(BRASS, .3), x, -h, .04, h); }
  poly(g, WOOD, -.95, -h - .5, 1.52, -h - .5, 1.44, -h + .35, -.85, -h + .35); poly(g, shade(WOOD, .22), -.95, -h - .5, 1.52, -h - .5, 1.48, -h - .4, -.89, -h - .4);
}

// ---- the cabinet: drawers below, treasures under glass above
export function cabinet(g, { w, h }) {
  const low = 1.05, top = -h + .2;
  for (const x of [.08, w - .28]) poly(g, shade(WOOD, -.4), x, -.2, x + .2, -.2, x + .15, 0, x + .05, 0);
  facet(g, WOOD, 0, -low, w, low - .18);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 2; i++) { const x = .1 + i * (w - .1) / 2, y = -low + .1 + r * .36, k = (w - .1) / 2 - .1; facet(g, shade(WOOD, .1), x, y, k, .3, .03); rect(g, BRASS, x + k / 2 - .13, y + .1, .26, .1); rect(g, '#f1e8d2', x + k / 2 - .1, y + .115, .2, .05); }
  rect(g, '#3d2230', .1, top, w - .2, h - low - .2); poly(g, '#57313f', .1, top, w - .1, top, .1, -low);
  // under glass: a skull that kept its shades on, and the first bottle, on cushions
  const cushion = (x) => { poly(g, shade(VELVET, -.25), x - .45, -low, x - .38, -low - .24, x + .38, -low - .24, x + .45, -low); poly(g, VELVET, x - .45, -low, x - .38, -low - .24, x + .1, -low - .24, x, -low); ball(g, BRASS, x - .42, -low - .05, .05); ball(g, BRASS, x + .42, -low - .05, .05); };
  cushion(.6); cushion(1.56);
  place(g, .6, -low - .22, 1.05, () => {
    poly(g, '#b9a884', -.17, 0, -.19, -.16, -.32, -.3, -.3, -.62, -.12, -.76, .16, -.76, .32, -.6, .32, -.3, .2, -.16, .18, 0); poly(g, '#ece0c4', -.17, 0, -.19, -.16, -.32, -.3, -.3, -.62, -.12, -.76, .06, -.76, .04, -.2, .02, 0);
    poly(g, '#23253a', -.3, -.5, .32, -.5, .28, -.28, .08, -.28, .02, -.4, -.05, -.28, -.25, -.28); poly(g, '#7388b8', -.24, -.47, -.12, -.47, -.18, -.33, -.22, -.33); poly(g, '#3a2a28', 0, -.25, .05, -.16, -.05, -.16); for (let i = -2; i < 3; i++) rect(g, '#4a3a34', i * .065 - .01, -.1, .02, .1);
  });
  place(g, 1.56, -low - .2, 1, () => { poly(g, '#3f6b4a', -.15, 0, -.2, -.38, -.07, -.58, -.07, -.86, .07, -.86, .07, -.58, .2, -.38, .15, 0); poly(g, '#79a883', -.15, 0, -.2, -.38, -.07, -.58, -.07, -.86, -.01, -.86, -.02, -.5, -.06, 0); poly(g, '#d8c79a', -.17, -.34, .17, -.34, .15, -.1, -.16, -.1); poly(g, '#8a5a38', -.06, -.86, .06, -.86, .05, -.97, -.05, -.97); line(g, '#e8e2d6', .02, -.2, -.38, -.34, -.5, -.36, -.2, -.45, -.12); });
  poly(g, '#dff0f52c', .1, top, w - .1, top, w - .1, -low, .1, -low); for (const [x, k] of [[.35, .3], [.85, .1], [1.45, .22]]) poly(g, '#ffffff40', x + .4, top, x + .4 + k, top, x + k - .1, -low, x - .1, -low);
  for (const x of [0, w - .1]) { rect(g, shade(BRASS, -.25), x, top, .1, h - low - .2); rect(g, shade(BRASS, .3), x, top, .04, h - low - .2); }
  rect(g, BRASS, 0, -low - .04, w, .07); facet(g, WOOD, -.08, -h, w + .16, .24, .05); rect(g, shade(WOOD, .5), -.08, -h, w + .16, .05);
}

// ---- marble shelves with what is shown on them
const SHOWN = {
  mask(g) { poly(g, shade(BRASS, -.3), -.3, 0, -.4, -.5, -.36, -1, 0, -1.16, .36, -1, .4, -.5, .3, 0); poly(g, '#3f6f9a', -.36, -.06, -.42, -.55, -.34, -1.02, -.2, -.9, -.22, -.1); poly(g, '#2f5478', .36, -.06, .42, -.55, .34, -1.02, .2, -.9, .22, -.1); for (const y of [-.25, -.48, -.7]) { rect(g, BRASS, -.4, y, .2, .07); rect(g, BRASS, .2, y, .2, .07); } poly(g, BRASS, -.21, -.9, .21, -.9, .22, -.36, .1, -.18, -.1, -.18, -.22, -.36); poly(g, shade(BRASS, .4), -.21, -.9, 0, -.9, 0, -.18, -.1, -.18, -.22, -.36); for (const d of [-1, 1]) { rect(g, '#2a2230', d * .1 - .06, -.67, .12, .06); line(g, '#2a2230', .025, d * .04, -.76, d * .18, -.76); } rect(g, '#7a3f22', -.07, -.36, .14, .03); rect(g, '#3f6f9a', -.045, -.2, .09, .2); poly(g, BRASS, -.05, -1.1, .05, -1.1, .07, -1.3, 0, -1.36, -.05, -1.28); },
  cat(g) { poly(g, '#23262f', -.22, 0, -.24, -.4, -.12, -.72, .1, -.76, .22, -.42, .26, 0); poly(g, '#4b5160', -.22, 0, -.24, -.4, -.12, -.72, -.02, -.74, -.06, 0); poly(g, '#23262f', -.16, -.72, -.17, -1.12, -.07, -.98, .07, -.98, .17, -1.12, .16, -.72, 0, -.62); poly(g, '#4b5160', -.16, -.72, -.17, -1.12, -.07, -.98, 0, -.98, 0, -.62); rect(g, BRASS, -.15, -.66, .3, .08); for (const d of [-1, 1]) rect(g, '#d9c25a', d * .075 - .03, -.87, .06, .035); line(g, '#23262f', .07, .22, -.05, .38, -.08, .4, -.25); },
  amphora(g) { for (const d of [-1, 1]) line(g, '#8a4526', .06, d * .1, -.95, d * .34, -.9, d * .28, -.6); poly(g, '#8a4526', -.12, 0, -.34, -.5, -.26, -.72, -.1, -.82, -.14, -1.05, .14, -1.05, .1, -.82, .26, -.72, .34, -.5, .12, 0); poly(g, '#c4683a', -.12, 0, -.34, -.5, -.26, -.72, -.1, -.82, -.14, -1.05, 0, -1.05, 0, 0); poly(g, '#2a1d22', -.34, -.52, .34, -.52, .3, -.4, -.3, -.4); for (let x = -.24; x < .25; x += .12) poly(g, '#e0a070', x - .04, -.42, x, -.5, x + .04, -.42); },
  shell(g) { place(g, 0, -.4, 1, () => { poly(g, '#8a7a66', ...ring(12, .4)); poly(g, '#b8a68c', ...ring(12, .36).map((v) => v - .02)); const p = []; for (let i = 0; i < 26; i++) { const r = .36 * (1 - i / 27); p.push(Math.cos(i * .55) * r, Math.sin(i * .55) * r); } g.lineJoin = 'round'; line(g, '#6b5a48', .045, ...p); for (let i = 0; i < 12; i++) line(g, '#8a7a66', .025, Math.cos(i * TAU / 12) * .24, Math.sin(i * TAU / 12) * .24, Math.cos(i * TAU / 12 + .15) * .36, Math.sin(i * TAU / 12 + .15) * .36); }); rect(g, '#4a2c1c', -.25, -.06, .5, .06); },
  jaws(g) { for (const x of [-.5, .42]) rect(g, '#4a2c1c', x, -.3, .06, .3); poly(g, '#b9a884', -.72, -.3, -.6, -.2, .5, -.16, .62, -.4, .4, -.36, -.5, -.38); poly(g, '#ded0ae', -.76, -.62, -.62, -.86, -.2, -.92, .1, -1.12, .5, -1.08, .68, -.8, .62, -.46, .4, -.5, .3, -.56, -.62, -.5); poly(g, '#f3e9cf', -.76, -.62, -.62, -.86, -.2, -.92, .1, -1.12, .5, -1.08, .1, -.78); poly(g, '#3a2a28', .06, -.92, .24, -.98, .3, -.8, .14, -.74); poly(g, '#3a2a28', -.6, -.74, -.48, -.78, -.5, -.68); for (let i = 0; i < 7; i++) { const x = -.6 + i * .14; poly(g, '#fff8e6', x, -.54, x + .1, -.54, x + .05, -.4); poly(g, '#e6dabd', x + .06, -.35, x + .15, -.35, x + .1, -.46); } },
};
export function ledge(g, { w, holds = [] }) {
  for (const x of [.2, w - .5]) { poly(g, shade(MARBLE, -.4), x, .24, x + .3, .24, x + .26, .46, x + .1, .56, x + .08, .8, x, .8); poly(g, shade(MARBLE, -.1), x, .24, x + .14, .24, x + .08, .5, x, .8); }
  for (const [what, x, size = 1] of holds) place(g, x, .01, size, () => SHOWN[what](g));
  poly(g, shade(MARBLE, -.35), .02, .15, w - .02, .15, w - .14, .3, .14, .3); rect(g, shade(MARBLE, .15), -.05, 0, w + .1, .17); rect(g, shade(MARBLE, .6), -.05, 0, w + .1, .055); rect(g, BRASS, .1, .23, w - .2, .04);
}
/** Where a vase belongs: a small gilded bracket with a scallop under it. */
export function bracket(g) {
  poly(g, shade(BRASS, -.35), -.34, .1, .34, .1, .2, .42, 0, .62, -.2, .42); poly(g, BRASS, -.34, .1, 0, .1, 0, .62, -.2, .42); for (const x of [-.18, 0, .18]) line(g, shade(BRASS, -.45), .025, x, .12, x * .3, .5);
  rect(g, shade(BRASS, -.1), -.46, 0, .92, .13); rect(g, shade(BRASS, .5), -.46, 0, .92, .045);
}

// ---- the stump of an Ionic column
export function column(g, { w, h }) {
  const m = w / 2, S = PLASTER;
  facet(g, shade(S, -.12), m - .92, -.24, 1.84, .24, .04); poly(g, shade(S, -.25), m - .84, -.24, m - .84, -.38, m - .72, -.48, m + .72, -.48, m + .84, -.38, m + .84, -.24); poly(g, shade(S, .2), m - .84, -.24, m - .84, -.38, m - .72, -.48, m, -.48, m - .1, -.24);
  poly(g, shade(S, -.2), m - .66, -.48, m - .6, -h + .6, m + .6, -h + .6, m + .66, -.48);
  for (let i = 0; i < 6; i++) { const a = m - .62 + i * .21; rect(g, shade(S, .3 - i * .1), a, -h + .62, .12, h - 1.12); rect(g, shade(S, -.35 - i * .03), a + .12, -h + .62, .05, h - 1.12); }
  // a crack and a chip
  line(g, shade(S, -.55), .03, m - .3, -.5, m - .18, -.8, m - .28, -1.05, m - .12, -1.3);
  rect(g, shade(S, -.1), m - .7, -h + .5, 1.4, .14);
  poly(g, shade(S, -.05), m - .78, -h + .18, m + .78, -h + .18, m + .7, -h + .52, m - .7, -h + .52);
  for (const d of [-1, 1]) place(g, m + d * .74, -h + .46, 1, () => { poly(g, shade(S, d < 0 ? .15 : -.15), ...ring(10, .29)); poly(g, shade(S, -.4), ...ring(10, .2)); poly(g, shade(S, d < 0 ? .25 : -.05), ...ring(9, .15)); poly(g, shade(S, -.45), ...ring(6, .06)); });
  for (let i = 0; i < 3; i++) poly(g, shade(S, -.35), m - .3 + i * .22, -h + .26, m - .14 + i * .22, -h + .26, m - .22 + i * .22, -h + .46);
  facet(g, S, 0, -h, w, .2, .04); rect(g, shade(S, .7), 0, -h, w, .05);
}

// ---- the statue that carries a slab on her head. One arm holds it up, the other
// ends at the wrist. Somebody has been at her with a marker
export function caryatid(g, { w, h }) {
  const m = w / 2, S = PLASTER, A = shade(S, .25), B = shade(S, -.14), C = shade(S, -.32), D = shade(S, -.5);
  facet(g, shade(MARBLE, -.2), m - .78, -.62, 1.56, .62, .06); facet(g, shade(MARBLE, .05), m - .86, -.74, 1.72, .16, .03); facet(g, shade(MARBLE, -.05), m - .86, -.14, 1.72, .14, .03); rect(g, BRASS, m - .3, -.46, .6, .22); for (const y of [-.4, -.33]) rect(g, shade(BRASS, -.5), m - .2, y, .4, .025);
  g.translate(m, -.74);
  // the raised arm, behind her head
  g.lineJoin = 'round';
  line(g, C, .27, -.34, -2.5, -.66, -2.95, -.5, -3.5); line(g, A, .17, -.37, -2.52, -.68, -2.96, -.53, -3.5); poly(g, B, -.66, -3.46, -.36, -3.46, -.3, -3.66, -.42, -3.74, -.68, -3.7);
  // the long dress: folds from the hip down, feet
  for (const x of [-.2, .16]) { poly(g, B, x - .1, 0, x - .08, -.14, x + .12, -.14, x + .24, -.04, x + .24, 0); }
  poly(g, C, -.42, -1.55, .42, -1.55, .58, -.08, .3, -.14, .08, -.06, -.16, -.14, -.36, -.06, -.56, -.1);
  [[-.4, -.56, -.36], [-.22, -.3, -.12], [-.04, -.04, .12], [.16, .22, .36]].forEach(([top, l, r], i) => { poly(g, [A, A, B, B][i], top, -1.55, top + .13, -1.55, r - .06, -.1, l, -.1); poly(g, D, top + .13, -1.55, top + .17, -1.55, r, -.1, r - .06, -.1); });
  // a knee pushing through the cloth
  poly(g, A, .08, -1.2, .26, -1.12, .28, -.82, .16, -.3, .1, -.7); 
  // body, the overfold and the belt
  poly(g, C, -.46, -2.6, .46, -2.6, .36, -2.02, .5, -1.4, .2, -1.5, 0, -1.36, -.24, -1.5, -.5, -1.38, -.36, -2.02); poly(g, B, -.46, -2.6, .1, -2.6, .06, -2.02, .1, -1.42, 0, -1.36, -.24, -1.5, -.5, -1.38, -.36, -2.02); poly(g, A, -.46, -2.6, -.2, -2.6, -.24, -2.02, -.3, -1.46, -.5, -1.38, -.36, -2.02);
  for (const [x0, x1] of [[-.12, -.1], [.12, .16], [.28, .36]]) line(g, D, .03, x0, -1.98, x1, -1.5);
  poly(g, D, -.37, -2.08, .37, -2.08, .36, -1.98, -.36, -1.98); poly(g, BRASS, -.08, -2.1, .08, -2.1, .06, -1.95, -.06, -1.95);
  for (const d of [-1, 1]) { poly(g, d < 0 ? A : B, d * .06, -2.3, d * .2, -2.44, d * .38, -2.32, d * .3, -2.14, d * .12, -2.14); } poly(g, D, -.14, -2.6, .14, -2.6, 0, -2.38); poly(g, A, -.13, -2.62, .13, -2.62, 0, -2.45);
  // the other arm, held out and broken off
  line(g, D, .27, .4, -2.48, .68, -2.05, .98, -1.84); line(g, B, .19, .38, -2.5, .66, -2.07, .95, -1.87); line(g, A, .06, .36, -2.54, .63, -2.12, .92, -1.93);
  poly(g, '#a8705c', .9, -2.02, 1.06, -1.94, 1, -1.84, 1.08, -1.76, .94, -1.7); line(g, '#6b4630', .045, 1, -1.86, 1.18, -1.8, 1.2, -1.7);
  // neck and head
  poly(g, C, -.13, -2.56, .13, -2.56, .12, -2.86, -.12, -2.86); poly(g, B, -.13, -2.56, .02, -2.56, .02, -2.86, -.12, -2.86);
  poly(g, D, -.36, -2.8, -.38, -3.24, -.2, -3.5, .2, -3.5, .38, -3.24, .36, -2.8, .2, -2.9, -.2, -2.9);
  poly(g, B, -.25, -2.98, -.27, -3.32, .27, -3.32, .25, -2.98, .08, -2.78, -.08, -2.78); poly(g, A, -.25, -2.98, -.27, -3.32, 0, -3.32, .02, -2.78, -.08, -2.78);
  for (const [x, y] of [[-.3, -3.3], [-.16, -3.42], [0, -3.46], [.16, -3.42], [.3, -3.3], [-.34, -3.1], [.34, -3.1]]) ball(g, x < .05 ? S : B, x, y, .1);
  for (const d of [-1, 1]) { line(g, D, .03, d * .05, -3.2, d * .13, -3.23, d * .21, -3.19); poly(g, '#fbf7ee', d * .06, -3.13, d * .13, -3.17, d * .2, -3.13, d * .13, -3.1); } poly(g, C, -.03, -3.18, .03, -3.18, .05, -3, -.04, -3); line(g, D, .03, -.06, -2.88, .06, -2.88);
  // marker: a moustache and glasses
  line(g, '#1f2a66', .045, -.24, -2.98, -.18, -2.92, -.02, -2.96, .16, -2.92, .24, -3, .2, -3.05); for (const d of [-1, 1]) { g.save(); g.translate(d * .13, -3.13); const o = ring(9, .095); line(g, '#1f2a66', .028, ...o, o[0], o[1]); g.restore(); } line(g, '#1f2a66', .028, -.04, -3.14, .04, -3.14);
  // cushion on her head, the slab
  poly(g, C, -.42, -3.62, .42, -3.62, .3, -3.46, -.3, -3.46); g.translate(-m, .74);
  poly(g, shade(MARBLE, -.35), .1, -h + .2, w - .1, -h + .2, w - .3, -h + .36, .3, -h + .36); facet(g, MARBLE, 0, -h, w, .24, .05); rect(g, shade(MARBLE, .65), 0, -h, w, .055);
}

// ---- brass posts with a velvet rope slung between them
export function rope(g, { w }, t) {
  const sway = Math.sin(t * 1.1) * .02;
  const curve = (dy) => Array.from({ length: 9 }, (_, i) => { const f = i / 8; return [f * w + sway * Math.sin(f * Math.PI), -1 + Math.sin(f * Math.PI) * .42 + dy]; }).flat();
  g.lineJoin = 'round'; line(g, shade(VELVET, -.35), .13, ...curve(.02)); line(g, shade(VELVET, .15), .06, ...curve(-.01));
  for (const x of [0, w]) { poly(g, shade(BRASS, -.35), x - .24, 0, x - .18, -.1, x + .18, -.1, x + .24, 0); poly(g, BRASS, x - .24, 0, x - .18, -.1, x, -.1, x, 0); rect(g, shade(BRASS, -.25), x - .05, -1.08, .1, 1); rect(g, shade(BRASS, .45), x - .05, -1.08, .035, 1); ball(g, BRASS, x, -1.14, .11); rect(g, shade(BRASS, -.4), x - .08, -1.03, .16, .06); }
}
/** Three spotlights on a rail; each lights what is under it. */
export function spots(g, { w, aims }) {
  rect(g, '#3a3436', 0, 0, w, .1); for (const x of [.3, w - .35]) rect(g, '#3a3436', x, -.32, .05, .32);
  for (const [x, tilt, long, spread = .24] of aims) place(g, x, .1, 1, () => {
    const light = g.createLinearGradient(0, .4, 0, long); light.addColorStop(0, '#fff0c44a'); light.addColorStop(1, '#fff0c400'); poly(g, light, -.17, .5, .17, .5, .17 + long * spread, long, -.17 - long * spread, long);
    rect(g, '#2a2628', -.04, 0, .08, .14); poly(g, '#4a4346', -.12, .1, .12, .1, .2, .5, -.2, .5); poly(g, '#6d6468', -.12, .1, 0, .1, -.04, .5, -.2, .5); rect(g, '#fff3c0', -.17, .47, .34, .06);
  }, tilt);
}
// the pictures: what an explorer thought a hippo looks like, and a lift that goes past the moon
export function hippo(g) {
  rect(g, '#c9b27a', -.75, -2.2, 1.5, 2); poly(g, '#e0cf9c', -.75, -2.2, .75, -2.2, .75, -1.7, -.75, -1.3); poly(g, '#7f9a5f', -.75, -.62, .75, -.7, .75, -.2, -.75, -.2);
  for (const x of [-.42, -.2, .2, .4]) poly(g, '#5f6f8f', x - .07, -.42, x - .06, -.8, x + .08, -.8, x + .07, -.42);
  poly(g, '#5f6f8f', -.55, -.8, -.56, -1.15, -.3, -1.36, .3, -1.36, .52, -1.12, .5, -.76, 0, -.66); poly(g, '#8496b8', -.55, -.8, -.56, -1.15, -.3, -1.36, .3, -1.36, .1, -1, -.2, -.8);
  poly(g, '#6d7fa3', .16, -1.42, .3, -1.66, .52, -1.66, .72, -1.36, .7, -1.08, .3, -1.04); poly(g, '#94a6c6', .16, -1.42, .3, -1.66, .52, -1.66, .46, -1.34, .26, -1.2);
  for (const x of [.33, .46]) poly(g, '#8496b8', x - .05, -1.64, x, -1.78, x + .05, -1.64); rect(g, '#fff', .4, -1.52, .09, .08); rect(g, '#2a2230', .44, -1.5, .04, .05); for (const x of [.46, .6]) poly(g, '#fff8e6', x, -1.06, x + .07, -1.06, x + .035, -.94);
  for (const [x, y] of [[-.4, -1.62], [-.3, -1.78]]) { poly(g, '#e8c0d0', x, y, x - .26, y - .14, x - .2, y + .06); poly(g, '#f3d8e2', x, y, x + .22, y - .18, x + .2, y + .02); } line(g, '#5f6f8f', .04, -.55, -1.05, -.68, -.95, -.62, -.85);
}
export function moonLift(g) {
  rect(g, '#2a3560', -.75, -2.2, 1.5, 2); poly(g, '#3b4a80', -.75, -2.2, .1, -2.2, -.75, -.9); for (let i = 0; i < 12; i++) rect(g, '#e8ecff', -.7 + rnd(i) * 1.4, -2.15 + rnd(i + 40) * 1.4, .035, .035);
  g.save(); g.translate(.38, -1.75); poly(g, '#d9c68a', ...ring(10, .28)); poly(g, '#f4e8b8', ...ring(10, .22).map((v) => v - .03)); g.restore();
  poly(g, '#39503c', -.75, -.55, -.1, -.68, .75, -.5, .75, -.2, -.75, -.2); poly(g, '#8a5a48', -.55, -.5, -.55, -.95, -.02, -.95, -.02, -.5); poly(g, '#5b3140', -.62, -.95, -.28, -1.18, .05, -.95);
  line(g, '#d9b45a', .03, -.28, -1.1, -.2, -2.2); place(g, -.22, -1.7, 1, () => { rect(g, '#d9b45a', -.17, -.2, .34, .42); rect(g, '#fff1b8', -.12, -.14, .24, .3); poly(g, '#c33a3a', -.06, .16, -.05, -.02, .05, -.02, .06, .16); rect(g, '#e9a681', -.035, -.1, .07, .08); }, .06); for (const d of [-.1, .1]) poly(g, '#ff9a3d', -.22 + d - .05, -1.46, -.22 + d + .05, -1.46, -.22 + d + .02, -1.22);
}

export const WALL = {
  paper: ['#8f5f24', '#9b6a2c', '#c09050'], panel: ['#d2b878', '#463c4c', '#3b3241', '#5c5064', '#28212c'],
  // a palmette
  motif: (g, c) => { for (let i = -2; i <= 2; i++) { const a = i * .5, s = Math.sin(a), k = Math.cos(a), r = .32 - Math.abs(i) * .035; poly(g, c, s * .07, -k * .07, s * r * .7 - k * .05, -k * r * .7 - s * .05, s * r, -k * r, s * r * .7 + k * .05, -k * r * .7 + s * .05); } poly(g, c, -.16, .06, 0, .0, .16, .06, 0, .12); },
};
