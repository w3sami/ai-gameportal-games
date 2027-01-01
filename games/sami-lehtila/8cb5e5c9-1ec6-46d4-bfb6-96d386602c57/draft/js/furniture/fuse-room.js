// fuse room: the furniture drawn for it. `done` holds the power once the main switch is on
import { callButtons, greyed, line, poly, rect, rnd, shade } from '../props.js';
import { BOLT, BRASS, CHINA, COPPER, DARK, GREEN, RED, SOCKETS, STEEL, TEAL, disc, facet, flash, powered, smooth, tellMains } from '../rooms/fuse-room-plan.js';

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
  if (button) callButtons(g, w, t, done);
}
export function lamp(g, f, t, done) {
  const on = live(done), s = powered(t), k = !on ? 0 : s < .7 && Math.sin(s * 45) < 0 ? .3 : 1;
  if (k) { const l = g.createLinearGradient(0, 0, 0, 6); l.addColorStop(0, '#ffe79a66'); l.addColorStop(1, '#ffe79a00'); g.save(); g.globalAlpha *= k; poly(g, l, -.4, 0, .4, 0, 2.7, 6, -2.7, 6); g.restore(); }
  rect(g, DARK, -.04, -1.3, .08, .7); poly(g, shade(TEAL, -.3), -.5, -.3, -.2, -.7, .2, -.7, .5, -.3); poly(g, TEAL, -.5, -.3, -.2, -.7, 0, -.7, 0, -.3); disc(g, k ? '#fff6cf' : '#59646b', 0, -.16, .24, 8);
  for (const x of [-.26, 0, .26]) line(g, DARK, .035, x, -.3, x * .8, .12); line(g, DARK, .035, -.28, -.08, .28, -.08);
}

// ---- the electrodes the arc uses: a copper ball on china, on a plate of its own
export const electrodes = (poles) => function electrodes(g) {
  for (const [x, up] of poles) { facet(g, '#4d5c69', x - .24, -up + .92, .48, .2, .04); insulator(g, x, -up + .94, .76, .24); disc(g, shade(COPPER, -.3), x, -up, .25, 9); disc(g, COPPER, x - .02, -up - .02, .21, 9); disc(g, shade(COPPER, .5), x - .07, -up - .08, .08, 7); }
};

