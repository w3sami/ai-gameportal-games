// lobby: what moves there, when and where, and how it looks
import { along } from '../motion.js';
import { eyes, line, place, poly, rect, ballRow, shade } from '../props.js';
import { ARM, ARMOUR, DOOR, DOWN, GRIP, HOME, IVORY, MOOSE, RIM, SPREAD, TAU, UP } from '../rooms/lobby-plan.js';

// Hazards that hang on to a piece of furniture draw in the room's own tiles: 0,0 is
// the room's left end on the floor, wherever the part that hurts is.
export const fromRoom = (draw) => (g, s, t) => { g.translate(-s.x0, s.up0); draw(g, s, t); };
// The knight sleeps until he comes near: at NOTICE it opens its eyes, at STRIKE it
// brings the halberd down on the side he is on. The blade bites into the floor and
// has to be pulled loose, and that is the time to get by. Between the raise and the
// blow it holds the halberd up for `wait` seconds, its side already chosen. The mind:
// `hit` is when the raise began, `side` where the blow falls, `wait` the hold.
const NOTICE = 4.6, STRIKE = 2.2, LOW = 2.4; // LOW: whoever is higher goes unnoticed
const RAISED = .34, LANDED = .47, FREE = 2.5, DONE = 3.1, TUGS = [.95, 1.45, 1.95], TUG = .3; // seconds into the blow, the hold left out
export const watchful = (wait) => (mind, him, t) => {
  const d = him.x - ARMOUR, side = d < 0 ? -1 : 1, low = him.up > -.5 && him.up < LOW;
  if (mind?.side) {
    if (t - mind.hit < RAISED) return side === mind.side ? mind : { ...mind, side };
    if (t - mind.hit < DONE + mind.wait) return mind;
  }
  if (low && Math.abs(d) < STRIKE) return { hit: t, side, wait };
  return low && Math.abs(d) < NOTICE ? (mind && !mind.side ? mind : { seen: t }) : undefined;
};
// what of the halberd cuts, before it turns: the blade, the hook, the spear point; how far to the side of the blade, how far from the grip, radius
const CUTS = [[.28, 1.76, .29], [.46, 2.05, .2], [.5, 1.85, .19], [.46, 1.5, .2], [-.18, 1.77, .11], [-.34, 1.72, .08], [0, 2.12, .1], [0, 2.3, .07]];
export function halberdAt(t, mind) {
  const side = mind?.side ?? 1, gone = mind?.side ? t - mind.hit : 99, s = gone < RAISED ? gone : Math.max(RAISED, gone - (mind?.wait ?? 0)), blow = s < DONE;
  const tug = TUGS.reduce((k, from) => (s > from && s < from + TUG ? Math.sin((s - from) / TUG * Math.PI) : k), 0);
  const turn = along(s, [[0, UP], [RAISED * .7, -side * .55], [RAISED, -side * .6], [LANDED, side * DOWN], [LANDED + .06, side * (DOWN - .12)], [LANDED + .12, side * DOWN], [FREE, side * DOWN], [FREE + .12, side * (DOWN - .5)], [DONE, UP], [99, UP]]) - side * tug * .07;
  const gx = ARMOUR + along(s, [[0, .47], [RAISED, side * .3], [LANDED, side * .42], [FREE, side * .42], [DONE, .47], [99, .47]]) - side * tug * .16;
  const gup = along(s, [[0, GRIP[1]], [RAISED, 1.85], [LANDED, 1.28], [FREE, 1.28], [DONE, GRIP[1]], [99, GRIP[1]]]) + tug * .1;
  const swing = s > RAISED && s < LANDED, phase = !mind ? 'asleep' : !blow ? 'awake' : s <= RAISED ? 'raise' : swing ? 'swing' : s < TUGS[0] ? 'hit' : s < FREE ? (tug ? 'tug' : 'slack') : 'lift';
  const flip = along(s, [[0, 1], [RAISED * .6, side], [FREE + .1, side], [DONE, 1], [99, 1]]), at = (u, far) => [gx + u * flip * Math.cos(turn) + far * Math.sin(turn), gup + far * Math.cos(turn) - u * flip * Math.sin(turn)];
  return {
    x: 0, up: 0, gx, gup, turn, side, flip, tug, phase, blow, since: s, swing, safe: !(s > RAISED && s < LANDED + .1), awake: mind ? Math.min(1, (t - (mind.seen ?? -9)) * 6) : 0,
    vx: swing ? side * 14 : 0, vy: swing ? 12 : 0,
    hold: along(s, [[0, 0], [RAISED * .5, 1], [FREE + .1, 1], [DONE, 0], [99, 0]]),
    lean: side * along(s, [[0, 0], [RAISED, -.1], [LANDED, .13], [FREE, .1], [DONE, 0], [99, 0]]) - side * tug * .14,
    parts: [...ballRow(at(0, .3), at(0, 1.5), .08), ...CUTS.map(([u, far, r]) => { const [x, up] = at(u, far); return { x, up, r }; })],
  };
}
/** The halberd, both arms on it, and what looks out of the visor. */
export function halberd(g, s, t) {
  const { gx, gup, side } = s, gy = gup, turn = s.turn + (s.phase === 'raise' ? Math.sin(t * 62) * .04 : 0) + s.tug * Math.sin(t * 75) * .025;
  if (s.swing) for (const [r, a] of [[2.4, '77'], [2.1, '55'], [1.7, '33']]) { g.strokeStyle = '#ffffff' + a; g.lineWidth = .14; g.beginPath(); g.arc(gx, -gy, r, Math.min(turn, turn - side * 1.3) - TAU / 4, Math.max(turn, turn - side * 1.3) - TAU / 4); g.stroke(); }
  const tip = gx + Math.sin(turn) * 2.35, hit = s.since - LANDED;
  // sparks and splinters as it lands, dust at every pull
  if (hit > 0 && hit < .45) for (let i = 0; i < 14; i++) { const a = i * .47 + .2, k = hit / .45, d = k * (1 + (i % 4) * .35); rect(g, i % 3 ? '#ffd24a' : '#a9713a', tip + Math.cos(a) * d - .05, -.06 - Math.abs(Math.sin(a)) * d * 1.1 + k * k * .5, .13 * (1 - k) + .02, .11 * (1 - k) + .02); }
  if (s.tug) for (const d of [-1, 1]) { g.save(); g.globalAlpha *= .7 * s.tug; g.translate(tip + d * (.2 + s.tug * .25), -.12 * s.tug); poly(g, '#e6d9c0', -.12, 0, -.05, -.12, .08, -.1, .13, .02); g.restore(); }
  if (hit > 0 && s.since < FREE) line(g, '#2b1b12', .05, tip - .42, -.03, tip - .15, -.08, tip + .05, -.02, tip + .3, -.07, tip + .46, -.02);
  place(g, gx, -gy, 1, () => {
    rect(g, '#7a3f22', -.055, -1.95, .11, 3.1); rect(g, '#b56a3a', -.055, -1.95, .045, 3.1); poly(g, '#ffce4a', -.07, 1.1, .07, 1.1, 0, 1.3);
    // spear point, blade, hook
    poly(g, '#3f7cc4', -.08, -1.98, 0, -2.52, .08, -1.98); poly(g, '#ffffff', -.08, -1.98, 0, -2.52, 0, -1.98);
    poly(g, '#1c3f73', 0, -2.02, .22, -2.04, .56, -2.34, .7, -1.78, .55, -1.2, .2, -1.48, 0, -1.48); poly(g, '#3f7cc4', .04, -1.96, .22, -1.98, .52, -2.24, .62, -1.78, .5, -1.3, .22, -1.54, .04, -1.54); poly(g, '#8cc3f7', .04, -1.96, .22, -1.98, .42, -2.14, .44, -1.76, .04, -1.76); poly(g, '#ffffff', .52, -2.24, .62, -1.78, .5, -1.3, .47, -1.78);
    poly(g, '#3f7cc4', -.04, -1.9, -.3, -1.86, -.46, -1.66, -.26, -1.72, -.04, -1.64);
    rect(g, '#ffce4a', -.09, -2, .18, .08); rect(g, '#ffce4a', -.09, -1.55, .18, .1);
    poly(g, '#e0263a', -.1, -1.45, .1, -1.45, .16, -1.12, .04, -1.2, -.02, -1.08, -.14, -1.16);
  }, turn, s.flip);
  // the hand at the grip and the one behind it; the left one hangs until it is needed
  const cos = Math.cos(s.lean), sin = Math.sin(s.lean), shoulder = (d) => [ARMOUR + d * .5 * cos + 2.12 * sin, -2.12 * cos + d * .5 * sin];
  const grip = [gx, -gy], back = [gx - Math.sin(turn) * .55, -gy + Math.cos(turn) * .55], mix = (a, b) => a.map((v, i) => v + (b[i] - v) * s.hold);
  const right = mix(grip, side > 0 ? grip : back), left = mix([ARMOUR - .58, -1.12], side > 0 ? back : grip);
  const arm = ([x, y], [tx, ty], d, c) => {
    // the elbow bends out as far as the arm, 1.3 long, has slack
    const bend = Math.sqrt(Math.max(0, .42 - ((tx - x) ** 2 + (ty - y) ** 2) / 4)), ex = (x + tx) / 2 + d * bend * .7, ey = (y + ty) / 2 + bend * .5;
    line(g, shade(c, -.4), .27, x, y, ex, ey, tx, ty); line(g, c, .16, x - .02, y - .03, ex - .02, ey - .03, tx, ty); poly(g, shade(c, .3), ex - .12, ey, ex, ey - .13, ex + .12, ey, ex, ey + .12);
    poly(g, '#5f6d7b', tx - .16, ty - .14, tx + .15, ty - .15, tx + .17, ty + .12, tx - .13, ty + .15); poly(g, '#dbe5ee', tx - .16, ty - .14, tx + .15, ty - .15, tx + .02, ty, tx - .13, ty + .02);
  };
  g.lineJoin = 'round';
  arm(shoulder(-1), left, -1, '#8d9cab'); arm(shoulder(1), right, 1, '#a9b8c6');
  if (s.awake) place(g, ARMOUR + .09 * cos + 2.8 * sin, -2.8 * cos + .09 * sin, 1.25, () => eyes(g, [0, 0], s.awake));
}
// The cuckoo: shut in for SHUT seconds, then the doors fly open and it shakes in the
// doorway for `notice` seconds, then it strikes twice and is wound back in.
const SHUT = 1.6;
export const cuckooAt = (notice) => (t) => {
  const at = (t + 1.1) % (SHUT + notice + 2.1), s = at - SHUT - notice, out = along(s, [[-99, 0], [0, 0], [.16, 1], [.42, 1], [.6, .5], [.74, 1], [1.1, 1], [1.8, 0], [99, 0]]);
  const x = DOOR[0] + .1 + out * ARM, up = DOOR[1] - Math.sin(out * Math.PI) * .04;
  return { x, up, x0: x, up0: up, parts: [{ x: x - .03, up, r: .42 }, { x: x + .48, up: up + .06, r: .13 }, { x: x + .64, up: up + .05, r: .08 }], out, warn: at > SHUT && s < 0 ? .3 + .7 * (at - SHUT) / notice : 0, safe: out < .12, vx: s < 1.1 ? 15 : -4, open: at > SHUT && s < 1.85 };
};
export function cuckoo(g, s, t) {
  const [dx, dup] = DOOR, dy = -dup;
  if (!s.open) return;
  rect(g, '#2a1510', dx - .3, dy - .36, .6, .72);
  // doors flung open, rattling before the strike
  for (const d of [-1, 1]) { const w = .2 + (s.warn ? Math.abs(Math.sin(t * 26)) * .1 * s.warn : 0); poly(g, d < 0 ? '#c8702f' : '#8f4720', dx + d * .3, dy - .36, dx + d * (.3 + w), dy - .44, dx + d * (.3 + w), dy + .44, dx + d * .3, dy + .36); }
  const bx = s.warn ? dx - .02 + Math.sin(t * 58) * .04 * s.warn : s.x0, n = 6, len = bx - .3 - dx;
  if (len > .1) for (let i = 0; i < n; i++) for (const d of [-1, 1]) { const a = dx + len * i / n, b = dx + len * (i + 1) / n, h = .2 * (1 - s.out * .45); line(g, d < 0 ? '#8a94a0' : '#dfe6ec', .055, a, dy + d * h, b, dy - d * h); rect(g, '#ffce4a', (a + b) / 2 - .035, dy - .035, .07, .07); }
  g.save();
  if (s.warn) { g.beginPath(); g.rect(dx - .3, dy - .5, 1.2, .86); g.clip(); }
  place(g, bx, dy, s.warn ? .62 + .2 * s.warn : 1, () => {
    const flap = Math.sin(t * 34) * .12 * s.out;
    poly(g, '#1f4fae', -.4, .02, -.72, -.14, -.66, .04, -.78, .16, -.4, .2);
    poly(g, '#2c6fe0', -.44, .08, -.36, -.22, -.12, -.42, .18, -.42, .38, -.2, .36, .12, .12, .38, -.22, .36); poly(g, '#63a4ff', -.36, -.22, -.12, -.42, .18, -.42, .06, -.16, -.26, -.06); poly(g, '#ffe7a8', .36, .12, .12, .38, -.14, .37, -.02, .12, .2, .02);
    poly(g, '#17398a', -.3, -.02, .02, 0, -.1, .2 + flap, -.42, .3 + flap * 2); poly(g, '#3f86f2', -.3, -.02, .02, 0, -.24, .12 + flap);
    poly(g, '#ffc62e', -.06, -.4, -.2, -.66, .0, -.56, .06, -.74, .14, -.54, .28, -.62, .18, -.4);
    const gape = s.out > .6 ? .13 : .02;
    poly(g, '#ff8a1e', .34, -.18, .8, -.06 - gape, .36, .0); poly(g, '#d85f0c', .36, .0, .72, .02 + gape, .34, .13);
    eyes(g, [.16, -.16], 1);
  });
  g.restore();
}
// The moose throws its antlers in pairs. Each flies to somewhere within `spread` tiles
// of where he is when it leaves, and stays there with its tines in the wall or the
// floor, harmless. The other one leaves `gap` seconds after the first has stuck. Then
// both vanish and are back on the head, and the moose rests for `rest` seconds. By the
// doors he is left alone. speed: tiles a second. The mind: `ready` is when it may stir,
// `warn` when it began to shake for the first one, `out` the throws of this pair,
// `spared` that he had gone before the second one, `leave` when they began to vanish,
// `back` when they began to grow again.
const WARN = .8, NEAREST = 8; // NEAREST: a flight takes as long as one this far at least
const STAY = .7, FADE = .3, GROW = .4; // seconds: both stuck, vanishing, growing again
const homeOf = (side) => [MOOSE[0] + side * HOME, MOOSE[1] + 2.75];
const chance = (t, k) => { const v = Math.sin(t * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
export const grudge = ({ speed, spread, gap, rest }) => (mind, him, t) => {
  const there = him.x > 2.2 && him.x < 17.4 && him.up > -.5 && him.up < 11.5;
  const thrown = (side) => {
    const [x, up] = homeOf(side), a = chance(t, 1) * TAU, far = Math.sqrt(chance(t, 2)) * spread;
    // clear of the checkpoints by the doors, and no deeper than the floor
    const to = [Math.max(2.6, Math.min(17, him.x + Math.cos(a) * far)), Math.max(.6, Math.min(10.6, him.up + .7 + Math.sin(a) * far))];
    return { side, at: t, to, time: Math.max(NEAREST, Math.hypot(to[0] - x, to[1] - up)) / speed };
  };
  if (!mind) return there ? { ready: t + .8 } : undefined;
  if (mind.leave !== undefined) return t < mind.leave + FADE ? mind : { ready: t + rest, back: t };
  if (mind.out) {
    const [first, second] = mind.out, last = second ?? first, stuck = last.at + last.time;
    if (!second && !mind.spared) return t < stuck + gap ? mind : there ? { ...mind, out: [first, thrown(-1)] } : { ...mind, spared: true };
    return t < stuck + STAY ? mind : { ...mind, leave: t };
  }
  if (mind.warn === undefined) return there && t >= mind.ready ? { warn: t } : mind;
  if (t < mind.warn + WARN) return mind;
  return there ? { out: [thrown(1)], gap } : { ready: t + .5 };
};
// what of an antler hurts, as antler() draws it: the palm from its root on, then the tines
const TINES = [[-.5, .27, .15], [-.24, .1, .22], [.06, .04, .24], [.36, -.02, .18], [-.2, -.28, .1], [.12, -.38, .11], [.42, -.34, .1], [.61, -.2, .1]];
/** side: 1 for the antler that leaves first, on the right, -1 for the other. */
export function antlerAt(t, mind, side) {
  const [hx, hup] = homeOf(side), own = mind?.out?.find((o) => o.side === side), size = mind?.back === undefined ? 1 : Math.min(1, (t - mind.back) / GROW);
  if (!own) {
    const [first] = mind?.out ?? [], next = side < 0 && first && !mind.spared;
    const from = side > 0 ? mind?.warn : next ? first.at + first.time + Math.max(0, mind.gap - WARN) : undefined, warn = from === undefined ? 0 : Math.max(0, Math.min(1, (t - from) / WARN));
    return { side, warn, size, phase: warn ? 'warn' : 'home', x: hx, up: hup, r: .6, safe: true };
  }
  const f = Math.min(1, (t - own.at) / own.time), [tx, tup] = own.to, dx = tx - hx, dup = tup - hup, end = Math.atan2(dx, dup), flying = f < 1, w = 1 / own.time;
  const x = hx + dx * f, up = hup + dup * f + Math.sin(f * Math.PI) * .5, turn = end + (1 - f) * TAU * 3, cos = Math.cos(turn), sin = Math.sin(turn);
  return {
    side, warn: 0, parts: TINES.map(([u, v, r]) => ({ x: x + SPREAD * (u * side * cos - v * sin), up: up - SPREAD * (u * side * sin + v * cos), r: r * SPREAD })), safe: !flying, phase: flying ? 'fly' : 'stuck', x, up,
    vx: flying ? dx * w : 0, vy: flying ? -(dup + Math.cos(f * Math.PI) * Math.PI * .5) * w : 0,
    // it spins, and lands with its tines ahead
    turn, stuck: flying ? 0 : t - own.at - own.time, size: mind.leave === undefined ? 1 : Math.max(0, 1 - (t - mind.leave) / FADE),
  };
}
// spreads to the right from its root at the left; 0,0 is its middle
export function antler(g, color = IVORY) {
  poly(g, shade(color, -.4), -.6, .5, -.38, .28, -.1, .34, .3, .22, .64, -.02, .72, -.5, .5, -.2, .44, -.66, .24, -.26, .12, -.74, -.04, -.26, -.24, -.56, -.24, -.1, -.5, .14, -.72, .4);
  poly(g, color, -.68, .42, -.46, .16, -.2, -.06, -.2, -.46, -.02, -.2, .12, -.66, .24, -.18, .42, -.56, .46, -.12, .66, -.38, .56, -.04, .24, .12, -.1, .2, -.4, .22);
  poly(g, shade(color, .5), -.46, .16, -.2, -.06, -.02, -.2, .24, -.18, .46, -.12, .1, -.02, -.2, .1);
}
export function flyingAntler(g, s, t) {
  if (!s.size) return;
  g.scale(s.size, s.size);
  if (s.phase === 'stuck') {
    // quivers as it hits, with its tips out of sight in the crack it made
    const k = Math.max(0, 1 - s.stuck / .5);
    g.rotate(s.turn + Math.sin(s.stuck * 70) * .12 * k);
    poly(g, '#1d1512', -.62, -.42, -.3, -.6, .1, -.54, .5, -.64, .78, -.4, .4, -.34, -.2, -.32);
    for (const [x, y, u, v] of [[-.5, -.5, -.86, -.72], [.05, -.56, -.04, -.92], [.62, -.5, .98, -.74]]) line(g, '#1d1512', .05, x, y, (x + u) / 2 + .06, (y + v) / 2, u, v);
    if (k) for (let i = 0; i < 9; i++) { const a = -.3 - i * .32, d = .5 + (1 - k) * (.6 + (i % 3) * .3); rect(g, i % 2 ? '#d9cbb0' : '#8a7a66', Math.cos(a) * d, -.4 + Math.sin(a) * d, .13 * k, .13 * k); }
    g.beginPath(); g.rect(-1.5, -.46, 3, 2.5); g.clip();
  } else if (s.phase === 'fly') { g.lineWidth = .09; g.rotate(s.turn); for (const [r, o] of [[.86, '80'], [.66, '50']]) { g.strokeStyle = '#ffe9b8' + o; g.beginPath(); g.arc(0, 0, r, .5, 1.7); g.stroke(); } }
  else g.rotate(s.warn * Math.sin(t * 60) * .12);
  // dull while stuck, when it does not hurt
  g.scale(s.side * SPREAD, SPREAD); antler(g, s.phase === 'stuck' ? '#ab9a7c' : IVORY);
}
// Hot wax: swells under the rim, falls, splashes.
export const WAX = 2.8;
const SWELL = 1;
const EDGE = RIM[1] - .62;
const DROP = .215; // its radius
/** over: the height of what it lands on. */
export const waxAt = (x, offset, over) => (t) => {
  const FALL = Math.sqrt((EDGE - over) / 8.5), at = (t + offset) % WAX, s = at - (WAX - FALL - .45 - SWELL);
  if (s < 0) return { x, up: EDGE, r: DROP, safe: true, size: 0 };
  if (s < SWELL) return { x, up: EDGE - .12 * s / SWELL, r: DROP, safe: true, size: s / SWELL };
  const f = s - SWELL;
  const up = Math.max(over + .2, EDGE - .12 - 8.5 * f * f), long = .26 + f / FALL * .3; // how high its tail goes
  if (f < FALL) return { x, up, parts: [{ x, up, r: DROP }, { x, up: up + long * .5, r: .14 }, { x, up: up + long, r: .08 }], size: 1, falling: f / FALL, vy: 17 * f };
  return { x, up: over + .2, r: DROP, safe: true, splash: (f - FALL) / .45 };
};
export function wax(g, s, t) {
  if (s.splash !== undefined) {
    const k = s.splash; g.translate(0, .2); g.scale(.75, .75);
    poly(g, '#ff2f45', -.3 - k * .3, 0, -.2 - k * .2, -.14 * (1 - k), .2 + k * .2, -.14 * (1 - k), .3 + k * .3, 0);
    for (const d of [-1, -.5, .45, 1]) { const x = d * (.2 + k * .75), y = -Math.sin(k * Math.PI) * (.75 - Math.abs(d) * .3); poly(g, '#ff5a5f', x - .07, y, x, y - .1, x + .07, y, x, y + .08); }
    return;
  }
  if (!s.size) return;
  const k = s.size, long = s.falling ? .35 + s.falling * .4 : .2; if (!s.falling) g.translate(Math.sin(t * 40) * .03 * k, 0);
  g.scale(.3 + .45 * k, .3 + .45 * k);
  poly(g, '#e3132f', 0, -.3 - long, .2, -.1, .28, .1, .17, .3, -.17, .3, -.28, .1, -.2, -.1); poly(g, '#ff5a5f', 0, -.3 - long, -.02, .3, -.17, .3, -.28, .1, -.2, -.1); poly(g, '#ffe0d0', -.15, -.02, -.06, -.12, -.07, .1, -.16, .14);
}
