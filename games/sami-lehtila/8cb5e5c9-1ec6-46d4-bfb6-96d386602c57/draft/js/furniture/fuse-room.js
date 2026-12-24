// fuse room: the furniture drawn for it. `done` holds the power once the main switch is on
import { greyed, line, place, poly, rect, rnd, shade } from '../props.js';
import { BOLT, BRASS, CHINA, COPPER, DARK, ELECTRODES, GREEN, RED, SOCKETS, STEEL, TEAL, disc, facet, flash, powered, smooth, tellMains } from '../rooms/fuse-room-plan.js';

const live = (done) => !!done?.has('power');
/** A pilot light: red while the mains are off. */
const pilot = (g, x, y, on, t, n = 0) => { disc(g, DARK, x, y, .13, 8); disc(g, on ? (Math.sin(t * 5 + n * 2) > -.5 ? '#6cff74' : '#2f9a3c') : '#7a2a28', x, y, .09, 8); };
/** Ribbed china standing at x, y, `h` tall. */
const insulator = (g, x, y, h, r = .2) => {
  rect(g, shade(CHINA, -.3), x - r * .45, y - h, r * .9, h); const n = Math.max(2, Math.round(h / .2));
  for (let i = 0; i < n; i++) { const v = y - (i + .25) * h / n, k = r * (1 - i / n * .25); poly(g, shade(CHINA, -.22), x - k, v, x + k, v, x + k * .6, v - h / n * .6, x - k * .6, v - h / n * .6); poly(g, CHINA, x - k, v, x + k * .1, v, x + k * .05, v - h / n * .6, x - k * .6, v - h / n * .6); }
};
const sign = (g, x, y, s) => { poly(g, DARK, x - s * .6, y, x, y - s * 1.04, x + s * .6, y); poly(g, BOLT, x - s * .46, y - s * .08, x, y - s * .88, x + s * .46, y - s * .08); flash(g, DARK, x, y - s * .37, s * .52); };

