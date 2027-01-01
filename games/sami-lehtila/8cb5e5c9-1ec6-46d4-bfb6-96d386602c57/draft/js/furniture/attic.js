// attic: the lianas that a forgotten house plant has grown from pots under the roof, and what stands at their two ends
import { THINGS_GREY, eyes, gaze, greyed, line, place, poly, rect, ring, rnd, shade, trashPiece } from '../props.js';
import { FLOORS } from '../house.js';
import { DARK, WEST, followOf, lightOf, roofAt, trashInDark, westTrash } from '../rooms/attic-plan.js';
import { painting } from './paintings.js';
import { TUNE } from '../tune.js';
import { ropeAt } from '../rope.js';

/** The pot a liana has grown out of, hung under the roof at 0,0. */
function pot(g, seed) {
  for (const d of [-1, 1]) line(g, '#8d93a3', .05, d * .5, 1.1, 0, .3);
  for (let n = 0; n < 7; n++) place(g, 0, 1.15, 1, () => { g.rotate(-Math.PI * (.04 + n * .153)); leaf(g, LEAF[n % 3], .7 + rnd(seed + n) * .35); });
  poly(g, '#b5643c', -.46, 1.1, .46, 1.1, .3, 1.8, -.3, 1.8); poly(g, '#8c4527', .1, 1.1, .46, 1.1, .3, 1.8, .06, 1.8); rect(g, '#c97a4e', -.52, 1, 1.04, .2);
}
const LEAF = ['#4fa04a', '#3f8a48', '#67b552'];
/** A leaf that points to the right from 0,0. Its upper half is in the light. */
function leaf(g, c, long) {
  poly(g, c, 0, 0, long * .4, -long * .34, long, 0); poly(g, shade(c, -.28), 0, 0, long * .4, long * .34, long, 0);
}
/** A liana to swing on: 0,0 where it hangs from. It keeps its full colour, for he has to see at once what to take hold of. */
export function liana(g, f, t) {
  const { x, y, long } = f.rope, n = Math.ceil(long * 3), at = (d) => { const q = ropeAt(f.rope, t, d); return [q.x - x, q.y - y]; };
  greyed(0, () => {
    g.lineJoin = g.lineCap = 'round';
    const stem = (aside) => Array.from({ length: n + 1 }, (_, i) => { const [px, py] = at(long * i / n); return [px + aside * Math.sin(i * 1.4), py]; }).flat();
    line(g, '#22452c', .24, ...stem(0)); line(g, '#4c8a3f', .13, ...stem(.05)); line(g, '#8cc65a', .06, ...stem(-.07));
    for (let d = .5, i = 0; d < long - .2; d += .48, i++) {
      const [px, py] = at(d), side = i % 2 ? 1 : -1;
      place(g, px, py, 1, () => { g.scale(side, 1); g.rotate(.55 + Math.sin(t * 2 + i + f.seed) * .1); leaf(g, LEAF[i % 3], .34 + rnd(f.seed + i) * .14); });
    }
    const [px, py] = at(long);
    place(g, px, py, 1, () => { for (const [i, a] of [.35, 2.8, 1.05, 2.1, 1.57].entries()) { g.save(); g.rotate(a); leaf(g, LEAF[i % 3], .55); g.restore(); } });
  });
  const [hx, hy] = at(1.6); // it hangs from the roof too, and leans with the liana
  greyed(THINGS_GREY, () => { g.save(); g.rotate(-Math.atan2(hx, hy)); pot(g, f.seed); g.restore(); });
}
const WOOD = '#8a6040';
/** One length of the timber under the slanting roof, 0,0 at its lower end: f.rise is how much higher the other end is. */
export function rafter(g, { w, rise }) {
  const y = rise < 0 ? [rise, 0] : [0, -rise];
  poly(g, WOOD, 0, y[0], w, y[1], w, y[1] + .5, 0, y[0] + .5); poly(g, shade(WOOD, -.35), 0, y[0] + .36, w, y[1] + .36, w, y[1] + .5, 0, y[0] + .5);
  const at = (x) => y[0] + (y[1] - y[0]) * x / w;
  for (let x = 1; x < w - 1; x += 2.6) line(g, shade(WOOD, -.25), .04, x, at(x) + .2, x + 1.4, at(x + 1.4) + .22);
}
/** A loading board on two chains from the roof, `f.chains` tiles long each: where the last liana takes him. */
export function board(g, { w, chains }) {
  for (const [i, x] of [.25, w - .25].entries()) { for (let y = -chains[i]; y < 0; y += .34) { rect(g, '#8d93a3', x - .07, y, .14, .22); rect(g, '#5b6070', x - .025, y + .18, .05, .2); } rect(g, '#5b6070', x - .16, -.1, .32, .4); }
  rect(g, '#8a6040', 0, 0, w, .34); rect(g, '#5e3f2a', 0, .22, w, .12);
  for (let x = .7; x < w - .3; x += .7) rect(g, '#5e3f2a', x, 0, .05, .34);
}

