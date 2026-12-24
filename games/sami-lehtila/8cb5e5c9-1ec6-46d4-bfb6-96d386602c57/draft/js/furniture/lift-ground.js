// lift-ground: the furniture drawn for it
import { line, place, poly, rect, rnd, shade } from '../props.js';
import { BRASS, TAU, disc, facet } from '../rooms/lift-ground-plan.js';

const WOOD = '#8a3f2c', TEAK = '#b0713a', RED = '#b5303c', LEAF = '#3f9a45';
const rod = (g, x, y, w, h) => { rect(g, shade(BRASS, -.25), x, y, w, h); if (w > h) rect(g, shade(BRASS, .4), x, y, w, h * .35); else rect(g, shade(BRASS, .4), x, y, w * .35, h); };

// ---- a stepped brass-edged pillar on either side of the lift
export function pillar(g, { w, h, button }, t, done) {
  facet(g, '#2f5f66', 0, -h, w, h, .05); for (const x of [.12, .25]) rect(g, BRASS, x, -h + 1, .04, h - 1.9);
  for (const [y, k] of [[-.55, .1], [-h + .3, .1], [-h + .75, .04]]) facet(g, BRASS, -k, y, w + k * 2, y === -.55 ? .55 : .4, .05);
  if (!button) return;
  facet(g, BRASS, .02, -1.95, w - .04, .72, .04); const lit = done?.has('power') && Math.sin(t * 2.4) > .3;
  poly(g, lit ? '#ffe9a8' : '#5a3a20', w / 2 - .1, -1.65, w / 2 + .1, -1.65, w / 2, -1.83); poly(g, '#5a3a20', w / 2 - .1, -1.52, w / 2 + .1, -1.52, w / 2, -1.34);
}

// ---- the sideboard: holiday things have been stuffed in its drawers, and on it
// stand a lamp and the picture of the two of them on the beach
export function sideboard(g, { w, h }) {
  for (const x of [.16, w - .4]) poly(g, shade(WOOD, -.35), x, -.4, x + .24, -.4, x + .19, 0, x + .05, 0);
  facet(g, WOOD, .06, -h + .14, w - .12, h - .5, .06);
  const cw = (w - .3) / 3;
  for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) {
    const x = .13 + i * (cw + .02), y = -h + .26 + r * .78, open = (r === 0 && i === 1) || (r === 1 && i === 2);
    if (open) { // pulled out: a towel, a flipper
      rect(g, '#2e1a1e', x, y, cw, .7);
      if (r) { poly(g, '#3f8aa0', x + .2, y + .3, x + .1, y - .12, x + .5, y - .2, x + .6, y + .3); line(g, '#27606f', .035, x + .3, y + .25, x + .24, y - .1); line(g, '#27606f', .035, x + .43, y + .25, x + .4, y - .12); }
      else { poly(g, '#e8d9b8', x + .15, y + .2, x + .2, y + .05, x + .85, y + .02, x + .9, y + .55, x + .5, y + .5, x + .45, y + .3); for (const k of [.3, .55, .75]) rect(g, RED, x + k, y + .06, .07, .3); }
      facet(g, shade(WOOD, .2), x - .04, y + .24, cw + .08, .5, .05); if (!r) poly(g, '#d9c69c', x + .5, y + .22, x + .9, y + .22, x + .93, y + .72, x + .72, y + .84, x + .52, y + .7);
      disc(g, BRASS, x + (r ? cw / 2 : .24), y + .48, .07, 8);
    } else { facet(g, shade(WOOD, .12), x, y, cw, .7, .05); for (const d of [-.2, .2]) disc(g, BRASS, x + cw / 2 + d, y + .34, .06, 8); }
  }
  place(g, .5, -h, 1, () => { poly(g, '#3f7f92', -.16, 0, -.2, -.2, -.05, -.36, .05, -.36, .2, -.2, .16, 0); poly(g, '#7fb4c2', -.16, 0, -.2, -.2, -.05, -.36, -.02, 0); poly(g, '#d9b98a', -.36, -.36, -.22, -.72, .22, -.72, .36, -.36); poly(g, '#f3dfb8', -.36, -.36, -.22, -.72, 0, -.72, -.08, -.36); });
  place(g, 1.45, -h, 1, () => { // the two of them, in their shades
    poly(g, shade(BRASS, -.3), .1, 0, .42, 0, .1, -.4); facet(g, BRASS, -.42, -.66, .84, .66, .05); rect(g, '#8fc4d8', -.35, -.59, .7, .36); rect(g, '#e8cf96', -.35, -.25, .7, .18);
    for (const [x, c, hair] of [[-.15, '#2f6f72', '#c9682c'], [.15, '#a8508a', '#d8a8c0']]) { poly(g, c, x - .13, -.07, x - .1, -.24, x + .1, -.24, x + .13, -.07); disc(g, '#ffcda6', x, -.34, .1, 8); poly(g, hair, x - .12, -.36, x - .12, -.48, x, -.54, x + .12, -.48, x + .12, -.36, x, -.44); rect(g, '#23253a', x - .09, -.38, .18, .05); }
  });
  rect(g, shade(WOOD, -.4), -.02, -h + .12, w + .04, .07); rect(g, shade(WOOD, .22), -.08, -h, w + .16, .13); rect(g, shade(WOOD, .65), -.08, -h, w + .16, .04);
}

