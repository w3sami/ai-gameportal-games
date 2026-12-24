// landing: the furniture drawn for it
import { breathAt } from '../enemies/landing.js';
import { eyes, gaze, greyed, line, place, poly, rect, ring, rnd, shade } from '../props.js';
import { BEAT, BOX, FLIGHTS, FOOT, GAP, HORN, LANTERN, RAIL, TAU, TICKER, pulse } from '../rooms/landing-plan.js';

const OAK = '#a0602f', BRASS = '#d9a63c', CARPET = '#a8283c';
const facet = (g, c, x, y, w, h, d = .06) => { rect(g, c, x, y, w, h); poly(g, shade(c, .22), x, y, x + w, y, x + w - d, y + d, x + d, y + d, x + d, y + h - d, x, y + h); poly(g, shade(c, -.25), x + w, y, x + w, y + h, x, y + h, x + d, y + h - d, x + w - d, y + h - d, x + w - d, y + d); };
const disc = (g, c, x, y, r, n = 10) => { g.save(); g.translate(x, y); poly(g, c, ...ring(n, r, .3)); g.restore(); };

// ---- the stairs, in the room's own tiles. Every step is [left, right, height]
const STEPS = FLIGHTS.flatMap(([, x, up], i) => {
  const [to, , low] = FLIGHTS[i + 1] ?? [FOOT, 0, 0], n = 4;
  return Array.from({ length: n - 1 }, (_, k) => [x + (to - x) * k / (n - 1), x + (to - x) * (k + 1) / (n - 1), up - (up - low) * (k + 1) / n]);
});
const TREADS = [...FLIGHTS, ...STEPS].sort((a, b) => a[0] - b[0]);
const FACE = FLIGHTS[0][1]; // where the panelled side of the stairs begins
export function stairs(g) {
  // the dark under the upper floor, and the bracket that carries it
  rect(g, '#00000038', .15, -FLIGHTS[0][2], FACE - .15, FLIGHTS[0][2]);
  poly(g, shade(OAK, -.5), .15, -4.9, 1.3, -4.9, .15, -3.6); poly(g, shade(OAK, -.3), .15, -4.9, 1.1, -4.9, .15, -3.85);
  // the side, panel by panel
  const side = [FACE, 0, FACE, -FLIGHTS[0][2]]; for (const [a, b, up] of TREADS) if (a >= FACE - .01) side.push(a, -up, b, -up);
  poly(g, shade(OAK, -.34), ...side, FOOT, 0);
  const inset = (x, w, low, high, c = shade(OAK, -.46)) => { rect(g, c, x, -high, w, high - low); poly(g, shade(OAK, -.22), x, -high, x + w, -high, x + w - .07, -high + .07, x + .07, -high + .07, x + .07, -low - .07, x, -low); poly(g, shade(OAK, -.62), x + w, -high, x + w, -low, x, -low, x + .07, -low - .07, x + w - .07, -low - .07, x + w - .07, -high + .07); };
  inset(4.5, .85, 2.9, 4.0); inset(4.5, .85, .35, 2.65); inset(8.4, 1.4, .3, .9);
  // the cupboard under the stairs, with a heart cut in its door
  facet(g, shade(OAK, -.28), 5.65, -2.7, 1.45, 2.7, .08); inset(5.85, 1.05, .2, 1.15, shade(OAK, -.4)); inset(5.85, 1.05, 1.3, 2.5, shade(OAK, -.4));
  poly(g, '#160d10', 6.375, -1.7, 6.2, -1.92, 6.2, -2.04, 6.29, -2.1, 6.375, -2.02, 6.46, -2.1, 6.55, -2.04, 6.55, -1.92); disc(g, BRASS, 6.98, -1.22, .07, 7);
  inset(7.35, .75, .3, 1.5); 
  // treads with the carpet running over them
  for (const [a, b, up] of TREADS) { const x = Math.max(a, .15); rect(g, shade(OAK, -.15), x, -up, b - x + .06, .2); rect(g, shade(OAK, .25), x, -up, b - x + .06, .06); rect(g, CARPET, x, -up - .07, b - x, .08); rect(g, shade(CARPET, .3), x, -up - .07, b - x, .025); }
  rect(g, shade(OAK, -.35), .15, -5.02, FACE - .09, .2); for (let x = .4; x < FACE - .1; x += .5) poly(g, shade(OAK, -.1), x, -4.98, x + .3, -4.98, x + .15, -4.78);
}
// the balusters and the handrail; its level stretches are what one stands on
export function rails(g) {
  const railAt = (x) => { for (const [i, [a, b, up]] of FLIGHTS.entries()) { if (x <= b && x >= a) return up + RAIL; const [c, , low] = FLIGHTS[i + 1] ?? [FOOT, 0, .15]; if (x > b && x < c) return up + RAIL + (low - up) * (x - b) / (c - b); } return 1.2; };
  for (const [a, b, up] of TREADS) { const n = Math.max(1, Math.round((b - a) / .36)); for (let i = 0; i < n; i++) {
    const x = a + (i + .5) * (b - a) / n, h = railAt(x) - up - .1; if (x < .3) continue;
    place(g, x, -up - .05, 1, () => { poly(g, shade(OAK, -.2), -.05, 0, -.05, -h * .2, -.09, -h * .42, -.035, -h * .72, -.05, -h, .05, -h, .035, -h * .72, .09, -h * .42, .05, -h * .2, .05, 0); poly(g, shade(OAK, .2), -.05, 0, -.05, -h * .2, -.09, -h * .42, -.035, -h * .72, -.05, -h, -.01, -h, -.005, -h * .72, -.02, -h * .42, -.01, 0); });
  } }
  // the slopes between, thin and dark
  FLIGHTS.forEach(([, b, up], i) => { const [c, , low] = FLIGHTS[i + 1] ?? [FOOT, 0, .15], y = -up - RAIL, z = -low - RAIL; poly(g, shade(OAK, -.38), b, y + .02, c, z + .02, c, z + .2, b, y + .2); poly(g, shade(OAK, -.12), b, y + .02, c, z + .02, c, z + .08, b, y + .08); });
  for (const [a, b, up] of FLIGHTS) for (const x of a < 1 ? [b] : [a, b]) { rect(g, shade(OAK, -.3), x - .11, -up - RAIL, .22, RAIL + .1); rect(g, shade(OAK, .12), x - .11, -up - RAIL, .08, RAIL + .1); rect(g, BRASS, x - .13, -up - .3, .26, .06); }
  for (const [a, b, up] of FLIGHTS) { const x = a < 1 ? .15 : a - .14, w = b + .14 - x, y = -up - RAIL; rect(g, shade(OAK, -.3), x + .05, y + .12, w - .1, .1); rect(g, OAK, x, y, w, .15); rect(g, shade(OAK, .5), x, y, w, .06); }
  // the newel post at the foot, with a pineapple of brass
  facet(g, shade(OAK, -.08), FOOT - .19, -1.3, .38, 1.3, .06); facet(g, shade(OAK, .1), FOOT - .25, -1.4, .5, .12, .03); facet(g, shade(OAK, -.1), FOOT - .25, -.18, .5, .18, .03);
  place(g, FOOT, -1.4, 1, () => { poly(g, shade(BRASS, -.3), -.1, 0, -.22, -.18, -.18, -.42, 0, -.56, .18, -.42, .22, -.18, .1, 0); poly(g, BRASS, -.1, 0, -.22, -.18, -.18, -.42, 0, -.56, .02, 0); for (const [x, y] of [[-.1, -.16], [.04, -.16], [-.1, -.34], [.04, -.34]]) poly(g, shade(BRASS, .45), x, y, x + .05, y - .07, x, y - .14, x - .05, y - .07); for (const d of [-1, 0, 1]) poly(g, '#7d9a4a', d * .04 - .05, -.52, d * .16, -.8 + Math.abs(d) * .08, d * .04 + .05, -.52); });
}