const PLANKS = ['#5e453a', '#573f34', '#654c40'], STUD = 10; // STUD: tiles from one post of the frame to the next
/** The attic's back wall: upright planks from the floor to the roof, and the posts and rails of the house's frame before them. */
export function planking(g, w) {
  const fill = (c, draw) => { g.fillStyle = c; g.beginPath(); draw(); g.fill(); }, high = (x) => Math.max(0, roofAt(x + .5)) + 1;
  PLANKS.forEach((c, k) => fill(c, () => { for (let x = 0; x < w; x++) if ((x * 5 + (x % 7 === 3)) % 3 === k) g.rect(x, -high(x), 1.02, high(x)); }));
  fill('#46322a', () => {
    for (let x = 0; x < w; x++) { g.rect(x, -high(x), .05, high(x)); const cut = 1.5 + rnd(x * 3) * 7; for (let y = cut; y < high(x); y += 8) g.rect(x, -y, 1, .05); } // where one plank ends and the next begins
    for (let x = 0; x < w; x += 2) { const y = .8 + rnd(x + 40) * high(x) * .85, dx = x + .3 + rnd(x + 41) * .4; g.moveTo(dx, -y - .16); g.lineTo(dx + .1, -y); g.lineTo(dx, -y + .16); g.lineTo(dx - .1, -y); } // knots
  });
  for (let x = STUD; x < w; x += STUD) {
    const top = roofAt(x) + .5, arm = Math.min(3, top * .4);
    for (const d of [-1, 1]) poly(g, '#543c30', x + d * .1, -top + arm + 1, x + d * arm, -top - 1, x + d * (arm + .5), -top - 1, x + d * .1, -top + arm + 1.6);
    rect(g, '#5e4436', x - .25, -top, .5, top); rect(g, '#46322a', x + .13, -top, .12, top);
  }
  rect(g, '#5e4436', 0, -.4, w, .4); rect(g, '#46322a', 0, -.08, w, .08);
}

// ---- the maze at the east end
/** A floor of the maze, 0,0 at its left end and upper edge: boards f.thick tiles thick, joists under them, and posts of f.legs tiles where f.posts tells. */
export function joists(g, { w, thick, posts = [], legs = 0 }) {
  for (const x of posts) { rect(g, '#6b4a34', x - .15, .4, .3, legs - .4); for (const d of [-1, 1]) line(g, '#5e3f2a', .14, x, 1.3, x + d * .8, .45); }
  for (let x = .5; x < w - .2; x += 1.5) rect(g, '#5e3f2a', x, thick, .25, .22);
  rect(g, '#8a6040', 0, 0, w, thick); rect(g, '#5e3f2a', 0, thick - .12, w, .12); for (let x = 2.2; x < w - .5; x += 2.2 + rnd(x) * 1.6) rect(g, '#5e3f2a', x, .06, .05, thick - .1); // where one board ends and the next begins
}
/** A wooden packing case to climb on, 0,0 at its lower left corner. */
export function packingCase(g, { w, h }) {
  rect(g, '#8a6040', 0, -h, w, h); for (let y = -h + .5; y < -.1; y += .45) rect(g, '#5e3f2a', .2, y, w - .4, .05);
  line(g, '#6f4b31', .2, .25, -.2, w - .25, -h + .2);
  for (const x of [0, w - .24]) rect(g, '#74503a', x, -h, .24, h); for (const y of [-h, -.24]) rect(g, '#74503a', 0, y, w, .24);
}
/** An iron plate let into a floor of the maze, 0,0 at its left end and upper edge: only the straps that hold it from below. The plate is drawn as every solid level is. */
export function ironPlate(g, { w }) { for (const x of [.15, w - .4]) rect(g, '#5b6070', x, .4, .25, .16); }
/** A shelf of one board on two brackets, 0,0 at the left end of what stands on it. */
export function bracketShelf(g, { w }) {
  for (const x of w > 1.5 ? [.2, w - .75] : [.2]) line(g, '#5b6070', .12, x, .2, x, .9, x + .01, .9, x + .5, .2);
  rect(g, '#8a6040', 0, 0, w, .26); rect(g, '#5e3f2a', 0, .17, w, .09);
}