// ---- souvenirs behind glass, one from every trip
const KEEPSAKES = [
  (g) => { poly(g, '#59636e', -.2, 0, -.07, -.3, -.03, -.62, .03, -.62, .07, -.3, .2, 0, .1, 0, 0, -.16, -.1, 0); for (const y of [-.2, -.34]) rect(g, '#8a96a2', -.12 - y * .1 - .06, y, .24 + y * .2, .04); },
  (g) => { rect(g, '#4a3226', -.17, -.12, .34, .12); disc(g, '#a9cfdc', 0, -.29, .21, 10); poly(g, '#fff', -.17, -.19, 0, -.24, .17, -.19, .1, -.12, -.1, -.12); poly(g, LEAF, -.08, -.2, 0, -.42, .08, -.2); disc(g, '#e6f4f8', -.08, -.37, .04, 6); },
  (g) => { for (const [x, k] of [[-.13, 1], [.15, .68]]) place(g, x, 0, k, () => { poly(g, RED, -.17, 0, -.2, -.22, -.1, -.34, -.14, -.46, 0, -.6, .14, -.46, .1, -.34, .2, -.22, .17, 0); disc(g, '#ffd9b8', 0, -.43, .09, 8); disc(g, BRASS, 0, -.18, .09, 6); }); },
  (g) => { for (const d of [-1, 1]) place(g, d * .08, -.04, 1, () => { rect(g, TEAK, -.025, -.26, .05, .28); disc(g, d < 0 ? '#e0a02c' : '#3f8a6a', 0, -.38, .15, 8); rect(g, RED, -.14, -.41, .28, .05); }, d * .35); },
  (g) => { poly(g, '#b8885a', -.22, 0, -.22, -.12, -.3, -.3, -.2, -.3, -.12, -.2, .1, -.22, .14, -.5, .24, -.6, .36, -.48, .24, -.42, .22, 0, .14, 0, .12, -.1, -.12, -.1, -.14, 0); disc(g, '#b8885a', -.04, -.24, .1, 7); },
];
export function keepsakes(g, { w, h }) {
  facet(g, WOOD, 0, -h, w, h, .06); rect(g, '#33262e', .12, -h + .24, w - .24, h - .34); poly(g, '#4a3a42', .12, -h + .24, w - .12, -h + .24, .12, -.12);
  for (let r = 0; r < 2; r++) { const y = -.1 - (1 - r) * .74; [0, 1, 2, 3].forEach((i) => place(g, .46 + i * (w - .9) / 3, y, i % 2 ? .95 : 1, () => KEEPSAKES[(i + r * 3 + (r && i === 3 ? 2 : 0)) % 5](g), 0, r ? -1 : 1)); rect(g, shade(WOOD, .2), .1, y, w - .2, .06); }
  poly(g, '#e6f2f530', .5, -h + .24, .95, -h + .24, .5, -.1, .14, -.1, .14, -.5); poly(g, '#e6f2f530', 1.75, -h + .24, 1.95, -h + .24, 1.4, -.1, 1.2, -.1); rect(g, WOOD, w / 2 - .04, -h + .2, .08, h - .25); for (const d of [-1, 1]) disc(g, BRASS, w / 2 + d * .1, -.85, .045, 6);
  facet(g, shade(WOOD, .12), -.1, -h, w + .2, .2, .04); rect(g, shade(WOOD, .6), -.1, -h, w + .2, .05);
}

