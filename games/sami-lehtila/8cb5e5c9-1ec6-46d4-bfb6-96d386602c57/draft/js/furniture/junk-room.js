// junk room: the furniture drawn for it
import { gaze, greyed, line, place, poly, rect, ring, rnd, shade } from '../props.js';
import { FRIDGE, HEAP, PIPE, TOP, blowing, lungs } from '../rooms/junk-room-plan.js';

const WOOD = '#a8703c', DARK = '#2b2530', IRON = '#6c7886', CREAM = '#efe3c4', RED = '#c9434a', GREEN = '#4f9a72', BLUE = '#4a78b8', GOLD = '#e2ab3c';
const disc = (g, color, x, y, r, n = 10, from = 0) => poly(g, color, ...ring(n, r, from).map((v, i) => v + (i % 2 ? y : x)));
// a box from its lower left corner: a lit edge above, a shaded side to the right
const slab = (g, c, x, y, w, h) => { rect(g, c, x, y - h, w, h); rect(g, shade(c, -.25), x + w * .72, y - h, w * .28, h); rect(g, shade(c, .25), x, y - h, w, Math.min(.07, h / 3)); };

// ---- the wall: plaster coming off old stones, and the shades of things that hung there
export function wall(g, w, h) {
  rect(g, '#6d6484', 0, -h, w, h);
  for (let i = 0; i < 40; i++) { const x = rnd(i) * w, y = rnd(i + 50) * (h - 1), r = .5 + rnd(i + 90) * .9; poly(g, i % 2 ? '#736a8b' : '#675e7d', ...ring(6, r, i).map((v, j) => (j % 2 ? -y - .5 + v * .6 : x + v))); }
  const bare = (cx, cy, r, seed) => {
    const edge = ring(9, 1, seed).map((v, j) => (j % 2 ? cy + v * r * .75 : cx + v * r * (.8 + .4 * rnd(seed + (j >> 1)))));
    poly(g, '#8b82a3', ...edge.map((v, j) => (j % 2 ? v - .08 : v))); g.save(); g.beginPath(); for (let j = 0; j < edge.length; j += 2) g.lineTo(edge[j], edge[j + 1]); g.closePath(); g.clip();
    rect(g, '#3e3548', cx - r * 2, cy - r * 2, r * 4, r * 4);
    for (let y = -r, k = 0; y < r; y += .42, k++) for (let x = -r * 1.4 - (k % 2) * .4; x < r * 1.4; x += .85) rect(g, shade('#9a6a62', (rnd(seed + k * 7 + x * 3) - .5) * .3), cx + x, cy + y, .8, .37);
    g.restore();
  };
  bare(5.6, -8.9, 1.3, 3); bare(14.9, -7.9, 1.2, 8); bare(18.6, -3.6, 1, 12); bare(.9, -4.2, .8, 17);
  rect(g, '#443c55', 0, -1.1, w, 1.1); rect(g, '#574d6b', 0, -1.1, w, .1); rect(g, '#332c40', 0, -.28, w, .28);
  // beams under the ceiling
  rect(g, '#4a3a38', 0, -h, w, .4); for (let x = 1.2; x < w; x += 3.5) { rect(g, '#5e4a44', x, -h, .5, .62); rect(g, '#3a2d2e', x + .34, -h, .16, .62); }
  for (const [x, d] of [[.3, 1], [w - .3, -1]]) for (let i = 1; i < 4; i++) { line(g, '#c9c2da60', .025, x, -h + .4 + i * .42, x + d * i * .24, -h + .4 + i * .22, x + d * i * .48, -h + .42); line(g, '#c9c2da60', .025, x, -h + .4, x + d * (i * .45), -h + .4 + (4 - i) * .45); }
}
export function bulb(g, f, t) {
  const a = Math.sin(t * 1.1) * .05; g.rotate(a);
  line(g, '#20202a', .05, 0, -.3, 0, .75); rect(g, '#3a3a46', -.09, .72, .18, .2);
  greyed(.2, () => { poly(g, '#ffe9a024', -.1, 1.1, .1, 1.1, 2.4, 6, -2.4, 6); disc(g, '#ffe9a040', 0, 1.1, .5, 12); disc(g, '#fff0b8', 0, 1.08, .19, 9); });
}

