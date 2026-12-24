// east bathroom: the furniture drawn for it
import { along } from '../motion.js';
import { line, poly, rect, ring, rnd, shade } from '../props.js';
import { BRASS, CHINA, MINT, MIXER, SHOWER, TUB, WARM, blob, clamp, flow, water } from '../rooms/east-bathroom-plan.js';

const WOOD = '#8a4f36';
// ---- the wall: warm tiles up to the shoulder of the shower, fans on plaster above
export function wall(g, w, h) {
  rect(g, '#8c2f4c', 0, -h, w, h);
  for (let r = 0; r < 5; r++) for (let i = -1; i <= w / 1.25; i++) { const x = i * 1.25 + (r % 2) * .625 + .4, y = -6.6 - r * 1.05; if (y - .6 < -h + .3) continue; for (let n = 0; n < 5; n++) { const a = -Math.PI * (.1 + n * .2), b = a - Math.PI * .15; poly(g, n % 2 ? '#a94562' : '#b8546c', x, y, x + Math.cos(a) * .56, y + Math.sin(a) * .56, x + Math.cos(b) * .56, y + Math.sin(b) * .56); } }
  rect(g, '#c98a70', 0, -6.1, w, 6.1);
  for (let r = 0; r < 9; r++) for (let i = 0; i < w / .64; i++) { const x = i * .64 + .02, y = -.35 - (r + 1) * .62, band = r === 4; rect(g, band ? (i % 2 ? '#2f8f7c' : '#f6e2b8') : shade('#f0ab8a', (rnd(r * 37 + i * 1.9) - .5) * .16), x, y, .6, .58); if (!band && rnd(i * 2.3 + r * 7) < .12) poly(g, '#ffd9c2', x + .06, y + .4, x + .4, y + .06, x + .52, y + .06, x + .06, y + .52); }
  rect(g, '#f6e2b8', 0, -6.12, w, .2); rect(g, '#2f8f7c', 0, -5.94, w, .07); rect(g, '#2f8f7c', 0, -.33, w, .33); rect(g, '#5cb8a2', 0, -.33, w, .07); rect(g, '#f6e2b8', 0, -h, w, .28); rect(g, '#b98a5a', 0, -h + .28, w, .07);
}
const plank = (g, w) => { rect(g, shade(CHINA, -.3), 0, .08, w, .13); rect(g, '#ffffff', -.05, 0, w + .1, .09); };
const brackets = (g, w) => { for (const x of [.3, w - .3]) { rect(g, shade(BRASS, -.25), x - .04, .1, .08, .5); poly(g, shade(BRASS, .2), x - .04, .6, x + .04, .6, x + .28, .2, x + .18, .2); } };
const flask = (g, c, x, k) => { poly(g, shade(c, -.2), x - .16, 0, x - .16, -k + .15, x - .06, -k, x + .06, -k, x + .16, -k + .15, x + .16, 0); poly(g, shade(c, .3), x - .16, 0, x - .16, -k + .15, x - .06, -k, x, -k, x, 0); rect(g, BRASS, x - .08, -k - .13, .16, .14); };

// ---- the shower corner
export function tray(g, { w }) {
  // a glass screen behind the water
  poly(g, '#d8f0ee38', .1, 0, w - .1, 0, w - .1, -6, .1, -6); poly(g, '#ffffff30', .3, -1, 1.5, -5.6, 1.9, -5.6, .7, -1);
  for (const x of [.06, w - .12]) rect(g, shade(BRASS, .1), x, -6.05, .07, 6.05); rect(g, shade(BRASS, .3), .06, -6.08, w - .12, .08);
  rect(g, shade(CHINA, -.25), -.05, -.16, w + .1, .16); rect(g, '#ffffff', -.05, -.16, w + .1, .06);
}
export function caddy(g, { w }) { brackets(g, w); flask(g, '#4f9a78', 1.25, .62); flask(g, '#e2a23a', 1.56, .45); plank(g, w); }
export function radiator(g, { w, h }) {
  for (const x of [.12, w - .26]) rect(g, shade(BRASS, -.3), x, -.3, .14, .3);
  const n = 5, d = w / n; for (let i = 0; i < n; i++) { rect(g, shade(CHINA, -.32), i * d + .02, -h + .22, d - .05, h - .46); rect(g, CHINA, i * d + .02, -h + .22, (d - .05) * .55, h - .46); }
  for (const y of [-h + .42, -.55]) rect(g, shade(CHINA, -.18), 0, y, w, .12);
  // a towel drying on it
  poly(g, '#2f8f7c', .5, -h + .1, 1.3, -h + .1, 1.3, -.95, .5, -.95); poly(g, '#56b8a2', .5, -h + .1, .92, -h + .1, .92, -.95, .5, -.95); for (const y of [-1.15, -1.32]) rect(g, '#f6e2b8', .5, y, .8, .08);
  rect(g, shade(WOOD, -.2), -.06, -h, w + .12, .18); rect(g, shade(WOOD, .45), -.06, -h, w + .12, .08);
}