// ---- the carved pole they would not leave behind: a glum face on a merry one, and
// a pair of wings to stand on
export function pole(g, { w, h }) {
  const m = w / 2, A = TEAK, B = shade(TEAK, -.3), C = shade(TEAK, .3), D = shade(TEAK, -.6);
  facet(g, shade(WOOD, -.25), m - .72, -.24, 1.44, .24, .05);
  const block = (y, k, r) => { poly(g, B, m - r, y, m - r - .06, y - k * .5, m - r, y - k, m + r, y - k, m + r + .06, y - k * .5, m + r, y); poly(g, A, m - r, y, m - r - .06, y - k * .5, m - r, y - k, m + r * .35, y - k, m + r * .35, y); poly(g, C, m - r, y, m - r - .06, y - k * .5, m - r, y - k, m - r + .13, y - k, m - r + .1, y); };
  const face = (y, glum, c) => {
    for (const d of [-1, 1]) { poly(g, D, m + d * .08, y - .95, m + d * .5, y - (glum ? .82 : 1.02), m + d * .46, y - .68, m + d * .12, y - .68); poly(g, '#f0e2c0', m + d * .15, y - .87, m + d * .42, y - .85, m + d * .38, y - .73, m + d * .17, y - .73); disc(g, '#2a1a14', m + d * .27, y - .79, .055, 6); poly(g, c, m + d * .06, y - 1.02, m + d * .54, y - (glum ? .9 : 1.12), m + d * .54, y - (glum ? .98 : 1.2), m + d * .06, y - 1.13); }
    poly(g, C, m - .08, y - .95, m + .04, y - .95, m + .17, y - .5, m - .17, y - .5); poly(g, B, m + .02, y - .95, m + .08, y - .95, m + .17, y - .5, m + .04, y - .5);
    const s = glum ? -.1 : .1; poly(g, D, m - .42, y - .36 - s, m, y - .4 + s * .3, m + .42, y - .36 - s, m + .36, y - .14, m - .36, y - .14); for (let i = -2; i <= 2; i++) rect(g, '#f0e2c0', m + i * .14 - .055, y - .33 + (glum ? .02 : 0), .11, .11);
  };
  block(-.24, 1.45, .6); face(-.34, false, '#3f8a7a'); rect(g, RED, m - .62, -1.76, 1.24, .12);
  block(-1.76, 1.4, .55); face(-1.82, true, RED); rect(g, '#3f8a7a', m - .57, -3.24, 1.14, .1);
  block(-3.24, 1.2, .5);
  for (let i = 0; i < 3; i++) poly(g, [BRASS, RED, '#3f8a7a'][i], m - .4, -3.4 - i * .3, m, -3.56 - i * .3, m + .4, -3.4 - i * .3, m + .4, -3.52 - i * .3, m, -3.68 - i * .3, m - .4, -3.52 - i * .3);
  for (const d of [-1, 1]) for (let i = 0; i < 4; i++) poly(g, [A, RED, C, '#3f8a7a'][i], m + d * .2, -h + .1, m + d * (.36 + i * .17), -h + .1, m + d * (.4 + i * .15), -h + .95 - i * .17, m + d * .26, -h + .7);
  facet(g, A, -.04, -h, w + .08, .26, .05); rect(g, shade(A, .55), -.04, -h, w + .08, .055);
}

// ---- the lock at either end of the key's way. 0,0 is its keyhole
export function lock(g, { way }) {
  g.scale(way, 1);
  poly(g, shade(BRASS, -.4), -.3, -.62, 0, -.8, .3, -.62, .3, .58, 0, .78, -.3, .58); poly(g, BRASS, -.25, -.58, 0, -.74, .25, -.58, .25, .54, 0, .72, -.25, .54); poly(g, shade(BRASS, .35), -.25, -.58, 0, -.74, 0, .72, -.25, .54);
  disc(g, '#2a1a14', 0, -.03, .14, 8); poly(g, '#2a1a14', -.06, 0, .06, 0, .11, .3, -.11, .3); for (const y of [-.52, .5]) disc(g, shade(BRASS, -.45), 0, y, .05, 6);
}

