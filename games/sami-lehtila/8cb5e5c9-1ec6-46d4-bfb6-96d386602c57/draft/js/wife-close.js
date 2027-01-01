// Viljo's wife close by, for the pictures of her own that cut in as in a comic (home.js, `portrait`). The same face and moods as wifeFace of wife.js, in the
// same units, with all that is too small to see on the whole of her: locks of hair, irises, lashes, lips, the scarf's knit and the coat's seams. No DOM.
import { GOLD, HAIR, SKIN, disc, heart, moodAt } from './wife.js';
import { line, poly, ring, rnd } from './paint.js';

const TONE = { shine: '#a8628a', lit: '#8d4d74', lip: ['#a82a36', '#c0353a', '#d3433f', '#de5449', '#d9493f', '#c93c3a'], coat: ['#e8506a', '#c93a58', '#9c2745', '#7d1c38'], knit: ['#ffe7ad', '#ffd98a', '#e0a94e', '#b9803a'], blush: '#ff7f8f', lid: '#b7688c', shade: '#cf8264', light: '#ffe6cd', iris: ['#1f3a27', '#3f7a4c', '#76b765', '#c5e58a'] };
const clamp = (k) => Math.max(0, Math.min(1, k)), mix = (a, b, k) => a + (b - a) * k;
/** A lock of hair or a lash: from x1, y1 past cx, cy to a point at x2, y2, w wide where it begins. */
const lock = (g, c, x1, y1, cx, cy, x2, y2, w) => { const d = Math.hypot(cx - x1, cy - y1) || 1, u = -(cy - y1) / d * w / 2, v = (cx - x1) / d * w / 2; poly(g, c, x1 + u, y1 + v, cx + u * .8, cy + v * .8, x2, y2, cx - u * .8, cy - v * .8, x1 - u, y1 - v); };
const star = (g, c, x, y, r, turn = 0) => poly(g, c, ...Array.from({ length: 8 }, (_, i) => { const a = turn + i * Math.PI / 4, q = i % 2 ? r * .36 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }).flat());

const MOUTH = .78; // how large her open mouth is here, of what it is on the small face of wife.js, until she is glad
const MOUTHS = [[.5, .117, .098], [.66, .15, .125], [.86, .217, .22], [1, .25, .296]]; // and from there on: her joy, half the width of the mouth and how far it is open
const mouthAt = (joy, wide, gape) => { if (joy < MOUTHS[0][0]) return gape > .08 ? [wide * MOUTH, gape * MOUTH] : [wide, gape]; const i = Math.min(MOUTHS.length - 2, MOUTHS.findLastIndex(([from]) => joy >= from)), [a, b] = [MOUTHS[i], MOUTHS[i + 1]], k = clamp((joy - a[0]) / (b[0] - a[0])); return [mix(a[1], b[1], k), mix(a[2], b[2], k)]; };
/** Her from the shoulders up, 0,0 the middle of her face. `joy` 0..1; `look` -1..1: which way she is turned; `holds`: the flowers are before her. */
export function wifeClose(g, t, { joy = 0, look = 0, holds = false } = {}) {
  const [, inner, outer, wideOpen, wides, bend, gapes, blush] = moodAt(joy), [wide, gape] = mouthAt(joy, wides, gapes), dx = look * .13, sway = Math.sin(t * 2.1) * .014 + (joy > .5 ? Math.sin(t * 8) * .02 : 0), breath = Math.sin(t * 2) * .012;
  const blinks = (t * .37) % 1 > .955 || (t * .37 + .06) % 3 > 2.955, open = blinks && joy < .92 ? .12 : wideOpen; g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  behind(g, dx, sway); body(g, t, dx, breath, joy); face(g, dx, blush, gape > .08 ? Math.max(0, .45 + gape + .13 - .75) : 0);
  for (const d of [-1, 1]) eye(g, t, d, d * .245 + dx * 1.5, -.03, { joy, look, open, inner, outer });
  nose(g, dx * 1.9, joy); mouth(g, dx * 1.5, .45, { joy, wide, bend, gape }); front(g, dx, sway);
  for (const d of [-1, 1]) earring(g, d * .57 + dx * .6, .24, Math.sin(t * 3.1 + d) * .12 + sway * 4, t + d);
  if (holds) { g.save(); g.translate(-.53, 1.7 + breath); g.rotate(-.14 + sway); posy(g, t, joy > .5 ? 1 : .4); g.restore(); }
  g.restore();
}

function behind(g, dx, sway) {
  // the bun: wound of locks, with a band of gold and a pin through it
  const x = -dx * .8, y = -.99; disc(g, HAIR[2], x, y, .39, 11); disc(g, HAIR[1], x - .015, y - .015, .36, 10); disc(g, HAIR[0], x - .07, y - .06, .27, 9);
  for (const [a, b, r, c, w] of [[2.5, 5.2, .3, TONE.lit, .05], [2.8, 5.8, .21, TONE.shine, .035], [5.6, 8.2, .29, HAIR[2], .035], [6, 8.9, .19, HAIR[2], .03], [3, 6.6, .11, HAIR[1], .03]]) line(g, c, w, ...Array.from({ length: 7 }, (_, i) => { const v = mix(a, b, i / 6); return [x - .02 + Math.cos(v) * r, y - .02 + Math.sin(v) * r * .95]; }).flat());
  line(g, '#c99a2c', .045, x + .42, y - .33, x - .34, y + .16); line(g, GOLD, .022, x + .41, y - .34, x - .34, y + .15); disc(g, '#c93a58', x + .45, y - .35, .075, 6); poly(g, '#ff9aad', x + .41, y - .39, x + .46, y - .42, x + .47, y - .36);
  for (const [u, v, w] of [[-.2, -.3, -.12], [.13, -.36, .1], [.32, .02, .14]]) lock(g, HAIR[0], x + u, y + v, x + u + w * .5, y + v - .08, x + u + w + sway * 2, y + v - .1, .03); // hairs that have come loose
  // the hair behind the neck, its ends in points
  g.save(); g.translate(dx * .5, 0); poly(g, HAIR[2], -.72, .4, -.84, -.2, -.54, -.78, 0, -.96, .54, -.78, .84, -.2, .74, .4, .72, .66, .58, .6, .5, .78, .38, .66, -.38, .66, -.48, .79, -.58, .62, -.74, .7); g.restore();
}