// ---- the tub: one end is a high back to lean on
export function tub(g, { w, h }) {
  for (const x of [.8, w - .8]) { const d = x < 1.5 ? -1 : 1; poly(g, shade(BRASS, -.2), x - .22, -.6, x + .22, -.6, x + d * .22, -.2, x + d * .36, 0, x - .1 * d, 0, x - .14 * d, -.25); poly(g, shade(BRASS, .35), x - .22, -.6, x, -.6, x + d * .05, -.2, x - .14 * d, -.25); }
  // the inside of the back, then the body
  poly(g, shade(MINT, -.45), w - 1.9, -h, w - .9, -h - .82, w + .02, -h - .9, w - .1, -h);
  poly(g, shade(MINT, -.28), 0, -h + .1, w - 1.7, -h + .1, w - .8, -h - .35, w + .02, -h - .86, w - .08, -1.5, w - .5, -.75, w - 1, -.45, .9, -.45, .4, -.8, .12, -1.4); poly(g, MINT, 0, -h + .1, w - 1.7, -h + .1, w * .7, -h, w * .62, -1.2, w * .56, -.45, .9, -.45, .4, -.8, .12, -1.4); poly(g, shade(MINT, .55), .22, -h + .3, .5, -h + .3, .62, -1.2, .85, -.75, .6, -.8, .34, -1.3);
  // a gilded sun on its side
  for (let i = 0; i < 7; i++) { const a = Math.PI + i * Math.PI / 6; poly(g, shade(BRASS, .25), w * .42 + Math.cos(a - .1) * .26, -.95 + Math.sin(a - .1) * .26, w * .42 + Math.cos(a) * .62, -.95 + Math.sin(a) * .62, w * .42 + Math.cos(a + .1) * .26, -.95 + Math.sin(a + .1) * .26); } poly(g, shade(BRASS, .25), w * .42 - .2, -.95, w * .42 - .14, -1.09, w * .42, -1.15, w * .42 + .14, -1.09, w * .42 + .2, -.95);
  for (let i = 0; i < 6; i++) blob(g, i % 2 ? '#dff0f2' : '#ffffff', .5 + i * .24, -h - .02 - .06 * (i % 3), .17 + .05 * (i % 2), 8, i);
  // the rim: level, then up along the back
  poly(g, shade(CHINA, -.22), -.12, -h, w - 1.3, -h, w - .95, -h - .9, w + .14, -h - .9, w + .1, -h - .7, w - .8, -h - .7, w - 1.15, -h + .2, -.06, -h + .2); poly(g, '#ffffff', -.12, -h, w - 1.3, -h, w - .95, -h - .9, w + .14, -h - .9, w + .13, -h - .81, w - .88, -h - .81, w - 1.23, -h + .09, -.1, -h + .09);
}
export function mat(g, { w }) { poly(g, '#b8405a', .15, -.09, w - .15, -.09, w, .1, 0, .1); for (let i = 0; i < 9; i++) rect(g, '#f6c6a8', .3 + i * (w - .6) / 9, -.03, .18, .05); }

/** The mixer over the tub with its pipes. Its lever shows who gets the water next, and
 *  what the hot water has reached is red. It does not hurt. 0,0 is the mixer. */
