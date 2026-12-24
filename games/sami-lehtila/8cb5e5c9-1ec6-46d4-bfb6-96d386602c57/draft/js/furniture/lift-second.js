// lift-second: the furniture drawn for it
import { line, place, poly, rect, rnd, shade } from '../props.js';
import { BIG, BRASS, DARK, FAR, HUB, IRON, RED, RIGHT, SMALL, TAU, WEIGHTS, cog, disc, facet } from '../rooms/lift-second-plan.js';

const GREEN = '#3f7466', STEEL = '#8d9aa6';
const bolt = (g, x, y, r = .05) => { disc(g, shade(IRON, -.45), x + .012, y + .015, r, 6); disc(g, shade(IRON, .4), x, y, r * .8, 6); };

// ---- brick above, glazed tiles below, and an iron rib every few tiles
export function wall(g, w, h) {
  rect(g, '#75463c', 0, -h, w, h);
  for (let r = 0; r < (h - 3) / .4; r++) for (let i = -1; i < w / .9; i++) { const x = Math.max(0, i * .9 + (r % 2) * .45), e = Math.min(w, i * .9 + (r % 2) * .45 + .85), n = r * 31 + i; if (e > x) rect(g, shade('#96594a', (rnd(n) - .55) * .22), x, -h + r * .4, e - x, .35); }
  rect(g, '#46584f', 0, -3, w, 3);
  for (let r = 0; r < 5; r++) for (let i = 0; i < w / .62; i++) { const n = r * 17 + i * 3, x = i * .62, y = -2.72 + r * .52, e = Math.min(.57, w - x); if (e <= 0) continue; rect(g, shade('#6f8f7e', (rnd(n) - .5) * .16), x, y, e, .47); rect(g, '#93b3a0', x, y, e, .05); }
  rect(g, '#2d3a36', 0, -3.02, w, .28); rect(g, '#c79a4a', 0, -3.02, w, .07); rect(g, '#26302d', 0, -.14, w, .14);
  for (const x of [3.05, 16.1]) { rect(g, '#33403f', x, -h, .34, h - 3.02); rect(g, '#55696a', x, -h, .09, h - 3.02); for (let y = -h + .7; y < -3.2; y += .8) disc(g, '#7f9696', x + .2, y, .05, 6); }
  rect(g, '#33403f', 0, -h, w, .4); rect(g, '#55696a', 0, -h + .32, w, .08);
}

// ---- a riveted girder on either side of the lift
export function girder(g, { w, h, button }, t, done) {
  facet(g, GREEN, 0, -h, w, h, .05); for (let y = -h + .5; y < -.4; y += .7) bolt(g, w / 2, y, .055);
  for (const y of [-.4, -h]) facet(g, shade(GREEN, -.2), -.06, y, w + .12, .4, .05);
  if (!button) return;
  // out of order: it hangs by its wire
  rect(g, DARK, .04, -1.95, w - .08, .6); line(g, RED, .035, w / 2, -1.7, w / 2 + .1, -1.45, w / 2 - .02, -1.25);
  place(g, w / 2 - .02, -1.28, 1, () => { facet(g, BRASS, -.14, 0, .28, .5, .04); poly(g, done?.has('power') && Math.sin(t * 9) > .75 ? '#ffe9a8' : '#5a3a20', -.08, .32, .08, .32, 0, .44); }, .2 + Math.sin(t * 1.3) * .05);
}

// ---- the rope over the shaft from one pulley to the other, on a beam of its own
export function ropeway(g) {
  const { left, right, r, pulley } = WEIGHTS, y = -pulley - r;
  for (const [x, d] of [[left, 1], [right, -1]]) { rect(g, shade(IRON, -.3), x + d * r - .16, -11.5, .32, 11.5 - pulley); rect(g, IRON, x + d * r - .16, -11.5, .1, 11.5 - pulley); }
  for (const d of [-.05, .07]) { line(g, DARK, .07, left + r, y + d, right - r, y + d); line(g, STEEL, .025, left + r, y + d - .015, right - r, y + d - .015); }
}

// ---- the rails of a counterweight with the springs it comes down on
export function rails(g) {
  for (const d of [-1, 1]) { const x = d * .66 - .045; rect(g, shade(IRON, -.35), x, -11.5, .11, 11.5); rect(g, shade(IRON, .25), x, -11.5, .035, 11.5); for (let y = -10; y < -1; y += 1.8) facet(g, shade(IRON, -.15), x - .05, y, .2, .22, .03); }
  facet(g, DARK, -.72, -.1, 1.44, .1, .03);
  for (const d of [-.32, .32]) { for (let i = 0; i < 3; i++) line(g, i % 2 ? '#c9d2da' : STEEL, .05, d - .13, -.12 - i * .08, d + .13, -.17 - i * .08); rect(g, shade(IRON, .1), d - .16, -.42, .32, .05); }
}
/** A grating between the rails, where the fitter stands. */
export function step(g, { w }) {
  for (const x of [.12, w - .2]) poly(g, shade(IRON, -.35), x, .1, x + .08, .1, x + .04, .55);
  rect(g, DARK, 0, .02, w, .17); for (let x = .08; x < w - .05; x += .17) rect(g, shade(IRON, .1), x, .05, .07, .11);
  rect(g, '#d2a23c', 0, 0, w, .07); for (let x = .05; x < w - .12; x += .3) poly(g, DARK, x, .07, x + .08, 0, x + .2, 0, x + .12, .07);
}

