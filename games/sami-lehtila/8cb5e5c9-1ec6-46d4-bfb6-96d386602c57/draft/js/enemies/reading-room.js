// reading room: the ghosts of the house, how they move and how they look
import { eyes, greyed, line, place, poly, rect, shade } from '../props.js';
import { HEARTHSIDE, SITS, WATCH } from '../rooms/reading-room-plan.js';

const clamp = (k) => Math.max(0, Math.min(1, k));
const TAU = Math.PI * 2;
/** Balls on a thing drawn at x, up that looks to the side d and leans a: u ahead and v up of its middle, before the lean. */
const pinned = (x, up, d, a) => (u, v, r) => ({ x: x + d * (u * Math.cos(a) + v * Math.sin(a)), up: up + v * Math.cos(a) - u * Math.sin(a), r });

// ---- the gentleman sleeps in his portrait until somebody comes in. Then he climbs out
// and draws a large eight through the room without a stop: down over the floor and home
// over the shelves, on the left and on the right in turn. The mind: `woke`, when he heard him
const WIDE = 6.5, TALL = 4.3, STIR = 1.1; // STIR: seconds his eyes are open before he leaves
const loop = (k, side) => [SITS[0] + side * WIDE * Math.sin(k * Math.PI), SITS[1] - TALL * Math.sin(k * TAU)];
export const disturbed = (mind, him, t) => mind ?? (him.x > 0 && him.x < 20 ? { woke: t } : undefined);
/** round: seconds for one half of the eight. */
export const gentlemanAt = (round) => (t, mind) => {
  const s = mind ? t - mind.woke : 0, f = (s - STIR) / round;
  if (f <= 0) return { x: SITS[0], up: SITS[1], r: .62, safe: true, home: true, awake: clamp(s / .3), out: 0, vx: 0, vy: 0 };
  const at = (v) => loop(v % 1, Math.floor(v) % 2 ? 1 : -1), [x, up] = at(f), [nx, nup] = at(f + .01), step = .01 * round;
  const s1 = { x, up, awake: 1, out: clamp(f * 9), vx: (nx - x) / step, vy: -(nup - up) / step }, [dx, dy] = drag(s1), on = pinned(x, up, 1, leanOf(s1)), reach = .76 + s1.out * .1;
  // his body, the hem that lags behind, his hat and his hands
  return { ...s1, parts: [on(0, .2, .6), on(dx * .5, -.18 - dy * .6, .58), on(.06, .92, .35), on(-reach, s1.out * .34 - .2, .17), on(reach, s1.out * .34 - .2, .17)] };
};
const leanOf = (s) => Math.max(-.3, Math.min(.3, s.vx * .025));

// ---- the lady goes straight for him for a while, stops to hide her face, peeks and comes
// again, from wall to wall. She hurts only on the move, so one can go through her as she
// rests. When he is in another room she waits where she is. While he has a burning match
// in his hand she rests and trembles. The mind: `mode` is rest, hunt or dread (the match), `since`
// when it began, `now` where she is and the time of the last look, `go` how she moves
const NOOK = [16, .15], WALL = .7, peekOf = (pause) => Math.min(.65, pause * .45); // WALL: how near one she comes
export const hunting = (speed, chase, pause) => (mind, him, t) => {
  const there = him.x > 0 && him.x < 20;
  if (!mind && !there) return undefined;
  const { mode: was, since, now: [x, up, last] } = mind ?? { mode: 'rest', since: t, now: [...NOOK, t] }, dt = Math.max(0, Math.min(.1, t - last));
  const over = t - since >= (was === 'hunt' ? chase : pause), mode = there && him.done?.has('flame') ? 'dread' : !there || was === 'dread' ? 'rest' : over ? (was === 'hunt' ? 'rest' : 'hunt') : was;
  const dx = Math.max(WALL, Math.min(20 - WALL, him.x)) - x, dup = him.up + .1 - up, far = Math.hypot(dx, dup), k = mode === 'hunt' && far > .01 ? Math.min(1, speed * dt / far) : 0;
  return { mode, since: mode === was && there ? since : t, now: [x + dx * k, up + dup * k, t], go: k && dt ? [dx * k / dt, dup * k / dt] : [0, 0] };
};
export const ladyAt = (pause) => (t, mind) => {
  const { mode = 'rest', since = t, now: [x, up] = NOOK, go: [vx, vup] = [0, 0] } = mind ?? {}, hunt = mode === 'hunt', peek = peekOf(pause), y = up + .95 + Math.sin(t * 2.4) * .06, on = pinned(x, y, vx < 0 ? -1 : 1, .12);
  // her head, the hem behind her, her bun and the claws before her
  return { x, up: y, parts: [on(0, .38, .57), on(-.14, -.18, .58), on(0, 1.08, .24), on(.94, .26, .2)], mode, open: hunt ? 1 : mode === 'dread' ? 0 : clamp((t - since - pause + peek) / peek), safe: !hunt, vx, vy: -vup };
};

