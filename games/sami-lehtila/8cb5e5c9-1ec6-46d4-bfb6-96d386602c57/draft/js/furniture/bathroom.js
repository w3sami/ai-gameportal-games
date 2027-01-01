// bathroom: the furniture drawn for it
import { comb } from '../chores.js';
import { createHero, drawHero } from '../hero.js';
import { gaze, greyed, line, place, poly, rect, ring, rnd, shade } from '../props.js';
import { BRASS, CHINA, TALL, blob, ease, flood, mix, surface } from '../rooms/bathroom-plan.js';

const WOOD = '#9a6238';
const COPPER = '#c4703c';
// ---- the wall: tiles as high as the doors, scales of a fish above them
export function wall(g, w, h) {
  g.beginPath(); g.rect(0, -h, w, h); g.clip(); // the scales start and end in the middle of one
  rect(g, '#2f7f8c', 0, -h, w, h);
  for (let r = 0; r < 12; r++) for (let i = -1; i < w; i++) { const x = i + (r % 2) * .5 + .5, y = -3.2 - r * .72; if (y < -h + .2) continue; poly(g, r % 2 ? '#37899a' : '#2b7684', x - .5, y - .5, x + .5, y - .5, x + .42, y - .12, x, y + .16, x - .42, y - .12); line(g, '#5aa9b2', .035, x - .5, y - .5, x - .42, y - .12, x, y + .16, x + .42, y - .12, x + .5, y - .5); }
  rect(g, '#7fa3b0', 0, -3.1, w, 3.1);
  for (let r = 0; r < 5; r++) for (let i = 0; i < w * 2; i++) { const band = r === 4, y = -.3 - r * .53 - .5; rect(g, band ? (i % 2 ? '#1f4f9a' : '#e8c35a') : shade((i + r) % 2 ? '#cfe3e8' : '#a8cbd6', (rnd(r * 41 + i * 1.7) - .5) * .1), i / 2 + .02, y, .46, .49); if (!band && rnd(i * 3.1 + r) < .15) poly(g, '#eef8fa', i / 2 + .06, y + .3, i / 2 + .3, y + .05, i / 2 + .4, y + .05, i / 2 + .06, y + .42); }
  rect(g, '#e9eef0', 0, -3.15, w, .16); rect(g, '#1c3f66', 0, -.3, w, .3); rect(g, '#3a659a', 0, -.3, w, .06); rect(g, '#e9eef0', 0, -h, w, .28); rect(g, '#9fb9c2', 0, -h + .28, w, .08);
}
const brackets = (g, w) => { for (const x of [.28, w - .28]) { rect(g, shade(BRASS, -.25), x - .04, 0, .08, .55); poly(g, shade(BRASS, .1), x - .04, .55, x + .04, .55, x + .3, .14, x + .2, .14); } };
const plank = (g, w) => { rect(g, '#aebfc6', 0, 0, w, .2); rect(g, '#f4f8f8', -.05, 0, w + .1, .09); };