// ---- the wall: plaster over glazed tiles, a striped band between, conduits up to the ceiling
export function wall(g, w, h) {
  rect(g, '#8d7c55', 0, -h, w, h);
  for (let i = 0; i < 16; i++) { const x = rnd(i) * w, y = -4 - rnd(i + 30) * 7, r = .7 + rnd(i + 60) * 1.1; poly(g, i % 2 ? '#978660' : '#82724d', x - r, y, x - r * .3, y - r * .5, x + r, y - r * .3, x + r * .8, y + r * .4, x - r * .2, y + r * .5); }
  rect(g, '#1f4a49', 0, -3, w, 3);
  for (let r = 0; r < 5; r++) for (let x = -(r % 2) * .5, i = 0; x < w; x += 1, i++) { const a = Math.max(0, x), c = shade('#2f7f7a', (rnd(r * 23 + i) - .55) * .22), y = -2.95 + r * .55, W = Math.min(w, x + 1) - a - .04; rect(g, c, a + .02, y, W, .51); rect(g, shade(c, .2), a + .02, y, W, .05); }
  rect(g, '#1c2126', 0, -.24, w, .24); rect(g, '#d8ae2e', 0, -3.3, w, .32); for (let x = -.2; x < w; x += .8) poly(g, '#22262b', x, -2.98, x + .4, -2.98, x + .7, -3.3, x + .3, -3.3); rect(g, '#f1d06a', 0, -3.33, w, .05);
  for (const [xs, c] of [[[.5, .68, .86], STEEL], [[8, 8.16], COPPER], [[14.95, 15.45], STEEL], [[19.2, 19.4, 19.6], COPPER]]) for (const x of xs) { rect(g, shade(c, -.35), x, -h, .12, h - 3.3); rect(g, shade(c, .1), x, -h, .05, h - 3.3); }
  for (const x of [.42, 19.1]) for (const y of [-9.6, -6.6, -3.9]) rect(g, DARK, x, y, .68, .12);
  rect(g, '#4b4436', 0, -h, w, .3); rect(g, '#6b614a', 0, -h + .26, w, .06);
}
/** The dusk of a room without power. It goes when the lights come on. */
export function dusk(g, f, t, done) { const k = live(done) ? 1 - smooth(powered(t) / .5) : 1; if (k > 0) { g.globalAlpha *= k; poly(g, '#0c122670', 0, 0, 20, 0, 20, -11.5, 0, -11.5); } }
export function post(g, { w, h, button }, t, done) {
  facet(g, '#4d5c69', 0, -h, w, h, .05); for (let y = -.5; y > -h; y -= .8) disc(g, STEEL, w / 2, y, .05, 6);
  for (let y = -3.1; y < -.4; y += .55) poly(g, '#d8ae2e', .05, y + .3, w - .05, y, w - .05, y + .25, .05, y + .55);
  if (!button) return;
  const on = live(done), c = on ? '#ffd23a' : '#4a3a34', k = on ? Math.max(0, Math.sin(t * 4)) * .35 : 0;
  greyed(on ? 0 : .6, () => {
    facet(g, DARK, -.03, -2.2, w + .06, 1.05, .04);
    for (const [y, d] of [[-1.92, -1], [-1.43, 1]]) { const m = w / 2; disc(g, on ? '#7a5a12' : '#2b2624', m, y, .2, 10); poly(g, shade(c, k), m - .13, y - d * .08, m + .13, y - d * .08, m, y + d * .13); }
  });
}
export function lamp(g, f, t, done) {
  const on = live(done), s = powered(t), k = !on ? 0 : s < .7 && Math.sin(s * 45) < 0 ? .3 : 1;
  if (k) { const l = g.createLinearGradient(0, 0, 0, 6); l.addColorStop(0, '#ffe79a66'); l.addColorStop(1, '#ffe79a00'); g.save(); g.globalAlpha *= k; poly(g, l, -.4, 0, .4, 0, 2.7, 6, -2.7, 6); g.restore(); }
  rect(g, DARK, -.04, -1.3, .08, .7); poly(g, shade(TEAL, -.3), -.5, -.3, -.2, -.7, .2, -.7, .5, -.3); poly(g, TEAL, -.5, -.3, -.2, -.7, 0, -.7, 0, -.3); disc(g, k ? '#fff6cf' : '#59646b', 0, -.16, .24, 8);
  for (const x of [-.26, 0, .26]) line(g, DARK, .035, x, -.3, x * .8, .12); line(g, DARK, .035, -.28, -.08, .28, -.08);
}

// ---- the electrodes the arc uses: a copper ball on china, on a plate of its own
export function electrodes(g) {
  for (const [x, up] of ELECTRODES) { facet(g, '#4d5c69', x - .24, -up + .92, .48, .2, .04); insulator(g, x, -up + .94, .76, .24); disc(g, shade(COPPER, -.3), x, -up, .25, 9); disc(g, COPPER, x - .02, -up - .02, .21, 9); disc(g, shade(COPPER, .5), x - .07, -up - .08, .08, 7); }
}

