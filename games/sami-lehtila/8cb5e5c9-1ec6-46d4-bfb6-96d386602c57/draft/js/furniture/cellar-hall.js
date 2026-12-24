// cellar hall: the furniture drawn for it
import { greyed, line, place, poly, rect, rnd, shade } from '../props.js';
import { ARCH, BRASS, IRON, NOOK, STEEL, STONE, WOOD, blob, bone, smooth } from '../rooms/cellar-hall-plan.js';

// ---- the wall: a vaulted cellar, rough stones between three ribs
const stones = (g, base, x0, x1, y0, y1, seed) => {
  for (let r = 0, y = y0; y < y1; r++) {
    const h = .62 + rnd(seed + r * 3) * .3;
    for (let x = x0 - rnd(seed + r) * .9, i = 0; x < x1; i++) {
      const w = .9 + rnd(seed + r * 13 + i * 5) * .9, a = Math.max(x0, x), b = Math.min(x1, x + w), c = shade(base, (rnd(seed + r * 7 + i * 11) - .55) * .26), z = Math.min(h, y1 - y);
      if (b - a > .12) { poly(g, c, a + .07, -y - .03, a + .03, -y - z + .1, a + .1, -y - z + .03, b - .07, -y - z + .04, b - .03, -y - .1, b - .1, -y - .03); rect(g, shade(c, .16), a + .1, -y - z + .03, b - a - .2, .06); }
      x += w;
    }
    y += h;
  }
};
export function wall(g, w, h) {
  rect(g, '#43544f', 0, -h, w, h); stones(g, '#5d7a72', 0, w, 0, h, 5);
  // the vaults: dark above, a lighter rib along the edge, on half pillars
  for (const [a, b] of [[.2, 5.6], [5.6, 14.4], [14.4, 19.8]]) {
    const m = (a + b) / 2, r = (b - a) / 2, at = (k, d) => [m - Math.cos(k * Math.PI) * (r - d), -8.6 - Math.sin(k * Math.PI) * (2.5 - d)], arc = (d) => [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1].map((k) => at(k, d));
    poly(g, '#26312f', a, -h, ...arc(0).flat(), b, -h);
    for (let i = 0, out = arc(0), inn = arc(.42); i < 10; i++) poly(g, i % 2 ? '#93a394' : '#869688', ...out[i], ...out[i + 1], ...inn[i + 1], ...inn[i]);
  }
  for (const x of [5.6, 14.4]) { rect(g, '#5a6a60', x - .45, -8.6, .9, 8.6); rect(g, '#93a394', x - .45, -8.6, .3, 8.6); for (let y = 1.2; y < 8.4; y += 1.2) rect(g, '#48564e', x - .45, -y, .9, .06); poly(g, '#a5b4a4', x - .45, -8.2, x + .45, -8.2, x + .7, -8.75, x - .7, -8.75); poly(g, '#6d7d72', x - .65, 0, x + .65, 0, x + .5, -.55, x - .5, -.55); }
  // damp along the foot
  poly(g, '#1f2b2a80', 0, 0, 0, -.7, 3, -.4, 6, -.9, 9, -.4, 12, -.8, 16, -.45, w, -.8, w, 0);
}

// ---- how far the dog gets: the floor is worn and clawed inside, and painted at both ends
/** 0,0 is the middle of the kennel on the floor; f.left and f.right the tiles the dog gets to
 *  either side, f.near those to the signs, inside which it goes for him. */
export function range(g, { left, right, near }) {
  poly(g, '#8a6a4c', -left, .02, right, .02, right - .25, .3, -left + .25, .3); poly(g, '#a3805c', -left + .5, .02, right - .5, .02, right - 1.1, .16, -left + 1.1, .16);
  greyed(.15, () => {
    for (const [d, reach] of [[-1, left], [1, right]]) {
      for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) { const x = d * (reach - .55 - i * .62) + k * .11; line(g, '#3a2517', .045, x, .07, x - d * .34, .24); }
      const x = d * reach; for (let i = 0; i < 5; i++) rect(g, i % 2 ? '#f4efe2' : '#d8323f', x - .12, .02 + i * .085, .24, .085);
      const s = d * near; rect(g, '#6e4a26', s - .06, -1.25, .12, 1.25); rect(g, '#a8783d', s - .06, -1.25, .05, 1.25);
      blob(g, '#d8323f', s, -1.5, .4, 8, .39); blob(g, '#f4efe2', s, -1.5, .3, 8, .39); place(g, s, -1.5, .62, () => bone(g, '#4a4038'), -.6); line(g, '#d8323f', .07, s - .24, -1.74, s + .24, -1.26);
    }
  });
}