// ---- the dark at the east end (rooms/attic-plan.js): old portraits of the relatives, whose eyes are all one sees of them until the light is on
/** The painted eyes of a portrait, as wide apart as the ones that eyes() draws, but round and mild. follow: how much they look at him, 0..1, instead of straight ahead. */
const mildEyes = (g, x, y, k, follow = 0, color = '#5a3a22') => place(g, x, y, k, () => { const [lx, ly] = gaze(g, 0, 0); for (const d of [-1, 1]) {
  poly(g, '#fff', d * .1 - .09, -.03, d * .1 - .04, -.09, d * .1 + .04, -.09, d * .1 + .09, -.03, d * .1 + .06, .08, d * .1 - .06, .08);
  poly(g, color, ...ring(8, .045).map((v, i) => v + (i % 2 ? .01 + ly * .025 * follow : d * .1 + lx * .045 * follow))); line(g, '#4a2a1a', .035, d * .02, -.17, d * .1, -.2, d * .19, -.15);
} });
/** The same eyes in the dark: only the whites and the pupils, which follow him. open: 0..1. */
const eyesInDark = (g, open) => { const [lx, ly] = gaze(g, 0, 0); g.scale(1, open); for (const d of [-1, 1]) {
  poly(g, '#e6dcc4', d * .1 - .085, -.025, d * .1 - .04, -.08, d * .1 + .04, -.08, d * .1 + .085, -.025, d * .1 + .055, .07, d * .1 - .055, .07);
  poly(g, '#3a2a20', ...ring(8, .042).map((v, i) => v + (i % 2 ? .003 + ly * .025 : d * .1 + lx * .03)));
} };
const HAIR = '#c9682c', LIT = '#e88a48', SKIN = '#ffcda6', SHADED = '#e9a681'; // the hair and the skin that run in the family
const head = (g, x, y, k) => place(g, x, y, k, () => { poly(g, SHADED, -.3, -.3, 0, -.4, .3, -.3, .33, .12, .2, .42, 0, .5, -.2, .42, -.33, .12); poly(g, SKIN, -.3, -.3, 0, -.4, .06, -.38, .02, .5, -.2, .42, -.33, .12); });
// each: [ground, its eyes as [x, y, size], what is drawn of it on the canvas of painting(), 0,0 the frame's bottom middle]
const RELATIVES = {
  captain: ['#3f5f72', [[0, -1.36, 1.35]], (g) => { // a sea captain with his pipe
    poly(g, '#1f2c4a', -.72, -.2, -.56, -.74, 0, -.9, .56, -.74, .72, -.2); poly(g, '#2f4270', -.72, -.2, -.56, -.74, 0, -.9, -.06, -.2); for (const y of [-.62, -.4]) for (const x of [-.2, .2]) poly(g, '#ffd24a', ...ring(6, .05).map((v, i) => v + (i % 2 ? y : x)));
    head(g, 0, -1.3, 1.05);
    poly(g, HAIR, -.36, -1.3, -.3, -1.08, 0, -1.14, .3, -1.08, .36, -1.3, .42, -.9, .2, -.6, 0, -.5, -.2, -.6, -.42, -.9); poly(g, LIT, -.36, -1.3, -.3, -1.08, 0, -1.14, -.04, -.52, -.2, -.6, -.42, -.9); poly(g, '#8a2f2a', -.1, -1, .1, -1, 0, -.94);
    poly(g, '#f3ede2', -.46, -1.62, -.5, -1.9, -.2, -2.08, .2, -2.08, .5, -1.9, .46, -1.62); poly(g, '#1f2c4a', -.44, -1.6, -.44, -1.72, .44, -1.72, .44, -1.6, .3, -1.52, -.3, -1.52); line(g, '#ffd24a', .04, 0, -1.98, 0, -1.78); line(g, '#ffd24a', .04, -.09, -1.84, 0, -1.77, .09, -1.84);
    line(g, '#5a3420', .06, .08, -.98, .36, -.9); poly(g, '#5a3420', .3, -1.08, .5, -1.08, .47, -.86, .33, -.86);
  }],
  granny: ['#5a3b48', [[0, -1.3, 1.3]], (g) => { // a grandmother with a bun and a lace collar
    poly(g, '#3f2f52', -.66, -.2, -.44, -.74, 0, -.86, .44, -.74, .66, -.2); poly(g, '#58437a', -.66, -.2, -.44, -.74, 0, -.86, -.04, -.2);
    poly(g, '#b9bccb', ...ring(9, .26).map((v, i) => (i % 2 ? v - 1.92 : v))); poly(g, '#dfe2ec', ...ring(8, .17).map((v, i) => (i % 2 ? v - 1.96 : v - .05)));
    poly(g, '#b9bccb', -.4, -1.1, -.46, -1.5, -.24, -1.78, .24, -1.78, .46, -1.5, .4, -1.1); poly(g, '#dfe2ec', -.4, -1.1, -.46, -1.5, -.24, -1.78, 0, -1.78, -.02, -1.1); head(g, 0, -1.2, .95);
    for (let i = -3; i <= 3; i++) poly(g, '#f6efe0', i * .12 - .08, -.84, i * .12 + .08, -.84, i * .12, -.64); poly(g, '#2fa89a', 0, -.82, .07, -.74, 0, -.64, -.07, -.74);
    poly(g, '#d8323f', -.1, -.94, 0, -.97, .1, -.94, 0, -.89); for (const d of [-1, 1]) { poly(g, '#f08c7c', d * .16, -1.12, d * .26, -1.14, d * .22, -1.02); g.strokeStyle = '#d9b45a'; g.lineWidth = .03; g.beginPath(); g.arc(d * .14, -1.29, .14, 0, 7); g.stroke(); }
  }],
  strongman: ['#6a4a2c', [[0, -1.5, 1.2]], (g) => { // an uncle from the circus
    for (const d of [-1, 1]) { poly(g, d < 0 ? SKIN : SHADED, d * .2, -.98, d * .62, -.92, d * .78, -.5, d * .74, -.2, d * .44, -.2, d * .4, -.6); }
    poly(g, '#c8323f', -.42, -.2, -.44, -.8, -.24, -1, 0, -.82, .24, -1, .44, -.8, .42, -.2); for (const y of [-.72, -.5, -.3]) rect(g, '#f3ede2', -.43, y, .86, .08);
    head(g, 0, -1.42, .92); poly(g, '#ffe6cf', -.18, -1.72, -.04, -1.76, -.08, -1.64);
    for (const d of [-1, 1]) { poly(g, d < 0 ? LIT : HAIR, 0, -1.3, d * .2, -1.32, d * .42, -1.2, d * .56, -1.38, d * .52, -1.1, d * .26, -1.1, 0, -1.2); poly(g, HAIR, d * .26, -1.56, d * .34, -1.5, d * .33, -1.3, d * .26, -1.36); }
  }],
  twins: ['#3f5a52', [[-.34, -1.24, .95], [.34, -1.24, .95]], (g) => { // two sisters
    for (const [x, c, lit] of [[-.34, '#2f6fa0', '#4a90c4'], [.34, '#a8283c', '#cf4458']]) {
      poly(g, c, x - .38, -.2, x - .24, -.78, x + .24, -.78, x + .38, -.2); poly(g, lit, x - .38, -.2, x - .24, -.78, x, -.78, x - .04, -.2); poly(g, '#f6efe0', x - .18, -.84, x + .18, -.84, x + .08, -.68, x, -.76, x - .08, -.68);
      for (const d of [-1, 1]) { poly(g, d < 0 ? LIT : HAIR, x + d * .2, -1.3, x + d * .33, -1.24, x + d * .34, -.8, x + d * .24, -.7, x + d * .2, -.84); rect(g, '#ffd24a', x + d * .27 - .06, -.86, .12, .06); }
      head(g, x, -1.2, .72); poly(g, HAIR, x - .25, -1.32, x - .24, -1.56, x, -1.68, x + .24, -1.56, x + .25, -1.32, x + .12, -1.42, x, -1.36, x - .12, -1.42); poly(g, LIT, x - .25, -1.32, x - .24, -1.56, x, -1.68, x, -1.36, x - .12, -1.42);
      line(g, '#a8453a', .03, x - .07, -1, x, -.97, x + .07, -1);
    }
  }],
  baby: ['#4a5a7a', [[0, -1.12, 1.35]], (g) => { // the smallest, in a bonnet
    poly(g, '#d9cfe6', -.6, -.2, -.42, -.62, 0, -.74, .42, -.62, .6, -.2); poly(g, '#f3ecfa', -.6, -.2, -.42, -.62, 0, -.74, -.04, -.2);
    poly(g, '#d9cfe6', ...ring(11, .56).map((v, i) => (i % 2 ? v - 1.12 : v))); poly(g, '#f3ecfa', ...ring(10, .47).map((v, i) => (i % 2 ? v - 1.16 : v - .04))); head(g, 0, -1.12, 1.12);
    poly(g, HAIR, -.08, -1.54, .02, -1.68, .1, -1.52, .04, -1.42); for (const d of [-1, 1]) { poly(g, '#f08c7c', d * .2, -.96, d * .3, -.98, d * .25, -.84); poly(g, '#ff93bf', 0, -.56, d * .24, -.68, d * .24, -.46); }
    poly(g, '#7fd0e0', ...ring(8, .11).map((v, i) => (i % 2 ? v - .84 : v))); poly(g, '#ffd24a', ...ring(8, .05).map((v, i) => (i % 2 ? v - .84 : v)));
  }],
};
/** A relative's portrait, 0,0 the middle of its frame's lower edge. In the dark it is only a black shape on the wall. */
export function relative(g, { who, at, size, lean = 0 }, t, done, state) {
  const [ground, looks, draw] = RELATIVES[who], k = lightOf(state, t), follow = followOf(state, at, t);
  place(g, 0, 0, size, () => {
    if (k < .5) { rect(g, '#1a1412', -.95, -2.4, 1.9, 2.4); return; }
    greyed(.12, () => { painting(g, (q) => { rect(q, ground, -.75, -2.2, 1.5, 2); draw(q); for (const [x, y, s] of looks) mildEyes(q, x, y, s, follow); }); });
  }, lean);
}
/** A bare bulb on its cord, f.long tiles under what it hangs from, where 0,0 is. shines: how much it does, 0..1. */
export function bulb(g, { long, shines = lightOf }, t, done, state) {
  const on = shines(state, t) > .5; line(g, '#1a1412', .05, 0, 0, 0, long);
  greyed(0, () => { rect(g, '#6b6478', -.08, long, .16, .14); if (on) { g.globalAlpha *= .3; poly(g, '#ffe08a', ...ring(12, .42).map((v, i) => (i % 2 ? v + long + .3 : v))); g.globalAlpha /= .3; } poly(g, on ? '#fff6d0' : '#4a4652', ...ring(9, .17).map((v, i) => (i % 2 ? v + long + .3 : v))); });
}
/** The lever that turns the light on and off, 0,0 on the floor under it. */
export function lever(g, f, t, done, state) {
  const on = !!state?.lit; greyed(.1, () => {
    line(g, '#1a1412', .05, 0, -1.6, 0, -2.6); rect(g, '#3b4350', -.24, -1.62, .48, .66); rect(g, '#66707e', -.24, -1.62, .48, .07); rect(g, '#1a1412', -.05, -1.5, .1, .42);
    line(g, '#c9ced8', .08, 0, -1.29, 0, on ? -1.52 : -1.06); poly(g, on ? '#5fd06a' : '#e2403a', ...ring(8, .1).map((v, i) => (i % 2 ? v + (on ? -1.56 : -1.02) : v)));
  });
}
const PX = 16, sheet = typeof document === 'undefined' ? null : document.createElement('canvas'); // PX: points of the sheet to a tile, plenty for what is all soft
const LIGHT = [[0, 1], [.45, 1], [.7, .72], [.88, .25], [1, 0]]; // as in dark.js: how much light there is at each part of the way to its edge
const GLIMPSE = .75; // how much of the trash is seen through the dark
const lightAt = (k) => { const i = LIGHT.findIndex(([at]) => at >= k); if (i < 1) return i ? 0 : 1; const [a, from] = LIGHT[i - 1], [b, to] = LIGHT[i]; return from + (to - from) * (k - a) / (b - a); };
/** The dark over the east end, as black as that of the sewer and he sees as far in it as there without a lantern. In it the eyes of the
 *  portraits open now and then, each pair at times of its own, and shut as he comes to them, and the trash is seen through it. With the light on there is only a warm glow round the bulbs.
 *  list: PORTRAITS; every, open: seconds from one opening of a pair to the next on the average, and how long it stays open. */
