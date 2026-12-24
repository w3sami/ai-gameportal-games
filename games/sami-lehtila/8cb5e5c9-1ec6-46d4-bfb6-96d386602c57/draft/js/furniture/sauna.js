// sauna: the furniture drawn for it
import { whisk } from '../enemies/sauna.js';
import { line, place, poly, rect, rnd, shade } from '../props.js';
import { blob, mix, temper } from '../rooms/sauna-plan.js';

const PINE = '#e2a35c';
export const TAR = '#80482a';
const IRON = '#46505c';
const ZINC = '#9fb4c2';

export const STOVE = { x: 5.9, w: 2.4, h: 2.15 };
export const STEPS = [[9.6, 1.6], [11.8, 3.2], [14, 4.8]];
export const END = 17.6;

// ---- small things
function towel(g, c, w, h, k = 0) {
  poly(g, shade(c, -.18), 0, 0, w, 0, w + .02 + k, h, k, h - .05); poly(g, c, 0, 0, w * .62, 0, w * .56 + k, h, k, h - .05); poly(g, shade(c, .2), 0, 0, w * .2, 0, w * .16 + k, h - .04, k, h - .05);
  for (const y of [.68, .78]) poly(g, '#f3ead6', k * y, h * y, w + k * y, h * y, w + k * y, h * y + .07, k * y, h * y + .07);
  for (let i = 0; i < 6; i++) rect(g, shade(c, .3), k + .02 + i * w / 6, h - .05, .05, .13);
}
function roll(g, c, r) { blob(g, shade(c, -.2), 0, -r, r, 9); blob(g, c, -.02, -r - .02, r * .84, 9); blob(g, shade(c, -.3), 0, -r, r * .5, 8); blob(g, shade(c, .2), 0, -r, r * .36, 8); rect(g, shade(c, -.35), 0, -r - .02, r * .8, .04); }
/** A wooden vessel of staves with two hoops. */
function pail(g, w, h, c = PINE) {
  const n = 5;
  for (let i = 0; i < n; i++) { const a = -w / 2 + i * w / n, b = a + w / n; poly(g, shade(c, [.18, .08, 0, -.12, -.26][i]), a, -h, b, -h, b * .84, 0, a * .84, 0); }
  for (const y of [.24, .72]) { const k = 1 - .16 * (1 - y); poly(g, '#59626a', -w / 2 * k - .015, -h * y - .04, w / 2 * k + .015, -h * y - .04, w / 2 * k, -h * y + .04, -w / 2 * k, -h * y + .04); rect(g, '#aab4bd', -w / 2 * k, -h * y - .04, w * .3, .04); }
}

