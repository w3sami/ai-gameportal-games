// lobby: the furniture drawn for it
import { antlerAt, cuckoo, halberdAt } from '../enemies/lobby.js';
import { gaze, line, place, poly, rect, ring, shade } from '../props.js';
import { ARMOUR, DOOR, DRIPS, RIM, TAU } from '../rooms/lobby-plan.js';

const GOLD = '#d9a63c';
const MARBLE = '#d9d3c6';
const WOOD = '#8a4f2c';
const VELVET = '#a8283c';
const facet = (g, color, x, y, w, h, d = .06) => { rect(g, color, x, y, w, h); poly(g, shade(color, .22), x, y, x + w, y, x + w - d, y + d, x + d, y + d, x + d, y + h - d, x, y + h); poly(g, shade(color, -.25), x + w, y, x + w, y + h, x, y + h, x + d, y + h - d, x + w - d, y + h - d, x + w - d, y + d); };
// The lady of the house as she sat for the painter: her hair up in a bun, a tiara, drop
// earrings, pearls and a fur collar. Drawn for `portrait`, inside its frame.
export function lady(g) {
  poly(g, '#8a3f63', -.62, -.2, -.42, -.68, 0, -.8, .42, -.68, .62, -.2); poly(g, '#6c2f4e', .05, -.2, .1, -.78, .42, -.68, .62, -.2);
  poly(g, '#e2cfae', -.6, -.36, -.5, -.66, -.2, -.82, 0, -.5, .2, -.82, .5, -.66, .6, -.36, .3, -.46, 0, -.28, -.3, -.46); poly(g, '#c4ac86', .2, -.82, .5, -.66, .6, -.36, .3, -.46, 0, -.28, 0, -.5);
  poly(g, '#e9a681', -.12, -.6, -.12, -.95, .12, -.95, .12, -.6, 0, -.5); for (let i = -2; i <= 2; i++) rect(g, '#fff6e0', i * .085 - .04, -.68 + (2 - Math.abs(i)) * .035, .08, .08);
  // a bun on top, the hair combed up to it, and a lock in waves down each side
  poly(g, '#a86a1e', ...ring(9, .23, .3).map((v, n) => (n % 2 ? v - 1.93 : v))); poly(g, '#d99a36', -.2, -1.84, -.22, -1.98, -.1, -2.13, .04, -2.15, .03, -1.95, -.06, -1.8); poly(g, '#f0bd5c', -.16, -1.96, -.07, -2.09, .02, -2.1, -.06, -1.97);
  rect(g, '#a86a1e', -.22, -1.7, .44, .3); poly(g, '#a86a1e', 0, -1.84, .24, -1.8, .4, -1.62, .43, -1.4, .36, -1.22, .47, -1.06, .4, -.9, .48, -.74, .36, -.6, .24, -.72, .3, -.9, .22, -1.1); poly(g, '#d99a36', 0, -1.84, -.24, -1.8, -.4, -1.62, -.43, -1.4, -.36, -1.22, -.47, -1.06, -.4, -.9, -.48, -.74, -.36, -.6, -.24, -.72, -.3, -.9, -.22, -1.1);
  poly(g, '#f0bd5c', -.36, -1.46, -.34, -1.6, -.2, -1.74, -.08, -1.78, -.2, -1.6); poly(g, '#f0bd5c', -.4, -1.06, -.34, -1.14, -.32, -1, -.36, -.92); poly(g, '#f0bd5c', -.42, -.75, -.35, -.84, -.31, -.72, -.36, -.65);
  poly(g, '#e9a681', -.25, -.98, -.29, -1.45, .29, -1.45, .25, -.98, 0, -.8); poly(g, '#ffcda6', -.25, -.98, -.29, -1.45, 0, -1.45, 0, -.8);
  // the fringe swept to one side, and the tiara over it
  poly(g, '#d99a36', -.32, -1.24, -.34, -1.54, .16, -1.56, -.08, -1.4, -.24, -1.36); poly(g, '#a86a1e', .32, -1.24, .34, -1.54, .16, -1.56, .24, -1.38);
  poly(g, '#ffd24a', -.33, -1.5, -.36, -1.68, -.22, -1.6, -.13, -1.76, -.05, -1.62, 0, -1.86, .05, -1.62, .13, -1.76, .22, -1.6, .36, -1.68, .33, -1.5, 0, -1.55); poly(g, '#d8323f', 0, -1.72, .045, -1.65, 0, -1.58, -.045, -1.65);
  for (const d of [-1, 1]) { line(g, '#ffd24a', .025, d * .3, -1.16, d * .3, -1.06); poly(g, '#7fc4c0', d * .3, -1.08, d * .3 + .05, -.98, d * .3, -.91, d * .3 - .05, -.98); }
  for (const d of [-1, 1]) { poly(g, '#2b2140', d * .04, -1.3, d * .36, -1.42, d * .28, -1.16, d * .08, -1.14); poly(g, '#7fc4c0', d * .09, -1.27, d * .25, -1.32, d * .22, -1.2, d * .11, -1.18); } rect(g, '#2b2140', -.05, -1.28, .1, .04);
  poly(g, '#d8323f', -.12, -.99, -.04, -1.04, 0, -1.02, .04, -1.04, .12, -.99, 0, -.92); rect(g, '#2b2140', .16, -1.06, .035, .035);
}
export function armour(g, f, t, done, mind) {
  const S1 = '#8d9cab', S2 = '#c3ced8', S3 = '#5f6d7b', DARK = '#262c36';
  g.translate(.65, 0);
  facet(g, '#6a4a3a', -.72, -.2, 1.44, .2, .04);
  g.translate(0, -.2); g.rotate(halberdAt(t, mind).lean);
  for (const d of [-1, 1]) {
    const a = d < 0 ? S2 : S1, b = d < 0 ? S1 : S3;
    poly(g, b, d * .06, -1.1, d * .4, -1.1, d * .34, -.62, d * .1, -.62); poly(g, a, d * .06, -1.1, d * .22, -1.1, d * .2, -.62, d * .1, -.62);
    poly(g, b, d * .1, -.52, d * .35, -.52, d * .31, -.1, d * .12, -.1); poly(g, a, d * .1, -.52, d * .21, -.52, d * .2, -.1, d * .12, -.1);
    poly(g, shade(S2, .3), d * .06, -.6, d * .22, -.72, d * .38, -.6, d * .22, -.46);
    poly(g, S3, d * .08, 0, d * .08, -.12, d * .34, -.12, d * .5, 0);
  }
  // skirt, breastplate with its ridge, belt
  poly(g, S3, -.42, -1.36, .42, -1.36, .54, -.92, .2, -1.02, 0, -.86, -.2, -1.02, -.54, -.92); poly(g, S1, -.42, -1.36, 0, -1.36, 0, -.86, -.2, -1.02, -.54, -.92);
  for (const y of [-1.2, -1.07]) line(g, DARK, .025, -.5, y + .04, 0, y + .08, .5, y + .04);
  poly(g, S1, -.5, -2.1, -.18, -2.2, .18, -2.2, .5, -2.1, .52, -1.7, .36, -1.34, -.36, -1.34, -.52, -1.7); poly(g, S2, -.5, -2.1, -.18, -2.2, 0, -2.18, -.06, -1.34, -.36, -1.34, -.52, -1.7); poly(g, shade(S2, .45), -.44, -2.05, -.24, -2.12, -.32, -1.66, -.44, -1.72); poly(g, S3, .3, -2.16, .5, -2.1, .52, -1.7, .36, -1.34, .22, -1.34);
  poly(g, '#7d2433', -.04, -2.1, .12, -2.08, .3, -1.4, .14, -1.38); rect(g, GOLD, -.38, -1.42, .76, .1); poly(g, shade(GOLD, .4), -.08, -1.44, .08, -1.44, .1, -1.32, 0, -1.26, -.1, -1.32);
  for (const d of [-1, 1]) { poly(g, d < 0 ? S1 : S3, d * .28, -2.18, d * .56, -2.2, d * .74, -1.98, d * .68, -1.78, d * .42, -1.82); poly(g, d < 0 ? shade(S2, .25) : S1, d * .28, -2.18, d * .56, -2.2, d * .74, -1.98, d * .5, -2.02); }
  // helmet: plume, skull, beaked visor
  poly(g, '#8e2036', .02, -2.92, -.2, -3.24, -.52, -3.26, -.76, -2.98, -.74, -2.6, -.6, -2.84, -.42, -2.94, -.18, -2.8); poly(g, '#c8374c', .02, -2.92, -.2, -3.24, -.52, -3.26, -.6, -3.08, -.34, -3.06);
  poly(g, S3, -.2, -2.28, .2, -2.28, .24, -2.12, -.24, -2.12);
  poly(g, S1, -.3, -2.26, -.33, -2.62, -.18, -2.9, .06, -2.95, .26, -2.82, .34, -2.6, .3, -2.26); poly(g, S2, -.3, -2.26, -.33, -2.62, -.18, -2.9, .06, -2.95, -.04, -2.6, -.06, -2.26);
  poly(g, DARK, -.2, -2.68, .36, -2.68, .36, -2.5, -.2, -2.5); poly(g, S2, -.2, -2.5, .36, -2.5, .5, -2.36, .3, -2.22, -.14, -2.22); poly(g, S3, .2, -2.5, .36, -2.5, .5, -2.36, .3, -2.22, .16, -2.22);
  for (const x of [.0, .1, .2]) rect(g, DARK, x, -2.4, .04, .1); poly(g, GOLD, -.18, -2.9, .06, -2.95, .08, -2.89, -.17, -2.84);
}