export const darkness = (list, bulbs, every, open) => (g, { w, h }, t, state) => {
  const k = 1 - lightOf(state, t), all = g.globalAlpha;
  if (k < 1) for (const [x, long] of bulbs) { const y = long - roofAt(x), glow = g.createRadialGradient(x, y, 0, x, y, 5); glow.addColorStop(0, '#ffd98a50'); glow.addColorStop(1, '#ffd98a00'); g.globalAlpha = all * (1 - k); g.fillStyle = glow; g.fillRect(x - 5, y - 5, 10, 10); }
  g.globalAlpha = all; if (k <= 0 || !sheet) return;
  const { own, black } = TUNE.dark, { from, soft } = DARK, wide = w - from, high = Math.ceil(roofAt(from)) + 2, d = sheet.getContext('2d');
  if (sheet.width !== wide * PX || sheet.height !== high * PX) { sheet.width = wide * PX; sheet.height = high * PX; }
  d.setTransform(1, 0, 0, 1, 0, 0); d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, sheet.width, sheet.height); d.setTransform(PX, 0, 0, PX, -from * PX, high * PX);
  const shade = d.createLinearGradient(from, 0, from + soft, 0); shade.addColorStop(0, '#04060a00'); shade.addColorStop(1, '#04060a'); d.fillStyle = shade; d.fillRect(from, -high, wide, high);
  if (state) { const x = state.x, y = -state.up - .8, hole = d.createRadialGradient(x, y, 0, x, y, own); for (const [at, a] of LIGHT) hole.addColorStop(at, `rgba(0,0,0,${a})`); d.globalCompositeOperation = 'destination-out'; d.fillStyle = hole; d.fillRect(x - own, y - own, own * 2, own * 2); }
  g.globalAlpha = all * black * k; g.drawImage(sheet, from, -high, wide, high);
  const q = trashInDark(), up = q && FLOORS.attic - q.y;
  if (q && !state?.got) { g.globalAlpha = all * k * GLIMPSE * (state ? 1 - lightAt(Math.hypot(q.x - state.x, up + .3 - state.up - .8) / own) : 1); trashPiece(g, q.x, -up, 1, q.kind, t, q.n, q.look); }
  g.globalAlpha = all * k * .9;
  list.forEach(({ who, x, up, size, lean = 0 }, i) => RELATIVES[who][1].forEach(([ex, ey, s], j) => {
    const n = Math.floor(t / every + i * .37 + j * .06), at = (t / every + i * .37 + j * .06 - n) * every - rnd(n * 7 + i * 3 + j) * Math.max(0, every - open), near = state ? Math.abs(state.x - x) : 9;
    const wink = Math.abs(at - open * .6) < .09 ? .15 : 1, wake = Math.max(0, Math.min(1, at / .5, (open - at) / .2)) * wink * Math.max(0, Math.min(1, (near - 1.5) / .4)); if (wake <= 0) return;
    place(g, x, -up, size, () => place(g, ex, ey, s, () => greyed(0, () => eyesInDark(g, wake))), lean);
  }));
  g.globalAlpha = all;
};