// ---- their cat has the watch upstairs: along every shelf from the top right corner to the
// other side of the room and back. It crouches and wriggles before each leap, and naps in
// its corner once a round
const COIL = .45, LEAP = 7.5, WAKING = .7;
/** pace: tiles a second along a shelf; nap: seconds in the corner. */
export const catAt = (pace, nap) => {
  const there = WATCH.flatMap(([a, b, up]) => [[a, up], [b, up]]).reverse(), way = [...there, ...there.slice(1, -1).reverse()], legs = [];
  let round = nap;
  way.forEach(([x, up], i) => {
    const [tx, tup] = way[(i + 1) % way.length], leap = tup !== up, far = Math.hypot(tx - x, tup - up), time = leap ? COIL + Math.max(.5, far / LEAP) : far / pace;
    legs.push({ x, up, tx, tup, leap, start: round, time }); round += time;
  });
  const walk = (t) => {
    const s = t % round, base = { wake: 1, coil: 0, run: 0, leap: 0, vx: 0, vy: 0 };
    if (s < nap) return { ...base, x: way[0][0], up: way[0][1] + .4, dir: -1, wake: clamp((s - nap + WAKING) / WAKING), safe: true };
    const { x, up, tx, tup, leap, start, time } = legs.findLast((l) => l.start <= s), u = s - start, dir = Math.sign(tx - x);
    if (!leap) return { ...base, dir, x: x + (tx - x) * u / time, up: up + .4, run: 1, vx: (tx - x) / time };
    if (u < COIL) return { ...base, dir, x, up: up + .4, coil: u / COIL };
    const air = time - COIL, f = (u - COIL) / air, arc = Math.max(.9, (tup - up) * .5);
    return { ...base, dir, x: x + (tx - x) * f, up: up + (tup - up) * f + 4 * arc * f * (1 - f) + .4, leap: 1, vx: (tx - x) / air, vy: -(tup - up + 4 * arc * (1 - 2 * f)) / air };
  };
  // its body and its head, low when it crouches
  return (t) => { const s = walk(t), low = (v) => v * (1 - .28 * s.coil) - .13 * s.coil, slim = 1 - .2 * s.coil, on = pinned(s.x, s.up, s.dir, s.leap ? tiltOf(s) : 0); return { ...s, parts: [on(-.2, low(-.04), .32 * slim), on(.06, low(-.04), .32 * slim), on(.36, low(.24), .32 * slim)] }; };
};
const tiltOf = (s) => Math.max(-.6, Math.min(.6, s.vy * .07));

