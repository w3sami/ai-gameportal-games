// sludge passage: what moves there, when and where, and how it looks
import { eyes, line, place, poly } from '../props.js';
import { CRAWLS, MOUTH, MOUTHS, SLUDGE, blob, clamp, lipOf } from '../rooms/sludge-passage-plan.js';

const TAU = Math.PI * 2, [DARK, MID, LIGHT] = SLUDGE, PALE = '#c2a02e';
// ---- the falls: the sludge swells in the mouth with its eyes on him, bursts over the lip and
// falls to the floor. Every other mouth pours while the ones between them rest
const TELL = 1, PULL = 26;
const fallen = (s) => (s > 0 ? PULL * s * s / 2 : 0);
export const fallAt = (n, round, pours) => (t) => {
  const m = MOUTHS[n], lip = lipOf(m), s = (t + (n % 2) * round / 2 + n * .12 + round) % round - TELL;
  const bottom = Math.max(0, lip - fallen(s)), top = Math.max(0, lip - fallen(s - pours)), x = m.x;
  // how full the mouth is: swells, then runs dry
  const full = s < 0 ? clamp((s + TELL) / TELL) : s < pours ? 1 : clamp(1 - (s - pours) / .35);
  const high = top - bottom, on = s > 0 && high > .15, lands = on && bottom <= 0, open = s >= 0 && s < pours;
  // the fall, the heap it lands in and the face in the mouth while it pours
  const parts = [{ x, up: on ? bottom : lip, w: MOUTH.fall + .04, h: on ? high : .1 }, ...(lands ? [{ x, up: 0, w: 1.8, h: .32 }] : []), ...(on && open ? [{ x, up: lip + .43, r: MOUTH.r - .14 }] : [])];
  return { x, up: on ? bottom : lip, parts, safe: !on, on, full, high, tell: s < 0, lip: on ? lip - bottom : 0, open, lands, vy: on && bottom > 0 ? PULL * s : on ? 9 : 0 };
};
export function fall(g, s, t) {
  const half = MOUTH.fall / 2, y0 = -s.lip;
  if (s.on) {
    const top = -s.high, n = Math.max(2, Math.ceil(s.high / .55)), run = t * 11;
    const side = (d, wide, k) => Array.from({ length: n + 1 }, (_, i) => { const y = top - top * i / n; return [d * (half * wide + Math.sin((y - run) * 1.7 + k) * .07), y]; });
    const strip = (c, from, to, k) => poly(g, c, ...side(1, to, k).flat(), ...side(1, from, k + 1).reverse().flat());
    strip(DARK, -1, 1.02, 0); strip(MID, -.92, .62, 2); strip(LIGHT, -.72, -.46, 4); strip(PALE, .1, .24, 1);
    // its torn end, once the mouth has run dry
    if (!s.open) { poly(g, DARK, -half * .95, top + .1, -half * .7, top - .4, -half * .3, top - .05, 0, top - .65, half * .35, top - .1, half * .7, top - .45, half * .95, top + .1); poly(g, MID, -half * .85, top + .12, -half * .68, top - .25, -half * .25, top + .02, 0, top - .45, half * .3, top + .12); }
    // lumps that come down with it
    for (let i = 0; i < Math.ceil(s.high * 1.1); i++) { const y = top + (t * 9 + i * .93) % s.high; blob(g, i % 3 ? DARK : LIGHT, Math.sin(i * 7.3) * half * .7, y, .08 + (i % 3) * .035, 6); }
    // the front of it, before it lands
    if (!s.lands) { poly(g, DARK, -half - .05, -.35, -half * .9, .02, -half * .45, -.08, -.1, .16, half * .4, -.04, half * .85, .1, half + .05, -.35); poly(g, MID, -half * .85, -.4, -half * .75, -.1, -.1, .02, half * .5, -.4); }
    else for (let i = 0; i < 10; i++) { const f = (t * 2.2 + i * .37) % 1, d = i % 2 ? 1 : -1; blob(g, i % 3 ? MID : LIGHT, d * (half * .6 + f * .75), -Math.sin(f * Math.PI) * (.35 + (i % 4) * .13), .13 * (1 - f * .6), 6); }
    if (s.lands) poly(g, MID, -half - .35, 0, -half - .1, -.3, -half * .5, -.42, 0, -.34, half * .5, -.45, half + .12, -.28, half + .35, 0);
  }
  if (s.full <= 0) return;
  // what is in the mouth, from its floor up, and over the lip when it pours
  g.save(); g.translate(0, y0);
  const k = s.full, shake = s.tell ? Math.sin(t * 42) * .03 * k : 0, r = MOUTH.r - .1, mid = -.5, level = mid + r * (1 - 1.7 * k);
  g.save(); g.beginPath(); for (let i = 0; i < 14; i++) g.lineTo(Math.cos(i / 14 * TAU + .1) * r, mid + Math.sin(i / 14 * TAU + .1) * r); g.clip();
  const w = (i) => Math.sin(t * 6 + i * 2) * .06;
  poly(g, DARK, -1, .6, -1, level + w(0), -.5, level - .08 + w(1), 0, level + w(2), .5, level - .08 + w(3), 1, level + w(4), 1, .6);
  poly(g, MID, -.8, .6, -.75, level + .16 + w(0), -.3, level + .06 + w(1), .1, level + .15 + w(2), .45, level + .1 + w(3), .5, .6);
  poly(g, LIGHT, -.62, level + .28 + w(0), -.3, level + .16 + w(1), -.1, level + .24, -.35, level + .3);
  g.restore();
  // it dribbles over the lip as a warning
  if (s.tell && k > .45) for (const [x, q] of [[-.42, 1], [.02, 1.6], [.38, .8]]) { const long = (k - .45) * q; poly(g, MID, x - .1, 0, x + .1, 0, x + .07, long * .7, x, long, x - .07, long * .7); }
  if (s.open) poly(g, MID, -half, -.12, -half * .4, -.3, half * .4, -.28, half, -.1, half * .98, .16, half * .55, .34, half * .1, .2, -half * .4, .38, -half * .95, .18);
  place(g, shake, mid + .08, 2.3, () => eyes(g, [0, 0], clamp(k * 1.6 - .5)));
  g.restore();
}

