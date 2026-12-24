// reading room: the ghosts of the house, how they move and how they look
import { eyes, greyed, line, place, poly, rect, shade } from '../props.js';
import { CASE, SITS } from '../rooms/reading-room-plan.js';

const clamp = (k) => Math.max(0, Math.min(1, k));
const TAU = Math.PI * 2;

// ---- the gentleman climbs out of his portrait and sweeps round one half of the room,
// down over the floor and home over the shelves, then round the other half
const WIDE = 6.5, TALL = 4.3, STIR = .9; // STIR: seconds his eyes are open before he leaves
const loop = (k, side) => [SITS[0] + side * WIDE * Math.sin(k * Math.PI), SITS[1] - TALL * Math.sin(k * TAU)];
export const gentlemanAt = (rest, round) => (t) => {
  const half = rest + round, s = t % (half * 2), side = s < half ? -1 : 1, u = s % half;
  if (u < rest) return { x: SITS[0], up: SITS[1], r: .62, safe: true, home: true, awake: clamp((u - rest + STIR) / .3), side, out: 0, vx: 0, vy: 0 };
  // slow to leave and slow to return
  const at = (v) => { const f = clamp(v); return loop(f - Math.sin(f * TAU) / TAU * .45, side); };
  const f = (u - rest) / round, [x, up] = at(f), [nx, nup] = at(f + .01), step = .01 * round;
  return { x, up, r: .62, awake: 1, side, out: clamp(Math.min(f, 1 - f) * 9), vx: (nx - x) / step, vy: -(nup - up) / step };
};

// ---- the lady is shy: she steals up on him while his back is turned, and hides her
// face and is thin air for as long as he looks her way. The mind: `mode` is home,
// shy, peek or hunt, `since` when it began; `now` holds where she is, where he
// was, the way he faces and the time of the last look.
const PEEK = .65, NOOK = [16, .15], NEAR = [2.7, 17.3];
export const stealthy = (speed) => (mind, him, t) => {
  const [x, up, wasX, faced, last] = mind?.now ?? [...NOOK, him.x, 0, t], dt = Math.max(0, Math.min(.1, t - last));
  const moved = him.x - wasX, there = him.x > NEAR[0] && him.x < NEAR[1] && him.up > -.5 && him.up < 11;
  const face = Math.abs(moved) > .004 ? Math.sign(moved) : faced, away = face && (x - him.x) * face < 0;
  const was = mind?.mode ?? 'home', mode = !there ? 'home' : !away ? 'shy' : was === 'hunt' || (was === 'peek' && t - mind.since >= PEEK) ? 'hunt' : 'peek';
  const [tx, tup] = mode === 'hunt' ? [him.x, him.up + .1] : mode === 'home' ? NOOK : [x, up], far = Math.hypot(tx - x, tup - up), k = far > .01 ? Math.min(1, speed * dt / far) : 0;
  return { mode, since: mode === was && mind ? mind.since : t, now: [x + (tx - x) * k, up + (tup - up) * k, him.x, face, t], go: [k && dt ? (tx - x) * k / dt : 0, k && dt ? (tup - up) * k / dt : 0] };
};
export const ladyAt = (t, mind) => {
  const mode = mind?.mode ?? 'home', since = mind ? t - mind.since : 9, [x, up] = mind?.now ?? NOOK, [vx, vup] = mind?.go ?? [0, 0];
  return { x, up: up + .95 + Math.sin(t * 2.4) * .06, r: .6, mode, since, safe: mode !== 'hunt', vx, vy: -vup };
};

// ---- their cat sleeps at one end of the bookcase, stretches and dashes to the other
const DASH = .95, NAP = 1.9, WAKING = .7;
export const catAt = (t) => {
  const half = NAP + DASH, s = t % (half * 2), back = s >= half, u = s % half, a = CASE.x + .5, b = CASE.x + CASE.w - .5, from = back ? b : a, to = back ? a : b, dir = Math.sign(to - from);
  if (u < NAP) return { x: from, up: CASE.h + .4, r: .42, dir, safe: true, wake: clamp((u - NAP + WAKING) / WAKING), run: 0, vx: 0, vy: 0 };
  const f = (u - NAP) / DASH;
  return { x: from + (to - from) * f, up: CASE.h + .4 + Math.abs(Math.sin(f * Math.PI * 3)) * .22, r: .42, dir, wake: 1, run: 1, vx: (to - from) / DASH, vy: 0 };
};