// ---- the dark maze at the west end (rooms/attic-plan.js)
/** A switch with a clockwork: 0,0 on the floor under it. Its button glows, and the hand goes round its dial as its lamp burns. */
export function timerSwitch(g, { n, last }, t, done, state) {
  greyed(0, () => {
    line(g, '#1a1412', .05, 0, -1.7, 0, -2.4); rect(g, '#3b4350', -.27, -1.72, .54, .82); rect(g, '#66707e', -.27, -1.72, .54, .07); const left = Math.max(0, 1 - (t - (state?.at[n] ?? -99)) / last), a = -Math.PI / 2 + left * Math.PI * 2;
    poly(g, '#e9e2cf', ...ring(12, .17).map((v, i) => (i % 2 ? v - 1.42 : v))); line(g, '#c8323f', .05, 0, -1.42, Math.cos(a) * .14, -1.42 + Math.sin(a) * .14); button(g, 0, -1.08, left);
  });
}
const button = (g, x, y, left) => poly(g, left ? '#8dff9a' : '#ffb347', ...ring(8, .085).map((v, i) => v + (i % 2 ? y : x)));
const westSheet = typeof document === 'undefined' ? null : document.createElement('canvas');
/** The dark of the maze, as black as at the east end. Seen in it are what is round him, what the lamps shine on, the buttons of the switches, the trash and the eyes of those who live there.
 *  timers: TIMERS; lamps: how much each shines, (state, t) => 0..1; lurkers: [(t, state) => where one is, which of eyesIn it has]. */
