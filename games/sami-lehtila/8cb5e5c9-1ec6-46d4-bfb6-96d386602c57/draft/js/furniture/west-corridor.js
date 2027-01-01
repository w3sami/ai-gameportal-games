// west-corridor: the furniture drawn for it. An old seadog has hung up his memories here
import { line, place, poly, rect, ring, shade } from '../props.js';
import { ANCHOR, POOLS, LIGHTHOUSE, STORM, SHIP, TAU } from '../rooms/west-corridor-plan.js';

const OAK = '#96602f', BRASS = '#d9a63c', GILT = '#c79a45';
const facet = (g, c, x, y, w, h, d = .06) => { rect(g, c, x, y, w, h); poly(g, shade(c, .22), x, y, x + w, y, x + w - d, y + d, x + d, y + d, x + d, y + h - d, x, y + h); poly(g, shade(c, -.25), x + w, y, x + w, y + h, x, y + h, x + d, y + h - d, x + w - d, y + h - d, x + w - d, y + d); };
const disc = (g, c, x, y, r, n = 10) => place(g, x, y, 1, () => poly(g, c, ...ring(n, r, .3)));

// ---- what is in the paintings: (g, w, h, t) over the canvas, 0,0 its bottom left corner
const BAR = .2;
// a strip of sea from `top` down, its waves sliding by
function sea(g, w, top, low, color, tall, wide, slide) {
  const pts = [0, low], from = -((slide % wide) + wide) % wide - wide;
  for (let x = from; x < w + wide; x += wide) pts.push(x, top + tall, x + wide * .62, top - tall, x + wide, top + tall);
  poly(g, color, ...pts, w, low);
  for (let x = from; x < w + wide; x += wide) poly(g, shade(color, .4), x + wide * .3, top, x + wide * .62, top - tall, x + wide * .82, top);
}
function lighthouse(g, w, h, t) {
  const y = -(POOLS[0][1] - LIGHTHOUSE.up - BAR);
  rect(g, '#e2a070', 0, -h, w, h); rect(g, '#eec08c', 0, -h * .72, w, h); disc(g, '#fff0c0', 1.5, y - .32, .34, 12);
  for (const [x, u, k] of [[.3, 1.62, .9], [1.7, 1.75, .7]]) poly(g, '#f8dcb4', x, -u, x + .2 * k, -u - .14, x + .6 * k, -u - .1, x + .9 * k, -u);
  poly(g, '#5b5f78', 2.2, y + .1, 2.45, y - .22, 3, y - .26, 3.3, y + .1); poly(g, '#7d8098', 2.2, y + .1, 2.45, y - .22, 2.7, y - .2, 2.6, y + .1);
  poly(g, '#fff0b060', 2.72, y - 1.02, 0, y - 1.3 - Math.sin(t) * .15, 0, y - .7 - Math.sin(t) * .15);
  poly(g, '#ece4d4', 2.55, y - .22, 2.61, y - .92, 2.85, y - .92, 2.92, y - .22); for (const u of [.36, .66]) poly(g, '#b8433c', 2.565, y - u, 2.585, y - u - .15, 2.87, y - u - .15, 2.89, y - u);
  rect(g, '#3a3f55', 2.56, y - .95, .34, .06); rect(g, '#ffe28a', 2.63, y - 1.1, .2, .16); poly(g, '#b8433c', 2.58, y - 1.1, 2.73, y - 1.25, 2.88, y - 1.1);
  sea(g, w, y, 0, '#4f94b4', .05, .55, t * .12); sea(g, w, y + .32, 0, '#3b7a9e', .06, .7, -t * .16); sea(g, w, y + .66, 0, '#2c6288', .06, .85, t * .2);
}
function storm(g, w, h, t) {
  const y = -(POOLS[1][1] - STORM.up - BAR), flash = t % 6.3 > 6.1 ? 1 : 0;
  rect(g, flash ? '#8f97b8' : '#3c4460', 0, -h, w, h); poly(g, '#565f80', 0, -1.3, 1.4, -1.5, w, -1.2, w, 0, 0, 0);
  for (const [x, u, r, c] of [[.3, 1.75, .42, '#252b42'], [1, 1.85, .4, '#2f3650'], [1.8, 1.8, .46, '#252b42'], [2.6, 1.86, .4, '#2f3650'], [3.2, 1.75, .42, '#252b42']]) disc(g, c, x + Math.sin(t * .3 + x) * .06, -u, r, 8);
  poly(g, '#ffe37a', 2.62, -1.5, 2.8, -1.5, 2.68, -1.26, 2.82, -1.26, 2.5, y - .02, 2.6, -1.18, 2.48, -1.18);
  place(g, .75, y + .02, 1, () => { poly(g, '#6a4128', -.36, -.2, .34, -.24, .2, .06, -.2, .06); rect(g, '#d8cbb0', -.02, -.75, .04, .55); poly(g, '#e8dcc4', .03, -.74, .03, -.28, .3, -.32); poly(g, '#b8433c', -.03, -.66, -.03, -.3, -.24, -.3); }, Math.sin(t * 1.5) * .22);
  sea(g, w, y, 0, '#4a7f8c', .1, .8, t * .35); sea(g, w, y + .34, 0, '#356a7a', .11, .95, -t * .4); sea(g, w, y + .7, 0, '#265262', .1, 1.1, t * .5);
}
// the bow half of a three-master, seen close by. The anchor hangs against her side
function ship(g, w, h, t) {
  rect(g, '#7fa9b8', 0, -h, w, h); rect(g, '#a8c6c8', 0, -.8, w, .8);
  const hx = ANCHOR.x - SHIP.x - BAR, hy = -(ANCHOR.hole - SHIP.up - BAR);
  for (const [x, k] of [[.85, .8], [1.5, 1], [2.15, .85]]) { rect(g, '#5a3a20', x - .035, -h, .07, .7); poly(g, '#d8cdb8', x - .3 * k, -h, x + .3 * k, -h, x + .34 * k, -.98, x, -1.06, x - .34 * k, -.98); poly(g, '#f0e6d0', x - .3 * k, -h, x, -h, x, -1.06, x - .34 * k, -.98); }
  line(g, '#5a3a20', .06, 0, -1.12, .4, -.84);
  // hull: light bow, dark side, a gilt band and the gun ports
  poly(g, '#70452a', .1, -.94, .5, -.84, 1.95, -.84, 2.05, -1, w, -1.04, w, 0, .5, 0, .28, -.45); poly(g, '#8f5c38', .1, -.94, .5, -.84, 1.3, -.84, 1.1, -.5, .27, -.47); poly(g, '#583420', .28, -.3, w, -.3, w, 0, .5, 0, .36, -.2);
  poly(g, '#d9b45a', .1, -.94, .5, -.84, 1.95, -.84, 2.05, -1, w, -1.04, w, -.97, 2.08, -.94, 1.98, -.77, .48, -.77, .13, -.87);
  for (const x of [1.25, 1.65, 2.05]) { rect(g, '#d9b45a', x - .03, -.61, .24, .22); rect(g, '#2a1a14', x, -.58, .18, .16); }
  poly(g, '#d9b45a', ...ring(9, .13).map((v, i) => v + (i % 2 ? hy : hx))); disc(g, '#1b100c', hx, hy, .085, 8);
  sea(g, w, -.14, 0, '#3b7a9e', .05, .5, t * .15);
}
// a gentleman of eight arms
function octopus(g, w, h, t) {
  const m = w / 2; rect(g, '#4a5a4e', 0, -h, w, h); poly(g, '#5a6c5e', 0, -h, w * .6, -h, 0, -.2);
  for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const s = Math.sin(t * 1.4 + i + d) * .03; line(g, i % 2 ? '#a24f62' : '#c06a78', .1, m + d * .1, -.42, m + d * (.26 + i * .1), -.12 - i * .1 + s, m + d * (.42 + i * .07), -.1 - i * .17, m + d * (.42 + i * .05), -.26 - i * .16 - s); }
  poly(g, '#a24f62', m - .24, -.3, m - .33, -.72, m - .2, -.98, m + .2, -.98, m + .33, -.72, m + .24, -.3); poly(g, '#cf7c88', m - .24, -.3, m - .33, -.72, m - .2, -.98, m, -.98, m - .06, -.3);
  poly(g, '#23253a', m - .34, -.9, m + .34, -.9, m + .34, -.96, m + .19, -.98, m + .16, -1.2, m - .16, -1.2, m - .19, -.98, m - .34, -.96); rect(g, '#b8433c', m - .185, -1.02, .37, .06);
  for (const d of [-1, 1]) { rect(g, '#fff6e6', m + d * .12 - .055, -.74, .11, .12); rect(g, '#23253a', m + d * .12 - .02, -.7, .045, .07); }
  for (const d of [-1, 1]) poly(g, '#23253a', m, -.5, m + d * .22, -.56, m + d * .16, -.45); disc(g, BRASS, m + .12, -.68, .09, 9); disc(g, '#dcecef', m + .12, -.68, .065, 9); rect(g, '#23253a', m + .1, -.7, .04, .06);
}
// a whale with something in its spout
function whale(g, w, h, t) {
  rect(g, '#dcae88', 0, -h, w, h); rect(g, '#e9c8a0', 0, -.8, w, .8); const s = Math.sin(t * 2) * .03;
  for (const d of [-1, 1]) line(g, '#eaf6f6', .07, .62, -.72, .62 + d * .06, -.98, .62 + d * .22, -1.02 + s, .62 + d * .28, -.88);
  place(g, .62, -1.08 + s * 2, .5, () => { poly(g, '#f0c23a', -.22, 0, .2, 0, .24, -.2, -.24, -.18); poly(g, '#f0c23a', .1, -.14, .14, -.4, .34, -.4, .34, -.18); poly(g, '#d8722c', .32, -.32, .46, -.28, .32, -.24); rect(g, '#23253a', .22, -.35, .05, .05); });
  poly(g, '#3f5f80', .16, -.1, .14, -.5, .34, -.72, .8, -.72, 1.12, -.42, 1.22, -.7, 1.04, -.88, 1.26, -.84, 1.42, -.94, 1.36, -.72, 1.32, -.3, 1.1, -.1); poly(g, '#5f82a4', .14, -.5, .34, -.72, .8, -.72, .96, -.57, .4, -.44); poly(g, '#d8dfe0', .16, -.12, .15, -.34, .6, -.26, .9, -.1);
  rect(g, '#1c2438', .34, -.48, .06, .07); sea(g, w, -.2, 0, '#4f8a9c', .04, .42, t * .15);
}
const SCENES = { lighthouse, storm, ship, octopus, whale };
/** A painting in a heavy gilt frame. The moulding on top is what one stands on. */
export function picture(g, { w, h, scene }, t) {
  rect(g, '#00000030', .1, -h + .15, w, h);
  rect(g, shade(GILT, -.2), 0, -h, w, h); poly(g, shade(GILT, .12), 0, 0, 0, -h, w, -h, w - BAR, -h + BAR, BAR, -h + BAR, BAR, -BAR); rect(g, shade(GILT, -.5), BAR - .04, -h + BAR - .04, w - BAR * 2 + .08, h - BAR * 2 + .08);
  g.save(); g.translate(BAR, -BAR); g.beginPath(); g.rect(0, -h + BAR * 2, w - BAR * 2, h - BAR * 2); g.clip(); SCENES[scene](g, w - BAR * 2, h - BAR * 2, t); g.restore();
  // shells in the lower corners, the moulding over the top
  for (const x of [.12, w - .12]) place(g, x, -.02, 1, () => shell(g, .17, shade(GILT, .3)));
  rect(g, shade(GILT, -.4), -.02, -h + .12, w + .04, .06); rect(g, GILT, -.08, -h, w + .16, .13); rect(g, shade(GILT, .55), -.08, -h, w + .16, .05);
}
function shell(g, r, c) { const n = 5; for (let i = 0; i < n; i++) { const a = Math.PI + i / n * Math.PI, b = a + Math.PI / n; poly(g, shade(c, i % 2 ? -.22 : .1 - i * .05), 0, 0, Math.cos(a) * r, Math.sin(a) * r, Math.cos((a + b) / 2) * r * 1.12, Math.sin((a + b) / 2) * r * 1.12, Math.cos(b) * r, Math.sin(b) * r); } }