// ---- the grandfather clock and its cuckoo, which strikes twice
export const CLOCK = 13.2;
/** bird: where the cuckoo is at a time, the same as its hazard has. */
export function clock(g, { w, h, bird }, t) {
  const m = w / 2, swing = Math.sin(t * Math.PI) * .17;
  // foot, base, waist
  rect(g, '#4a2818', -.06, -.16, w + .12, .16); facet(g, WOOD, 0, -.95, w, .8, .07); facet(g, '#a2622f', .22, -.8, w - .44, .5, .05);
  rect(g, WOOD, .14, -2.95, w - .28, 2); rect(g, shade(WOOD, .2), .14, -2.95, .12, 2); rect(g, shade(WOOD, -.3), w - .28, -2.95, .14, 2);
  rect(g, '#241513', .34, -2.8, w - .68, 1.72);
  for (const [x, k] of [[.44, .5], [w - .52, .8]]) { rect(g, '#c9a24a', x + .03, -2.8, .02, k); rect(g, '#b98a35', x - .03, -2.8 + k, .12, .4); }
  place(g, m, -2.86, 1, () => { rect(g, '#e4c26a', -.025, 0, .05, 1.2); poly(g, '#c08a2a', ...ring(10, .24).map((v, i) => (i % 2 ? v + 1.28 : v))); poly(g, '#ffe08a', ...ring(10, .15).map((v, i) => (i % 2 ? v + 1.24 : v - .04))); }, swing);
  poly(g, '#ffffff1c', .36, -1.5, .36, -2.1, .9, -2.78, 1.1, -2.78); line(g, GOLD, .035, .34, -2.8, w - .34, -2.8, w - .34, -1.08, .34, -1.08, .34, -2.8);
  rect(g, shade(WOOD, .25), -.02, -1.04, w + .04, .1); rect(g, shade(WOOD, .25), -.02, -3.02, w + .04, .1);
  // hood: the cuckoo's doors under the dial, pillars at the sides
  facet(g, WOOD, 0, -h + .28, w, h - 3.26, .05);
  rect(g, '#6b3519', DOOR[0] - CLOCK - .3, -DOOR[1] - .36, .6, .72); for (const d of [-1, 1]) facet(g, d < 0 ? '#c07a3c' : '#a2622f', m + (d < 0 ? -.27 : .01), -DOOR[1] - .32, .26, .64, .04);
  for (const d of [-1, 1]) rect(g, GOLD, m + d * .05 - .02, -DOOR[1] - .03, .04, .08);
  for (const x of [.07, w - .21]) { rect(g, '#a2622f', x, -h + .4, .14, h - 3.5); rect(g, '#d59a5c', x, -h + .4, .05, h - 3.5); for (const y of [-h + .36, -3.16]) rect(g, GOLD, x - .03, y, .2, .08); }
  g.save(); g.translate(m, -4.28); poly(g, GOLD, ...ring(12, .45, .26)); poly(g, '#f5ecd2', ...ring(12, .37, .26)); for (let i = 0; i < 12; i++) place(g, 0, 0, 1, () => rect(g, '#3a2517', -.015, -.34, .03, i % 3 ? .05 : .1), i * TAU / 12);
  for (const [a, k, wd] of [[t * .1 + 2, .17, .055], [t * 1.2, .27, .035]]) place(g, 0, 0, 1, () => poly(g, '#2a1a18', -wd / 2, .04, wd / 2, .04, 0, -k), a); poly(g, '#8e2036', ...ring(6, .04)); g.restore();
  // cornice, flat on top
  poly(g, shade(WOOD, -.15), 0, -h + .3, w, -h + .3, w + .1, -h + .12, -.1, -h + .12); rect(g, '#c07a3c', -.12, -h, w + .24, .14); rect(g, '#e0a868', -.12, -h, w + .24, .05);
  // the bird's arm is part of the clock as long as the clock is in view
  g.translate(-CLOCK, 0); cuckoo(g, bird(t), t);
}
export function moose(g, f, t, done, mind) {
  const both = [1, -1].map((side) => antlerAt(t, mind, side)), warn = Math.max(...both.map((s) => s.warn)), awake = mind?.out ? 1 : Math.min(1, warn * 2), shake = warn * Math.sin(t * 60) * .025;
  // shield, darker than the head
  poly(g, '#5a2f1c', -.95, -2.75, 0, -3, .95, -2.75, .9, -1.3, .5, -.55, 0, -.25, -.5, -.55, -.9, -1.3); poly(g, '#8a4f2c', -.8, -2.62, 0, -2.84, .8, -2.62, .76, -1.34, .42, -.68, 0, -.42, -.42, -.68, -.76, -1.34); poly(g, '#a2622f', -.8, -2.62, 0, -2.84, 0, -.42, -.42, -.68, -.76, -1.34);
  g.translate(shake, 0);
  const A = '#8a5a38', B = '#6b4229', D = '#3f2618', H = '#b07a4c';
  for (const d of [-1, 1]) { poly(g, d < 0 ? A : B, d * .4, -2.2, d * .98, -2.34 + awake * .22, d * 1.04, -2.12 + awake * .22, d * .7, -1.92, d * .42, -1.94); poly(g, D, d * .52, -2.13, d * .92, -2.24 + awake * .22, d * .68, -2.02); }
  // neck, brow, long face, muzzle
  poly(g, D, -.55, -1.5, .55, -1.5, .4, -.7, -.4, -.7);
  poly(g, B, -.52, -2.3, -.2, -2.52, .2, -2.52, .52, -2.3, .5, -1.8, .34, -1.2, .5, -.62, .42, -.16, .2, 0, -.2, 0, -.42, -.16, -.5, -.62, -.34, -1.2, -.5, -1.8);
  poly(g, A, -.52, -2.3, -.2, -2.52, .06, -2.52, .06, -1.3, .1, 0, -.2, 0, -.42, -.16, -.5, -.62, -.34, -1.2, -.5, -1.8); poly(g, H, -.2, -2.52, .2, -2.52, .14, -1.3, .2, -.78, -.2, -.78, -.14, -1.3);
  poly(g, '#a9805e', -.5, -.62, -.2, -.82, .2, -.82, .5, -.62, .42, -.16, .2, 0, -.2, 0, -.42, -.16); poly(g, '#c9a07a', -.5, -.62, -.2, -.82, .06, -.82, .04, -.4, -.4, -.34);
  for (const d of [-1, 1]) poly(g, D, d * .16, -.52, d * .32, -.56, d * .36, -.42, d * .22, -.36);
  line(g, D, .045, -.3, -.13, 0, -.2, .3, -.13); poly(g, B, -.14, 0, .14, 0, .06, .3, -.05, .36);
  poly(g, D, -.22, -2.52, -.1, -2.76, 0, -2.6, .12, -2.78, .22, -2.52, 0, -2.3);
  // three-digit colours stay out of the greying: the eyes and the snort are alive
  for (const d of [-1, 1]) {
    const x = d * .31, y = -1.86, o = .35 + .65 * awake;
    poly(g, '#fff', x - .17, y - .1 * o, x, y - .15 * o, x + .17, y - .1 * o, x + .13, y + .13, x - .13, y + .13); const [lx, ly] = awake ? gaze(g, x, y) : [0, 0], ix = x + lx * .07, iy = y + ly * .04; poly(g, awake ? '#d12' : '#432', ix - .06, iy - .07 * o, ix + .06, iy - .07 * o, ix + .06, iy + .08, ix - .06, iy + .08);
    line(g, '#211', .08, x - d * .2, y + (awake ? .0 : -.12), x + d * .22, y - (awake ? .26 : .12));
  }
  if (warn) for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const k = (warn * 2 + i / 3) % 1; g.save(); g.globalAlpha = .75 * (1 - k); g.translate(d * (.3 + k * .75), -.42 + k * .3); poly(g, '#fff', ...ring(7, .08 + k * .17, i)); g.restore(); }
}
export const CROWN = [8.9, 9.6, 2.2];
const GILT = '#f0b024';
function candle(g, x, y, h, t, flameSize = 1) {
  rect(g, '#b5283a', x - .09, y - h, .18, h); rect(g, '#e0566a', x - .09, y - h, .07, h); poly(g, '#e0566a', x - .12, y - h, x + .12, y - h, x + .1, y - h + .12, x + .05, y - h + .07, x + .02, y - h + .2, x - .05, y - h + .08, x - .11, y - h + .16);
  const s = Math.sin(t * 11 + x * 7) * .03; g.save(); g.translate(x, y - h); g.scale(flameSize, flameSize);
  g.translate(0, -.2); poly(g, '#fc52', ...ring(9, .42 + s * .5)); poly(g, '#fd73', ...ring(9, .27 + s * .5)); g.translate(0, .2);
  poly(g, '#f93', -.08, -.04, -.09, -.16, s, -.4, .09, -.16, .08, -.04); poly(g, '#fe8', -.045, -.04, -.05, -.13, s * .7, -.27, .05, -.13, .045, -.04); g.restore();
}
function crystal(g, x, y, k, n) {
  poly(g, '#8fb4c8', x, y, x + .07 * k, y + .13 * k, x, y + .34 * k, x - .07 * k, y + .13 * k); poly(g, n % 2 ? '#e8f6fb' : '#c3e2ee', x, y, x, y + .34 * k, x - .07 * k, y + .13 * k);
}
export function chandelier(g, { w }, t) {
  const m = w / 2, top = -(CROWN[1] - RIM[1]);
  const light = g.createLinearGradient(0, 0, 0, 6.6); light.addColorStop(0, '#ffe7a038'); light.addColorStop(1, '#ffe7a000'); poly(g, light, .3, .3, w - .3, .3, w + 1.7, 6.6, -1.7, 6.6);
  // chain up to the ceiling rose
  for (let y = top - .2; y > top - 1.75; y -= .22) { g.save(); g.translate(m, y); line(g, Math.round(y / .22) % 2 ? '#ffcf4a' : '#bd7f14', .045, -.05, -.08, .05, -.08, .05, .08, -.05, .08, -.05, -.08); g.restore(); }
  poly(g, GILT, m - .5, -4.4, m + .5, -4.4, m + .3, -4.18, m + .08, -4.08, m - .08, -4.08, m - .3, -4.18);
  // strings of crystal, from the crown out to the rim
  for (let i = 0; i <= 8; i++) {
    const k = i / 4 - 1, x0 = m + k * .95, x1 = m + k * 2.45, sag = .35;
    for (let j = 1; j < 9; j++) { const f = j / 9, x = x0 + (x1 - x0) * f ** 1.7, y = top + .2 + (-top - .25) * f + Math.sin(f * Math.PI) * sag * Math.abs(k); poly(g, (i + j) % 2 ? '#a9cbdc' : '#e4f3f8', x, y - .09, x + .065, y, x, y + .09, x - .065, y); }
  }
  // stem with its glass balls
  rect(g, '#bd7f14', m - .06, top, .12, -top + .7); for (const [y, r] of [[-1.75, .24], [-1.2, .33], [-.6, .22]]) { g.save(); g.translate(m, y); poly(g, '#cf9016', ...ring(8, r, .4)); poly(g, '#ffda5e', ...ring(8, r * .6, .4).map((v) => v - r * .2)); g.restore(); }
  // arms curling out from the stem to every candle
  for (const d of [-1, 1]) for (const [x, sag] of [[2.35, .62], [1.5, .5]]) {
    const curve = (lift) => Array.from({ length: 9 }, (_, i) => { const a = i / 8 * Math.PI; return [m + d * (.15 + (x - .15) * (1 - Math.cos(a)) / 2), .25 + Math.sin(a) * sag - lift]; }).flat();
    line(g, '#a8680c', .13, ...curve(0)); line(g, '#ffcf4a', .05, ...curve(.035));
  }
  // the crown
  for (const x of [m - .85, m, m + .85]) candle(g, x, top, .34, t, .8);
  poly(g, '#a8680c', m - 1.1, top + .12, m + 1.1, top + .12, m + .8, top + .3, m - .8, top + .3); rect(g, GILT, m - 1.14, top, 2.28, .15); rect(g, '#ffe88a', m - 1.14, top, 2.28, .05);
  for (let i = 0; i < 9; i++) crystal(g, m - .96 + i * .24, top + .24, .8, i);
  // the rim
  for (let i = 0; i < 7; i++) candle(g, .3 + i * (w - .6) / 6, 0, .5 + (i % 2) * .12, t);
  poly(g, '#a8680c', -.02, .16, w + .02, .16, w - .3, .36, .3, .36); rect(g, GILT, -.08, 0, w + .16, .18); rect(g, '#ffe88a', -.08, 0, w + .16, .06);
  for (let i = 0; i < 14; i++) { const x = .2 + i * (w - .4) / 13; crystal(g, x, .32, 1.1 + (i % 2) * .5, i); }
  poly(g, '#a8680c', m - .5, .36, m + .5, .36, m + .22, .72, m - .22, .72); poly(g, GILT, m - .5, .36, m, .36, m - .04, .72, m - .22, .72); crystal(g, m, .7, 2, 1);
  // wax running over where it drips
  for (const x of DRIPS) { const d = x - RIM[0]; poly(g, '#c02238', d - .24, -.02, d + .24, -.02, d + .2, .3, d + .12, .2, d + .05, .56, d - .05, .56, d - .1, .24, d - .18, .4); poly(g, '#ee5a6e', d - .24, -.02, d, -.02, d - .04, .3, d - .1, .24, d - .18, .4); }
}

