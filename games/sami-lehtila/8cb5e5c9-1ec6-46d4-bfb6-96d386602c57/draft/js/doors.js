// Doors, hatches and other things in the way: what opens each and how it looks.
// Where they stand is in house.js. A gate opens by touch: `item` from either side
// once he has it, `from` only from that side (l, r, t = above, b = below).
// What a shut one needs he sees as a picture in his thoughts (thought.js).
// One that is opened `byHand` waits, once he has the key, for him to press down beside it (byhand.js). The others with an `item` he unlocks as he touches them, with the key in his hand.
// A `lid` lies on a manhole in the lawn: from above he opens it by hand, without a key, and from below it opens as he comes up to it.
// One with `push` he opens by hand from the ladder below too. `onRoof` (house.js): it lies on the slope of the roof.
import { shade, poly, rect, place } from './paint.js';
import { KEYS, figure } from './keys.js';

export const DOORS = {
  'fire-top': { label: 'katon tikkaat', from: 't' },
  'hatch-hall': { label: 'valkoinen lukko', item: 'whiteKey' },
  'hatch-attic': { label: 'luukku, salpa yläpuolella', from: 't' },
  cellar: { label: 'sininen lukko', item: 'cellarKey', byHand: true },
  'roof-west': { label: 'punainen lukko', item: 'atticKey' },
  passage: { label: '', secret: true }, // js/books.js opens it
  'front-door': { label: 'pinkki lukko', item: 'eastKey' },
  'door-ground': { label: 'violetti lukko', item: 'junkKey' },
  'door-balcony': { label: 'parvekkeen ovi, salpa parvekkeen puolella', from: 'l' },
  'door-first': { label: 'vihreä lukko', item: 'libraryKey' },
  'door-east': { label: 'oranssi lukko', item: 'orangeKey' },
  'window-second': { label: 'ikkuna, salpa sisällä', from: 'l' },
  'lid-west': { label: 'länsipihan viemärinkansi', from: 'b', byHand: true, lid: true },
  'lid-east': { label: 'itäpihan viemärinkansi', from: 'b', byHand: true, lid: true },
  'lid-attic': { label: 'kattoluukku', from: 'b', byHand: true, lid: true, push: true },
  smoke: { label: 'sakea savu', item: 'fireOut', look: 'smoke' },
};

const GOLD = '#ffce4a';
/** A padlock, its middle at 0,0, about .7 tall. `key` is one of KEYS: its figure is round the keyhole. */
export function padlock(g, key) {
  poly(g, '#7d8892', -.21, 0, -.21, -.24, -.11, -.38, .11, -.38, .21, -.24, .21, 0, .1, 0, .1, -.2, .05, -.27, -.05, -.27, -.1, -.2, -.1, 0);
  poly(g, '#dfe6ea', -.21, 0, -.21, -.24, -.11, -.38, .02, -.38, .02, -.27, -.05, -.27, -.1, -.2, -.1, 0);
  poly(g, '#c98a1f', -.3, -.04, .3, -.04, .3, .28, .22, .36, -.22, .36, -.3, .28); poly(g, GOLD, -.3, -.04, .3, -.04, -.06, .36, -.22, .36, -.3, .28); poly(g, '#ffe9a0', -.3, -.04, .3, -.04, .25, .02, -.26, .02);
  if (key) { figure(g, key.figure, '#8a5a12', 0, .16, .225); figure(g, key.figure, '#fff6dc', 0, .16, .18); }
  poly(g, '#241a1c', -.06, .06, .06, .06, .08, .14, .03, .18, .05, .28, -.05, .28, -.03, .18, -.08, .14);
}
const mix = (a, b, k) => a + (b - a) * k;
/** A manhole in the lawn, the middle of its hole at 0,0 on the ground: an iron ring round the dark, the ladder's end, and the lid.
 *  `k` 0..1: how far the lid has turned from over the hole to lean on its edge beside it. */