export function mixer(g, h, t) {
  const { shower, hose, lever } = water(t), [mx, mu] = MIXER;
  const way = [[0, 0], [6 - mx, 0], [6 - mx, mu - 8.1], [SHOWER.x - mx, mu - 8.1], [SHOWER.x - mx, mu - SHOWER.up - .9]], down = [[.1, .1], [.55, .7], [.5, 1.6], [.15, 2.3], [.2, mu - TUB.h]];
  const part = (points, k) => { // the first k of a path
    const long = points.slice(1).map(([x, y], i) => Math.hypot(x - points[i][0], y - points[i][1])), out = [...points[0]]; let left = k * long.reduce((a, b) => a + b);
    for (const [i, d] of long.entries()) { if (left <= 0) break; const f = Math.min(1, left / d); out.push(points[i][0] + (points[i + 1][0] - points[i][0]) * f, points[i][1] + (points[i + 1][1] - points[i][1]) * f); left -= d; }
    return out;
  };
  const heat = (since, long) => [clamp(1 + since / WARM), clamp(1 - (since - long) / .8)];
  const [a, fadeA] = heat(shower, flow.pour), [b, fadeB] = heat(hose, 3.6);
  line(g, '#7d5636', .22, .3, 0, 2.55, 0, 2.55, mu - 11.2); line(g, '#c08a5c', .1, .3, -.04, 2.51, -.04, 2.51, mu - 11.2);
  line(g, '#7d5636', .22, ...way.flat()); line(g, '#c08a5c', .1, ...way.flat());
  line(g, '#5c7180', .2, ...down.flat()); line(g, '#a9bccb', .1, ...down.flat());
  g.save(); for (const [path, k, fade] of [[way, a, fadeA], [down, b, fadeB]]) if (k > .01 && fade > 0) { g.globalAlpha = fade; line(g, '#e2342e', .24, ...part(path, k)); line(g, '#ff9a4a', .1, ...part(path, k)); } g.restore();
  for (const [x, y] of way.slice(1, 4)) { poly(g, '#8a6a4a', x - .17, y - .17, x + .17, y - .17, x + .17, y + .17, x - .17, y + .17); rect(g, '#d0a878', x - .17, y - .17, .17, .3); }
  // the body with a dial, and the lever: left for the shower, down for the hose
  poly(g, '#8a621c', -.5, -.2, -.36, -.3, .36, -.3, .5, -.2, .5, .2, .36, .3, -.36, .3, -.5, .2); poly(g, '#e8b64a', -.5, -.2, -.36, -.3, .36, -.3, .5, -.2, .5, -.02, -.5, -.02);
  poly(g, '#fff6e0', ...ring(10, .25)); const turn = along(lever, [[0, Math.PI / 2], [1, Math.PI]]), c = Math.cos(turn), s = Math.sin(turn);
  line(g, '#8f1722', .17, 0, 0, c * .72, s * .72); line(g, '#ff5a4a', .09, -.02, -.02, c * .7 - .02, s * .7 - .02); blob(g, '#e2342e', c * .78, s * .78, .16, 8); blob(g, '#ff9a8a', c * .78 - .04, s * .78 - .05, .07, 6);
}