function body(g, t, dx, breath, joy) {
  g.save(); g.translate(0, breath); const [lit, mid, dark, deep] = TONE.coat;
  poly(g, SKIN[1], -.2, .5, .2, .5, .23, .95, -.23, .95); poly(g, TONE.shade, -.2, .55, .22, .5, .23, .86, 0, .8, -.19, .7); // the neck in the shade of her chin
  // the coat: shoulders, sleeves, the seams and the stitches beside them
  poly(g, mid, -.98, 2.3, -.9, 1.36, -.72, 1.12, -.3, .92, .3, .92, .72, 1.12, .92, 1.36, 1, 2.3); poly(g, lit, -.98, 2.3, -.9, 1.36, -.72, 1.12, -.3, .92, -.08, 1.1, -.2, 2.3); poly(g, dark, .72, 1.12, .92, 1.36, 1, 2.3, .74, 2.3, .66, 1.5);
  poly(g, '#f4798c', -.9, 1.36, -.72, 1.12, -.3, .92, -.4, 1.04, -.7, 1.2, -.84, 1.42); line(g, dark, .018, -.7, 1.16, -.62, 1.5, -.66, 2.3); line(g, deep, .018, .68, 1.16, .62, 1.5, .66, 2.3);
  for (let i = 0; i < 9; i++) { const y = 1.28 + i * .1; line(g, '#ff9aad', .011, -.605 - (i > 2 ? .004 * i : 0), y, -.612 - (i > 2 ? .004 * i : 0), y + .045); line(g, lit, .011, .585, y, .59, y + .045); }
  poly(g, dark, -.02, 1.1, .05, 1.1, .09, 2.3, .02, 2.3); poly(g, deep, -.34, .96, -.5, 1.3, -.32, 1.34, -.36, 1.46, .02, 1.98, .02, 1.3); poly(g, lit, -.34, .94, -.52, 1.27, -.33, 1.31, -.38, 1.42, .02, 1.92, 0, 1.24); poly(g, deep, .34, .96, .5, 1.3, .34, 1.34, .4, 1.46, .06, 1.98, .02, 1.3); poly(g, mid, .34, .94, .53, 1.27, .34, 1.31, .39, 1.42, .04, 1.92, .02, 1.24);
  line(g, '#ff9aad', .012, -.36, 1.02, -.475, 1.245, -.29, 1.285, -.335, 1.41, -.03, 1.8); line(g, lit, .012, .36, 1.02, .485, 1.245, .3, 1.285, .35, 1.41, .08, 1.8);
  for (const y of [1.5, 1.8]) { disc(g, deep, .185, y + .015, .062, 9); disc(g, GOLD, .18, y, .058, 9); disc(g, '#fff0a8', .168, y - .014, .028, 6); for (const [u, v] of [[-.014, -.012], [.014, -.012], [-.014, .014], [.014, .014]]) disc(g, '#9a6a1c', .18 + u, y + v, .008, 5); }
  // a brooch, a little heart
  heart(g, -.46, 1.62, .075, '#c99a2c', GOLD); heart(g, -.46, 1.615, .042, '#ff4f6d', '#ffd3dc');
  // the scarf: knitted, in folds, one end of it thrown over the shoulder
  const [pale, plain, fold, low] = TONE.knit; poly(g, low, -.42, .84, -.3, .69, .3, .69, .42, .82, .47, 1.03, .2, 1.17, -.2, 1.18, -.48, 1.05); poly(g, plain, -.42, .82, -.3, .68, .3, .68, .42, .8, .45, .98, .2, 1.12, -.2, 1.13, -.46, 1);
  poly(g, pale, -.42, .82, -.3, .68, .02, .68, -.1, .86, -.42, .93); poly(g, fold, -.45, .95, -.1, .87, .26, .92, .44, .86, .45, .98, .2, 1.12, -.2, 1.13, -.46, 1); poly(g, plain, -.45, .98, -.12, .93, .2, .98, .16, 1.09, -.2, 1.11);
  for (let i = 0; i < 13; i++) { const x = -.36 + i * .06, bow = Math.abs(i - 6) * .006; line(g, i < 6 ? fold : low, .011, x, .72 + bow, x + .022, .76 + bow, x, .8 + bow); if (i < 12) line(g, low, .011, x + .01, 1 - bow * .8, x + .032, 1.035 - bow * .8, x + .01, 1.07 - bow * .8); }
  const flap = Math.sin(t * 2.6) * .02 + (joy > .5 ? Math.sin(t * 8) * .03 : 0); poly(g, low, .22, 1.02, .46, .96, .6 + flap, 1.46, .34 + flap, 1.54); poly(g, plain, .22, 1, .44, .94, .575 + flap, 1.43, .335 + flap, 1.5); poly(g, fold, .37, .96, .44, .94, .575 + flap, 1.43, .5 + flap, 1.45);
  for (const k of [.55, .68, .81]) line(g, k === .68 ? '#c93a58' : low, .03, mix(.225, .335 + flap, k), mix(1, 1.5, k), mix(.435, .57 + flap, k), mix(.94, 1.43, k)); for (let i = 0; i < 6; i++) { const x = .35 + i * .042 + flap, y = 1.5 - i * .013; line(g, i % 2 ? fold : pale, .024, x, y, x + flap + .01, y + .09 + rnd(i) * .03); }
  poly(g, TONE.shade, dx * .5 - .24, .63, dx * .5 + .26, .6, .2, .72, -.18, .72); g.restore();
}