// ---- the tall window over the upper floor: a sunrise in coloured glass, the night behind it
export function glass(g, { w, h }) {
  const m = w / 2, r = m, top = -h + r, arch = (k) => { const pts = [m - r * k, 0]; for (let i = 0; i <= 10; i++) { const a = Math.PI + i / 10 * Math.PI; pts.push(m + Math.cos(a) * r * k, top + Math.sin(a) * r * k); } return [...pts, m + r * k, 0]; };
  poly(g, shade(OAK, -.35), ...arch(1.13)); poly(g, shade(OAK, .1), ...arch(1.06));
  g.save(); g.beginPath(); const inner = arch(.94); for (let i = 0; i < inner.length; i += 2) g.lineTo(inner[i], inner[i + 1] - (inner[i + 1] === 0 ? .1 : 0)); g.closePath(); g.clip();
  const sun = -1.45, RAYS = ['#e0913a', '#5a6fb8', '#d8b04a', '#4a5a9e', '#c9603f', '#6a86c8'];
  rect(g, '#27305a', 0, -h, w, h);
  for (let i = 0; i < 12; i++) { const a = Math.PI + i / 12 * Math.PI, b = a + Math.PI / 12; const c = RAYS[i % 6]; poly(g, c, m, sun, m + Math.cos(a) * 6, sun + Math.sin(a) * 6, m + Math.cos(b) * 6, sun + Math.sin(b) * 6); poly(g, shade(c, .22), m, sun, m + Math.cos(a) * 1.6, sun + Math.sin(a) * 1.6, m + Math.cos(b) * 1.6, sun + Math.sin(b) * 1.6); }
  for (let i = 0; i <= 12; i++) { const a = Math.PI + i / 12 * Math.PI; line(g, '#191a2c', .045, m, sun, m + Math.cos(a) * 6, sun + Math.sin(a) * 6); }
  { const pts = []; for (let i = 0; i <= 12; i++) { const a = Math.PI + i / 12 * Math.PI; pts.push(m + Math.cos(a) * 1.6, sun + Math.sin(a) * 1.6); } line(g, '#191a2c', .045, ...pts); }
  disc(g, '#191a2c', m, sun, .56, 12); disc(g, '#f3cf6a', m, sun, .51, 12); disc(g, '#ffeeb0', m - .05, sun - .05, .34, 10);
  // hills and water below
  poly(g, '#3f7a62', 0, sun + .1, w * .3, sun - .25, w * .62, sun + .12, w, sun - .12, w, 0, 0, 0); poly(g, '#5a9a78', 0, sun + .1, w * .3, sun - .25, w * .4, sun + .3, 0, sun + .55); for (let i = 0; i < 3; i++) poly(g, i % 2 ? '#4f86b0' : '#3a6a98', 0, sun + .5 + i * .32, w * .5, sun + .38 + i * .32, w, sun + .5 + i * .32, w, sun + .95 + i * .32, 0, sun + .95 + i * .32);
  line(g, '#191a2c', .045, 0, sun + .1, w * .3, sun - .25, w * .62, sun + .12, w, sun - .12); for (let i = 0; i < 3; i++) line(g, '#191a2c', .04, 0, sun + .5 + i * .32, w * .5, sun + .38 + i * .32, w, sun + .5 + i * .32);
  poly(g, '#ffffff20', w * .1, 0, w * .75, -h, w, -h, w * .4, 0); g.restore();
  rect(g, shade(OAK, .3), -.2, -.12, w + .4, .12); rect(g, shade(OAK, -.2), -.12, 0, w + .24, .1);
}

