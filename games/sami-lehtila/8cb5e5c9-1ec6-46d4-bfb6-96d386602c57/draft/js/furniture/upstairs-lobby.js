// upstairs lobby: the furniture drawn for it
import { line, place, poly, rect, ring, rnd, shade } from '../props.js';
import { KEYS, LACQUER, PIANO, clamp, smooth, swell } from '../rooms/upstairs-lobby-plan.js';

const GOLD = '#d9a63c', WOOD = '#8a4f2c', VELVET = '#a8283c';
const facet = (g, c, x, y, w, h, d = .06) => { rect(g, c, x, y, w, h); poly(g, shade(c, .22), x, y, x + w, y, x + w - d, y + d, x + d, y + d, x + d, y + h - d, x, y + h); poly(g, shade(c, -.25), x + w, y, x + w, y + h, x, y + h, x + d, y + h - d, x + w - d, y + h - d, x + w - d, y + d); };
const disc = (g, c, x, y, r, n = 10) => { g.save(); g.translate(x, y); poly(g, c, ...ring(n, r, .3)); g.restore(); };

// a lyre between two stripes
export const WALL = {
  paper: ['#2c5474', '#346084', '#6f9ab5'], panel: ['#c9a566', '#5a3a4a', '#48303f', '#74505f', '#33212d'],
  motif: (g, c) => { line(g, c, .05, -.06, .3, -.2, .12, -.2, -.08, -.1, -.24, -.18, -.38); line(g, c, .05, .06, .3, .2, .12, .2, -.08, .1, -.24, .18, -.38); rect(g, c, -.18, -.26, .36, .05); for (const x of [-.06, 0, .06]) rect(g, c, x - .01, -.24, .02, .5); rect(g, c, -.13, .28, .26, .06); },
};

// ---- the piano without its lid, which is among the enemies
export function piano(g, { w, h }) {
  const L = LACQUER, bed = KEYS.up - .62;
  rect(g, '#00000030', .2, -bed, w - .4, bed);
  // legs on brass wheels, and the pedals on their lyre
  for (const x of [.15, w - .85]) { poly(g, shade(L, -.35), x, -bed, x + .7, -bed, x + .5, -.2, x + .2, -.2); poly(g, shade(L, -.05), x, -bed, x + .32, -bed, x + .32, -.2, x + .2, -.2); disc(g, GOLD, x + .35, -.12, .13, 8); }
  line(g, shade(L, -.2), .1, w / 2 - .3, -bed, w / 2 - .16, -.3); line(g, shade(L, -.2), .1, w / 2 + .3, -bed, w / 2 + .16, -.3); rect(g, shade(L, -.4), w / 2 - .5, -.36, 1, .16); for (const x of [-.32, 0, .32]) poly(g, GOLD, w / 2 + x - .08, -.24, w / 2 + x + .08, -.24, w / 2 + x + .13, -.04, w / 2 + x - .13, -.04);
  // the case: cheeks at both ends and the board behind the keys
  rect(g, shade(L, -.45), .1, -h + .1, w - .2, h - bed - .1); facet(g, shade(L, -.12), .3, -h + .5, w - .6, .62, .08); rect(g, shade(L, .3), .5, -h + .62, w * .4, .05);
  // the plate of gold with the strings over it
  rect(g, GOLD, .1, -h + .02, w - .2, .3); for (let x = .3; x < w - .3; x += .16) line(g, shade(GOLD, -.45), .025, x, -h + .04, x + .1, -h + .3); rect(g, shade(GOLD, .4), .1, -h + .02, w - .2, .05);
  for (const x of [0, w - .3]) { facet(g, L, x, -h + .08, .3, h - bed - .08); }
  poly(g, GOLD, w / 2 - .25, -h + .72, w / 2 + .25, -h + .72, w / 2 + .18, -h + .92, w / 2 - .18, -h + .92);
  facet(g, shade(L, -.05), -.08, -bed, w + .16, .3); rect(g, GOLD, -.08, -bed + .27, w + .16, .05);
}
/** The stick that holds the lid up; it falls aside as the lid comes down. */
export function prop(g, f, t, done, mind) {
  const s = mind?.seen !== undefined ? t - mind.seen : -1, up = mind?.seen !== undefined ? 1 - smooth((s - f.warn + .05) / .15) : mind ? smooth((t - mind.open - .55) / .35) : 1;
  if (up > .02) line(g, GOLD, .09, PIANO.w - .5, -.05, PIANO.w - .5 - .55 * up - 1.6 * (1 - up), -.05 - 2.35 * up);
}