/** `drops`: how much lower her chin is for the open mouth. */
function face(g, dx, blush, drops) {
  const far = (v) => v + dx * .8, jaw = .63 + drops * .75, chin = .75 + drops;
  poly(g, SKIN[0], -.5 + dx, -.35, dx, -.62, .5 + dx, -.35, .535 + dx * .7, .12, .47 + far(0), .36, far(.24), jaw, far(.07), chin, far(-.07), chin, far(-.24), jaw, -.47 + far(0), .36, -.535 + dx * .7, .12);
  // planes: the light on the brow, the shade down the far side, under the cheek and the jaw
  poly(g, TONE.light, -.34 + dx, -.36, .04 + dx, -.46, .1 + dx, -.24, -.12 + dx, -.16);
  poly(g, SKIN[1], .24 + dx, -.5, .5 + dx, -.35, .535 + dx * .7, .12, .47 + far(0), .36, far(.24), jaw, far(.07), chin, far(.02), chin - .01, far(.27), .42, far(.38), .16, .36 + dx, -.12); poly(g, TONE.shade, .5 + dx, -.3, .535 + dx * .7, .12, .47 + far(0), .36, far(.24), jaw, far(.36), .4, .46 + far(0), .14);
  poly(g, '#f6bd98', far(-.47), .36, far(-.24), jaw, far(-.07), chin, far(.07), chin, far(-.02), chin - .07, far(-.2), .55); poly(g, TONE.light, far(-.07), chin - .12, far(.05), chin - .12, far(.02), chin - .06, far(-.04), chin - .06); // the chin
  if (blush > 0) { const alpha = g.globalAlpha; for (const d of [-1, 1]) { const x = d * .34 + dx * 1.2; g.globalAlpha = alpha * blush * .2; for (const size of [.17, .145, .12, .09]) disc(g, TONE.blush, x, .2, size, 16); } g.globalAlpha = alpha; }
  disc(g, '#7a3f35', dx * 1.2 - .375, .32, .016, 9); // the mole
  for (const [u, v] of [[-.16, .13], [-.21, .1], [-.11, .1], [.12, .11], [.17, .14], [.21, .1]]) disc(g, '#dc9470', u + dx * 1.6, v, .009, 5);
}