// ---- the gramophone on its stool. It is awake, so it keeps its colours
export function gramophone(g, f, t) {
  const { breath, blast } = breathAt(t), hop = pulse(t) * .05, shake = breath * Math.sin(t * 60) * .025;
  // stool
  for (const x of [.15, 1.55]) { poly(g, shade(OAK, -.45), x, 0, x + .16, 0, x + .13, -.42, x + .03, -.42); } rect(g, shade(OAK, -.2), 0, -.5, 1.86, .14); rect(g, shade(OAK, .2), 0, -.5, 1.86, .05);
  greyed(0, () => {
    g.translate(shake, -.5);
    // the box, wider than high when it lands on the beat
    g.save(); g.translate(.93, 0); g.scale(1 + hop, 1 - hop * 1.4); g.translate(-.93, 0);
    facet(g, '#8a2f1c', .12, -.72, 1.62, .72, .08); facet(g, '#c24a24', .26, -.58, 1.34, .42, .05); rect(g, '#5a1a14', .04, -.12, 1.78, .12); rect(g, '#e0763a', .04, -.8, 1.78, .1); rect(g, '#ffb25a', .04, -.8, 1.78, .035);
    place(g, .93, -.36, 1.7, () => eyes(g, [0, 0], .55 + .45 * Math.max(breath, blast)));
    // the record, a spot on it to show that it turns
    const turn = t / BEAT * TAU / 2; poly(g, '#17131f', .2, -.86, .4, -.93, 1.4, -.93, 1.6, -.86, 1.4, -.8, .4, -.8); poly(g, '#4a4460', .5, -.9, .8, -.92, .74, -.83, .44, -.83); poly(g, '#ffd21f', .7, -.87, .9, -.9, 1.1, -.87, .9, -.84); rect(g, '#ff3f86', .88 + Math.cos(turn) * .5, -.88 + Math.sin(turn) * .025, .14, .03);
    // the crank
    g.save(); g.translate(.06, -.36); g.rotate(t / BEAT * TAU / 3); line(g, '#ffce4a', .07, 0, 0, 0, -.3, -.02, -.3); disc(g, '#ff5a3c', 0, -.32, .08, 7); g.restore();
    g.restore();
    // the arm that carries the horn, and the horn, whose mouth is at HORN
    line(g, '#8a5a14', .15, .3, -.86, .22, -1.2, .42, -1.42, .72, -1.34); line(g, '#ffce4a', .08, .28, -.86, .2, -1.2, .4, -1.44, .72, -1.36);
    const mx = HORN[0] - BOX, my = -HORN[1] + .5, k = 1 - breath * .16 + blast * .2, r = .98 * k, back = -breath * .12 + blast * .1;
    const x0 = .7, y0 = -1.35, rx = r * .42, X = mx - .12 + back, P = 8, at = (i, s = 1) => { const a = -Math.PI / 2 - i / P * Math.PI; return [X + Math.cos(a) * rx * s, my + Math.sin(a) * r * s]; };
    // petals run from the neck to the far rim
    const COLORS = ['#ffe08a', '#ffc93a', '#f5a623', '#ee8f1c', '#d97814', '#c0620f', '#a34e0c', '#8a3f0a'];
    for (let i = 0; i < P; i++) { const [ax, ay] = at(i), [bx, by] = at(i + 1), q = i / P, w = q + 1 / P, neck = (v) => [x0 + .55, y0 + .12 + (v - .5) * .4], [cx, cy] = neck(q), [dx, dy] = neck(w); poly(g, COLORS[i], x0, y0 - .07 + q * .14, cx, cy, ax, ay, bx, by, dx, dy, x0, y0 - .07 + w * .14); }
    // the mouth: rim, throat and what is in it
    const oval = (s, dx = 0) => { const pts = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; pts.push(X + dx + Math.cos(a) * rx * s, my + Math.sin(a) * r * s); } return pts; };
    poly(g, '#ffe9a0', ...oval(1.04)); poly(g, '#e0851a', ...oval(.93)); poly(g, '#a8480f', ...oval(.74, -.03)); poly(g, '#4a1420', ...oval(.5 + breath * .08, -.06)); poly(g, '#1f0a18', ...oval(.3, -.08));
    for (let i = 0; i < 16; i += 2) { const a = i / 16 * TAU; line(g, '#ffc04a', .03, X + Math.cos(a) * rx * .5, my + Math.sin(a) * r * .5, X + Math.cos(a) * rx * .93, my + Math.sin(a) * r * .93); }
    // air drawn in, and the blast
    if (breath > .05 && !blast) for (let i = 0; i < 5; i++) { const q = (t * 1.8 + i * .21) % 1, a = (i - 2) * .32; g.save(); g.globalAlpha *= breath * (1 - Math.abs(q * 2 - 1)); const d = 1.35 * (1 - q) + .2; line(g, '#fff3c0', .05, X + d, my + Math.sin(a) * d, X + d + .24, my + Math.sin(a) * (d + .24)); g.restore(); }
    if (blast) { g.save(); g.globalAlpha *= blast; for (const a of [-.75, -.4, .4, .75]) { const d = .5 + (1 - blast) * .5; line(g, '#ffd21f', .08, X + Math.cos(a) * d, my + Math.sin(a) * d * 1.4, X + Math.cos(a) * (d + .3), my + Math.sin(a) * (d + .3) * 1.4); } g.restore(); }
  });
}
// notes float up out of the horn; they do no harm
export const noteAt = (n) => (t) => { const s = (t + n * BEAT) % (BEAT * 6), k = s / (BEAT * 6); return { x: HORN[0] - .2 + Math.sin(s * 1.7 + n) * .35 + k * .9, up: HORN[1] + 1 + k * 3.2, k, n }; };
export function note(g, { k, n }, t) {
  g.save(); g.globalAlpha *= Math.min(1, k * 8) * Math.min(1, (1 - k) * 2.5) * .8; g.rotate(Math.sin(t * 4 + n) * .2);
  const c = ['#ffd21f', '#ff7fae', '#8fd8ff'][n % 3], head = (x) => poly(g, c, x - .14, .02, x - .06, -.08, x + .08, -.09, x + .12, 0, x + .04, .09, x - .1, .1);
  head(0); rect(g, c, .07, -.55, .045, .54); if (n % 2) { head(.36); rect(g, c, .43, -.6, .045, .6); poly(g, c, .07, -.55, .475, -.62, .475, -.48, .07, -.41); } else poly(g, c, .1, -.55, .32, -.38, .27, -.2, .24, -.34, .1, -.4);
  g.restore();
}