// ---- things in the heap, each about its lower left corner
const suitcase = (g, c) => { line(g, DARK, .07, .5, -.8, .55, -.95, .85, -.95, .9, -.8); slab(g, c, 0, 0, 1.4, .82); for (const x of [.22, 1.04]) rect(g, shade(c, -.45), x, -.82, .12, .82); rect(g, GOLD, .6, -.6, .2, .12); };
const tv = (g) => { line(g, IRON, .05, .7, -1.05, .35, -1.5); line(g, IRON, .05, .7, -1.05, 1.15, -1.42); slab(g, WOOD, 0, 0, 1.45, 1.08); poly(g, '#26323a', .12, -.14, .98, -.14, 1, -.9, .1, -.92); poly(g, '#8fb0b4', .2, -.8, .5, -.84, .3, -.4); line(g, '#dfe9ea', .03, .95, -.85, .6, -.55, .7, -.4, .4, -.2); for (const y of [.8, .55]) disc(g, CREAM, 1.2, -y, .09, 7); rect(g, DARK, 1.08, -.34, .24, .18); };
const cartwheel = (g, r) => { disc(g, shade(WOOD, -.35), 0, 0, r, 14); disc(g, WOOD, -.02, -.02, r * .95, 14); disc(g, DARK, 0, 0, r * .74, 14); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4 + .2; line(g, i % 2 ? WOOD : shade(WOOD, .2), .09, Math.cos(a) * r * .8, Math.sin(a) * r * .8, -Math.cos(a) * r * .8, -Math.sin(a) * r * .8); } disc(g, IRON, 0, 0, r * .2, 8); };
const radio = (g) => { slab(g, '#8a4f3a', 0, 0, 1.3, .85); disc(g, CREAM, .42, -.42, .29, 10); for (const y of [.3, .42, .54]) line(g, '#8a7a5a', .03, .2, -y, .64, -y); rect(g, '#d8c06a', .82, -.7, .36, .22); for (const x of [.9, 1.1]) disc(g, DARK, x, -.26, .07, 6); };
const frame = (g) => { slab(g, GOLD, 0, 0, 1.25, 1.5); rect(g, '#6aa0a8', .15, -1.35, .95, 1.2); poly(g, GREEN, .15, -.15, .15, -.6, .5, -.9, .8, -.5, 1.1, -.7, 1.1, -.15); poly(g, DARK, .5, -1.35, .75, -.9, .6, -.75, .95, -.2, .85, -.75, .92, -.95, .72, -1.35); };
const drawers = (g, c, w, h, n) => { slab(g, c, 0, 0, w, h); for (let i = 0; i < n; i++) { const y = -h + .12 + i * (h - .16) / n, q = (h - .16) / n - .08; rect(g, shade(c, -.35), .1, y, w - .2, q); rect(g, shade(c, .1), .13, y + .03, w - .26, q - .08); disc(g, GOLD, w / 2, y + q / 2, .06, 6); } };
const guitar = (g) => { rect(g, DARK, -.07, -2.05, .14, 1.1); poly(g, WOOD, -.14, -2.05, .14, -2.05, .18, -2.35, -.18, -2.35); disc(g, '#b8602c', 0, -.42, .46, 10); disc(g, '#b8602c', 0, -.95, .34, 10); disc(g, '#e08a44', -.06, -.45, .36, 10); disc(g, '#e08a44', -.05, -.95, .26, 10); disc(g, DARK, 0, -.7, .14, 8); line(g, CREAM, .02, 0, -.3, 0, -2); };
const books = (g) => { [[RED, 1.1, 0], [BLUE, .95, .1], [GREEN, 1.05, .02]].forEach(([c, w, x], i) => { slab(g, c, x, -i * .22, w, .2); rect(g, CREAM, x + w - .08, -i * .22 - .16, .08, .12); }); };
const shade_ = (g) => { rect(g, IRON, -.04, -.35, .08, .35); poly(g, '#c98aa0', -.55, -.25, .55, -.25, .3, -.95, -.3, -.95); poly(g, '#e8b4c4', -.55, -.25, -.1, -.25, -.08, -.95, -.3, -.95); for (let x = -.5; x < .5; x += .17) line(g, GOLD, .04, x, -.25, x, -.12); };

