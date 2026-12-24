// nursery: the furniture drawn for it, and the toy robot that has the batteries
import { THINGS_GREY, greyed, line, place, poly, rect, shade } from '../props.js';
import { BED, FIGURES, RAILS, STEP, TAU, TUNNEL, block, disc, slab, starPoints } from '../rooms/nursery-plan.js';

const PINE = '#d9a866', WHITE = '#efe6d6', RED = '#d8483e', BLUE = '#3f78c4', GREEN = '#4fa35e', YELLOW = '#e8b23e';
/** A board on brackets, its top at 0. */
function board(g, w, c = PINE) {
  for (const x of [.35, w - .47]) { poly(g, shade(c, -.45), x, .15, x + .12, .15, x + .12, .62, x, .5); }
  slab(g, c, 0, 0, w, .18, .05);
}
// ---- a window to the night, with curtains full of stars
export function nightWindow(g, { w, h }) {
  slab(g, WHITE, 0, -h, w, h, .07); rect(g, '#1f2c50', .17, -h + .17, w - .34, h - .34); poly(g, '#2d3f70', .17, -h + .17, w * .7, -h + .17, .17, -h * .3);
  const mx = w * .62, my = -h * .68; disc(g, '#fbeeb8', mx, my, .42, 14); disc(g, '#1f2c50', mx - .2, my - .08, .36, 14);
  for (const [x, y] of [[.3, .75], [.45, .45], [.8, .3], [.72, .88], [.25, .25]]) poly(g, '#fbeeb8', ...starPoints(w * x, -h * y, .08));
  rect(g, WHITE, w / 2 - .05, -h, .1, h); rect(g, WHITE, 0, -h * .5, w, .1);
  for (const d of [0, 1]) place(g, d * w, 0, 1, () => {
    poly(g, '#7d62b8', -.3, -h - .12, .85, -h - .12, .5, -h * .55, .12, -.75, .28, .25, -.3, .25); poly(g, '#9a82d0', -.3, -h - .12, .2, -h - .12, .02, -.75, .02, .25, -.3, .25); rect(g, YELLOW, -.32, -.85, .48, .13);
    for (const [x, y] of [[.32, -h + .35], [-.12, -h + .9], [.12, -h + 1.5], [-.12, -.2]]) poly(g, YELLOW, ...starPoints(x, y, .12));
  }, 0, d ? -1 : 1);
  slab(g, PINE, -.55, -h - .24, w + 1.1, .13, .03); for (const x of [-.6, w + .6]) disc(g, YELLOW, x, -h - .18, .15, 8);
}
// ---- the bunk bed
export function bunkBed(g, { w, h }) {
  const bunk = (up, c, pillow) => {
    slab(g, WHITE, .1, -up, w - .2, .3, .05);
    poly(g, c, pillow ? 1.15 : .15, -up - .03, w - .15, -up - .03, w - .15, -up + .42, w - .5, -up + .34, 1.9, -up + .44, 1.15, -up + .36); poly(g, shade(c, .3), 1.15, -up - .03, w - .15, -up - .03, w - .15, -up + .06, 1.15, -up + .06);
    for (let x = 1.5; x < w - .4; x += .62) poly(g, shade(c, .5), ...starPoints(x, -up + .2, .1));
    poly(g, '#f6f1e6', .2, -up + .02, .24, -up - .2, .95, -up - .22, 1.08, -up + .02); poly(g, '#d5ccc0', .7, -up - .21, .95, -up - .22, 1.08, -up + .02, .8, -up + .02);
    slab(g, PINE, 0, -up + .3, w, .3, .06);
  };
  rect(g, '#00000026', .15, -BED.high + .5, w - .3, BED.high - BED.low - .55); rect(g, '#00000033', .15, -BED.low + .5, w - .3, BED.low - .5);
  bunk(BED.low, BLUE, true); bunk(BED.high, RED, true);
  // two drawers under the lower bunk
  for (const x of [.3, w / 2 + .08]) { slab(g, shade(PINE, -.12), x, -.9, w / 2 - .38, .75, .06); disc(g, YELLOW, x + w / 4 - .19, -.52, .09, 8); }
  for (const x of [0, w - .24]) { slab(g, shade(PINE, .05), x, -h, .24, h, .05); disc(g, RED, x + .12, -h - .1, .17, 9); }
  // the ladder, for those who climb it the proper way
  for (const x of [w - 1.35, w - .55]) slab(g, shade(PINE, .15), x, -BED.high - .5, .12, BED.high + .5, .03);
  for (let y = .45; y < BED.high + .4; y += .6) slab(g, shade(PINE, .15), w - 1.3, -y, .85, .11, .03);
}
// ---- the railway. Sleepers and rails, and a tunnel at either end
function tunnel(g, x) {
  const { half: r, high: h } = TUNNEL, c = '#5f9a58';
  poly(g, shade(c, -.2), x - r - .12, 0, x - r, -h * .7, x - r * .45, -h - .05, x + r * .5, -h, x + r, -h * .65, x + r + .15, 0); poly(g, c, x - r - .12, 0, x - r, -h * .7, x - r * .45, -h - .05, x + r * .1, -h, x - r * .2, 0);
  poly(g, '#c9b89a', x - .5, 0, x - .5, -.72, x - .28, -1.08, x + .28, -1.08, x + .5, -.72, x + .5, 0); poly(g, '#1d1826', x - .4, 0, x - .4, -.68, x - .22, -.97, x + .22, -.97, x + .4, -.68, x + .4, 0);
}
function rails(g, from, to) {
  for (let x = from; x < to; x += .38) rect(g, '#7a5232', x, -.05, .2, .07);
  rect(g, '#9fb0c0', from, -.1, to - from, .05);
}
export function railway(g, { w }) { rails(g, .2, w - .2); for (const x of [0, w]) tunnel(g, x); }
export function trainShelf(g, { w }) { board(g, w); const out = (w - (RAILS.to - RAILS.from)) / 2; g.translate(out, 0); rails(g, .2, RAILS.to - RAILS.from - .2); for (const x of [0, RAILS.to - RAILS.from]) tunnel(g, x); }
// ---- three big blocks for steps
export function steps(g) {
  const s = STEP.size; [[0, 0, GREEN, 2], [1, 0, YELLOW, 1], [1, 1, BLUE, 0]].forEach(([x, y, c, f]) => place(g, (x + .5) * s, -(y + .5) * s, 1, () => block(g, c, s, FIGURES[f])));
}
export function bear(g) {
  const c = '#a8713f';
  for (const d of [-1, 1]) { disc(g, shade(c, -.15), d * .42, -.18, .24, 9); disc(g, '#e0bd90', d * .44, -.16, .13, 8); poly(g, shade(c, -.1), d * .3, -.85, d * .62, -.5, d * .5, -.36, d * .22, -.6); disc(g, c, d * .28, -1.48, .16, 9); disc(g, '#e0bd90', d * .28, -1.47, .08, 7); }
  disc(g, c, 0, -.52, .43, 11); disc(g, '#e0bd90', 0, -.5, .26, 10); disc(g, c, 0, -1.2, .38, 11); disc(g, '#e0bd90', 0, -1.08, .18, 9); disc(g, '#3a2420', 0, -1.15, .07, 7);
  for (const d of [-1, 1]) disc(g, '#3a2420', d * .15, -1.28, .045, 7); line(g, '#3a2420', .03, -.08, -1.02, 0, -.98, .08, -1.02);
  poly(g, RED, 0, -.85, -.24, -.97, -.24, -.73); poly(g, RED, 0, -.85, .24, -.97, .24, -.73);
}
export function bearShelf(g, { w }) { board(g, w); place(g, w - .75, 0, 1, () => bear(g)); }
export function towerShelf(g, { w }) { board(g, w, '#c98f58'); }
/** Picture books, a stacking ring and a ball. */
export function bookShelf(g, { w }) {
  board(g, w); let x = .15;
  [[.2, .95, RED], [.16, .8, BLUE], [.24, 1.05, GREEN], [.17, .85, YELLOW]].forEach(([bw, bh, c]) => { slab(g, c, x, -bh, bw, bh, .03); rect(g, shade(c, .5), x, -bh + .15, bw, .06); x += bw + .02; });
  [[.3, RED], [.25, YELLOW], [.2, GREEN], [.14, BLUE]].forEach(([r, c], i) => slab(g, c, w - .42 - r, -.16 - i * .16, r * 2, .16, .04)); disc(g, RED, w - .42, -.72, .1, 8);
}
export function kite(g, { w }) {
  const pts = [[0, -1.3], [.85, -.3], [0, 1.2], [-.85, -.3]], cs = [RED, YELLOW, GREEN, BLUE]; g.rotate(.3);
  pts.forEach((p, i) => poly(g, cs[i], 0, -.3, ...p, ...pts[(i + 1) % 4])); line(g, WHITE, .05, 0, -1.3, 0, 1.2); line(g, WHITE, .05, -.85, -.3, .85, -.3);
  line(g, WHITE, .04, 0, 1.2, .25, 1.6, -.1, 2, .2, 2.4); for (const [x, y] of [[.2, 1.6], [-.05, 2]]) for (const d of [-1, 1]) poly(g, d > 0 ? RED : YELLOW, x, y, x + d * .2, y - .11, x + d * .2, y + .11);
}
export function moonLamp(g, f) {
  rect(g, '#5a5460', -.025, -1.1, .05, .75); disc(g, '#ffeeb01c', 0, .1, 1.1, 16); disc(g, '#f6e2a0', 0, .1, .52, 14); disc(g, '#fff4cc', -.08, .02, .38, 12);
  for (const [x, y, r] of [[.2, .25, .1], [-.18, .3, .07], [.12, -.12, .08]]) disc(g, '#dfc67e', x, y, r, 7);
}