// ---- the fireplace: marble round the hearth, the chimney breast above
export function mantel(g, { w, h }) {
  const m = w / 2;
  // breast with a panel for the portraits, up to the ceiling
  rect(g, '#3f5a4c', m - 2.15, -11.5, 4.3, 11.5 - h); rect(g, '#5d7a69', m - 2.15, -11.5, .16, 11.5 - h); rect(g, '#2f463a', m + 1.97, -11.5, .18, 11.5 - h);
  for (const [d, k] of [[0, .06], [.13, .03]]) line(g, '#b08f4c', k, m - 1.8 + d, -6.95 - d, m - 1.8 + d, -11 + d, m + 1.8 - d, -11 + d, m + 1.8 - d, -6.95 - d, m - 1.8 + d - k / 2, -6.95 - d);
  // jambs, lintel with a carved crest, shelf
  for (const d of [-1, 1]) {
    const x = d < 0 ? m - 1.85 : m + 1.2;
    facet(g, MARBLE, x, -h + .5, .65, h - .5, .05); for (const k of [.17, .3, .43]) { rect(g, '#aaa496', x + k, -h + .95, .06, h - 1.45); rect(g, '#f0ece2', x + k - .03, -h + .95, .03, h - 1.45); }
    facet(g, '#c9c2b3', x - .07, -.32, .79, .32, .05); facet(g, '#e6e1d6', x - .05, -h + .62, .75, .2, .04);
  }
  facet(g, MARBLE, m - 1.85, -h + .2, 3.7, .52, .05);
  poly(g, '#aaa496', m - .5, -h + .24, m + .5, -h + .24, m + .36, -h + .82, m, -h + .98, m - .36, -h + .82); poly(g, '#efeae0', m - .5, -h + .24, m, -h + .24, m, -h + .98, m - .36, -h + .82); poly(g, GOLD, m - .2, -h + .66, m - .26, -h + .38, m - .1, -h + .5, m, -h + .32, m + .1, -h + .5, m + .26, -h + .38, m + .2, -h + .66);
  for (const d of [-1, 1]) poly(g, GOLD, m + d * .75, -h + .46, m + d * 1.0, -h + .34, m + d * 1.5, -h + .46, m + d * 1.0, -h + .58);
  poly(g, '#b5ae9f', .1, -h + .12, w - .1, -h + .12, w - .25, -h + .26, .25, -h + .26); rect(g, '#e6e1d6', 0, -h, w, .15); rect(g, '#fbf8f1', 0, -h, w, .05);
  // a pair of candlesticks and a vase stay on the shelf
  for (const x of [.4, w - .4]) { poly(g, '#a87c28', x - .2, -h, x - .06, -h - .12, x - .04, -h - .5, x - .16, -h - .58, x + .16, -h - .58, x + .04, -h - .5, x + .06, -h - .12, x + .2, -h); poly(g, '#f0cf72', x - .2, -h, x - .06, -h - .12, x - .04, -h - .5, x - .16, -h - .58, x, -h - .58, x, -h); rect(g, '#f1ead8', x - .07, -h - .98, .14, .4); rect(g, '#cfc6ae', x + .01, -h - .98, .06, .4); }
}
/** Logs and flames behind a folding spark guard; ashes once they are put out. */
export function hearth(g, t, got) {
  rect(g, '#1a1210', -1, -1.9, 2, 1.9);
  for (let r = 0; r < 5; r++) for (let i = -1; i < 4; i++) { const x = Math.max(-1, -1 + i * .55 + (r % 2) * .27), e = Math.min(1, -1 + i * .55 + (r % 2) * .27 + .5); if (e > x) rect(g, got ? '#2a2020' : '#43201a', x, -1.86 + r * .32, e - x, .27); }
  if (!got) {
    const w = (n) => Math.sin(t * 13 + n * 2.1) * .07, up = (n) => Math.sin(t * 9 + n * 1.7) * .1;
    poly(g, '#c9401c', -.78, -.2, -.84 + w(0), -.62, -.6 + w(1), -1.02 + up(1), -.42, -.8, -.24 + w(2), -1.42 + up(2), .02, -1.02, .24 + w(3), -1.56 + up(3), .42, -.92, .6 + w(4), -1.14 + up(4), .82 + w(5), -.6, .76, -.2);
    poly(g, '#ec7a26', -.6, -.2, -.62 + w(1), -.56, -.42 + w(2), -.78 + up(2), -.24, -.62, -.08 + w(3), -1.14 + up(3), .12, -.72, .3 + w(4), -1.06 + up(4), .46, -.62, .62 + w(5), -.7 + up(5), .6, -.2); poly(g, '#ffd069', -.36, -.2, -.36 + w(2), -.46, -.08 + w(4), -.76 + up(3), .1, -.46, .3 + w(1), -.68 + up(4), .4, -.2);
  } else for (const x of [-.35, .1, .4]) { const k = (t * .35 + x) % 1; g.save(); g.globalAlpha = .3 * (1 - k); g.translate(x + Math.sin(k * 6) * .08, -.45 - k * 1.1); poly(g, '#c9ccd2', ...ring(7, .1 + k * .14)); g.restore(); }
  for (const [x, y, a] of [[-.05, -.16, .06], [.05, -.36, -.16]]) place(g, x, y, 1, () => { rect(g, got ? '#2b2422' : '#4d2c1c', -.68, -.13, 1.36, .26); rect(g, got ? '#3d3431' : '#7a4a2c', -.68, -.13, 1.36, .08); poly(g, got ? '#4a403c' : '#b98254', .68, -.13, .76, 0, .68, .13, .6, 0); }, a);
  // three hinged leaves of brass mesh
  for (const [a, b, d] of [[-1.12, -.42, .07], [-.42, .42, 0], [.42, 1.12, -.07]]) {
    const h = 1.12, ya = d > 0 ? .06 : 0, yb = d < 0 ? .06 : 0;
    g.save(); g.beginPath(); g.moveTo(a, ya); g.lineTo(a, ya - h); g.lineTo(b, yb - h); g.lineTo(b, yb); g.clip(); g.strokeStyle = '#d8b36a90'; g.lineWidth = .022; g.beginPath();
    for (let x = a - 1.3; x < b + 1.3; x += .13) { g.moveTo(x, .1); g.lineTo(x + 1.25, -1.2); g.moveTo(x, .1); g.lineTo(x - 1.25, -1.2); } g.stroke(); g.restore();
    line(g, '#8f6a26', .085, a, ya, a, ya - h, b, yb - h, b, yb, a, ya); line(g, '#eac566', .035, a - .015, ya, a - .015, ya - h - .015, b, yb - h - .015);
  }
  poly(g, '#eac566', -.16, -1.12, -.1, -1.26, 0, -1.32, .1, -1.26, .16, -1.12);
}