// ---- the lantern: six-sided, a roof one can stand on. 0,0 is the middle of its roof
export function lantern(g, f, t) {
  const { half } = LANTERN, IRON = '#3f4654', low = 1.42, s = Math.sin(t * 13) * .02;
  const light = g.createLinearGradient(0, .3, 0, 6.8); light.addColorStop(0, '#ffe2904a'); light.addColorStop(1, '#ffe29000'); poly(g, light, -.7, .4, .7, .4, 2.5, 6.8, -2.5, 6.8);
  for (let y = -.5; y > -4.55; y -= .24) line(g, Math.round(y / .24) % 2 ? shade(BRASS, .2) : shade(BRASS, -.35), .05, -.05, y - .09, .05, y - .09, .05, y + .09, -.05, y + .09, -.05, y - .09);
  poly(g, BRASS, -.45, -4.6, .45, -4.6, .28, -4.42, -.28, -4.42); line(g, shade(BRASS, .1), .07, 0, -.46, .16, -.32, 0, -.2, -.16, -.32, 0, -.46);
  for (const d of [-1, 1]) line(g, IRON, .06, 0, -.2, d * (half - .2), .03);
  // glass, brighter in the middle pane
  poly(g, '#8a6a34', -.86, .26, .86, .26, .6, low, -.6, low); poly(g, '#e2b75a', -.82, .28, -.3, .28, -.22, low, -.58, low); poly(g, '#fbe7a0', -.27, .28, .27, .28, .2, low, -.2, low); poly(g, '#c9963f', .3, .28, .82, .28, .58, low, .22, low); poly(g, '#ffffff50', -.74, .3, -.52, .3, -.5, low, -.56, low);
  for (const [x, h] of [[-.18, .5], [.02, .62], [.2, .46]]) { rect(g, '#f3ead6', x - .06, low - h, .12, h); poly(g, '#f93', x - .08, low - h, x + s, low - h - .34, x + .08, low - h); poly(g, '#fe8', x - .04, low - h, x + s * .6, low - h - .2, x + .04, low - h); }
  for (const [a, b] of [[-.86, -.6], [-.29, -.21], [.29, .21], [.86, .6]]) { line(g, IRON, .075, a, .24, b, low); line(g, shade(IRON, .35), .025, a - .02, .24, b - .02, low); }
  // roof and foot
  poly(g, shade(IRON, -.2), -half, .12, half, .12, .84, .34, -.84, .34); poly(g, shade(IRON, .15), -half, .12, -.2, .12, -.26, .34, -.84, .34); rect(g, shade(BRASS, -.1), -half, 0, half * 2, .14); rect(g, shade(BRASS, .45), -half, 0, half * 2, .05);
  poly(g, IRON, -.68, low - .04, .68, low - .04, .4, low + .16, -.4, low + .16); poly(g, shade(IRON, .25), -.68, low - .04, -.1, low - .04, -.1, low + .16, -.4, low + .16); poly(g, BRASS, -.1, low + .16, .1, low + .16, 0, low + .4);
}

