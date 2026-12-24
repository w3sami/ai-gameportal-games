// upstairs-toilet: the furniture drawn for it
import { line, poly, rect, ring, shade } from '../props.js';
import { BASIN, CANOPY, CHINA, GOLD, HAMMOCK, HIGH, MID, RIM, ROPE, SEAT, STEPS, TANK, bar, disc, post, potAt } from '../rooms/upstairs-toilet-plan.js';

const VELVET = '#a3284a';
const PAPER = '#f1eef6';
const crown = (g, c, x, y, r) => { poly(g, c, x - r, y, x - r * 1.15, y - r * 1.1, x - r * .5, y - r * .55, x, y - r * 1.4, x + r * .5, y - r * .55, x + r * 1.15, y - r * 1.1, x + r, y); };
export const wall = {
  paper: ['#263a5e', '#2c4269', '#48608c'], panel: ['#c9a45a', '#b9b4bd', '#a39da9', '#d6d1da', '#4d4756'],
  motif: (g, c) => { crown(g, c, 0, .02, .17); rect(g, c, -.17, .07, .34, .06); },
};

// ---- the throne
/** Two marble steps with a red runner down the middle. */
export function dais(g, { w }) {
  STEPS.forEach((s, i) => {
    const x = (w - s.w) / 2, low = i ? STEPS[i - 1].up : 0;
    rect(g, shade('#b7aeb9', -.18 + i * .08), x, -s.up, s.w, s.up - low);
    rect(g, '#e7e0e6', x - .08, -s.up, s.w + .16, .13); rect(g, shade('#b7aeb9', -.35), x - .08, -s.up + .13, s.w + .16, .04);
    for (const k of [.12, .3, .74, .9]) line(g, '#8e8593', .025, x + s.w * k, -s.up + .2, x + s.w * k + .12, -s.up + .31, x + s.w * k + .1, -low);
    rect(g, i ? shade(VELVET, -.1) : VELVET, w / 2 - 1.35, -s.up, 2.7, s.up - low); rect(g, shade(VELVET, .25), w / 2 - 1.35, -s.up, 2.7, .1);
    for (const d of [-1.35, 1.25]) rect(g, GOLD, w / 2 + d, -s.up, .1, s.up - low);
  });
}
/** Velvet curtains, two gilded posts and the canopy, whose top is a level. */
export function canopy(g, { w }) {
  const floor = CANOPY.up - STEPS[1].up, m = w / 2;
  poly(g, shade(VELVET, -.5), .5, .4, w - .5, .4, w - .4, floor, .4, floor);
  for (const s of [-1, 1]) {
    const x = (d) => m + s * d;
    poly(g, shade(VELVET, -.2), x(m - .3), .4, x(.5), .4, x(1.1), 1.5, x(1.7), 3.6, x(1.75), floor, x(m - .3), floor);
    poly(g, shade(VELVET, .12), x(m - .3), .4, x(1.4), .4, x(1.75), 1.9, x(1.95), 3.6, x(2), floor, x(m - .3), floor);
    for (const d of [.9, 1.3]) line(g, shade(VELVET, -.4), .04, x(d), .5, x(d + .45), 1.8, x(d + .75), 3.4);
    rect(g, GOLD, Math.min(x(1.65), x(m - .2)), 3.5, m - 1.85, .2);
    post(g, x(m - .28) - .15, .4, .3, floor - .4); for (const y of [.5, 3.4, floor - .3]) bar(g, x(m - .28) - .24, y, .48, .24);
  }
  rect(g, shade(VELVET, -.12), .05, .22, w - .1, .5);
  for (let i = 0; i < 8; i++) { const a = .05 + i * (w - .1) / 8, b = a + (w - .1) / 8; poly(g, i % 2 ? VELVET : shade(VELVET, .22), a, .3, b, .3, b, .72, (a + b) / 2, 1.08, a, .72); disc(g, GOLD, (a + b) / 2, 1.1, .075, 6); }
  bar(g, -.1, 0, w + .2, .3);
  // a small crowned pot on the front of it
  crown(g, GOLD, m, .62, .42); rect(g, shade(GOLD, -.25), m - .42, .62, .84, .14); for (const [d, c] of [[-.24, '#5fa8c9'], [0, '#e06a7a'], [.24, '#5fa8c9']]) disc(g, c, m + d, .5, .07, 5);
}
/** The cistern is the back of the throne; its chain is pulled when the pot flushes. */
export function cistern(g, { w }, t) {
  const p = potAt(t), h = TANK.h, m = w / 2, on = p.phase === 'run' || p.phase === 'suck';
  if (on) g.translate(Math.sin(t * 60) * .025, 0);
  post(g, m - .2, h, .4, TANK.up - h - RIM);
  // a buttoned back between the cistern and the seat
  poly(g, shade(GOLD, -.2), m - 1.35, h, m + 1.35, h, m + 1.2, TANK.up - RIM + .2, m - 1.2, TANK.up - RIM + .2); poly(g, '#7d4f97', m - 1.2, h, m + 1.2, h, m + 1.06, TANK.up - RIM + .2, m - 1.06, TANK.up - RIM + .2);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 4 - r; i++) { const x = m - .78 + i * .52 + r * .26, y = h + .3 + r * .4; poly(g, '#9568ae', x - .2, y, x, y - .18, x + .2, y, x, y + .18); disc(g, GOLD, x, y, .04, 5); }
  poly(g, shade(CHINA, -.28), .05, .15, w - .05, .15, w - .25, h, .25, h); poly(g, CHINA, .05, .15, w * .62, .15, w * .56, h, .25, h); poly(g, shade(CHINA, .6), .2, .3, .42, .3, .5, h - .2, .36, h - .2);
  crown(g, GOLD, m, .84, .34); rect(g, shade(GOLD, -.2), m - .34, .88, .68, .13);
  for (const s of [-1, 1]) { line(g, '#6d8fc0', .05, m + s * .6, .5, m + s * 1.1, .55, m + s * 1.2, .85, m + s * .95, 1, m + s * .8, .85); disc(g, '#6d8fc0', m + s * .65, .98, .08, 5); }
  bar(g, .12, h - .12, w - .24, .14); bar(g, -.08, 0, w + .16, .2);
  const pull = p.phase === 'run' ? .35 * Math.sin(Math.min(1, p.f * 2.4) * Math.PI) : 0, sway = Math.sin(t * 1.6) * .03;
  line(g, shade(GOLD, -.2), .08, w - .1, .5, w + .2, .42, w + .24, .6);
  for (let i = 0; i < 9; i++) rect(g, shade(GOLD, i % 2 ? .3 : -.2), w + .2 + sway * i / 4, .58 + i * .15 + pull, .08, .13);
  const e = w + .24 + sway * 2; poly(g, VELVET, e - .13, 1.95 + pull, e + .13, 1.95 + pull, e + .19, 2.35 + pull, e, 2.45 + pull, e - .19, 2.35 + pull); bar(g, e - .13, 1.88 + pull, .26, .1);
}
/** The pot itself, golden feet and all. Its lid is one of the enemies. */
export function throne(g, { w }) {
  const h = RIM - STEPS[1].up, m = w / 2;
  for (const s of [-1, 1]) { poly(g, shade(GOLD, s > 0 ? -.25 : .1), m + s * .4, -.35, m + s * .85, -.3, m + s * 1.05, 0, m + s * .5, 0); disc(g, GOLD, m + s * .92, -.1, .13, 7); }
  poly(g, shade(CHINA, -.38), m - .6, 0, m - .5, -.16, m + .5, -.16, m + .6, 0);
  poly(g, shade(CHINA, -.24), m - .48, -.14, m - .36, -.5, m - .9, -.95, m - 1.05, -h + .1, m + 1.05, -h + .1, m + .9, -.95, m + .36, -.5, m + .48, -.14);
  poly(g, CHINA, m - .48, -.14, m - .36, -.5, m - .9, -.95, m - 1.05, -h + .1, m + .3, -h + .1, m + .2, -.95, m, -.5, m, -.14);
  poly(g, shade(CHINA, .6), m - .92, -h + .24, m - .72, -h + .24, m - .58, -.92, m - .76, -1);
  // a painted garland
  for (const s of [-1, 1]) line(g, '#6d8fc0', .05, m, -.72, m + s * .3, -.95, m + s * .62, -.98, m + s * .85, -1.2); disc(g, '#6d8fc0', m, -.76, .11, 5); for (const s of [-1, 1]) disc(g, '#c96b84', m + s * .48, -1, .08, 5);
  bar(g, m - 1.12, -h, 2.24, .16);
}