// ---- the furniture
// boards of dark, heat-treated pine, a slab of slate behind the stove
export function boards(g) {
  const H = 11.5, B = .46;
  rect(g, TAR, .15, -H, 19.7, H); rect(g, TAR, 0, -3, 20, 3);
  for (let i = 0; i * B < H; i++) {
    const y = -(i + 1) * B, low = y > -3.1, a = low ? 0 : .15, b = low ? 20 : 19.85;
    for (let x = a, k = 0; x < b; k++) {
      const w = Math.min(b - x, 3.4 + rnd(i * 7 + k * 3) * 4), s = i * 13 + k * 5, c = shade(TAR, (rnd(s) - .62) * .22);
      rect(g, c, x, y, w, B); rect(g, shade(c, .09), x, y, w, .05); rect(g, shade(c, -.3), x, y + B - .05, w, .05); rect(g, shade(c, -.38), x + w - .03, y, .03, B);
      if (w > 2 && rnd(s + 4) < .3) { const u = x + w * (.3 + rnd(s + 6) * .4); poly(g, shade(c, -.1), u - .7, y + .24, u - .1, y + .15, u + .14, y + .15, u + .8, y + .25, u + .1, y + .32, u - .14, y + .32); blob(g, shade(c, -.32), u, y + .235, .055, 6); }
      x += w;
    }
  }
  rect(g, shade(TAR, -.55), 0, -.2, 20, .2); rect(g, shade(TAR, .1), 0, -.22, 20, .05);
  rect(g, shade(PINE, -.35), .15, -H, 19.7, .3); rect(g, shade(PINE, -.1), .15, -H + .24, 19.7, .06);
}
export function slate(g, { w, h }) {
  rect(g, '#39424c', -.08, -h - .08, w + .16, h + .08);
  for (let r = 0; r * .72 < h - .1; r++) for (let c = 0; c < 3; c++) {
    const d = w / 3, x = c * d + .03, y = -(r + 1) * .72 + .03, s = shade('#76869a', (rnd(r * 5 + c * 3) - .6) * .28);
    rect(g, s, x, y, d - .06, .66); poly(g, shade(s, .13), x, y, x + d - .06, y, x + d - .3, y + .1, x + .1, y + .12, x, y + .5);
  }
}
export function woodpile(g, { w, h, seed }) {
  rect(g, '#2a1a12', 0, -h, w, h);
  const k = .25;
  for (let r = 0; r < 4; r++) for (let i = 0; i < 5 - (r % 2); i++) {
    const s = seed + r * 11 + i * 3, x = .4 + (r % 2) * .2 + i * .405, y = -.24 - r * .43, c = shade('#e9bd84', (rnd(s) - .6) * .3), from = rnd(s + 5);
    blob(g, rnd(s + 1) < .6 ? '#efe6d6' : '#7a5a44', x, y, k, 9, from); blob(g, shade(c, -.3), x, y, k - .035, 9, from); blob(g, c, x - .012, y - .012, k - .06, 9, from);
    if (rnd(s + 2) < .55) { blob(g, shade(c, -.2), x, y, k * .5, 7); blob(g, c, x, y, k * .34, 7); } else { const v = from * 2; poly(g, shade(c, -.2), x, y, x + Math.cos(v) * .19, y + Math.sin(v) * .19, x + Math.cos(v + 1) * .19, y + Math.sin(v + 1) * .19, x + Math.cos(v + 2) * .19, y + Math.sin(v + 2) * .19); line(g, shade(c, -.55), .025, x - Math.cos(v) * .15, y - Math.sin(v) * .15, x + Math.cos(v) * .1, y + Math.sin(v) * .1); }
  }
  for (const x of [0, w - .14]) { rect(g, shade(PINE, -.4), x, -h, .14, h); rect(g, shade(PINE, -.15), x, -h, .05, h); }
  rect(g, shade(PINE, -.42), -.06, -h, w + .12, .2); rect(g, PINE, -.06, -h, w + .12, .1); rect(g, shade(PINE, .3), -.06, -h, w + .12, .035);
}
// iron body on legs, stones heaped on it, the pipe with its water tank above
export function stove(g, { w, h }) {
  const m = w / 2;
  rect(g, '#343c46', m - .24, -11.3, .48, 9); rect(g, '#6a7886', m - .24, -11.3, .15, 9); for (const y of [-8.7, -4.6]) { rect(g, '#2a313a', m - .29, y, .58, .13); rect(g, '#8494a2', m - .29, y, .2, .13); }
  // the tank
  const top = -6.6, low = -5.15;
  poly(g, shade(ZINC, -.3), 0, top, w - .2, top, w - .2, low - .2, w - .45, low, .25, low, 0, low - .2); poly(g, ZINC, 0, top, w * .55, top, w * .5, low, .25, low, 0, low - .2); poly(g, shade(ZINC, .28), .12, top, .5, top, .45, low - .02, .25, low - .02, .12, low - .16);
  for (const y of [top + .34, low - .34]) { rect(g, shade(ZINC, -.42), 0, y, w - .2, .05); for (let x = .15; x < w - .3; x += .32) rect(g, shade(ZINC, .4), x, y - .07, .06, .05); }
  rect(g, '#c98a2e', w - .62, low - .46, .14, .34); poly(g, '#e8b04a', w - .62, low - .2, w - .2, low - .2, w - .2, low + .12, w - .32, low + .12, w - .32, low - .06, w - .62, low - .06); rect(g, '#d8483e', w - .7, low - .56, .3, .1);
  rect(g, shade(ZINC, -.45), -.08, top, w - .04, .16); rect(g, shade(ZINC, .45), -.08, top, w - .04, .07);
  // stones
  for (let r = 0; r < 3; r++) for (let i = 0; i < 6 - r; i++) { const s = r * 9 + i * 2.3, x = m + (i - (5 - r) / 2) * .4, y = -h - .08 - r * .21, c = shade('#77716e', (rnd(s) - .55) * .4), k = .24 + rnd(s + 1) * .05; blob(g, shade(c, -.3), x, y, k, 7, rnd(s) * 2); blob(g, c, x - .03, y - .03, k * .8, 7, rnd(s) * 2); poly(g, shade(c, .25), x - k * .7, y - k * .2, x - k * .2, y - k * .8, x + k * .3, y - k * .6, x - k * .1, y - k * .2); }
  // body
  for (const x of [.2, w - .42]) { rect(g, '#242a32', x, -.3, .22, .3); rect(g, '#242a32', x - .06, -.07, .34, .07); }
  poly(g, shade(IRON, -.32), 0, -h, w, -h, w - .1, -.25, .1, -.25); poly(g, IRON, 0, -h, w * .6, -h, w * .55, -.25, .1, -.25); poly(g, shade(IRON, .2), 0, -h, .24, -h, .3, -.25, .1, -.25);
  rect(g, '#242a32', -.1, -h - .02, w + .2, .2); rect(g, '#7f8d9b', -.1, -h - .02, w + .2, .06);
  for (const x of [.14, w - .2]) for (const y of [-h + .36, -.5]) rect(g, '#93a1ae', x, y, .07, .07);
}
export function benches(g, { h }) {
  const at = STEPS.map(([x, up]) => [x - STEPS[0][0], -up]), end = END - STEPS[0][0];
  at.forEach(([x, y], i) => {
    const to = at[i + 1]?.[0] ?? end;
    rect(g, '#1c100a70', x, y, to - x, -y);
  });
  // slanting braces and posts at the back, darker
  for (const [x, y] of at) for (const d of [.9, 1.9]) rect(g, shade(PINE, -.66), Math.min(x + d, end - .3), y, .12, -y);
  at.forEach(([x, y], i) => {
    const to = at[i + 1]?.[0] ?? end, w = to - x + (i < 2 ? .16 : 0);
    // the riser: three slats with the dark showing between them
    for (let k = 0; k < 3; k++) { const v = y + .34 + k * .3; if (v > -.55) break; rect(g, shade(PINE, -.38 - k * .07), x + .1, v, w - .16, .2); rect(g, shade(PINE, -.2 - k * .07), x + .1, v, w - .16, .05); }
    for (const u of i < 2 ? [x + .06] : [x + .06, end - .26]) { rect(g, shade(PINE, -.42), u, y, .2, -y); rect(g, shade(PINE, -.12), u, y, .08, -y); for (const v of [y + .44, y + .74]) if (v < -.3) blob(g, shade(PINE, -.6), u + .13, v, .035, 6); }
    // the deck: ends of thick planks over a long front one
    rect(g, shade(PINE, -.45), x - .08, y + .2, w + .12, .07); rect(g, shade(PINE, -.08), x - .12, y, w + .16, .22); rect(g, shade(PINE, .34), x - .12, y, w + .16, .07);
    for (let u = x + .55; u < x + w - .2; u += .66) rect(g, shade(PINE, -.4), u, y, .035, .2);
  });
  // back rest over the top bench
  const [bx] = at[2]; for (const u of [bx + .5, end - .6]) rect(g, shade(PINE, -.5), u, -h - 1.35, .14, 1.3);
  for (const v of [1.3, .82]) { rect(g, shade(PINE, -.22), bx + .2, -h - v, end - bx - .4, .26); rect(g, shade(PINE, .12), bx + .2, -h - v, end - bx - .4, .07); }
}
// a tub, a scrubbing brush and a pair of slippers under the top bench
export function tub(g, { w }) {
  poly(g, shade(ZINC, -.34), 0, -.78, w, -.78, w - .24, 0, .24, 0); poly(g, shade(ZINC, -.08), 0, -.78, w * .55, -.78, w * .5, 0, .24, 0); poly(g, shade(ZINC, .22), .1, -.78, .45, -.78, .5, 0, .3, 0);
  rect(g, shade(ZINC, .4), -.06, -.84, w + .12, .1); rect(g, shade(ZINC, -.4), .14, -.4, w - .28, .05); line(g, '#59626a', .06, w - .04, -.66, w + .14, -.56, w + .08, -.34, w - .1, -.36);
  for (let i = 0; i < 11; i++) { const x = .1 + i * (w - .2) / 10, k = .13 + rnd(i + 4) * .08, y = -.9 - Math.sin(i / 10 * Math.PI) * .16 - rnd(i) * .06; blob(g, '#c3d5e2', x, y, k, 10); blob(g, '#ffffff', x - .03, y - .04, k * .74, 10); }
}
export function window_(g, { w, h }) {
  rect(g, shade(PINE, -.3), -.16, -h - .16, w + .32, h + .32); rect(g, shade(PINE, .05), -.16, -h - .16, w + .32, .1); rect(g, shade(PINE, .05), -.16, -h - .16, .08, h + .32);
  rect(g, '#23366b', 0, -h, w, h); poly(g, '#3b5590', 0, -h * .62, w, -h * .52, w, 0, 0, 0); blob(g, '#fff0c0', w * .7, -h * .76, .17, 9);
  poly(g, '#1a2a4a', 0, -h * .36, w * .16, -h * .56, w * .3, -h * .36, w * .46, -h * .6, w * .62, -h * .36, w * .82, -h * .5, w, -h * .34, w, -.3, 0, -.3); poly(g, '#dfe9f6', 0, -.38, w * .4, -.46, w, -.34, w, 0, 0, 0);
  poly(g, '#8fb0d830', 0, -h, w * .4, -h, 0, -h * .4);
  rect(g, shade(PINE, -.2), w / 2 - .05, -h, .1, h); rect(g, shade(PINE, -.2), 0, -h * .52, w, .09); rect(g, shade(PINE, -.42), -.26, .1, w + .52, .16); rect(g, shade(PINE, .2), -.26, .1, w + .52, .06);
}
const board = (g, w) => {
  for (const x of [.3, w - .3]) { poly(g, shade(PINE, -.5), x - .07, .1, x + .07, .1, x + .07, .62, x - .07, .5); }
  rect(g, shade(PINE, -.42), 0, 0, w, .2); rect(g, PINE, -.05, 0, w + .1, .1); rect(g, shade(PINE, .3), -.05, 0, w + .1, .035);
};
/** A shelf and what lies on it: [kind, x, colour]. */
export function shelf(g, { w, things }) {
  const KINDS = {
    rolls(c) { for (const [x, y] of [[-.27, 0], [.27, 0], [0, -.46]]) place(g, x, y, 1, () => roll(g, c, .27)); },
    pail() { pail(g, .62, .56); line(g, '#59626a', .05, -.31, -.54, -.2, -.86, .2, -.86, .31, -.54); },
    flask(c) { poly(g, shade(c, -.2), -.15, 0, -.17, -.42, -.07, -.54, .07, -.54, .17, -.42, .15, 0); poly(g, c, -.15, 0, -.17, -.42, -.07, -.54, 0, -.54, .01, 0); rect(g, '#f3ead6', -.15, -.33, .3, .16); rect(g, '#3a2517', -.06, -.66, .12, .13); },
    brush() { poly(g, shade(PINE, -.3), -.36, -.14, .5, -.2, .5, -.1, .06, 0, -.36, -.02); poly(g, PINE, -.36, -.22, .02, -.24, .52, -.2, .5, -.15, -.36, -.12); for (let x = -.34; x < .04; x += .07) rect(g, '#f3ead6', x, -.12, .045, .12); },
    // a felt sauna hat
    felt(c) { poly(g, shade(c, -.2), -.33, -.12, -.24, -.42, .02, -.66, .26, -.4, .33, -.12); poly(g, c, -.33, -.12, -.24, -.42, .02, -.66, .03, -.12); poly(g, shade(c, .18), -.42, 0, -.36, -.16, .36, -.16, .42, 0); rect(g, '#b5394a', -.33, -.22, .66, .06); },
  };
  for (const [kind, x, c] of things) place(g, x, 0, 1, () => KINDS[kind](c));
  board(g, w);
}
// a peg rail under a shelf, with the towels of the whole party
export function towels(g, { w, t }) {
  for (const x of [.25, w - .37]) rect(g, shade(PINE, -.55), x, .1, .12, .5);
  rect(g, shade(PINE, -.42), 0, .3, w, .2); rect(g, shade(PINE, -.1), 0, .3, w, .06);
  [['#3f8fc4', .62, 1.75, .02], ['#d8604e', .7, 2.05, -.03], null, ['#e6b13c', .6, 1.6, .03]].forEach((q, i) => {
    const x = .22 + i * .86; rect(g, '#efd9a8', x + .28, .36, .09, .18);
    if (q) { const [c, tw, h, k] = q; place(g, x, .5, 1, () => towel(g, c, tw, h, k)); }
  });
  place(g, .22 + 2 * .86 + .32, 1.36, .78, () => whisk(g));
  board(g, w);
}
export function lamp(g) {
  const light = g.createLinearGradient(0, 0, 0, 5); light.addColorStop(0, '#ffdf9040'); light.addColorStop(1, '#ffdf9000'); poly(g, light, -.55, 0, .55, 0, 2.6, 5, -2.6, 5);
  poly(g, '#fff0b8', -.4, -.95, .4, -.95, .5, 0, -.5, 0);
  for (let i = 0; i < 5; i++) { const y = -.98 + i * .22, k = .42 + i * .035; rect(g, shade(PINE, -.25), -k, y, k * 2, .14); rect(g, shade(PINE, .15), -k, y, k * 2, .045); }
  rect(g, shade(PINE, -.45), -.3, -1.08, .6, .12);
}
// the needle follows the temper of the stove
export function gauge(g, f, t) {
  blob(g, shade(PINE, -.35), 0, 0, .56, 10); blob(g, PINE, -.02, -.02, .5, 10); blob(g, '#f6efdf', 0, 0, .39, 12);
  for (let i = 0; i < 7; i++) { const a = -2.4 + i * .3 * 1.35; rect(g, i > 4 ? '#e0402f' : '#4b5a66', Math.cos(a - .0) * .31 - .025, Math.sin(a) * .31 - .025, .05, .05); }
  const a = mix(-2.3, -.2, temper(t) * .9 + .05) + Math.sin(t * 40) * .05 * temper(t); line(g, '#c3152b', .05, 0, 0, Math.cos(a) * .3, Math.sin(a) * .3); blob(g, '#3a2517', 0, 0, .06, 6);
}
export function hook(g) { rect(g, '#59626a', -.22, -.34, .44, .12); rect(g, '#aab4bd', -.22, -.34, .44, .04); line(g, '#8b98a4', .06, 0, -.24, 0, -.1, .1, 0, 0, .1, -.1, .02); }
export function stool(g) {
  for (const x of [-.36, .24]) { poly(g, shade(PINE, -.45), x, -.42, x + .12, -.42, x + .12 + (x > 0 ? .06 : -.06), 0, x + (x > 0 ? .06 : -.06), 0); }
  rect(g, shade(PINE, -.35), -.46, -.5, .92, .14); rect(g, shade(PINE, .15), -.46, -.5, .92, .05); place(g, 0, -.5, 1, () => pail(g, .78, .66));
}