// ---- the levels: the machines of the room, hung in the air and still. `size` is how large the machine is
// drawn and `tall` its height before that; a machine without `tall` is drawn down from its upper edge
const afloat = (draw, size = 1, tall = 0) => (g, f, t, done) => greyed(.15, () => {
  g.save(); g.translate(0, .03); g.scale(size, size); g.translate(0, tall); draw(g, { w: f.w / size, h: tall }, t, done); g.restore();
});
/** Hums and shakes once it has power. */
function transformer(g, { w, h }, t, done) {
  const on = live(done), c = '#5f8f6a';
  g.translate(on ? Math.sin(t * 58) * .015 : 0, 0);
  rect(g, shade(c, -.45), .1, -h + .2, w - .2, h - .42);
  for (let i = 0; i < 9; i++) { const x = .14 + i * (w - .42) / 8; rect(g, shade(c, -.15), x, -h + .5, .15, h - .82); rect(g, shade(c, .22), x, -h + .5, .05, h - .82); }
  facet(g, c, .55, -1.72, w - 1.1, 1.18); sign(g, w / 2 - .3, -.7, .85); pilot(g, w - .85, -1.42, on, t); pilot(g, w - .85, -1.08, on, t, 1);
  rect(g, STEEL, w - .97, -.86, .24, .1);
  facet(g, shade(c, .08), 0, -h, w, .3); for (let x = .2; x < w; x += .4) disc(g, STEEL, x, -h + .16, .045, 6);
}
/** Three meters. Their needles lie at zero until the power is on. */
function meters(g, { w }, t, done) {
  const on = live(done), h = 1.35;
  facet(g, '#7a5236', .1, .12, w - .2, h); facet(g, '#a8784c', -.05, 0, w + .1, .2);
  for (let i = 0; i < 3; i++) {
    const x = .58 + i * (w - 1.16) / 2, y = .84, k = on ? smooth(powered(t) * 1.2 - i * .3) * (.62 + .22 * Math.sin(t * (2.3 + i) + i * 2) + .05 * Math.sin(t * 31 + i)) : 0, a = Math.PI * (1.12 + .76 * k);
    disc(g, shade(BRASS, -.3), x, y + .02, .43, 12); disc(g, BRASS, x, y, .4, 12); disc(g, '#f6efdf', x, y, .33, 12);
    for (let j = 0; j < 5; j++) { const q = Math.PI * (1.12 + .19 * j); line(g, j > 2 ? RED : DARK, .04, x + Math.cos(q) * .2, y + .06 + Math.sin(q) * .2, x + Math.cos(q) * .29, y + .06 + Math.sin(q) * .29); }
    line(g, RED, .045, x, y + .08, x + Math.cos(a) * .27, y + .08 + Math.sin(a) * .27); disc(g, DARK, x, y + .08, .06, 7);
  }
}
/** Coils of cable under a tray. */
function reels(g, { w }) {
  [[.55, RED, .46], [1.32, '#3f78c0', .54], [2.05, '#d8ae2e', .44]].forEach(([x, c, r]) => { const y = .2 + r; disc(g, shade(c, -.35), x, y + .04, r, 12); disc(g, c, x - .02, y, r - .03, 12); for (const q of [.76, .56]) { disc(g, shade(c, -.3), x, y, r * q, 11); disc(g, shade(c, .12), x - .01, y - .01, r * q - .035, 11); } disc(g, '#5a5344', x, y, r * .36, 9); line(g, c, .08, x + r * .7, y + r * .6, x + r * .85, y + r + .15, x + r * .7, y + r + .3); });
  facet(g, STEEL, 0, 0, w, .22); for (let x = .2; x < w - .2; x += .36) rect(g, shade(STEEL, -.4), x, .08, .2, .07);
}
/** Glass jars with lead plates in acid, which boils once there is power. */
function jars(g, { w, h }, t, done) {
  const on = live(done), n = 3, W = (w - .3) / n;
  for (const x of [.1, w - .28]) rect(g, '#5d3f2a', x, -h, .18, h); facet(g, '#8a603f', 0, -.62, w, .2); rect(g, '#5d3f2a', .1, -.28, w - .2, .12);
  for (let i = 0; i < n; i++) {
    const x = .15 + i * W + .06, z = W - .12, top = -h + .42, y = -.62;
    rect(g, '#b9dfe066', x, top, z, y - top); rect(g, on ? '#7fdc6acc' : '#5f9a6acc', x + .05, top + .3, z - .1, y - top - .35);
    for (let j = 0; j < 4; j++) rect(g, j % 2 ? '#7a4a3a' : '#5a6470', x + .12 + j * (z - .3) / 3.4, top + .12, .09, y - top - .3);
    if (on) for (let j = 0; j < 5; j++) { const f = (t * .9 + j / 5 + i * .13) % 1; disc(g, '#e9ffd8', x + .12 + rnd(i * 5 + j) * (z - .24), y - .12 - f * (y - top - .5), .035 + f * .03, 6); }
    rect(g, '#ffffff70', x + .05, top + .08, .06, y - top - .2); rect(g, DARK, x - .02, top - .06, z + .04, .12);
    for (const [d, c] of [[.18, RED], [z - .26, '#3f78c0']]) facet(g, c, x + d, top - .18, .12, .14, .02);
    if (i) line(g, COPPER, .07, x - .3, top - .18, x - .06, top - .24, x + .22, top - .18);
  }
  facet(g, '#a8784c', -.05, -h, w + .1, .18);
}
/** The high-voltage locker; behind its mesh a coil that glows with the power. */
function cabinet(g, { w, h }, t, done) {
  const on = live(done), c = '#4a7390';
  rect(g, DARK, .1, -.2, w - .2, .2); facet(g, c, 0, -h, w, h - .18, .08); facet(g, shade(c, .12), -.06, -h, w + .12, .22);
  rect(g, DARK, .3, -h + .45, w - .6, 1.75); const mid = w / 2;
  rect(g, '#59454a', mid - .16, -h + .6, .32, 1.55); for (let i = 0; i < 7; i++) { const y = -h + .68 + i * .2, k = on ? .5 + .5 * Math.sin(t * 7 - i) : 0; poly(g, k > .3 ? shade('#ff8a2e', k * .35) : shade(COPPER, -.2), mid - .5, y, mid + .5, y + .04, mid + .5, y + .15, mid - .5, y + .11); }
  for (let x = .42; x < w - .3; x += .22) line(g, '#8fa6b4', .025, x, -h + .45, x, -h + 2.2); for (let y = -h + .56; y < -h + 2.2; y += .22) line(g, '#8fa6b4', .025, .3, y, w - .3, y);
  sign(g, mid, -.75, 1.25); rect(g, shade(c, -.35), w - .36, -1.95, .12, .6); rect(g, STEEL, w - .36, -1.95, .05, .6);
  for (const y of [-h + .6, -.9]) rect(g, shade(c, -.45), .02, y, .1, .4); pilot(g, .3, -2.25, on, t); pilot(g, .3, -1.95, on, t, 2);
}
/** Copper bars on china under a steel beam. */
function busbars(g, { w }, t, done) {
  for (let i = 0; i < 4; i++) { const x = .35 + i * (w - .7) / 3; g.save(); g.translate(x, .2); g.scale(1, -1); insulator(g, 0, 0, .55, .2); g.restore(); }
  for (const y of [.7, .88]) { rect(g, shade(COPPER, -.35), .1, y, w - .2, .12); rect(g, shade(COPPER, .15), .1, y, w - .2, .05); }
  if (live(done)) { const x = .3 + (t * 3) % (w - .7); rect(g, '#fff0a0', x, .7, .35, .05); rect(g, '#fff0a0', w - x - .35, .88, .35, .05); }
  facet(g, '#5a6875', 0, 0, w, .24);
}
export const LEVELS = { transformer: afloat(transformer, .62, 2.4), meters: afloat(meters, .9), coils: afloat(reels, .78), jars: afloat(jars, .75, 2.2), locker: afloat(cabinet, .62, 3.5), reels: afloat(reels, .94), bars: afloat(busbars, .85) };
for (const [name, look] of Object.entries(LEVELS)) Object.defineProperty(look, 'name', { value: name });

