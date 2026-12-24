// games-room: what moves there, when and where, and how it looks
import { along } from '../motion.js';
import { eyes, line, place, poly, rect, ring, shade } from '../props.js';
import { BACK, BOARD, FLIGHT, FLIPPERS, HEARTH, HOPS, LANE, PATH, PULL, R, START, TABLE, TAU, disc, roundOf } from '../rooms/games-room-plan.js';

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
const LOW = TABLE.x + TABLE.cushion + R, SPAN = TABLE.w - 2 * TABLE.cushion - 4 * R;
export const rollAt = (which, speed) => (t) => {
  const spot = (at) => { const k = at * speed / SPAN % 2; return { k: k < 1 ? k : 2 - k, way: k < 1 ? 1 : -1 }; };
  const a = spot(t), b = spot(t + .62 * SPAN / speed), left = a.k < b.k ? a : b, right = left === a ? b : a, own = which ? right : left;
  return { x: LOW + own.k * SPAN + which * 2 * R, up: TABLE.up + R, r: R, vx: own.way * speed, way: own.way, clash: Math.max(0, 1 - (right.k - left.k) * SPAN / .3) };
};
export const roller = (color, stripe) => (g, h) => {
  for (const y of [-.12, .08]) line(g, '#ffffff70', .04, -h.way * (R + .06), y, -h.way * (R + .34), y);
  billiard(g, color, h.x / R, stripe);
  if (h.clash > .1) for (const a of [-.8, 0, .8]) line(g, '#ffe37a', .045, h.way * -.1 + Math.cos(a - 1.57) * .36, Math.sin(a - 1.57) * .36, h.way * -.1 + Math.cos(a - 1.57) * (.4 + h.clash * .16), Math.sin(a - 1.57) * (.4 + h.clash * .16));
  place(g, h.way * .05, 0, 1.25, () => eyes(g, [0, 0], 1), 0, h.way);
};

// ---- the eight wants out: it looks over the edge of its pocket, hops to the pinball
// machine, bangs into its leg and hops home
const HOP = .56, LOOK = .9;
export const eightAt = (rest, high) => (t) => {
  const s = t % (rest + LOOK + HOP * (HOPS.length - 1)) - rest - LOOK;
  if (s < 0) { const peek = Math.max(0, Math.min(1, (s + LOOK) / .3)); return { x: HOPS[0][0], up: HOPS[0][1] - .2 + peek * .2, r: R, safe: true, peek, tense: peek, flat: 0, way: 1 }; }
  const i = Math.min(HOPS.length - 2, Math.floor(s / HOP)), f = s / HOP - i, [ax, ah] = HOPS[i], [bx, bh] = HOPS[i + 1];
  const arc = i === 3 || i === 4 ? high * .45 : high, near = Math.min(f, 1 - f);
  return { x: ax + (bx - ax) * f, up: ah + (bh - ah) * f + 4 * arc * f * (1 - f), r: R, vx: (bx - ax) / HOP, vy: -(bh - ah + 4 * arc * (1 - 2 * f)) / HOP, peek: 1, tense: 0, flat: Math.max(0, 1 - near / .1), way: Math.sign(bx - ax), banged: i === 4 ? Math.max(0, 1 - f * 3) : 0 };
};
export function eight(g, h, t) {
  g.translate(Math.sin(t * 61) * .035 * h.tense, 0);
  if (h.banged) for (const a of [-.9, 0, .9]) line(g, '#ffe37a', .06, .3 + Math.cos(a) * .15, Math.sin(a) * .3, .34 + Math.cos(a) * .45, Math.sin(a) * .6);
  g.translate(0, R); g.scale(1 + h.flat * .16, 1 - h.flat * .2); g.translate(0, -R);
  disc(g, '#07060c', 0, 0, R, 12); disc(g, '#34304a', -.02, -.02, R * .88, 12); disc(g, '#1b1828', .03, .04, R * .78, 12);
  poly(g, '#ffffffc0', -R * .6, -R * .42, -R * .3, -R * .74, -R * .12, -R * .66, -R * .42, -R * .34);
  disc(g, '#fff6e0', 0, .13, .1, 8); for (const y of [.09, .16]) disc(g, '#07060c', 0, y, .036, 6);
  place(g, h.way * .04, -.05, 1.3, () => eyes(g, [0, 0], h.peek), 0, h.way);
}