// ---- the wheels one climbs by. The left end is that of what one can stand on
export function wheel(g, { w, wheel: q, color }, t) { place(g, w / 2, q.top - q.up, 1, () => cog(g, q.n, t * q.turn, color, q.n > 14 ? 6 : 5)); }
/** The belts that turn them, over the hubs. */
export function belts(g, f, t) {
  const belt = (ax, ay, ar, bx, by, br, speed) => {
    const long = Math.hypot(bx - ax, by - ay), a = Math.atan2(ay - by, bx - ax);
    place(g, ax, -ay, 1, () => {
      for (const d of [-1, 1]) { line(g, '#3a2620', .1, 0, d * ar, long, d * br); line(g, '#8a6048', .035, 0, d * ar - .02, long, d * br - .02); for (let i = 0; i < long / .6; i++) { const x = ((i * .6 + d * speed * t * ar) % long + long) % long; rect(g, '#c9a27a', x - .04, d * (ar + (br - ar) * x / long) - .05, .08, .1); } }
      for (const [x, r] of [[0, ar], [long, br]]) { disc(g, '#3a2620', x, 0, r + .05, 12); disc(g, BRASS, x, 0, r - .02, 12); disc(g, shade(BRASS, -.35), x, 0, r * .55, 10); for (let i = 0; i < 3; i++) { const b = t * speed + i * TAU / 3; disc(g, DARK, x + Math.cos(b) * r * .72, Math.sin(b) * r * .72, .035, 5); } }
    }, a);
  };
  belt(BIG.x, BIG.up, .24, 5.62, 1.5, .24, BIG.turn * 2);
  belt(BIG.x, BIG.up, .3, SMALL.x, SMALL.up, .2, BIG.turn * 2);
  belt(RIGHT.x, RIGHT.up, .22, HUB.x, HUB.up, .22, 1.4);
  belt(FAR.x, FAR.up, .2, FAR.x, 10.9, .2, -1.6);
}
/** The bracket that the torn cable hangs from. */
export function hub(g) { for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + TAU / 8; line(g, shade(IRON, -.2), .14, 0, 0, Math.cos(a) * .5, Math.sin(a) * .5); bolt(g, Math.cos(a) * .5, Math.sin(a) * .5, .08); } disc(g, IRON, 0, 0, .34, 10); disc(g, shade(IRON, .3), -.02, -.02, .27, 10); }

// ---- the winch: a motor, a drum with the rope on it and a brake lever, on a plinth
export function winch(g, { w, h }, t) {
  facet(g, '#6a6258', 0, -.34, w, .34, .06); for (const x of [.2, w - .3]) bolt(g, x, -.18, .07);
  // drum
  for (const x of [.1, 1.08]) facet(g, RED, x, -h + .22, .14, h - .56, .04);
  rect(g, '#4a5058', .24, -h + .42, .84, h - 1); for (let i = 0; i < 7; i++) { rect(g, i % 2 ? '#a9b4be' : '#8d9aa6', .25 + i * .118, -h + .42, .1, h - 1); rect(g, '#d2dae0', .25 + i * .118, -h + .5 + ((t * .8 + i * .3) % 1) * (h - 1.3), .1, .1); }
  // motor, with ribs and a pulley that belts() draws
  facet(g, GREEN, 1.3, -h + .3, w - 1.38, h - .64, .07); for (let i = 0; i < 5; i++) rect(g, shade(GREEN, -.35), 1.42, -h + .5 + i * .24, w - 1.62, .08);
  for (const x of [1.36, w - .3]) facet(g, shade(GREEN, -.25), x, -.44, .2, .12, .03);
  // the deck one stands on
  rect(g, shade(IRON, -.4), -.04, -h + .1, w + .08, .12); facet(g, IRON, -.08, -h, w + .16, .14, .035); rect(g, shade(IRON, .6), -.08, -h, w + .16, .04);
}

// ---- the relay cabinet: glass doors, rows of relays that click and lamps that blink
export function relays(g, { w, h }, t) {
  facet(g, '#5a7a8c', 0, -h, w, h, .07); for (const x of [.1, w - .3]) rect(g, DARK, x, -.08, .2, .08);
  rect(g, '#1f2830', .16, -h + .28, w - .32, h - .72);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) { const x = .26 + i * (w - .52) / 5, y = -h + .38 + r * .5, on = Math.sin(Math.floor(t * 3) * 2.3 + r * 5 + i * 3) > .3; facet(g, '#c2a878', x, y, .27, .32, .03); rect(g, '#6a4a30', x + .05, y + .06, .17, .1); rect(g, on ? '#ffb03a' : '#5a3a26', x + .09, y + (on ? .19 : .22), .09, .07); }
  poly(g, '#dff2ff22', .3, -h + .28, .8, -h + .28, .4, -.44, .16, -.44, .16, -h + .8); rect(g, '#5a7a8c', w / 2 - .04, -h + .24, .08, h - .66);
  for (const [i, c] of ['#e0483a', '#e8b83a', '#5ac46a'].entries()) disc(g, Math.floor(t * 1.5) % 3 === i ? c : shade(c, -.6), .35 + i * .26, -.26, .08, 8);
  rect(g, DARK, w - .75, -.36, .5, .2); facet(g, shade('#5a7a8c', .1), -.07, -h, w + .14, .15, .035); rect(g, shade('#5a7a8c', .55), -.07, -h, w + .14, .04);
}