// ---- the keys. The mind tells which one he came down on, and when
export const played = (mind, him, t) => {
  const i = Math.floor((him.x - KEYS.x) / KEYS.w);
  if (Math.abs(him.up - KEYS.up) < .05 && i >= 0 && i < KEYS.n) return { key: String(i), at: t };
  return mind && t - mind.at < .6 ? mind : undefined;
};
export function keys(g, { w }, t, done, mind) {
  const k = w / KEYS.n, lift = (i) => {
    const high = .28 + .5 * i / (KEYS.n - 1), wave = swell(i, t) * high;
    if (!mind) return wave;
    const near = Math.abs(i - Number(mind.key)), s = t - mind.at;
    // it gives way under him, shoots up after him and settles; those beside it lie still
    if (near === 0) return s < .05 ? -.12 : (.3 + high) * Math.sin(clamp((s - .05) / .5) * Math.PI);
    return near === 1 ? wave * clamp(s * 2 - .2) : wave;
  };
  const ups = Array.from({ length: KEYS.n }, (_, i) => lift(i));
  for (let i = 0; i < KEYS.n - 1; i++) if (i !== 2) { const x = (i + 1) * k - .19, y = -Math.min(ups[i], ups[i + 1]) * .8; rect(g, '#17131c', x, y - .36, .38, .5); rect(g, '#4d4658', x + .05, y - .36, .28, .07); }
  ups.forEach((u, i) => {
    const x = i * k + .02, d = k - .04;
    rect(g, '#cfc4ac', x, -u, d, .42 + u); rect(g, '#f4ecd9', x, -u, d * .72, .42 + u); rect(g, '#fffdf6', x, -u, d, .1); rect(g, '#a89c84', x, .36, d, .06);
    if (u > .1) rect(g, VELVET, x, .3 - u * .2, d, .07);
  });
}

// ---- the case of the metronome, hung upside down, with the slot its arm swings in
export function metronome(g, { w, h }) {
  const m = w / 2;
  poly(g, shade(WOOD, -.35), 0, -h, w, -h, w - .5, 0, .5, 0); poly(g, WOOD, 0, -h, w * .55, -h, w * .55, 0, .5, 0); poly(g, shade(WOOD, .25), 0, -h, .14, -h, .62, 0, .5, 0);
  poly(g, '#efe2bd', .55, -h + .35, w - .55, -h + .35, w - .82, -.25, .82, -.25); poly(g, '#d2c193', m + .1, -h + .35, w - .55, -h + .35, w - .82, -.25, m + .1, -.25);
  for (let i = 0; i < 7; i++) { const y = -h + .55 + i * .25; for (const d of [-1, 1]) line(g, '#5a3a20', .04, m + d * .22, y, m + d * (i % 2 ? .4 : .5), y); }
  rect(g, '#2a1a14', m - .13, -h + .35, .26, h - .35); rect(g, GOLD, .45, -.12, w - .9, .12);
  rect(g, shade(WOOD, -.1), -.12, -h, w + .24, .22); rect(g, shade(WOOD, .4), -.12, -h, w + .24, .07);
}