// ---- a fire in the hearth sends the two of them into the portrait for good, and the cat
// to the warm mantelpiece to sleep. The mind of each: `fled`, when it was lit, and `from`,
// where that one was then. For who comes in to a burning fire it was lit long ago
const LONG_AGO = -1000, FLIGHT = 1.2, SETTLE = 1.2; // FLIGHT: seconds to the portrait; SETTLE: seconds the cat takes to fall asleep
const burns = (him) => !!him.done?.has('fireWest');
/** react, until the fire is lit. at: where the one is by that mind. */
export const untilFire = (react, at) => (mind, him, t) => {
  if (!burns(him)) return react(mind?.from ? undefined : mind, him, t);
  if (mind?.from) return mind;
  const { x, up } = at(t, mind); return { fled: mind ? t : LONG_AGO, from: [x, up] };
};
/** at, until the fire is lit; then into the portrait and `gone`. */
export const fleeing = (at) => (t, mind) => {
  if (!mind?.from) return at(t, mind);
  const f = clamp((t - mind.fled) / FLIGHT), [x, up] = mind.from, k = f * f * (3 - 2 * f), pace = 6 * f * (1 - f) / FLIGHT, dx = SITS[0] - x, dup = SITS[1] - up;
  return { x: x + dx * k, up: up + dup * k, r: .6, safe: true, gone: f >= 1, small: clamp((f - .7) / .3), mode: 'flee', awake: 1, out: 1 - f, open: 0, vx: dx * pace, vy: -dup * pace };
};
/** at, until the fire is lit; then one leap to the mantelpiece and to sleep. */
export const settling = (at) => (t, mind) => {
  if (!mind?.from) return at(t, mind);
  const [x, up] = mind.from, [tx, top] = HEARTHSIDE, tup = top + .4, s = t - mind.fled, air = Math.max(.6, Math.hypot(tx - x, tup - up) / LEAP), f = (s - COIL) / air;
  const base = { r: .42, wake: 1, coil: 0, run: 0, leap: 0, vx: 0, vy: 0, safe: true, dir: Math.sign(tx - x) || 1 };
  if (f <= 0) return { ...base, x, up, coil: clamp(s / COIL) };
  if (f >= 1) return { ...base, x: tx, up: tup, wake: 1 - clamp((s - COIL - air) / SETTLE) };
  const arc = Math.max(.9, (tup - up) * .5);
  return { ...base, x: x + (tx - x) * f, up: up + (tup - up) * f + 4 * arc * f * (1 - f), leap: 1, vx: (tx - x) / air, vy: -(tup - up + 4 * arc * (1 - 2 * f)) / air };
};
/** The mind of the fire: `lit`, when it was lit. */
const COLD = {};
export const kindled = (mind, him, t) => (!burns(him) ? COLD : mind?.lit ? mind : { lit: mind ? t : LONG_AGO });
/** The fire itself never hurts. `beat` goes on by one BEAT seconds apart, for its sound. */
export const BEAT = .5;
export const fireAt = (t, mind) => ({ x: 10, up: .9, r: .6, safe: true, lit: mind?.lit ? clamp((t - mind.lit) / 2) : 0, beat: Math.floor(t / BEAT), vx: 0, vy: 0 });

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

const moustache = (g) => poly(g, '#8a4f2c', 0, -.1, -.16, -.12, -.4, .02, -.44, -.08, -.34, .1, -.1, .06, 0, 0, .1, .06, .34, .1, .44, -.08, .4, .02, .16, -.12);
const topHat = (g) => { poly(g, '#27314d', -.5, 0, .5, 0, .44, .1, -.44, .1); poly(g, '#33415f', -.3, 0, -.36, -.52, .36, -.52, .3, 0); poly(g, '#54678f', -.3, 0, -.36, -.52, -.08, -.52, -.08, 0); rect(g, '#d8323f', -.31, -.13, .62, .11); };
function bun(g) {
  const hair = '#a45fc0';
  poly(g, shade(hair, -.25), -.56, -.3, -.5, -.66, -.2, -.94, .2, -.94, .5, -.66, .56, -.3, .34, -.56, 0, -.64, -.34, -.56); poly(g, hair, -.56, -.3, -.5, -.66, -.2, -.94, .04, -.94, 0, -.64, -.34, -.56);
  poly(g, shade(hair, -.25), -.22, -.92, -.26, -1.16, 0, -1.3, .26, -1.16, .22, -.92); poly(g, hair, -.22, -.92, -.26, -1.16, 0, -1.3, .04, -.92); line(g, '#ffce4a', .05, -.36, -1.24, .36, -1.0);
}
/** Into the canvas: smaller and thinner. */
const sink = (g, { small = 0 }) => { g.globalAlpha *= 1 - small; g.scale(1 - small * .35, 1 - small * .35); };

export function gentleman(g, s, t) {
  if (s.gone) return;
  sink(g, s);
  // the wake he leaves
  if (s.out) for (const i of [3, 2, 1]) { g.save(); g.globalAlpha *= .13 * s.out * (4 - i) / 2; g.translate(-s.vx * .045 * i, -s.vy * .045 * i); g.scale(1 - i * .12, 1 - i * .12); mist(g, t, [0, 0], i); g.restore(); }
  if (s.home) g.translate(Math.sin(t * 55) * .035 * s.awake, 0); else g.rotate(leanOf(s));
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
    moustache(g);
    place(g, .02, -.3, 1.65, () => eyes(g, [0, 0], s.awake));
    if (s.awake < 1) for (const d of [-1, 1]) if (s.awake < .1) line(g, '#27314d', .04, .02 + d * .17 - .12, -.3, .02 + d * .17, -.25, .02 + d * .17 + .12, -.3);
    // top hat, a little askew
    place(g, .06, -.72, 1, () => topHat(g), .1 + s.out * Math.sin(t * 9) * .05);
  });
}