// ---- what stands on the floor
export function tub(g, { w, h }, t) {
  const { warn } = flood(t); g.translate(Math.sin(t * 57) * .03 * warn, 0);
  for (const x of [.55, w - .55]) { const d = x < 1 ? -1 : 1; poly(g, shade(BRASS, -.2), x - .22, -.62, x + .22, -.62, x + d * .2, -.2, x + d * .34, 0, x - .1 * d, 0, x - .14 * d, -.25); poly(g, shade(BRASS, .35), x - .22, -.62, x, -.62, x + d * .05, -.2, x - .14 * d, -.25); }
  poly(g, shade(CHINA, -.3), .02, -h + .1, w - .02, -h + .1, w - .22, -1.1, w - .62, -.52, .62, -.52, .22, -1.1); poly(g, CHINA, .02, -h + .1, w * .7, -h + .1, w * .62, -1.1, w * .56, -.52, .62, -.52, .22, -1.1); poly(g, '#ffffff', .2, -h + .24, .5, -h + .24, .62, -1.1, .78, -.75, .5, -.8, .36, -1.1);
  // a wave painted round it
  for (let i = 0; i < 7; i++) { const x = .42 + i * .42; poly(g, '#2f62a8', x, -1.12, x + .1, -1.36, x + .28, -1.4, x + .36, -1.28, x + .24, -1.28, x + .2, -1.12); } rect(g, '#2f62a8', .34, -1.12, w - .68, .07);
  poly(g, shade(CHINA, -.18), -.12, -h, w + .12, -h, w + .06, -h + .2, -.06, -h + .2); poly(g, '#ffffff', -.12, -h, w + .12, -h, w + .1, -h + .08, -.1, -h + .08);
}
/** The board across the tub: drawn from its left end, on the rim. */
export function board(g, { w }) { rect(g, shade(WOOD, -.25), 0, 0, w, .13); rect(g, shade(WOOD, .35), 0, 0, w, .06); for (const x of [.15, w - .3]) rect(g, shade(WOOD, -.4), x, .13, .15, .08); }
export function washstand(g, { w, h }, t) {
  for (const x of [.12, w - .3]) { rect(g, shade(WOOD, -.35), x, -h, .18, h); rect(g, shade(WOOD, .15), x, -h, .07, h); }
  rect(g, shade(WOOD, -.35), .2, -.6, w - .4, .12); rect(g, shade(WOOD, .1), .2, -.6, w - .4, .05);
  for (const [i, c] of ['#d98a7a', '#e8dcc0', '#7fa9c4'].entries()) { rect(g, shade(c, -.15), .5 + i * .68, -.94 - (i % 2) * .1, .6, .34 + (i % 2) * .1); rect(g, shade(c, .2), .5 + i * .68, -.94 - (i % 2) * .1, .6, .08); }
  rect(g, WOOD, .06, -h + .15, w - .12, .7); for (const x of [.2, w / 2 + .06]) { rect(g, shade(WOOD, .2), x, -h + .27, w / 2 - .28, .46); blob(g, BRASS, x + w / 4 - .14, -h + .5, .07); }
  rect(g, '#aebfc6', -.08, -h, w + .16, .2); rect(g, '#ffffff', -.08, -h, w + .16, .08);
  // a tap at the back and what it drips
  line(g, shade(BRASS, -.1), .1, w - .75, -h, w - .75, -h - .5, w - .62, -h - .62, w - .42, -h - .58, w - .38, -h - .42); rect(g, shade(BRASS, .3), w - .9, -h - .18, .3, .07);
  const a = t * .9 % 1; if (a < .5) blob(g, '#8fdcff', w - .38, -h - .38 + a * .7, .045, 6);
}
export function commode(g, { w, h }) {
  for (const x of [.1, w - .24]) poly(g, shade(BRASS, -.2), x, -.25, x + .14, -.25, x + .1, 0, x + .04, 0);
  rect(g, '#2f6f7a', 0, -h + .1, w, h - .32); rect(g, '#4a92a0', 0, -h + .1, .1, h - .32);
  for (let i = 0; i < 3; i++) { const y = -h + .28 + i * .7; rect(g, '#5aa5b2', .16, y, w - .32, .58); poly(g, '#83c2cc', .16, y, w - .16, y, w - .22, y + .07, .23, y + .07, .23, y + .5, .16, y + .58); for (const x of [.5, w - .5]) blob(g, BRASS, x, y + .3, .08); }
  poly(g, '#e6a2b4', w - .8, -h + .9, w - .3, -h + .9, w - .32, -h + 1.4, w - .5, -h + 1.28, w - .72, -h + 1.5); // a sleeve caught in a drawer
  rect(g, '#aebfc6', -.06, -h, w + .12, .18); rect(g, '#ffffff', -.06, -h, w + .12, .08);
}

// ---- what the flood lifts and rocks as it passes; on the dry floor it stands still
const afloat = (g, { x, w }, t, n) => { const k = Math.max(0, surface(x % 20 + w / 2, t, flood(t)) - .25); g.translate(w / 2, -k * .6); g.rotate(Math.sin(t * 5 + n) * .16 * Math.min(1, k)); g.translate(-w / 2, 0); };
export function basket(g, f, t) {
  const h = TALL, { w } = f; afloat(g, f, t, 0);
  poly(g, '#a8783d', 0, -h + .2, w, -h + .2, w - .14, 0, .14, 0); poly(g, '#d9ad66', 0, -h + .2, w * .5, -h + .2, w * .5, 0, .14, 0);
  for (let r = 0; r < 5; r++) for (let i = 0; i < 6; i++) { const x = .14 + i * (w - .28) / 6; rect(g, (i + r) % 2 ? '#8a5c2a' : '#efcb88', x, -h + .28 + r * .24, (w - .28) / 6 - .03, .1); }
  poly(g, '#e6728a', w - .5, -h + .16, w - .14, -h + .16, w - .1, -h + .62, w - .26, -h + .52, w - .42, -h + .7);
  rect(g, '#8a5c2a', -.05, -h, w + .1, .22); }