export const mazeDark = (timers, lamps, lurkers) => (g, size, t, state) => {
  const { from, soft } = WEST, all = g.globalAlpha, { own, black } = TUNE.dark, high = Math.ceil(roofAt(from)) + 2, shine = lamps.map((lamp) => lamp(state, t));
  timers.forEach(({ lamp: [x, up, far] }, i) => { if (!shine[i]) return; const glow = g.createRadialGradient(x, -up, 0, x, -up, far * .6); glow.addColorStop(0, '#ffd98a48'); glow.addColorStop(1, '#ffd98a00'); g.globalAlpha = all * shine[i]; g.fillStyle = glow; g.fillRect(x - far, -up - far, far * 2, far * 2); });
  g.globalAlpha = all; if (!westSheet) return;
  const d = westSheet.getContext('2d'), eye = state && { x: state.x, up: state.up + .8 };
  if (westSheet.width !== from * PX || westSheet.height !== high * PX) { westSheet.width = from * PX; westSheet.height = high * PX; }
  d.setTransform(1, 0, 0, 1, 0, 0); d.globalAlpha = 1; d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, westSheet.width, westSheet.height); d.setTransform(PX, 0, 0, PX, 0, high * PX);
  const dusk = d.createLinearGradient(from, 0, from - soft, 0); dusk.addColorStop(0, '#04060a00'); dusk.addColorStop(1, '#04060a'); d.fillStyle = dusk; d.fillRect(0, -high, from, high);
  d.globalCompositeOperation = 'destination-out';
  const hole = (x, up, r, k) => { const c = d.createRadialGradient(x, -up, 0, x, -up, r); for (const [at, a] of LIGHT) c.addColorStop(at, `rgba(0,0,0,${a * k})`); d.fillStyle = c; d.fillRect(x - r, -up - r, r * 2, r * 2); };
  timers.forEach(({ lamp: [x, up, far] }, i) => { if (shine[i]) hole(x, up, far, shine[i]); }); if (eye) hole(eye.x, eye.up, own, 1);
  if (state && timers.some(({ at: [x, up] }) => Math.abs(x - state.x) < .6 && Math.abs(up - state.up) < .1)) hole(state.x, state.up + 2.9, 1.5, 1); // the arrow over his head at a switch
  g.globalAlpha = all * black; g.drawImage(westSheet, 0, -high, from, high);
  /** How dark it is at a place, 0..1. */
  const darkAt = (x, up) => Math.max(0, Math.min(1, (from - x) / soft)) * timers.reduce((k, { lamp: [lx, lup, far] }, i) => k * (1 - shine[i] * lightAt(Math.hypot(x - lx, up - lup) / far)), eye ? 1 - lightAt(Math.hypot(x - eye.x, up - eye.up) / own) : 1);
  for (const q of westTrash()) { const up = FLOORS.attic - q.y; if (state?.got.includes(q.id)) continue; g.globalAlpha = all * GLIMPSE * darkAt(q.x, up + .3); trashPiece(g, q.x, -up, 1, q.kind, t, q.n, q.look); }
  timers.forEach(({ at: [x, up] }, i) => {
    const y = -up - 1.08, r = .9 + Math.sin(t * 3 + i) * .12, c = shine[i] ? '#8dff9a' : '#ffb347', glow = g.createRadialGradient(x, y, 0, x, y, r); glow.addColorStop(0, `${c}90`); glow.addColorStop(1, `${c}00`);
    g.globalAlpha = all * Math.max(.35, darkAt(x, up + 1.08)); g.fillStyle = glow; g.fillRect(x - r, y - r, r * 2, r * 2); greyed(0, () => button(g, x, y, shine[i]));
  });
  if (state?.calm === undefined) for (const [at, look] of lurkers) { const [x, up, k, open] = look(at(t, state)); g.globalAlpha = all * darkAt(x, up); if (open) place(g, x, -up, k, () => greyed(0, () => eyes(g, [0, 0], open))); }
  g.globalAlpha = all;
};