// ---- the levels. They hang in the air on their own magnetism: the thing rocks a little, its
// pale upper edge, which js/render.js draws, stays where it is
const deck = (g, { w, x }, t, done, draw) => greyed(.3, () => {
  place(g, w / 2, .03 + Math.sin(t * 1.7 + x) * .025, 1, () => draw(w / 2), Math.sin(t * 1.3 + x * 2) * .008);
  if (live(done)) for (let i = 0; i < 3; i++) { const f = (t * 1.1 + i / 3) % 1, r = w * .3 * (1 - f * .6), y = .95 + f * .4; g.save(); g.globalAlpha *= .7 * (1 - f); line(g, '#6fd4ff', .05, w / 2 - r, y, w / 2, y + .1, w / 2 + r, y); g.restore(); }
});
/** A china insulator, its widest plate up. */
export function plate(g, f, t, done) {
  deck(g, f, t, done, (m) => {
    rect(g, shade(COPPER, -.2), -.11, .6, .22, .3); rect(g, shade(COPPER, .2), -.11, .6, .08, .3); disc(g, COPPER, 0, .92, .15, 8);
    for (const [y, k, h] of [[.46, .42, .2], [.26, .68, .2], [0, 1, .26]]) { const r = m * k; rect(g, shade(CHINA, -.45), -r * .55, y, r * 1.1, h); poly(g, shade(CHINA, -.22), -r, y, r, y, r * .86, y + h * .85, -r * .86, y + h * .85); poly(g, CHINA, -r, y, r * .25, y, r * .15, y + h * .85, -r * .86, y + h * .85); }
  });
}
/** A big cartridge fuse, its wire behind a window. */
export function cartridge(g, f, t, done) {
  deck(g, f, t, done, (m) => {
    const h = .62, e = .46;
    poly(g, shade(CHINA, -.25), -m + e, 0, m - e, 0, m - e, h, -m + e, h); rect(g, CHINA, -m + e, 0, m * 2 - e * 2, h * .62);
    rect(g, DARK, -m + e + .2, .2, m * 2 - e * 2 - .4, .24); line(g, live(done) ? '#ffb52e' : RED, .06, ...Array.from({ length: 9 }, (_, i) => [-m + e + .25 + i * (m * 2 - e * 2 - .5) / 8, .32 + (i % 2 ? .06 : -.06)]).flat());
    for (const d of [-1, 1]) { const x = d < 0 ? -m : m - e; poly(g, shade(BRASS, -.3), x, 0, x + e, 0, x + e, h + .05, x + .06, h + .05, x, h - .05); rect(g, BRASS, x, 0, e, h * .5); rect(g, shade(BRASS, .35), x + .06, .12, e - .12, .08); rect(g, shade(BRASS, -.45), d < 0 ? x + e - .07 : x, 0, .07, h + .05); }
  });
}
/** A reel lying flat, cable wound between its two boards. */
export function reel(g, f, t, done) {
  const c = f.color ?? RED;
  deck(g, f, t, done, (m) => {
    rect(g, shade(c, -.4), -m * .78, .16, m * 1.56, .5);
    for (let i = 0; i < 3; i++) { const y = .18 + i * .16; rect(g, c, -m * .78, y, m * 1.56, .13); rect(g, shade(c, .4), -m * .78, y, m * .9, .04); }
    line(g, c, .1, m * .7, .6, m * .95, .72, m * .9, 1.02); rect(g, BRASS, m * .9 - .07, 1, .14, .12);
    for (const [y, k] of [[.64, .92], [0, 1]]) { rect(g, '#8a5a34', -m * k, y, m * 2 * k, .2); rect(g, '#c08a54', -m * k, y, m * 1.2 * k, .2); rect(g, '#5d3b22', -m * k, y + .16, m * 2 * k, .04); }
  });
}