// ---- the kennel, big enough for a watchdog
export function kennel(g, { w, h }) {
  const m = w / 2, boards = (x0, x1, y0, y1) => { for (let x = x0, i = 0; x < x1 - .01; x += .4, i++) { const b = Math.min(.4, x1 - x), c = shade('#b5533c', (rnd(i * 3.3) - .5) * .16); rect(g, c, x, -y1, b - .03, y1 - y0); rect(g, shade(c, .2), x, -y1, .05, y1 - y0); } };
  rect(g, '#4a2219', .25, -2.1, w - .5, 2.1); boards(.25, w - .25, .12, 2.1);
  rect(g, '#6e4a26', .1, -.14, w - .2, .14); rect(g, '#a8783d', .1, -.14, w - .2, .05);
  // the way in, with straw on its floor
  poly(g, '#e8dcc0', m - 1.32, 0, m - 1.32, -1.45, m - .8, -1.98, m + .8, -1.98, m + 1.32, -1.45, m + 1.32, 0); poly(g, '#1d1614', m - 1.17, 0, m - 1.17, -1.38, m - .73, -1.83, m + .73, -1.83, m + 1.17, -1.38, m + 1.17, 0);
  for (let i = 0; i < 16; i++) { const x = m - 1.1 + i * .14; line(g, i % 2 ? '#e0b84e' : '#b98f35', .05, x, 0, x + (rnd(i) - .5) * .4, -.1 - rnd(i + 5) * .2); }
  // the roof: flat on top to stand on, shingles down its front
  poly(g, '#3f5360', -.3, -1.95, w + .3, -1.95, w, -h + .1, 0, -h + .1);
  for (let r = 0; r < 3; r++) { const y = -1.95 - r * .25, inset = -.3 + r * .1; for (let x = inset, i = 0; x < w - inset - .05; x += .46, i++) { const b = Math.min(x + .44, w - inset), c = shade('#5b7788', (rnd(r * 9 + i) - .5) * .2); poly(g, c, x, y, b, y, b, y - .23, x, y - .23); rect(g, shade(c, .2), x, y - .23, b - x, .04); } }
  rect(g, '#7f98a6', -.06, -h, w + .12, .15); rect(g, '#c3d3db', -.06, -h, w + .12, .05);
  place(g, m, -2.28, 1.35, () => bone(g));
}
export function bowl(g) {
  poly(g, '#2f6fa0', -.5, 0, -.38, -.34, .38, -.34, .5, 0); poly(g, '#5f9fd0', -.5, 0, -.38, -.34, -.1, -.34, -.14, 0); rect(g, '#1d3f5c', -.38, -.38, .76, .08);
  place(g, 0, -.15, .5, () => bone(g, '#e8f1f6'));
}