function eye(g, t, d, x, y, { joy, look, open, inner, outer }) {
  const h = .135 * open, lift = joy > .15 && joy < .3 && d > 0 ? -.12 : 0, at = (u) => x + d * u, love = joy > .92; // u: from the middle of the eye, out to the temple
  poly(g, SKIN[1], at(-.17), y - .02, at(-.1), y - h - .06, at(.1), y - h - .07, at(.2), y - .06, at(.1), y + .02); poly(g, TONE.lid, at(-.13), y - h * .6, at(-.08), y - h - .045, at(.09), y - h - .055, at(.2), y - h * .7, at(.1), y - h * .5); // the lid and what is painted on it
  poly(g, SKIN[1], at(-.12), y + h * .85 + .012, at(.13), y + h * .85 + .008, at(.06), y + h * .85 + .055, at(-.06), y + h * .85 + .055);
  if (love) {
    const s = .2 * (1 + .1 * Math.sin(t * 11)); heart(g, x, y + .012, s * 1.14, '#8f1d3c', '#8f1d3c'); heart(g, x, y, s); poly(g, '#d92f55', x + s * .1, y + s * .72, x + s * .84, y - s * .16, x + s * .7, y + s * .1, x, y + s * .93); poly(g, '#ffffff', x - s * .62, y - s * .42, x - s * .42, y - s * .62, x - s * .26, y - s * .5, x - s * .5, y - s * .24); disc(g, '#ffffff', x + s * .4, y - s * .42, s * .1, 6);
  } else if (open < .2) { line(g, HAIR[2], .05, x - .16, y - .01, x - .07, y + .035, x + .07, y + .035, x + .16, y - .01); }
  else {
    const white = [x - .16, y - h * .3, x - .085, y - h, x + .085, y - h, x + .16, y - h * .35, x + .125, y + h * .75, x + .05, y + h * .95, x - .06, y + h * .95, x - .13, y + h * .7];
    poly(g, '#ffffff', ...white); g.save(); g.beginPath(); for (let i = 0; i < white.length; i += 2) g.lineTo(white[i], white[i + 1]); g.closePath(); g.clip();
    const ix = x + look * .055, iy = y - .005, r = .1, [rim, base, bright, glint] = TONE.iris; disc(g, rim, ix, iy, r * 1.08, 12); disc(g, base, ix, iy, r * .94, 11);
    for (let i = 0; i < 9; i++) { const a = .25 + i * .33; poly(g, i % 2 ? bright : glint, ix + Math.cos(a) * r * .46, iy + Math.sin(a) * r * .46, ix + Math.cos(a - .1) * r * .88, iy + Math.sin(a - .1) * r * .88, ix + Math.cos(a + .1) * r * .88, iy + Math.sin(a + .1) * r * .88); }
    if (joy > .7) { star(g, '#fff6c2', ix, iy, r * (.86 + .12 * Math.sin(t * 9 + d)), t); star(g, '#ffffff', ix, iy, r * .5, t); } else disc(g, '#120f1c', ix, iy, r * (joy < .3 ? .4 : .52), 9);
    poly(g, '#5d5a8066', x - .17, y - h * 1.1, x + .17, y - h * 1.1, x + .17, y - h * .45, x + .08, y - h * .62, x - .08, y - h * .62, x - .17, y - h * .4); // the shade of the lashes
    if (joy <= .7) { poly(g, '#ffffff', ix - .06, iy - .055, ix - .02, iy - .065, ix - .012, iy - .025, ix - .05, iy - .015); disc(g, '#ffffff', ix + .045, iy + .04, .016, 6); } poly(g, '#f0a3a0', at(-.165), y - h * .3, at(-.125), y - h * .1, at(-.13), y + h * .5); g.restore();
    line(g, '#a85a5c', .015, x - .125, y + h * .74, x - .055, y + h * .98, x + .05, y + h * .98, x + .12, y + h * .78); for (const u of [.05, .09, .125]) lock(g, HAIR[2], at(u), y + h * .86, at(u + .015), y + h * .9 + .02, at(u + .035), y + h * .9 + .04, .014);
  }
  if (open >= .2) { // the upper lashes, the longest at the temple; over the hearts as well
    const top = love ? y - .185 : y - h; poly(g, HAIR[2], at(-.175), top + h * .7, at(-.09), top - .016, at(.085), top - .026, at(.175), top + h * .5, at(.245), top + h * .22, at(.18), top + h * .78, at(.08), top + .03, at(-.085), top + .026);
    for (const [u, v, a, b] of [[.03, -.01, .05, -.065], [.085, -.008, .125, -.062], [.13, .02, .19, -.035], [.165, .045, .24, -.002]]) lock(g, HAIR[2], at(u), top + v, at(mix(u, a, .6)), top + mix(v, b, .5), at(a), top + b, .026); line(g, TONE.shade, .012, at(-.11), top - .035, at(-.04), top - .056, at(.07), top - .06, at(.15), top - .02);
  }
  // the brow, of hairs; one of them goes up as she doubts
  const bx = [at(-.16), at(.03), at(.2)], by = [inner + .02 + lift * .6, mix(inner, outer, .55) + .035 + lift, outer + .1 + lift], thick = .05; poly(g, HAIR[1], bx[0], by[0] - thick * .75, bx[1], by[1] - thick, bx[2], by[2] - .006, bx[1], by[1] + thick * .45, bx[0], by[0] + thick * .8);
  for (let i = 0; i < 6; i++) { const k = i / 6, u = k < .5 ? mix(bx[0], bx[1], k * 2) : mix(bx[1], bx[2], k * 2 - 1), v = k < .5 ? mix(by[0], by[1], k * 2) : mix(by[1], by[2], k * 2 - 1); line(g, i % 2 ? HAIR[0] : HAIR[2], .011, u, v + .022 * (1 - k), u + d * .045, v - .028 * (1 - k * .6)); }
}

function nose(g, x, joy) {
  poly(g, TONE.light, x - .035, -.1, x + .005, -.1, x + .015, .14, x - .04, .17); poly(g, SKIN[1], x + .01, -.12, x + .035, -.02, x + .095, .2, x + .05, .25, x - .03, .25, x + .02, .18); poly(g, TONE.shade, x - .065, .225, x - .03, .245, x + .055, .25, x + .1, .215, x + .06, .275, x - .035, .272);
  disc(g, '#8f4a3c', x - .032, .25, .014, 6); disc(g, '#8f4a3c', x + .05, .252, .014, 6); poly(g, '#ffffff', x - .03, .15, x - .005, .145, x - .008, .18, x - .028, .183); poly(g, SKIN[1], x - .025, .31, x + .02, .31, x + .012, .36, x - .016, .36);
  if (joy < .3) for (const d of [-1, 1]) line(g, TONE.shade, .017, x * .85 + d * .035, -.24, x * .85 + d * .022, -.13); // a frown
}

