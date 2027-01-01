// bedroom: the furniture drawn for it, and the goldfish bowl
import { THINGS_GREY, greyed, line, place, poly, rect, shade } from '../props.js';
import { BED, CHEST, GLASS, GOLD, STAND, WALNUT, disc, slab } from '../rooms/bedroom-plan.js';

const CREAM = '#efe5d2', PLUM = '#7b4a78', TEAL = '#4f8a8f', ROSE = '#c9808c';
function board(g, w) {
  for (const x of [.3, w - .42]) { poly(g, shade(GOLD, -.35), x, .15, x + .12, .15, x + .12, .5, x + .04, .62); }
  slab(g, WALNUT, 0, 0, w, .18, .05); rect(g, GOLD, .05, .13, w - .1, .04);
}
// ---- the four-poster. Its springs feel him land, and not when he comes up through them:
// the mind is where and when he did and how hard, 0..1, by the height `peak` he fell from
const TREMBLE = 1.3, FULL = 3;
export const sprung = (mind, him, t) => {
  const near = him.x > BED.x - .4 && him.x < BED.x + BED.w + .4 && him.up > BED.up - .01;
  if (near && him.up < BED.up + .01) return mind?.on ? mind : { hit: t, x: him.x, hard: Math.sqrt(Math.min(1, Math.max(.05, ((mind?.peak ?? BED.up) - BED.up) / FULL))), on: true };
  if (near) return { ...mind, on: false, peak: Math.max(mind?.on ? 0 : mind?.peak ?? 0, him.up) };
  return mind && t - mind.hit < TREMBLE ? { ...mind, on: false, peak: undefined } : undefined;
};
const TOP = -BED.up;
/** What hangs behind the mattress. */
function backCurtain(g, w, h) { rect(g, '#4b2c48', .2, -h + .2, w - .4, h - 1.1); for (let x = .3; x < w - .3; x += .55) poly(g, '#5b3757', x, -h + .2, x + .27, -h + .2, x + .22, -1.1, x + .05, -1.1); }
/** The mattress, the quilt and the pillow. sag(x): how far the top has given way at x; hop: how high the pillow flies. */
function bedding(g, w, sag = () => 0, hop = 0, pillow = true) {
  const n = 24, edge = (from, to, up) => Array.from({ length: n + 1 }, (_, i) => { const x = from + (to - from) * i / n; return [x, up + sag(x)]; });
  poly(g, CREAM, ...edge(.2, w - .2, TOP + .03).flat(), w - .2, -1.02, .2, -1.02);
  poly(g, PLUM, ...edge(1.7, w - .18, TOP).flat(), w - .18, -.9, 1.7, -.9);
  poly(g, shade(PLUM, .3), ...edge(1.7, w - .18, TOP).flat(), ...edge(1.7, w - .18, TOP + .13).reverse().flat());
  for (let x = 2.05; x < w - .4; x += .62) { const y = -1.24 + sag(x) * .5; poly(g, shade(PLUM, .45), x, y - .14, x + .12, y, x, y + .14, x - .12, y); }
  poly(g, ROSE, ...edge(1.62, 1.95, TOP - .02).flat(), 1.95, -.9, 1.62, -.9);
  if (pillow) place(g, 1.2, TOP + .02 + sag(1.2) - hop, 1, () => { poly(g, '#ffffff', -.45, 0, -.5, -.32, -.1, -.44, .42, -.32, .5, 0); poly(g, '#cfc5bd', 0, 0, .2, -.38, .42, -.32, .5, 0); }, hop * .5);
  slab(g, WALNUT, .1, -1.12, w - .2, .22, .05);
}
const heldAt = (x) => Math.min(1, Math.max(0, x - .1) / .5, Math.max(0, BED.w - .1 - x) / .5);
/** The bed while it trembles: the renderer's light edge of the level is straight, so all
 *  that moves is drawn over it here, with an edge that bends. At rest nothing is drawn. */