// ---- a shelf of oil cans and a tin of grease
export function oils(g, { w }) {
  const can = (x, c, k) => place(g, x, 0, k, () => { poly(g, shade(c, -.3), -.22, 0, -.22, -.3, -.07, -.46, .07, -.46, .22, -.3, .22, 0); poly(g, c, -.22, 0, -.22, -.3, -.07, -.46, 0, -.46, .04, 0); line(g, shade(c, -.1), .05, 0, -.44, .1, -.7, .42, -.86); line(g, shade(c, -.35), .05, -.2, -.28, -.36, -.24, -.34, -.06, -.21, -.04); });
  can(1.7, '#c2603a', 1); facet(g, '#5f8a6a', 2.06, -.36, .3, .36, .04); rect(g, BRASS, 2.03, -.4, .36, .07);
  for (const x of [.3, w - .42]) { poly(g, shade(IRON, -.35), x, .15, x + .12, .15, x + .08, .72, x + .04, .72); rect(g, IRON, x, .15, .05, .5); }
  rect(g, '#6a4a34', 0, .06, w, .13); rect(g, '#a87a54', -.05, 0, w + .1, .1); rect(g, '#d8b088', -.05, 0, w + .1, .035);
}

// ---- a lifting beam on two rods, with a block and a hook on it
export function beam(g, { w }) {
  for (const x of [.3, w - .38]) { rect(g, shade(IRON, -.3), x, -1.75, .08, 1.8); bolt(g, x + .04, .15, .07); }
  rect(g, shade('#c79a3a', -.4), 0, .08, w, .2); for (let x = .1; x < w - .3; x += .42) poly(g, DARK, x, .28, x + .14, .08, x + .32, .08, x + .18, .28);
  facet(g, '#c79a3a', -.05, 0, w + .1, .11, .03); facet(g, '#c79a3a', -.05, .26, w + .1, .08, .02);
}

// ---- the tools on the wall, one of them gone: only its outline is left
export function toolboard(g) {
  facet(g, '#8a6a4a', 0, -1.4, 1.95, 1.4, .05); for (let x = .15; x < 1.9; x += .2) for (let y = -1.25; y < -.1; y += .2) rect(g, '#5a4430', x, y, .03, .03);
  const hammer = () => { rect(g, '#b98a54', -.04, -.95, .08, .85); facet(g, STEEL, -.2, -1.1, .4, .2, .04); }, saw = () => { poly(g, STEEL, -.12, -1.1, .12, -1.1, .05, -.4, -.05, -.4); facet(g, RED, -.13, -.4, .26, .26, .04); };
  place(g, .35, -.08, 1, hammer); place(g, .8, -.08, 1, saw);
  place(g, 1.42, -.68, 1, () => { const c = '#e6d3ae'; g.lineJoin = 'round'; line(g, c, .035, -.08, .3, -.07, -.18, -.2, -.3, -.2, -.5, -.08, -.55, -.07, -.38, .07, -.38, .08, -.55, .2, -.5, .2, -.3, .07, -.18, .08, .3, .16, .42, .08, .54, -.08, .54, -.16, .42, -.08, .3); });
}

// ---- a round window with the night behind it
export function window(g) {
  disc(g, '#4a3430', .04, .05, 1.12, 16); disc(g, '#b8a084', 0, 0, 1.1, 16); disc(g, '#7a6450', 0, 0, .94, 16); disc(g, '#26375c', 0, 0, .88, 16);
  poly(g, '#33497a', -.86, .1, -.6, .62, .6, .62, .86, .1, .4, -.05, 0, .12, -.4, -.02); disc(g, '#f3ecc8', .34, -.36, .2, 10); disc(g, '#26375c', .43, -.41, .17, 10);
  for (const [x, y] of [[-.5, -.4], [-.2, -.62], [-.62, -.05], [.62, .06], [0, -.2]]) rect(g, '#dfe6ff', x, y, .045, .045);
  for (let i = 0; i < 3; i++) { const a = i * TAU / 6 + TAU / 4; line(g, '#7a6450', .08, Math.cos(a) * .9, Math.sin(a) * .9, -Math.cos(a) * .9, -Math.sin(a) * .9); } disc(g, '#b8a084', 0, 0, .15, 8);
}
/** The bracket under the ceiling for the upper pulley of the far wheel. */
export function bracket(g) { facet(g, shade(IRON, -.2), -.3, 0, .6, .22, .04); rect(g, IRON, -.09, .2, .18, .4); }