// ---- a box as at the opera, with its curtain
export function operabox(g, { w }) {
  const top = -4.6;
  rect(g, '#2b1622', .1, top, w - .3, -top); 
  for (let i = 0; i < 6; i++) { const x = .1 + i * .13, d = .3 - i * .02; poly(g, shade(VELVET, i % 2 ? -.3 : .05), x, top, x + .32, top, x + d * .5 + .1, -1.7, x * .5 + .02, -1.7); }
  poly(g, shade(VELVET, -.15), .05, -1.7, .5, -1.7, .75, 0, .05, 0); rect(g, GOLD, .05, -1.8, .55, .14);
  for (let i = 0; i < 5; i++) { const x = i * w / 5, d = w / 5; poly(g, shade(VELVET, i % 2 ? -.12 : .12), x, top - .2, x + d, top - .2, x + d, top + .3, x + d / 2, top + .62, x, top + .3); line(g, GOLD, .06, x, top + .3, x + d / 2, top + .62, x + d, top + .3); }
  rect(g, GOLD, -.02, top - .3, w + .04, .16);
  // the front, below what one stands on
  poly(g, '#d9d3c6', 0, 0, w, 0, w - .2, 1.15, 0, 1.15); poly(g, '#b3aa9a', w - .5, 0, w, 0, w - .2, 1.15, w - .5, 1.15);
  for (const x of [.25, 1.15]) { poly(g, VELVET, x, .32, x + .75, .32, x + .7, .92, x + .05, .92); poly(g, GOLD, x + .37, .42, x + .52, .62, x + .37, .82, x + .22, .62); }
  poly(g, '#9d9484', 0, 1.15, w - .2, 1.15, 1.1, 1.75, 0, 2.1); poly(g, '#c4bcac', 0, 1.15, 1.2, 1.15, .6, 1.6, 0, 1.8);
  rect(g, VELVET, -.02, 0, w + .1, .17); rect(g, shade(VELVET, .35), -.02, 0, w + .1, .06);
}

// ---- brass on a shelf: a horn on its side and a trumpet
export function horns(g, { w }) {
  for (const x of [.35, w - .35]) poly(g, shade(WOOD, -.3), x - .08, .1, x + .08, .1, x + .08, .7, x - .08, .5);
  rect(g, shade(WOOD, -.1), 0, 0, w, .2); rect(g, shade(WOOD, .4), -.05, 0, w + .1, .08);
  place(g, .72, -.55, 1, () => { g.lineJoin = 'round'; line(g, shade(GOLD, -.3), .13, ...ring(12, .38), .38, 0); line(g, GOLD, .08, ...ring(12, .38), .38, 0); line(g, GOLD, .07, ...ring(9, .2), .2, 0); poly(g, shade(GOLD, -.25), .15, .25, .75, .02, .8, .55, .2, .42); poly(g, shade(GOLD, .3), .15, .25, .75, .02, .74, .2, .18, .32); });
}

// ---- a harp on the floor
export function harp(g) {
  poly(g, shade(GOLD, -.3), -1.15, 0, .9, 0, .75, -.24, -1, -.24);
  for (let i = 0; i < 9; i++) { const x = -.72 + i * .17; line(g, '#e9e2cf', .025, x, -3.35 + Math.sin(i * .75) * .16 + i * .06, x, -.35 - i * .27); }
  poly(g, shade(WOOD, .1), -.95, -.2, -.6, -.2, 1.05, -3, .85, -3.1); poly(g, shade(WOOD, .35), -.95, -.2, -.82, -.2, .92, -3.08, .85, -3.1);
  poly(g, GOLD, -1, -3.5, -.8, -3.85, -.45, -3.75, -.1, -3.4, .4, -3.2, .95, -3.3, 1.1, -3, .8, -2.9, .2, -2.95, -.3, -3.15, -.6, -3.45, -.8, -3.3);
  rect(g, shade(GOLD, -.15), -.98, -3.5, .2, 3.3); rect(g, shade(GOLD, .35), -.98, -3.5, .07, 3.3); disc(g, shade(GOLD, .2), -.86, -3.66, .24, 8); for (const y of [-.5, -3.2]) rect(g, shade(GOLD, -.35), -1.04, y, .32, .12);
}

