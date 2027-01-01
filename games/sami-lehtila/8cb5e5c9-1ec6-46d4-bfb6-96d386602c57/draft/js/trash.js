// The trash he picks up.
import { poly, rect, line, place, ring, rnd } from './paint.js';

// ---- trash, .5 to .9 tiles
/** A dented can of a colour and its lit side, its foot at 0,0. */
function tin(g, c, lit, band = '#f6e6c0') { g.save(); g.rotate(-.2); poly(g, c, -.17, -.04, -.13, -.28, -.18, -.52, .16, -.54, .12, -.3, .18, -.06); poly(g, lit, -.17, -.04, -.13, -.28, -.18, -.52, -.05, -.53, -.02, -.28, -.06, -.04); poly(g, band, -.14, -.22, -.13, -.36, .12, -.37, .13, -.22); poly(g, '#e3e8ee', -.18, -.52, -.12, -.59, .11, -.6, .16, -.54); poly(g, '#9aa4b0', -.17, -.04, .18, -.06, .13, 0, -.13, .02); g.restore(); }
/** A tall bottle: glass, its lit side and the mark on its label. */
function flask(g, c, lit, mark) { poly(g, c, -.16, 0, -.16, -.5, -.06, -.68, -.06, -.92, .06, -.92, .06, -.68, .16, -.5, .16, 0); poly(g, lit, -.16, 0, -.16, -.5, -.06, -.68, -.06, -.92, -.01, -.92, -.02, -.5, -.05, 0); rect(g, '#f3e7c4', -.16, -.42, .32, .24); poly(g, mark, -.08, -.24, 0, -.38, .08, -.24); rect(g, '#d9b45a', -.075, -.95, .15, .07); }
/** The head, the bones and the tail of a fish: its colour, its lit side and its mouth. */
function bones(g, c, lit, mouth) { g.rotate(-.13); for (const [b, d] of [['#9d9a94', .025], ['#fffaf0', 0]]) { line(g, b, .055, .16, -.27 + d, -.36, -.27 + d); for (const [x, h] of [[.06, .2], [-.06, .19], [-.17, .15], [-.27, .1]]) line(g, b, .045, x - .05, -.27 - h + d, x, -.27 + d, x - .05, -.27 + h + d); } poly(g, c, -.33, -.27, -.52, -.5, -.45, -.27, -.52, -.04); poly(g, lit, -.33, -.27, -.52, -.5, -.45, -.27); poly(g, c, .1, -.27, .16, -.5, .32, -.52, .5, -.29, .36, -.05, .17, -.06); poly(g, lit, .1, -.27, .16, -.5, .32, -.52, .5, -.29, .3, -.3); poly(g, mouth, .5, -.29, .36, -.25, .44, -.19); poly(g, '#fff', .22, -.37, .29, -.45, .36, -.37, .29, -.3); line(g, '#1a1018', .025, .25, -.41, .33, -.33); line(g, '#1a1018', .025, .33, -.41, .25, -.33); }
const TRASHES = {
  can: (g) => tin(g, '#c33a3a', '#ef6a5a'),
  bottle: (g) => flask(g, '#2f7a45', '#5cc07a', '#d8483e'),
  pizza(g) { poly(g, '#c4611f', -.45, 0, -.45, -.12, .45, -.12, .45, 0); poly(g, '#ff9a3d', -.45, -.12, -.36, -.66, .5, -.6, .45, -.12); poly(g, '#e67c25', .1, -.12, .16, -.62, .5, -.6, .45, -.12); poly(g, '#fff1c4', -.12, -.24, -.06, -.5, .2, -.48, .22, -.24); poly(g, '#ffd35c', -.3, -.12, .02, -.24, .26, -.1, -.1, .03); for (const [x, y] of [[-.1, -.1], [.06, -.12]]) rect(g, '#b8322c', x, y, .09, .06); },
  cup(g) { g.rotate(.12); poly(g, '#c22f3f', -.15, 0, -.23, -.56, .23, -.56, .15, 0); poly(g, '#f0596a', -.15, 0, -.23, -.56, -.03, -.56, -.04, 0); rect(g, '#fff', -.25, -.6, .5, .08); rect(g, '#a02434', -.2, -.34, .4, .04); line(g, '#6cc8ff', .06, .06, -.58, .14, -.84, .27, -.9); },
  chips(g) { poly(g, '#e39a26', -.26, -.02, -.3, -.3, -.2, -.66, .24, -.7, .28, -.34, .22, 0); poly(g, '#ffcf4d', -.26, -.02, -.3, -.3, -.2, -.66, 0, -.68, -.08, -.34, 0, -.01); poly(g, '#c33a3a', -.15, -.24, -.02, -.5, .17, -.42, .12, -.2); poly(g, '#f3f3f3', -.2, -.66, -.17, -.76, -.05, -.7, .06, -.78, .15, -.71, .25, -.77, .24, -.7); for (const [x, a] of [[.36, 0], [-.4, .03]]) poly(g, '#ffd98a', x - .08, a, x, -.12, x + .1, -.02); },
  banana(g) { poly(g, '#d9ab2b', -.02, -.52, .34, -.14, .42, 0, .24, -.06, .04, -.26); poly(g, '#ffe066', -.02, -.52, -.36, -.12, -.44, .01, -.24, -.06, -.04, -.28); poly(g, '#f4c93a', -.08, -.42, .08, -.42, .1, -.08, .02, .02, -.08, -.08); rect(g, '#6b4a22', -.06, -.62, .09, .13); },
  // toilet paper draped over whatever is there
  paper(g) { poly(g, '#e0559a', -.32, -.64, .3, -.78, .32, -.6, -.28, -.46); poly(g, '#ff8cc4', -.34, -.66, -.14, -.7, -.16, -.3, -.22, 0, -.36, .08, -.3, -.3); poly(g, '#f56fb0', .16, -.76, .34, -.78, .3, -.42, .4, -.14, .24, -.2, .2, -.46); for (const y of [-.44, -.2]) line(g, '#c23c80', .02, -.33, y, -.16, y); },
  // an apple eaten to the core
  apple(g) { g.rotate(.14); poly(g, '#fff0bd', -.17, -.52, .18, -.54, .08, -.4, .07, -.26, .17, -.1, -.16, -.1, -.07, -.26, -.08, -.4); poly(g, '#e0bf76', .04, -.52, .18, -.54, .08, -.4, .07, -.26, .17, -.1, .05, -.1, 0, -.3); poly(g, '#d9283c', -.26, -.5, -.21, -.64, -.05, -.68, .1, -.66, .25, -.6, .25, -.48, .1, -.52, -.08, -.46); poly(g, '#ff6a63', -.26, -.5, -.21, -.64, -.05, -.68, -.04, -.48, -.08, -.46); poly(g, '#d9283c', -.23, -.13, -.09, -.19, .08, -.13, .23, -.14, .17, 0, -.14, 0); poly(g, '#ff6a63', -.23, -.13, -.09, -.19, -.04, -.16, -.05, 0, -.14, 0); for (const [x, y] of [[-.03, -.36], [.02, -.27]]) poly(g, '#5a3218', x - .03, y, x, y - .06, x + .03, y, x, y + .04); line(g, '#6b4a22', .045, .01, -.65, .06, -.84); poly(g, '#7ccf46', .05, -.76, .16, -.88, .32, -.84, .2, -.74); },
  // what the cat would have left of a fish
  fish: (g) => bones(g, '#2b6fb5', '#69b4ee', '#17335a'),
  // the same in orange, for a place in blue water
  goldfish: (g) => bones(g, '#e0641a', '#ffa63d', '#7a2f0c'),
  // a sock that has trodden on chewing gum
  sock(g) { poly(g, '#5b35a3', -.26, -.82, .08, -.84, .1, -.38, .36, -.29, .46, -.14, .38, 0, -.17, 0, -.27, -.18); poly(g, '#9468e0', -.26, -.82, -.08, -.83, -.08, -.3, .02, -.14, -.06, 0, -.17, 0, -.27, -.18); for (const y of [-.84, -.64]) { poly(g, '#ffd24a', -.28, y, .09, y - .02, .1, y + .09, -.28, y + .11); poly(g, '#d99a1e', .0, y - .015, .09, y - .02, .1, y + .09, 0, y + .1); } poly(g, '#ffd24a', .3, -.31, .36, -.29, .46, -.14, .38, 0, .26, 0); poly(g, '#f7a07c', .34, -.18, .41, -.2, .43, -.12, .36, -.08); poly(g, '#ff7fc0', -.02, -.34, .06, -.43, .18, -.42, .24, -.3, .2, -.2, .19, .06, .14, -.12, .08, .02, .04, -.18, -.02, -.22); poly(g, '#ffc0e2', 0, -.33, .07, -.39, .13, -.36, .05, -.27); },
  // noodles to go, gone
  noodles(g) { for (const [a, b] of [[.05, .34], [.13, .42]]) line(g, '#8a4a22', .045, a, -.4, b, -.92); poly(g, '#d3cabb', -.21, 0, -.3, -.48, .3, -.48, .21, 0); poly(g, '#fffaf0', -.21, 0, -.3, -.48, .08, -.48, .06, 0); poly(g, '#d8283c', -.17, -.2, -.1, -.33, 0, -.33, .04, -.2, -.03, -.09, -.13, -.09); poly(g, '#ffd24a', -.11, -.2, -.065, -.27, -.02, -.2, -.065, -.14); poly(g, '#fffaf0', -.3, -.48, -.42, -.62, -.24, -.6, -.18, -.48); poly(g, '#d3cabb', .3, -.48, .4, -.6, .24, -.6, .18, -.48); poly(g, '#e8a92e', -.24, -.48, -.18, -.6, -.04, -.65, .12, -.62, .24, -.48); for (const p of [[-.2, -.5, -.1, -.6, .02, -.52, .14, -.58, .2, -.5], [.1, -.5, .16, -.42, .13, -.3, .18, -.2], [.2, -.5, .26, -.38, .23, -.26, .28, -.1, .36, -.02], [-.22, -.5, -.25, -.4, -.21, -.32]]) line(g, '#ffe27a', .05, ...p); },
  // a tin of sardines with its lid rolled up
  sardines(g) { for (const [x, a] of [[.02, -.1], [.24, .16]]) place(g, x, -.24, 1, () => { poly(g, '#7f93a8', -.09, 0, -.08, -.26, -.03, -.36, .03, -.36, .08, -.26, .09, 0); poly(g, '#cfdeea', -.09, 0, -.08, -.26, -.03, -.36, 0, -.36, 0, 0); poly(g, '#5b7088', 0, -.34, -.14, -.52, 0, -.46, .14, -.52); }, a); poly(g, '#12808c', -.44, -.24, .44, -.24, .4, 0, -.4, 0); poly(g, '#35bcc2', -.44, -.24, .02, -.24, 0, 0, -.4, 0); poly(g, '#ffd24a', -.28, -.19, .26, -.19, .24, -.06, -.26, -.06); poly(g, '#d8483e', -.16, -.125, -.02, -.17, .1, -.125, .18, -.16, .18, -.085, .1, -.125, -.02, -.08); poly(g, '#eef3f7', -.48, -.3, .48, -.3, .46, -.22, -.46, -.22); poly(g, '#a5b1bd', 0, -.3, .48, -.3, .46, -.22, 0, -.22); line(g, '#a5b1bd', .05, -.45, -.28, -.42, -.36); poly(g, '#a5b1bd', ...ring(8, .15, .4).map((v, i) => v + (i % 2 ? -.44 : -.34))); poly(g, '#eef3f7', ...ring(8, .115, .4).map((v, i) => v + (i % 2 ? -.45 : -.35))); line(g, '#6d7a88', .028, -.27, -.42, -.32, -.52, -.42, -.49, -.41, -.39, -.34, -.38, -.34, -.45); },
  // a balloon that has given up, and a plaster that did not help
  balloon(g) { line(g, '#f6f6f6', .03, .3, -.07, .4, -.2, .5, -.1, .42, .03, .33, -.02, .37, -.1); poly(g, '#3346c8', -.44, 0, -.5, -.14, -.42, -.32, -.27, -.42, -.13, -.38, -.05, -.45, .08, -.36, .13, -.22, .23, -.14, .24, -.03, .1, 0); poly(g, '#6f8bff', -.44, 0, -.5, -.14, -.42, -.32, -.27, -.42, -.13, -.38, -.2, -.24, -.14, -.12, -.26, 0); poly(g, '#cdd8ff', -.43, -.16, -.37, -.28, -.28, -.34, -.33, -.22); for (const p of [[-.13, -.38, -.1, -.28, -.15, -.2], [.2, -.1, .1, -.13, .04, -.2], [.19, -.05, .08, -.05]]) line(g, '#1f2c8f', .025, ...p); poly(g, '#1f2c8f', .21, -.09, .31, -.14, .33, -.02); for (const a of [.75, -.75]) place(g, -.01, -.22, 1, () => { rect(g, '#f3c08c', -.13, -.04, .26, .08); rect(g, '#fff0d8', -.045, -.04, .09, .08); }, a); },
  // half a chicken leg
  drumstick(g) { place(g, .24, -.6, 1, () => { rect(g, '#d8cba6', -.05, -.08, .1, .46); rect(g, '#fff6dc', -.05, -.08, .055, .46); poly(g, '#fff6dc', -.05, -.02, -.13, -.06, -.12, -.17, -.03, -.19, .01, -.13, .06, -.19, .14, -.15, .13, -.05, .05, -.02); }, .75); poly(g, '#8f431c', -.38, -.06, -.43, -.26, -.33, -.46, -.15, -.52, .04, -.42, .12, -.28, .06, -.08, -.12, .01, -.28, .01); poly(g, '#d98338', -.38, -.06, -.43, -.26, -.33, -.46, -.15, -.52, -.08, -.48, -.2, -.32, -.18, -.12, -.28, .01); poly(g, '#ffc277', -.36, -.24, -.3, -.4, -.2, -.45, -.27, -.3); poly(g, '#ffe2b0', -.14, .01, -.19, -.09, -.11, -.13, -.1, -.22, .0, -.2, .03, -.27, .12, -.28, .06, -.08, -.02, .0); poly(g, '#e3a56c', -.02, 0, -.02, -.1, .05, -.13, .12, -.28, .06, -.08); },
};
/** A piece of a kind as it is, without its smoke and flies: for an icon. */
export const barePiece = (g, kind) => TRASHES[kind](g);
// Other looks of a kind: [how it is drawn, its BODY]. js/registry.js deals them out, so that
// a kind looks different from room to room and stays the same in its own place.
const LOOKS = {
  bottle: [
    // two, and one of them has had enough
    [(g) => { place(g, -.27, 0, .92, () => flask(g, '#2f7a45', '#5cc07a', '#d8483e')); poly(g, '#8f3b1c', .5, 0, .56, -.05, .68, -.04, .72, 0); place(g, -.12, -.13, .78, () => flask(g, '#8a4a1e', '#d08a3c', '#2f6fb0'), Math.PI / 2 + .02); }, [.34, .5]],
    // red wine and its glass
    [(g) => {
      place(g, -.17, 0, 1, () => { flask(g, '#5a2140', '#94406a', '#b98a2e'); rect(g, '#b3263c', -.075, -.95, .15, .2); });
      rect(g, '#dcecf2', .2, -.26, .045, .24); poly(g, '#dcecf2', .08, 0, .12, -.05, .33, -.05, .37, 0); poly(g, '#a9c6d2', .05, -.6, .4, -.6, .37, -.36, .28, -.24, .17, -.24, .08, -.36); poly(g, '#c22a44', .07, -.42, .385, -.42, .37, -.36, .28, -.24, .17, -.24, .08, -.36); poly(g, '#f2fafc', .08, -.58, .14, -.58, .14, -.36, .1, -.38);
    }, [.3, .56]],
    // short and stout, a finger of whisky left in it
    [(g) => { poly(g, '#a35a1c', -.29, 0, -.29, -.4, -.2, -.5, .2, -.5, .29, -.4, .29, 0); poly(g, '#e39a3a', -.29, 0, -.29, -.4, -.2, -.5, -.06, -.5, -.12, -.38, -.12, 0); rect(g, '#6e3510', -.24, -.09, .48, .06); rect(g, '#f3e7c4', -.2, -.36, .4, .22); poly(g, '#2b6b62', 0, -.34, .09, -.25, 0, -.16, -.09, -.25); rect(g, '#a35a1c', -.09, -.6, .18, .11); rect(g, '#3a2a28', -.12, -.72, .24, .14); rect(g, '#6d5148', -.12, -.72, .24, .045); }, [.22, .48]],
  ],
  can: [
    [(g) => tin(g, '#2458a8', '#5b9bea'), [.13, .5]],
    // one up, one down
    [(g) => { place(g, -.2, 0, 1, () => tin(g, '#d07a16', '#ffb63c', '#5a2d6a')); place(g, .02, -.18, .95, () => tin(g, '#1f8f8a', '#5ad6c8'), Math.PI / 2 + .2); }, [.32, .42]],
    // stepped on
    [(g) => { poly(g, '#8d3f9e', -.25, -.05, -.18, -.14, -.24, -.22, .22, -.27, .17, -.16, .26, -.07); poly(g, '#c879d8', -.25, -.05, -.18, -.14, -.24, -.22, -.06, -.24, -.1, -.14, -.07, -.05); poly(g, '#f6e6c0', -.19, -.12, -.2, -.18, .19, -.21, .18, -.14); poly(g, '#e3e8ee', -.27, -.23, -.2, -.33, .2, -.38, .27, -.28); poly(g, '#7c8792', -.05, -.29, .06, -.34, .1, -.3, -.01, -.26); poly(g, '#9aa4b0', -.27, -.05, .27, -.07, .2, 0, -.2, .01); }, [.2, .3]],
  ],
};
/** How many looks a kind has. */
export const looksOf = (kind) => 1 + (LOOKS[kind]?.length ?? 0);
export const TRASH_KINDS = ['can', 'bottle', 'pizza', 'cup', 'chips', 'banana', 'apple', 'fish', 'sock', 'noodles', 'sardines', 'balloon', 'drumstick'];
// Where the stink comes out: half the width of the piece and its height.
const BODY = { can: [.13, .5], bottle: [.12, .62], pizza: [.36, .56], cup: [.17, .52], chips: [.2, .62], banana: [.26, .36], paper: [.26, .62], apple: [.17, .58], fish: [.36, .42], goldfish: [.36, .42], sock: [.2, .7], noodles: [.22, .56], sardines: [.36, .42], balloon: [.3, .44], drumstick: [.28, .5] };

