// east-corridor: the frames of the family portraits, and what stands under them
import { line, place, poly, rect, ring, shade } from '../props.js';
import { painting } from './paintings.js';

const GILT = '#d9a63c', MARBLE = '#d6cfc2', WOOD = '#8a4f2c';
const eight = (x, y, w, h, c) => [x + c, y, x + w - c, y, x + w, y + c, x + w, y + h - c, x + w - c, y + h, x + c, y + h, x, y + h - c, x, y + c];
/** A gilt frame with cut corners and a flat cornice to stand on, 0,0 its left lower corner.
 *  ground: the colour behind the sitter; who: a name in paintings.js for one who stays in. */
export function frame(g, { w, h, ground = '#4a4440', who }) {
  poly(g, '#00000030', ...eight(.1, -h + .16, w, h, .34));
  poly(g, shade(GILT, -.3), ...eight(0, -h + .04, w, h - .04, .34)); poly(g, GILT, .34, 0, 0, -.34, 0, -h + .06, w - .1, -h + .06, .12, -.3);
  poly(g, shade(GILT, .35), ...eight(.09, -h + .13, w - .18, h - .22, .3)); poly(g, shade(GILT, -.15), ...eight(.14, -h + .18, w - .28, h - .32, .3));
  poly(g, ground, ...eight(.2, -h + .24, w - .4, h - .44, .3)); g.save(); g.beginPath(); const c = eight(.2, -h + .24, w - .4, h - .44, .3); for (let i = 0; i < c.length; i += 2) g.lineTo(c[i], c[i + 1]); g.closePath(); g.clip();
  if (who) { const k = Math.max((w - .4) / 1.5, (h - .44) / 2); place(g, w / 2, 0, k, () => { g.translate(0, .2 - .2 / k); g.beginPath(); g.rect(-.75, -2.2, 1.5, 2); g.clip(); painting(g, who); }); } else { poly(g, shade(ground, .14), .2, -h, w * .7, -h, .2, -h * .3); poly(g, shade(ground, -.2), w, 0, w * .3, 0, w, -h * .6); }
  g.restore();
  // leaves at the lower corners, a shell in the middle, and the cornice
  for (const [x, d] of [[.17, 1], [w - .17, -1]]) { poly(g, shade(GILT, -.1), x - d * .16, -.12, x + d * .1, -.36, x + d * .32, -.06, x + d * .06, .05); poly(g, shade(GILT, .4), x - d * .1, -.12, x + d * .08, -.28, x + d * .1, -.08); }
  poly(g, shade(GILT, -.1), w / 2 - .26, -.1, w / 2 - .14, -.24, w / 2 + .14, -.24, w / 2 + .26, -.1, w / 2, .1); poly(g, shade(GILT, .4), w / 2 - .18, -.1, w / 2 - .1, -.19, w / 2, -.19, w / 2, .04);
  rect(g, shade(GILT, -.3), .02, -h + .12, w - .04, .07); rect(g, GILT, -.08, -h, w + .16, .14); rect(g, shade(GILT, .5), -.08, -h, w + .16, .05);
}
/** A chest of drawers with bowed legs; a lamp and small family pictures stand on it. */
export function dresser(g, { w, h }) {
  for (const [x, d] of [[.12, -1], [w - .12, 1]]) poly(g, '#4e2c1a', x - .1, -.4, x + .1, -.4, x + d * .1 + .05, 0, x + d * .1 - .1, 0);
  rect(g, WOOD, .02, -h + .12, w - .04, h - .46); rect(g, shade(WOOD, .2), .02, -h + .12, .1, h - .46); rect(g, shade(WOOD, -.3), w - .12, -h + .12, .1, h - .46);
  const each = (h - .66) / 3;
  for (let i = 0; i < 3; i++) {
    const y = -h + .2 + i * each, out = i === 1 ? .07 : 0;
    if (out) rect(g, '#2a150c', .14, y - .02, w - .28, each);
    rect(g, '#a2622f', .16 - out, y + out, w - .32 + out * 2, each - .07); poly(g, shade('#a2622f', .25), .16 - out, y + out, w - .16 + out, y + out, w - .24, y + .06 + out, .24, y + .06 + out, .24, y + each - .13, .16 - out, y + each - .07 + out);
    for (const x of [.6, w - .6]) { line(g, GILT, .045, x - .13, y + .16 + out, x - .09, y + .26 + out, x + .09, y + .26 + out, x + .13, y + .16 + out); poly(g, shade(GILT, .4), ...ring(6, .04).map((v, k) => v + (k % 2 ? y + .16 + out : x))); }
    // a stocking caught in the open drawer
    if (out) { poly(g, '#c06a86', w * .42, y + .02, w * .42 + .22, y + .02, w * .42 + .26, y + .4, w * .42 + .4, y + .52, w * .42 + .3, y + .6, w * .42 + .06, y + .48); rect(g, '#e8d8c0', w * .42, y + .02, .22, .08); }
  }
  poly(g, shade(WOOD, -.2), .3, -.38, w - .3, -.38, w - .7, -.24, w / 2, -.12, .7, -.24);
  rect(g, shade(MARBLE, -.2), -.1, -h + .06, w + .2, .1); rect(g, MARBLE, -.1, -h, w + .2, .09); rect(g, shade(MARBLE, .5), -.1, -h, w + .2, .035);
  // small oval pictures and an oil lamp
  for (const [x, k, c] of [[.42, 1, '#b98a78'], [.95, .75, '#7f94a8']]) place(g, x, -h, k, () => { poly(g, shade(GILT, -.3), .1, 0, .24, 0, .08, -.3); poly(g, GILT, ...ring(10, .3, .3).map((v, i) => (i % 2 ? v * 1.2 - .34 : v * .85))); poly(g, '#e8dcc4', ...ring(10, .22, .3).map((v, i) => (i % 2 ? v * 1.2 - .34 : v * .85))); poly(g, c, -.15, -.14, -.08, -.3, .08, -.3, .15, -.14); poly(g, '#5a4038', ...ring(7, .09).map((v, i) => (i % 2 ? v - .41 : v))); });
  place(g, w - .5, -h, 1, () => { poly(g, GILT, -.2, 0, .2, 0, .08, -.12, .14, -.3, -.14, -.3, -.08, -.12); poly(g, '#7fae9e', -.24, -.36, -.14, -.54, .14, -.54, .24, -.36, .12, -.26, -.12, -.26); poly(g, '#a9d0c2', -.24, -.36, -.14, -.54, 0, -.54, -.02, -.26, -.12, -.26); poly(g, '#dfeef0', -.09, -.54, -.14, -.74, -.07, -1.02, .07, -1.02, .14, -.74, .09, -.54); poly(g, '#ffd98a', -.05, -.56, 0, -.8, .05, -.56); });
}
/** A marble pedestal with a brass plate and no bust, so that one can stand on it. */
export function pedestal(g, { w, h }) {
  const side = shade(MARBLE, -.25), lit = shade(MARBLE, .4);
  rect(g, side, 0, -.2, w, .2); rect(g, MARBLE, 0, -.2, w * .55, .2); rect(g, MARBLE, .08, -.32, w - .16, .13); rect(g, lit, .08, -.32, w - .16, .04);
  rect(g, side, .18, -h + .26, w - .36, h - .56); rect(g, MARBLE, .18, -h + .26, (w - .36) * .6, h - .56);
  for (let x = .27; x < w - .3; x += .16) { rect(g, shade(MARBLE, -.38), x, -h + .36, .05, h - .76); rect(g, lit, x + .05, -h + .36, .025, h - .76); }
  poly(g, side, .16, -h + .28, w - .16, -h + .28, w, -h + .12, 0, -h + .12); rect(g, MARBLE, -.05, -h, w + .1, .14); rect(g, lit, -.05, -h, w + .1, .05);
  rect(g, GILT, w / 2 - .16, -h * .5 - .09, .32, .18); rect(g, shade(GILT, .4), w / 2 - .16, -h * .5 - .09, .32, .05);
}
/** A long runner in the colours of the gallery. */
export function runner(g, { w }) {
  poly(g, '#6b2740', .12, 0, w - .12, 0, w, .24, 0, .24); poly(g, '#a8485e', .3, .04, w - .3, .04, w - .24, .2, .24, .2);
  for (let x = .6; x < w - .5; x += .7) { poly(g, '#d9b45a', x, .12, x + .16, .06, x + .32, .12, x + .16, .18); }
  for (let y = .02; y < .24; y += .07) for (const [x, d] of [[.1 - y * .4, -1], [w - .1 + y * .4, 1]]) line(g, '#e8d3a0', .03, x, y, x + d * .16, y + .02);
}
/** A brass picture lamp over a frame, 0,0 on the wall; its light falls down over it. */
export function pictureLamp(g) {
  const light = g.createLinearGradient(0, 0, 0, 2.6); light.addColorStop(0, '#fff0b04a'); light.addColorStop(1, '#fff0b000'); poly(g, light, -.4, 0, .4, 0, 1.2, 2.6, -1.2, 2.6);
  line(g, shade(GILT, -.25), .06, 0, -.5, 0, -.2, 0, -.05); poly(g, GILT, ...ring(7, .1).map((v, i) => (i % 2 ? v - .5 : v)));
  poly(g, shade(GILT, -.2), -.5, 0, -.42, -.18, .42, -.18, .5, 0); poly(g, shade(GILT, .3), -.5, 0, -.42, -.18, .1, -.18, .06, 0); rect(g, '#fff3c0', -.42, 0, .84, .05);
}
/** A fern in a glazed pot on a small round table. */
export function fern(g, f, t) {
  for (const d of [-1, 1]) line(g, '#4e2c1a', .07, 0, -.5, d * .1, -.2, d * .34, 0);
  rect(g, '#4e2c1a', -.05, -.7, .1, .5); rect(g, WOOD, -.42, -.76, .84, .09); rect(g, shade(WOOD, .3), -.42, -.76, .84, .03);
  for (let i = 0; i < 9; i++) {
    const a = (i - 4) * .36, long = 1.05 - Math.abs(i - 4) * .04, sway = Math.sin(t * 1.3 + i) * .02, c = i % 2 ? '#3f8a4c' : '#2f6e40';
    place(g, 0, -1.2, 1, () => { poly(g, c, -.07, 0, -.17, -long * .45, 0, -long, .1, -long * .45, .07, 0); poly(g, shade(c, .22), -.07, 0, -.17, -long * .45, 0, -long, -.01, -long * .4); }, a + sway);
  }
  poly(g, '#2f6f86', -.32, -1.24, .32, -1.24, .22, -.76, -.22, -.76); poly(g, '#4f9ab4', -.32, -1.24, -.04, -1.24, -.06, -.76, -.22, -.76); rect(g, '#7fc0d4', -.35, -1.28, .7, .1);
}