/** A soft curve through the points [x, y], as points of a polygon: 8 to each stretch. */
const curve = (pts) => { const out = [pts[0]]; for (let i = 0; i < pts.length - 1; i++) { const [a, b, c, d] = [pts[i - 1] ?? pts[i], pts[i], pts[i + 1], pts[i + 2] ?? pts[i + 1]]; for (let n = 1; n <= 8; n++) { const k = n / 8; out.push([0, 1].map((v) => .5 * (2 * b[v] + (c[v] - a[v]) * k + (2 * a[v] - 5 * b[v] + 4 * c[v] - d[v]) * k * k + (3 * b[v] - a[v] - 3 * c[v] + d[v]) * k ** 3))); } } return out; };
/** What is between two such curves, from the share k0 of the way to k1, and from the share u0 of their length to u1, thinning out to both ends when it is only a part of it. */
const band = (g, c, a, b, k0, k1, u0 = 0, u1 = 1) => { const from = Math.round(u0 * (a.length - 1)), to = Math.round(u1 * (a.length - 1)), part = u0 > 0 || u1 < 1, side = (k) => a.slice(from, to + 1).map(([x, y], i, all) => { const e = part ? Math.sin(i / (all.length - 1) * Math.PI) ** .6 : 1, v = (k0 + k1) / 2 + (k - (k0 + k1) / 2) * e, [p, q] = b[from + i]; return [mix(x, p, v), mix(y, q, v)]; }); poly(g, c, ...side(k0).flat(), ...side(k1).reverse().flat()); };

function mouth(g, x, m, { joy, wide, bend, gape }) {
  const opens = gape > .08, low = m + gape, top = opens ? m - .06 - bend * .3 : m + bend * .5, doubts = joy > .1 && joy < .3;
  // the corners, then the four edges of the lips from the left corner to the right: the upper lip's bow and its lower edge, the lower lip's upper edge and its round one
  const left = opens ? top - bend * .45 : m - bend * .5, right = opens ? left : m - bend * (doubts ? 1.4 : .5), w = wide, at = (...pts) => curve(pts.map(([u, v]) => [x + u, v])), ends = [[-w - .035, left], [w + .035, right]], full = opens ? 1 : 1.12;
  const bow = at(ends[0], [-w * .62, mix(left, top, .72) - .052 * full], [-w * .22, top - .088 * full], [0, top - .064 * full], [w * .22, top - .088 * full], [w * .62, mix(right, top, .72) - .052 * full], ends[1]);
  const upper = at(ends[0], [-w * .66, mix(left, top, .8) + .004], [-w * .24, top + .006], [0, top + .014], [w * .24, top + .006], [w * .66, mix(right, top, .8) + .004], ends[1]);
  const lower = opens ? at(ends[0], [-w * .88, m + gape * .42], [-w * .5, low - gape * .1], [0, low], [w * .5, low - gape * .1], [w * .88, m + gape * .42], ends[1]) : upper;
  const round = opens ? at(ends[0], [-w * .88 - .05, m + gape * .46], [-w * .52 - .02, low - gape * .08 + .06], [0, low + .088], [w * .52 + .02, low - gape * .08 + .06], [w * .88 + .05, m + gape * .46], ends[1]) : at(ends[0], [-w * .66, mix(left, top, .8) + .05], [-w * .26, top + .088], [0, top + .094], [w * .26, top + .088], [w * .66, mix(right, top, .8) + .05], ends[1]);
  if (opens) {
    g.save(); g.beginPath(); for (const [u, v] of [...upper, ...[...lower].reverse()]) g.lineTo(u, v); g.closePath(); g.fillStyle = '#4d0e22'; g.fill(); g.clip();
    const deep = mix(.035, .085, clamp(joy)), bite = upper.map(([u, v]) => [u, v + deep * (1 - .35 * Math.abs((u - x) / w) ** 2)]), tongue = (c, k, v) => poly(g, c, ...ring(24, 1).map((q, i) => (i % 2 ? low + v + Math.sign(q) * Math.abs(q) ** .8 * gape * .5 * k : x + Math.sign(q) * Math.abs(q) ** .7 * w * .92 * k))); disc(g, '#6e1730', x, low, w * .8, 18);
    tongue('#cf4c63', 1, -gape * .06); tongue('#e26a7c', .88, -gape * .02); tongue('#f08d9a', .62, gape * .02); line(g, '#cf4c63', .012, x, low - gape * .3, x + .004, low - gape * .1, x, low);
    if (joy > .3) { /* the teeth are one white band, without lines between them */ band(g, '#ffffff', upper, bite, 0, 1); band(g, '#e6e1f0', upper, bite, 0, .28); band(g, '#dcd6ea', upper, bite, 0, 1, .7, 1); }
    g.restore();
  }
  // the lips in bands, dark where they meet and light where they are the fullest
  const tones = TONE.lip; tones.forEach((c, i) => { band(g, c, upper, bow, i / tones.length, 1); }); tones.forEach((c, i) => { band(g, c, lower, round, i / tones.length, 1); });
  band(g, '#e8695c', lower, round, .34, .74, .2, .8); band(g, '#f0857a', lower, round, .4, .68, .27, .7); band(g, '#f9aaa0', lower, round, .44, .64, .32, .52); band(g, '#ffe0d9', lower, round, .47, .6, .35, .45); band(g, '#ffd0c8', lower, round, .48, .58, .55, .61);
  band(g, '#e8695c', upper, bow, .45, .85, .2, .47); band(g, '#e8695c', upper, bow, .45, .85, .55, .78); band(g, '#f59a8e', upper, bow, .58, .8, .26, .42);
  if (!opens) line(g, '#7a1a2a', .013, ...upper.flat());
  const under = Math.max(...round.map(([, v]) => v)); if (!opens) for (const k of [1, .7]) poly(g, k === 1 ? '#f0b38f' : SKIN[1], ...curve([[x - w * .42 * k, under + .032], [x, under + .026], [x + w * .42 * k, under + .032], [x, under + .032 + .034 * k], [x - w * .42 * k, under + .032]]).flat());
  for (const [d, y] of [[-1, left], [1, right]]) { const u = x + d * (w + .045); if (joy > .45) line(g, TONE.shade, .016, ...curve([[u + d * .025, y - .075], [u + d * .06, y], [u + d * .045, y + .085]]).flat()); else line(g, TONE.shade, .014, ...curve([[u, y - .018], [u + d * .012, y + .008], [u + d * .004, y + .034]]).flat()); }
}

