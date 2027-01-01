// lift-ground: the furniture drawn for it
import { callButtons, line, place, poly, rect, rnd, shade } from '../props.js';
import { BRASS, TAU, disc, facet } from '../rooms/lift-ground-plan.js';

const WOOD = '#8a3f2c', TEAK = '#b0713a', RED = '#b5303c', LEAF = '#3f9a45';
const rod = (g, x, y, w, h) => { rect(g, shade(BRASS, -.25), x, y, w, h); if (w > h) rect(g, shade(BRASS, .4), x, y, w, h * .35); else rect(g, shade(BRASS, .4), x, y, w * .35, h); };

// ---- a stepped brass-edged pillar on either side of the lift
export function pillar(g, { w, h, button }, t, done) {
  facet(g, '#2f5f66', 0, -h, w, h, .05); for (const x of [.12, .25]) rect(g, BRASS, x, -h + 1, .04, h - 1.9);
  for (const [y, k] of [[-.55, .1], [-h + .3, .1], [-h + .75, .04]]) facet(g, BRASS, -k, y, w + k * 2, y === -.55 ? .55 : .4, .05);
  if (button) callButtons(g, w, t, done);
}

// ---- the sideboard: holiday things have been stuffed in its drawers, and on it
// stand a lamp and the picture of the two of them on the beach
export function sideboard(g, { w, h }) {
  for (const x of [.16, w - .4]) poly(g, shade(WOOD, -.35), x, -.4, x + .24, -.4, x + .19, 0, x + .05, 0);
  facet(g, WOOD, .06, -h + .14, w - .12, h - .5, .06);
  const cw = (w - .3) / 3;
  for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) {
    const x = .13 + i * (cw + .02), y = -h + .26 + r * .78, open = (r === 0 && i === 1) || (r === 1 && i === 2);
    if (open) { // pulled out: a towel, a flipper
      rect(g, '#2e1a1e', x, y, cw, .7);
      if (r) { poly(g, '#3f8aa0', x + .2, y + .3, x + .1, y - .12, x + .5, y - .2, x + .6, y + .3); line(g, '#27606f', .035, x + .3, y + .25, x + .24, y - .1); line(g, '#27606f', .035, x + .43, y + .25, x + .4, y - .12); }
      else { poly(g, '#e8d9b8', x + .15, y + .2, x + .2, y + .05, x + .85, y + .02, x + .9, y + .55, x + .5, y + .5, x + .45, y + .3); for (const k of [.3, .55, .75]) rect(g, RED, x + k, y + .06, .07, .3); }
      facet(g, shade(WOOD, .2), x - .04, y + .24, cw + .08, .5, .05); if (!r) poly(g, '#d9c69c', x + .5, y + .22, x + .9, y + .22, x + .93, y + .72, x + .72, y + .84, x + .52, y + .7);
      disc(g, BRASS, x + (r ? cw / 2 : .24), y + .48, .07, 8);
    } else { facet(g, shade(WOOD, .12), x, y, cw, .7, .05); for (const d of [-.2, .2]) disc(g, BRASS, x + cw / 2 + d, y + .34, .06, 8); }
  }
  place(g, .5, -h, 1, () => { poly(g, '#3f7f92', -.16, 0, -.2, -.2, -.05, -.36, .05, -.36, .2, -.2, .16, 0); poly(g, '#7fb4c2', -.16, 0, -.2, -.2, -.05, -.36, -.02, 0); poly(g, '#d9b98a', -.36, -.36, -.22, -.72, .22, -.72, .36, -.36); poly(g, '#f3dfb8', -.36, -.36, -.22, -.72, 0, -.72, -.08, -.36); });
  place(g, 1.45, -h, 1, () => { // the two of them, in their shades
    poly(g, shade(BRASS, -.3), .1, 0, .42, 0, .1, -.4); facet(g, BRASS, -.42, -.66, .84, .66, .05); rect(g, '#8fc4d8', -.35, -.59, .7, .36); rect(g, '#e8cf96', -.35, -.25, .7, .18);
    for (const [x, c, hair] of [[-.15, '#2f6f72', '#c9682c'], [.15, '#a8508a', '#d8a8c0']]) { poly(g, c, x - .13, -.07, x - .1, -.24, x + .1, -.24, x + .13, -.07); disc(g, '#ffcda6', x, -.34, .1, 8); poly(g, hair, x - .12, -.36, x - .12, -.48, x, -.54, x + .12, -.48, x + .12, -.36, x, -.44); rect(g, '#23253a', x - .09, -.38, .18, .05); }
  });
  rect(g, shade(WOOD, -.4), -.02, -h + .12, w + .04, .07); rect(g, shade(WOOD, .22), -.08, -h, w + .16, .13); rect(g, shade(WOOD, .65), -.08, -h, w + .16, .04);
}