// ---- the paper
// a strip along points [x, y], with tear lines
const strip = (g, pts, wide) => {
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
    poly(g, i % 2 ? PAPER : shade(PAPER, -.09), ax, ay, bx, by, bx, by + wide, ax, ay + wide); poly(g, shade(PAPER, -.24), ax, ay + wide * .78, bx, by + wide * .78, bx, by + wide, ax, ay + wide);
    if (i % 2) line(g, '#a9a2bb', .025, bx, by, bx, by + wide);
  }
};
const sag = (a, b, low, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const f = i / n; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f + low * 4 * f * (1 - f)]; });
const nail = (g, x, y) => { disc(g, shade(GOLD, -.3), x, y, .15, 8); disc(g, shade(GOLD, .3), x - .02, y - .02, .09, 8); };
/** The paper that has rolled along the wall from hook to hook; drawn from the floor's left end. */
export function garland(g) {
  const hooks = [[ROPE.x - .1, -ROPE.top - .3], [12.9, -10.4], [7.2, -10.1]];
  strip(g, sag(hooks[0], hooks[1], .75), .42); strip(g, sag(hooks[1], hooks[2], .7, 14), .42);
  const H = HAMMOCK, l = H.x - .35, r = H.x + H.w + .3;
  strip(g, [hooks[2], [r + .12, -9.2], [r, -8.1]], .42);
  // the slack part that throws who falls on it
  strip(g, [[l - .1, -8.35], [l + .15, -7.75], [H.x + .15, -H.up - .06], [H.x + .6, -H.up], [H.x + 1.1, -H.up], [H.x + H.w - .15, -H.up - .06], [r - .15, -7.75], [r, -8.35]], .46);
  strip(g, [[l - .1, -8.35], [HIGH.x + HIGH.w - .2, -9.7], [HIGH.x + 1, -9.4], [HIGH.x + .4, -9.9]], .42);
  for (const [x, y] of [...hooks.slice(1), [l - .08, -8.2], [r, -8.2], [HIGH.x + HIGH.w - .2, -9.6], [HIGH.x + .4, -9.8]]) nail(g, x, y + .08);
}
/** The end of the paper hangs down as a rope with knots to climb by. */
export function rope(g, { top }, t) {
  const at = (y) => Math.sin(y * 1.3) * .06 + Math.sin(t * .9 + y * .4) * .02 * (top - y) / top;
  for (let y = top - .3, i = 0; y > .3; y -= .3, i++) {
    const x = at(y), b = at(y - .3), w = i % 2 ? .2 : .27, v = i % 2 ? .27 : .2;
    poly(g, shade(PAPER, -.2), x - w, -y, x + w, -y, b + v, -y + .31, b - v, -y + .31); poly(g, PAPER, x - w, -y, x + w * .3, -y, b - v * .1, -y + .31, b - v, -y + .31); line(g, '#a9a2bb', .03, x - w, -y + .04, b + v, -y + .27);
  }
  for (const k of ROPE.knots) {
    const y = -k; poly(g, shade(PAPER, -.24), -.68, y + .06, -.45, y, .5, y, .7, y + .1, .56, y + .46, .15, y + .6, -.3, y + .56, -.62, y + .36);
    poly(g, PAPER, -.68, y + .06, -.45, y, .5, y, .2, y + .22, -.2, y + .42, -.62, y + .36); poly(g, shade(PAPER, .6), -.5, y + .03, .4, y + .03, .1, y + .13, -.4, y + .15);
    line(g, '#a9a2bb', .035, -.6, y + .3, -.1, y + .32, .5, y + .06); line(g, '#a9a2bb', .03, .1, y + .55, .3, y + .3, .62, y + .2); poly(g, shade(PAPER, -.1), .42, y + .42, .78, y + .8, .52, y + .86, .2, y + .52);
  }
  // the heap on the floor, and the holder with what is left of the roll
  for (const [x, w, h] of [[.15, 1.05, .22], [-.2, .85, .4], [.1, .55, .55]]) { poly(g, shade(PAPER, -.2), x - w, 0, x - w * .8, -h, x + w * .75, -h, x + w, 0); poly(g, PAPER, x - w, 0, x - w * .8, -h, x + w * .1, -h, x - w * .1, 0); line(g, '#a9a2bb', .03, x - w * .8, -h + .1, x + w * .5, -h + .08); }
  post(g, -.09, -top - 1.2, .18, .9); for (const s of [-1, 1]) line(g, shade(GOLD, s < 0 ? .2 : -.2), .11, 0, -top - .95, s * .72, -top - .8, s * .72, -top - .2);
  rect(g, shade(PAPER, -.2), -.6, -top - .68, 1.2, .86); rect(g, PAPER, -.6, -top - .68, 1.2, .5); rect(g, shade(PAPER, .6), -.6, -top - .6, 1.2, .14); for (const x of [-.3, 0, .3]) line(g, '#a9a2bb', .025, x, -top - .68, x, -top + .18);
  for (const s of [-1, 1]) disc(g, GOLD, s * .72, -top - .25, .13, 7);
}

