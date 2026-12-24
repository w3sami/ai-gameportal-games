// balcony-room: what moves there, when and where, and how it looks
import { along, pendulum } from '../motion.js';
import { eyes, gaze, line, place, poly, rect, ring, shade } from '../props.js';
import { CACTUS, LEAF, POT, moving, smooth } from '../rooms/balcony-room-plan.js';

// ---- the flytrap. It wakes when he comes within REACH of its root and opens its
// mouth. After `wait` seconds it picks the spot where he is, draws back, and snaps
// there; it does so `bites` times and then chews for `rest` seconds, which is the
// time to take what lies on its pot. The mind: `seen` is when it woke, `hit` when
// the present bite began, `to` where it goes, `n` how many bites there have been.
const REACH = 2.7, LOW = 3.6, HOME = [POT.x, 4.4];
const BACK = .24, SNAP = .38, HOLD = .6, BITE = 1; // seconds into a bite
export const hungry = ({ wait, bites, rest }) => (mind, him, t) => {
  const near = Math.abs(him.x - POT.x) < REACH && him.up > -.5 && him.up < LOW;
  const bite = (n) => {
    const dx = him.x - POT.x, dup = him.up + .65 - POT.h, k = Math.min(1, 3 / Math.hypot(dx, dup));
    return { hit: t, n, rest, to: [POT.x + dx * k, Math.max(.62, POT.h + dup * k)] };
  };
  if (mind?.hit === undefined) {
    if (!near) return undefined;
    return !mind ? { seen: t } : t < mind.seen + wait ? mind : bite(1);
  }
  if (t < mind.hit + BITE) return mind;
  if (mind.n < bites) return near ? bite(mind.n + 1) : { ...mind, n: 99 };
  return t < mind.hit + BITE + rest ? mind : undefined;
};
export function flytrapAt(t, mind) {
  const sway = [HOME[0] + Math.sin(t * 1.1) * .25, HOME[1] + Math.sin(t * 1.7) * .1];
  const put = ([x, up], more) => ({ x, up, r: .66, x0: x, up0: up, safe: true, open: .12, awake: 1, ...more });
  if (!mind) return put(sway, { phase: 'asleep', awake: 0 });
  if (mind.hit === undefined) { const k = smooth((t - mind.seen) / .2); return put(sway, { phase: 'gape', open: .12 + .5 * k, awake: k }); }
  const s = t - mind.hit, [tx, tup] = mind.to, dx = tx - sway[0], dup = tup - sway[1], far = Math.hypot(dx, dup) || 1, aim = [dx / far, -dup / far];
  const go = along(s, [[0, 0], [BACK, -.55 / far], [SNAP, 1], [HOLD, 1], [BITE, 0], [99, 0]]);
  const phase = s < BACK ? 'rear' : s < SNAP + .05 ? 'snap' : s < HOLD ? 'shut' : 'chew', speed = phase === 'snap' && s < SNAP ? (1 + .55 / far) / (SNAP - BACK) : 0;
  return put([sway[0] + dx * go, sway[1] + dup * go], {
    phase, safe: phase !== 'snap', aim: s < BITE - .1 ? aim : null, since: s,
    open: phase === 'chew' ? .06 + .1 * Math.abs(Math.sin(s * 9)) : along(s, [[0, .5], [BACK, .85], [SNAP - .03, .85], [SNAP + .02, 0], [99, 0]]),
    vx: dx * speed, vy: -dup * speed,
  });
}
// faces right, 0,0 its middle; open: how far each jaw is turned from the middle
function jaws(g, open, awake) {
  const teeth = (d) => { for (let i = 0; i < 6; i++) { const x = .28 + i * .2; poly(g, '#fff6d8', x - .075, 0, x + .075, 0, x + .05, d * (.27 - Math.abs(i - 3) * .02)); } };
  const spots = (list, c) => { for (const [x, y, r] of list) place(g, x, y, 1, () => poly(g, c, ...ring(6, r))); };
  // the far side of the mouth shows between the jaws
  poly(g, '#7d1038', -.62, -.12, -.62 + Math.cos(open) * .9, -Math.sin(open) * .9, -.62 + Math.cos(open) * .9, Math.sin(open) * .9, -.62, .12);
  place(g, -.62, 0, 1, () => {
    teeth(-1);
    poly(g, '#1f7a3c', -.08, 0, 1.38, 0, 1.3, .22, .98, .44, .42, .47, .02, .26); poly(g, LEAF, -.08, 0, 1.38, 0, 1.33, .13, .9, .27, .3, .28, 0, .16);
    poly(g, '#ff5d8f', .06, 0, 1.36, 0, 1.28, .09, .2, .1);
    spots([[.35, .34, .05], [.72, .36, .06]], '#155c2c');
  }, open * .8);
  if (open > .3) poly(g, '#ff8fb0', -.4, .02, .1, -.02, .52, .1 + open * .2, .42, .24 + open * .2, -.05, .14);
  place(g, -.62, 0, 1, () => {
    teeth(1);
    poly(g, '#2b8f45', -.1, 0, -.02, -.34, .3, -.62, .8, -.66, 1.22, -.38, 1.4, 0); poly(g, '#56c763', -.1, 0, -.02, -.34, .3, -.62, .8, -.66, .74, -.34, .3, -.2); poly(g, '#8fe38a', -.02, -.34, .3, -.62, .8, -.66, .5, -.52, .16, -.36);
    poly(g, '#ff5d8f', .06, 0, 1.38, 0, 1.3, -.1, .2, -.1);
    spots([[.14, -.24, .06], [1.06, -.3, .06]], '#1f7a3c');
    if (awake) place(g, .62, -.36, 2, () => eyes(g, [0, 0], awake));
    if (awake < .5) for (const d of [-.2, .2]) line(g, '#154a26', .05, .62 + d - .14, -.36, .62 + d, -.31, .62 + d + .14, -.36);
  }, -open);
}
export function flytrap(g, s, t) {
  g.translate(-s.x0, s.up0); // from here on in the room's tiles
  const [hx, hy] = [s.x0, -s.up0], [rx, ry] = [POT.x, -POT.h];
  const [ax, ay] = s.phase === 'asleep' ? [Math.sin(t * .35) < 0 ? -1 : 1, .22] : s.aim ?? gaze(g, hx, hy), flip = ax < 0 ? -1 : 1, turn = flip * Math.asin(Math.max(-1, Math.min(1, ay / Math.hypot(ax, ay))));
  const nx = hx - ax * .6, ny = hy - ay * .6;
  // the stem bows away from where the head goes
  const c1 = [rx - flip * 1.1, ry - 1.2], c2 = [nx - ax * 1 - flip * .2, ny - Math.max(0, ay) * .9 + .3], stem = [];
  for (let i = 0; i <= 10; i++) { const k = i / 10, m = 1 - k; for (const j of [0, 1]) stem.push(m ** 3 * [rx, ry][j] + 3 * m * m * k * c1[j] + 3 * m * k * k * c2[j] + k ** 3 * [nx, ny][j]); }
  g.lineJoin = 'round';
  line(g, '#17602e', .34, ...stem); g.save(); g.translate(-.05, -.03); line(g, '#46b355', .15, ...stem); g.restore();
  for (const [i, d] of [[3, -1], [5, 1], [7, -1]]) place(g, stem[i * 2], stem[i * 2 + 1], 1, () => { poly(g, '#1f7a3c', 0, 0, .3, -.3, .75, -.2, .5, .06); poly(g, '#56c763', 0, 0, .3, -.3, .75, -.2); }, Math.sin(t * 2 + i) * .1, d);
  // leaves round its foot, over the edge of the pot
  for (const a of [-1.25, 1.25, -.75, .75, -.25, .3]) place(g, rx, ry + .06, 1, () => { poly(g, '#1f7a3c', 0, 0, .16, -.3, 0, -.75); poly(g, '#56c763', 0, 0, -.16, -.3, 0, -.75); }, a);
  if (s.phase === 'snap') for (const d of [-.45, 0, .45]) line(g, '#ffffff80', .07, nx - ax * .3 - ay * d, ny - ay * .3 + ax * d, nx - ax * 1.2 - ay * d, ny - ay * 1.2 + ax * d);
  if (s.phase === 'shut') for (let i = 0; i < 6; i++) { const a = (i - 2.5) * .5 + Math.atan2(ay, ax), k = 1 + (s.since - SNAP) * 1.6; line(g, '#ffe37a', .07, hx + Math.cos(a) * k, hy + Math.sin(a) * k, hx + Math.cos(a) * (k + .22), hy + Math.sin(a) * (k + .22)); }
  const shake = s.phase === 'gape' || s.phase === 'rear' ? Math.sin(t * 55) * .035 : 0;
  place(g, hx + shake, hy, 1.08, () => jaws(g, s.open, s.awake), turn, flip);
  // it drools with its mouth open
  if (s.phase === 'gape') for (const d of [.15, .5]) { const k = (t * 1.6 + d) % 1; poly(g, '#a8f0ff', hx + flip * d - .05, hy + .5 + k * .7, hx + flip * d, hy + .36 + k * .7, hx + flip * d + .05, hy + .5 + k * .7, hx + flip * d, hy + .58 + k * .7); }
}