// ---- the toy robot sits on the floor. While there is trash in the room it is a toy like
// the others, grey and still, with a lamp on its chest for every piece of trash; each one
// collected lights a lamp. When the room is clean it gets its colours and a smile, and the
// hatch on its belly stands open with the batteries in it. It never moves about: here what
// moves is dangerous. room: { left, of } pieces of trash in the room.
export function robot(g, t, got, room) {
  const { left = 0, of = 6 } = room ?? {}, clean = left === 0, giving = clean && !got, c = '#5fb7b0', dark = '#35506a';
  greyed(giving ? 0 : THINGS_GREY, () => {
    // legs stretched out to the sides, arms down
    for (const d of [-1, 1]) {
      poly(g, dark, d * .25, -.42, d * .9, -.34, d * .9, -.08, d * .25, -.08); slab(g, RED, d > 0 ? .85 : -1.13, -.5, .28, .5, .05);
      line(g, dark, .16, d * .58, -1.35, d * .86, -.95, d * .76, -.55); disc(g, RED, d * .76, -.5, .16, 8); disc(g, '#c9d2dc', d * .6, -1.36, .16, 9);
    }
    slab(g, c, -.6, -1.62, 1.2, 1.5, .09);
    rect(g, dark, -.12, -1.76, .24, .16);
    // the head hangs until the room is clean
    place(g, 0, -1.72, 1, () => {
      slab(g, c, -.48, -.86, .96, .84, .08); for (const d of [-1, 1]) slab(g, YELLOW, d > 0 ? .48 : -.6, -.6, .12, .32, .03);
      rect(g, dark, -.03, -1.06, .06, .2); disc(g, giving ? '#ffe14a' : '#8a7a5a', 0, -1.1, .11, 8);
      slab(g, '#22303f', -.38, -.7, .76, .54, .04);
      if (giving) { for (const d of [-1, 1]) { disc(g, '#8dff9a', d * .18, -.52, .1, 10); disc(g, '#ffffff', d * .18 - .03, -.55, .035, 6); } line(g, '#8dff9a', .05, -.2, -.34, -.1, -.26, .1, -.26, .2, -.34); }
      else { for (const d of [-1, 1]) line(g, '#7f93a6', .05, d * .18 - .09, -.48, d * .18, -.44, d * .18 + .09, -.48); line(g, '#7f93a6', .04, -.12, -.29, ...(got ? [0, -.24] : []), .12, -.29); }
    }, clean ? 0 : .13);
    // the belly: a hatch, shut until then
    if (clean) {
      rect(g, '#1d2530', -.4, -1.02, .8, .74); poly(g, shade(c, -.3), -.4, -1.02, -.78, -.94, -.78, -.2, -.4, -.28); poly(g, shade(c, .2), -.44, -.95, -.74, -.89, -.74, -.28, -.44, -.35);
    } else { slab(g, shade(c, .12), -.4, -1.02, .8, .74, .05); disc(g, dark, .28, -.65, .05, 7); poly(g, dark, .02, -.92, -.16, -.6, -.02, -.6, -.08, -.38, .14, -.7, 0, -.7); }
  });
  if (giving) for (const x of [-.3, .04]) { slab(g, '#2b2f3f', x, -.86, .27, .56, .04); slab(g, '#ffb52e', x, -.86, .27, .2, .04); rect(g, '#dfe6ec', x + .08, -.93, .11, .07); poly(g, '#ffe14a', x + .16, -.62, x + .07, -.47, x + .13, -.47, x + .1, -.34, x + .2, -.51, x + .14, -.51); }
  for (let i = 0; i < of; i++) { const x = (i - (of - 1) / 2) * Math.min(.18, 1 / of), lit = !got && i < of - left; disc(g, '#22303f', x, -1.3, .085, 8); disc(g, lit ? '#6dff62' : '#5b6672', x, -1.3, .06, 8); }
}