export function boat(g, f, t) {
  const h = TALL, { w } = f; afloat(g, f, t, 2);
  // the wheelhouse and the funnel stand on the far side of the deck
  poly(g, '#d8483e', w * .58, -h, w * .6, -h - .75, w * .8, -h - .75, w * .82, -h); rect(g, '#fff3d6', w * .585, -h - .55, w * .228, .16);
  poly(g, '#b8321f', -.12, -h, w + .12, -h, w - .1, -.34, w - .3, 0, .3, 0, .1, -.34); poly(g, '#e8563a', -.12, -h, w * .55, -h, w * .5, 0, .3, 0, .1, -.34); poly(g, '#26407a', .09, -.42, w - .09, -.42, w - .3, 0, .3, 0); poly(g, '#3f66b4', .09, -.42, w * .52, -.42, w * .5, 0, .3, 0);
  rect(g, '#fff3d6', -.02, -.52, w + .04, .1); for (const x of [.35, w / 2, w - .35]) { blob(g, BRASS, x, -h + .5, .16); blob(g, '#9fdcf0', x, -h + .5, .1); }
  rect(g, '#a8783d', -.16, -h, w + .32, .2); }
export function keg(g, f, t) {
  const h = TALL, { w } = f; afloat(g, f, t, 4);
  poly(g, shade(WOOD, -.2), .08, -h, w - .08, -h, w + .04, -h * .5, w - .08, 0, .08, 0, -.04, -h * .5); poly(g, shade(WOOD, .2), .08, -h, w * .5, -h, w * .5, 0, .08, 0, -.04, -h * .5);
  for (const x of [.28, .52, .76]) line(g, shade(WOOD, -.4), .03, w * x, -h, w * (x + (x - .5) * .16), -h * .5, w * x, 0);
  for (const y of [-h + .24, -.36]) { rect(g, '#59707c', 0, y, w, .13); rect(g, '#9db4be', 0, y, w * .45, .13); }
  rect(g, shade(WOOD, -.1), .02, -h, w - .04, .14);
}

// ---- what hangs on the wall
// Seconds from one peek to the next, and how long one lasts; the mirror's place, and the tiles that are close to it.
const PEEK_EVERY = 24;
const PEEK = 3.4;
export const MIRROR_X = 4.4;
const NEAR = 3.4;
const round = (t) => Math.floor(t / PEEK_EVERY);
/** When Viljo was last close to the mirror, for the one who peeps out of it: the mind of the
 *  room's `mirror`. All in one object, so that nothing but the mirror goes by it. */
export const watched = (was, him, t) => {
  if (him.behind) return undefined;
  const q = was?.seen;
  if (q && t <= q.t) return was;
  // `came` is when he last came close; a second visit during the same round keeps the first
  const near = Math.abs(him.x - MIRROR_X) < NEAR, came = near && !q?.near && !(q && round(q.came) === round(t)) ? t : q?.came ?? -PEEK_EVERY, left = near ? t : q?.left ?? -PEEK_EVERY;
  return { seen: { near, came, left, t } };
};
const oval = (r, k = 1.32) => ring(12, r).map((v, i) => (i % 2 ? v * k : v));
const twin = createHero();
// Where the twin stays when Viljo falls dead: at the lower edge of the glass, all of him in sight.
const RIM = 1, SIZE = .98; // and how big he is
let fell = null; // when Viljo fell
/** His twin does what he does. The room in the glass lies deeper, so that the twin stands
 *  higher than he does and rises less when he climbs or jumps. */
