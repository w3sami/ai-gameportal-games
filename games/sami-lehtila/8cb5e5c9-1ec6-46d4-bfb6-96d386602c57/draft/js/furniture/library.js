// library: its furniture. Each is drawn from the left end, or the middle, of what it stands on
import { greyed, line, poly, rect, ring, rnd, shade, THINGS_GREY } from '../props.js';
import { BOOK, CASE, LEVELS, PLINTH, ROW, SLOT, TURNS } from '../rooms/library-plan.js';

const WOOD = '#8a5a30', LIGHT = '#bd8748', DEEP = '#3c2414', BRASS = '#d3a546';
// no red among them: red are the big books that turn
const SPINES = ['#40645c', '#54623a', '#6a5540', '#46587a', '#7d6a3e', '#5b4a68'];
const disc = (g, c, x, y, r, n = 10) => poly(g, c, ...ring(n, r, .2).map((v, i) => v + (i % 2 ? y : x)));

/** Books from x to end standing at y, at most `tall` high; a gap or a leaning one now and then. */
function books(g, x, end, y, tall, seed) {
  for (let i = 0; x < end - .16; i++) {
    const r = rnd(seed + i * 3.7), c = SPINES[Math.floor(rnd(seed + i * 7.1) * SPINES.length)], w = Math.min(.2 + rnd(seed + i) * .17, end - x), h = tall * (.7 + rnd(seed + i * 5.3) * .28);
    if (r < .06) { x += .2; continue; }
    if (r > .93 && end - x > .6) { poly(g, c, x + .22, y, x + .42, y, x + .22, y - h, x + .02, y - h + .05); poly(g, shade(c, .2), x + .22, y, x + .27, y, x + .07, y - h + .04, x + .02, y - h + .05); x += .46; continue; }
    rect(g, c, x, y - h, w - .02, h); rect(g, shade(c, .2), x, y - h, .05, h); if (i % 2) rect(g, BRASS, x, y - h * .8, w - .02, .05);
    x += w;
  }
}
/** The bookcase that the house's two shelves and nine big books belong to. */
export function greatCase(g, { w, h, seed }) {
  rect(g, '#24170f', .05, -h + .1, w - .1, h - .1);
  const bays = 3, bay = w / bays;
  LEVELS.forEach((up, i) => {
    for (let b = 0; b < bays; b++) {
      const x = b * bay + .16, end = (b + 1) * bay - .16;
      // the lower row goes round the big books
      let from = x; for (const q of [...TURNS[i].filter((v) => v > x && v < end), Infinity]) { books(g, from, Math.min(end, q - SLOT), -up - .04, ROW - .3, seed + i * 41 + b * 13 + from * 7); from = q + SLOT; }
      books(g, x, end, -up - ROW, (LEVELS[i + 1] ?? h - .1) - up - ROW - .42, seed + i * 23 + b * 57);
      rect(g, WOOD, x, -up - ROW, end - x, .1); rect(g, LIGHT, x, -up - ROW, end - x, .035);
    }
  });
  for (const up of LEVELS.slice(1)) { rect(g, WOOD, 0, -up, w, .3); rect(g, shade(WOOD, -.35), 0, -up + .22, w, .08); }
  for (let b = 0; b <= bays; b++) {
    const x = Math.min(w - .3, Math.max(0, b * bay - .15));
    rect(g, WOOD, x, -h + .3, .3, h - .3); rect(g, LIGHT, x, -h + .3, .08, h - .3); rect(g, shade(WOOD, -.35), x + .24, -h + .3, .06, h - .3);
    rect(g, shade(WOOD, -.2), x - .05, -.3, .4, .3); poly(g, BRASS, x + .15, -h + .5, x + .27, -h + .68, x + .15, -h + .9, x + .03, -h + .68);
  }
  poly(g, shade(WOOD, -.15), -.2, -h + .16, w + .2, -h + .16, w, -h + .44, 0, -h + .44); for (let x = .1; x < w - .1; x += .4) rect(g, shade(WOOD, -.4), x, -h + .26, .2, .1);
  rect(g, LIGHT, -.24, -h, w + .48, .17); rect(g, shade(LIGHT, .3), -.24, -h, w + .48, .055);
}
/** Small drawers of cards, one of them left open. */
export function cardCabinet(g, { w, h }) {
  rect(g, shade(WOOD, -.25), 0, -h, w, h - .12); for (const x of [.06, w - .2]) rect(g, DEEP, x, -.14, .14, .14);
  const cols = 3, rows = 4, dx = (w - .12) / cols, dy = (h - .42) / rows;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const open = r === 1 && c === 1, x = .06 + c * dx + .03, y = -h + .22 + r * dy + (open ? .06 : 0), k = open ? .05 : 0;
    if (open) { rect(g, DEEP, x, y - .1, dx - .06, .2); for (let i = 0; i < 3; i++) rect(g, i % 2 ? '#e8dcb8' : '#fff6da', x + .03 + i * .03, y - .14 + i * .03, dx - .16, .16); }
    rect(g, shade(LIGHT, k ? .15 : 0), x - k, y, dx - .06 + k * 2, dy - .06); rect(g, shade(LIGHT, .25), x - k, y, dx - .06 + k * 2, .035); rect(g, '#f3e7c4', x + dx / 2 - .13, y + .08, .2, .1); disc(g, BRASS, x + dx / 2 - .03, y + dy - .17, .045, 6);
  }
  rect(g, LIGHT, -.06, -h, w + .12, .13); rect(g, shade(LIGHT, .3), -.06, -h, w + .12, .045);
}
/** A shelf on brackets. what: an hourglass or an inkwell at its right end, or nothing. */
export function wallshelf(g, { w, what }) {
  for (const x of [.3, w - .3]) poly(g, DEEP, x - .07, .14, x + .07, .14, x + .07, .3, x - .07, .55);
  rect(g, WOOD, 0, 0, w, .17); rect(g, shade(LIGHT, .25), 0, 0, w, .055);
  const x = w - .45;
  if (what === 'hourglass') { for (const y of [-.09, -.95]) rect(g, BRASS, x - .28, y, .56, .09); for (const d of [-.24, .19]) rect(g, shade(BRASS, -.25), x + d, -.9, .05, .84); poly(g, '#cfe6ee', x - .18, -.86, x + .18, -.86, x + .03, -.48, x + .18, -.09, x - .18, -.09, x - .03, -.48); poly(g, '#e0b060', x - .1, -.66, x + .1, -.66, x, -.48); poly(g, '#e0b060', x - .16, -.09, x, -.3, x + .16, -.09); }
  if (what === 'inkwell') { poly(g, '#2b3a66', x - .2, 0, x - .15, -.26, x + .15, -.26, x + .2, 0); poly(g, '#4a5f98', x - .2, 0, x - .15, -.26, x - .02, -.26, x - .04, 0); rect(g, BRASS, x - .1, -.34, .2, .08); poly(g, '#efe8d8', x, -.34, x + .02, -.7, x + .3, -1.12, x + .34, -.8, x + .12, -.5); line(g, '#b5a98c', .025, x, -.3, x + .3, -1.08); }
}
/** Where the globe should be: the empty brass bow on its three feet. */
export function globeStand(g) {
  rect(g, WOOD, -.05, -.75, .12, .75); poly(g, WOOD, -.55, 0, -.42, 0, .02, -.42, .02, -.6); poly(g, shade(WOOD, -.3), .55, 0, .42, 0, 0, -.42, 0, -.6);
  g.strokeStyle = '#a8904f'; g.lineWidth = .08; g.beginPath(); g.arc(0, -1.35, .62, -.9, Math.PI * .85); g.stroke();
  for (const [x, y] of [[.39, -1.83], [-.55, -1.07]]) disc(g, '#c9ad66', x, y, .08, 7);
  disc(g, BRASS, 0, -.72, .1, 8);
}
/** A reading lamp on a tall foot. */
export function floorLamp(g) {
  poly(g, shade(BRASS, -.4), -.34, 0, .34, 0, .2, -.13, -.2, -.13); rect(g, shade(BRASS, -.2), -.04, -3.3, .08, 3.2); disc(g, BRASS, 0, -1.7, .09, 8);
  const light = g.createLinearGradient(0, -3.1, 0, 0); light.addColorStop(0, '#fff0b04a'); light.addColorStop(1, '#fff0b000'); poly(g, light, -.45, -3.1, .45, -3.1, 1.3, 0, -1.3, 0);
  poly(g, '#2f7a56', -.28, -3.8, .28, -3.8, .52, -3.1, -.52, -3.1); poly(g, '#4fa67a', -.28, -3.8, -.04, -3.8, -.14, -3.1, -.52, -3.1); rect(g, '#fff3c0', -.46, -3.1, .92, .06); disc(g, BRASS, 0, -3.86, .07, 7);
}
/** What the bust stands on. */
export function plinth(g) {
  rect(g, '#6f6a80', -.46, -.14, .92, .14); rect(g, '#7e7990', -.34, -PLINTH + .12, .68, PLINTH - .24); rect(g, '#a7a2b8', -.34, -PLINTH + .12, .2, PLINTH - .24); rect(g, '#b9b4c8', -.44, -PLINTH, .88, .13); rect(g, BRASS, -.16, -.46, .32, .16);
}
/** A round window with the moon in it. 0,0 is its middle. */
export function moonWindow(g) {
  disc(g, WOOD, 0, 0, 1.32, 14); disc(g, LIGHT, 0, 0, 1.24, 14); disc(g, '#1d2947', 0, 0, 1.1, 14); disc(g, '#e9e3c4', .38, -.4, .3, 10); disc(g, '#1d2947', .5, -.48, .24, 10);
  for (const [x, y] of [[-.6, -.5], [-.25, -.8], [-.75, .1], [.75, .15]]) rect(g, '#dfe6f5', x, y, .05, .05);
  poly(g, '#121a30', -.98, .5, -.6, .2, -.35, .42, .1, .12, .5, .45, .96, .5, .6, .92, 0, 1.08, -.6, .92);
  rect(g, WOOD, -.05, -1.1, .1, 2.2); rect(g, WOOD, -1.1, -.05, 2.2, .1);
}
export function carpet(g, { w }) {
  poly(g, '#3f5a4c', 0, 0, w, 0, w - .25, .2, .25, .2); poly(g, BRASS, .3, .05, w - .3, .05, w - .4, .1, .4, .1);
}