/** `dx`: how far her face has turned. The whole of the hair goes with it, what is ahead the most and its outline half as much, and the light on it as the locks it is on. */
function front(g, dx, sway) {
  const m = dx * .5, lit = (c, ...pts) => poly(g, c, ...pts.map((v, i) => (i % 2 ? v : v + dx * .8)));
  // the shade of the hair on the brow, then the hair: parted on one side, down past the cheeks, its ends in points
  poly(g, TONE.shade, -.52 + dx, -.14, -.47 + dx, -.42, dx, -.56, .47 + dx, -.42, .53 + dx, -.14, .4 + dx, -.37, .12 + dx * 1.3, -.435, -.2 + dx, -.29);
  poly(g, HAIR[1], .1 + dx * 1.3, -.5, .04 + dx, -.94, .54 + m, -.78, .84 + m, -.2, .78 + m, .3, .7 + m + sway, .7, .61 + m, .5, .545 + dx * .6, .62 + sway * .3, .535 + dx * .7, .1, .5 + dx, -.2, .38 + dx, -.42); poly(g, HAIR[0], .1 + dx * 1.3, -.5, .04 + dx, -.94, -.54 + m, -.78, -.84 + m, -.2, -.78 + m, .32, -.7 + m + sway, .72, -.6 + m, .5, -.545 + dx * .6, .64 + sway * .3, -.535 + dx * .7, .1, -.52 + dx, -.2, -.42 + dx, -.31, -.2 + dx, -.36);
  poly(g, HAIR[2], .72 + m, -.45, .84 + m, -.2, .78 + m, .3, .7 + m + sway, .7, .66 + m, .3, .7 + m, -.1); poly(g, HAIR[1], -.2 + dx, -.36, .1 + dx * 1.3, -.5, .04 + dx, -.6, -.3 + dx, -.5, -.56 + dx * .8, -.24, -.535 + dx * .7, .1, -.52 + dx, -.2, -.42 + dx, -.31);
  const from = [.06 + dx, -.9]; for (const [cx, cy, x, y, w, c] of [[-.42, -.74, -.7, -.2, .05, TONE.lit], [-.3, -.72, -.62, -.16, .03, HAIR[1]], [-.52, -.66, -.76, 0, .026, HAIR[2]], [-.2, -.68, -.46, -.34, .032, TONE.lit], [.38, -.76, .66, -.3, .04, HAIR[0]], [.3, -.66, .56, -.26, .024, HAIR[2]], [.46, -.7, .76, -.1, .024, HAIR[2]]]) lock(g, c, ...from, cx + dx * .8, cy, x + dx * .65, y, w);
  lit(TONE.shine, -.66, -.42, -.52, -.58, -.44, -.56, -.6, -.36); lit(TONE.shine, -.41, -.66, -.3, -.7, -.24, -.66, -.36, -.6); lit('#d596b8', -.6, -.46, -.53, -.55, -.5, -.54, -.57, -.44); lit(HAIR[0], .4, -.68, .54, -.62, .6, -.46, .5, -.52); // light on it
  for (const [x1, y1, cx, cy, x, y, w, c] of [[-.74, -.1, -.76, .2, -.7 + sway, .6, .04, TONE.lit], [-.66, 0, -.66, .24, -.62 + sway * .5, .5, .03, HAIR[1]], [-.6, -.06, -.59, .2, -.57 + sway * .4, .52, .02, HAIR[2]], [.62, -.02, .64, .22, .6 + sway * .5, .5, .03, HAIR[0]], [.7, 0, .71, .3, .68 + sway, .56, .022, HAIR[1]]]) lock(g, c, x1 + m, y1, cx + m, cy, x + m, y, w);
  lock(g, HAIR[0], .1 + dx * 1.3, -.52, .24 + dx, -.36, .19 + dx * 1.4 + sway * 2, -.2, .035); lock(g, HAIR[2], -.72 + m, .5, -.8 + m, .66, -.86 + m + sway * 2, .74, .025); lock(g, HAIR[1], .72 + m, .5, .8 + m, .64, .88 + m + sway * 2, .7, .025); // hairs astray
}

function earring(g, x, y, swing, t) {
  g.save(); g.translate(x, y); g.rotate(swing); line(g, '#c99a2c', .016, 0, -.04, 0, .05); disc(g, GOLD, 0, -.03, .026, 7); poly(g, '#c99a2c', -.08, .1, -.035, .035, .035, .035, .08, .1, 0, .215); poly(g, GOLD, -.08, .1, -.035, .035, .035, .035, .02, .1, 0, .215); poly(g, '#fff0a8', -.055, .095, -.025, .05, .012, .05, 0, .1); const k = Math.max(0, Math.sin(t * 2.3)) ** 6; if (k > .05) star(g, '#ffffff', -.03, .06, .13 * k); g.restore();
}