// ---- souvenirs behind glass, one from every trip
const KEEPSAKES = [
  (g) => { poly(g, '#59636e', -.2, 0, -.07, -.3, -.03, -.62, .03, -.62, .07, -.3, .2, 0, .1, 0, 0, -.16, -.1, 0); for (const y of [-.2, -.34]) rect(g, '#8a96a2', -.12 - y * .1 - .06, y, .24 + y * .2, .04); },
  (g) => { rect(g, '#4a3226', -.17, -.12, .34, .12); disc(g, '#a9cfdc', 0, -.29, .21, 10); poly(g, '#fff', -.17, -.19, 0, -.24, .17, -.19, .1, -.12, -.1, -.12); poly(g, LEAF, -.08, -.2, 0, -.42, .08, -.2); disc(g, '#e6f4f8', -.08, -.37, .04, 6); },
  (g) => { for (const [x, k] of [[-.13, 1], [.15, .68]]) place(g, x, 0, k, () => { poly(g, RED, -.17, 0, -.2, -.22, -.1, -.34, -.14, -.46, 0, -.6, .14, -.46, .1, -.34, .2, -.22, .17, 0); disc(g, '#ffd9b8', 0, -.43, .09, 8); disc(g, BRASS, 0, -.18, .09, 6); }); },
  (g) => { for (const d of [-1, 1]) place(g, d * .08, -.04, 1, () => { rect(g, TEAK, -.025, -.26, .05, .28); disc(g, d < 0 ? '#e0a02c' : '#3f8a6a', 0, -.38, .15, 8); rect(g, RED, -.14, -.41, .28, .05); }, d * .35); },
  (g) => { poly(g, '#b8885a', -.22, 0, -.22, -.12, -.3, -.3, -.2, -.3, -.12, -.2, .1, -.22, .14, -.5, .24, -.6, .36, -.48, .24, -.42, .22, 0, .14, 0, .12, -.1, -.12, -.1, -.14, 0); disc(g, '#b8885a', -.04, -.24, .1, 7); },
];
export function keepsakes(g, { w, h }) {
  facet(g, WOOD, 0, -h, w, h, .06); rect(g, '#33262e', .12, -h + .24, w - .24, h - .34); poly(g, '#4a3a42', .12, -h + .24, w - .12, -h + .24, .12, -.12);
  for (let r = 0; r < 2; r++) { const y = -.1 - (1 - r) * .74; [0, 1, 2, 3].forEach((i) => place(g, .46 + i * (w - .9) / 3, y, i % 2 ? .95 : 1, () => KEEPSAKES[(i + r * 3 + (r && i === 3 ? 2 : 0)) % 5](g), 0, r ? -1 : 1)); rect(g, shade(WOOD, .2), .1, y, w - .2, .06); }
  poly(g, '#e6f2f530', .5, -h + .24, .95, -h + .24, .5, -.1, .14, -.1, .14, -.5); poly(g, '#e6f2f530', 1.75, -h + .24, 1.95, -h + .24, 1.4, -.1, 1.2, -.1); rect(g, WOOD, w / 2 - .04, -h + .2, .08, h - .25); for (const d of [-1, 1]) disc(g, BRASS, w / 2 + d * .1, -.85, .045, 6);
  facet(g, shade(WOOD, .12), -.1, -h, w + .2, .2, .04); rect(g, shade(WOOD, .6), -.1, -h, w + .2, .05);
}

