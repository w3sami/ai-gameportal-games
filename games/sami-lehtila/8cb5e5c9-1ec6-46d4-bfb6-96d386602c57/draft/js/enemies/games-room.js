// games-room: what moves there, when and where, and how it looks
import { eyes, line, place, poly, rect, shade } from '../props.js';
import { FLIGHT, FLIPPERS, HOPS, LANE, LEAPS, PATH, POCKET, PULL, R, START, TABLE, disc, roundOf } from '../rooms/games-room-plan.js';

/** A billiard ball about 0,0. roll: how far it has turned; stripe: a white one with a band. */
function billiard(g, c, roll, stripe) {
  disc(g, shade(stripe ? '#f4ead2' : c, -.3), 0, 0, R, 12);
  disc(g, stripe ? '#fff6e0' : c, -.02, -.02, R * .9, 12);
  if (stripe) { g.save(); g.rotate(roll); poly(g, c, -R * .9, -R * .4, R * .9, -R * .4, R * .9, R * .4, -R * .9, R * .4); poly(g, shade(c, .3), -R * .9, -R * .4, R * .9, -R * .4, R * .9, -R * .2, -R * .9, -R * .2); g.restore(); }
  // the white spot goes round with the ball
  else disc(g, '#fff6e0', Math.cos(roll) * R * .5, Math.sin(roll) * R * .5, R * .3, 7);
  poly(g, '#ffffffc0', -R * .6, -R * .42, -R * .3, -R * .74, -R * .12, -R * .66, -R * .42, -R * .34);
}

// ---- two balls on the cloth. They bounce off the cushions and off each other, which is
// the same as passing through each other with a ball's width in between
const LAG = .62, LOW = TABLE.x + TABLE.cushion + R, SPAN = TABLE.w - 2 * TABLE.cushion - 4 * R;
export const rollAt = (which, speed) => (t) => {
  const spot = (at) => { const k = at * speed / SPAN % 2; return { k: k < 1 ? k : 2 - k, way: k < 1 ? 1 : -1 }; };
  const a = spot(t), b = spot(t + LAG * SPAN / speed), left = a.k < b.k ? a : b, right = left === a ? b : a, own = which ? right : left;
  return { x: LOW + own.k * SPAN + which * 2 * R, up: TABLE.up + R, r: R, vx: own.way * speed, way: own.way, clash: Math.max(0, 1 - (right.k - left.k) * SPAN / .3) };
};
export const roller = (color, stripe) => (g, h) => {
  for (const y of [-.12, .08]) line(g, '#ffffff70', .04, -h.way * (R + .06), y, -h.way * (R + .34), y);
  billiard(g, color, h.x / R, stripe);
  if (h.clash > .1) for (const a of [-.8, 0, .8]) line(g, '#ffe37a', .045, h.way * -.1 + Math.cos(a - 1.57) * .36, Math.sin(a - 1.57) * .36, h.way * -.1 + Math.cos(a - 1.57) * (.4 + h.clash * .16), Math.sin(a - 1.57) * (.4 + h.clash * .16));
  place(g, h.way * .05, 0, 1.25, () => eyes(g, [0, 0], 1), 0, h.way);
};

// ---- the eight lies deep in the corner pocket. When the red ball bangs into the cushion
// there and the eight is home, it is knocked out: it hops to the pinball machine and back
const SHORT = .42, WIDE = .62, TRIP = HOPS.map((_, i) => (i === 0 ? 0 : i === 1 || i === HOPS.length - 1 ? SHORT : WIDE)), AWAY = TRIP.reduce((a, b) => a + b), WARN = .45;
/** When the n:th knock on the right-hand cushion comes. */
const knock = (n, speed) => (Math.floor(n / 2) * 2 + (n % 2 ? 1 : 1 - LAG)) * SPAN / speed;
/** The knocks that find it at home, `rest` seconds after it came back at the earliest. They
 *  repeat from `again` on: gives the time since the last one and until the next. */