// ---- a sconce: a brass shell with an arm. 0,0 is where the flame sits
export function sconce(g, { way }) {
  const light = g.createRadialGradient(0, -.1, .1, 0, -.1, 1.5); light.addColorStop(0, '#ffdf9038'); light.addColorStop(1, '#ffdf9000'); poly(g, light, ...ring(16, 1.5));
  const back = -way * .34; place(g, back, .75, 1, () => { poly(g, shade(BRASS, -.4), -.1, -.05, .1, -.05, .05, .4, 0, .5, -.05, .4); shell(g, .36, BRASS); });
  line(g, shade(BRASS, -.35), .11, back, .7, back * .5, .86, 0, .72, 0, .45); line(g, shade(BRASS, .15), .05, back, .68, back * .5, .84, 0, .7, 0, .45);
  poly(g, shade(BRASS, -.1), -.24, .32, .24, .32, .12, .48, -.12, .48); rect(g, shade(BRASS, .4), -.26, .29, .52, .06); rect(g, '#efe4cc', -.1, .02, .2, .28); rect(g, '#fffaf0', -.1, .02, .07, .28); poly(g, '#efe4cc', .04, .02, .13, .02, .12, .2, .06, .16); rect(g, '#2a1a14', -.015, -.05, .03, .08);
}