// ---- the carved pole they would not leave behind: a glum face on a merry one, on
// their backs the other way round, and a pair of wings under the shelf one stands on.
// They are three pieces on one axle. The one he touches as he goes past turns, and it
// stays as it stops. The shelf and the foot stay still
const FULL = 9, TOUCH = .25, MIDDLE = .65; // how fast he runs; how near the pole's middle he touches it; from his feet to his middle
const TOPS = [1.77, 3.25]; // where the lowest piece ends, and the one on it
/** How far a piece has turned at time t, in radians, since its last touch and in all. p: { from, by, at, long }: it slows down evenly over `long` seconds. */
export const turnedBy = (p, t) => p.by * (1 - (1 - Math.max(0, Math.min(1, (t - p.at) / p.long))) ** 2);
const turnAt = (p, t) => (p ? p.from + turnedBy(p, t) : 0);
export const speedAt = (p, t) => (p && t < p.at + p.long ? 2 * p.by / p.long * (1 - Math.max(0, t - p.at) / p.long) : 0);
/** Turns the piece at the height of his middle as he goes past the pole: `turns` times round at a full run and less
 *  when slower, in `long` seconds. The side near him goes his way, and a piece that already goes faster that way goes on. */
export const turning = ([x, high, w], turns, long) => (was, him, t) => {
  const s = was ?? { pieces: [] }, m = x + w / 2, dt = t - (s.t ?? t), step = him.x - (s.x ?? him.x), now = { ...s, x: him.x, t };
  if (him.behind || him.up > high - .3 || !step || Math.abs(step) > 1 || Math.min(s.x, him.x) > m + TOUCH || Math.max(s.x, him.x) < m - TOUCH) return now;
  const up = him.up + MIDDLE, i = TOPS.filter((top) => up > top).length, by = Math.max(-1, Math.min(1, step / Math.max(dt, .001) / FULL)) * turns * TAU, p = s.pieces[i], speed = speedAt(p, t);
  if (speed * by > 0 && Math.abs(speed) > Math.abs(2 * by / long)) return now;
  now.pieces = [0, 1, 2].map((k) => (k === i ? { from: turnAt(p, t) % TAU, by, at: t, long } : s.pieces[k]));
  return now;
};
/** What is heard of the pole, as a hazard that never hurts: each piece clicks over `notches` notches a turn, so the clicks
 *  come as fast as it turns. highs: how high the pieces sound in hertz, from the lowest up. Time goes in spans of SPAN
 *  seconds, and `clicks` has those of span n, which begins LEAD seconds late so that a picture is drawn before it:
 *  { wait, high, fast }, seconds from now and 0..1 of the fastest. */
