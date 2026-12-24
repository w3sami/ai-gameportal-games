// Doors, hatches and other things in the way: what opens each and how it looks.
// Where they stand is in house.js. A gate opens by touch: `item` from either side
// once he has it, `from` only from that side (l, r, t = above, b = below).
// An `unpowered` one has an electric lock too and stays shut while the mains are on.
import { shade, line, poly, rect, place } from './paint.js';

export const DOORS = {
  'fire-low': { label: 'laskettavat tikkaat', from: 't' },
  'fire-top': { label: 'katon tikkaat', from: 't' },
  'hatch-hall': { label: 'luukku, salpa yläpuolella', from: 't' },
  cellar: { label: 'kellarin luukku', item: 'cellarKey' },
  attic: { label: 'ullakon luukku', item: 'atticKey', unpowered: true },
  'manhole-e': { label: 'viemärinkansi', item: 'boots', iron: true },
  'manhole-w': { label: 'viemärinkansi, aukeaa alta', from: 'b', iron: true },
  'sewer-cellar': { label: 'luukku, salpa alapuolella', from: 'b' },
  passage: { label: '', secret: true }, // js/books.js opens it
  'door-ground': { label: 'salpa itäpuolella', from: 'r' },
  'door-first': { label: 'laudoitettu ovi', item: 'crowbar' },
  'door-second': { label: 'salpa itäpuolella', from: 'r' },
  'window-second': { label: 'ikkuna, salpa sisällä', from: 'l' },
  bats: { label: 'lepakkoparvi', item: 'fireWest', look: 'bats' },
  smoke: { label: 'sakea savu', item: 'fireOut', look: 'smoke' },
};

/** A padlock, its middle at 0,0, about .7 tall. */
export function padlock(g) {
  poly(g, '#7d8892', -.21, 0, -.21, -.24, -.11, -.38, .11, -.38, .21, -.24, .21, 0, .1, 0, .1, -.2, .05, -.27, -.05, -.27, -.1, -.2, -.1, 0);
  poly(g, '#dfe6ea', -.21, 0, -.21, -.24, -.11, -.38, .02, -.38, .02, -.27, -.05, -.27, -.1, -.2, -.1, 0);
  poly(g, '#c98a1f', -.3, -.04, .3, -.04, .3, .28, .22, .36, -.22, .36, -.3, .28); poly(g, '#ffce4a', -.3, -.04, .3, -.04, -.06, .36, -.22, .36, -.3, .28); poly(g, '#ffe9a0', -.3, -.04, .3, -.04, .25, .02, -.26, .02);
  poly(g, '#3a2517', -.06, .06, .06, .06, .08, .14, .03, .18, .05, .28, -.05, .28, -.03, .18, -.08, .14);
}
/** An electric lock, its middle at 0,0: while the mains are on it glows and crackles. */
function electricLock(g, on, t) {
  if (on) for (const d of [-1, 1]) { const n = Math.floor(t * 14) + d, pts = [d * .3, 0]; for (let i = 1; i < 4; i++) pts.push(d * (.3 + i * .16), Math.sin(n * 7.3 + i * 4.1) * .13); line(g, '#6fd4ff', .07, ...pts); line(g, '#f2fcff', .025, ...pts); }
  poly(g, '#1b2028', -.32, -.3, .32, -.3, .32, .3, -.32, .3); poly(g, '#59636e', -.27, -.25, .27, -.25, .27, .25, -.27, .25); rect(g, '#8d99a5', -.27, -.25, .54, .05);
  poly(g, on ? '#ffd23a' : '#2b3038', .04, -.19, -.13, .04, -.01, .04, -.05, .2, .13, -.04, .01, -.04);
  const c = on ? (Math.sin(t * 6) > -.4 ? '#ff4a3a' : '#a02a22') : '#3a2a2a'; poly(g, c, .15, -.19, .23, -.19, .23, -.11, .15, -.11);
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
/** A shut gate `w` by `h` from its top left corner: a lid in the floor or a
 *  door, with its padlock on it. One that opens from one side only has an arrow
 *  too, the way he gets through. `power`: are the mains on. A door's own `draw(g, w, h)` goes before these. */
export function shutGate(g, { draw, iron, from, unpowered, w, h }, t, power) {
  if (draw) { draw(g, w, h); return; }
  if (w > h) {
    const c = iron ? '#6b757e' : '#8a6231';
    rect(g, shade(c, -.5), 0, 0, w, h); rect(g, c, .03, 0, w - .06, .2); rect(g, shade(c, .3), .03, 0, w - .06, .06);
    for (let x = .14; x < w - .1; x += .22) rect(g, shade(c, -.3), x, .08, iron ? .1 : .03, iron ? .07 : .12);
  } else {
    rect(g, '#5a3a20', 0, 0, w, h); rect(g, '#8a6231', .04, .05, w - .08, h - .1); rect(g, '#b98a4a', .04, .05, .1, h - .1);
    for (const y of [.35, h - .55]) rect(g, '#59626a', -.03, y, w + .06, .16);
  }
  if (unpowered) for (const x of [-.02, w + .02]) place(g, x, h / 2 + .1, .8, () => electricLock(g, power, t + x));
  place(g, w / 2, h / 2, 1, () => { padlock(g); if (from) wayOut(g, WAY[from], t); });
}