// ---- the flowers close by: the colours of `bouquet` of wife.js, each a flower of its own kind. 0,0 is where they are tied, and they are .95 high
const around = (n, fn, from = 0) => { for (let i = 0; i < n; i++) fn(from + i / n * Math.PI * 2, i); };
/** A petal from the middle out to `r` at the angle a, `w` wide, its tip blunt: 0 is a point, 1 is square. */
const petal = (g, c, a, r, w, blunt = .5, from = .1) => { const u = Math.cos(a), v = Math.sin(a), at = (d, e) => [u * d - v * e, v * d + u * e]; poly(g, c, ...at(from, -w * .3), ...at(r * .62, -w), ...at(r * .94, -w * blunt), ...at(r, 0), ...at(r * .94, w * blunt), ...at(r * .62, w), ...at(from, w * .3)); };
const KINDS = {
  daisy(g) { around(13, (a) => petal(g, '#c9cbe0', a, 1, .17), .24); around(13, (a, i) => { petal(g, i % 3 ? '#ffffff' : '#eef0fb', a, .94, .16); line(g, '#d5d8ea', .022, Math.cos(a) * .4, Math.sin(a) * .4, Math.cos(a) * .74, Math.sin(a) * .74); }); disc(g, '#c9821c', .02, .03, .32, 10); disc(g, '#ffb52e', 0, 0, .3, 10); disc(g, '#ffd766', -.06, -.07, .17, 8); around(9, (a) => disc(g, '#b36b12', Math.cos(a) * .21, Math.sin(a) * .21, .028, 5)); },
  gerbera(g) { around(15, (a) => petal(g, '#c9511c', a, 1, .17, .7), .2); around(15, (a, i) => { petal(g, i % 2 ? '#ff8a4a' : '#f57835', a, .9, .15, .7); line(g, '#ffb27f', .025, Math.cos(a) * .42, Math.sin(a) * .42, Math.cos(a) * .78, Math.sin(a) * .78); }); around(12, (a) => petal(g, '#ffc08f', a, .5, .09, .6), .1); disc(g, '#6b2a14', 0, 0, .27, 10); around(8, (a) => disc(g, '#ffd24a', Math.cos(a) * .19, Math.sin(a) * .19, .035, 5)); disc(g, '#a8481f', -.03, -.03, .11, 7); },
  rose(g) { around(5, (a) => petal(g, '#b92f60', a, 1, .62, .75), .3); around(5, (a, i) => petal(g, i < 2 ? '#e2447a' : '#d23a6e', a, .9, .52, .75), .9); around(5, (a, i) => petal(g, i % 2 ? '#ff5d8f' : '#f3527f', a, .72, .42, .8), .2); around(4, (a, i) => petal(g, i % 2 ? '#ff86ac' : '#ff729d', a, .52, .32, .8), .7); disc(g, '#d23a6e', 0, 0, .27, 7); line(g, '#ffb3ca', .05, -.16, .04, -.1, -.13, .06, -.14, .14, .01, .06, .1, -.03, .05, 0, -.03); for (const [a, b] of [[3.5, 4.6], [5, 5.9], [2.2, 3.1]]) line(g, '#ffa3c0', .035, Math.cos(a) * .66, Math.sin(a) * .66, Math.cos((a + b) / 2) * .72, Math.sin((a + b) / 2) * .72, Math.cos(b) * .66, Math.sin(b) * .66); },
  aster(g) { around(18, (a) => petal(g, '#7a48b8', a, 1, .1, .3), .1); around(18, (a, i) => petal(g, i % 2 ? '#c78bff' : '#b274f0', a, .88, .1, .3)); around(12, (a) => petal(g, '#dcb8ff', a, .6, .09, .3), .2); disc(g, '#e08a1c', .01, .02, .25, 9); disc(g, '#ffd24a', 0, 0, .22, 9); around(6, (a) => disc(g, '#fff0a8', Math.cos(a) * .12, Math.sin(a) * .12, .035, 5)); },
  poppy(g) { around(6, (a) => petal(g, '#d49a14', a, 1, .46, .8), .5); around(6, (a, i) => { petal(g, i % 2 ? '#ffd24a' : '#ffc42e', a, .93, .42, .8); for (const d of [-.14, 0, .14]) line(g, '#e8a81e', .022, Math.cos(a + d) * .4, Math.sin(a + d) * .4, Math.cos(a + d * 1.4) * .76, Math.sin(a + d * 1.4) * .76); }); around(6, (a) => petal(g, '#e2502c', a, .44, .13, .3)); disc(g, '#7d2413', 0, 0, .2, 8); around(7, (a) => { line(g, '#7d2413', .02, 0, 0, Math.cos(a) * .32, Math.sin(a) * .32); disc(g, '#fff0a8', Math.cos(a) * .32, Math.sin(a) * .32, .035, 5); }, .3); },
  tulip(g) { poly(g, '#8f1d3c', -.5, -.2, 0, -.95, .5, -.2, .3, .6, -.3, .6); poly(g, '#e23a55', -.62, -.75, -.1, -.25, .05, .6, -.32, .6, -.62, .1); poly(g, '#c22a47', .62, -.75, .1, -.25, -.05, .6, .32, .6, .62, .1); poly(g, '#ff5f72', 0, -.62, .3, 0, .16, .6, -.16, .6, -.3, 0); line(g, '#ff9aa3', .04, -.03, -.36, -.05, .3); },
};
const leaf = (g, x, y, a, long, wide, tone = 0) => { g.save(); g.translate(x, y); g.rotate(a); const [dark, light, rib] = [['#23623a', '#3a8a50', '#7fc28a'], ['#2f7746', '#55a768', '#a5dba6']][tone]; poly(g, dark, 0, 0, -wide, -long * .4, -wide * .6, -long * .75, 0, -long, wide * .6, -long * .75, wide, -long * .4); poly(g, light, 0, 0, -wide, -long * .4, -wide * .6, -long * .75, 0, -long); line(g, rib, .009, 0, -.02, 0, -long * .9); for (const k of [.3, .5, .7]) line(g, rib, .006, -wide * .6 * (1.15 - k), -long * (k + .1), 0, -long * k, wide * .6 * (1.15 - k), -long * (k + .1)); g.restore(); };