export const clatterAt = ([x, high, w], highs, notches) => (t, s) => {
  const n = Math.floor(t / SPAN), from = n * SPAN + LEAD, clicks = [];
  (s?.pieces ?? []).forEach((p, i) => {
    if (!p?.by) return;
    const step = TAU / notches, a = turnAt(p, from), b = turnAt(p, from + SPAN), way = Math.sign(p.by);
    for (let k = way > 0 ? Math.floor(a / step) + 1 : Math.ceil(a / step) - 1; way > 0 ? k * step <= b : k * step >= b; k += way) {
      const at = p.at + p.long * (1 - Math.sqrt(Math.max(0, 1 - (k * step - p.from) / p.by)));
      clicks.push({ wait: Math.max(0, at - t), high: highs[i] * (k % 2 ? 1 : 1.04), fast: Math.min(1, Math.abs(speedAt(p, at)) / 15) });
    }
  });
  return { x, up: 0, w, h: high, safe: true, n, clicks };
};
const SPAN = .08, LEAD = .034; // SPAN is longer than the .06 s in which a sound is not begun anew (audio.js)
const SIDES = 8, GREEN = '#3f8a7a', BONE = '#f0e2c0', DARK = shade(TEAK, -.6);
/** How a surface that looks a radians away from the front is lit: the light comes from the left. */
const lit = (c, a) => shade(c, -.06 - .34 * Math.sin(a));
export function pole(g, { w, h }, t, done, s) {
  const m = w / 2; let turn = 0; // of the piece being drawn
  // what is carved lies on a round of radius r: u is how far it is from the middle of its face, back: 1 on the back
  const on = (r, back) => { const a0 = turn + back * Math.PI; return (u, y, out = 0) => { const a = Math.asin(u / r) + a0; return [m + Math.sin(a) * (r + out), y, Math.cos(a)]; }; };
  // a flat piece of carving, cut off where the wood turns away
  const carve = (c, r, back, ...p) => {
    const w0 = turn + back * Math.PI, a0 = Math.atan2(Math.sin(w0), Math.cos(w0)), q = []; let seen = false;
    for (let i = 0; i < p.length; i += 2) { const a = Math.asin(p[i] / r) + a0; if (Math.abs(a) < Math.PI / 2) seen = true; q.push(m + r * Math.sin(Math.max(-Math.PI / 2, Math.min(Math.PI / 2, a))), p[i + 1]); }
    if (seen && Math.cos(a0) > -.7) poly(g, lit(c, a0 * .6), ...q);
  };
  // a piece with eight sides, `out` wider in the middle
  const block = (y, k, r, wood = TEAK, out = .06) => { for (let i = 0; i < SIDES; i++) {
    const a = turn + i * TAU / SIDES, d = Math.PI / SIDES; if (Math.cos(a) < -.35) continue;
    const x = (b, r) => m + r * Math.sin(b), c = lit(wood, a), l = Math.sin(a - d), e = Math.sin(a + d); if (Math.cos(a - d) < 0 && Math.cos(a + d) < 0 || e <= l) continue;
    const R = (r) => r / Math.cos(d) * .94; poly(g, c, x(a - d, R(r)), y, x(a - d, R(r + out)), y - k * .5, x(a - d, R(r)), y - k, x(a + d, R(r)), y - k, x(a + d, R(r + out)), y - k * .5, x(a + d, R(r)), y);
  } };
  // what stands out of the wood: a nose, seen from the side as he turns away
  const nose = (y, r, back) => {
    const at = on(r, back), [lx, , lz] = at(-.17, 0), [rx, , rz] = at(.17, 0), [tx, , tz] = at(0, 0, .04), [px, , pz] = at(0, 0, .24); if (pz < -.35) return;
    const a = turn + back * Math.PI, sides = [[lx, a - 1], [rx, a + 1]]; if (Math.sin(a) < 0) sides.reverse();
    for (const [x, b] of sides) poly(g, lit(shade(TEAK, .16), b), tx, y - .97, px, y - .5, x, y - .5);
  };
  const face = (y, r, glum, c, back) => {
    const k = (...a) => carve(a[0], r, back, ...a.slice(1));
    for (const d of [-1, 1]) {
      k(DARK, d * .08, y - .95, d * .5, y - (glum ? .82 : 1.02), d * .46, y - .68, d * .12, y - .68); k(BONE, d * .15, y - .87, d * .42, y - .85, d * .38, y - .73, d * .17, y - .73);
      k('#2a1a14', d * .22, y - .84, d * .32, y - .84, d * .32, y - .74, d * .22, y - .74); k(c, d * .06, y - 1.02, d * .5, y - (glum ? .9 : 1.12), d * .5, y - (glum ? .98 : 1.2), d * .06, y - 1.13);
    }
    const s = glum ? -.1 : .1; k(DARK, -.42, y - .36 - s, 0, y - .4 + s * .3, .42, y - .36 - s, .36, y - .14, -.36, y - .14); for (let i = -2; i <= 2; i++) { const x = i * .14 - .055, v = y - .33 + (glum ? .02 : 0); k(BONE, x, v, x + .11, v, x + .11, v + .11, x, v + .11); }
    nose(y, r, back);
  };
  // a wing is a board that stands out to one side
  const wing = (d) => {
    const c = Math.cos(turn), q = Math.sin(turn), thick = .09, X = (u, z) => m + d * u * c + z * q;
    for (let i = 0; i < 4; i++) {
      const p = [[.2, -h + .1], [.36 + i * .17, -h + .1], [.4 + i * .15, -h + .95 - i * .17], [.26, -h + .7]], tone = [TEAK, RED, shade(TEAK, .3), GREEN][i], near = c >= 0 ? thick : -thick;
      p.forEach(([u, y], j) => { const [v, z] = p[(j + 1) % 4]; poly(g, shade(tone, -.35), X(u, -thick), y, X(v, -thick), z, X(v, thick), z, X(u, thick), y); });
      poly(g, lit(tone, Math.asin(c >= 0 ? q : -q) * .6), ...p.flatMap(([u, y]) => [X(u, near), y]));
    }
  };
  facet(g, shade(WOOD, -.25), m - .72, -.24, 1.44, .24, .05);
  rect(g, DARK, m - .26, -h + .2, .52, h - .4); rect(g, shade(TEAK, -.4), m - .26, -h + .2, .14, h - .4); // the axle
  for (const [i, y, k, r, c, eyes] of [[0, -.32, 1.26, .6, RED, -.34], [1, -1.86, 1.2, .55, GREEN, -1.82]]) {
    turn = turnAt(s?.pieces[i], t); block(y, k, r); block(y - k, .1, r + .05, c, 0);
    for (const back of [0, 1]) face(eyes, r, i !== back, i ? RED : GREEN, back);
  }
  turn = turnAt(s?.pieces[2], t); const hind = Math.sin(turn) > 0 ? 1 : -1; // the wing that points away from us
  wing(hind); block(-3.34, 1.1, .5);
  for (const back of [0, 1]) for (let i = 0; i < 3; i++) carve([BRASS, RED, GREEN][i], .5, back, -.4, -3.4 - i * .3, 0, -3.56 - i * .3, .4, -3.4 - i * .3, .4, -3.52 - i * .3, 0, -3.68 - i * .3, -.4, -3.52 - i * .3);
  wing(-hind);
  facet(g, TEAK, -.04, -h, w + .08, .26, .05); rect(g, shade(TEAK, .55), -.04, -h, w + .08, .055);
}