// ---- the storeroom (rooms/attic-plan.js)
const carton = (g, x, y, w, h, c) => { rect(g, c, x, y - h, w, h); rect(g, shade(c, .2), x, y - h, w, .1); rect(g, shade(c, -.25), x + w * .42, y - h, w * .16, h); };
const crate = (g, x, y, w, h) => place(g, x, y, 1, () => packingCase(g, { w, h }));
const suitcase = (g, x, y, w, h, c) => { line(g, '#4a382c', .07, x + w / 2 - .2, y - h, x + w / 2 - .14, y - h - .14, x + w / 2 + .14, y - h - .14, x + w / 2 + .2, y - h); rect(g, c, x, y - h, w, h); rect(g, shade(c, .2), x, y - h, w, .1); for (const d of [.18, w - .28]) rect(g, shade(c, -.35), x + d, y - h, .1, h); };
/** Piles of what has been put away there. Each is drawn from 0,0 on the floor under its west end. */
const STORED = {
  crates: (g) => { crate(g, 0, 0, 1.4, 1.2); crate(g, 1.45, 0, 1.2, 1); crate(g, .3, -1.2, 1.1, .95); carton(g, 1.6, -1, .8, .5, '#9a7a48'); },
  cartons: (g) => { carton(g, 0, 0, 1.3, .9, '#a8844a'); carton(g, 1.35, 0, 1, .75, '#927344'); carton(g, .15, -.9, .95, .65, '#b38f55'); carton(g, 1.2, -.75, .85, .55, '#a8844a'); carton(g, .4, -1.55, .7, .45, '#927344'); },
  suitcases: (g) => { suitcase(g, 0, 0, 1.5, .65, '#7f5a44'); suitcase(g, .15, -.65, 1.2, .5, '#566f74'); suitcase(g, .3, -1.15, .95, .42, '#8a5555'); },
  carpets: (g) => { [['#8a5555', .1, .75], ['#566f74', .5, 1.05], ['#94804f', .95, 1.3]].forEach(([c, x, to], i) => { const y = -2.3 + i * .25; line(g, c, .36, x, -.18, to, y); line(g, shade(c, .25), .1, x - .08, -.2, to - .08, y); }); },
  barrels: (g) => { for (const [x, y] of [[0, 0], [1.05, 0]]) { poly(g, '#76513a', x + .1, y, x, y - .35, x, y - .75, x + .1, y - 1.1, x + .85, y - 1.1, x + .95, y - .75, x + .95, y - .35, x + .85, y); for (const d of [.22, .8]) rect(g, '#555a66', x + .02, y - d - .1, .91, .1); } carton(g, .5, -1.1, .95, .6, '#a8844a'); },
  sacks: (g) => { for (const [x, y, c] of [[0, 0, '#94866a'], [.95, 0, '#857759'], [.5, -.62, '#a09273']]) { poly(g, c, x, y, x - .04, y - .4, x + .3, y - .7, x + .72, y - .7, x + 1.02, y - .4, x + .98, y); poly(g, shade(c, -.25), x + .32, y - .66, x + .24, y - .86, x + .78, y - .86, x + .7, y - .66); } },
  tins: (g) => { for (const [x, y, c] of [[0, 0, '#5f7f7a'], [.55, 0, '#8a5555'], [1.1, 0, '#94804f'], [.28, -.55, '#76688a'], [.83, -.55, '#5f7f7a']]) { rect(g, '#9a9a98', x, y - .5, .5, .5); rect(g, c, x, y - .4, .5, .28); rect(g, '#b8b8b4', x - .02, y - .52, .54, .07); } },
};
export const stored = (g, { what }) => STORED[what](g);