// ---- what turns when he wants it to. `memory` holds what the key was last seen as and
// since when, so that a turn takes TURN seconds from the moment it is seen
const TURN = .32, memory = new Map();
function eased(key, on, t, time) {
  const was = memory.get(key);
  if (!was) memory.set(key, { on, since: t - time }); else if (was.on !== on || t < was.since) memory.set(key, { on, since: was.on !== on ? t : t - time });
  const k = Math.min(1, (t - memory.get(key).since) / time), f = k * k * (3 - 2 * k);
  return on ? f : 1 - f;
}
const RED = '#c8392f', PAGES = '#f3e6c2', GILT = '#ffce4a';
/** A big book that turns, 0,0 the middle of its foot on the shelf. Out, it has slid towards
 *  the one who looks and leans out on its foot, so that its pages and one cover show. */
export function turningBook(g, t, out, i) {
  const k = eased(`book${i}`, out, t, TURN), { w, h, deep } = BOOK, slide = Math.min(1, k * 1.8) * deep * .62, lean = Math.max(0, k - .3) / .7 * .5;
  // z comes out of the shelf; what is nearer is drawn lower and to the left
  const at = (x, y, z) => { const near = slide + z * Math.cos(lean) + y * Math.sin(lean), up = y * Math.cos(lean) - z * Math.sin(lean); return [x - near * .4, -up + near * .2]; };
  const face = (c, ...pts) => poly(g, c, ...pts.flatMap((p) => at(...p))), l = -w / 2, r = w / 2;
  // the dark place it leaves
  rect(g, '#120b08', -SLOT, -h - .04, SLOT * 2, h);
  // only its front comes out, to the left: what is still in the shelf is behind the books on its right
  g.beginPath(); g.rect(-3, -3, 3 + SLOT, 6); g.clip();
  g.translate(0, -.04);
  if (k > .02) {
    const [sx, sy] = at(l, 0, 0); g.save(); g.globalAlpha *= .4 * k; poly(g, '#000000', sx, sy + .03, sx + w, sy + .03, r + .1, .02, l + .05, .02); g.restore();
    // the cover on its right and the pages on top, both reaching back into the shelf
    face(shade(RED, -.42), [r, 0, 0], [r, h, 0], [r, h, -deep], [r, 0, -deep]);
    face(shade(RED, -.42), [l, h, 0], [r, h, 0], [r, h, -deep], [l, h, -deep]);
    face(PAGES, [l + .06, h, -.07], [r - .06, h, -.07], [r - .06, h, -deep + .05], [l + .06, h, -deep + .05]);
    for (const d of [-.07, .02, .1]) line(g, '#c9b98e', .02, ...at(d, h, -.08), ...at(d, h, -deep + .06));
  }
  // the spine: a light edge, raised bands and a gilt lozenge
  face(RED, [l, 0, 0], [l, h, 0], [r, h, 0], [r, 0, 0]); face(shade(RED, .25), [l, 0, 0], [l, h, 0], [l + .08, h, 0], [l + .08, 0, 0]); face(shade(RED, -.28), [r - .07, 0, 0], [r - .07, h, 0], [r, h, 0], [r, 0, 0]);
  for (const y of [.1, .24, .7, .82]) face(GILT, [l, y, 0], [l, y + .045, 0], [r, y + .045, 0], [r, y, 0]);
  face(GILT, [0, .34, 0], [-.11, .48, 0], [0, .62, 0], [.11, .48, 0]);
}
/** The bookcase before the passage, 0,0 its left end on the floor. It is hinged at its right
 *  end and opens like a door into the room. It is DEPTH deep: open, its side shows at the free
 *  end. As it opens it also moves ASIDE to the right, so that the side leaves the ladder in sight. */
