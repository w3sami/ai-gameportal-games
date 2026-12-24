// preserves store: the furniture drawn for it
import { line, place, poly, rect, rnd, shade } from '../props.js';
import { BATH, CLOTH, COPPER, DARK, IRON, JAR, OAK, MOUTHS, RED, STEEL, blob } from '../rooms/preserves-plan.js';

// ---- the wall: blue-green stone, arched recesses with one great jar in each, planks along the foot
export function wall(g, w, h) {
  rect(g, '#3f6a72', 0, -h, w, h);
  for (let r = 0; r < 13; r++) for (let x = -(r % 2) * .8, i = 0; x < w; i++) { const b = 1.3 + rnd(r * 9 + i) * .7, y = -1.7 - r * .78, c = shade('#5b8c93', (rnd(r * 5 + i * 3) - .5) * .2), l = Math.max(0, x + .04), e = Math.min(w, x + b - .04); if (e > l) { poly(g, c, l, y, l + .06, y - .7, e - .05, y - .7, e, y); rect(g, shade(c, .15), l + .06, y - .7, Math.max(0, e - l - .11), .07); } x += b; }
  recess(g, 4.4, 3.6, 1.6, '#8a3a4c'); recess(g, 17.9, 6.5, 1.35, '#8a6a34');
  rect(g, '#6b4a30', 0, -1.75, w, 1.75);
  for (let x = 0, i = 0; x < w; x += .8, i++) { const c = shade('#96693f', (rnd(i * 3) - .5) * .2); rect(g, c, x + .03, -1.7, .74, 1.5); rect(g, shade(c, .2), x + .03, -1.7, .08, 1.5); }
  rect(g, '#5a3a22', 0, -.24, w, .24); rect(g, '#c08d55', 0, -1.85, w, .16);
  rect(g, '#6e4a2e', 0, -h, w, .4); rect(g, '#93683f', 0, -h + .33, w, .08);
}
// m: its middle, y: its foot, r: half its width, c: the jam in its jar
const recess = (g, m, y, r, c) => {
  const arc = (d) => [0, 1, 2, 3, 4, 5, 6].flatMap((i) => [m - Math.cos(i / 6 * Math.PI) * (r + d), -y - 1.7 - Math.sin(i / 6 * Math.PI) * (r + d) * .7]);
  poly(g, '#7f8a86', m - r - .2, -y + .14, ...arc(.2), m + r + .2, -y + .14); poly(g, '#2c454c', m - r, -y, ...arc(0), m + r, -y);
  bigJar(g, m, -y, r * .72, c);
};
/** A jar as a large plain shape with a blank label, so that nobody takes it for trash:
 *  2 wide and 2.4 tall at size 1. */
function bigJar(g, x, y, S, c) {
  place(g, x, y, S, () => {
    poly(g, '#8fa6a6', -.82, 0, -1, -.2, -1, -1.4, -.66, -1.8, -.66, -2, .66, -2, .66, -1.8, 1, -1.4, 1, -.2, .82, 0);
    poly(g, shade(c, -.25), -.76, -.08, -.88, -.24, -.88, -1.34, -.62, -1.66, .62, -1.66, .88, -1.34, .88, -.24, .76, -.08); poly(g, c, -.76, -.08, -.88, -.24, -.88, -1.34, -.62, -1.66, .1, -1.66, .1, -.08);
    rect(g, '#a89c84', -.5, -1.2, 1, .72);
    poly(g, '#7d4a4e', -.86, -1.86, -.7, -2.4, .7, -2.4, .86, -1.86);
  });
}
// the cloth under every shelf: one dark colour and a few wide points
const cloth = (g, y, w) => { const n = Math.max(2, Math.round(w / .8)), d = w / n; for (let i = 0; i < n; i++) poly(g, i % 2 ? '#7a3038' : '#8d3a42', i * d, y, (i + 1) * d, y, (i + 1) * d, y + .12, (i + .5) * d, y + .42, i * d, y + .12); };