// ---- the console table, with a ship in a bottle and a bell on it
export function consoleTable(g, { w, h }) {
  for (const [x, d] of [[.22, 1], [w - .22, -1]]) { poly(g, shade(OAK, -.35), x - .13, -h + .6, x + .16, -h + .6, x + d * .22 + .07, -h * .45, x + d * .02 + .08, -.12, x + .1 - d * .1, 0, x - .1 - d * .1, 0, x + d * .02 - .06, -h * .45); poly(g, shade(OAK, .1), x - .13, -h + .6, x, -h + .6, x + d * .22 - .01, -h * .45, x + d * .02, -.12, x - d * .1, 0, x - .1 - d * .1, 0, x + d * .02 - .06, -h * .45); }
  rect(g, shade(OAK, -.4), .4, -.62, w - .8, .1); poly(g, shade(OAK, -.2), .3, -h + .55, w - .3, -h + .55, w / 2 + .3, -h + .82, w / 2 - .3, -h + .82);
  facet(g, shade(OAK, -.08), .06, -h + .14, w - .12, .46, .05); for (const x of [.2, w / 2 + .06]) { facet(g, shade(OAK, .06), x, -h + .2, w / 2 - .26, .32, .04); disc(g, BRASS, x + w / 4 - .13, -h + .37, .06, 7); }
  place(g, w / 2, -h + .72, 1, () => shell(g, .22, BRASS));
  rect(g, shade(OAK, -.3), -.04, -h + .1, w + .08, .07); rect(g, shade(OAK, .4), -.08, -h, w + .16, .11); rect(g, shade(OAK, .65), -.08, -h, w + .16, .04);
  // the bottle on its cradle
  place(g, .88, -h, 1, () => {
    for (const x of [-.32, .3]) poly(g, shade(OAK, -.3), x - .09, 0, x + .09, 0, x + .05, -.14, x - .05, -.14);
    poly(g, '#a9cfd0', -.62, -.26, -.54, -.12, .4, -.12, .55, -.25, .84, -.28, .84, -.42, .55, -.45, .4, -.62, -.54, -.62, -.62, -.48); poly(g, '#4f8a9c', -.62, -.26, -.54, -.12, .4, -.12, .52, -.24);
    poly(g, '#7a4a2a', -.36, -.3, .2, -.3, .12, -.2, -.28, -.2); for (const x of [-.2, .04]) { rect(g, '#5a3a20', x - .01, -.56, .025, .26); poly(g, '#fff6e6', x + .02, -.55, x + .02, -.34, x + .17, -.36); }
    poly(g, '#ffffff80', -.5, -.58, .34, -.58, .4, -.53, -.52, -.53); rect(g, '#a8683a', .84, -.41, .13, .12);
  });
  place(g, w - .5, -h, 1, () => { rect(g, shade(OAK, -.3), -.3, -.07, .6, .07); for (const d of [-1, 1]) line(g, shade(OAK, -.15), .06, d * .26, 0, d * .26, -.62); rect(g, shade(OAK, .1), -.32, -.66, .64, .08); poly(g, shade(BRASS, -.25), -.08, -.56, .08, -.56, .2, -.18, -.2, -.18); poly(g, shade(BRASS, .25), -.08, -.56, -.01, -.56, -.03, -.18, -.2, -.18); disc(g, shade(BRASS, -.4), 0, -.14, .05, 6); });
}