// ---- flat on the wall and paler than the levels: nothing here can be stood on
const flat = (g, draw) => greyed(.75, () => { g.save(); g.globalAlpha *= .62; draw(); g.restore(); });
export const warning = (g) => flat(g, () => sign(g, 0, 0, 1.3));
/** Three meters. Their needles lie at zero until the power is on. */
export const meters = (g, { w }, t, done) => flat(g, () => {
  rect(g, '#59483c', 0, 0, w, 1.3); rect(g, '#6d5949', .06, .06, w - .12, 1.18);
  for (let i = 0; i < 3; i++) {
    const x = .48 + i * (w - .96) / 2, y = .65, k = live(done) ? smooth(powered(t) * 1.2 - i * .3) * (.62 + .22 * Math.sin(t * (2.3 + i) + i * 2) + .05 * Math.sin(t * 31 + i)) : 0, a = Math.PI * (1.12 + .76 * k);
    disc(g, shade(BRASS, -.2), x, y, .38, 12); disc(g, '#e2dac6', x, y, .31, 12);
    for (let j = 0; j < 5; j++) { const q = Math.PI * (1.12 + .19 * j); line(g, j > 2 ? RED : DARK, .04, x + Math.cos(q) * .19, y + .06 + Math.sin(q) * .19, x + Math.cos(q) * .27, y + .06 + Math.sin(q) * .27); }
    line(g, RED, .05, x, y + .08, x + Math.cos(a) * .26, y + .08 + Math.sin(a) * .26); disc(g, DARK, x, y + .08, .06, 7);
  }
});
/** The marble board with its sockets; those that shoot are empty here. */
export const fuseboard = (g, { w }, t, done) => flat(g, () => {
  const h = 2.2, c = '#a9aca6';
  rect(g, shade(c, -.4), 0, 0, w, h); rect(g, c, .07, .07, w - .14, h - .14); for (const p of [[.3, .3, .9, .9, 1.1, 1.8, 1.7, 2.1], [2, .2, 2.3, 1, 3, 1.4]]) line(g, shade(c, -.16), .03, ...p);
  for (const y of [.62, 1.55]) rect(g, shade(COPPER, -.1), .2, y - .05, w - .4, .12);
  for (const { x, y, fires } of SOCKETS) {
    if (fires !== undefined) poly(g, '#3a3232', x - .5, y + .3, x - .2, y - .1, x - .1, y - .5, x + .1, y - .2, x + .45, y - .4, x + .24, y + .1, x + .3, y + .45, x, y + .22);
    disc(g, shade(BRASS, -.15), x, y, .28, 10); disc(g, fires === undefined ? CHINA : '#120e10', x, y, .2, 9); if (fires === undefined) disc(g, live(done) ? '#6cff74' : RED, x, y, .08, 6);
  }
});
// ---- the main switch: a man-high knife switch. `on` once he has thrown it
export function mainSwitch(g, t, on) {
  tellMains(on, t); const s = powered(t), k = on ? smooth(s / .16) : 0;
  poly(g, DARK, -.72, 0, .72, 0, .6, -.2, -.6, -.2); for (const x of [-.45, .3]) rect(g, '#59656f', x, -.75, .15, .6);
  facet(g, '#6b3a2c', -.75, -2.95, 1.5, 2.3); facet(g, '#d9ded9', -.62, -2.82, 1.24, 2.04, .05);
  sign(g, -.34, -2.24, .44); disc(g, DARK, .36, -2.5, .17, 9); disc(g, on ? GREEN : RED, .36, -2.5, .13, 9); disc(g, on ? '#d6ffd0' : '#ff9a8a', .32, -2.54, .05, 6);
  // two copper jaws above, two hinges below, and the knives between them
  for (const x of [-.26, .26]) { facet(g, shade(COPPER, -.1), x - .11, -2.08, .22, .34, .03); rect(g, DARK, x - .03, -2.08, .06, .24); facet(g, shade(COPPER, -.1), x - .11, -1.12, .22, .26, .03); }
  // pulled down towards the viewer it is short; thrown, it stands up in the jaws
  const y0 = -.98, tip = y0 + .3 - 1.28 * k;
  for (const x of [-.26, .26]) { poly(g, shade(COPPER, -.25), x - .06, y0, x + .06, y0, x + .06, tip, x - .06, tip); poly(g, '#ffb070', x - .06, y0, x, y0, x, tip, x - .06, tip); }
  const bar = on ? tip + .16 : tip; rect(g, '#7d1220', -.42, bar - .1, .84, .24); rect(g, '#ff4b4b', -.42, bar - .1, .84, .13);
  poly(g, '#a5182a', -.11, bar, .11, bar, .14, bar + .5, -.14, bar + .5); poly(g, '#ff4b4b', -.11, bar, 0, bar, 0, bar + .5, -.14, bar + .5);
  if (on && s < .9) for (let i = 0; i < 16; i++) { const a = rnd(i) * Math.PI * 2, r = s * (1.5 + rnd(i + 20) * 2), x = Math.cos(a) * r, y = -1.95 + Math.sin(a) * r + s * s * 2; rect(g, i % 2 ? '#ffe37a' : '#8fd8ff', x - .05, y - .05, .1 * (1 - s / .9) + .02, .1 * (1 - s / .9) + .02); }
}