// ---- a shelf of presents that were never given
export function presents(g, { w }) {
  const parcel = (x, pw, ph, c, y = 0) => { facet(g, c, x, y - ph, pw, ph, .04); rect(g, '#e9dcc0', x + pw / 2 - .03, y - ph, .06, ph); rect(g, '#e9dcc0', x, y - ph * .55, pw, .05); };
  parcel(1.35, .95, .55, '#a97a48'); parcel(1.5, .6, .38, '#7f98a8', -.55);
  for (const x of [.3, w - .45]) { poly(g, shade(BRASS, -.35), x, .16, x + .15, .16, x + .15, .62, x + .05, .7); rect(g, BRASS, x, .16, .06, .4); }
  rect(g, shade(WOOD, -.25), 0, .06, w, .16); rect(g, shade(WOOD, .2), -.05, 0, w + .1, .1); rect(g, shade(WOOD, .65), -.05, 0, w + .1, .04);
}

// ---- a surfboard on two ropes, never ridden
export function surfboard(g, { w }) {
  for (const x of [.55, w - .6]) { line(g, '#c9b48a', .06, x, -2.1, x, .3); disc(g, '#a88f60', x, .02, .08, 6); }
  poly(g, '#2f8a96', -.12, .02, .1, 0, w - .5, 0, w + .12, -.12, w + .05, .1, w - .5, .3, .6, .34, .08, .2); poly(g, '#7fd0d0', -.12, .02, .1, 0, w - .5, 0, w + .12, -.12, w - .4, .1, .1, .12);
  poly(g, '#f3e2b8', .95, .01, 1.25, .01, 1.15, .33, .85, .335); poly(g, RED, 1.35, .01, 1.5, .01, 1.4, .325, 1.25, .328); poly(g, '#1f5f6a', .35, .27, .75, .33, .3, .72, .2, .7);
  rect(g, '#dff6f2', 0, 0, w, .05); for (const x of [.55, w - .6]) rect(g, '#c9b48a', x - .04, -.02, .08, .37);
}
/** Three plates from three harbours, painted by hand and not very well. */
export function plates(g) {
  const PICTURE = [
    (g) => { rect(g, '#3f7f92', -.3, .06, .6, .1); poly(g, '#f3ede0', -.09, .1, -.05, -.2, .05, -.2, .09, .1); rect(g, RED, -.075, -.08, .15, .08); poly(g, RED, -.08, -.2, 0, -.29, .08, -.2); },
    (g) => { poly(g, '#d9823a', -.22, 0, -.06, -.13, .12, -.08, .26, -.16, .22, 0, .26, .16, .12, .08, -.06, .13); disc(g, '#2a1a14', -.1, -.03, .025, 5); line(g, '#a85a20', .025, 0, -.1, .03, 0, 0, .1); },
    (g) => { disc(g, '#e6a83a', 0, 0, .13, 8); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; poly(g, '#e6a83a', Math.cos(a - .18) * .17, Math.sin(a - .18) * .17, Math.cos(a) * .28, Math.sin(a) * .28, Math.cos(a + .18) * .17, Math.sin(a + .18) * .17); } },
  ];
  PICTURE.forEach((draw, i) => place(g, i * 1.05, i % 2 ? .06 : 0, 1, () => { disc(g, '#8f8578', .03, .04, .46, 12); disc(g, ['#3f6fa0', '#3f8a7a', '#a8503c'][i], 0, 0, .45, 12); disc(g, '#f3ede0', 0, 0, .35, 12); draw(g); }, (i - 1) * .06));
}