// ---- shelves and what is on them
const plank = (g, w) => { for (const x of [.35, w - .35]) { poly(g, shade(OAK, -.42), x - .09, .1, x + .09, .1, x + .09, .3, x - .02, .62, x - .09, .62); poly(g, shade(OAK, -.15), x - .09, .1, x, .1, x - .04, .62, x - .09, .62); } rect(g, shade(OAK, -.25), 0, 0, w, .18); rect(g, shade(OAK, .4), -.05, 0, w + .1, .08); };
/** The great composer in plaster, who has put on earmuffs. */
export function bust(g, { w }) {
  plank(g, w);
  place(g, w - .62, 0, 1.02, () => {
    const A = '#e6dfd0', B = '#b9b09f', D = '#8c8375';
    facet(g, '#7a6a78', -.36, -.2, .72, .2, .04); poly(g, B, -.52, -.5, -.3, -.74, .3, -.74, .52, -.5, .3, -.2, -.3, -.2); poly(g, A, -.52, -.5, -.3, -.74, .02, -.74, -.06, -.2, -.3, -.2); poly(g, shade(A, .4), -.12, -.74, .12, -.74, .14, -.5, 0, -.42, -.14, -.5);
    poly(g, D, -.4, -.86, -.54, -1.3, -.4, -1.72, -.1, -1.92, .26, -1.86, .52, -1.6, .54, -1.16, .4, -.84); poly(g, B, -.4, -.86, -.54, -1.3, -.4, -1.72, -.1, -1.92, .04, -1.9, -.1, -1.5, -.3, -1.4);
    poly(g, B, -.28, -.84, -.3, -1.42, .3, -1.42, .28, -.84, .1, -.66, -.1, -.66); poly(g, A, -.28, -.84, -.3, -1.42, .04, -1.42, .06, -.66, -.1, -.66);
    for (const d of [-1, 1]) { line(g, D, .06, d * .04, -1.2, d * .24, -1.29); line(g, D, .045, d * .08, -1.12, d * .2, -1.12); } poly(g, D, 0, -1.18, .09, -.96, -.03, -.96); line(g, D, .045, -.13, -.8, 0, -.86, .14, -.8);
    line(g, '#5a2a3a', .1, -.42, -1.3, -.38, -1.8, -.1, -2.02, .16, -2.02, .4, -1.8, .43, -1.3); line(g, '#d8607a', .05, -.44, -1.3, -.4, -1.8, -.1, -2.05, .16, -2.05);
    for (const d of [-1, 1]) { disc(g, '#8e2036', d * .43, -1.2, .23, 9); disc(g, d < 0 ? '#e0566a' : '#c8374c', d * .43 - .03, -1.23, .17, 8); }
  });
}
export function topshelf(g, { w }) {
  plank(g, w);
  // a violin leaning on its case, and a hat box
  place(g, w - .72, 0, 1, () => { poly(g, '#8a3f1c', -.3, 0, -.36, -.24, -.2, -.44, -.28, -.66, -.12, -.86, .12, -.86, .28, -.66, .2, -.44, .36, -.24, .3, 0); poly(g, '#c9662c', -.3, 0, -.36, -.24, -.2, -.44, -.28, -.66, -.12, -.86, .04, -.86, .04, 0); rect(g, '#2a1a18', -.05, -1.42, .1, .95); poly(g, '#2a1a18', -.08, -1.42, .08, -1.42, .1, -1.6, 0, -1.68, -.1, -1.6); for (const x of [-.02, .02]) line(g, '#f3ead6', .012, x, -1.4, x, -.2); rect(g, '#2a1a18', -.08, -.24, .16, .05); for (const d of [-1, 1]) line(g, '#2a1a18', .03, d * .15, -.5, d * .13, -.32); }, .12);
}
export function ticker(g, { w, size }, t) {
  plank(g, w);
  const m = TICKER.x - 15.05, tock = Math.max(0, Math.abs(Math.sin(t / (BEAT * 4) * TAU)) - .94) * .5;
  place(g, m, 0, size, () => {
    poly(g, shade(OAK, -.4), -.72, -.12, -.34, -1.85, .34, -1.85, .72, -.12); poly(g, shade(OAK, .1), -.72, -.12, -.34, -1.85, .1, -1.85, .2, -.12); poly(g, '#e8d6a8', -.42, -.62, -.2, -1.7, .2, -1.7, .42, -.62);
    for (let i = 0; i < 6; i++) { const y = -.78 - i * .16, k = .2 - i * .02; line(g, '#6a4a2c', .03, -k, y, -.05, y); line(g, '#6a4a2c', .03, .05, y + .08, k, y + .08); }
    poly(g, shade(OAK, .3), -.36, -1.85, 0, -2.02, .36, -1.85); facet(g, shade(OAK, -.15), -.82, -.16, 1.64, .16, .04); poly(g, shade(OAK, -.25), -.52, -.18, -.44, -.56, .44, -.56, .52, -.18); rect(g, BRASS, -.2, -.3, .4, .06);
  }, tock);
}
// ---- the cabinet full of records
export function records(g, { w, h, seed }) {
  for (const x of [.1, w - .28]) rect(g, shade(OAK, -.5), x, -.16, .18, .16);
  rect(g, shade(OAK, -.35), 0, -h, w, h - .14); rect(g, '#1e1216', .14, -h + .28, w - .28, h - .56);
  const C = ['#c9503c', '#3f7fa8', '#e0b04a', '#5a8a5a', '#8a5aa8', '#d8d0bc', '#b0405a', '#4a5a8a'];
  for (const [y, from, tall] of [[-h / 2 - .05, 0, .72], [-.3, 40, .78]]) {
    for (let x = .2, i = from; x < w - .32; i++) { const s = seed + i, b = .07 + rnd(s) * .07, k = tall - rnd(s + 3) * .12, c = C[Math.floor(rnd(s + 7) * C.length)]; if (from && x + b > GAP - .36 && x < GAP + .36) { x = GAP + .36; continue; } rect(g, c, x, y - k, b, k); rect(g, shade(c, .3), x, y - k, .025, k); rect(g, '#f3ead6', x + .02, y - k + .12, b - .035, .07); x += b + .015; }
    rect(g, shade(OAK, -.1), .1, y, w - .2, .08);
  }
  for (const x of [0, w - .14]) { rect(g, shade(OAK, -.15), x, -h, .14, h - .14); rect(g, shade(OAK, .2), x, -h, .045, h - .14); }
  rect(g, shade(OAK, -.2), -.08, -h, w + .16, .2); rect(g, shade(OAK, .42), -.08, -h, w + .16, .07);
}
// ---- a fern in a pot of glazed clay on a stand
export function fern(g, f, t) {
  const POT = '#3f7a86';
  rect(g, shade(OAK, -.3), -.36, -.72, .72, .1); for (const d of [-1, 1]) line(g, shade(OAK, -.35), .08, d * .24, -.64, d * .32, 0); line(g, shade(OAK, -.4), .05, -.28, -.25, .28, -.25);
  for (let i = 0; i < 9; i++) { const a = (i - 4) * .3 + Math.sin(t * 1.3 + i) * .02, long = 1.25 - Math.abs(i - 4) * .06, c = i % 2 ? '#4f8a4a' : '#3a6e42'; let px = 0, py = -1.3; for (let k = 1; k <= 6; k++) { const u = k / 6, x = Math.sin(a) * long * u * (1 + u * .15), y = -1.3 - Math.cos(a * .8) * long * u + u * u * Math.abs(a) * .55; line(g, shade(c, -.25), .04, px, py, x, y); const b = .22 * (1.15 - u), q = Math.atan2(y - py, x - px); for (const d of [-1, 1]) poly(g, d < 0 ? shade(c, .2) : c, px, py, x + Math.cos(q + d * 1.9) * b, y + Math.sin(q + d * 1.9) * b, x, y); px = x; py = y; } }
  poly(g, shade(POT, -.3), -.32, -1.3, .32, -1.3, .22, -.72, -.22, -.72); poly(g, POT, -.32, -1.3, .06, -1.3, .04, -.72, -.22, -.72); rect(g, shade(POT, .25), -.37, -1.38, .74, .13); rect(g, '#e8d6a8', -.27, -1.08, .54, .06);
}
// ---- a mouse hole in the skirting board. Now and then a pair of eyes flashes in the
// dark, never quite in the same place. every: seconds from one time to the next
export function mousehole(g, { every }, t) {
  const arch = (r, high) => { const pts = [-r, 0]; for (let i = 0; i <= 8; i++) { const a = Math.PI * (1 + i / 8); pts.push(Math.cos(a) * r, r - high + Math.sin(a) * r); } return [...pts, r, 0]; };
  poly(g, shade(OAK, -.05), ...arch(.42, .78)); poly(g, shade(OAK, -.45), ...arch(.36, .71)); poly(g, '#0c070b', ...arch(.32, .66));
  // crumbs of cheese
  greyed(0, () => { poly(g, '#ffd24a', .4, 0, .46, -.11, .58, 0); poly(g, '#ffe99a', .4, 0, .46, -.11, .49, 0); poly(g, '#ffd24a', -.52, 0, -.47, -.06, -.42, 0); });
  // it looks for a moment, blinks once and is gone
  const n = Math.floor(t / every), s = t - (n + rnd(n) * .3) * every, open = Math.min(1, s / .07, (1.15 - s) / .07, Math.abs(s - .62) / .07);
  if (s <= 0 || open <= 0) return;
  const x = (rnd(n + 9) - .5) * .16, y = -.27 - rnd(n + 5) * .1, [lx, ly] = gaze(g, x, y);
  greyed(0, () => { for (const d of [-1, 1]) place(g, x + d * .1, y, 1, () => { g.scale(1, open); poly(g, '#fff3a8', ...ring(8, .075)); g.translate(lx * .025, ly * .025); poly(g, '#1a0a12', ...ring(6, .036)); }); });
}