export function lamp(g) {
  rect(g, '#2a211c', -.03, -1.5, .06, 1.5); const light = g.createLinearGradient(0, 0, 0, 5); light.addColorStop(0, '#fff0b038'); light.addColorStop(1, '#fff0b000'); poly(g, light, -.4, .3, .4, .3, 2.2, 5, -2.2, 5);
  // a preserving jar for a shade
  blob(g, '#fff3c0', 0, .12, .2, 8); poly(g, '#cfe6ee80', -.34, .5, -.38, -.1, -.26, -.26, .26, -.26, .38, -.1, .34, .5); rect(g, '#d9b45a', -.29, -.42, .58, .18); rect(g, '#f4d98a', -.29, -.42, .3, .18);
}
/** The two open jars between whose mouths the rubber ring shoots, lying in the air and facing
 *  each other; 0,0 is the mouth of the left one. */
export function openJars(g) {
  for (const [x, flip] of [[0, 1], [MOUTHS.b - MOUTHS.a, -1]]) place(g, x, 0, 1, () => {
    poly(g, '#9fc4c8', .06, -.36, -.14, -.36, -.3, -.52, -.96, -.52, -1.06, -.42, -1.06, .42, -.96, .52, -.3, .52, -.14, .36, .06, .36);
    poly(g, '#54808a', .06, -.29, -.17, -.29, -.33, -.44, -.92, -.44, -.98, -.38, -.98, .38, -.92, .44, -.33, .44, -.17, .29, .06, .29);
    poly(g, '#7fa6ac', -.36, -.36, -.88, -.36, -.88, -.24, -.36, -.24); rect(g, '#24383e', .02, -.3, .07, .6);
    for (const n of [-.13, -.03]) rect(g, '#d6eaec', n, -.41, .05, .82);
  }, 0, flip);
}
/** The beetroot jar tipped against the bath: its slice has got out, and its juice too. 0,0 is
 *  the middle of its foot on the floor. */