// ---- a shelf of presents that were never given
export function presents(g, { w }) {
  const parcel = (x, pw, ph, c, y = 0) => { facet(g, c, x, y - ph, pw, ph, .04); rect(g, '#e9dcc0', x + pw / 2 - .03, y - ph, .06, ph); rect(g, '#e9dcc0', x, y - ph * .55, pw, .05); };
  parcel(1.35, .95, .55, '#a97a48'); parcel(1.5, .6, .38, '#7f98a8', -.55);
  for (const x of [.3, w - .45]) { poly(g, shade(BRASS, -.35), x, .16, x + .15, .16, x + .15, .62, x + .05, .7); rect(g, BRASS, x, .16, .06, .4); }
  rect(g, shade(WOOD, -.25), 0, .06, w, .16); rect(g, shade(WOOD, .2), -.05, 0, w + .1, .1); rect(g, shade(WOOD, .65), -.05, 0, w + .1, .04);
}

// ---- a surfboard on two ropes, never ridden
export function surfboard(g, { w }) {
  for (const x of [.55, w - .6]) { line(g, '#c9b48a', .06, x, -2.1, x, .3); disc(g, '#a88f60', x, .02, .08, 6); }
  poly(g, '#2f8a96', -.12, .02, .1, 0, w - .5, 0, w + .12, -.12, w + .05, .1, w - .5, .3, .6, .34, .08, .2); poly(g, '#7fd0d0', -.12, .02, .1, 0, w - .5, 0, w + .12, -.12, w - .4, .1, .1, .12);
  poly(g, '#f3e2b8', .95, .01, 1.25, .01, 1.15, .33, .85, .335); poly(g, RED, 1.35, .01, 1.5, .01, 1.4, .325, 1.25, .328); poly(g, '#1f5f6a', .35, .27, .75, .33, .3, .72, .2, .7);
  rect(g, '#dff6f2', 0, 0, w, .05); for (const x of [.55, w - .6]) rect(g, '#c9b48a', x - .04, -.02, .08, .37);
}
/** Three plates from three harbours, painted by hand and not very well. */
export function plates(g) {
  const PICTURE = [
    (g) => { rect(g, '#3f7f92', -.3, .06, .6, .1); poly(g, '#f3ede0', -.09, .1, -.05, -.2, .05, -.2, .09, .1); rect(g, RED, -.075, -.08, .15, .08); poly(g, RED, -.08, -.2, 0, -.29, .08, -.2); },
    (g) => { poly(g, '#d9823a', -.22, 0, -.06, -.13, .12, -.08, .26, -.16, .22, 0, .26, .16, .12, .08, -.06, .13); disc(g, '#2a1a14', -.1, -.03, .025, 5); line(g, '#a85a20', .025, 0, -.1, .03, 0, 0, .1); },
    (g) => { disc(g, '#e6a83a', 0, 0, .13, 8); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; poly(g, '#e6a83a', Math.cos(a - .18) * .17, Math.sin(a - .18) * .17, Math.cos(a) * .28, Math.sin(a) * .28, Math.cos(a + .18) * .17, Math.sin(a + .18) * .17); } },
  ];
  PICTURE.forEach((draw, i) => place(g, i * 1.05, i % 2 ? .06 : 0, 1, () => { disc(g, '#8f8578', .03, .04, .46, 12); disc(g, ['#3f6fa0', '#3f8a7a', '#a8503c'][i], 0, 0, .45, 12); disc(g, '#f3ede0', 0, 0, .35, 12); draw(g); }, (i - 1) * .06));
}

