// juice cellar: the furniture drawn for it
import { greyed, line, place, poly, rect, ring, rnd, shade } from '../props.js';
import { COPPER, CREAM, IRON, JUICES, OAK, SHELF, STEEL, blob, kick, roll, spin } from '../rooms/juice-cellar-plan.js';

const FRUITS = ['#d8323f', '#ff8a1f', '#8fbf3a', '#ffc928', '#7a3fa8'];
const DARK = '#4a2c16';

// ---- the wall: limewash gone violet with juice, three niches full of bottles, tiled foot
export function wall(g, w, h) {
  rect(g, '#6d5276', 0, -h, w, h);
  for (let i = 0; i < 34; i++) { const x = rnd(i * 3.1) * w, y = 2.2 + rnd(i * 5.7) * (h - 3), a = .5 + rnd(i) * 1.1; poly(g, shade('#6d5276', (rnd(i + 40) - .5) * .16), x - a, -y, x - a * .4, -y - .5, x + a * .7, -y - .4, x + a, -y + .1, x + a * .2, -y + .4); }
  // bricks where the plaster has fallen
  for (const [x0, y0, rows, n] of [[8.1, 4.1, 4, 3], [18.3, 9.3, 4, 2], [.2, 8.3, 3, 2]]) for (let r = 0; r < rows; r++) for (let i = 0; i < n + (r % 2 ? 0 : 1); i++) { const c = shade('#a85f58', (rnd(r * 7 + i + x0) - .5) * .25), x = x0 + i * .7 + (r % 2) * .35; if (x + .64 < w) { rect(g, c, x, -y0 - r * .34, .64, .28); rect(g, shade(c, .2), x, -y0 - r * .34, .64, .05); } }
  for (const [m, y] of [[2.6, 6.2], [12.4, 5.9], [16.6, 8.8]]) niche(g, m, y, m);
  // stains that ran down the wall
  for (const [x, y, l, c] of [[4.9, 7.6, 2.3, '#a82f5a'], [9.7, 10.6, 1.8, '#8f3fa4'], [14, 10.2, 1.4, '#b8502a'], [18.6, 6.6, 2.4, '#a82f5a']]) { blob(g, `${c}90`, x, -y, .5, 9); for (const [d, k] of [[-.28, .6], [-.02, 1], [.24, .75]]) poly(g, `${c}90`, x + d - .08, -y, x + d + .08, -y, x + d + .05, -y + l * k, x + d, -y + l * k + .12, x + d - .05, -y + l * k); }
  // glazed tiles along the foot
  rect(g, '#3a2b44', 0, -1.7, w, 1.7);
  for (let r = 0; r < 2; r++) for (let i = 0; i < w / .8; i++) { const c = shade((i + r) % 4 ? '#8fb0a4' : '#c9606a', (rnd(i * 3 + r) - .5) * .18), x = i * .8, y = -.8 - r * .8; rect(g, c, x + .03, y + .03, .74, .74); poly(g, shade(c, .22), x + .03, y + .03, x + .5, y + .03, x + .03, y + .5); }
  rect(g, '#4b3853', 0, -1.86, w, .18); rect(g, '#a78bb0', 0, -1.86, w, .06);
  // the beam under the ceiling
  rect(g, '#6e4a2e', 0, -h, w, .42); rect(g, '#93683f', 0, -h + .34, w, .08); for (let x = .8; x < w; x += 3.05) { rect(g, '#5a3a22', x, -h, .5, .62); rect(g, '#93683f', x, -h, .12, .62); }
}
const niche = (g, m, y, seed) => {
  const r = 1.25, arc = (d) => [0, 1, 2, 3, 4, 5, 6].flatMap((i) => [m - Math.cos(i / 6 * Math.PI) * (r + d), -y - 1.1 - Math.sin(i / 6 * Math.PI) * (r + d) * .8]);
  poly(g, '#a78bb0', m - r - .22, -y + .16, ...arc(.22), m + r + .22, -y + .16); poly(g, '#2e2038', m - r, -y, ...arc(0), m + r, -y);
  for (const [v, n] of [[0, 4], [.62, 4], [1.24, 3]]) for (let i = 0; i < n; i++) { const x = m + (i - (n - 1) / 2) * .58, c = JUICES[Math.floor(rnd(seed + v * 9 + i) * 7)]; blob(g, shade(c, -.55), x, -y - .3 - v, .26, 8); blob(g, shade(c, -.25), x - .03, -y - .33 - v, .17, 8); blob(g, '#c99a5a', x, -y - .3 - v, .08, 6); }
};