function knocks(speed, rest) {
  const out = [0]; // numbers of the knocks
  let again = -1;
  while (again < 0) { let n = out.at(-1) + 1; while (knock(n, speed) < knock(out.at(-1), speed) + AWAY + rest) n++; again = out.findIndex((m) => m % 2 === n % 2); out.push(n); }
  const times = out.map((n) => knock(n, speed)), loop = times.at(-1) - times[again];
  return (t) => {
    const s = t < times.at(-1) ? t : times[again] + (t - times[again]) % loop, i = times.findLastIndex((k) => k <= s);
    return { gone: i < 0 ? 99 : s - times[i], left: (times[i + 1] ?? times[again + 1] + loop) - s };
  };
}
export const eightAt = (speed, rest, high) => {
  const when = knocks(speed, rest);
  return (t) => {
    const { gone, left } = when(t);
    if (gone >= AWAY) { const peek = Math.max(0, Math.min(1, (WARN - left) / .25)); return { x: HOPS[0][0], at: HOPS[0][0], up: HOPS[0][1] + peek * .28, r: R, safe: true, home: true, peek, tense: peek, flat: 0, way: 1, banged: 0, out: 0 }; }
    let i = 1, s = gone; while (s >= TRIP[i] && i < HOPS.length - 1) s -= TRIP[i++];
    const f = Math.min(1, s / TRIP[i]), [ax, ah] = HOPS[i - 1], [bx, bh] = HOPS[i], wide = TRIP[i] === WIDE, near = Math.min(f, 1 - f);
    // the wide hops are flat on top: over a crouching head all the way, never over a standing one
    const lift = wide ? high * (1 - Math.abs(2 * f - 1) ** 4) : .55 * 4 * f * (1 - f);
    return { x: ax + (bx - ax) * f, at: ax + (bx - ax) * f, up: ah + (bh - ah) * f + lift, r: R, vx: (bx - ax) / TRIP[i], vy: (f - .5) * 12, home: i === HOPS.length - 1 && f > .75, peek: 1, tense: 0, flat: wide ? Math.max(0, 1 - near / .08) : 0, way: Math.sign(bx - ax), banged: i === 4 ? Math.max(0, 1 - f * 3) : 0, out: Math.max(0, 1 - gone / .2) };
  };
};
export function eight(g, h, t) {
  // sparks where the red one hit it
  if (h.out) for (const a of [-2.6, -2, -1.4]) line(g, '#ffe37a', .06, Math.cos(a) * .4, Math.sin(a) * .4, Math.cos(a) * .7, Math.sin(a) * .7);
  // in the pocket it is behind the leather
  if (h.home) { const { x, half, lip, foot } = POCKET, l = x - h.at, up = h.up; g.beginPath(); g.rect(-2, -2, 4, 4); g.moveTo(l - half, up - lip); g.lineTo(l + half, up - lip); g.lineTo(l + half * .7, up - foot); g.lineTo(l - half * .7, up - foot); g.closePath(); g.clip('evenodd'); }
  g.translate(Math.sin(t * 61) * .035 * h.tense, 0);
  if (h.banged) for (const a of [-.9, 0, .9]) line(g, '#ffe37a', .06, .3 + Math.cos(a) * .15, Math.sin(a) * .3, .34 + Math.cos(a) * .45, Math.sin(a) * .6);
  g.translate(0, R); g.scale(1 + h.flat * .16, 1 - h.flat * .2); g.translate(0, -R);
  disc(g, '#07060c', 0, 0, R, 12); disc(g, '#34304a', -.02, -.02, R * .88, 12); disc(g, '#1b1828', .03, .04, R * .78, 12);
  poly(g, '#ffffffc0', -R * .6, -R * .42, -R * .3, -R * .74, -R * .12, -R * .66, -R * .42, -R * .34);
  disc(g, '#fff6e0', 0, .13, .1, 8); for (const y of [.09, .16]) disc(g, '#07060c', 0, y, .036, 6);
  place(g, h.way * .04, -.05, 1.3, () => eyes(g, [0, 0], h.peek), 0, h.way);
}