// ---- the palm they brought home, in a pot. Its two flat fronds carry him. 0,0 is on the floor
function frond(g, long, rise, droop, c) {
  // from the root out to the right: a spine and leaflets hanging from it
  const at = (f) => [f * long, -Math.sin(f * Math.PI * .8) * rise + f * f * droop], n = 9;
  for (let i = 1; i <= n; i++) { const [x, y] = at(i / n), [px, py] = at((i - 1) / n), l = .75 * Math.sin((.25 + .7 * i / n) * Math.PI) + .18; poly(g, i % 2 ? c : shade(c, -.2), px, py, x, y, x + .12, y + l, px + (x - px) * .3, py + l * .5); }
  const p = []; for (let i = 0; i <= n; i++) p.push(...at(i / n)); g.lineJoin = 'round'; line(g, shade(c, .35), .07, ...p);
}
export function palm(g, { w, h }, t) {
  const m = w / 2 - .1, sway = Math.sin(t * .9) * .03, top = -h + .25;
  // trunk, in rings that lean a little
  const n = 13; for (let i = 0; i < n; i++) { const f = i / n, y = -1 + (top + 1) * f, e = -1 + (top + 1) * (i + 1) / n, x = m - Math.sin(f * Math.PI) * .22, r = .27 - f * .09; poly(g, i % 2 ? '#7a5636' : '#8a6440', x - r, y, x - r - .05, e, x + r + .05, e, x + r, y); poly(g, '#b08a5a', x - r, y, x - r - .05, e, x - .06, e, x - .04, y); }
  // brass pot on feet
  poly(g, shade(BRASS, -.3), m - .72, -1.05, m + .72, -1.05, m + .5, -.1, m - .5, -.1); poly(g, BRASS, m - .72, -1.05, m + .1, -1.05, m + .02, -.1, m - .5, -.1); poly(g, shade(BRASS, .4), m - .72, -1.05, m - .42, -1.05, m - .32, -.1, m - .5, -.1); rod(g, m - .8, -1.12, 1.6, .16); rect(g, '#4a3222', m - .55, -.1, 1.1, .1);
  // the hanging fronds behind, then the two that carry
  for (const [d, long, rise, droop, c] of [[1, 1.75, .1, 1.9, -.35], [-1, 1.35, .1, 2.1, -.35], [1, 1.3, .5, 2.3, -.15], [-1, 1.1, .5, 2.4, -.15]]) place(g, m, top, 1, () => frond(g, long, rise, droop + sway * 3, shade(LEAF, c)), d * sway, d);
  for (const [x, y] of [[-.24, .3], [.26, .34]]) { disc(g, '#5a3a22', m + x, top + y, .22, 8); disc(g, '#8a6040', m + x - .05, top + y - .05, .13, 7); }
  for (const d of [-1, 1]) place(g, m, 0, 1, () => { const e = d > 0 ? w - m : m, k = 8; for (let i = 0; i < k; i++) { const a = i * e / k, b = (i + 1) * e / k, l = .5 - .25 * i / k; poly(g, i % 2 ? LEAF : shade(LEAF, -.18), a, -h, b, -h, b + .1, -h + l, a + .06, -h + l * .6); } }, 0, d);
  rect(g, shade(LEAF, .45), 0, -h, w, .09); rect(g, shade(LEAF, .1), 0, -h + .09, w, .05);
}