// ---- the tall clock with a porthole for a face. The weight of its pendulum is a little fish
export function shipClock(g, { w, h }, t) {
  const m = w / 2, a = Math.sin(t * Math.PI) * .2;
  facet(g, shade(OAK, -.22), .02, -.95, w - .04, .95, .08); facet(g, shade(OAK, -.05), .22, -.78, w - .44, .56, .06); rect(g, shade(OAK, -.5), -.04, -.14, w + .08, .14);
  facet(g, shade(OAK, -.2), .2, -3.55, w - .4, 2.6, .07); rect(g, '#1b1420', .4, -3.35, w - .8, 2.2);
  g.save(); g.beginPath(); g.rect(.4, -3.35, w - .8, 2.2); g.clip();
  place(g, m, -3.5, 1, () => { rect(g, shade(BRASS, -.1), -.025, 0, .05, 1.65); poly(g, shade(BRASS, -.2), -.22, 1.8, -.05, 1.62, .16, 1.7, .26, 1.8, .16, 1.92, -.05, 1.98); poly(g, shade(BRASS, .35), -.22, 1.8, -.05, 1.62, .16, 1.7, .26, 1.8); poly(g, BRASS, -.18, 1.8, -.36, 1.66, -.36, 1.95); rect(g, '#1b1420', .1, 1.75, .04, .04); }, a);
  for (const [x, y] of [[.52, .7], [w - .62, 1]]) { rect(g, shade(BRASS, -.3), x + .04, -3.35, .02, y); rect(g, shade(BRASS, -.05), x, -3.35 + y, .1, .38); }
  poly(g, '#ffffff18', .4, -1.6, .4, -2.5, 1.2, -3.35, 1.2, -2.7); g.restore();
  // the head
  facet(g, shade(OAK, -.12), .03, -5.3, w - .06, 1.75, .08); rect(g, shade(OAK, -.4), -.02, -3.62, w + .04, .12);
  const cy = -4.42; disc(g, shade(BRASS, -.35), m, cy, .7, 14); disc(g, BRASS, m, cy, .65, 14); disc(g, shade(BRASS, -.4), m, cy, .52, 14); disc(g, '#f3ead2', m, cy, .48, 14);
  for (let i = 0; i < 8; i++) disc(g, shade(BRASS, .5), m + Math.cos(i / 8 * TAU + .4) * .59, cy + Math.sin(i / 8 * TAU + .4) * .59, .04, 6);
  for (let i = 0; i < 12; i++) { const b = i / 12 * TAU, r = i % 3 ? .38 : .33; line(g, '#3a2a24', i % 3 ? .025 : .045, m + Math.cos(b) * r, cy + Math.sin(b) * r, m + Math.cos(b) * .44, cy + Math.sin(b) * .44); }
  for (const [b, r, k] of [[t * .1, .34, .04], [t * .1 / 12 + 2, .22, .06]]) line(g, '#23253a', k, m, cy, m + Math.sin(b) * r, cy - Math.cos(b) * r); disc(g, '#b8433c', m, cy, .05, 7);
  rect(g, shade(OAK, -.4), -.02, -h + .22, w + .04, .1); poly(g, shade(OAK, -.05), -.12, -h + .1, w + .12, -h + .1, w + .02, -h + .26, -.02, -h + .26); rect(g, shade(OAK, .4), -.14, -h, w + .28, .12); rect(g, shade(OAK, .65), -.14, -h, w + .28, .045);
}