// ---- the thorny vine swings from the ceiling between the hanging baskets
const VINE = { x: 10.45, up: 11.2, long: 4, reach: .62, period: 3.4 };
export const vineAt = moving((t) => {
  const end = pendulum(t, VINE), bit = (f, r) => ({ x: VINE.x + (end.x - VINE.x) * f, up: VINE.up + (end.up - VINE.up) * f, r });
  return { ...end, parts: [bit(1, .45), bit(.84, .26), bit(.7, .24), bit(.56, .24), bit(.42, .24)] };
});
export function vine(g, h, t) {
  const { long } = VINE, bend = -Math.cos(t / VINE.period * Math.PI * 2) * .22, at = (y) => Math.sin(-y / long * Math.PI) * bend;
  g.rotate(-h.a);
  const pts = []; for (let i = 0; i <= 10; i++) { const y = -long * (1 - i / 10); pts.push(at(y), y); }
  g.lineJoin = 'round'; line(g, '#17602e', .22, ...pts); g.save(); g.translate(-.03, 0); line(g, '#46b355', .1, ...pts); g.restore();
  for (let i = 1; i < 9; i++) {
    const y = -long + i * .42, d = i % 2 ? 1 : -1, x = at(y);
    poly(g, '#ffe9b8', x + d * .06, y - .09, x + d * .27, y + .03, x + d * .06, y + .08);
    if (i % 3) place(g, x, y, 1, () => { poly(g, '#1f7a3c', 0, 0, .16, -.2, .5, -.12, .44, .1, .16, .12); poly(g, '#56c763', 0, 0, .16, -.2, .5, -.12); }, .25 + Math.sin(t * 3 + i) * .15, -d);
  }
  // the bud at its end
  for (let i = 0; i < 7; i++) { const a = .1 + i * .49; place(g, Math.cos(a) * .36, .02 + Math.sin(a) * .36, 1, () => poly(g, '#ffe9b8', -.08, 0, .08, 0, 0, .2), a - Math.PI / 2); }
  poly(g, '#7a1fa0', -.4, -.1, -.24, -.42, .24, -.42, .4, -.1, .34, .24, 0, .46, -.34, .24); poly(g, '#b043d8', -.4, -.1, -.24, -.42, .08, -.42, .04, .12, -.34, .24); poly(g, '#dd86f5', -.4, -.1, -.24, -.42, -.06, -.42, -.2, -.06);
  poly(g, '#2b8f45', -.3, -.34, 0, -.56, .3, -.34, .14, -.24, 0, -.34, -.14, -.24);
  place(g, 0, 0, 1.7, () => eyes(g, [0, 0], 1), h.a);
  line(g, '#3a0c50', .05, -.13, .26, 0, .2, .13, .26);
}