// ---- the rest
/** A shell for a basin on a golden pillar, and a tap that is a swan. */
export function basin(g, { w, h }, t) {
  const m = w / 2;
  poly(g, shade(GOLD, -.3), m - .55, 0, m - .45, -.18, m + .45, -.18, m + .55, 0); post(g, m - .22, -h + .7, .44, h - .85); bar(g, m - .34, -1.05, .68, .16);
  poly(g, shade(CHINA, -.28), 0, -h + .16, w, -h + .16, w - .25, -h + .62, m + .35, -h + .95, m - .35, -h + .95, .25, -h + .62);
  for (let i = 0; i < 6; i++) { const a = .04 + i * (w - .08) / 6, b = a + (w - .08) / 6 - .03, c = m - .33 + i * .11; poly(g, shade(CHINA, i < 3 ? .1 : -.08), a, -h + .16, b, -h + .16, c + .1, -h + .92, c, -h + .92); }
  bar(g, -.08, -h, w + .16, .18, '#d8cdd6');
  line(g, shade(GOLD, -.05), .13, m + .5, -h, m + .5, -h - .38, m + .32, -h - .62, m + .1, -h - .56, m + .04, -h - .36); poly(g, shade(GOLD, .3), m + .12, -h - .45, m - .06, -h - .28, m + .08, -h - .3);
  poly(g, GOLD, m + .4, -h, m + .85, -h - .34, m + .75, -h); const a = (t * .7) % 1; if (a < .5) poly(g, '#a9dbe8', m - .02, -h - .28 + a * .5, m + .03, -h - .2 + a * .5, m - .07, -h - .2 + a * .5);
}
export function mirror(g) {
  g.scale(.82, .82);
  poly(g, shade(GOLD, -.2), ...ring(12, .92)); poly(g, shade(GOLD, .3), ...ring(12, .84)); poly(g, '#7fa6b8', ...ring(12, .7)); poly(g, '#b4d2dc', -.62, .2, .1, -.68, .4, -.56, -.44, .52); crown(g, GOLD, 0, -.78, .28);
}
const marbleShelf = (g, w) => {
  for (const x of [.3, w - .3]) { poly(g, shade(GOLD, -.15), x - .1, .15, x + .1, .15, x + .05, .62, x - .05, .62); disc(g, GOLD, x, .62, .09, 6); }
  bar(g, -.05, 0, w + .1, .2, '#cdbfca');
};
/** The air freshener's shelf: a bowl of soaps at the end by the wall. */
export function lowShelf(g, { w }) {
  marbleShelf(g, w); poly(g, '#7391bd', .95, 0, .8, -.24, 1.6, -.24, 1.45, 0);
  for (const [x, c] of [[1, '#d9a3b8'], [1.22, '#e3d29a'], [1.42, '#a8c9a2']]) disc(g, c, x, -.3, .14, 7);
}
export function highShelf(g, { w }) {
  marbleShelf(g, w);
  // scent bottles
  for (const [x, c, k] of [[1.5, '#8f6fb8', .75], [1.95, '#5f9f9a', .5]]) { poly(g, shade(c, -.2), x - .16, 0, x - .22, -k * .6, x - .07, -k, x + .07, -k, x + .22, -k * .6, x + .16, 0); poly(g, shade(c, .3), x - .16, 0, x - .22, -k * .6, x - .07, -k, x - .01, -k, x - .04, 0); disc(g, GOLD, x, -k - .1, .12, 6); }
}
/** Spare rolls on a cushion of their own. */
export function rollShelf(g, { w }) {
  marbleShelf(g, w);
  for (const [x, y] of [[1.25, 0], [1.8, 0], [1.52, -.46]]) { disc(g, shade(PAPER, -.25), x, y - .27, .27, 10); disc(g, PAPER, x, y - .27, .23, 10); disc(g, '#a87c52', x, y - .27, .1, 8); }
}
/** A stained window with the moon behind a golden pot. */
export function glass(g) {
  const w = .85, h = 3.1, frame = (d) => [-w - d, d, -w - d, -h + .7, -.5 - d * .5, -h - d * .8, .5 + d * .5, -h - d * .8, w + d, -h + .7, w + d, d];
  poly(g, shade(GOLD, -.25), ...frame(.16)); poly(g, shade(GOLD, .2), ...frame(.09)); poly(g, '#26375c', ...frame(0));
  const cols = ['#7c5aa0', '#3f7fa6', '#a8516e', '#4f8f80'];
  for (let r = 0; r < 4; r++) for (const s of [-1, 1]) poly(g, cols[(r + (s > 0 ? 2 : 0)) % 4], s * .82, -r * .72 - .04, s * .82, -r * .72 - .66, s * .3, -r * .72 - .5, s * .3, -r * .72 - .16);
  rect(g, '#4a6a9c', -.27, -h + .2, .54, h - .25); disc(g, '#f0e6b6', 0, -2.35, .24, 9); poly(g, '#e3c469', -.2, -1.5, .2, -1.5, .12, -1.15, .06, -1.02, .12, -.8, -.12, -.8, -.06, -1.02, -.12, -1.15); rect(g, '#e3c469', -.2, -1.95, .4, .36);
  for (const x of [-.29, .29]) line(g, '#2b2638', .05, x, 0, x, -h + .1); for (const y of [-.7, -1.42, -2.14]) line(g, '#2b2638', .05, -w, y, w, y);
}
/** Reading for long sittings: papers stand in a golden rack. */
export function rack(g, { w, h }) {
  for (const x of [.08, w - .2]) post(g, x, -h, .12, h);
  for (const [y, list] of [[-1.15, ['#5f8fa8', '#b3677f', '#c9a75a']], [-.2, ['#7f9f6a', '#8a6fae', '#b8694a']]]) {
    list.forEach((c, i) => { const x = .22 + i * .32; poly(g, shade(c, -.15), x, y, x + .04, y - .66 - i % 2 * .1, x + .4, y - .7 - i % 2 * .1, x + .38, y); poly(g, shade(c, .2), x, y, x + .04, y - .66 - i % 2 * .1, x + .2, y - .68 - i % 2 * .1, x + .18, y); });
    bar(g, .08, y - .22, w - .16, .1); bar(g, .08, y - .02, w - .16, .1);
  }
  bar(g, -.06, -h, w + .12, .16);
}
/** The grating in the floor that everything ends in. */
export function drain(g) {
  poly(g, '#6d6472', -.95, .02, .95, .02, .8, .24, -.8, .24); poly(g, '#221d2b', -.8, .05, .8, .05, .68, .2, -.68, .2);
  for (let i = -3; i <= 3; i++) line(g, shade(GOLD, -.15), .06, i * .2, .05, i * .175, .2);
}