// What gives trash away is that it stinks: wisps of smoke seep out of it here and
// there, some in front and some behind, and two flies circle it. Nothing on it
// shines, as it is not new.
// a new wisp every EVERY / WISPS seconds; LIFE is how long a puff hangs in the air
const WISPS = 5, EVERY = 6, WAIT = .8, PUFFS = 9, GAP = .19, LIFE = 3, RISE = .9;
const LAST = LIFE + GAP * (PUFFS - 1); // EVERY - WAIT is no less, or a wisp would be cut short
const LUMPS = [0, 1, 2, 3].map((n) => ring(8, 1, n * .4).map((v, i) => v * (.88 + rnd(n * 20 + (i >> 1)) * .24)));
export const FRONT = ['86,112,30', '172,206,76', '226,244,160'], BEHIND = ['66,86,34', '122,150,58', '160,186,96'];
/** One cloud out of all the puffs, thinning out towards its top. */
export function cloud(g, rgb, alpha, puffs, size, dx, dy) {
  const top = Math.min(...puffs.map((p) => p[1] - p[2])), foot = Math.max(...puffs.map((p) => p[1] + p[2])), fade = g.createLinearGradient(0, top, 0, foot);
  for (const [at, a] of [[0, .12], [.35, .7], [.75, 1], [1, .75]]) fade.addColorStop(at, `rgba(${rgb},${(a * alpha).toFixed(3)})`);
  g.fillStyle = fade; g.beginPath();
  for (const [x, y, r, n] of puffs) {
    const shape = LUMPS[n % LUMPS.length];
    for (let i = 0; i < shape.length; i += 2) g[i ? 'lineTo' : 'moveTo'](x + (dx + shape[i] * size) * r, y + (dy + shape[i + 1] * size) * r);
    g.closePath();
  }
  g.fill();
}
/** The wisps on one side of the piece. Each comes at a moment and from a spot
 *  of its own, and no two in a row are alike. */