// ---- casks. The round end faces the room, 0,0 its middle
const head = (g, r, seed, turn = 0) => {
  blob(g, DARK, 0, .05, r, 16, 0); blob(g, IRON, 0, 0, r, 16, 0); poly(g, shade(IRON, .35), ...ring(16, r, 0).slice(16), ...ring(16, r - .1, 0).slice(16).reduce((a, v, i, l) => (i % 2 ? a : [l[i], l[i + 1], ...a]), []));
  blob(g, shade(OAK, -.35), 0, 0, r - .13, 16, 0);
  g.save(); g.rotate(turn); g.beginPath(); const p = ring(16, r - .22, 0); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.clip();
  for (let x = -r, i = 0; x < r; x += .34, i++) { const c = shade(OAK, (rnd(seed + i * 7) - .45) * .24); rect(g, c, x, -r, .32, r * 2); rect(g, shade(c, .22), x, -r, .05, r * 2); }
  rect(g, shade(OAK, -.4), -r, r * .3, r * 2, .3); rect(g, shade(OAK, -.05), -r, r * .3, r * 2, .08); g.restore();
};
const grapes = (g, c, s = 1) => { for (const [x, y] of [[-.24, -.12], [0, -.16], [.24, -.12], [-.13, .08], [.12, .08], [0, .28]]) { blob(g, shade(c, -.3), x * s, y * s + .02, .15 * s, 7); blob(g, c, x * s - .02, y * s - .02, .11 * s, 7); } poly(g, '#5c8a3a', 0, -.26 * s, .3 * s, -.46 * s, .06 * s, -.42 * s); };
/** The big oak cask on its trestle, with a tap and a glass under it. */
export function cask(g, { w, h }) {
  const m = w / 2, r = h / 2 - .1;
  for (const d of [-1, 1]) { poly(g, DARK, m + d * .35, 0, m + d * 1.4, 0, m + d * 1.4, -.8, m + d * 1.15, -.62); poly(g, '#7d5529', m + d * .5, 0, m + d * 1.32, 0, m + d * 1.32, -.66); }
  place(g, m, -h / 2 - .04, 1, () => { head(g, r, 3); place(g, 0, -.42, 1.35, () => grapes(g, '#8a4fc0')); });
  // tap and tumbler
  rect(g, COPPER, m - .09, -1.0, .18, .32); rect(g, shade(COPPER, -.3), m - .22, -1.06, .44, .12); rect(g, shade(COPPER, .2), m - .04, -1.26, .08, .22); blob(g, shade(COPPER, .1), m, -1.28, .1, 7);
  poly(g, '#cfe6ee90', m - .18, 0, m - .22, -.42, m + .22, -.42, m + .18, 0); poly(g, '#a83a6a', m - .16, -.03, m - .19, -.28, m + .19, -.28, m + .16, -.03);
  // the plank on top makes it a step
  rect(g, DARK, .1, -h, w - .2, .2); rect(g, '#d9a35e', 0, -h, w, .1);
}
/** The cask that rocks in a cradle on springs; mind.hit is his last landing on it. */
export function rocker(g, { w, h }, t, done, mind) {
  const m = w / 2, a = roll(t, mind), s = mind ? t - mind.hit.at : 9, dip = s < .5 ? Math.sin(s * 14) * .16 * Math.exp(-s * 5) : 0, r = h / 2 - .12;
  // the cradle: a curved rail between two horns, on coils
  for (const x of [.42, w - .42]) { const z = [0, 1, 2, 3, 4, 5].flatMap((i) => [x + (i % 2 ? .16 : -.16), -.06 - i * (.09 - dip * .12)]); line(g, IRON, .1, ...z); line(g, STEEL, .05, ...z); }
  rect(g, DARK, 0, -.1, w, .1);
  g.translate(0, dip);
  poly(g, shade('#b5443c', -.35), -.12, -1.25, .12, -1.3, .42, -.75, m, -.42, w - .42, -.75, w - .12, -1.3, w + .12, -1.25, w - .1, -.45, w - .5, -.3, .5, -.3, .1, -.45); poly(g, '#c9564a', -.12, -1.25, .0, -1.28, .3, -.68, m, -.34, m, -.3, .5, -.3, .1, -.45);
  place(g, m + Math.sin(a) * .1, -h / 2 - .06, 1, () => { head(g, r, 11, a); g.rotate(a); place(g, 0, -.3, 1.15, () => { blob(g, '#c65400', 0, 0, .34, 9); blob(g, '#ff8a1f', -.03, -.03, .28, 9); poly(g, '#5c8a3a', .02, -.3, .3, -.5, .2, -.28); }); });
  // a padded saddle on top: it stays level while the cask rolls under it
  poly(g, '#7a2430', .12, -h + .24, .2, -h + .02, w - .2, -h + .02, w - .12, -h + .24); poly(g, '#d8505a', .1, -h + .12, .22, -h, w - .22, -h, w - .1, -h + .12); for (let x = .5; x < w - .3; x += .5) blob(g, '#ffd98a', x, -h + .14, .05, 6);
  // juice sloshing out of the seams at either end of the roll
  if (Math.abs(a) > .24) for (let i = 0; i < 3; i++) { const f = (t * 1.6 + i / 3) % 1; blob(g, '#ff9a3a', m + Math.sign(a) * (r + .02 + f * .15), -h / 2 + f * .8, .07 * (1 - f * .5), 6); }
}
/** Two kegs hung in a rack on the wall; one stands on its top board. */
export function kegs(g, { w }) {
  for (const x of [.12, w - .28]) { rect(g, DARK, x, 0, .16, 1.75); rect(g, '#93683f', x, 0, .06, 1.75); }
  for (const [x, s] of [[.93, 5], [2.07, 8]]) place(g, x, .98, 1, () => { head(g, .56, s); rect(g, COPPER, -.05, .18, .1, .2); blob(g, FRUITS[s % 5], 0, -.14, .15, 7); });
  rect(g, DARK, .05, 1.5, w - .1, .2); rect(g, '#93683f', .05, 1.5, w - .1, .07);
  rect(g, DARK, 0, 0, w, .24); rect(g, '#d9a35e', -.05, 0, w + .1, .1);
  // a funnel and a strainer left on it
  place(g, w - .55, 0, 1, () => { poly(g, shade(COPPER, -.25), -.38, -.62, .38, -.62, .08, -.2, .05, 0, -.05, 0, -.08, -.2); poly(g, COPPER, -.38, -.62, .05, -.62, 0, 0, -.05, 0, -.08, -.2); rect(g, shade(COPPER, .3), -.4, -.68, .8, .08); });
}
/** Wicker demijohns hanging under a plank on ropes. */
export function demijohns(g, { w }) {
  for (const x of [.25, w - .25]) { line(g, '#8f7440', .09, x, 0, x, -3.1); line(g, '#d8bd7c', .035, x - .02, 0, x - .02, -3.1); }
  [.62, 1.75, 2.75].forEach((x, i) => { const c = ['#a83a5a', '#d08a2a', '#6a4a9a'][i]; line(g, '#8f7440', .06, x, .1, x, .4); place(g, x, .4, .92, () => {
    rect(g, '#8a9a94', -.1, -.05, .2, .3); poly(g, shade(c, -.35), -.1, .2, .1, .2, .42, .5, .44, .8, -.44, .8, -.42, .5); poly(g, c, -.1, .2, .02, .2, .05, .8, -.44, .8, -.42, .5); poly(g, '#ffffff50', -.3, .48, -.12, .28, -.08, .34, -.24, .6);
    poly(g, '#7a5a2a', -.47, .72, .47, .72, .4, 1.15, .25, 1.24, -.25, 1.24, -.4, 1.15); for (let k = 0; k < 6; k++) for (let v = 0; v < 3; v++) if ((k + v) % 2) rect(g, '#c79a55', -.4 + k * .135, .75 + v * .15, .12, .12);
  }); });
  rect(g, DARK, 0, 0, w, .22); rect(g, '#d9a35e', -.05, 0, w + .1, .1);
}
const apple = (g, x, y, r, c) => { blob(g, shade(c, -.28), x, y, r, 8); blob(g, c, x - r * .14, y - r * .14, r * .78, 8); poly(g, shade(c, .45), x - r * .5, y - r * .2, x - r * .2, y - r * .6, x - r * .05, y - r * .4); line(g, DARK, .035, x, y - r * .8, x + .04, y - r * 1.25); };
export function apples(g, { w, h }) {
  rect(g, DARK, .04, -h + .1, w - .08, h - .1);
  for (let i = 0; i < 7; i++) apple(g, .26 + i * (w - .52) / 6, -h + .42 + (i % 2) * .08, .22, i % 3 === 1 ? '#a8c040' : '#d8404a');
  for (let i = 0; i < 2; i++) { const y = -h + .66 + i * .43; rect(g, '#93683f', 0, y, w, .38); rect(g, '#c09250', 0, y, w, .07); }
  for (const x of [0, w - .2]) { rect(g, '#7d5529', x, -h, .2, h); rect(g, '#b98a4a', x, -h, .07, h); }
  rect(g, DARK, -.02, -h, w + .04, .16); rect(g, '#d9a35e', -.05, -h, w + .1, .09); apple(g, w + .3, -.17, .19, '#d8404a');
}
export function bottleShelf(g, { w }) {
  for (const x of [.5, w / 2, w - .5]) { poly(g, IRON, x - .07, .1, x + .07, .1, x + .07, .95, x - .07, .95); poly(g, IRON, x - .5, .2, x + .5, .2, x, .72); poly(g, shade(IRON, .3), x - .5, .2, x - .3, .2, x, .6, x, .72); }
  rect(g, DARK, 0, 0, w, .26); rect(g, '#93683f', 0, .06, w, .1); rect(g, '#d9a35e', -.05, 0, w + .1, .08);
  // a ring of old juice where each bottle stands
  for (const [i, b] of SHELF.bottles.entries()) { const x = b - SHELF.x, c = shade(JUICES[i], -.1); rect(g, c, x - .3, .02, .6, .09); poly(g, c, x - .2, .1, x - .06, .1, x - .13, .3 + rnd(i) * .3); }
}
export function fruit(g, { w }) {
  for (const x of [.4, w - .4]) poly(g, DARK, x - .07, .1, x + .07, .1, x + .07, .6, x - .07, .5);
  // a wicker basket heaped with fruit
  place(g, .85, 0, 1, () => { for (const [x, y, i] of [[-.38, -.56, 0], [-.1, -.6, 1], [.2, -.58, 3], [.44, -.54, 2], [-.24, -.8, 2], [.08, -.86, 0], [.32, -.78, 1], [0, -1.04, 3]]) apple(g, x, y, .2, FRUITS[i]); poly(g, '#7a5a2a', -.62, -.52, .62, -.52, .46, 0, -.46, 0); for (let v = 0; v < 3; v++) for (let k = 0; k < 7; k++) if ((k + v) % 2) rect(g, '#c79a55', -.5 + k * .145 + v * .01, -.49 + v * .16, .13, .13); rect(g, '#c79a55', -.65, -.57, 1.3, .1); });
  rect(g, DARK, 0, 0, w, .22); rect(g, '#d9a35e', -.05, 0, w + .1, .1);
}
/** The juice extractor: its drum whirls, and what is left of the fruit leaves by the chute. */
export function press(g, { w, h, round }, t) {
  const k = spin(t, round), hit = kick(t, round), m = w / 2 + .1, shake = Math.max(0, k - .4) * .05;
  g.translate(Math.sin(t * 61) * shake + hit * .1, Math.sin(t * 47) * shake * .5);
  for (const x of [.4, w - .5]) { poly(g, IRON, x - .1, 0, x + .34, 0, x + .24, -.24, x, -.24); }
  poly(g, shade(CREAM, -.35), .15, -.2, .05, -1, .25, -2.2, .6, -h + .1, w - .4, -h + .1, w - .1, -2.2, w, -1, w - .1, -.2); poly(g, CREAM, .15, -.2, .05, -1, .25, -2.2, .6, -h + .1, w * .62, -h + .1, w * .7, -.2);
  rect(g, '#d8505a', .1, -.62, w - .16, .16); rect(g, '#f08a80', .1, -.62, w * .6, .06);
  // the chute, which jerks at every throw
  poly(g, shade(COPPER, -.4), .5, -2.35, -.2 - hit * .15, -2.42, -.38 - hit * .15, -1.78, .4, -1.55); poly(g, COPPER, .5, -2.35, -.2 - hit * .15, -2.42, -.26 - hit * .15, -2.14, .44, -2); poly(g, '#2e1420', -.2 - hit * .15, -2.42, -.38 - hit * .15, -1.78, -.26 - hit * .15, -1.82, -.1 - hit * .15, -2.36);
  // the window of the drum: pulp going round
  blob(g, IRON, m, -1.42, .86, 14); blob(g, STEEL, m, -1.42, .78, 14); blob(g, '#3a1a2c', m, -1.42, .68, 14);
  greyed(.45 * (1 - k), () => { const turn = t * 2 + (k > .5 ? t * 12 : 0); for (let i = 0; i < 9; i++) { const a = turn + i * .7, r = .28 + (i % 3) * .13; blob(g, FRUITS[i % 5], m + Math.cos(a) * r, -1.42 + Math.sin(a) * r, .15, 6, a); } });
  greyed(0, () => { const o = .35 + k * .65, y = -1.52; for (const d of [-1, 1]) { const x = m + d * .28; poly(g, '#fff', x - .22, y - (.12 - d * .1) * o, x + .22, y - (.12 + d * .1) * o, x + .16, y + .2 * o, x - .16, y + .2 * o); const p = d * .02 - .05; rect(g, '#c3152b', x + p - .07, y - .04 * o, .15, .17 * o); line(g, '#1a1018', .09, x - .26, y - (.18 - d * .14) * o, x + .26, y - (.18 + d * .14) * o); }
    line(g, '#1a1018', .08, m - .26, -.98, m - .1, -1.06 - k * .04, m + .1, -1.06 - k * .04, m + .26, -.98); });
  // the lid he stands on, and the warning lamp
  rect(g, IRON, .3, -h + .06, w - .5, .16); rect(g, STEEL, .2, -h, w - .3, .1); greyed(k > .6 ? 0 : .5, () => blob(g, k > .6 && Math.sin(t * 22) > 0 ? '#ff5a3a' : '#7a2430', w - .42, -.92, .12, 8));
}
export function lamp(g) {
  const light = g.createLinearGradient(0, 0, 0, 4.5); light.addColorStop(0, '#ffdf9038'); light.addColorStop(1, '#ffdf9000'); poly(g, light, -.4, 0, .4, 0, 2.2, 4.5, -2.2, 4.5);
  rect(g, IRON, -.03, -1.6, .06, .9); poly(g, '#3f6a5c', -.55, -.25, -.18, -.72, .18, -.72, .55, -.25); poly(g, '#7fae9c', -.55, -.25, -.18, -.72, -.02, -.72, -.1, -.25); blob(g, '#fff0b8', 0, -.16, .2, 8);
}