// ---- the darts. One wriggles loose, takes the height he is at, points to his side and
// flies level. It comes at the head of whoever stands: a crouch lets it over. The mind:
// `from` is when it began to wriggle, `n` which dart; `up` and `side` are fixed at LOCK.
const LOCK = .6, SET = .85, FALL = .55, HEAD = 1;
const armed = (hold) => SET + hold, DOORS = 3.3, reach = (up) => (up > DOORS ? 9.2 : 7.7); // over the doors it reaches the wall, below it falls short of them
export const thrower = ({ speed, hold, rest }) => (mind, him, t) => {
  const here = him.up > -.5 && Math.abs(him.x - HEARTH) < (him.up > DOORS ? 9.5 : 8);
  if (!mind) return here ? { from: t, n: 0 } : undefined;
  const s = t - mind.from;
  if (!mind.side) return s < LOCK ? mind : here ? { ...mind, up: Math.max(0, him.up), side: him.x < HEARTH ? -1 : 1 } : undefined;
  if (s < armed(hold) + reach(mind.up) / speed + FALL + rest) return mind;
  return here ? { from: t, n: (mind.n + 1) % 3 } : undefined;
};
export const dartAt = ({ speed, hold }) => (t, mind) => {
  const n = mind?.n ?? 0, [dx, dy] = BOARD.darts[n], home = { x: HEARTH + dx, up: BOARD.up + dy }, s = mind ? t - mind.from : -1, side = mind?.side ?? 1;
  const put = (x, up, more) => ({ x, up, w: .95, h: .24, n, side, safe: true, wake: 1, shake: 0, stuck: 0, turn: 0, size: 1, ...more });
  if (s < 0) return put(home.x, home.up, { wake: 0, stuck: 1 });
  if (s < LOCK || !mind.side) return put(home.x, home.up, { wake: Math.min(1, s / .25), stuck: 1, shake: s / LOCK });
  const aim = mind.up + HEAD, fire = armed(hold), u = s - fire, far = reach(mind.up), fly = far / speed;
  if (u < 0) { const f = Math.min(1, (s - LOCK) / (SET - LOCK)); return put(home.x + (HEARTH - home.x) * f - (s > SET ? side * .3 * Math.min(1, (s - SET) / hold) : 0), home.up + (aim - home.up) * f, { stuck: 1 - f, shake: f }); }
  if (u < fly) return put(HEARTH + side * speed * u, aim, { safe: false, vx: side * speed, blow: true });
  const f = (u - fly) / FALL;
  if (f < 1) return put(HEARTH + side * (far + f * .4), Math.max(0, aim - f * f * 3), { turn: side * f * 5, size: 1 - f * .8 });
  // a new one grows in the same hole
  return put(home.x, home.up, { stuck: 1, wake: 0, size: Math.min(1, (f - 1) * 3) });
};
const DARTS = ['#e8263c', '#ffb21e', '#19a9e0'];
/** A dart about its middle, its point to the right; from the front only its flight shows. */
export function dartShape(g, n, stuck) {
  const c = DARTS[n], k = 1 - stuck * .72; // shortened by looking at it from behind
  g.scale(k, 1);
  poly(g, '#eef5fa', .3, -.03, .58, 0, .3, .03); poly(g, '#8f6a26', -.08, -.07, .3, -.05, .3, .05, -.08, .07); poly(g, '#ffd24a', -.08, -.07, .3, -.05, .3, -.01, -.08, -.01);
  for (const x of [0, .09, .18]) rect(g, '#7a5a1e', x, -.07, .03, .13);
  rect(g, '#2a2230', -.3, -.03, .24, .06);
  poly(g, shade(c, -.3), -.2, 0, -.34, .2, -.62, .24, -.52, 0); poly(g, c, -.2, 0, -.34, -.2, -.62, -.24, -.52, 0); poly(g, shade(c, .4), -.3, -.12, -.34, -.2, -.62, -.24, -.58, -.12);
}
export function dart(g, h, t) {
  g.translate(Math.sin(t * 67) * .05 * h.shake, -.12 + Math.sin(t * 53) * .03 * h.shake);
  if (h.blow) for (const [y, l] of [[-.12, 1], [0, 1.7], [.12, 1.2]]) line(g, '#ffffff80', .045, -h.side * .7, y, -h.side * (.7 + l), y);
  g.scale(h.size, h.size); g.rotate(h.turn);
  place(g, 0, 0, 1, () => dartShape(g, h.n, h.stuck), 0, h.side);
  if (h.wake) place(g, h.side * .04, -.1, 1.25, () => eyes(g, [0, 0], h.wake), 0, h.side);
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