function smoke(g, [half, tall], front, t, n) {
  for (let slot = 0; slot < WISPS; slot++) {
    const turn = t / EVERY + slot / WISPS + n * .37, count = Math.floor(turn), roll = (k) => rnd(count * 13.7 + slot * 5.3 + n * 3.1 + k * 1.9);
    if ((roll(0) < .55) !== front) continue;
    const age = (turn - count) * EVERY - roll(1) * WAIT, side = roll(2) * 2 - 1, lean = side * .14 + (roll(3) - .5) * .3, curl = roll(4) * 6.3, wide = .07 + roll(5) * .07;
    const from = front ? tall * (.25 + roll(6) * .5) : tall * (.55 + roll(6) * .3), big = .8 + roll(7) * .4, puffs = [];
    for (let i = 0; i < PUFFS; i++) {
      const old = age - i * GAP, k = old / LIFE;
      if (k <= 0 || k >= 1) continue;
      const puffed = Math.sin(Math.min(1, k * 1.25) * Math.PI / 2) * (k > .7 ? 1 - ((k - .7) / .3) ** 2 : 1); // swells, then dissolves
      const shake = (rnd(i * 3.3 + count + slot) - .5) * .1 * k;
      puffs.push([side * half * .8 + lean * k + shake + Math.sin(old * 2 + curl) * wide * Math.min(1, k * 2.5), -from - RISE * k * (1.35 - .35 * k), (.018 + .105 * puffed) * big * (1 + (front ? .2 : -.2) * k), i]);
    }
    if (!puffs.length) continue;
    const [dark, body, light] = front ? FRONT : BEHIND, a = Math.min(1, age * 2.5) * Math.min(1, (LAST - age) / 2.4);
    cloud(g, dark, a * .3, puffs, 1.15, .14, .12); cloud(g, body, a * .62, puffs, 1, 0, 0); cloud(g, light, a * .5, puffs, .6, -.26, -.2);
  }
}
/** The flies on one side of the piece: they go round it, and are smaller behind. */
function flies(g, front, t) {
  for (const [i, speed] of [[0, 2.9], [1, -2.3]]) {
    const a = t * speed + i * 2.6, near = Math.sin(a);
    if (near > 0 !== front) continue;
    const x = Math.cos(a) * (.5 + i * .08) + Math.sin(t * 7 + i) * .05, y = -.45 + near * .1 + Math.sin(a * 1.7) * .24, beat = Math.abs(Math.sin(t * 45 + i)) * .05;
    place(g, x, y, .85 + near * .25, () => {
      poly(g, '#eef4ffd0', 0, 0, -.1, -.06 - beat, -.03, -.1 - beat); poly(g, '#eef4ffd0', 0, 0, .1, -.06 - beat, .03, -.1 - beat);
      poly(g, '#15101c', -.055, 0, 0, -.045, .055, 0, 0, .045);
    });
  }
}
// It breathes all the time: as much wider as it is lower.
const BREATH = 2.25, SWELL = .05;
/** `look` picks one of the looks of the kind, 0 the first. */
export function trashPiece(g, x, y, S, kind, t, n = 0, look = 0) {
  const [paint, girth] = LOOKS[kind]?.[look % looksOf(kind) - 1] ?? [TRASHES[kind], BODY[kind]];
  const at = t + n * 1.37, swell = Math.sin(at / BREATH * Math.PI * 2) * SWELL, own = typeof kind === 'function', body = own ? [.25, .5] : girth;
  place(g, x, y, S, () => {
    smoke(g, body, false, at, n); flies(g, false, at);
    place(g, 0, 0, 1, () => { g.scale(1 - swell, 1 + swell); (own ? kind : paint)(g); });
    smoke(g, body, true, at, n); flies(g, true, at);
  });
}

export const GOING = .8; // seconds from the taking of a piece until it is gone
const HIGH = .43, WHOLE = .3; // tiles it rises, and the share of the time it is seen whole
let sheet = null;
/** A piece he has just taken, `age` seconds ago: it rises from its place without its stink and flies, and fades away as one picture. */
export function risingPiece(g, x, y, S, kind, age, look = 0) {
  const k = age / GOING; if (k < 0 || k >= 1) return;
  const { a: ratio } = g.getTransform(), wide = 4 * S, px = Math.ceil(wide * ratio), paint = typeof kind === 'function' ? kind : LOOKS[kind]?.[look % looksOf(kind) - 1]?.[0] ?? TRASHES[kind];
  sheet ??= document.createElement('canvas'); sheet.width = sheet.height = px; // clears it too
  const c = sheet.getContext('2d'); c.setTransform(ratio, 0, 0, ratio, 0, 0); place(c, wide / 2, wide * .75, S, () => paint(c));
  g.save(); g.globalAlpha = Math.min(1, (1 - k) / (1 - WHOLE)); g.drawImage(sheet, x - wide / 2, y - wide * .75 - HIGH * S * (1 - (1 - k) ** 2), wide, wide); g.restore();
}