export function beetJar(g) {
  poly(g, '#d82a80', -.5, 0, -.2, -.07, .7, -.09, 1.2, -.05, 1.4, 0);
  place(g, 0, -.32, 1, () => {
    poly(g, '#9fc4c8', -.42, .02, -.5, -.1, -.5, -.8, -.34, -1, -.34, -1.16, .34, -1.16, .34, -1, .5, -.8, .5, -.1, .42, .02);
    poly(g, '#3f2a3c', -.36, -.04, -.43, -.12, -.43, -.78, -.28, -.96, -.28, -1.1, .28, -1.1, .28, -.96, .43, -.78, .43, -.12, .36, -.04);
    poly(g, '#d82a80', -.36, -.04, -.43, -.12, -.43, -.34, .43, -.82, .43, -.12, .36, -.04);
    for (const [x, y] of [[-.18, -.25], [.2, -.42]]) { blob(g, '#7a1046', x, y, .2, 10); blob(g, '#ff9cc6', x, y, .15, 10); blob(g, '#d82a80', x, y, .1, 10); }
    rect(g, '#c4dcde', -.38, -1.2, .76, .09);
  }, .85);
}
/** A bare board in the air: nothing stands on it but the trash. */
export function board(g, { w }) { cloth(g, .1, w); rect(g, DARK, 0, .05, w, .2); }
/** The range, and the copper bath on it. The jars in it are drawn as hazards. */
export function bath(g, { w, h }, t) {
  const rim = BATH.rim;
  rect(g, IRON, .1, -.95, w - .2, .85); rect(g, shade(IRON, .2), .1, -.95, w - .2, .1); for (const x of [.25, w - .55]) rect(g, '#23292f', x, -.12, .3, .12);
  for (const x of [.5, 1.95, 3.4]) { rect(g, '#23292f', x, -.75, 1.1, .5); for (let i = 0; i < 4; i++) { const y = .22 + Math.sin(t * 9 + i * 2 + x) * .08; poly(g, i % 2 ? '#ffc23a' : '#ff7a2a', x + .06 + i * .25, -.27, x + .19 + i * .25, -.27 - y * 1.5, x + .31 + i * .25, -.27); } for (let i = 1; i < 4; i++) rect(g, STEEL, x + i * .275 - .02, -.75, .04, .5); }
  // behind the jars: the far side of the bath and the boiling water
  poly(g, shade(COPPER, -.5), 0, -rim, .12, -h + .32, w - .12, -h + .32, w, -rim); poly(g, '#8fc4cc', .1, -rim, .16, -h + .55, w - .16, -h + .55, w - .1, -rim);
  for (let i = 0; i < 12; i++) { const f = (t * 1.3 + rnd(i)) % 1; blob(g, '#d8f0f2', .3 + rnd(i + 5) * (w - .6), -h + .62 - Math.sin(f * Math.PI) * .1, .1 * Math.sin(f * Math.PI) + .01, 6); }
  poly(g, shade(COPPER, -.25), 0, -rim, w, -rim, w - .12, -.95, .12, -.95); poly(g, COPPER, 0, -rim, w * .6, -rim, w * .55, -.95, .12, -.95); rect(g, shade(COPPER, .4), -.06, -rim - .06, w + .12, .1);
  for (let x = .35; x < w; x += .48) blob(g, shade(COPPER, .35), x, -1.07, .04, 6);
  for (const d of [-1, 1]) { const x = d < 0 ? 0 : w; line(g, shade(COPPER, -.4), .1, x, -rim + .12, x + d * .22, -rim + .12, x + d * .22, -1.02, x + d * -.05, -1.02); }
}
/** The giant jar. A board to press the cucumbers down covers its left half. */
export function giantJar(g, { w, h }, t) {
  const y = -JAR.water;
  poly(g, '#b8dcd8', .14, 0, 0, -.3, 0, -h + .75, .22, -h + .3, w - .22, -h + .3, w, -h + .75, w, -.3, w - .14, 0);
  poly(g, '#5f9a5c', .2, -.1, .1, -.34, .1, -h + .78, .16, y, w - .16, y, w - .1, -h + .78, w - .1, -.34, w - .2, -.1); poly(g, '#86bd72', .1, -.34, .1, -h + .78, .16, y, w * .62, y, w * .5, -.1, .2, -.1);
  rect(g, '#cdeaa6', .16, y, w - .32, .09);
  // dill, garlic and peppercorns on the bottom
  for (const [x, a] of [[.5, .06], [w - .5, -.08]]) place(g, x, -.12, 1, () => { line(g, '#2f6b34', .06, 0, 0, 0, -1.9); for (let i = 0; i < 6; i++) for (const d of [-1, 1]) line(g, '#3f7f3a', .04, 0, -.4 - i * .26, d * .3, -.62 - i * .26); }, a + Math.sin(t * 1.1 + x) * .05);
  for (let i = 0; i < 9; i++) blob(g, '#2f4a2a', .4 + rnd(i) * (w - .8), -.16 - rnd(i + 3) * .1, .05, 6);
  for (let i = 0; i < 9; i++) { const f = (t * .35 + rnd(i * 3)) % 1; blob(g, '#dff5c0', .35 + rnd(i + 20) * (w - .7) + Math.sin(t * 3 + i) * .05, -.4 - f * (JAR.water - .5), .05 + rnd(i) * .04, 6); }
  // glass: shine down the left side and the rolled rim
  poly(g, '#ffffff66', .26, -.6, .26, -h + 1, .5, -h + .8, .5, -.9); rect(g, '#ffffff50', .62, -h + 1.1, .09, 2.1);
  rect(g, '#7f9f9c', .1, -h + .16, w - .2, .18);
  rect(g, DARK, 0, -h + .08, JAR.board, .16); rect(g, OAK, .5, -h + .18, .6, .2);
}
/** The sealing machine: a cast frame, its ram wound up and at rest. */
export function sealer(g, { w, h }, t) {
  const m = w / 2, a = t * .6, c = '#4a8a78';
  rect(g, '#1c2a2e60', .2, -h + 1, w - .4, h - 1);
  for (const [x, d] of [[0, 1], [w, -1]]) { poly(g, shade(c, -.35), x - d * .12, 0, x + d * .4, 0, x + d * .3, -.5, x + d * .3, -h + 1, x, -h + 1, x, -.5); poly(g, d > 0 ? c : shade(c, -.12), x - d * .12, 0, x + d * .22, 0, x + d * .16, -.5, x + d * .16, -h + 1, x, -h + 1, x, -.5); for (const y of [.25, 1.6, 2.9]) blob(g, '#d9b45a', x + d * .14, -y, .06, 6); }
  poly(g, shade(c, -.3), -.1, -h + .1, w + .1, -h + .1, w + .1, -h + 1, m + .5, -h + 1.35, m - .5, -h + 1.35, -.1, -h + 1); poly(g, c, -.1, -h + .1, w * .62, -h + .1, w * .5, -h + 1.35, m - .5, -h + 1.35, -.1, -h + 1);
  rect(g, STEEL, m - .42, -h + 1.25, .84, .16); rect(g, DARK, -.12, -h + .12, w + .24, .07);
  rect(g, '#6b757e', m - .24, -h + 1.41, .48, .3); rect(g, '#dfe8ee', m - .24, -h + 1.41, .14, .3);
  poly(g, shade(c, -.45), m - .5, -3.65, m + .5, -3.65, m + .72, -3.4, m + .72, -3.12, m - .72, -3.12, m - .72, -3.4); poly(g, shade(c, -.2), m - .5, -3.65, m + .1, -3.65, m + .16, -3.12, m - .72, -3.12, m - .72, -3.4); rect(g, STEEL, m - .75, -3.14, 1.5, .2);
  // the plate it stamps on, let into the floor
  rect(g, IRON, m - .85, -.08, 1.7, .08); rect(g, STEEL, m - .85, -.08, 1.7, .03);
  // the flywheel and a dial
  place(g, .42, -h + .62, 1, () => { blob(g, shade(c, .2), 0, 0, .36, 12); blob(g, shade(c, -.4), 0, 0, .26, 12); for (let i = 0; i < 3; i++) place(g, 0, 0, 1, () => rect(g, shade(c, .2), -.3, -.035, .6, .07), i * Math.PI / 3); blob(g, '#d9b45a', 0, 0, .08, 7); }, a);
  place(g, w - .45, -h + .62, 1, () => { blob(g, '#d9b45a', 0, 0, .27, 10); blob(g, CLOTH, 0, 0, .21, 10); place(g, 0, 0, 1, () => poly(g, RED, -.03, .03, 0, -.19, .03, .03), Math.sin(t * 1.3) * .5); });
}
/** A low cabinet with a great jar behind each glass door. */
export function cabinet(g, { w, h }) {
  const c = '#b0813f';
  rect(g, shade(c, -.25), 0, -h, w, h - .15); for (const x of [.1, w - .4]) rect(g, DARK, x, -.18, .3, .18);
  for (const x of [.12, w / 2 + .05]) { const d = w / 2 - .17; rect(g, c, x, -h + .28, d, h - .56); rect(g, shade(c, .25), x, -h + .28, d, .06); rect(g, '#2b3a3a', x + .14, -h + .44, d - .28, h - .88); bigJar(g, x + d / 2, -.44, .6, x < 1 ? '#7a4a5e' : '#6a6f3c'); poly(g, '#ffffff28', x + .14, -h + 1.4, x + .14, -h + .44, x + .75, -h + .44); }
  for (const x of [w / 2 - .14, w / 2 + .09]) rect(g, '#d9b45a', x, -1.45, .06, .32);
  rect(g, DARK, -.02, -h + .1, w + .04, .1); cloth(g, -h + .15, w);
}