// ---- the heap. The levels stay where they are, and what is between them swells
export const heap = (round) => function kasa(g, f, t, done) {
  const b = lungs(t, round), free = !!done?.has?.('crowbar'), [m0, m1, high] = HEAP.mouth;
  g.translate(-HEAP.x, 0);
  const x0 = HEAP.x, x1 = HEAP.x + HEAP.w, mid = (x0 + x1) / 2, brow = -HEAP.brow, top = -HEAP.top;
  const thing = (x, up, a, draw, scale = 1) => place(g, x + (x - mid) * .035 * b, -up - .07 * b * Math.min(1, up), scale * (1 + .035 * b), () => draw(g), a + (x > mid ? 1 : -1) * .025 * b);
  const puff = .22 * b;
  // the dark inside, in two storeys
  poly(g, '#2c2536', x0 - .3 - puff, 0, x0 - .15 - puff, -1.7, x0 + .05 - puff * .6, -3.2, x0 + .1, brow + .1, x1 - .1, brow + .1, x1 - .05 + puff * .6, -3, x1 + .2 + puff, -1.4, x1 + .3 + puff, 0);
  poly(g, '#2c2536', FRIDGE.x + .3, brow, TOP.x + .5, top + .1, TOP.x + TOP.w - .1, top + .1, TOP.x + TOP.w + puff, brow - 1, TOP.x + TOP.w + .1 + puff, brow);
  // the upper storey, right of the fridge
  thing(12.05, 4.5, .06, frame, 1.05); thing(8.8, 4.45, 0, (q) => drawers(q, '#7a5a8a', 1.75, 2.35, 4)); thing(10.6, 4.45, 0, tv, 1.05); thing(10.65, 5.95, -.05, (q) => suitcase(q, '#b0643c'), 1.02); thing(12.15, 6.05, .1, books, .9);
  // the lower storey: two cheeks and a forehead
  thing(4.95, 0, 0, (q) => drawers(q, GREEN, 1.9, 1.7, 3)); thing(5.1, 1.75, -.06, radio, 1.1); thing(6.75, .72, 0, (q) => cartwheel(q, .72)); thing(5.05, 2.85, .05, (q) => suitcase(q, BLUE), 1.15); thing(6.75, 1.6, .1, books, .9); thing(6.7, 2.6, -.08, (q) => slab(q, WOOD, 0, 0, 1.3, 1.4));
  thing(13.3, 0, 0, (q) => slab(q, '#8f6a45', 0, 0, 1.35, 1.25)); thing(12.55, 0, -.04, tv, .8); thing(13.35, 1.3, .07, (q) => suitcase(q, RED), .95); thing(12.75, 1.2, -.3, guitar, .85); thing(13.1, 2.35, -.04, radio, 1.12); thing(12.5, 3.3, .04, (q) => suitcase(q, GOLD), 1.15);
  thing(8, 2.7, .03, (q) => slab(q, '#7d5a48', 0, 0, 2.1, 1.55)); thing(10, 2.7, -.03, (q) => slab(q, '#6c5a74', 0, 0, 2.3, 1.55));
  // its mouth is the way through, and the piano's keyboard is the upper row of teeth
  const sag = free ? .42 + .08 * b : -.05 * b, lip = -high + sag;
  poly(g, '#17121f', m0 - .15 - puff * .4, 0, m0 + .05 - puff * .4, -1.5, m0 + .5, lip, m1 - .5, lip, m1 - .05 + puff * .4, -1.5, m1 + .15 + puff * .4, 0); poly(g, '#3a1f35', m0 + .5, 0, m0 + 1, -1.3, m0 + 1.5, lip, m1 - 1.5, lip, m1 - 1, -1.3, m1 - .5, 0);
  for (let i = 0; i < 13; i++) { const x = m0 + .42 + i * .325, l = .42 - Math.abs(i - 6) * .014 - (i === 4 ? .2 : 0); rect(g, '#b9ac8c', x, lip, .3, l); rect(g, '#f6eed8', x, lip, .24, l - .04); if (![2, 6, 9].includes(i)) rect(g, '#1c1822', x + .22, lip, .18, l * .55); }
  slab(g, '#5a3222', m0 + .1, lip + .03, m1 - m0 - .2, .3);
  // its eyes: two hub caps, asleep until the crowbar is gone
  const open = free ? .85 : .14 + .1 * (1 - b);
  for (const d of [-1, 1]) {
    const x = 10 + d * 1.2, y = -3.52 - .05 * b, r = .52;
    disc(g, '#4e5966', x, y + .04, r + .08, 12); disc(g, '#b9c4ce', x, y, r, 12); disc(g, '#fff6dc', x, y, r - .1, 12);
    const [lx, ly] = gaze(g, x, y); disc(g, '#3a2a20', x + lx * .16, y + ly * .14, .17, 8);
    g.save(); g.beginPath(); g.rect(x - 1, y - 1, 2, 1 + r * (1 - 2 * open)); g.clip(); disc(g, '#8d99a6', x, y, r - .04, 12); g.restore();
    line(g, '#3c4550', .06, x - r * .85, y + r * (1 - 2 * open), x + r * .85, y + r * (1 - 2 * open));
  }
  // the boards on the brow and on the top
  slab(g, '#c48d52', x0 - .05, brow + .2, HEAP.w + .1, .2); for (let x = x0 + 1.4; x < x1; x += 2.3) line(g, '#6e4826', .03, x, brow + .02, x + .06, brow + .2);
  slab(g, '#b98a5c', TOP.x + FRIDGE.w - .05, top + .18, TOP.w - FRIDGE.w + .1, .18);
  pipe(g, t, round);
};
function pipe(g, t, round) {
  const { x, up } = PIPE, k = blowing(t, round), y = -up;
  rect(g, IRON, x - .2, y, .4, up - HEAP.top + .02); rect(g, shade(IRON, .3), x - .2, y, .12, up - HEAP.top); poly(g, shade(IRON, -.3), x - .3, y + .1, x + .3, y + .1, x + .26, y - .04, x - .26, y - .04);
  if (k > .05) for (let i = 0; i < 12; i++) { const f = (t * 1.5 + i / 12) % 1; disc(g, '#e6dcc6' + Math.round(170 * k * (1 - f)).toString(16).padStart(2, '0'), x + Math.sin(i * 4 + f * 3) * .22, y - .1 - f * 2.4, .16 + f * .2, 7, i); }
}
export function armchair(g, { w, h }) {
  const c = '#4f8f8a', d = shade(c, -.35), l = shade(c, .25);
  for (const x of [.15, w - .3]) poly(g, '#5a3a24', x, 0, x + .16, 0, x + .2, -.22, x - .04, -.22);
  poly(g, d, .14, -.4, w - .14, -.4, w - .1, -h + .15, w - .3, -h, .3, -h, .1, -h + .15); poly(g, c, .2, -.4, w * .7, -.4, w * .7, -h + .08, .34, -h + .08, .2, -h + .2);
  for (const [x, y] of [[.55, 1.25], [.95, 1.2], [.75, .98], [1.2, 1]]) disc(g, d, x, -y, .05, 6);
  poly(g, l, .2, -.45, w - .2, -.45, w - .25, -.78, .25, -.78); rect(g, c, .15, -.5, w - .3, .32);
  for (const x of [-.02, w - .34]) { poly(g, d, x, -.18, x + .36, -.18, x + .36, -.9, x, -.9); poly(g, c, x, -.18, x + .2, -.18, x + .2, -.95, x, -.95); disc(g, l, x + .18, -.94, .2, 9); }
  // a spring has come through the seat
  line(g, '#dfe6ea', .04, .8, -.76, .96, -.84, .8, -.9, .96, -.97, .82, -1.03, .95, -1.1); poly(g, CREAM, .62, -.74, .78, -.86, 1, -.84, 1.12, -.74);
}