export const tremblingAt = (t, mind) => ({ x: BED.x, up: 0, w: .1, h: .1, safe: true, s: mind?.hit === undefined ? 99 : t - mind.hit, at: (mind?.x ?? 0) - BED.x, hard: mind?.hard ?? 0 });
export function trembling(g, { s, at, hard }) {
  if (s >= TREMBLE) return;
  const { w } = BED, dip = .62 * hard * Math.min(1, s / .04) * Math.exp(-3 * s) * Math.cos(s * 13) * Math.min(1, (TREMBLE - s) / .3);
  softTop(g, (x) => dip * Math.max(0, 1 - Math.abs(x - at) / 2.6) ** 1.4, Math.max(0, Math.sin(Math.min(1, s / .55) * Math.PI)) * .45 * hard); // it bends most where he landed
}
/** The top of the bed over the straight one, bent: `give(x)` says how far down it is at x of the bed, and `hop` how high the pillow is. Both of its ends are held. */
export function softTop(g, give, hop = 0) {
  const { w, roof } = BED, sag = (x) => give(x) * heldAt(x);
  g.save(); g.beginPath(); g.rect(.26, TOP - 1.1, w - .52, 1.97); g.clip();
  greyed(THINGS_GREY, () => { g.save(); g.beginPath(); g.rect(0, TOP - .02, w, .7); g.clip(); backCurtain(g, w, roof); g.restore(); bedding(g, w, sag, hop); });
  const n = 30, curve = (up) => Array.from({ length: n + 1 }, (_, i) => { const x = .1 + (w - .2) * i / n; return [x, TOP + sag(x) + up]; });
  poly(g, '#0c0a12a0', ...curve(.1).flat(), ...curve(.17).reverse().flat()); poly(g, '#f6e7c4', ...curve(0).flat(), ...curve(.1).reverse().flat());
  g.restore();
}
export function fourPoster(g, { w, h }, t, done, mind) {
  backCurtain(g, w, h); rect(g, '#150f1c', .15, -1.1, w - .3, 1.1);
  // headboard, padded and buttoned
  poly(g, WALNUT, .15, TOP + .3, .15, -3.3, .5, -3.7, .85, -3.3, .85, TOP + .3); poly(g, ROSE, .28, TOP, .28, -3.2, .5, -3.42, .72, -3.2, .72, TOP); for (const y of [-2.9, -2.4, -1.98]) disc(g, GOLD, .5, y, .05, 6);
  bedding(g, w, undefined, 0, !(mind && t - mind.hit < TREMBLE)); // in the air the pillow is drawn by trembling()
  // springs peep out below the frame
  for (let x = .5; x < w - .3; x += .5) poly(g, x % 1 ? '#d9b45a' : '#c09a44', x - .25, -.9, x + .25, -.9, x, -.72);
  // posts turned on a lathe, and the roof
  for (const x of [0, w - .26]) {
    slab(g, WALNUT, x, -h + .1, .26, h - .1, .06); for (const y of [-.2, -1.35, -2.6, -4.6]) slab(g, shade(WALNUT, .15), x - .06, y, .38, .16, .04);
    const d = x ? -1 : 1; place(g, x + .13, 0, 1, () => { poly(g, ROSE, .06, -h + .3, .52, -h + .3, .34, -4.4, .14, -3.4, .3, -2.1, .06, -2.1); poly(g, shade(ROSE, -.25), .3, -h + .3, .52, -h + .3, .34, -4.4, .14, -3.4); rect(g, GOLD, .02, -3.5, .22, .14); }, 0, d);
  }
  slab(g, WALNUT, -.15, -h, w + .3, .3, .06); rect(g, GOLD, -.1, -h + .22, w + .2, .07);
  for (const x of [-.02, w + .02]) { poly(g, GOLD, x - .12, -h, x + .12, -h, x, -h - .42); disc(g, shade(GOLD, .2), x, -h - .42, .11, 7); }
}
// ---- the bedside table: the glass stands on it, its teeth are in enemies/
export function bedside(g, { w, h }) {
  for (const x of [.08, w - .2]) slab(g, shade(WALNUT, -.15), x, -.4, .12, .4, .03);
  slab(g, WALNUT, .04, -h + .1, w - .08, h - .45, .05);
  for (const y of [-h + .28, -h + .85]) { slab(g, shade(WALNUT, .14), .16, y, w - .32, .47, .05); disc(g, GOLD, w / 2, y + .24, .07, 7); }
  slab(g, shade(WALNUT, .25), -.06, -h, w + .12, .13, .04);
  const x = GLASS.x - STAND.x, y = -h; poly(g, '#dff1f63c', x - .47, y - GLASS.high, x + .47, y - GLASS.high, x + .36, y, x - .36, y); rect(g, '#dff1f6', x - .36, y - .05, .72, .05); rect(g, '#dff1f6', x - .48, y - GLASS.high - .02, .96, .04);
}
// ---- the chest of drawers, bow-fronted, with a lace cloth for the bowl
export function chest(g, { w, h }) {
  for (const x of [.1, w - .34]) poly(g, shade(WALNUT, -.2), x, -.3, x + .24, -.3, x + .17, 0, x + .07, 0);
  slab(g, WALNUT, 0, -h + .1, w, h - .36, .07);
  for (const y of [-h + .3, -h + .94, -h + 1.58]) {
    slab(g, shade(WALNUT, .16), .16, y, w - .32, .54, .06); poly(g, shade(WALNUT, .28), .22, y + .06, w * .45, y + .06, w * .32, y + .48, .22, y + .48);
    for (const x of [.62, w - .62]) { disc(g, GOLD, x, y + .2, .07, 7); line(g, GOLD, .04, x - .12, y + .22, x - .08, y + .34, x + .08, y + .34, x + .12, y + .22); }
  }
  { // a stocking caught in the middle drawer
    const y = -h + .94;
    poly(g, ROSE, w - 1.2, y + .46, w - .95, y + .46, w - .98, y + .95, w - .74, y + 1.1, w - .8, y + 1.24, w - 1.2, y + 1.06); rect(g, CREAM, w - 1.2, y + .6, .24, .08);
  }
  slab(g, shade(WALNUT, .3), -.1, -h, w + .2, .14, .04);
  for (let i = 0; i < 5; i++) poly(g, CREAM, .3 + i * .28, -h, .58 + i * .28, -h, .44 + i * .28, -h + .26);
}
/** The goldfish in its bowl on the chest. When he has the bowl, a ring of water is left. */
export function bowl(g, t, got) {
  const y = -CHEST.up;
  if (got) { disc(g, '#8fd0ea90', 0, y - .01, .36, 10, .14); return; }
  g.translate(0, y);
  poly(g, '#bfeaff70', -.36, 0, -.62, -.3, -.66, -.62, -.42, -1, .42, -1, .66, -.62, .62, -.3, .36, 0);
  poly(g, '#3fb4ee', -.34, -.04, -.58, -.31, -.6, -.62, -.52, -.76, .52, -.76, .6, -.62, .58, -.31, .34, -.04); poly(g, '#8adcff', -.52, -.76 + Math.sin(t * 2) * .015, 0, -.79, .52, -.76 - Math.sin(t * 2) * .015, .5, -.69, -.5, -.69);
  for (const [x, c] of [[-.22, '#ffce4a'], [-.08, '#ff8fb0'], [.07, '#ffffff'], [.2, '#ffce4a']]) disc(g, c, x, -.08, .075, 6);
  line(g, '#2fa860', .05, -.36, -.1, -.4 + Math.sin(t * 1.6) * .03, -.3, -.34 + Math.sin(t * 1.6) * .06, -.52);
  const a = t * .9, x = Math.sin(a) * .24, dir = Math.cos(a) < 0 ? -1 : 1, tail = Math.sin(t * 9) * .07;
  place(g, x, -.42 + Math.sin(t * 1.7) * .06, 1, () => {
    poly(g, '#ff5a1e', -.12, 0, -.34, -.16 + tail, -.28, 0, -.34, .16 + tail); poly(g, '#ff8a1e', -.16, 0, -.02, -.15, .14, -.11, .23, 0, .12, .11, -.03, .13); poly(g, '#ffc04a', -.1, .03, .14, .03, .1, .1, -.03, .13); poly(g, '#ff5a1e', -.04, -.13, .06, -.23, .1, -.12);
    disc(g, '#ffffff', .12, -.03, .05, 7); disc(g, '#1a1018', .135, -.03, .025, 6);
  }, 0, dir);
  const b = (t * .5) % 1; disc(g, '#ffffffc0', x + dir * .28, -.42 - b * .32, .03, 6);
  poly(g, '#ffffffa0', -.5, -.35, -.53, -.6, -.4, -.88, -.35, -.86, -.45, -.6, -.42, -.36); slab(g, '#e6f8ff', -.46, -1.05, .92, .08, .02);
}
// ---- the armchair by the wall, wings and all
export function armchair(g, { w, h }) {
  const c = TEAL;
  for (const x of [.3, w - .46]) poly(g, WALNUT, x, -.3, x + .18, -.3, x + .13, 0, x + .05, 0);
  poly(g, shade(c, -.2), .15, -.3, .08, -h + .35, .4, -h, w - .4, -h, w - .08, -h + .35, w - .15, -.3); poly(g, c, .35, -.6, .34, -h + .42, .56, -h + .14, w - .56, -h + .14, w - .34, -h + .42, w - .35, -.6); poly(g, shade(c, .2), .35, -1.1, .34, -h + .42, .56, -h + .14, w * .48, -h + .14, w * .4, -1.1);
  for (const [x, y] of [[.75, 2.1], [w / 2, 2.1], [w - .75, 2.1], [.92, 1.65], [w - .92, 1.65]]) disc(g, GOLD, x, -y, .055, 6);
  slab(g, shade(c, .12), .3, -1.15, w - .6, .42, .08); slab(g, shade(c, -.1), .2, -.75, w - .4, .5, .05); for (let x = .3; x < w - .3; x += .2) disc(g, GOLD, x, -.32, .03, 5);
  for (const x of [0, w - .46]) { slab(g, c, x + .04, -1.3, .38, 1.04, .06); disc(g, shade(c, .18), x + .23, -1.36, .25, 9); disc(g, shade(c, -.2), x + .23, -1.36, .12, 8); }
  slab(g, shade(c, .3), .36, -h, w - .72, .12, .03);
  // a crocheted throw over one arm
  poly(g, CREAM, w - .5, -1.62, w + .02, -1.6, w + .06, -.7, w - .5, -.78); for (const y of [-1.4, -1.15, -.92]) line(g, ROSE, .06, w - .5, y - .02, w + .03, y);
}
// ---- the window, its curtains tied back
export function gardenWindow(g, { w, h }) {
  slab(g, CREAM, 0, -h, w, h, .07); rect(g, '#1f2c50', .16, -h + .16, w - .32, h - .32); poly(g, '#2d3f70', .16, -h + .16, w * .75, -h + .16, .16, -h * .3);
  disc(g, '#fbeeb8', w * .6, -h * .7, .34, 14); poly(g, '#18213c', .16, -.16, .16, -.9, .6, -1.25, 1, -.85, 1.5, -1.1, w - .16, -.7, w - .16, -.16);
  for (const [x, y] of [[.25, .8], [.4, .55], [.82, .5], [.3, .4]]) rect(g, '#fbeeb8', w * x, -h * y, .05, .05);
  rect(g, CREAM, w / 2 - .05, -h, .1, h); rect(g, CREAM, 0, -h * .52, w, .1); slab(g, CREAM, -.15, -.05, w + .3, .16, .04);
  for (const d of [0, 1]) place(g, d * w, 0, 1, () => { poly(g, ROSE, -.28, -h - .1, .62, -h - .1, .34, -h * .5, 0, -1, .16, .2, -.28, .2); poly(g, shade(ROSE, -.25), .2, -h - .1, .62, -h - .1, .34, -h * .5, 0, -1); rect(g, GOLD, -.3, -1.1, .4, .12); }, 0, d ? -1 : 1);
  slab(g, WALNUT, -.45, -h - .2, w + .9, .12, .03); for (const x of [-.5, w + .5]) disc(g, GOLD, x, -h - .14, .13, 8);
}
/** A striped hatbox, its lid 0.6 up. */
function hatbox(g, x, y, w, h, c) { slab(g, c, x, y - h, w, h, .04); for (let i = .1; i < w - .1; i += .24) rect(g, shade(c, .4), x + i, y - h + .1, .09, h - .1); slab(g, shade(c, -.2), x - .05, y - h - .02, w + .1, .16, .03); line(g, GOLD, .04, x + w / 2 - .12, y - h - .12, x + w / 2, y - h - .03, x + w / 2 + .12, y - h - .12); }
export function hatShelf(g, { w }) { board(g, w); hatbox(g, .15, 0, .95, .5, ROSE); hatbox(g, .28, -.5, .7, .38, TEAL); }
/** Bare, so that the trash on it stands out. */
export function wallShelf(g, { w }) { board(g, w); }
/** An alarm clock and a pile of books. */
export function clockShelf(g, { w }) {
  board(g, w); [[.8, PLUM], [.7, TEAL], [.76, GOLD]].forEach(([bw, c], i) => slab(g, c, w - .15 - bw + i * .03, -.17 - i * .17, bw, .17, .03));
  place(g, w - .55, -.9, 1, () => { for (const d of [-1, 1]) { line(g, GOLD, .06, d * .15, .24, d * .25, .4); disc(g, GOLD, d * .19, -.3, .13, 8); } disc(g, ROSE, 0, 0, .33, 12); disc(g, CREAM, 0, 0, .25, 12); line(g, '#2a1d2a', .04, .1, -.1, 0, 0, 0, -.18); });
}
export function standingLamp(g, { h }) {
  poly(g, '#ffe9a81c', -.7, -h + 1, .7, -h + 1, 1.6, 0, -1.6, 0); poly(g, WALNUT, -.36, 0, -.1, -.16, .1, -.16, .36, 0); slab(g, WALNUT, -.05, -h + .9, .1, h - .95, .02);
  poly(g, ROSE, -.36, -h, .36, -h, .72, -h + 1, -.72, -h + 1); poly(g, shade(ROSE, .3), -.36, -h, -.08, -h, -.16, -h + 1, -.72, -h + 1); rect(g, GOLD, -.74, -h + .96, 1.48, .08); for (let x = -.66; x < .7; x += .19) rect(g, GOLD, x, -h + 1.04, .05, .13);
}