// ---- the chess knight, as big as he is, leaps from level to level and never rests for long
const CROUCH = .3;
export const knightAt = ({ high, fly: least, rest }) => (t) => {
  // a leap takes `least` seconds, the long one back to the start as many more as it needs
  const legs = LEAPS.map(([ax, ah], i) => { const [bx, bh] = LEAPS[(i + 1) % LEAPS.length]; return { ax, ah, bx, bh, fly: least * Math.max(1, Math.hypot(bx - ax, bh - ah) / 4.8) }; });
  let i = 0, s = t % legs.reduce((sum, l) => sum + rest + l.fly, 0); while (i < legs.length - 1 && s >= rest + legs[i].fly) s -= rest + legs[i++].fly;
  const { ax, ah, bx, bh, fly } = legs[i];
  const f = Math.max(0, (s - rest) / fly), lift = f ? 4 * high * f * (1 - f) : 0, x = ax + (bx - ax) * f, up = ah + (bh - ah) * f + lift;
  const landed = Math.max(0, 1 - s / .22), ready = f ? 0 : Math.max(0, 1 - (rest - s) / CROUCH);
  const flat = Math.max(landed, ready * .8), a = f ? (f - .5) * .5 : 0, c = Math.cos(a), n = Math.sin(a);
  // a piece of him, dx from his middle, turned with him as he is drawn
  const piece = (dx, low, w, h) => { const u = (low + h / 2) * (1 - flat * .16) - .7, wide = 1 + flat * .1; return { x: x + dx * wide * c + u * n, up: up + .7 + u * c - dx * wide * n - h * (1 - flat * .16) / 2, w: w * wide, h: h * (1 - flat * .16) }; };
  return {
    x, up, way: 1, flat, ready, landed, f, vx: f ? (bx - ax) / fly : 0, vy: f ? -(bh - ah + 4 * high * (1 - 2 * f)) / fly : 0,
    parts: [piece(0, 0, 1, .45), piece(-.1, .4, .68, .55), piece(.1, .84, .96, .58), piece(0, 1.4, .34, .2)],
  };
};
/** Ivory on a turned foot with green baize under it; it never turns round, the leap home is a leap backwards. */
export function knight(g, h, t) {
  if (h.landed) for (const d of [-1, 1]) line(g, '#ffffff90', .05, d * .6, -.06, d * (.8 + .3 * (1 - h.landed)), -.16);
  if (h.f > .05) { const v = Math.hypot(h.vx, h.vy) || 1; for (const d of [-.3, 0, .3]) { const nx = -h.vx / v, ny = -h.vy / v; line(g, '#ffffff80', .05, nx * .75 - ny * d, -.7 + ny * .75 + nx * d, nx * 1.25 - ny * d, -.7 + ny * 1.25 + nx * d); } }
  g.translate(Math.sin(t * 63) * .03 * h.ready, 0);
  place(g, 0, 0, 1, () => {
    g.scale(1 + h.flat * .1, 1 - h.flat * .16);
    const lit = '#fff3d2', mid = '#ecd3a0', dark = '#b98f58', deep = '#6b4424', red = '#d8263c';
    poly(g, '#1f8a52', -.5, 0, .5, 0, .5, -.07, -.5, -.07);
    poly(g, dark, -.5, -.07, .5, -.07, .46, -.22, -.46, -.22); poly(g, lit, -.5, -.07, .1, -.07, .1, -.22, -.46, -.22);
    poly(g, dark, -.36, -.22, .36, -.22, .28, -.4, -.28, -.4); poly(g, mid, -.36, -.22, .08, -.22, .06, -.4, -.28, -.4); rect(g, red, -.33, -.46, .66, .08); rect(g, '#ff7480', -.33, -.46, .4, .03);
    // the neck, the mane down the back of it, the head with its open mouth
    poly(g, red, -.3, -.46, -.5, -.6, -.4, -.72, -.55, -.88, -.41, -.98, -.5, -1.17, -.31, -1.24, -.32, -1.44, -.1, -1.42, 0, -1.1, -.1, -.46); poly(g, '#8f1428', -.3, -.46, -.5, -.6, -.34, -.66, -.2, -.5);
    poly(g, dark, .3, -.46, .22, -.66, .34, -.9, .2, -1, -.05, -.7, -.1, -.46);
    poly(g, mid, -.3, -.46, -.33, -.8, -.25, -1.18, -.08, -1.42, .14, -1.42, .56, -1.08, .6, -.94, .5, -.84, .24, -.9, .12, -.78, .1, -.62, .22, -.46);
    poly(g, lit, -.3, -.46, -.33, -.8, -.25, -1.18, -.08, -1.42, .1, -1.42, .06, -1.1, -.1, -.84, -.12, -.46);
    poly(g, deep, .58, -.96, .22, -.98, .24, -.9, .5, -.84); for (const x of [.3, .39, .48]) rect(g, '#ffffff', x, -.965, .055, .06);
    poly(g, dark, .24, -.9, .5, -.84, .44, -.76, .2, -.78); rect(g, deep, .49, -1.07, .05, .05);
    for (const [x, c] of [[-.12, dark], [.02, lit]]) poly(g, c, x - .07, -1.38, x + .02, -1.64, x + .12, -1.38);
    place(g, .12, -1.2, 1.3, () => eyes(g, [0, 0], 1));
  }, h.f ? h.way * (h.f - .5) * .5 : 0, h.way, .7);
}