// ---- the arch of the iron gate, its winch and its chain
export function arch(g, { w, h }) {
  const m = ARCH.mid - ARCH.x, o = ARCH.open / 2, high = ARCH.high, block = (x, y, bw, bh, n) => { const c = shade(STONE, (rnd(n) - .5) * .22); rect(g, c, x + .02, y + .02, bw - .04, bh - .04); rect(g, shade(c, .2), x + .02, y + .02, bw - .04, .06); rect(g, shade(c, -.2), x + bw - .1, y + .02, .08, bh - .04); };
  poly(g, '#1c2322', m - o, 0, m - o, -high, m + o, -high, m + o, 0); rect(g, '#2a3533', m - o, -high, o * 2, .5);
  for (const [a, b] of [[0, m - o], [m + o, w]]) { rect(g, '#474c46', a, -high, b - a, high); for (let i = 0; i < 5; i++) block(a, -(i + 1) * high / 5, b - a, high / 5, i + a * 7); }
  rect(g, '#474c46', 0, -h, w, h - high); for (let r = 0; r < 3; r++) for (let i = 0, n = 3 + r % 2; i < n; i++) block(i * w / n, -h + .2 + r * .6, w / n, .6, r * 5 + i + 20);
  rect(g, '#aab0a4', -.12, -h, w + .24, .22); rect(g, '#d3d8cb', -.12, -h, w + .24, .07);
  // the winch over the opening
  rect(g, '#2b3239', m - .62, -4.32, 1.24, .5); for (let i = 0; i < 6; i++) rect(g, i % 2 ? STEEL : IRON, m - .54 + i * .18, -4.24, .16, .34); blob(g, BRASS, m + .78, -4.07, .24, 8); blob(g, shade(BRASS, -.4), m + .78, -4.07, .1, 8); line(g, IRON, .08, m + .78, -4.07, m + 1.0, -3.8);
  rect(g, IRON, m - .04, -3.84, .08, .66);
}

// ---- the nook behind the wall, left of the opening. The wall gives way to a view of it
// while he is in there, 0,0 being the room's left end on the floor
export function nook(g, f, t, done, mind) {
  const k = mind?.nook !== undefined ? smooth((t - mind.nook) / .2) : mind?.shut !== undefined ? 1 - smooth((t - mind.shut) / .2) : 0; if (k <= 0) return;
  const { x: a, to: b, h } = NOOK, x = b - (b - a) * k, edge = (d) => [x - d, 0, x - d, -h * .75 - d, x + .4 * k, -h - d, b + .02, -h - d, b + .02, 0];
  poly(g, '#a5b4a4', ...edge(.08)); g.save(); g.beginPath(); const p = edge(0); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.clip();
  rect(g, '#1c2322', a, -h, b - a, h); stones(g, '#4d4a42', a, b, .05, h, 9); rect(g, '#14181a90', a, -h, b - a, h * .35);
  for (let i = 0; i < 9; i++) { const u = a + .1 + i * .13; line(g, i % 2 ? '#b98f35' : '#8a6a2a', .05, u, 0, u + (rnd(i) - .5) * .5, -.08 - rnd(i + 4) * .14); }
  if (mind.bone === undefined) greyed(0, () => place(g, NOOK.bone, -.62 - Math.sin(t * 3) * .05, 1.5, () => bone(g, '#fff4dc'), -.5));
  g.restore();
}

