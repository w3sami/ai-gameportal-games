// east-corridor: the relatives who lean out of their portraits, when they do it and how they look
import { eyes, greyed, line, place, poly, rect, ring, shade } from '../props.js';
import { AUNT, BOY, BURST, ELBOW, FORK, GENERAL, HILT, HITS, PIPE, REACH, TAU, UNCLE, clamp, midOf, smooth } from '../rooms/east-corridor-plan.js';

// The relatives draw in the room's own tiles: 0,0 is the room's left end on the floor.
const fromRoom = (draw) => (g, s, t) => { g.translate(-s.x0, s.up0); draw(g, s, t); };
const mix = (a, b, k) => a + (b - a) * k;
const flip = (d, pts) => pts.map((v, i) => (i % 2 ? v : v * d));
/** Draws inside the canvas of a frame and, on the side `out` (-1, 1), over its edge too. */
function within(g, f, out, draw) {
  const l = f.x + .2, r = f.x + f.w - .2, top = -f.up - f.h + .24, low = -f.up - .2, c = .3;
  g.save(); g.beginPath();
  const left = out < 0 ? [l - 3, low, l - 3, top - 1, l + c, top - 1, l + c, top] : [l + c, low, l, low - c, l, top + c, l + c, top];
  const right = out > 0 ? [r - c, top, r - c, top - 1, r + 3, top - 1, r + 3, low] : [r - c, top, r, top + c, r, low - c, r - c, low];
  const pts = [...left, ...right]; for (let i = 0; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  g.closePath(); g.clip(); try { draw(); } finally { g.restore(); }
}

// ---- the aunt fans herself, snaps the fan shut and raps with it all the way under her
// frame to the other side, where she fans herself again. gap: seconds of fanning,
// swing: seconds that the rap takes
const SNAP = .6, SIDE = 1.35, SETTLE = .35;
export const fanAt = (gap, swing) => (t) => {
  const leg = gap + SNAP + swing, n = Math.floor(t / leg), s = t - n * leg, side = n % 2 ? -1 : 1, warn = clamp((s - gap) / SNAP), f = clamp((s - gap - SNAP) / swing), raps = f > 0;
  const settle = smooth(s / SETTLE), at = raps ? side * SIDE * Math.cos(f * Math.PI) : side * SIDE;
  // the fan stands up while she fans, and lies along the arm to rap
  const up = raps ? 0 : settle * (1 - smooth(warn * 2.4)), open = up, lean = at + side * up * 1.25, far = mix(.95, .85, up);
  const [ex, eh] = ELBOW, hx = ex + Math.sin(at) * far, hup = eh - Math.cos(at) * far + up * .12, pace = raps ? SIDE * Math.sin(f * Math.PI) * Math.PI / swing : 0;
  return {
    x: ex, up: eh, x0: ex, up0: eh, side, at, lean, open, warn: raps ? 0 : warn, raps, f, hx, hup, awake: raps ? 1 : Math.max(smooth(warn * 3), 1 - s / .5), safe: !raps,
    vx: -side * Math.cos(at) * pace * 1.6, vy: 0,
    parts: [-.4, -.2, 0, .2, .4, .6, .8, .95, 1.1].map((d) => ({ x: hx + Math.sin(lean) * d, up: hup - Math.cos(lean) * d, r: d > 0 ? .1 + .1 * d : .15 })),
  };
};
const LACE = '#fff3dc', PLUM = '#9b3fc0';
export const aunt = fromRoom((g, s, t) => { auntBust(g, s, t); auntArm(g, s, t); });
function auntBust(g, s, t) {
  const m = midOf(AUNT), sway = s.raps ? -s.side * Math.sin(s.f * Math.PI) * .12 : s.warn * s.side * .14, shake = s.warn * Math.sin(t * 58) * .02;
  within(g, AUNT, 0, () => place(g, m + shake, -AUNT.up - .12, 1, () => {
    // puffed sleeves, a high lace collar with a cameo
    poly(g, '#6d2790', -.95, 0, -.92, -.5, -.66, -.76, .66, -.76, .92, -.5, .95, 0); poly(g, PLUM, -.95, 0, -.92, -.5, -.66, -.76, -.05, -.76, -.1, 0); poly(g, '#c274e0', -.86, -.48, -.64, -.7, -.36, -.62, -.6, -.36);
    g.rotate(sway);
    poly(g, '#d9bfa0', -.24, -.62, -.3, -1, .3, -1, .24, -.62); poly(g, LACE, -.24, -.62, -.3, -1, .02, -1, 0, -.62); for (let i = 0; i < 5; i++) poly(g, LACE, -.34 + i * .136, -.96, -.27 + i * .136, -1.08, -.2 + i * .136, -.96);
    poly(g, '#2fa89a', 0, -.88, .09, -.76, 0, -.62, -.09, -.76);
    // hair piled up high, with a feather in it
    poly(g, '#12a38a', .1, -1.95, .3, -2.35, .62, -2.42, .56, -2.1, .3, -1.8); line(g, '#7ff0d8', .03, .14, -1.9, .54, -2.34);
    poly(g, '#8d93b8', -.42, -1.3, -.5, -1.62, -.34, -1.98, 0, -2.1, .34, -1.98, .5, -1.62, .42, -1.3); poly(g, '#c8cdea', -.42, -1.3, -.5, -1.62, -.34, -1.98, 0, -2.1, .06, -1.84, -.1, -1.6); poly(g, '#eceefa', -.36, -1.66, -.26, -1.92, -.02, -2.02, -.14, -1.78);
    // a long face with rouge and a sharp chin
    poly(g, '#e39a78', -.32, -1.5, .32, -1.5, .33, -1.2, .16, -.9, 0, -.8, -.16, -.9, -.33, -1.2); poly(g, '#ffd0ac', -.32, -1.5, .02, -1.5, 0, -.8, -.16, -.9, -.33, -1.2);
    for (const d of [-1, 1]) { poly(g, '#f0647c', d * .2, -1.18, d * .3, -1.22, d * .27, -1.08, d * .19, -1.08); rect(g, '#ffd24a', d * .35 - .03, -1.2, .06, .13); }
    if (s.raps) poly(g, '#5a1030', -.1, -.98, .1, -.98, .07, -.86, -.07, -.86); else poly(g, '#d8203f', -.09, -.94, 0, -.98, .09, -.94, 0, -.9);
    poly(g, '#d5805e', 0, -1.3, .1, -1.06, -.02, -1.04);
    place(g, 0, -1.34, 1.5, () => eyes(g, [0, 0], s.awake)); if (s.awake < .15) for (const d of [-1, 1]) line(g, '#5a3040', .035, d * .06, -1.34, d * .15, -1.3, d * .25, -1.34);
    // the lorgnette
    for (const d of [-1, 1]) { g.strokeStyle = '#ffd24a'; g.lineWidth = .03; g.beginPath(); g.arc(d * .155, -1.33, .16, 0, TAU); g.stroke(); }
  }));
}
/** Her arm in its long glove and the fan, with the trail of the rap. */
function auntArm(g, s, t) {
  const [ex, eh] = ELBOW;
  if (s.raps) for (const [r, a] of [[2.1, '88'], [1.7, '55'], [1.3, '33']]) { const from = TAU / 4 - s.at, tail = .9 * Math.sin(s.f * Math.PI) * s.side; g.strokeStyle = '#ffffff' + a; g.lineWidth = .11; g.beginPath(); g.arc(ex, -eh, r, Math.min(from, from - tail), Math.max(from, from - tail)); g.stroke(); }
  // arm in a long glove
  const jit = s.warn * Math.sin(t * 64) * .03, hx = s.hx + jit, hy = -s.hup, mx = mix(ex, hx, .55), my = mix(-eh, hy, .55);
  g.lineJoin = 'round'; line(g, '#6d2790', .34, ex, -eh, mx, my); line(g, PLUM, .22, ex - .03, -eh - .03, mx - .03, my - .03); line(g, '#d9bfa0', .22, mx, my, hx, hy); line(g, LACE, .14, mx, my - .02, hx, hy - .02);
  // the fan: ribs with cloth between them when open, a stick when shut
  place(g, hx, hy, 1, () => {
    const wide = .16 + s.open * 1.05, wave = s.open * Math.sin(t * 9) * .16, n = 7, dir = (i) => (i / n - .5) * wide * 2 + wave, at = (r, i) => [Math.sin(dir(i)) * r, Math.cos(dir(i)) * r];
    for (let i = 0; i < n; i++) { poly(g, i % 2 ? '#ff3f6e' : '#d61f55', ...at(.45, i), ...at(1.3, i), ...at(1.3, i + 1), ...at(.45, i + 1)); poly(g, i % 2 ? '#ffd24a' : '#ffb02a', ...at(1.12, i), ...at(1.3, i), ...at(1.3, i + 1), ...at(1.12, i + 1)); }
    for (let i = 0; i <= n; i++) line(g, '#5a2412', .035, 0, 0, ...at(1.2, i));
    poly(g, '#d9bfa0', -.15, -.12, .13, -.14, .17, .1, 0, .2, -.16, .1); poly(g, LACE, -.15, -.12, .13, -.14, .02, .04, -.16, .1); poly(g, '#ffd24a', ...ring(6, .06));
  }, -s.lean);
}

// ---- the uncle blows smoke rings along the floor, one at a time. A ring grows to its full
// size and has a hole that a jump goes through; on the low pedestal one is inside it
// already. gap: seconds from one to the next, pace: tiles a second, hole: its height
const GROW = .4, GONE = .4, TUBE = .55, PUFF = .9; // PUFF: seconds he draws breath first
export const ringAt = (gap, pace, hole) => (t) => {
  const s = t % gap, run = (PIPE[0] - BURST) / pace, k = smooth(s / GROW), far = Math.min(s, run), size = hole + TUBE * 2, high = size * mix(.22, 1, k), x = PIPE[0] - far * pace, up = mix(PIPE[1], size / 2, k), burst = clamp((s - run) / GONE), tube = TUBE * mix(.4, 1, k);
  return {
    x, up, high, tube, burst, gone: s > run + GONE, k, safe: k < .6 || s > run, vx: s < run ? -pace : 0, vy: 0,
    parts: [{ x, up: up - high / 2, w: .7, h: tube }, { x, up: up + high / 2 - tube, w: .7, h: tube }],
  };
};
export function smokeRing(g, s, t) {
  if (s.gone) return;
  const n = 30, ry = (s.high - s.tube) / 2, rx = ry * .3, spread = 1 + s.burst * .35, puffs = [];
  g.globalAlpha *= 1 - s.burst * s.burst;
  for (let i = 0; i < n; i++) { const turn = i / n * TAU + t * .5, a = turn + Math.sin(turn * 2) * .3; puffs.push([Math.cos(a) * rx * spread - s.burst * .1, Math.sin(a) * ry * spread, Math.cos(a), i]); }
  // the far side is darker and thinner; the puffs roll as it goes
  puffs.sort((p, q) => q[2] - p[2]);
  for (const [x, y, d, i] of puffs) {
    const r = s.tube * (.5 - d * .07) * (1 + Math.sin(t * 5 + i * 2) * .06) * (1 - s.burst * .5);
    poly(g, d > 0 ? '#8f7fc4' : '#a998de', ...ring(8, r, i).map((v, k) => v + (k % 2 ? y + .05 : x + .03)));
    poly(g, d > 0 ? '#c3b6ec' : '#f3eeff', ...ring(8, r * .74, i).map((v, k) => v + (k % 2 ? y - r * .16 : x - r * .14)));
  }
  if (s.k > .5 && !s.burst) place(g, -rx, -ry * .96, 1.25 * s.k, () => eyes(g, [0, 0], 1));
}
const LEAN = .12, headAt = (out) => [midOf(UNCLE) - .15 - out * .72, -3.05 + .05 * out];
// The bowl of the pipe in the head's own tiles: at PIPE when he leans out all the way, which is when a ring is born.
const BOWL = (() => { const [hx, hy] = headAt(1), x = PIPE[0] + .12 - hx, y = .3 - PIPE[1] - hy, c = Math.cos(LEAN), n = Math.sin(LEAN); return [x * c - y * n, x * n + y * c]; })();
/** The uncle and his pipe, 0,0 the left lower corner of his frame. f.gap: seconds from one ring to the
 *  next. since: when the room calmed down (`calmed`); from then on he comes to rest, and the pipe goes out. */
export function uncle(g, f, t, done, since) { greyed(0, () => { g.translate(-UNCLE.x, UNCLE.up); smoker(g, f.gap, t, since === undefined ? 1 : 1 - smooth(t - since)); }); }
function smoker(g, gap, t, alive) {
  const beat = t % gap, puff = alive * smooth((beat - gap + PUFF) / PUFF * 1.3), blow = alive * (beat < .55 ? 1 - smooth(beat / .55) : 0), s = { puff, blow, out: Math.max(puff, blow) };
  const m = midOf(UNCLE), out = mix(.55, 1, s.out), [hx, high] = headAt(out), hy = high + alive * Math.sin(t * 1.7) * .02, shake = s.puff * Math.sin(t * 50) * .015;
  within(g, UNCLE, -1, () => {
    // a quilted smoking jacket, leaning out
    poly(g, '#8a1733', m - 1.3, -1.5, m - 1.02, -2.3, m - .62, -2.62, m + .5, -2.5, m + .86, -2.1, m + .95, -1.5); poly(g, '#c92a4a', m - 1.3, -1.5, m - 1.02, -2.3, m - .62, -2.62, m - .1, -2.56, m - .2, -1.5);
    for (const [x, y] of [[-.85, -2.1], [-.5, -1.8], [-.95, -1.75], [.2, -2.1], [.5, -1.8]]) poly(g, '#ffb02a', m + x, y - .06, m + x + .05, y, m + x, y + .06, m + x - .05, y);
    poly(g, '#26304f', m - .82, -2.68, m - .3, -2.72, m - .05, -2.3, m - .45, -1.55, m - .7, -1.55); poly(g, '#3f528c', m - .82, -2.68, m - .5, -2.7, m - .55, -1.55, m - .7, -1.55);
    line(g, '#d98a62', .42, m - .4, -2.55, hx + .1, hy + .1);
  });
  place(g, hx + shake, hy, 1 + s.puff * .06, () => {
    const c = s.puff * .16 - s.blow * .05;
    poly(g, '#d98a62', -.42 - c, .1, -.38, -.36, -.2, -.52, .22, -.52, .42, -.3, .44 + c * .5, .2, .24, .5, -.2, .5); poly(g, '#ffc49c', -.42 - c, .1, -.38, -.36, -.2, -.52, .06, -.52, .02, .48, -.2, .5);
    poly(g, '#d98a62', .36, -.12, .52, -.2, .54, .06, .4, .12);
    // cheeks full of smoke
    for (const d of [-1, 1]) poly(g, s.puff > .4 ? '#ff5a4a' : '#ff8a72', ...ring(8, .13 + c * .6).map((v, i) => v + (i % 2 ? .16 : d * (.26 + c * .4) - .05)));
    poly(g, '#ff7a5a', -.12, -.08, .02, -.08, .06, .12, -.18, .12);
    // white moustache and side whiskers, a fez with a tassel
    for (const d of [-1, 1]) { poly(g, d < 0 ? '#ffffff' : '#d3d7ea', -.04, .14, d * .2 - .04, .12, d * .46 - .04, .24 - s.out * .1, d * .56 - .04, .06 - s.out * .14, d * .5 - .04, .38, d * .2 - .04, .36, -.04, .24); }
    poly(g, '#d3d7ea', .36, -.3, .48, -.2, .46, .3, .3, .5, .34, .1);
    if (s.blow > .2) poly(g, '#5a1030', ...ring(7, .08).map((v, i) => v + (i % 2 ? .36 : -.12)));
    poly(g, '#0f7a5c', -.32, -.46, -.24, -.98, .22, -.98, .32, -.46); poly(g, '#25c08f', -.32, -.46, -.24, -.98, -.02, -.98, -.02, -.46); rect(g, '#ffd24a', -.33, -.54, .66, .09);
    const w = Math.sin(t * 2.3) * .05 - s.blow * .2; line(g, '#ffd24a', .035, 0, -.98, .3 - w, -.96, .38 - w, -.66); poly(g, '#ffb02a', .32 - w, -.68, .44 - w, -.68, .46 - w, -.48, .3 - w, -.48);
    place(g, -.06, -.2, 1.6, () => eyes(g, [0, 0], .55 + .45 * s.out));
    // the pipe is held in the teeth, so it goes where the head goes; it glows as he draws on it
    const [px, py] = BOWL, mx = -.3, my = .24; g.lineJoin = 'round';
    line(g, '#3a1a10', .1, mx, my, mix(mx, px, .5), my + .16, px + .06, py + .12); line(g, '#8a4a2a', .04, mx, my - .02, mix(mx, px, .5), my + .13, px + .06, py + .08);
    poly(g, '#7a3a1e', px - .2, py - .26, px + .2, py - .26, px + .15, py + .16, px - .12, py + .18); poly(g, '#c8763f', px - .2, py - .26, px, py - .26, px - .02, py + .17, px - .12, py + .18);
    poly(g, alive < .5 ? '#4a2a20' : s.puff > .3 ? '#ffd24a' : '#ff6a26', px - .15, py - .26, px - .06, py - .32 - s.puff * .1, px + .05, py - .29, px + .15, py - .26);
    if (s.puff) for (let i = 0; i < 4; i++) { const k = (t * 1.6 + i * .25) % 1; poly(g, '#ffb02a', ...ring(4, .035).map((v, n) => v + (n % 2 ? py - .3 - k * .6 : px + Math.sin(i * 5 + k * 4) * .14))); }
  }, -LEAN * out);
}

// ---- the general rattles his sabre and thrusts it out over the uncle's frame, level with
// the head of whoever stands there. Who crouches is under it. wait: seconds between, hold: out
const RATTLE = .8, THRUST = .13, BACK = .5;
export const sabreAt = (wait, hold) => (t) => {
  const s = t % (wait + RATTLE + THRUST + hold + BACK), r = s - wait, h = r - RATTLE, warn = r > 0 && h < 0 ? clamp(r / .2) : 0;
  const out = h < 0 ? .1 * smooth(r / .3) : h < THRUST ? mix(.1, 1, h / THRUST) : h < THRUST + hold ? 1 : 1 - smooth((h - THRUST - hold) / BACK), tip = REACH * out, [x, up] = HILT;
  return { x, up, x0: x, up0: up, out, tip, warn, awake: r > 0 ? 1 : 1 - clamp(s / .4), thrust: h > 0 && h < THRUST, held: h > THRUST && h < THRUST + hold ? h - THRUST : -1, safe: out < .2, vx: h > 0 && h < THRUST ? REACH / THRUST : 0, vy: 0, parts: [{ x: x + tip / 2 + .06, up: up - .01, w: tip + .12, h: .17 }, { x: x - .06, up: up - .19, w: .36, h: .53 }] };
};
export const general = fromRoom((g, s, t) => {
  const [hx, hup] = HILT, y = -hup - .08, jx = s.warn * Math.sin(t * 66) * .03, jy = s.warn * Math.sin(t * 53) * .03;
  generalBust(g, s, [hx + jx - .05, y, jy]);
  if (s.thrust) for (const d of [-.2, 0, .2]) line(g, '#ffffff99', .05, hx + .2, y + d, hx + s.tip * .8, y + d);
  place(g, hx + jx, y + jy, 1, () => {
    const L = s.tip + .12, bend = s.held >= 0 ? Math.sin(s.held * 60) * .06 * Math.max(0, 1 - s.held / .4) : 0;
    if (s.out > .01) { poly(g, '#6f9fd6', 0, .08, L * .6, .09, L, -.06 + bend, L * .6, -.04, 0, -.08); poly(g, '#e6f4ff', 0, -.01, L * .6, .0, L, -.06 + bend, L * .6, -.08, 0, -.08); }
    // guard and glove
    poly(g, '#c98a12', -.02, -.26, .1, -.24, .12, .24, -.02, .27); poly(g, '#ffd24a', -.02, -.26, .06, -.25, .06, .25, -.02, .27); poly(g, '#d3d7ea', -.26, -.15, 0, -.17, .02, .13, -.22, .17); poly(g, '#ffffff', -.26, -.15, 0, -.17, -.04, 0, -.24, .04);
    if (s.warn) for (const [x, v] of [[.3, -.3], [.42, 0], [.3, .3]]) line(g, '#ffffffcc', .035, x, v, x + .14, v * 1.4);
  });
});

/** hand: where he holds the sabre, [x, y, how much it shakes]; left out, his arm is at his side. */
function generalBust(g, s, hand) {
  const m = midOf(GENERAL), lunge = s.out * .3;
  within(g, GENERAL, 1, () => {
    place(g, m - .1 + lunge, -GENERAL.up - .1, 1, () => {
      poly(g, '#14408f', -.95, 0, -.86, -.62, -.6, -.82, .6, -.82, .86, -.62, .95, 0); poly(g, '#2a6be0', -.95, 0, -.86, -.62, -.6, -.82, 0, -.82, 0, 0);
      poly(g, '#ffffff', -.16, -.82, .16, -.82, .08, 0, -.08, 0); for (const v of [-.6, -.4, -.2]) for (const d of [-1, 1]) { rect(g, '#ffd24a', d * .2 - .035, v, .07, .07); line(g, '#ffd24a', .03, d * .06, v + .035, d * .34, v + .035); }
      for (const [x, c] of [[-.66, '#e0263a'], [-.5, '#25c08f']]) { rect(g, c, x - .04, -.56, .08, .12); poly(g, '#ffd24a', ...ring(6, .07).map((v, i) => v + (i % 2 ? -.38 : x))); }
      for (const d of [-1, 1]) { poly(g, d < 0 ? '#ffd24a' : '#d99a1e', ...flip(d, [.48, -.84, .8, -.8, .94, -.6, .5, -.68])); for (let i = 0; i < 4; i++) line(g, '#ffb02a', .045, d * (.56 + i * .11), -.68 + i * .02, d * (.57 + i * .12), -.52 + i * .02); }
      g.rotate(s.out * .1);
      poly(g, '#d98a62', -.3, -.9, -.33, -1.42, .33, -1.42, .3, -.9, .1, -.74, -.1, -.74); poly(g, '#ffc49c', -.3, -.9, -.33, -1.42, .02, -1.42, 0, -.74, -.1, -.74);
      // mutton chops, a red nose
      for (const d of [-1, 1]) poly(g, d < 0 ? '#e8ebf5' : '#aeb5cf', ...flip(d, [.24, -1.34, .38, -1.36, .5, -1.02, .34, -.72, .14, -.86, .04, -1.0, .2, -1.02]));
      if (s.out > .3) poly(g, '#5a1030', -.1, -.92, .1, -.92, .07, -.79, -.07, -.79); else line(g, '#5a1030', .035, -.08, -.85, .08, -.85);
      poly(g, '#ff5a3a', 0, -1.2, .1, -1.06, .04, -.99, -.07, -1.02);
      place(g, 0, -1.24, 1.5, () => eyes(g, [0, 0], s.awake)); if (s.awake < .15) for (const d of [-1, 1]) line(g, '#5a3040', .035, d * .06, -1.23, d * .15, -1.19, d * .25, -1.23);
      // a cocked hat
      poly(g, '#1b2036', -.66, -1.3, -.5, -1.62, 0, -1.86, .5, -1.62, .66, -1.3, .3, -1.44, -.3, -1.44); poly(g, '#3b4672', -.66, -1.3, -.5, -1.62, 0, -1.86, .04, -1.44, -.3, -1.44); line(g, '#ffd24a', .05, -.64, -1.32, -.3, -1.45, .3, -1.45, .64, -1.32); poly(g, '#e0263a', ...ring(7, .1).map((v, i) => v + (i % 2 ? -1.62 : 0)));
    });
    // the sleeve goes with the thrust
    if (!hand) return;
    const sx = m + .42 + lunge, [gx, y, jy] = hand; g.lineJoin = 'round'; line(g, '#14408f', .3, sx, -GENERAL.up - .74, mix(sx, gx, .4), y + .12, gx - .1, y + jy); line(g, '#2a6be0', .16, sx, -GENERAL.up - .77, mix(sx, gx, .4), y + .08, gx - .1, y + jy - .03); rect(g, '#e0263a', gx - .3, y - .15, .13, .3);
  });
}

// ---- the boy shoots a chestnut that glances off the frames and cracks on the dresser.
// wait: seconds before he takes aim, pace: tiles a second
const AIM = .9, CRACK = .5;
const LEGS = HITS.slice(1).map((to, i) => ({ from: HITS[i], to, long: Math.hypot(to[0] - HITS[i][0], to[1] - HITS[i][1]) })), WAY = LEGS.reduce((sum, l) => sum + l.long, 0);
const shot = (t, wait, pace) => { const s = t % (wait + AIM + WAY / pace + CRACK); return { s, pull: smooth((s - wait) / (AIM * .7)) * (s < wait + AIM ? 1 : 0), gone: s - wait - AIM }; };
const chestnutAt = (wait, pace) => (t) => {
  const { pull, gone } = shot(t, wait, pace), end = gone - WAY / pace;
  if (gone < 0) return { x: FORK[0] - .12 - pull * .62, up: FORK[1] + .12 + pull * .1, r: .27, look: 'held', pull, safe: true, vx: 0, vy: 0 };
  if (end >= 0) return { x: HITS.at(-1)[0], up: HITS.at(-1)[1], r: .27, look: 'crack', k: clamp(end / CRACK), safe: true, vx: 0, vy: 0 };
  let far = gone * pace, i = 0; while (i < LEGS.length - 1 && far > LEGS[i].long) far -= LEGS[i++].long;
  const { from, to, long } = LEGS[i], f = far / long, vx = (to[0] - from[0]) / long * pace, vy = -(to[1] - from[1]) / long * pace;
  return { x: mix(from[0], to[0], f), up: mix(from[1], to[1], f), r: .27, look: 'fly', hit: i && far < 1.3 ? 1 - far / 1.3 : 0, back: far, vx, vy };
};
function flyingChestnut(g, s, t) {
  if (s.look === 'crack') { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .3, d = s.k * (.6 + (i % 3) * .25); g.save(); g.globalAlpha *= 1 - s.k; place(g, Math.cos(a) * d, -Math.abs(Math.sin(a)) * d * 1.3 + s.k * s.k * .6, 1, () => poly(g, i % 2 ? '#a8481c' : '#ffe7b0', -.1, .06, 0, -.1, .1, .05), a * 3 + s.k * 6); g.restore(); } return; }
  const flies = s.look === 'fly', v = Math.hypot(s.vx, s.vy) || 1, nx = s.vx / v, ny = s.vy / v;
  if (flies) {
    const trail = Math.min(1.5, s.back); for (const d of [-.14, 0, .14]) line(g, '#ffffff88', .05, -nx * .25 - ny * d, -ny * .25 + nx * d, -nx * trail - ny * d * .4, -ny * trail + nx * d * .4);
    // a star where it glanced off
    if (s.hit) place(g, -nx * s.back, -ny * s.back, .5 + s.hit * .5, () => { g.globalAlpha *= s.hit; poly(g, '#ffd24a', ...Array.from({ length: 16 }, (_, i) => { const a = i / 16 * TAU, r = i % 2 ? .16 : .42; return [Math.cos(a) * r, Math.sin(a) * r]; }).flat()); });
  } else if (!s.pull) g.scale(.8, .8);
  place(g, 0, 0, 1, () => { poly(g, '#7a2c0e', ...ring(9, .27)); poly(g, '#c9561f', ...ring(9, .21).map((q) => q - .03)); poly(g, '#ffa260', -.16, -.08, -.06, -.19, .04, -.18, -.08, -.04); poly(g, '#ffe7b0', -.12, .25, .12, .25, .17, .14, -.15, .15); }, flies ? t * 14 : 0);
  if (flies) eyes(g, [0, -.03], 1);
}
// The hazard draws him at his mischief, with his arms and the slingshot.
/** The boy who aims and shoots, and his chestnut. */
export const mischiefAt = (wait, pace) => { const at = chestnutAt(wait, pace); return (t) => { const { pull, gone } = shot(t, wait, pace), q = at(t); return { ...q, x0: q.x, up0: q.up, pull, twang: gone > 0 && gone < .5 ? 1 - gone / .5 : 0, glee: gone > 0 }; }; };
export function mischief(g, s, t) { place(g, -s.x0, s.up0, 1, () => { sailor(g, s, t); slingshot(g, s, t); }); flyingChestnut(g, s, t); }
function sailor(g, s, t) {
  const m = midOf(BOY);
  within(g, BOY, 1, () => place(g, m + .05 - s.pull * .06, -BOY.up - .1, 1, () => {
    // a sailor suit
    poly(g, '#1f5fc0', -.8, 0, -.66, -.52, -.4, -.68, .4, -.68, .66, -.52, .8, 0); poly(g, '#ffffff', -.8, 0, -.66, -.52, -.4, -.68, 0, -.68, 0, 0); poly(g, '#dbe6ff', 0, 0, 0, -.68, .4, -.68, .66, -.52, .8, 0);
    poly(g, '#1f5fc0', -.5, -.66, .5, -.66, .3, -.36, 0, -.12, -.3, -.36); poly(g, '#ffc49c', -.2, -.7, .2, -.7, 0, -.36); poly(g, '#e0263a', 0, -.24, -.2, -.34, -.18, -.1); poly(g, '#e0263a', 0, -.24, .2, -.34, .18, -.1);
    g.rotate(s.glee ? Math.sin(t * 16) * .05 : 0);
    for (const d of [-1, 1]) poly(g, '#e39a78', d * .36, -1.18, d * .52, -1.24, d * .5, -1, d * .36, -.96);
    poly(g, '#e39a78', -.38, -1.42, .38, -1.42, .4, -1, .2, -.72, -.2, -.72, -.4, -1); poly(g, '#ffd0ac', -.38, -1.42, .04, -1.42, 0, -.72, -.2, -.72, -.4, -1);
    for (const [x, y] of [[-.28, -.98], [-.2, -.92], [.22, -.98], [.3, -.92], [.2, -.9]]) rect(g, '#d9622a', x, y, .04, .04);
    // a grin without a tooth; the tip of the tongue out while he aims
    if (s.glee) { poly(g, '#5a1030', -.18, -.92, .18, -.92, .1, -.78, -.1, -.78); rect(g, '#fff', -.12, -.92, .09, .06); rect(g, '#fff', .05, -.92, .07, .06); } else { line(g, '#5a1030', .035, -.14, -.86, .12, -.88); if (s.pull) poly(g, '#ff5a7a', .06, -.88, .18, -.89, .15, -.76, .08, -.77); }
    poly(g, '#ff9a72', -.05, -1.06, .06, -1.06, .05, -.97, -.05, -.97);
    poly(g, '#e2571a', -.42, -1.14, -.5, -1.5, -.3, -1.42, -.26, -1.68, -.08, -1.46, .1, -1.72, .18, -1.46, .4, -1.62, .42, -1.12, .26, -1.36, -.2, -1.34); poly(g, '#ff8a3a', -.42, -1.14, -.5, -1.5, -.3, -1.42, -.26, -1.68, -.08, -1.46, -.2, -1.34);
    place(g, 0, -1.16, 1.5, () => eyes(g, [0, 0], .6 + .4 * Math.max(s.pull, s.twang)));
  }));
}
/** Both arms, the fork and its rubber band. */
function slingshot(g, s, t) {
  const m = midOf(BOY), [fx, fup] = FORK, twang = s.twang * Math.sin(t * 70) * .08, bx = fx - .12 - s.pull * .62 + twang, by = -fup - .12 - s.pull * .1;
  g.lineJoin = 'round';
  line(g, '#a9bce8', .22, m + .55, -BOY.up - .6, mix(m + .55, fx, .5), -BOY.up - .42, fx, -fup + .32); line(g, '#ffffff', .12, m + .55, -BOY.up - .62, mix(m + .55, fx, .5), -BOY.up - .45, fx, -fup + .3);
  line(g, '#7a2417', .05, fx + .16, -fup - .22, bx, by);
  line(g, '#6b3a1c', .11, fx, -fup + .52, fx, -fup + .1, fx - .17, -fup - .22); line(g, '#6b3a1c', .11, fx, -fup + .1, fx + .17, -fup - .22); line(g, '#c8763f', .045, fx - .02, -fup + .5, fx - .02, -fup + .1, fx - .18, -fup - .2);
  line(g, '#e0463a', .05, fx - .16, -fup - .22, bx, by);
  poly(g, '#ffd0ac', fx - .12, -fup + .2, fx + .11, -fup + .18, fx + .12, -fup + .4, fx - .1, -fup + .42);
  if (s.pull) { line(g, '#dbe6ff', .18, m + .2, -BOY.up - .5, bx - .1, by + .04); poly(g, '#ffd0ac', bx - .2, by - .1, bx + .02, by - .12, bx + .04, by + .1, bx - .18, by + .12); }
}

// ---- a clean room that has calmed down. Its hazards fade, and they take the aunt, the general and
// the boy with them. These sit in the frames instead, without fan, sabre or slingshot. Each is
// furniture, 0,0 the left lower corner of its frame, and draws nothing before the room is calm.
/** The mind: when the room calmed down. */
export const calmed = (mind, him) => him.calm;
const still = (p, draw) => (g, f, t, done, since) => { if (since !== undefined) greyed(0, () => { g.translate(-p.x, p.up); draw(g, t); }); };
export const calmAunt = still(AUNT, (g, t) => auntBust(g, { side: 1, f: 0, warn: 0, raps: false, awake: 0 }, t));
export const calmGeneral = still(GENERAL, (g) => generalBust(g, { out: 0, awake: 0 }));
export const calmBoy = still(BOY, (g, t) => sailor(g, { pull: 0, twang: 0 }, t));