// ---- the crawlers: heaps of sludge that drag themselves along the floor, there and back,
// stretching and gathering themselves. Each keeps to its own stretch, one a little after the other, so that there is always room between two
/** Half its length and its height. */
const stretch = (t) => { const p = Math.sin(t * 7); return [.72 + p * .06, .95 - p * .07]; };
export const crawlerAt = (n, round) => (t) => {
  const [from, to] = CRAWLS[n], f = (t / round - n * .08) * TAU, k = (1 - Math.cos(f)) / 2, vx = (to - from) * Math.sin(f) / 2 * TAU / round;
  const x = from + (to - from) * k, side = Math.sin(f) < 0 ? -1 : 1, [l, h] = stretch(t);
  return { x, up: 0, parts: [{ x, up: 0, w: l * 2 + .04, h: h * .45 }, { x: x + side * .1, up: 0, w: l * 1.2, h: h * .96 }], vx, side };
};
export function crawler(g, s, t) {
  const [l, h] = stretch(t);
  g.scale(s.side, 1);
  for (let i = 0; i < 3; i++) blob(g, DARK, -l - .2 - i * .22, -.06, .1 - i * .02, 6);
  poly(g, DARK, -l - .12, 0, -l * .85, -h * .4, -l * .4, -h * .72, 0, -h, l * .5, -h * .92, l * .92, -h * .5, l + .08, 0);
  poly(g, MID, -l * .8, -.04, -l * .62, -h * .4, -.18, -h * .74, .06, -h * .94, l * .5, -h * .85, l * .72, -h * .45, l * .6, -.04);
  poly(g, LIGHT, -l * .5, -h * .42, -.15, -h * .7, .06, -h * .9, .1, -h * .72, -.15, -h * .48);
  poly(g, '#241a08', .02, -h * .3, .56, -h * .34, .5, -h * .12, .1, -h * .1); for (const x of [.12, .32]) poly(g, '#fff4d0', x, -h * .31, x + .12, -h * .32, x + .06, -h * .2);
  line(g, LIGHT, .05, -l * .6, -.12, -l * .2, -.16);
  place(g, .28, -h * .58, 1.7, () => eyes(g, [0, 0], 1));
}