// ---- looks. 0,0 is the middle of the body
const SHEET = '#bfe9ee', DIM = '#7fb9cf', GLOW = '#f2ffff';
/** A body of mist with a hem that waves; `trail` pulls the hem behind, in tiles. */
function mist(g, t, [dx, dy], n = 0) {
  const w = (i) => Math.sin(t * 6 + i * 1.7 + n) * .07, hem = [];
  for (let i = 0; i <= 6; i++) hem.push(.6 - i * .2 + dx, (i % 2 ? .6 : .95) + w(i) + dy);
  poly(g, DIM, -.6, .1, -.52, -.42, -.28, -.78, .1, -.86, .42, -.66, .6, -.2, .64, .2, ...hem);
  poly(g, SHEET, -.6, .1, -.52, -.42, -.28, -.78, .1, -.86, .24, -.4, .2, .2, .1 + dx * .7, .66 + w(3) + dy, -.2 + dx, .92 + w(4) + dy, -.4 + dx, .62 + w(5) + dy, -.6 + dx, .95 + w(6) + dy);
  poly(g, GLOW, -.52, -.42, -.28, -.78, .1, -.86, -.06, -.56, -.38, -.2);
}
const drag = (s, k = .05) => [Math.max(-.5, Math.min(.5, -s.vx * k)), Math.max(-.35, Math.min(.35, -s.vy * k * .7))];
const hand = (g, x, y) => { poly(g, DIM, x - .17, y - .1, x + .05, y - .19, x + .19, y - .02, x + .1, y + .16, x - .13, y + .14); poly(g, GLOW, x - .17, y - .1, x + .05, y - .19, x + .02, y + .04, x - .13, y + .14); };

export function gentleman(g, s, t) {
  // the wake he leaves
  if (s.out) for (const i of [3, 2, 1]) { g.save(); g.globalAlpha *= .13 * s.out * (4 - i) / 2; g.translate(-s.vx * .045 * i, -s.vy * .045 * i); g.scale(1 - i * .12, 1 - i * .12); mist(g, t, [0, 0], i); g.restore(); }
  if (s.home) g.translate(Math.sin(t * 55) * .035 * s.awake, 0); else g.rotate(Math.max(-.3, Math.min(.3, s.vx * .025)));
  g.globalAlpha *= .94;
  greyed(.5 * (1 - s.awake), () => {
    mist(g, t, s.home ? [0, 0] : drag(s));
    const lift = s.out * .28, wave = Math.sin(t * 8) * .06 * s.out;
    // coat front and bow tie
    poly(g, '#33415f', -.16, .14, 0, .28, -.18, .42); poly(g, '#4b5d84', .16, .14, 0, .28, .18, .42); rect(g, '#d8323f', -.05, .22, .1, .12);
    // sleeves reach out as he flies
    for (const d of [-1, 1]) { line(g, DIM, .2, d * .5, .1, d * (.72 + lift * .3), .22 - lift - wave * d); hand(g, d * (.76 + lift * .35), .2 - lift * 1.2 - wave * d); }
    // moustache over a howling mouth
    if (s.out) poly(g, '#27314d', -.13, .02, .13, .02, .1, .02 + .16 * s.out, -.1, .02 + .16 * s.out);
    poly(g, '#8a4f2c', 0, -.1, -.16, -.12, -.4, .02, -.44, -.08, -.34, .1, -.1, .06, 0, 0, .1, .06, .34, .1, .44, -.08, .4, .02, .16, -.12);
    place(g, .02, -.3, 1.65, () => eyes(g, [0, 0], s.awake));
    if (s.awake < 1) for (const d of [-1, 1]) if (s.awake < .1) line(g, '#27314d', .04, .02 + d * .17 - .12, -.3, .02 + d * .17, -.25, .02 + d * .17 + .12, -.3);
    // top hat, a little askew
    place(g, .06, -.72, 1, () => { poly(g, '#27314d', -.5, 0, .5, 0, .44, .1, -.44, .1); poly(g, '#33415f', -.3, 0, -.36, -.52, .36, -.52, .3, 0); poly(g, '#54678f', -.3, 0, -.36, -.52, -.08, -.52, -.08, 0); rect(g, '#d8323f', -.31, -.13, .62, .11); }, .1 + s.out * Math.sin(t * 9) * .05);
  });
}