// ---- around the heap
export function washer(g, { w, h }, t) {
  const c = '#e4e4dc'; g.translate(w / 2, 0); g.rotate(-.025); g.translate(-w / 2, 0);
  slab(g, c, 0, 0, w, h); rect(g, '#a9b4b8', .1, -h + .14, w - .2, .3); for (const x of [.28, .55]) disc(g, RED, x, -h + .29, .09, 8); rect(g, DARK, .9, -h + .2, .5, .16);
  disc(g, '#8b979e', w / 2, -.82, .6, 14); disc(g, DARK, w / 2, -.82, .48, 14);
  poly(g, '#c98aa0', w / 2 - .3, -.6, w / 2 + .25, -.66, w / 2 + .42, -.1, w / 2 + .2, -.02, w / 2 - .05, -.14, w / 2 - .22, -.04); poly(g, '#e8b4c4', w / 2 - .3, -.6, w / 2, -.63, w / 2 - .05, -.14, w / 2 - .22, -.04);
  poly(g, '#9c5a34', 0, 0, .5, 0, .3, -.22, .1, -.5, 0, -.55); poly(g, '#9c5a34', w, -h, w, -h + .7, w - .2, -h + .4, w - .3, -h);
}
export function mattress(g, { w, h }, t) {
  // the bed under it has lost its legs at one end
  const c = '#e8ddc8', n = 9, wob = Math.sin(t * 3) * .015;
  rect(g, '#3a3040', .05, -.34, w - .1, .34);
  for (let i = 0; i < n; i++) { const x = .18 + i * (w - .36) / (n - 1), q = []; for (let j = 0; j <= 6; j++) q.push(x + (j % 2 ? .1 : -.1), -.04 - j * .095); line(g, '#c3ced6', .045, ...q); }
  poly(g, shade(c, -.2), .02, -.6, w - .02, -.6, w + .04, -.8, w - .04, -h + wob, .04, -h + wob, -.04, -.8); poly(g, c, -.04, -.8, w + .04, -.8, w - .04, -h + wob, .04, -h + wob);
  for (let x = .25; x < w - .1; x += .42) poly(g, '#7fa3c9', x, -.6, x + .15, -.6, x + .15, -h + wob, x, -h + wob);
  poly(g, '#8a6a4a', .5, -.62, .95, -.62, 1.02, -.8, .7, -.9, .48, -.78); line(g, '#eef3f6', .045, .62, -.7, .78, -.8, .64, -.9, .8, -1);
  rect(g, IRON, w + .02, -1.75, .1, 1.75); rect(g, IRON, w + .02, -1.75, .1, .1); disc(g, GOLD, w + .07, -1.82, .11, 8); rect(g, IRON, -.12, -.75, .1, .75); disc(g, GOLD, -.07, -.8, .1, 8);
}
/** Hangs from the beams by two ropes, upside up, with a hole in its side. */
export function boat(g, { w }, t) {
  for (const x of [.5, w - .5]) line(g, '#c9b48a', .06, x, 0, x + .1, -4.3);
  poly(g, shade(RED, -.4), -.15, -.02, w + .2, -.02, w - .35, .95, .45, .95); poly(g, RED, -.15, -.02, w + .2, -.02, w - .05, .42, .12, .42); poly(g, CREAM, -.18, -.02, w + .24, -.02, w + .18, .14, -.1, .14);
  line(g, shade(RED, -.55), .04, .3, .68, w - .2, .68);
  poly(g, DARK, 1.7, .4, 1.95, .28, 2.1, .42, 2.35, .4, 2.22, .62, 2.3, .78, 2, .72, 1.8, .8, 1.84, .58); 
  line(g, WOOD, .08, .3, -.06, 2.6, .98); poly(g, WOOD, 2.45, .82, 3.05, 1.06, 3, 1.26, 2.5, 1.06);
}
export function shelf(g, { w }) {
  for (const x of [.3, w - .4]) { rect(g, IRON, x, 0, .1, .75); line(g, IRON, .07, x + .05, .7, x + .55, .14); }
  slab(g, WOOD, 0, .18, w, .18); place(g, w - .55, 0, .85, () => shade_(g));
}
export function skis(g) {
  for (const [x, c, a] of [[0, BLUE, .05], [.42, GOLD, -.07]]) place(g, x, 0, 1, () => { poly(g, c, -.09, 0, .09, 0, .09, -3.1, .16, -3.4, .02, -3.3, -.09, -3.05); rect(g, shade(c, -.4), -.1, -1.5, .2, .35); poly(g, shade(c, .3), -.09, 0, -.03, 0, -.03, -3.1, -.09, -3.05); }, a);
}
export function crowbar(g, t) {
  // stands between the floor and the heap's teeth and holds its mouth open
  const strain = Math.sin(t * 34) * .008; g.rotate(.1 + strain); g.scale(1.1, 1.13);
  const pts = [-.06, 0, -.05, -1.75, .08, -2, .3, -2.02]; line(g, '#0f3f86', .17, ...pts); line(g, '#2f8bff', .12, ...pts); line(g, '#a5d2ff', .035, -.09, -.05, -.08, -1.74, .06, -2.03);
  poly(g, '#dfe8ee', .26, -2.1, .5, -2.02, .52, -1.96, .26, -1.94); poly(g, '#dfe8ee', -.14, .0, .03, .0, .01, -.24, -.12, -.24);
}