// ---- the cactus holds its breath, swells, and shoots needles to both sides at the
// height of his head: he ducks under them, or jumps
const VOLLEY = { period: 3.4, swell: 1, fly: .42, stay: .5, far: 2.95, start: .5 };
const HEIGHTS = [1.12, 1.34, 1.56];
const shotAt = (t) => { const s = t % VOLLEY.period - (VOLLEY.period - VOLLEY.swell - VOLLEY.fly - VOLLEY.stay); return { warn: s > 0 && s < VOLLEY.swell ? s / VOLLEY.swell : 0, gone: s - VOLLEY.swell }; };
export const cactusAt = (t) => ({ x: CACTUS, up: .75, w: 1, h: 1.6, safe: true, ...shotAt(t) });
export function cactus(g, { warn, gone }, t) {
  const puff = 1 + .22 * smooth(warn) - (gone > 0 && gone < .3 ? .16 * (1 - gone / .3) : 0);
  g.translate(warn ? Math.sin(t * 60) * .04 * warn : Math.sin(t * 2) * .02, 0); g.scale(puff, 1 + (puff - 1) * .4);
  const c = '#2fae7a', dark = shade(c, -.32), light = shade(c, .35);
  // an arm on each side
  for (const d of [-1, 1]) { const y = d < 0 ? -.62 : -.85; line(g, dark, .27, d * .3, y, d * .72, y, d * .72, y - .5); line(g, d < 0 ? light : c, .13, d * .3, y - .04, d * .7, y - .04, d * .7, y - .48); }
  poly(g, dark, -.36, 0, -.5, -.5, -.48, -1.2, -.28, -1.62, .28, -1.62, .48, -1.2, .5, -.5, .36, 0);
  poly(g, c, -.36, 0, -.5, -.5, -.48, -1.2, -.28, -1.62, .1, -1.62, .22, -1.2, .22, -.5, .14, 0); poly(g, light, -.36, 0, -.5, -.5, -.48, -1.2, -.28, -1.62, -.16, -1.62, -.28, -1.2, -.3, -.5, -.2, 0);
  for (const x of [-.12, .12]) line(g, dark, .025, x * .7, 0, x, -.5, x, -1.2, x * .6, -1.6);
  // its needles are out until it shoots, and grow back
  const grown = gone > 0 && gone < .9 ? 0 : 1;
  if (grown) for (const d of [-1, 1]) for (const y of [-.25, -.5, -.75, -1, -1.25]) line(g, '#fff6d8', .035, d * .46, y, d * (.62 + warn * .14), y - .05);
  poly(g, '#ff5a8c', -.24, -1.58, -.32, -1.86, -.1, -1.74, 0, -1.96, .1, -1.74, .32, -1.86, .24, -1.58); poly(g, '#ffc62e', -.1, -1.58, 0, -1.74, .1, -1.58);
  place(g, 0, -1.08, 2, () => eyes(g, [0, 0], 1));
  // cheeks full, then an O
  if (gone > 0 && gone < .5) place(g, 0, -.62, 1, () => poly(g, '#0f4a35', ...ring(8, .13)));
  else line(g, '#0f4a35', .06, -.16, -.6, 0, -.66 - warn * .03, .16, -.6);
}
/** side: -1 to the left, 1 to the right. */
export const needlesAt = (side) => (t) => {
  const { gone } = shotAt(t), { fly, far, start, stay } = VOLLEY, f = gone / fly, on = f > 0 && f < 1;
  const x = CACTUS + side * (start + far * Math.max(0, Math.min(1, f)));
  return { x, up: HEIGHTS[0] - .1, w: .7, h: HEIGHTS[2] - HEIGHTS[0] + .2, side, safe: !on, vx: on ? side * far / fly : 0, seen: f > 0 && gone < fly + stay ? Math.min(1, (fly + stay - gone) / .2) : 0, stuck: on ? 0 : gone - fly };
};
export function needles(g, { side, seen, stuck }, t) {
  if (!seen) return;
  HEIGHTS.forEach((up, i) => {
    const y = -(up - HEIGHTS[0] + .1), q = stuck ? Math.sin(stuck * 60 + i) * .15 * Math.max(0, 1 - stuck / .3) : 0;
    place(g, side * .35, y, 1, () => {
      if (!stuck) line(g, '#ffffff70', .05, -.8, 0, -1.6 + (i % 2) * .3, 0);
      poly(g, '#d99a2b', -.7, -.055, -.1, -.045, 0, 0, -.1, .045, -.7, .055); poly(g, '#fff6d8', -.7, -.055, -.1, -.045, 0, 0, -.7, .005);
    }, q, side * seen);
  });
}