export function lady(g, s, t) {
  const hunt = s.mode === 'hunt', shy = s.mode === 'shy' ? clamp(s.since * 6) : 0, peek = s.mode === 'peek' ? clamp(s.since / PEEK) : 0, open = hunt ? 1 : peek * .8;
  g.globalAlpha *= hunt ? .96 : s.mode === 'peek' ? .5 + .35 * peek : .5;
  if (s.vx < 0) g.scale(-1, 1);
  if (hunt) g.rotate(.12 + Math.sin(t * 7) * .04); else g.translate(peek * Math.sin(t * 50) * .025, 0);
  mist(g, t, hunt ? [-.28, 0] : [0, 0], 4);
  // a bun with a pen through it, and a lace collar
  const hair = '#a45fc0';
  poly(g, shade(hair, -.25), -.56, -.3, -.5, -.66, -.2, -.94, .2, -.94, .5, -.66, .56, -.3, .34, -.56, 0, -.64, -.34, -.56); poly(g, hair, -.56, -.3, -.5, -.66, -.2, -.94, .04, -.94, 0, -.64, -.34, -.56);
  poly(g, shade(hair, -.25), -.22, -.92, -.26, -1.16, 0, -1.3, .26, -1.16, .22, -.92); poly(g, hair, -.22, -.92, -.26, -1.16, 0, -1.3, .04, -.92); line(g, '#ffce4a', .05, -.36, -1.24, .36, -1.0);
  poly(g, '#ffffff', -.34, .14, 0, .06, .34, .14, .22, .3, .1, .2, 0, .34, -.1, .2, -.22, .3); poly(g, '#d8323f', 0, .14, .07, .22, 0, .3, -.07, .22);
  place(g, 0, -.24, 1.65, () => eyes(g, [0, 0], open));
  if (open) for (const d of [-1, 1]) { g.strokeStyle = '#ffce4a'; g.lineWidth = .035; g.beginPath(); g.arc(d * .175, -.24, .2, 0, TAU); g.stroke(); }
  if (hunt) { poly(g, '#4a2a5c', -.16, .02, .16, .02, .08, .13, -.08, .13); poly(g, '#ffffff', -.1, .02, -.02, .02, -.06, .08); poly(g, '#ffffff', .02, .02, .1, .02, .06, .08); }
  // hands before the face while he looks, claws when he does not
  for (const d of [-1, 1]) {
    const cover = Math.max(shy, 1 - open), wave = hunt ? Math.sin(t * 9 + d) * .08 : 0, x = d * (.72 - .52 * cover) + (hunt ? .22 : 0), y = -.22 - .02 * cover + wave;
    line(g, DIM, .18, d * .5, .24, d * (.7 - .2 * cover), .08, x, y); hand(g, x, y);
    // the fingers over her eyes
    if (cover > .5) for (const a of [-.17, -.06, .05, .16]) line(g, '#2f6684', .035, x + a, y - .2, x + a * .8, y + .06);
    if (hunt) for (const a of [-.1, 0, .1]) poly(g, '#d8323f', x + a - .035, y - .14, x + a + .035, y - .14, x + a + .02, y - .3);
  }
  if (shy) for (const d of [-1, 1]) poly(g, '#ff9db0', d * .42 - .07, 0, d * .42, -.05, d * .42 + .07, 0, d * .42, .05);
}

export function cat(g, s, t) {
  g.scale(s.dir, 1); g.globalAlpha *= .95;
  if (s.run) for (const i of [3, 2, 1]) { g.save(); g.globalAlpha *= .12 * (4 - i); poly(g, SHEET, -.4 - i * .28, -.2, .2 - i * .28, -.28, .2 - i * .28, .2, -.4 - i * .28, .25); g.restore(); }
  greyed(.5 * (1 - s.wake), () => {
    const k = s.wake, w = (n) => Math.sin(t * 24 + n) * .13 * s.run;
    line(g, DIM, .13, -.42, .1, -.66, -.02 - .2 * k, -.62, -.18 - .4 * k + w(1), -.78, -.24 - .5 * k);
    if (k) for (const [x, n] of [[-.36, 0], [-.2, 2], [.18, 1], [.34, 3]]) poly(g, n % 2 ? SHEET : DIM, x - .07, .1, x + .07, .1, x + .06 + w(n), .4, x - .06 + w(n), .4);
    const y = .16 * (1 - k); g.translate(0, y);
    poly(g, DIM, -.5, .22, -.52, -.06, -.3, -.24 - .16 * k * (1 - s.run), .1, -.22, .36, -.05, .34, .24); poly(g, SHEET, -.5, .22, -.52, -.06, -.3, -.24 - .16 * k * (1 - s.run), .1, -.22, .06, .05, -.2, .24); poly(g, GLOW, -.52, -.06, -.3, -.24 - .16 * k * (1 - s.run), .1, -.22, -.16, -.08);
    const hy = -.2 * k; g.translate(.36, hy);
    poly(g, DIM, -.28, -.1, -.24, -.46, -.06, -.28); poly(g, DIM, .28, -.1, .26, -.46, .06, -.28); poly(g, '#ff9db0', -.21, -.2, -.2, -.38, -.1, -.26); poly(g, '#ff9db0', .22, -.2, .21, -.38, .11, -.26);
    poly(g, SHEET, -.3, -.04, -.22, -.26, .22, -.26, .3, -.04, .16, .18, -.16, .18); poly(g, GLOW, -.3, -.04, -.22, -.26, .04, -.26, -.1, -.02);
    if (k > .1) place(g, 0, -.05, 1.15, () => eyes(g, [0, 0], k)); else for (const d of [-1, 1]) line(g, '#27314d', .03, d * .12 - .07, -.05, d * .12, -.01, d * .12 + .07, -.05);
    poly(g, '#ff7f9b', -.035, .06, .035, .06, 0, .1); for (const d of [-1, 1]) line(g, '#ffffff', .02, d * .1, .08, d * .4, .04);
  });
}