export function lady(g, s, t) {
  if (s.gone) return;
  sink(g, s);
  const hunt = s.mode === 'hunt', { open } = s, cover = 1 - open;
  g.globalAlpha *= .62 + .34 * open;
  if (s.vx < 0) g.scale(-1, 1);
  if (hunt) g.rotate(.12 + Math.sin(t * 7) * .04); else g.translate((s.mode === 'dread' ? .045 : open * .025) * Math.sin(t * 50), 0);
  mist(g, t, hunt ? [-.28, 0] : s.mode === 'flee' ? [-Math.min(.4, Math.abs(s.vx) * .05), 0] : [0, 0], 4);
  // a bun with a pen through it, and a lace collar
  bun(g);
  poly(g, '#ffffff', -.34, .14, 0, .06, .34, .14, .22, .3, .1, .2, 0, .34, -.1, .2, -.22, .3); poly(g, '#d8323f', 0, .14, .07, .22, 0, .3, -.07, .22);
  place(g, 0, -.24, 1.65, () => eyes(g, [0, 0], open));
  if (open) for (const d of [-1, 1]) { g.strokeStyle = '#ffce4a'; g.lineWidth = .035; g.beginPath(); g.arc(d * .175, -.24, .2, 0, TAU); g.stroke(); }
  if (hunt) { poly(g, '#4a2a5c', -.16, .02, .16, .02, .08, .13, -.08, .13); poly(g, '#ffffff', -.1, .02, -.02, .02, -.06, .08); poly(g, '#ffffff', .02, .02, .1, .02, .06, .08); }
  // hands before the face as she rests, claws out as she hunts
  for (const d of [-1, 1]) {
    const wave = hunt ? Math.sin(t * 9 + d) * .08 : 0, x = d * (.72 - .52 * cover) + (hunt ? .22 : 0), y = -.22 - .02 * cover + wave;
    line(g, DIM, .18, d * .5, .24, d * (.7 - .2 * cover), .08, x, y); hand(g, x, y);
    // the fingers over her eyes
    if (cover > .5) for (const a of [-.17, -.06, .05, .16]) line(g, '#2f6684', .035, x + a, y - .2, x + a * .8, y + .06);
    if (hunt) for (const a of [-.1, 0, .1]) poly(g, '#d8323f', x + a - .035, y - .14, x + a + .035, y - .14, x + a + .02, y - .3);
  }
  if (cover > .5) for (const d of [-1, 1]) poly(g, '#ff9db0', d * .42 - .07, 0, d * .42, -.05, d * .42 + .07, 0, d * .42, .05);
}

/** The two in each other's arms, eyes shut. 0,0 is between them. */
export function embrace(g, t) {
  const shut = (y) => { for (const d of [-1, 1]) line(g, '#27314d', .045, d * .19 - .11, y + .03, d * .19, y - .05, d * .19 + .11, y + .03); };
  const cheeks = (y) => { for (const d of [-1, 1]) poly(g, '#ff9db0', d * .4 - .08, y, d * .4, y - .05, d * .4 + .08, y, d * .4, y + .05); };
  const sway = Math.sin(t * 1.3) * .03;
  place(g, .4, -.08, 1, () => { mist(g, t * .3, [0, 0]); poly(g, '#33415f', -.16, .2, 0, .34, -.18, .48); poly(g, '#4b5d84', .16, .2, 0, .34, .18, .48); rect(g, '#d8323f', -.05, .28, .1, .12); cheeks(-.12); moustache(g); shut(-.28); place(g, .06, -.72, 1, () => topHat(g), .08); }, -.13 + sway);
  place(g, -.42, .16, .92, () => { mist(g, t * .3, [0, 0], 4); bun(g); cheeks(-.04); shut(-.2); line(g, '#c0506a', .045, -.09, .03, 0, .08, .09, .03); }, .17 + sway);
  // his arm round her, hers round him
  line(g, DIM, .2, .72, .3, .3, .56, -.42, .5); hand(g, -.5, .48);
  line(g, SHEET, .17, -.72, .5, -.2, .74, .42, .66); hand(g, .5, .64);
}