// ---- the rest
/** A gallery on corbels with a balustrade, before a tall window. */
export function gallery(g, { w }, t) {
  // the window, night outside
  const x0 = .75, x1 = 2.75, top = -4.9, m = (x0 + x1) / 2;
  poly(g, '#8f8a7c', x0 - .16, 0, x0 - .16, top + .7, x0 + .25, top + .05, m, top - .2, x1 - .25, top + .05, x1 + .16, top + .7, x1 + .16, 0); poly(g, '#26385e', x0, 0, x0, top + .75, x0 + .34, top + .2, m, top, x1 - .34, top + .2, x1, top + .75, x1, 0);
  poly(g, '#3b5284', x0, -1.7, x0, -2.9, x1, -4.1, x1, -3.1); poly(g, '#f1e8c0', ...ring(9, .27).map((v, i) => (i % 2 ? v - 3.7 : v + 2.2))); poly(g, '#26385e', ...ring(9, .22).map((v, i) => (i % 2 ? v - 3.78 : v + 2.32)));
  for (const [x, y] of [[1.05, -3.9], [1.4, -2.6], [2.4, -2.5], [1.2, -1.9], [1.62, -4.35]]) rect(g, '#dfe6f5', x, y, .05, .05);
  poly(g, '#1c2a3c', x0, 0, x0, -1.35, 1.1, -1.75, 1.35, -1.3, 1.8, -1.6, 2.2, -1.2, x1, -1.5, x1, 0);
  rect(g, '#b5ae9f', m - .04, top + .05, .08, 4.9); for (const y of [-1.5, -2.8, -4.05]) rect(g, '#b5ae9f', x0, y, x1 - x0, .07);
  for (const d of [-1, 1]) { const e = d < 0 ? x0 - .3 : x1 + .3, q = (v) => e - d * v; poly(g, '#6d1e2e', q(0), top - .15, q(.85), top - .15, q(.62), -2.6, q(.3), -1.75, q(.5), 0, q(0), 0); poly(g, '#9a3345', q(0), top - .15, q(.32), top - .15, q(.24), -2.4, q(.12), -1.75, q(.2), 0, q(0), 0); poly(g, '#4d1220', q(.6), top - .15, q(.85), top - .15, q(.62), -2.6, q(.45), -2.2); rect(g, GOLD, Math.min(q(-.02), q(.36)), -1.84, .38, .14); }
  rect(g, GOLD, x0 - .5, top - .24, x1 - x0 + 1, .1); for (const x of [x0 - .5, x1 + .5]) place(g, x, top - .19, 1, () => poly(g, '#f0cf72', ...ring(8, .13)));
  // slab on two corbels, then the balustrade
  for (const x of [.1, w - 1.05]) { poly(g, '#8f8a7c', x, .3, x + .8, .3, x + .72, .52, x + .36, .7, x + .3, 1.1, x, 1.3); poly(g, '#c9c2b3', x, .3, x + .4, .3, x + .3, .6, x + .14, 1, x, 1.3); }
  for (let x = .3; x < w - .45; x += .42) { poly(g, '#8a5a38', x - .05, 0, x + .05, 0, x + .1, -.36, x + .04, -.62, x + .07, -.9, x - .07, -.9, x - .04, -.62, x - .1, -.36); poly(g, '#c08a5c', x - .05, 0, x, 0, x, -.9, x - .07, -.9, x - .04, -.62, x - .1, -.36); }
  rect(g, '#6a3820', -.05, -1.06, w - .1, .18); rect(g, '#b5713f', -.05, -1.06, w - .1, .07);
  facet(g, '#8a4f2c', w - .34, -1.2, .3, 1.2, .04); poly(g, GOLD, ...ring(9, .19).map((v, i) => (i % 2 ? v - 1.38 : v + w - .19))); poly(g, '#f6dc8c', ...ring(9, .1).map((v, i) => (i % 2 ? v - 1.42 : v + w - .23)));
  poly(g, '#a59f90', 0, .14, w, .14, w - .12, .34, 0, .34); rect(g, '#d9d3c6', 0, 0, w + .06, .17); rect(g, '#f4f0e6', 0, 0, w + .06, .055);
}
export function sofa(g, { w, h }) {
  const seat = 1.05, V = VELVET;
  for (const x of [.25, w - .4]) { poly(g, '#a87c28', x - .1, -.24, x + .22, -.24, x + .1, 0, x, 0); poly(g, '#f0cf72', x - .1, -.24, x + .04, -.24, x + .04, 0, x, 0); }
  // buttoned back under a gilded rail that is flat to stand on
  rect(g, shade(V, -.18), .16, -h + .1, w - .32, h - .5);
  const n = 6, d = (w - .5) / n;
  for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) { const x = .25 + i * d, y = -h + .24 + r * .5; poly(g, shade(V, .16), x, y + .25, x + d / 2, y, x + d / 2, y + .25); poly(g, V, x + d / 2, y, x + d, y + .25, x + d / 2, y + .25); poly(g, shade(V, -.1), x, y + .25, x + d / 2, y + .25, x + d / 2, y + .5); poly(g, shade(V, -.3), x + d, y + .25, x + d / 2, y + .5, x + d / 2, y + .25); rect(g, GOLD, x + d / 2 - .03, y - .03, .06, .06); }
  for (const [x, k] of [[.42, 1], [w / 2, 0]]) { const cw = w / 2 - .42; poly(g, shade(V, .08), x, -seat + .06, x + .06, -seat - .06, x + cw - .06, -seat - .06, x + cw, -seat + .06, x + cw, -.62, x, -.62); poly(g, shade(V, .32), x, -seat + .06, x + .06, -seat - .06, x + cw - .06, -seat - .06, x + cw, -seat + .06); if (k) rect(g, shade(V, -.4), x + cw - .02, -seat, .04, .4); }
  rect(g, shade(V, -.28), .2, -.64, w - .4, .34); rect(g, GOLD, .16, -.34, w - .32, .1); for (let x = .3; x < w - .3; x += .2) rect(g, '#f0cf72', x, -.42, .05, .05);
  for (const s of [-1, 1]) { const x = s < 0 ? 0 : w - .46; rect(g, shade(V, s < 0 ? 0 : -.25), x + .04, -1.3, .38, 1.02); g.save(); g.translate(x + .23, -1.4); poly(g, shade(V, s < 0 ? .1 : -.1), ...ring(9, .29)); poly(g, shade(V, .35), ...ring(9, .29).map((v) => v * .62 - .05)); poly(g, GOLD, ...ring(6, .07)); g.restore(); }
  // a cushion left askew
  place(g, .95, -1.35, 1, () => { poly(g, '#c79a45', -.34, -.3, 0, -.25, .33, -.31, .28, 0, .34, .3, 0, .25, -.33, .31, -.28, 0); poly(g, '#e6c277', -.34, -.3, 0, -.25, .33, -.31, 0, 0, -.33, .31, -.28, 0); }, .3);
  poly(g, shade(GOLD, -.25), .1, -h + .1, w - .1, -h + .1, w - .2, -h + .22, .2, -h + .22); rect(g, GOLD, .04, -h, w - .08, .13); rect(g, '#f6dc8c', .04, -h, w - .08, .045);
}
export function urn(g, { tint }) {
  const c = tint; poly(g, shade(c, -.3), -.24, 0, -.14, -.16, -.4, -.7, -.36, -1.02, -.14, -1.24, -.22, -1.42, .22, -1.42, .14, -1.24, .36, -1.02, .4, -.7, .14, -.16, .24, 0); poly(g, c, -.24, 0, -.14, -.16, -.4, -.7, -.36, -1.02, -.14, -1.24, -.22, -1.42, .04, -1.42, 0, -1.24, .08, -.7, .02, 0); poly(g, shade(c, .35), -.4, -.7, -.36, -1.02, -.14, -1.24, -.2, -.72);
  poly(g, GOLD, -.39, -.78, .39, -.78, .4, -.66, -.4, -.66); rect(g, GOLD, -.24, -1.46, .48, .07);
}

export const WALL = {
  paper: ['#24584a', '#2b6455', '#4d8a70'], panel: ['#9a6238', '#5e3524', '#4c291c', '#7d4a31', '#351b13'],
  // a damask crown over a leaf
  motif: (g, c) => { poly(g, c, 0, -.36, .09, -.16, .24, -.26, .16, 0, 0, .06, -.16, 0, -.24, -.26, -.09, -.16); poly(g, c, 0, .1, .1, .22, 0, .42, -.1, .22); },
};