function posy(g, t, lively) {
  const nods = (i) => Math.sin(t * 2.7 + i * 1.9) * .016 * lively;
  for (const [x, y, i] of [[-.5, -.84, 0], [-.05, -1.02, 1], [.36, -.92, 2], [.56, -.64, 3], [-.6, -.52, 4]]) { const u = x + nods(i) * 2; line(g, '#5d9a62', .011, 0, -.1, u * .7, y * .72, u, y); for (const [a, b] of [[-.09, .03], [.08, .05], [0, -.03], [-.05, -.08], [.07, -.06], [.02, .1]]) { line(g, '#5d9a62', .007, u * .82, y * .84, u + a, y + b); disc(g, '#cdd3ea', u + a + .004, y + b + .006, .026, 6); disc(g, '#ffffff', u + a, y + b, .022, 6); } }
  for (const [x, y, a, long, wide, tone] of [[-.2, -.3, -1.15, .5, .11, 0], [.2, -.3, 1.1, .48, .11, 0], [-.14, -.4, -.62, .62, .1, 1], [.16, -.42, .56, .6, .1, 1], [0, -.5, -.08, .56, .09, 0], [.24, -.24, 1.5, .4, .1, 1], [-.22, -.24, -1.55, .42, .1, 1]]) leaf(g, x, y, a + nods(a * 3), long, wide, tone);
  for (const [kind, x, y, size, turn] of [['tulip', -.43, -.7, .13, -.42], ['tulip', .37, -.76, .125, .4], ['daisy', -.17, -.75, .185, .1], ['gerbera', .14, -.71, .2, .3], ['rose', -.33, -.44, .185, 0], ['aster', .36, -.46, .18, .2], ['poppy', .02, -.43, .2, .1]]) {
    const n = nods(x * 9 + y * 5); g.save(); g.translate(x + n, y + Math.abs(n) * .5); g.scale(size, size); g.save(); g.globalAlpha *= .28; disc(g, '#12301f', .08, .14, kind === 'tulip' ? .6 : 1, 10); g.restore(); g.rotate(turn + n * 3); KINDS[kind](g); g.restore();
  }
  for (const [x, y] of [[-.23, -.86], [.24, -.66], [-.42, -.36], [.09, -.52]]) { disc(g, '#9fd8ff', x, y, .016, 7); disc(g, '#ffffff', x - .005, y - .006, .007, 5); } // dew
  // the paper: its back folds, the front with its edge turned over, and spots on it
  poly(g, '#c9a86a', -.4, -.3, -.24, -.22, .24, -.22, .42, -.32, .1, .06, -.1, .06); poly(g, '#fff1c4', -.44, -.31, -.2, -.17, .03, -.24, .05, .06, -.1, .06); poly(g, '#ecd59b', .03, -.24, .22, -.16, .45, -.32, .1, .06, .05, .06); poly(g, '#ffffff', -.44, -.31, -.2, -.17, .03, -.24, .025, -.2, -.2, -.125, -.405, -.265); poly(g, '#fff6da', .03, -.24, .22, -.16, .45, -.32, .41, -.27, .22, -.115, .03, -.2);
  for (const [a, b, c, d] of [[-.24, -.12, -.06, .05], [-.1, -.16, -.01, .05]]) line(g, '#e2cc92', .009, a, b, c, d); line(g, '#c9a86a', .009, .24, -.1, .075, .05); for (const [x, y] of [[-.28, -.17], [-.17, -.08], [-.08, -.13], [-.09, -.02], [.0, -.07], [.1, -.13], [.12, -.03], [.21, -.1], [.3, -.18]]) heart(g, x, y, .018, '#ff8fa8', '#ffc3d2');
  poly(g, '#ecd59b', -.1, .06, .1, .06, .2, .4, -.18, .4); poly(g, '#fff1c4', -.1, .06, .02, .06, .02, .4, -.18, .4);
  // the bow
  const flies = Math.sin(t * 2.4) * .02 * (1 + lively); poly(g, '#9c2745', -.02, .05, -.14 + flies, .33, -.07 + flies, .3, -.03 + flies, .36, .03, .06); poly(g, '#c93a58', .0, .05, .13 + flies, .31, .16 + flies, .24, .22 + flies, .27, .05, .04);
  poly(g, '#9c2745', 0, .04, -.2, -.05, -.23, .06, -.19, .14); poly(g, '#e8506a', 0, .04, -.2, -.05, -.17, .05); poly(g, '#9c2745', 0, .04, .2, -.06, .24, .05, .19, .13); poly(g, '#e8506a', 0, .04, .2, -.06, .18, .04); poly(g, '#ff8fa0', -.05, .015, -.17, -.035, -.15, .0); poly(g, '#c93a58', -.045, 0, .045, 0, .05, .08, -.05, .08); poly(g, '#ff8fa0', -.03, .01, .02, .01, .01, .035, -.03, .035);
}