/** Light on what is near the fire, and embers that rise from it. */
export function fire(g, s, t) {
  if (!s.lit) return;
  g.globalCompositeOperation = 'lighter';
  const flick = 1 + Math.sin(t * 9) * .05 + Math.sin(t * 23) * .04, r = 3 * flick, glow = g.createRadialGradient(0, 0, .2, 0, 0, r);
  glow.addColorStop(0, '#ff8a2e66'); glow.addColorStop(.4, '#ff6a1e2a'); glow.addColorStop(1, '#ff5a1000');
  g.globalAlpha *= s.lit; g.fillStyle = glow; g.fillRect(-r, -r, r * 2, r + .9);
  for (let i = 0; i < 7; i++) { const a = (t * (.45 + i * .05) + i * .37) % 1, x = Math.sin(i * 5.1 + a * 5) * (.3 + a * .35), z = .045 * (1 - a * .6); g.save(); g.globalAlpha *= 1 - a; rect(g, '#ffb347', x - z, .3 - a * 1.5 - z, z * 2, z * 2); g.restore(); }
}

export function cat(g, s, t) {
  g.scale(s.dir, 1); g.globalAlpha *= .95;
  if (s.leap) g.rotate(tiltOf(s)); else if (s.coil) { g.translate(Math.sin(t * 48) * .035 * s.coil, .13 * s.coil); g.scale(1 + .06 * s.coil, 1 - .28 * s.coil); }
  if (s.leap) for (const i of [3, 2, 1]) { g.save(); g.globalAlpha *= .12 * (4 - i); poly(g, SHEET, -.4 - i * .28, -.2, .2 - i * .28, -.28, .2 - i * .28, .2, -.4 - i * .28, .25); g.restore(); }
  greyed(.5 * (1 - s.wake), () => {
    const k = s.wake, w = (n) => Math.sin(t * 24 + n) * .13 * s.run + (s.leap ? (n % 2 ? .2 : -.2) : 0);
    line(g, DIM, .13, -.42, .1, -.66, -.02 - .2 * k, -.62, -.18 - .4 * k + w(1), -.78, -.24 - .5 * k);
    if (k) for (const [x, n] of [[-.36, 0], [-.2, 2], [.18, 1], [.34, 3]]) poly(g, n % 2 ? SHEET : DIM, x - .07, .1, x + .07, .1, x + .06 + w(n), .4, x - .06 + w(n), .4);
    const y = .16 * (1 - k); g.translate(0, y);
    poly(g, DIM, -.5, .22, -.52, -.06, -.3, -.24 - .16 * k * (1 - Math.max(s.run, s.leap)), .1, -.22, .36, -.05, .34, .24); poly(g, SHEET, -.5, .22, -.52, -.06, -.3, -.24 - .16 * k * (1 - Math.max(s.run, s.leap)), .1, -.22, .06, .05, -.2, .24); poly(g, GLOW, -.52, -.06, -.3, -.24 - .16 * k * (1 - Math.max(s.run, s.leap)), .1, -.22, -.16, -.08);
    const hy = -.2 * k; g.translate(.36, hy);
    poly(g, DIM, -.28, -.1, -.24, -.46, -.06, -.28); poly(g, DIM, .28, -.1, .26, -.46, .06, -.28); poly(g, '#ff9db0', -.21, -.2, -.2, -.38, -.1, -.26); poly(g, '#ff9db0', .22, -.2, .21, -.38, .11, -.26);
    poly(g, SHEET, -.3, -.04, -.22, -.26, .22, -.26, .3, -.04, .16, .18, -.16, .18); poly(g, GLOW, -.3, -.04, -.22, -.26, .04, -.26, -.1, -.02);
    if (k > .1) place(g, 0, -.05, 1.15, () => eyes(g, [0, 0], k)); else for (const d of [-1, 1]) line(g, '#27314d', .03, d * .12 - .07, -.05, d * .12, -.01, d * .12 + .07, -.05);
    poly(g, '#ff7f9b', -.035, .06, .035, .06, 0, .1); for (const d of [-1, 1]) line(g, '#ffffff', .02, d * .1, .08, d * .4, .04);
  });
}