// ---- the steel ball of the pinball machine always takes the same way
const SR = .27;
/** When his feet last came down on each flipper: { f0: seconds, ... }. */
export function pressed(mind, him, t) {
  let now = mind;
  FLIPPERS.forEach(({ x, w, up }, i) => { const k = `f${i}`; if (him.x > x - .3 && him.x < x + w + .3 && him.up > up - .05 && him.up < up + .35 && !(t - now?.[k] < .3)) now = { ...now, [k]: t }; });
  return now && Object.values(now).every((at) => t - at > 1) ? undefined : now;
}
export const steelAt = (wait) => (t) => {
  const s = roundOf(t, wait);
  if (s < 0) { const pull = Math.max(0, Math.min(1, 1 + s / PULL)); return { x: LANE, up: START[1] - pull * .28, r: SR, safe: true, wake: pull, tense: pull, trail: 0 }; }
  if (s >= FLIGHT) return { x: PATH.at(-1).to[0], up: PATH.at(-1).to[1] - .3, r: SR, safe: true, wake: 0, tense: 0, trail: 0, gone: true };
  const { from: [ax, ah], to: [bx, bh], time, arc, start } = PATH.findLast((l) => l.start <= s), f = (s - start) / time;
  return { x: ax + (bx - ax) * f, up: ah + (bh - ah) * f + 4 * arc * f * (1 - f), r: SR, vx: (bx - ax) / time, vy: -(bh - ah + 4 * arc * (1 - 2 * f)) / time, wake: 1, tense: 0, trail: 1 };
};
export function steel(g, h, t) {
  if (h.gone) return; // rolls back to its lane inside the machine
  g.translate(Math.sin(t * 71) * .03 * h.tense, 0);
  if (h.trail) { const v = Math.hypot(h.vx, h.vy) || 1; for (const [d, l] of [[-.14, .5], [0, .8], [.14, .5]]) { const nx = -h.vx / v, ny = -h.vy / v; line(g, '#ffffff80', .045, nx * .32 - ny * d, ny * .32 + nx * d, nx * (.32 + l) - ny * d, ny * (.32 + l) + nx * d); } }
  disc(g, '#4d6076', 0, 0, SR, 12); disc(g, '#a9c4dc', -.03, -.03, SR * .84, 12); disc(g, '#d8ecfa', -.06, -.07, SR * .55, 9);
  poly(g, '#ffffff', -.17, -.1, -.08, -.2, -.02, -.17, -.12, -.06);
  place(g, 0, .01, 1.2, () => eyes(g, [0, 0], h.wake));
}