// ---- the palm they brought home, in a pot. Its two flat fronds carry him. 0,0 is on the floor
function frond(g, long, rise, droop, c) {
  // from the root out to the right: a spine and leaflets hanging from it
  const at = (f) => [f * long, -Math.sin(f * Math.PI * .8) * rise + f * f * droop], n = 9;
  for (let i = 1; i <= n; i++) { const [x, y] = at(i / n), [px, py] = at((i - 1) / n), l = .75 * Math.sin((.25 + .7 * i / n) * Math.PI) + .18; poly(g, i % 2 ? c : shade(c, -.2), px, py, x, y, x + .12, y + l, px + (x - px) * .3, py + l * .5); }
  const p = []; for (let i = 0; i <= n; i++) p.push(...at(i / n)); g.lineJoin = 'round'; line(g, shade(c, .35), .07, ...p);
}
export function palm(g, { w, h }, t) {
  const m = w / 2 - .1, sway = Math.sin(t * .9) * .03, top = -h + .25;
  // trunk, in rings that lean a little
  const n = 13; for (let i = 0; i < n; i++) { const f = i / n, y = -1 + (top + 1) * f, e = -1 + (top + 1) * (i + 1) / n, x = m - Math.sin(f * Math.PI) * .22, r = .27 - f * .09; poly(g, i % 2 ? '#7a5636' : '#8a6440', x - r, y, x - r - .05, e, x + r + .05, e, x + r, y); poly(g, '#b08a5a', x - r, y, x - r - .05, e, x - .06, e, x - .04, y); }
  // brass pot on feet
  poly(g, shade(BRASS, -.3), m - .72, -1.05, m + .72, -1.05, m + .5, -.1, m - .5, -.1); poly(g, BRASS, m - .72, -1.05, m + .1, -1.05, m + .02, -.1, m - .5, -.1); poly(g, shade(BRASS, .4), m - .72, -1.05, m - .42, -1.05, m - .32, -.1, m - .5, -.1); rod(g, m - .8, -1.12, 1.6, .16); rect(g, '#4a3222', m - .55, -.1, 1.1, .1);
  // the hanging fronds behind, then the two that carry
  for (const [d, long, rise, droop, c] of [[1, 1.75, .1, 1.9, -.35], [-1, 1.35, .1, 2.1, -.35], [1, 1.3, .5, 2.3, -.15], [-1, 1.1, .5, 2.4, -.15]]) place(g, m, top, 1, () => frond(g, long, rise, droop + sway * 3, shade(LEAF, c)), d * sway, d);
  for (const [x, y] of [[-.24, .3], [.26, .34]]) { disc(g, '#5a3a22', m + x, top + y, .22, 8); disc(g, '#8a6040', m + x - .05, top + y - .05, .13, 7); }
  for (const d of [-1, 1]) place(g, m, 0, 1, () => { const e = d > 0 ? w - m : m, k = 8; for (let i = 0; i < k; i++) { const a = i * e / k, b = (i + 1) * e / k, l = .5 - .25 * i / k; poly(g, i % 2 ? LEAF : shade(LEAF, -.18), a, -h, b, -h, b + .1, -h + l, a + .06, -h + l * .6); } }, 0, d);
  rect(g, shade(LEAF, .45), 0, -h, w, .09); rect(g, shade(LEAF, .1), 0, -h + .09, w, .05);
}