// ---- a cask on its side, a crate, pipes, the shelf, the window
export function cask(g, { w, h }) {
  const m = w / 2, y = -h / 2 - .06, r = h / 2 - .06;
  for (const d of [-1, 1]) poly(g, '#5a3a20', m + d * .3, 0, m + d * 1.1, 0, m + d * 1.1, -.65, m + d * .85, -.5);
  blob(g, '#4b545c', m, y, r, 14, 0); blob(g, '#7d5529', m, y, r - .1, 14, 0);
  g.save(); g.beginPath(); for (let i = 0; i < 14; i++) g.lineTo(m + Math.cos(i / 14 * Math.PI * 2) * (r - .16), y + Math.sin(i / 14 * Math.PI * 2) * (r - .16)); g.closePath(); g.clip();
  for (let x = m - r, i = 0; x < m + r; x += .3, i++) { const c = shade(WOOD, (rnd(i * 7) - .4) * .2); rect(g, c, x, y - r, .28, r * 2); rect(g, shade(c, .2), x, y - r, .05, r * 2); }
  rect(g, '#6e4a26', m - r, y - .14, r * 2, .28); rect(g, '#a8783d', m - r, y - .14, r * 2, .06); g.restore();
  rect(g, BRASS, m - .08, y + .48, .16, .3); rect(g, shade(BRASS, -.3), m - .18, y + .42, .36, .1); rect(g, BRASS, m - .03, y + .26, .06, .18);
  // the plank on top makes it a step
  rect(g, '#6e4a26', 0, -h, w, .16); rect(g, '#d3a35c', 0, -h, w, .06);
}
export function crate(g, { w, h }) {
  for (const [y, b, c] of [[0, 1.35, '#8f7440'], [-1.35, h - 1.35, '#6f7f56']]) {
    rect(g, shade(c, -.45), .04, y - b, w - .08, b); for (let k = 0, n = 3; k < n; k++) { rect(g, shade(c, k % 2 ? .08 : 0), .1, y - b + .06 + k * (b - .08) / n, w - .2, (b - .08) / n - .05); }
    for (const x of [.04, w - .24]) { rect(g, shade(c, -.15), x, y - b, .2, b); rect(g, shade(c, .3), x, y - b, .06, b); }
    poly(g, shade(c, -.2), .24, y - .12, .24, y - .3, w - .42, y - b + .1, w - .24, y - b + .1, w - .24, y - b + .28, .42, y - .12); rect(g, shade(c, .4), .04, y - b, w - .08, .07);
  }
}
export function pipe(g, { w }) {
  const r = .2, c = '#b06a44';
  for (const x of [.7, w - .7]) { line(g, IRON, .09, x, .1, x, -.0, x + .001, .62); poly(g, IRON, x - .22, .62, x + .22, .62, x, .82); }
  rect(g, shade(c, -.4), 0, 0, w, r * 2); rect(g, c, 0, 0, w, r * 1.3); rect(g, shade(c, .4), 0, .02, w, .08);
  for (const x of [0, w / 2 - .12, w - .24]) { rect(g, shade(c, -.5), x, -.0, .24, r * 2 + .07); rect(g, shade(c, .15), x, 0, .1, r * 2 + .07); }
  for (const x of [.7, w - .7]) rect(g, STEEL, x - .07, 0, .14, r * 2 + .04);
  // a cork in the one leak
  poly(g, '#d3a35c', w * .34, r * 2 - .02, w * .34 + .2, r * 2 - .02, w * .34 + .15, r * 2 + .2, w * .34 + .05, r * 2 + .2);
}
export function corbel(g, { w }) {
  poly(g, shade(STONE, -.35), .1, 0, w - .1, 0, w - .55, .75, .55, .75); poly(g, shade(STONE, -.1), .1, 0, w * .55, 0, w * .5, .75, .55, .75);
  rect(g, shade(STONE, -.05), 0, 0, w, .28); rect(g, shade(STONE, .2), 0, 0, w, .08);
}
export function shelf(g, { w }) {
  for (const x of [.3, w - .3]) poly(g, '#6e4a26', x - .07, 0, x + .07, 0, x + .07, .62, x - .07, .5);
  // the lead on its hook
  line(g, '#c9402f', .07, w - .75, .2, w - .95, .9, w - .7, 1.25, w - .5, .9, w - .72, .2); rect(g, BRASS, w - .78, .14, .1, .16);
  rect(g, '#7d5529', 0, 0, w, .2); rect(g, '#d3a35c', -.05, 0, w + .1, .09);
}
/** A cellar window at the height of the lawn: grass, moon and bars. */
export function window(g) {
  poly(g, '#a5b4a4', -1.25, .12, -1.25, -1.2, -.8, -1.75, .8, -1.75, 1.25, -1.2, 1.25, .12); poly(g, '#27324a', -1.05, 0, -1.05, -1.12, -.7, -1.55, .7, -1.55, 1.05, -1.12, 1.05, 0);
  blob(g, '#f1ead0', .42, -1.1, .22, 9); for (const [x, y] of [[-.6, -1.2], [-.1, -1.35], [-.75, -.8]]) rect(g, '#cdd8e8', x, y, .05, .05);
  for (let i = 0; i < 12; i++) { const x = -1.05 + i * .175; poly(g, i % 2 ? '#3f6b45' : '#558a55', x, 0, x + .1 + (rnd(i) - .5) * .2, -.3 - rnd(i + 3) * .3, x + .2, 0); }
  for (const x of [-.6, 0, .6]) { rect(g, '#2b3239', x - .06, -1.6, .12, 1.6); rect(g, STEEL, x - .06, -1.6, .04, 1.6); }
  rect(g, '#c0cdbd', -1.35, 0, 2.7, .16);
}