export function manhole(g, k) {
  rect(g, '#120d0b', -.6, 0, 1.2, .42);
  for (const x of [-.36, .3]) rect(g, '#d9c98a', x, .06, .07, .36); rect(g, '#d9c98a', -.36, .24, .72, .07);
  if (!k) { rect(g, '#39424a', -.6, .05, 1.2, .37); rect(g, '#4a545e', -.5, .16, 1, .16); }
  for (const x of [-.74, .58]) { rect(g, '#39424a', x, -.05, .16, .47); rect(g, '#8d99a5', x, -.05, .16, .07); }
  g.save(); g.translate(mix(.62, .82, k), mix(.1, 0, k)); g.rotate(-mix(Math.PI, 1.26, k)); // along it from the edge it turns on; its top is at y .16
  const long = mix(1.24, 1.03, k);
  rect(g, '#39424a', 0, 0, long, .16); rect(g, '#6b757e', 0, 0, long, .08); rect(g, '#8d99a5', 0, .11, long, .05);
  for (const at of [.25, .5, .75]) rect(g, '#39424a', at * long - .05, 0, .1, .07);
  g.restore();
}
/** A steel arrow to the right, its middle at 0,0, 1.2 long. */
function arrow(g) {
  poly(g, '#20262d', -.62, -.3, -.04, -.3, -.04, -.58, .64, 0, -.04, .58, -.04, .3, -.62, .3);
  poly(g, '#eef3f7', -.53, -.21, .05, -.21, .05, -.4, .52, 0, -.53, 0); poly(g, '#a3afba', -.53, 0, .52, 0, .05, .4, .05, .21, -.53, .21);
}
// the way through, by the side it opens from: the arrow's turn
const WAY = { l: 0, r: Math.PI, t: Math.PI / 2, b: -Math.PI / 2 };
// The arrow glides across the lock, from as far before it as it ends beyond it, and
// rests. It is already moving when it comes into view, and still when it has faded.
const ARROW = .4, GLIDE = 2.2, PAUSE = .7, FAR = .62;
function wayOut(g, turn, t) {
  const k = (t % (GLIDE + PAUSE)) / GLIDE; if (k >= 1) return;
  const far = (k * 2 - 1) * FAR, dx = Math.cos(turn), dy = Math.sin(turn);
  g.save(); g.globalAlpha *= Math.max(0, Math.min(1, (k - .12) / .22, (.88 - k) / .22));
  place(g, dx * far, .16 * Math.abs(dx) + dy * far, ARROW, () => arrow(g), turn); g.restore();
}
/** A door seen from its edge, its middle at 0,0, with a bolt on its left side, and an arrow over it from the right side to the bolt: it opens from there. */
export function otherSide(g) {
  rect(g, '#5a3a20', -.14, -.2, .28, .85); rect(g, '#b98a4a', -.09, -.15, .18, .75);
  rect(g, '#4a545e', -.36, .12, .24, .3); rect(g, '#aeb9c3', -.32, .2, .4, .13);
  g.lineCap = 'butt'; g.strokeStyle = '#1a1d2c'; g.lineWidth = .13; g.beginPath(); g.arc(0, 0, .45, -.1, -Math.PI + .35, true); g.stroke();
  poly(g, '#1a1d2c', -.68, -.2, -.2, -.12, -.5, .16);
}
/** A shut gate `w` by `h` from its top left corner: a lid in the floor or a
 *  door, with a padlock on it and its iron in the colour of the key it needs. One that opens from one side only has an arrow
 *  too, the way he gets through. A door's own `draw(g, w, h)` goes before these. */
export function shutGate(g, { draw, iron, from, item, w, h }, t) {
  if (draw) { draw(g, w, h); return; }
  const key = KEYS[item];
  if (w > h) {
    const c = iron ? '#6b757e' : '#8a6231';
    rect(g, shade(c, -.5), 0, 0, w, h); rect(g, c, .03, 0, w - .06, .2); rect(g, shade(c, .3), .03, 0, w - .06, .06);
    for (let x = .14; x < w - .1; x += .22) rect(g, shade(c, -.3), x, .08, iron ? .1 : .03, iron ? .07 : .12);
    if (key) for (const x of [.1, w - .34]) { rect(g, shade(key.color, -.25), x, -.02, .24, h + .04); rect(g, key.color, x, -.02, .24, .09); }
  } else {
    rect(g, '#5a3a20', 0, 0, w, h); rect(g, '#8a6231', .04, .05, w - .08, h - .1); rect(g, '#b98a4a', .04, .05, .1, h - .1);
    for (const y of [.35, h - .55]) { rect(g, key ? shade(key.color, -.2) : '#59626a', -.03, y, w + .06, .16); if (key) rect(g, key.color, -.03, y, w + .06, .07); }
  }
  place(g, w / 2, h / 2, 1, () => { padlock(g, key); if (from) wayOut(g, WAY[from], t); });
}