/** The marble board with its sockets, flat on the wall; those that shoot are empty here. */
export function fuseboard(g, { w }, t, done) {
  const h = 2.2, c = '#cfd3cf';
  rect(g, shade(c, -.45), .06, .1, w, h); rect(g, c, 0, .1, w, h - .08); poly(g, shade(c, .3), 0, .1, w * .6, .1, w * .35, h, 0, h); for (const p of [[.3, .3, .9, .9, 1.1, 1.8, 1.7, 2.1], [2, .2, 2.3, 1, 3, 1.4]]) line(g, shade(c, -.16), .03, ...p);
  for (const y of [.62, 1.55]) { rect(g, shade(COPPER, -.3), .2, y - .05, w - .4, .14); rect(g, COPPER, .2, y - .05, w - .4, .07); }
  for (const { x, y, fires } of SOCKETS) {
    disc(g, shade(BRASS, -.35), x, y + .03, .32, 10); disc(g, BRASS, x, y, .3, 10); disc(g, DARK, x, y, .22, 10);
    if (fires !== undefined) { poly(g, '#3a3232', x - .5, y + .3, x - .2, y - .1, x - .1, y - .5, x + .1, y - .2, x + .45, y - .4, x + .24, y + .1, x + .3, y + .45, x, y + .22); disc(g, shade(BRASS, -.2), x, y, .24, 9); disc(g, '#120e10', x, y, .18, 9); continue; }
    disc(g, CHINA, x, y, .22, 8); disc(g, '#ffffff', x - .04, y - .05, .13, 8); disc(g, live(done) ? '#6cff74' : RED, x, y, .07, 6);
  }
  facet(g, BRASS, -.1, 0, w + .2, .17, .04); rect(g, shade(BRASS, -.35), 0, h, w, .08);
}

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