function reflection(g, f, t, him) {
  fell = him.limp ? fell ?? t : null;
  const x = (him.x - f.x % 20) * .92, y = 1.98 - him.up * .32;
  if (him.behind || Math.abs(x) > 2 || him.up > 7 || him.up < -1) return;
  const at = fell === null ? y : mix(y, Math.min(y, RIM), ease((t - fell) / .4)), hand = drawHero(g, x, at, SIZE, him, t, twin);
  if (!him.comb) return;
  const stroke = Math.max(0, Math.min(1, (twin.foreF - 2.95) / 1.4)); // from the brow to the neck, as his forearm goes (chores.js, hair)
  place(g, x + hand[0] * SIZE, at + hand[1] * SIZE, SIZE, () => { g.scale(him.face * .8, .8); comb(g); }, him.face * mix(.5, -1.1, stroke));
}
// Somebody curious in there leans in from the left or rises at the bottom, looks at Viljo,
// blinks and is gone in a wink. He is shy: with Viljo close he stays away or slips off.
const LEANS = [[-1, .35, .32], [.1, 1.62, 0]]; // where he shows, and his tilt
function nosy(g, t, him) {
  const n = round(t), s = t - n * PEEK_EVERY - (PEEK_EVERY - PEEK), [x, y, tilt] = LEANS[n % LEANS.length];
  const scared = him && him.left >= t - s ? him.came > t - s ? t - him.came : 9 : 0; // seconds since Viljo came
  if (s < 0 || scared > .16) return;
  const out = 1 - Math.min(ease(s / .7), ease((PEEK - s) / .16), ease(1 - scared / .16)), low = y > 1;
  place(g, x * (low ? 1 : .72 + out), y - (low ? .55 - out * 1.5 : 0) + Math.sin(t * 2.1) * .02, 1, () => {
    // neck and shoulders in a striped jersey
    poly(g, '#e8a27e', -.17, .35, .17, .35, .2, .75, -.2, .75); poly(g, '#c97f5e', -.17, .42, .17, .42, .1, .58, -.12, .58);
    poly(g, '#3d6f9e', -.24, .62, .24, .62, .62, .82, .78, 1.9, -.78, 1.9, -.62, .82); for (const v of [.86, 1.12, 1.38]) rect(g, '#e6e0cf', -.64, v, 1.28, .11);
    // a bowler hat, big ears, a big nose and a moustache
    for (const d of [-1, 1]) { blob(g, '#d98f6c', d * .43, .03, .13); blob(g, '#f4b48f', d * .42, .02, .08); }
    poly(g, '#e8a27e', -.4, -.2, .4, -.2, .43, .12, .28, .42, 0, .52, -.28, .42, -.43, .12); poly(g, '#ffd0ae', -.4, -.2, .12, -.2, .08, .2, -.02, .51, -.28, .42, -.43, .12);
    const shut = Math.abs(s - 1.5) < .07 || Math.abs(s - 1.8) < .07 || Math.abs(s - 2.8) < .07;
    for (const d of [-1, 1]) {
      const ex = d * .17, ey = -.02;
      if (shut) { line(g, '#8a4f3a', .035, ex - .11, ey, ex, ey + .04, ex + .11, ey); continue; }
      blob(g, '#ffffff', ex, ey, .135, 10); const [lx, ly] = gaze(g, ex, ey); blob(g, '#3d6f9e', ex + lx * .055, ey + ly * .055, .07, 8); blob(g, '#1d1a26', ex + lx * .065, ey + ly * .065, .038, 6); rect(g, '#ffffff', ex + lx * .065 - .035, ey + ly * .065 - .04, .025, .025);
      const up = .04 * Math.max(0, Math.sin(t * 3)); line(g, '#6b3f26', .05, ex - .11, -.2 - up, ex, -.25 - up, ex + .11, -.2 - up);
    }
    blob(g, '#e88468', 0, .15, .12, 9); blob(g, '#ffb196', -.03, .12, .055, 7);
    poly(g, '#6b3f26', 0, .24, .13, .25, .29, .2, .22, .33, .05, .33, 0, .29, -.05, .33, -.22, .33, -.29, .2, -.13, .25); line(g, '#a8503f', .035, -.08, .39, 0, .42, .09, .38);
    poly(g, '#33405e', -.36, -.24, -.33, -.58, -.16, -.7, .16, -.7, .33, -.58, .36, -.24); poly(g, '#4c5d86', -.36, -.24, -.33, -.58, -.16, -.7, .02, -.7, -.04, -.24); rect(g, '#d8604e', -.36, -.36, .72, .1); poly(g, '#33405e', -.55, -.27, .55, -.27, .48, -.18, -.48, -.18);
  }, tilt);
}
/** The mirror works: it shows Viljo as he goes by, and somebody else now and then. */
export function mirror(g, f, t, done, mind, him) {
  poly(g, shade(BRASS, -.2), ...oval(1.32, 1.3)); poly(g, shade(BRASS, .3), ...oval(1.24, 1.3)); poly(g, '#5f98a8', ...oval(1.06));
  g.save(); g.beginPath(); const rim = oval(1.06); for (let i = 0; i < rim.length; i += 2) g.lineTo(rim[i], rim[i + 1]); g.closePath(); g.clip();
  if (him) reflection(g, f, t, him);
  if (!(him?.limp && Math.abs(him.x - MIRROR_X) < NEAR)) greyed(.2, () => nosy(g, t, mind?.seen));
  // the shine of the glass lies over them
  poly(g, '#a5d2da30', -.92, .6, .1, -1.36, .5, -1.22, -.62, 1.08); poly(g, '#d4eef048', .1, 1.3, .9, -.4, 1, -.1, .4, 1.22); poly(g, '#5f98a83c', -1.1, -1.5, 1.1, -1.5, 1.1, 1.5, -1.1, 1.5);
  g.restore();
  for (const d of [-1, 1]) poly(g, shade(BRASS, .1), 0, -1.6, d * .3, -1.9, d * .55, -1.66, d * .3, -1.52); blob(g, '#d86a7c', 0, -1.72, .15);
}
/** A shelf with bottles of scent on it: things is [x, colour, height] of each. */
export function bottles(g, { w, things }) {
  brackets(g, w);
  for (const [x, c, k] of things) { poly(g, shade(c, -.2), x - .15, 0, x - .2, -k + .12, x - .07, -k, x + .07, -k, x + .2, -k + .12, x + .15, 0); poly(g, shade(c, .3), x - .15, 0, x - .2, -k + .12, x - .07, -k, x - .01, -k, x - .02, 0); rect(g, BRASS, x - .07, -k - .16, .14, .16); }
  plank(g, w);
}
export function towels(g, { w, colors }) {
  brackets(g, w); rect(g, shade(BRASS, -.1), .1, .42, w - .2, .08);
  colors.forEach((c, i) => { const d = (w - .4) / colors.length, x = .2 + i * d, k = 1.35 + (i % 2) * .35; rect(g, shade(c, -.18), x + .05, .4, d - .1, k); rect(g, shade(c, .12), x + .05, .4, (d - .1) * .5, k); rect(g, '#f4efe0', x + .05, k - .05, d - .1, .1); rect(g, '#f4efe0', x + .05, k + .12, d - .1, .05); });
  plank(g, w);
}
// a copper water heater lying on its side; its pipe feeds the tub
export function boiler(g, { w }, t) {
  const h = 1.1, { full, pour } = flood(t), shake = Math.sin(t * 55) * .025 * pour;
  rect(g, shade(COPPER, -.35), w - .4, h - .1, .2, 3.95); rect(g, shade(COPPER, .2), w - .4, h - .1, .07, 3.95); line(g, shade(BRASS, .1), .18, w - .32, h + 3.7, w - .32, h + 3.85, w - .75, h + 3.85, w - .75, h + 4.05); blob(g, '#d8483e', w - .3, h + 3.35, .17);
  for (const x of [.4, w - .7]) { rect(g, '#4b5a64', x, -.6, .1, .7); rect(g, '#4b5a64', x + .2, -.6, .1, .7); }
  g.translate(shake, 0);
  poly(g, shade(COPPER, -.25), .3, 0, w - .3, 0, w, .3, w, h - .3, w - .3, h, .3, h, 0, h - .3, 0, .3); poly(g, COPPER, .3, 0, w - .3, 0, w, .3, w, h * .55, 0, h * .55, 0, .3); poly(g, shade(COPPER, .5), .3, .12, w - .4, .12, w - .3, .28, .2, .28);
  for (const x of [.55, w - .7]) { rect(g, shade(COPPER, -.4), x, 0, .13, h); rect(g, shade(BRASS, .2), x, 0, .05, h); }
  // its gauge shows how full the tub is
  blob(g, BRASS, w / 2, h / 2, .37, 10); blob(g, '#f4f1e4', w / 2, h / 2, .29, 10); const a = -2.6 + full * 2.1 + pour * .35; line(g, '#c3152b', .06, w / 2, h / 2, w / 2 + Math.cos(a) * .24, h / 2 + Math.sin(a) * .24);
  rect(g, shade(COPPER, -.1), .25, 0, w - .5, .12); rect(g, shade(COPPER, .55), .25, 0, w - .5, .05);
}
// a round window over the sea
export function porthole(g) {
  poly(g, shade(BRASS, -.25), ...ring(12, 1.12)); poly(g, shade(BRASS, .25), ...ring(12, 1.03)); poly(g, '#27406e', ...ring(12, .84));
  poly(g, '#1c5a80', -.81, .22, .81, .22, .59, .59, .22, .81, -.22, .81, -.59, .59); blob(g, '#f4ecc8', .28, -.32, .19); for (const [x, y] of [[.2, .34], [.3, .48], [.12, .6]]) rect(g, '#cfdcb8', x, y, .24, .05);
  poly(g, '#0f2138', -.55, .22, -.1, .22, -.2, .34, -.47, .34); poly(g, '#e9eef0', -.34, .18, -.34, -.24, -.08, .18); poly(g, '#5d80a6', -.72, -.42, -.42, -.72, -.3, -.72, -.76, -.24);
  for (let i = 0; i < 6; i++) blob(g, shade(BRASS, -.4), Math.cos(i * 1.047 + .5) * .93, Math.sin(i * 1.047 + .5) * .93, .06, 6);
}