// ---- drawers full of sheet music, more than fits
export function cabinet(g, { w, h }) {
  facet(g, shade(WOOD, -.15), 0, -h + .1, w, h - .28); for (const x of [.1, w - .3]) rect(g, shade(WOOD, -.5), x, -.2, .2, .2);
  const n = 5, d = (h - .5) / n;
  for (let i = 0; i < n; i++) {
    const y = -h + .25 + i * d, out = i === 1 || i === 3;
    if (out) for (let k = 0; k < 4; k++) { const x = .3 + k * .42, s = rnd(i * 7 + k); place(g, x, y + .1, 1, () => { poly(g, k % 2 ? '#e6dcc2' : '#fbf5e4', 0, 0, .04, -.2 - s * .1, .5, -.18, .48, 0); for (const q of [.06, .11]) line(g, '#6a5a50', .015, .06, -q, .44, -q); }, (s - .5) * .3); }
    facet(g, shade(WOOD, out ? .18 : .02), .12, y + .04, w - .24, d - .08, .05); rect(g, GOLD, w / 2 - .22, y + d / 2 - .03, .44, .08);
  }
  rect(g, shade(WOOD, -.05), -.08, -h, w + .16, .17); rect(g, shade(WOOD, .4), -.08, -h, w + .16, .06);
}

export function shelf(g, { w }) {
  for (const x of [.4, w - .4]) poly(g, shade(WOOD, -.3), x - .08, .1, x + .08, .1, x + .08, .8, x - .08, .6);
  rect(g, VELVET, .1, .1, w - .2, .22); for (let x = .15; x < w - .3; x += .32) poly(g, shade(VELVET, -.2), x, .32, x + .28, .32, x + .14, .5);
  rect(g, shade(WOOD, .1), -.05, 0, w + .1, .15); rect(g, shade(WOOD, .45), -.05, 0, w + .1, .06);
}

// ---- a tall window onto the night. 0,0 is the middle of its sill
export function pane(g) {
  poly(g, '#d9d3c6', -1.15, 0, -1.15, -4, -.7, -4.7, 0, -5, .7, -4.7, 1.15, -4, 1.15, 0); poly(g, '#24365c', -.95, -.15, -.95, -3.95, -.6, -4.52, 0, -4.78, .6, -4.52, .95, -3.95, .95, -.15);
  poly(g, '#36507e', -.95, -1.8, .95, -3.8, .95, -2.4, -.95, -.6); disc(g, '#f6ecc4', .42, -3.5, .3, 9); for (const [x, y] of [[-.6, -3.8], [-.3, -2.7], [.6, -2.2], [-.7, -1.9], [.1, -4.3]]) rect(g, '#fff', x, y, .05, .05);
  poly(g, '#182338', -.95, -.15, -.95, -1, -.4, -1.5, .1, -.9, .5, -1.2, .95, -.7, .95, -.15);
  rect(g, '#d9d3c6', -.05, -4.8, .1, 4.8); for (const y of [-1.5, -2.9]) rect(g, '#d9d3c6', -.95, y, 1.9, .09); rect(g, '#efe9dc', -1.35, -.1, 2.7, .2);
  for (const d of [-1, 1]) for (let i = 0; i < 3; i++) poly(g, shade(VELVET, i % 2 ? -.3 : i ? -.1 : .08), d * (.62 + i * .24), -5.1, d * (.9 + i * .24), -5.1, d * (1.18 + i * .12), -2, d * (1.05 + i * .24), .55, d * (.95 + i * .2), .55, d * (1.06 + i * .1), -2);
  for (const d of [-1, 1]) poly(g, GOLD, d * .98, -2.08, d * 1.42, -2.12, d * 1.42, -1.94, d * .98, -1.9);
  rect(g, GOLD, -1.6, -5.2, 3.2, .13); for (const d of [-1, 1]) disc(g, GOLD, d * 1.65, -5.13, .15, 8);
}