const DEPTH = .38, ASIDE = .55;
export function secretCase(g, t, open) {
  const k = eased('passage', open, t, 1.1), w = 2.4, h = 4.5, a = k * 1.32;
  // every point goes round the hinge; the free end grows as it comes nearer
  // z is how far behind the front the point is
  const at = (x, y, z = 0) => { const far = w - x, near = (far * Math.sin(a) - z * Math.cos(a)) * .15; return [w + ASIDE * k - far * Math.cos(a) - z * Math.sin(a), -h / 2 - (y - h / 2) * (1 + near * .3) + near * .5]; };
  const quad = (c, x, y, wide, high) => poly(g, c, ...at(x, y), ...at(x, y + high), ...at(x + wide, y + high), ...at(x + wide, y));
  greyed(THINGS_GREY, () => {
    if (k) {
      rect(g, '#0d0a10', 0, -h, w, h); for (let r = 0; r < 9; r++) for (let i = 0; i < 4; i++) rect(g, '#2a2530', Math.max(.06, i * .66 - (r % 2) * .33), -h + .06 + r * .5, Math.min(.6, w - .06 - Math.max(.06, i * .66 - (r % 2) * .33)), .42);
      // the ladder is always there behind the case
      for (const x of [w / 2 - .35, w / 2 + .35]) rect(g, '#d8bd7c', x - .035, -h, .07, h); for (let y = .3; y < h; y += .3) rect(g, '#d8bd7c', w / 2 - .35, -y - .035, .7, .07);
      const side = (c, z, y, deep, high) => poly(g, c, ...at(0, y, z), ...at(0, y + high, z), ...at(0, y + high, z + deep), ...at(0, y, z + deep));
      side(shade(WOOD, -.12), 0, 0, DEPTH, h); side(shade(WOOD, -.38), DEPTH - .05, 0, .05, h);
      for (const [y, high] of [[.42, 1.6], [2.2, 1.85]]) { side(shade(WOOD, -.4), .09, y, DEPTH - .2, high); side(shade(WOOD, -.22), .09, y, DEPTH - .24, high - .05); }
      side(shade(WOOD, -.3), 0, 0, DEPTH, .24); side(LIGHT, 0, h - .16, DEPTH, .16); side(shade(WOOD, -.45), 0, h - .24, DEPTH, .08);
    }
    quad(WOOD, 0, 0, w, h); quad('#24170f', .16, .3, w - .32, h - .62);
    const rows = 4, each = (h - .62) / rows;
    for (let r = 0; r < rows; r++) {
      const y = .3 + r * each;
      for (let x = .2, i = 0; x < w - .4; i++) { const s = r * 31 + i * 3.7, wide = Math.min(.2 + rnd(s) * .15, w - .2 - x), high = (each - .24) * (.72 + rnd(s + 5.3) * .26), c = SPINES[Math.floor(rnd(s + 7.1) * SPINES.length)]; if (rnd(s + 2) > .07) { quad(c, x, y, wide - .025, high); quad(shade(c, .2), x, y, .05, high); if (i % 2) quad(BRASS, x, y + high * .78, wide - .025, .05); } x += wide; }
      quad(LIGHT, .16, y - .08, w - .32, .08);
    }
    quad(shade(WOOD, -.2), 0, 0, w, .24); quad(LIGHT, 0, .3, .07, h - .5); quad(LIGHT, 0, h - .16, w, .16); quad(shade(WOOD, -.4), 0, h - .24, w, .08);
  });
}