// ---- snapdragons shoot up out of the flower box one after another. The bud
// trembles over the edge first. offset: seconds into the round.
const DRAGON = { period: 3.3, high: 1.05 };
export const dragonAt = (x, up, offset, high) => moving((t) => {
  const s = (t + offset) % DRAGON.period, k = along(s, [[0, 0], [1.5, 0], [1.6, .16], [2.1, .16], [2.22, 1], [2.75, 1], [3, 0], [9, 0]]);
  return { x, up: up - .3 + k * high + .1, r: .42, k, long: k * high, high, warn: s > 1.5 && s < 2.1, bite: s > 2.2 && s < 2.8 ? Math.abs(Math.sin((s - 2.2) * 11)) : .1, safe: k < .4 };
});
export const dragon = (color) => (g, h, t) => {
  if (h.k <= 0) return;
  // nothing below the edge of the box is seen
  g.beginPath(); g.rect(-1.2, -1.6, 2.4, 1.6 + h.long - .2); g.clip();
  if (h.warn) g.translate(Math.sin(t * 60) * .05, 0);
  const foot = h.long + .4; line(g, '#17602e', .17, 0, foot, Math.sin(t * 9) * .08, foot / 2, 0, .2); line(g, '#46b355', .07, -.03, foot, Math.sin(t * 9) * .08 - .03, foot / 2, -.03, .2);
  const dark = shade(color, -.35), light = shade(color, .4), b = h.bite * .32;
  for (const d of [-1, 1]) poly(g, '#2b8f45', 0, .42, d * .3, .3, d * .42, .1, d * .1, .24);
  poly(g, '#6b0f2c', -.3, -.05 - b, .3, -.05 - b, .28, .14, -.28, .14);
  poly(g, dark, -.34, .06, .34, .06, .24, .34, 0, .42, -.24, .34); poly(g, color, -.34, .06, .1, .06, 0, .42, -.24, .34);
  for (const x of [-.22, 0, .22]) poly(g, '#fff6d8', x - .07, .08, x + .07, .08, x, -.06);
  g.translate(0, -b);
  for (const x of [-.24, -.08, .08, .24]) poly(g, '#fff6d8', x - .07, -.04, x + .07, -.04, x, .1);
  poly(g, dark, -.4, -.02, -.46, -.3, -.22, -.52, 0, -.4, .22, -.52, .46, -.3, .4, -.02); poly(g, color, -.4, -.02, -.46, -.3, -.22, -.52, 0, -.4, .12, -.02); poly(g, light, -.46, -.3, -.22, -.52, 0, -.4, -.2, -.3);
  place(g, 0, -.17, 1.5, () => eyes(g, [0, 0], 1));
};