// ---- the wardrobe trunk, stood on its end and opened like a book: clothes on one
// side, drawers on the other, half of it still to be unpacked
export function wardrobe(g, { w, h }) {
  const m = w / 2, C = '#2f6470';
  for (const [x, d] of [[0, 1], [m, -1]]) {
    facet(g, C, x, -h, m, h, .08); rect(g, '#4a2c34', x + .14, -h + .22, m - .28, h - .4); poly(g, '#5f3a42', x + .14, -h + .22, x + m - .14, -h + .22, x + .14, -h * .4);
    for (const a of [x, x + m - .2]) for (const b of [-h, -.2]) facet(g, BRASS, a, b, .2, .2, .03);
    for (const y of [-h * .68, -h * .34]) rect(g, shade(BRASS, -.15), d > 0 ? 0 : w - .1, y, .1, .3);
  }
  rod(g, .14, -h + .42, m - .28, .06);
  // a flowered shirt, a dress and a robe on their hangers
  const hung = (x, long, c, spots) => { line(g, '#4a4038', .03, x, -h + .45, x, -h + .62); poly(g, shade(c, -.2), x, -h + .58, x - .26, -h + .76, x - .24, -h + long, x + .26, -h + long, x + .27, -h + .76); poly(g, c, x, -h + .58, x - .26, -h + .76, x - .24, -h + long, x + .06, -h + long); for (let i = 0; i < spots; i++) disc(g, '#f3e2b8', x - .14 + (i % 2) * .25, -h + .95 + i * .22, .06, 5); };
  hung(1.12, 2.15, '#6a5a9a', 0); hung(.42, 1.75, '#d9703c', 4); hung(.78, 2.3, '#3f9a8a', 6);
  for (let i = 0; i < 3; i++) { const y = -h + .28 + i * .68; facet(g, shade(C, .25), m + .18, y, m - .36, .6, .05); disc(g, BRASS, m + m / 2, y + .3, .07, 8); }
  poly(g, '#e8d9b8', m + .75, -h + .3, m + 1.1, -h + .3, m + 1.14, -h + .8, m + .95, -h + .9, m + .76, -h + .76);
  for (const [x, y, c] of [[.24, -h + 2.6, RED], [w - .42, -h + 2.55, '#e6a83a']]) disc(g, c, x, y, .1, 8);
  rect(g, shade(C, .55), 0, -h, w, .06);
}
export function pile(g, { w, h }) {
  const trunk = (x, y, tw, th, c) => { facet(g, c, x, y - th, tw, th, .05); for (const q of [.2, .72]) { rect(g, '#5a3a26', x + tw * q, y - th, .12, th); rect(g, '#8a6040', x + tw * q, y - th, .04, th); } rect(g, shade(c, -.45), x, y - th * .6, tw, .04); rect(g, BRASS, x + tw / 2 - .08, y - th * .6 - .06, .16, .16); for (const a of [x, x + tw - .13]) for (const b of [y - th, y - .13]) rect(g, shade(BRASS, -.1), a, b, .13, .13); };
  trunk(-.05, 0, 1.45, 1.25, '#4f7a86'); trunk(1.42, 0, 1.4, 1.1, '#7a5a86'); trunk(1.4, -1.1, 1.38, h - 1.1, '#a8743c'); trunk(0, -1.25, 1.36, h - 1.25, '#8f4a3c');
  // stickers from everywhere
  disc(g, '#f3e6c4', .72, -.32, .15, 8); disc(g, RED, .72, -.32, .08, 6); poly(g, '#f3e6c4', .5, -1.85, .85, -1.93, .9, -1.66, .55, -1.6); poly(g, '#3f8a7a', .56, -1.68, .68, -1.84, .82, -1.7);
  rect(g, shade('#a8743c', .55), 0, -h, w, .06);
}