// ---- the sea chest, shut on a sleeve that did not fit in
export function seaChest(g, { w, h }) {
  const IRON = '#4a5262', body = h * .6;
  for (let i = 0; i < 3; i++) { const y = -body + i * body / 3; rect(g, shade(OAK, -.18 - i * .06), 0, y, w, body / 3); rect(g, shade(OAK, .06), 0, y, w, .04); }
  poly(g, shade(OAK, -.05), 0, -body, .1, -h + .18, .25, -h, w - .25, -h, w - .1, -h + .18, w, -body); poly(g, shade(OAK, .2), .1, -h + .18, .25, -h, w - .25, -h, w - .1, -h + .18); rect(g, shade(OAK, .55), .2, -h, w - .4, .05); rect(g, shade(OAK, -.55), 0, -body - .03, w, .06);
  for (const x of [.24, w - .44]) { rect(g, IRON, x, -h, .2, h); rect(g, shade(IRON, .3), x, -h, .06, h); for (const y of [.15, .55, .75, 1.05, 1.3]) disc(g, shade(IRON, .55), x + .11, -y, .035, 6); }
  poly(g, '#5f8a9a', w * .66, -body - .04, w * .66 + .3, -body - .04, w * .66 + .34, -body + .32, w * .66 + .06, -body + .36); for (const k of [.1, .22]) rect(g, '#e8e2d2', w * .66 + .03, -body + k, .28, .05);
  facet(g, BRASS, w / 2 - .2, -body - .16, .4, .42, .05); disc(g, '#1b1420', w / 2, -body + .02, .06, 7); rect(g, '#1b1420', w / 2 - .025, -body + .02, .05, .13);
  for (const [x, d] of [[0, -1], [w, 1]]) line(g, shade(IRON, .1), .06, x, -body + .2, x + d * .1, -body + .28, x + d * .1, -body + .5, x, -body + .56);
}
/** A ship's wheel on the wall. */
export function wheel(g) {
  for (let i = 0; i < 8; i++) place(g, 0, 0, 1, () => { rect(g, shade(OAK, i % 2 ? -.2 : .05), -.045, -.86, .09, .86); poly(g, shade(OAK, .25), -.07, -.68, .07, -.68, .05, -.9, -.05, -.9); }, i / 8 * TAU + .2);
  g.lineJoin = 'round'; const rim = ring(16, .55); line(g, shade(OAK, -.35), .17, ...rim, rim[0], rim[1], rim[2], rim[3]); line(g, shade(OAK, .15), .07, ...rim, rim[0], rim[1], rim[2], rim[3]); disc(g, BRASS, 0, 0, .17, 9); disc(g, shade(BRASS, .4), -.02, -.02, .09, 8);
}
