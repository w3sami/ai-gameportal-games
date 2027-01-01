// Furniture any room can use by name. What belongs to one room is in the file
// named after it.
import { shade, greyed, poly, rect, line, rnd, pick, place, ring, THINGS_GREY, DECOR_GREY } from '../paint.js';
import { attempt } from '../guard.js';
import { painting } from './paintings.js';
import { SHOES, SHOE_COLORS, HATS, HAT_COLORS, COAT_COLORS, shoe, hat, coat } from '../clothes.js';

// ---- furniture. f: { look, x, y, w, h, fill, ... }, y is what it stands on
const WOOD = '#a97c3f', DARK = '#3a2517';
const CHINA = {
  plate(g, c) { poly(g, shade(c, -.12), -.3, -.02, -.42, -.36, -.3, -.7, 0, -.8, .3, -.7, .42, -.36, .3, -.02); poly(g, c, -.3, -.02, -.42, -.36, -.3, -.7, 0, -.8, .08, -.02); poly(g, '#5f86b5', -.2, -.16, -.27, -.38, -.18, -.58, 0, -.64, .18, -.58, .27, -.38, .2, -.16); poly(g, shade(c, .3), -.14, -.2, -.2, -.38, -.13, -.53, 0, -.57, .13, -.53, .2, -.38, .14, -.2); },
  cups(g, c) { for (const [y, d] of [[0, 0], [-.27, .05]]) { poly(g, c, d - .2, y - .27, d + .2, y - .27, d + .13, y, d - .13, y); poly(g, shade(c, -.25), d + .04, y - .27, d + .2, y - .27, d + .13, y, d + .03, y); line(g, shade(c, -.1), .05, d + .18, y - .22, d + .3, y - .18, d + .16, y - .08); } },
  teapot(g, c) { poly(g, shade(c, -.2), -.3, 0, -.36, -.26, -.2, -.46, .2, -.46, .34, -.24, .26, 0); poly(g, c, -.3, 0, -.36, -.26, -.2, -.46, .04, -.46, 0, 0); poly(g, shade(c, .2), .28, -.16, .52, -.46, .44, -.48, .28, -.34); rect(g, '#d9b45a', -.05, -.56, .1, .1); line(g, shade(c, -.2), .06, -.3, -.38, -.5, -.34, -.48, -.12, -.32, -.1); },
  glass(g) { for (const d of [-.17, .17]) { poly(g, '#cfe6ee90', d - .14, -.6, d + .14, -.6, d + .08, -.3, d - .08, -.3); poly(g, '#8e3247', d - .11, -.46, d + .11, -.46, d + .08, -.3, d - .08, -.3); rect(g, '#cfe6ee', d - .02, -.3, .04, .28); rect(g, '#cfe6ee', d - .1, -.04, .2, .04); } },
};
const CHINA_COLORS = ['#e9e4d6', '#cfdde4', '#e6cfc4', '#d3e0cc'];
const JARS = ['#b0573c', '#5b7d4b', '#c79a45', '#7a4b32', '#8a5bb8'];
function jar(g, n) { const c = pick(JARS, n), h = .5 + rnd(n + 1) * .25; for (const [d, k] of [[-.2, 0], [.2, .12]]) { rect(g, '#c9dbe0', d - .16, -h + k, .32, h - k); rect(g, c, d - .13, -h * .7 + k, .26, h * .7 - k - .03); rect(g, shade(c, .3), d - .13, -h * .7 + k, .08, h * .7 - k - .03); rect(g, '#8a6231', d - .14, -h + k - .1, .28, .12); } }
// a filling is a name here or a function (g, n) drawing one thing, n picking which
const fillOf = (fill) => (typeof fill === 'function' ? fill : FILL[fill]);
const FILL = {
  jars: jar,
  china: (g, n) => CHINA[pick(Object.keys(CHINA), n)](g, pick(CHINA_COLORS, n + .5)),
  shoes: (g, n) => shoe(g, pick(Object.keys(SHOES), n), pick(SHOE_COLORS, n + .5)),
  hats: (g, n) => hat(g, pick(Object.keys(HATS), n), pick(HAT_COLORS, n + .5)),
};
export function row(g, fill, x, y, w, seed, gap = .82) {
  if (!fill) return;
  const n = Math.floor(w / gap);
  for (let i = 0; i < n; i++) {
    const s = seed + i * 3.1, at = x + (i + .5) * w / n, flip = rnd(s + 7) < .25 ? -1 : 1, size = .8 + rnd(s + 5) * .12;
    // shoes stand in pairs, hats in piles
    if (fill === 'shoes') place(g, at + .13, y - .05, size, () => fillOf(fill)(g, s), 0, flip);
    place(g, at, y, size, () => fillOf(fill)(g, s), 0, flip);
    if (fill === 'hats' && rnd(s + 9) < .5) place(g, at + .04, y - .3, size, () => hat(g, 'beanie', pick(HAT_COLORS, s + 2)), .08);
  }
}
let mains = { on: null, since: -Infinity }; // the power as the buttons were last drawn, and when it came on before their eyes
/** The two buttons that call the lift, on a post `w` wide beside it: grey without the power, and lit with it. As the mains come on both blink three times in a second. */
export function callButtons(g, w, t, done) {
  const on = !!done?.has('power'); if (on !== mains.on) mains = { on, since: on && mains.on === false ? t : -Infinity };
  const woke = t - mains.since, blinks = on && woke >= 0 && woke < 1, lit = blinks ? woke * 3 % 1 < .5 : on, k = blinks ? lit * .6 : on ? Math.max(0, Math.sin(t * 4)) * .35 : 0, m = w / 2;
  greyed(on ? 0 : .6, () => {
    const x = -.03, y = -2.2, W = w + .06, H = 1.05, d = .04, c = '#20272e';
    rect(g, c, x, y, W, H); poly(g, shade(c, .25), x, y, x + W, y, x + W - d, y + d, x + d, y + d, x + d, y + H - d, x, y + H); poly(g, shade(c, -.28), x + W, y, x + W, y + H, x, y + H, x + d, y + H - d, x + W - d, y + H - d, x + W - d, y + d);
    for (const [v, up] of [[-1.92, -1], [-1.43, 1]]) { poly(g, lit ? blinks ? '#b98a1c' : '#7a5a12' : '#2b2624', ...ring(10, .2, .2).map((q, i) => q + (i % 2 ? v : m))); poly(g, shade(lit ? '#ffd23a' : '#4a3a34', k), m - .13, v - up * .08, m + .13, v - up * .08, m, v + up * .13); }
  });
}
const LOOKS = {
  // an open box: things pile up behind its front boards, under a lid to stand on
  crate(g, { w, h, fill, seed }) {
    const front = Math.max(.5, h * .42), top = -h + .14;
    rect(g, DARK, 0, -h, w, h);
    g.save(); g.beginPath(); g.rect(.02, top, w - .04, h); g.clip();
    if (fill === 'coats') for (let i = 0; i < w * 2; i++) { const x = (i + .5) / 2, c = pick(COAT_COLORS, seed + i), y = -front - .25 - rnd(seed + i + .3) * .35; poly(g, shade(c, -.25), x - .55, 0, x - .4, y, x + .1, y - .16, x + .5, y + .1, x + .6, 0); poly(g, c, x - .55, 0, x - .4, y, x + .1, y - .16, x, 0); poly(g, shade(c, .25), x - .4, y, x + .1, y - .16, x - .1, y + .16); }
    else for (let r = 0; r < Math.ceil((h - front) / .34) + 1; r++) for (let i = 0; i < w / .5; i++) {
      const s = seed + r * 17 + i * 2.3, y = -h + .75 + r * .32;
      if (y < -front + .55) place(g, (i + .5) * .5 + (rnd(s) - .5) * .2, y, .82, () => fillOf(fill)(g, s), (rnd(s + 1) - .5) * 1.5, rnd(s + 2) < .5 ? -1 : 1);
    }
    g.restore();
    for (let y = -front; y < -.05; y += front / Math.round(front / .42)) { const d = front / Math.round(front / .42); rect(g, '#6e4a26', 0, y, w, d); rect(g, WOOD, .04, y + .04, w - .08, d - .08); rect(g, '#c09250', .04, y + .04, w - .08, .06); }
    for (const x of [0, w - .16]) { rect(g, '#8a6231', x, -h, .16, h); rect(g, '#b98a4a', x, -h, .05, h); }
    for (const x of [.08, w - .08]) for (const y of [-front * .75, -front * .25]) rect(g, '#4a311a', x - .025, y, .05, .05);
    if (fill === 'shoes') place(g, w * .66, -front + .18, .85, () => shoe(g, 'sneaker', '#e6b13c'), .5);
    rect(g, '#d3a35c', -.05, -h, w + .1, .14); rect(g, '#edc684', -.05, -h, w + .1, .045);
  },
  // standing shelf, a board at each of `boards`; shoes stand before a row of
  // shoe boxes on every board but the top one
  shelf(g, { w, h, boards, fill, seed }) {
    rect(g, '#2b1b1240', 0, -h, w, h);
    for (const x of [0, w - .18]) { rect(g, '#7d5529', x, -h, .18, h); rect(g, '#a8783d', x, -h, .06, h); }
    [.16, ...boards].forEach((b, i) => {
      if (b < h && fill === 'shoes') for (let k = 0, x = .24; x < w - .9; k++) {
        const s = seed + i * 31 + k * 5.3, bw = .8 + rnd(s) * .25, pile = 2 + Math.floor(rnd(s + 1) * 2.4);
        for (let j = 0; j < pile; j++) { const c = pick(['#7f6a5a', '#5e6f7c', '#8a6f4a', '#6d5470', '#5b7463'], s + j * 2.7), bx = x + (rnd(s + j) - .5) * .1, y = -b - (j + 1) * .42; rect(g, c, bx, y, bw, .41); rect(g, shade(c, .18), bx - .02, y, bw + .04, .12); rect(g, shade(c, .5), bx + .14, y + .19, .24, .13); }
        x += bw + .1;
      }
      row(g, fill, .2, -b, w - .4, seed + i * 31); rect(g, '#7d5529', 0, -b, w, .2); rect(g, '#d3a35c', -.04, -b, w + .08, .09); });
  },
  // hat shelf on brackets; with `coats` it carries a rail of hanging coats
  wallshelf(g, { w, fill, seed, coats }) {
    for (const x of [.3, w - .3]) poly(g, '#6e4a26', x - .07, 0, x + .07, 0, x + .07, .62, x - .07, .5);
    if (coats) {
      rect(g, '#7d5529', 0, .34, w, .2); rect(g, '#a8783d', 0, .34, w, .06);
      for (let i = 0; i < coats; i++) { const x = (i + .5) * w / coats; rect(g, '#e0c070', x - .04, .42, .08, .14); if (i !== 1) place(g, x, 2.36, 1.02 + rnd(seed + i) * .12, () => coat(g, pick(COAT_COLORS, seed + i * 1.7))); }
    }
    row(g, fill, .15, 0, w - .3, seed, fill === 'shoes' ? .75 : .98); rect(g, '#7d5529', 0, 0, w, .2); rect(g, '#d3a35c', -.05, 0, w + .1, .09);
  },
  // seen from behind the table: only its back and legs show
  chair(g) { for (const x of [-.52, .4]) { rect(g, '#6b4526', x, -3.1, .13, 3.1); rect(g, '#8f6236', x, -3.1, .05, 3.1); } poly(g, '#8f6236', -.52, -3.1, -.3, -3.35, .3, -3.35, .53, -3.1, .53, -2.85, -.52, -2.85); for (const x of [-.26, -.04, .18]) rect(g, '#7d5529', x, -2.9, .1, 1.3); rect(g, '#8e3a46', -.56, -1.35, 1.12, .24); },
  // the cloth hangs over the front; plates, glasses and candles stay where they were left
  table(g, { w, h, seed }) {
    for (const x of [.35, w - .6]) { rect(g, '#5a3a20', x, -h, .25, h); rect(g, '#7d5529', x, -h, .09, h); }
    rect(g, '#00000030', .3, -h + .9, w - .6, .1);
    const drop = (i) => .72 + (i % 2) * .22;
    for (let i = 0; i < 8; i++) { const a = i * w / 8, b = (i + 1) * w / 8, m = (a + b) / 2; poly(g, i % 2 ? '#ded6c4' : '#efe8d8', a, -h, b, -h, b, -h + .74, m, -h + drop(i) + .2, a, -h + .74); poly(g, '#a8505a', a, -h + .6, b, -h + .6, b, -h + .68, a, -h + .68); }
    poly(g, '#7b2f45', w * .7, -h + .1, w * .7 + .3, -h + .1, w * .7 + .36, -h + .5, w * .7 + .14, -h + .72, w * .7 - .06, -h + .42);
    rect(g, '#fbf6ea', -.06, -h, w + .12, .1);
    for (const [x, kind] of [[.5, 'glass'], [1.9, 'cups'], [4.5, 'teapot'], [5.9, 'glass']]) place(g, x, -h, .85, () => CHINA[kind](g, pick(CHINA_COLORS, seed + x)));
    for (const x of [1.2, 5.2]) { rect(g, '#d9b45a', x - .18, -h - .06, .36, .06); rect(g, '#d9b45a', x - .03, -h - .5, .06, .5); rect(g, '#d9b45a', x - .26, -h - .52, .52, .06); for (const d of [-.22, 0, .22]) { rect(g, '#f1ead8', x + d - .04, -h - .8 - (d ? 0 : .12), .08, .3 + (d ? 0 : .12)); } }
  },
  // three tiers, one slice gone, on a stand
  cake(g, { w, h }) {
    const m = w / 2; poly(g, '#cfdde4', m - .3, 0, m + .3, 0, m + .08, -.14, m - .08, -.14); rect(g, '#e4eef2', 0, -.22, w, .09);
    [[.78, .55], [.62, .5], [.8, h - 1.27]].forEach(([r, t], i) => {
      const y = [-.22, -.77, -1.27][i];
      if (i === 2) { rect(g, '#b99a6a', m - .06, y - t, .12, t); rect(g, '#e4eef2', 0, y - t, w, .1); return; }
      rect(g, '#e9b7b0', m - r, y - t, r * 2, t); rect(g, '#f6d7cf', m - r, y - t, r * .7, t); rect(g, '#a8505a', m - r, y - t * .5, r * 2, .07);
      for (let k = 0; k < 7; k++) { const x = m - r + k * r * 2 / 7; poly(g, '#fff6ea', x, y - t, x + r * 2 / 7, y - t, x + r / 7, y - t + .2 + (k % 3) * .05); }
      if (!i) poly(g, '#c98f5a', m + .3, y - t, m + .66, y - t, m + .58, y, m + .38, y);
    });
  },
  hob(g, { w, h, burners }) {
    rect(g, '#5c6670', 0, -h, w, h); rect(g, '#7a858f', 0, -h, .1, h); rect(g, '#2a2f35', 0, -.18, w, .18);
    for (const x of [.25, w / 2 + .12]) { const d = w / 2 - .4; rect(g, '#333a41', x, -h + .62, d, 1); rect(g, '#6b4a2c', x + .12, -h + .8, d - .24, .62); poly(g, '#8a6238', x + .12, -h + .8, x + .6, -h + .8, x + .3, -h + 1.42, x + .12, -h + 1.42); rect(g, '#c3ccd4', x + .1, -h + .68, d - .2, .06); }
    burners.forEach((x) => { rect(g, '#2a2f35', x - .1, -h + .28, .2, .2); rect(g, '#d8dfe5', x - .02, -h + .28, .04, .1); });
    rect(g, '#aab4bd', -.05, -h, w + .1, .16); rect(g, '#cdd6dd', -.05, -h, w + .1, .05);
    for (const x of burners) { rect(g, '#23272c', x - .32, -h - .05, .64, .06); rect(g, '#23272c', x - .22, -h - .1, .44, .05); }
  },
  counter(g, { w, h }) {
    rect(g, '#7d8f86', 0, -h + .1, w, h - .1); rect(g, '#2c3733', 0, -.2, w, .2);
    const n = 4, d = w / n;
    for (let i = 0; i < n; i++) {
      const x = i * d + .07, drawers = i === 2;
      for (const [y, k] of drawers ? [[-h + .22, .42], [-h + .7, .42], [-h + 1.18, .46]] : [[-h + .22, 1.42]]) { rect(g, '#94a89e', x, y, d - .14, k); poly(g, '#a9bbb2', x, y, x + d - .14, y, x + d - .2, y + .06, x + .06, y + .06, x + .06, y + k - .06, x, y + k); rect(g, '#d9b45a', x + (drawers ? d / 2 - .22 : i % 2 ? .12 : d - .32), y + (drawers ? .12 : .2), drawers ? .3 : .07, drawers ? .07 : .36); }
    }
    rect(g, '#6b4a2c', -.08, -h, w + .16, .18); rect(g, '#b98a4a', -.08, -h, w + .16, .08);
    rect(g, '#aab4bd', w * .4, -h, 1.25, .1); line(g, '#c3ccd4', .1, w * .4 + .95, -h, w * .4 + .95, -h - .7, w * .4 + .78, -h - .86, w * .4 + .55, -h - .8, w * .4 + .5, -h - .6);
    poly(g, '#8e3a46', w * .87, -h + .1, w * .87 + .5, -h + .1, w * .87 + .46, -h + .8, w * .87 + .05, -h + .74);
  },
  // a week of washing-up, too shaky to stand on
  dishes(g, { w, h, seed }) {
    const m = w / 2; let y = 0;
    for (let i = 0; y < h - .1; i++) {
      const bowl = rnd(seed + i) < .35, k = bowl ? .28 : .1, r = (bowl ? .42 : .6) - rnd(seed + i + .4) * .1, x = m + Math.sin(i * 1.9) * .08, c = pick(CHINA_COLORS, seed + i * 1.7);
      poly(g, c, x - r, -y - k, x + r, -y - k, x + r * .72, -y, x - r * .72, -y); poly(g, shade(c, -.25), x + r * .3, -y - k, x + r, -y - k, x + r * .72, -y, x + r * .25, -y); rect(g, shade(c, -.45), x - r * .72, -y - .025, r * 1.44, .025);
      if (bowl) rect(g, '#6f86a8', x - r * .92, -y - k + .06, r * 1.84, .04);
      y += k;
    }
  },
  toaster(g, { w, h }) {
    poly(g, '#8b949c', 0, 0, 0, -h + .16, .14, -h, w - .14, -h, w, -h + .16, w, 0); poly(g, '#b9c3cb', 0, 0, 0, -h + .16, .14, -h, w * .42, -h, w * .34, 0); for (const x of [.1, w / 2 + .06]) rect(g, '#2a2f35', x, -h, w / 2 - .16, .09);
    rect(g, '#2a2f35', w, -h + .2, .06, .34); rect(g, '#b5493c', w - .02, -h + .24, .14, .1); rect(g, '#2a2f35', .06, -.07, w - .12, .07);
  },
  // hangs from the ceiling by two chains; `pans`: where still ones hang
  panrack(g, { w, pans }) {
    for (const x of [.4, w - .4]) rect(g, '#59626a', x - .03, -4.7, .06, 4.7);
    for (const x of pans) { rect(g, '#59626a', x - .03, .2, .06, .3); rect(g, '#2f353b', x - .05, .45, .1, .9); g.save(); g.translate(x, 1.65); poly(g, '#4c545c', ...ring(10, .4)); poly(g, '#626c75', ...ring(10, .31)); g.restore(); }
    rect(g, '#6e4a26', 0, 0, w, .24); rect(g, '#d3a35c', -.05, 0, w + .1, .09); for (let x = .3; x < w; x += .5) rect(g, '#c3ccd4', x, .22, .05, .12);
  },
  fridge(g, { w, h }) {
    rect(g, '#a9c4c0', 0, -h, w, h - .15); rect(g, '#c6dcd8', 0, -h, w * .3, h - .15); rect(g, '#2c3733', .1, -.15, w - .2, .15); rect(g, '#6f8a86', 0, -h * .68, w, .07);
    rect(g, '#e4eef2', 0, -h, w, .12);
    for (const [y, k] of [[-h * .68 - .75, .55], [-h * .68 + .25, .9]]) { rect(g, '#59626a', w - .3, y, .1, k); rect(g, '#cdd6dd', w - .3, y, .04, k); }
    // notes and magnets
    poly(g, '#f3e7c4', .35, -2.7, .95, -2.76, 1, -2.05, .4, -2); rect(g, '#d8483e', .62, -2.78, .1, .1); for (const y of [-2.55, -2.4, -2.25]) line(g, '#8a7a5a', .03, .48, y, .86, y - .03);
    poly(g, '#d98ba8', .5, -3.75, .95, -3.7, .92, -3.35, .47, -3.4); rect(g, '#3f7fc4', .66, -3.8, .1, .1);
  },
  cupboard(g, { w, h }) {
    rect(g, '#7d8f86', 0, -h, w, h); for (const x of [.08, w / 2 + .04]) { rect(g, '#94a89e', x, -h + .16, w / 2 - .12, h - .26); poly(g, '#a9bbb2', x, -h + .16, x + w / 2 - .12, -h + .16, x + w / 2 - .18, -h + .22, x + .06, -h + .22, x + .06, -.16, x, -.1); }
    for (const x of [w / 2 - .16, w / 2 + .1]) rect(g, '#d9b45a', x, -.6, .06, .3); rect(g, '#6b4a2c', -.06, -h, w + .12, .14); rect(g, '#b98a4a', -.06, -h, w + .12, .06);
  },
  hood(g, { w, h }) {
    rect(g, '#6b757e', w / 2 - .5, -h - 4.5, 1, 4.5); rect(g, '#87919a', w / 2 - .5, -h - 4.5, .3, 4.5);
    poly(g, '#77828c', .5, -h, w - .5, -h, w, -.35, 0, -.35); poly(g, '#98a3ac', .5, -h, w * .4, -h, w * .28, -.35, 0, -.35); rect(g, '#55606a', 0, -.35, w, .35); rect(g, '#b9c3cb', 0, -.35, w, .06);
    rect(g, '#cdd6dd', 0, -h, w, .12);
  },
  // the family, who also stayed up late
  // who: a name in paintings.js, or a function (g) drawing between -.75, -2.2 and .75, -.2
  portrait(g, { who }) { painting(g, who); },
  hook(g) { poly(g, '#7d5529', -.3, -2.1, .3, -2.1, .24, -1.8, -.24, -1.8); poly(g, '#a8783d', -.3, -2.1, .3, -2.1, .27, -2, -.27, -2); rect(g, '#e0c070', -.05, -1.95, .1, .22); },
  lamp(g, { cord }) {
    rect(g, '#2a211c', -.03, -.7 - cord, .06, cord); const light = g.createLinearGradient(0, 0, 0, 5.5); light.addColorStop(0, '#fff0b03c'); light.addColorStop(1, '#fff0b000');
    poly(g, light, -.7, 0, .7, 0, 2.9, 5.5, -2.9, 5.5);
    poly(g, '#d9873c', -.16, -.7, .16, -.7, .8, 0, -.8, 0); poly(g, '#f4b45e', -.16, -.7, -.02, -.7, -.2, 0, -.8, 0); poly(g, '#fff3c0', -.3, 0, .3, 0, .18, .16, -.18, .16);
  },
  mirror(g) { poly(g, '#d9b45a', -.8, -.3, -.8, -2.3, -.4, -2.8, .4, -2.8, .8, -2.3, .8, -.3, .4, 0, -.4, 0); poly(g, '#8fb7c4', -.64, -.38, -.64, -2.22, -.32, -2.62, .32, -2.62, .64, -2.22, .64, -.38, .32, -.16, -.32, -.16); poly(g, '#c3e0e6', -.64, -1.1, .2, -2.62, .32, -2.62, .5, -2.4, -.64, -.5); },
  rug(g, { w }) { poly(g, '#8f3140', .2, 0, w - .2, 0, w, .22, 0, .22); poly(g, '#d9b45a', .35, .05, w - .35, .05, w - .3, .1, .3, .1); for (let x = 0; x < w; x += .3) rect(g, '#e8d3a0', x, .22, .12, .06); },
  umbrellas(g) {
    for (const [a, c] of [[-.24, '#3f6f8f'], [.05, '#d8483e'], [.3, '#4b4f66']]) place(g, 0, -.1, 1, () => { poly(g, c, -.1, -.4, 0, -1.55, .1, -.4); poly(g, shade(c, .3), -.1, -.4, 0, -1.55, 0, -.4); line(g, '#c79a45', .06, 0, -1.5, 0, -1.8, .08, -1.88, .16, -1.8); }, a);
    poly(g, '#4a6f78', -.34, -.85, .34, -.85, .26, 0, -.26, 0); poly(g, '#7fa9ae', -.34, -.85, -.04, -.85, -.06, 0, -.26, 0); rect(g, '#d9b45a', -.36, -.9, .72, .09);
  },
};
/** t: seconds, done: the quest items held so far. */
/** Viljo as he is this moment, for a look that shows him (kit.js, `sees`): all that drawHero is given, in the tiles of f's room. */
export function himFor({ sees }, p) {
  if (!sees || !p) return null;
  const { x, floor } = sees, l = p.ladder;
  return { ...p, x: p.x - x, y: p.y - floor, up: floor - p.y, ladder: l && { ...l, x: l.x - x, top: l.top - floor, bottom: l.bottom - floor } };
}
/** p: Viljo, or null when he is not to be seen. */
export function furniture(g, x, y, S, f, t, done, mind, p = null) {
  const him = himFor(f, p && { ...p, boots: !!done?.has('boots') });
  attempt(f, `${f.file}: ${f.look.name || f.look}`, () => place(g, x, y, S, () => greyed(f.decor ? DECOR_GREY : THINGS_GREY, () => (typeof f.look === 'function' ? f.look : LOOKS[f.look])(g, f, t, done, mind, him))));
}