// ---- above and to the right
export function shelf(g, { w }) {
  brackets(g, w); rect(g, shade(BRASS, -.1), .5, .42, w - 1, .07);
  for (const [x, c] of [[.8, '#e2a23a'], [w - 1.65, '#2f8f7c']]) { rect(g, shade(c, -.15), x, .4, .8, .95); rect(g, shade(c, .2), x, .4, .42, .95); rect(g, '#f6e2b8', x, 1.12, .8, .09); }
  flask(g, '#7f6fae', .4, .5); flask(g, '#d8604e', w - .4, .6); plank(g, w);
}
export function washstand(g, { w, h }, t) {
  for (const x of [.1, w - .3]) { poly(g, shade(WOOD, -.3), x, -h, x + .2, -h, x + .15, 0, x + .05, 0); poly(g, shade(WOOD, .2), x, -h, x + .09, -h, x + .09, 0, x + .05, 0); }
  rect(g, shade(WOOD, -.1), .04, -h + .16, w - .08, .72); for (let i = 0; i < 3; i++) { const x = .16 + i * (w - .24) / 3; rect(g, shade(WOOD, .22), x, -h + .28, (w - .24) / 3 - .1, .48); blob(g, BRASS, x + (w - .24) / 6 - .05, -h + .52, .08); }
  // the basin and its tap
  line(g, shade(BRASS, .1), .11, 2.95, -h, 2.95, -h - .85, 2.8, -h - .98, 2.5, -h - .94, 2.42, -h - .76); rect(g, shade(BRASS, .3), 2.8, -h - .3, .34, .08);
  const a = t * .8 % 1; if (a < .4) blob(g, '#8fdcff', 2.42, -h - .7 + a * .6, .05, 6);
  poly(g, shade(CHINA, -.22), 1.55, -h - .48, 2.75, -h - .48, 2.5, -h - .05, 2.3, -h, 1.95, -h, 1.75, -h - .05); poly(g, '#ffffff', 1.55, -h - .48, 2.25, -h - .48, 2.15, -h, 1.95, -h, 1.75, -h - .05);
  rect(g, shade(CHINA, -.28), -.1, -h, w + .2, .19); rect(g, '#ffffff', -.1, -h, w + .2, .09);
}
/** The mirror cabinet without its doors: one sees what is kept there. Drawn down from its top. */
export function cabinet(g, { w }) {
  const h = 2.8; rect(g, shade(WOOD, -.25), 0, 0, w, h); rect(g, '#4a2436', .14, .22, w - .28, h - .38);
  for (const y of [1, 1.8]) rect(g, shade(WOOD, .3), .14, y, w - .28, .09);
  g.save(); g.translate(0, 1); flask(g, '#4f8fc4', .4, .5); flask(g, '#d8604e', .8, .38); rect(g, '#f0ece0', 1.08, -.36, .42, .36); rect(g, '#e2342e', 1.25, -.31, .08, .26); rect(g, '#e2342e', 1.16, -.22, .26, .08); g.restore();
  g.save(); g.translate(0, 1.8); flask(g, '#e2a23a', 1.35, .5); poly(g, MINT, .35, 0, .42, -.36, .82, -.36, .89, 0); for (const [x, c] of [[.52, '#e2342e'], [.68, '#4f8fc4']]) line(g, c, .06, x, -.3, x + .08, -.62); g.restore();
  g.save(); g.translate(0, h - .16); for (const [x, y] of [[.45, -.17], [.8, -.17], [.62, -.46]]) { blob(g, '#ffffff', x, y, .18, 9); blob(g, '#c9b8a8', x, y, .07, 7); } flask(g, '#7f6fae', 1.35, .45); g.restore();
  rect(g, shade(WOOD, -.05), -.08, 0, w + .16, .2); rect(g, shade(WOOD, .5), -.08, 0, w + .16, .08); rect(g, shade(WOOD, .1), -.05, h - .1, w + .1, .12);
}
/** A door of it, open: a mirror misted over by the steam. The loose one hangs by one hinge. */
export function door(g, { w, loose }, t) {
  const h = 2.3; rect(g, shade(WOOD, -.1), 0, 0, w, h); rect(g, shade(WOOD, .3), 0, 0, .1, h);
  rect(g, '#7fa8b4', .14, .16, w - .28, h - .3); poly(g, '#d3e8ea', .14, 1.5, w - .14, .5, w - .14, 1, .14, 2);
  // a face drawn in the mist with a finger
  if (!loose) { rect(g, '#e4ecec', .14, .16, w - .28, h - .3); const c = '#6f97a4'; for (const d of [-1, 1]) { line(g, c, .06, w / 2 + d * .1, .85, w / 2 + d * .28, .7); blob(g, c, w / 2 + d * .18, 1, .06, 6); } line(g, c, .06, w / 2 - .22, 1.5, w / 2 - .1, 1.36, w / 2 + .1, 1.36, w / 2 + .22, 1.5); line(g, c, .04, w / 2 + .12, 1.54, w / 2 + .12, 1.7 + .12 * Math.sin(t * .5)); }
  for (const y of loose ? [.35] : [.35, h - .4]) rect(g, BRASS, loose ? w - .04 : -.1, y, .14, .2);
  rect(g, shade(WOOD, .5), -.04, 0, w + .08, .09); blob(g, BRASS, loose ? .12 : w - .12, h / 2, .07);
}
export function window_(g) {
  rect(g, shade(BRASS, -.2), -.95, -1, 1.9, 2); for (let i = 0; i < 3; i++) for (let r = 0; r < 3; r++) { const x = -.82 + i * .56, y = -.87 + r * .6; rect(g, '#34506e', x, y, .52, .54); poly(g, (i + r) % 2 ? '#6f93ae' : '#567a9a', x + .06, y + .48, x + .06, y + .06, x + .46, y + .06); }
  rect(g, shade(CHINA, -.15), -1.05, 1, 2.1, .14);
}
export function lamp(g) { rect(g, shade(BRASS, -.1), -.05, 0, .1, .75); poly(g, shade(BRASS, .2), -.2, .7, .2, .7, .28, .85, -.28, .85); poly(g, '#fff0c4', ...ring(10, .42).map((v, i) => (i % 2 ? v + 1.2 : v))); poly(g, '#ffffff', -.3, 1.05, -.1, .86, .1, .86, -.16, 1.2); poly(g, '#ffe9a020', -.4, 1.4, .4, 1.4, 1.6, 4, -1.6, 4); }