// ---- the wardrobe trunk, stood on its end and opened like a book: clothes on one
// side, drawers on the other, half of it still to be unpacked
export function wardrobe(g, { w, h }) {
  const m = w / 2, C = '#2f6470';
  for (const [x, d] of [[0, 1], [m, -1]]) {
    facet(g, C, x, -h, m, h, .08); rect(g, '#4a2c34', x + .14, -h + .22, m - .28, h - .4); poly(g, '#5f3a42', x + .14, -h + .22, x + m - .14, -h + .22, x + .14, -h * .4);
    for (const a of [x, x + m - .2]) for (const b of [-h, -.2]) facet(g, BRASS, a, b, .2, .2, .03);
    for (const y of [-h * .68, -h * .34]) rect(g, shade(BRASS, -.15), d > 0 ? 0 : w - .1, y, .1, .3);
  }
  rod(g, .14, -h + .42, m - .28, .06);
  // a flowered shirt, a dress and a robe on their hangers
  const hung = (x, long, c, spots) => { line(g, '#4a4038', .03, x, -h + .45, x, -h + .62); poly(g, shade(c, -.2), x, -h + .58, x - .26, -h + .76, x - .24, -h + long, x + .26, -h + long, x + .27, -h + .76); poly(g, c, x, -h + .58, x - .26, -h + .76, x - .24, -h + long, x + .06, -h + long); for (let i = 0; i < spots; i++) disc(g, '#f3e2b8', x - .14 + (i % 2) * .25, -h + .95 + i * .22, .06, 5); };
  hung(1.12, 2.15, '#6a5a9a', 0); hung(.42, 1.75, '#d9703c', 4); hung(.78, 2.3, '#3f9a8a', 6);
  for (let i = 0; i < 3; i++) { const y = -h + .28 + i * .68; facet(g, shade(C, .25), m + .18, y, m - .36, .6, .05); disc(g, BRASS, m + m / 2, y + .3, .07, 8); }
  poly(g, '#e8d9b8', m + .75, -h + .3, m + 1.1, -h + .3, m + 1.14, -h + .8, m + .95, -h + .9, m + .76, -h + .76);
  for (const [x, y, c] of [[.24, -h + 2.6, RED], [w - .42, -h + 2.55, '#e6a83a']]) disc(g, c, x, y, .1, 8);
  rect(g, shade(C, .55), 0, -h, w, .06);
}
export function pile(g, { w, h }) {
  const trunk = (x, y, tw, th, c) => { facet(g, c, x, y - th, tw, th, .05); for (const q of [.2, .72]) { rect(g, '#5a3a26', x + tw * q, y - th, .12, th); rect(g, '#8a6040', x + tw * q, y - th, .04, th); } rect(g, shade(c, -.45), x, y - th * .6, tw, .04); rect(g, BRASS, x + tw / 2 - .08, y - th * .6 - .06, .16, .16); for (const a of [x, x + tw - .13]) for (const b of [y - th, y - .13]) rect(g, shade(BRASS, -.1), a, b, .13, .13); };
  trunk(-.05, 0, 1.45, 1.25, '#4f7a86'); trunk(1.42, 0, 1.4, 1.1, '#7a5a86'); trunk(1.4, -1.1, 1.38, h - 1.1, '#a8743c'); trunk(0, -1.25, 1.36, h - 1.25, '#8f4a3c');
  // stickers from everywhere
  disc(g, '#f3e6c4', .72, -.32, .15, 8); disc(g, RED, .72, -.32, .08, 6); poly(g, '#f3e6c4', .5, -1.85, .85, -1.93, .9, -1.66, .55, -1.6); poly(g, '#3f8a7a', .56, -1.68, .68, -1.84, .82, -1.7);
  rect(g, shade('#a8743c', .55), 0, -h, w, .06);
}

// ---- a pair of skis on ropes makes a shelf, with a straw hat hanging from it
export function skis(g, { w }) {
  for (const x of [.4, w - .45]) line(g, '#c9b48a', .06, x, -2.45, x, .3);
  for (const [y, c] of [[.15, '#a8503c'], [0, '#d98a3c']]) { poly(g, shade(c, -.25), -.05, y + .13, -.05, y, w - .15, y, w + .12, y - .22, w + .2, y - .2, w + .02, y + .13); rect(g, shade(c, .35), -.05, y, w - .1, .05); }
  for (const x of [.4, w - .45]) rect(g, '#c9b48a', x - .05, -.02, .1, .33);
  place(g, w - .95, .3, 1, () => { poly(g, shade('#e6c878', -.25), -.5, .5, -.2, .3, .2, .3, .5, .5, .2, .58, -.2, .58); poly(g, '#e6c878', -.24, .4, -.17, .06, .17, .06, .24, .4); poly(g, '#f6e2a4', -.24, .4, -.17, .06, -.02, .06, -.04, .4); rect(g, RED, -.24, .3, .48, .1); });
}
export const WALL = {
  paper: ['#b9584e', '#c46459', '#e09a7a'], panel: ['#e2bd72', '#24505a', '#1d434d', '#356a74', '#152f38'],
  // a fan of the twenties
  motif: (g, c) => { for (let i = 0; i < 5; i++) { const a = Math.PI + (i + .08) * Math.PI / 5, b = Math.PI + (i + .82) * Math.PI / 5; poly(g, c, Math.cos(a) * .09, Math.sin(a) * .09, Math.cos(a) * .32, Math.sin(a) * .32, Math.cos((a + b) / 2) * .36, Math.sin((a + b) / 2) * .36, Math.cos(b) * .32, Math.sin(b) * .32, Math.cos(b) * .09, Math.sin(b) * .09); } poly(g, c, -.1, .05, .1, .05, 0, .2); },
};