// ---- the roof rack hangs from ropes with a pair of skis strapped under it, and a straw hat
// from their end. The game draws the rack itself: a slab .4 thick from 0 down
export function skis(g, { w }) {
  for (const x of [.4, w - .45]) line(g, '#c9b48a', .06, x, -2.45, x, .1);
  place(g, w - .95, .68, 1, () => { poly(g, shade('#e6c878', -.25), -.5, .5, -.2, .3, .2, .3, .5, .5, .2, .58, -.2, .58); poly(g, '#e6c878', -.24, .4, -.17, .06, .17, .06, .24, .4); poly(g, '#f6e2a4', -.24, .4, -.17, .06, -.02, .06, -.04, .4); rect(g, RED, -.24, .3, .48, .1); });
  for (const [y, x, c] of [[.62, .12, '#a8503c'], [.48, 0, '#d98a3c']]) { poly(g, shade(c, -.25), x + .3, y, w - .1, y, w - .1, y + .14, x + .3, y + .14, x - .02, y + .32, x, y + .16); rect(g, shade(c, .3), x + .3, y, w - .4 - x, .05); }
  for (const x of [1.1, w - 1.7]) { rect(g, '#3a3036', x, .4, .14, .4); rect(g, '#c9b48a', x + .03, .54, .08, .1); }
}
export const WALL = {
  paper: ['#b9584e', '#c46459', '#e09a7a'], panel: ['#e2bd72', '#24505a', '#1d434d', '#356a74', '#152f38'],
  // a fan of the twenties
  motif: (g, c) => { for (let i = 0; i < 5; i++) { const a = Math.PI + (i + .08) * Math.PI / 5, b = Math.PI + (i + .82) * Math.PI / 5; poly(g, c, Math.cos(a) * .09, Math.sin(a) * .09, Math.cos(a) * .32, Math.sin(a) * .32, Math.cos((a + b) / 2) * .36, Math.sin((a + b) / 2) * .36, Math.cos(b) * .32, Math.sin(b) * .32, Math.cos(b) * .09, Math.sin(b) * .09); } poly(g, c, -.1, .05, .1, .05, 0, .2); },
};
