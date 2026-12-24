// lift-first: what moves there, when and where, and how it looks
import { along } from '../motion.js';
import { eyes, gaze, greyed, line, place, poly, rect, ring, shade, THINGS_GREY } from '../props.js';
import { BRASS, CASE, COLUMN, TAU, VASES, moving, smooth } from '../rooms/lift-first-plan.js';

// ---- the lift boy, a clockwork doll in a glass case that is a small lift of its
// own. At either stop he nods three times, the doors fly open and he whirls round
// with his cane straight out. The cane passes over whoever crouches.
const NODS = [.4, .85, 1.3], NOD = .36, OPEN = 1.7, OUT = 2, SPIN = 1.05, DONE = OUT + SPIN, SHUT = 3.45, LEAVE = 3.65, STOP = 4.65; // seconds from arriving
const HAND = .52, REACH = 2.55, CANE = 1.08; // from his middle; the cane's height over the stop
export function boyAt(t) {
  const n = Math.floor(t / STOP), s = t - n * STOP, from = CASE.stops[n % 2], to = CASE.stops[(n + 1) % 2];
  const ride = smooth((s - LEAVE) / (STOP - LEAVE)), up = from + (to - from) * ride;
  const turn = smooth((s - OUT) / SPIN) * TAU * 2, long = along(s, [[0, 0], [OUT - .12, 0], [OUT, 1], [DONE, 1], [DONE + .2, 0], [9, 0]]);
  const c = Math.cos(turn), tip = c * (HAND + (REACH - HAND) * long), a = Math.min(0, tip), b = Math.max(0, tip);
  return {
    x: CASE.x, up, s, turn, c, long, ride, tip,
    nod: NODS.reduce((k, at) => (s > at && s < at + NOD ? Math.sin((s - at) / NOD * Math.PI) : k), 0),
    awake: along(s, [[0, 0], [NODS[0], 0], [NODS[1], .6], [NODS[2], 1], [SHUT, 1], [LEAVE, 0], [9, 0]]),
    doors: along(s, [[0, 0], [OPEN, 0], [OPEN + .14, 1.12], [OPEN + .24, 1], [SHUT - .1, 1], [SHUT + .12, 0], [9, 0]]),
    lift: along(s, [[0, 0], [OPEN, 0], [OUT - .1, 1], [DONE + .1, 1], [DONE + .4, 0], [9, 0]]), // the cane, from upright to level
    dizzy: s > DONE && s < LEAVE ? 1 - (s - DONE) / (LEAVE - DONE) : 0,
    landing: s < .4 && n ? 1 - s / .4 : 0,
    safe: long < .5, vx: s > OUT && s < DONE ? -Math.sin(turn) * 14 : 0, vy: -2,
    parts: [{ x: CASE.x + (a + b) / 2, up: up + CANE - .13, w: Math.max(.5, b - a), h: .26 }],
  };
}
const RED = '#e0263a', GOLD = '#ffce4a', SKIN = '#ffcda6';
function cane(g, len) {
  // drawn along x from the hand; the hook is behind the hand
  g.lineJoin = 'round';
  const hook = [.0, 0, -.2, 0, -.33, -.05, -.38, -.17, -.3, -.28, -.18, -.27];
  line(g, '#5a2413', .13, ...hook); line(g, '#c8702f', .06, ...hook);
  // three tubes that slide out of one another
  const n = 3;
  for (let i = 0; i < n; i++) { const a = len * i / n, b = len * (i + 1) / n, r = .085 - i * .014; rect(g, i % 2 ? '#f6f0e2' : '#8f2a1c', a, -r, b - a, r * 2); rect(g, i % 2 ? '#ffffff' : '#e8573a', a, -r, b - a, r * .8); rect(g, GOLD, b - .05, -r - .02, .07, r * 2 + .04); }
  poly(g, '#3b4654', len, -.07, len + .1, -.03, len + .1, .03, len, .07);
}
function winder(g, t, fast) {
  const k = Math.cos(t * (fast ? 16 : 1.6));
  rect(g, '#a8680c', -.2, -.035, .24, .07);
  for (const d of [-1, 1]) { poly(g, d > 0 ? '#f0b024' : GOLD, -.2, 0, -.26, d * .24 * k, -.42, d * .26 * k, -.44, d * .06 * k); }
}
const arm = (g, c, sx, sy, ex, ey, hx, hy) => { line(g, shade(c, -.35), .2, sx, sy, ex, ey, hx, hy); line(g, c, .12, sx - .01, sy - .02, ex - .01, ey - .02, hx, hy); };
const glove = (g, x, y) => { poly(g, '#cfd6e2', x - .1, y - .09, x + .09, y - .1, x + .11, y + .08, x - .07, y + .11); poly(g, '#fff', x - .1, y - .09, x + .09, y - .1, x, y + .02, x - .08, y + .06); };
/** The arm with the cane: before the case while he faces us, behind him while he does not. */
function caneHand(g, s) {
  const hy = -(CANE - CASE.base), hx = s.c * HAND, side = s.c >= 0 ? 1 : -1;
  g.lineJoin = 'round';
  arm(g, RED, s.c * .24, -1.16, s.c * .42, -1.0 + .06 * (1 - s.lift), hx, hy);
  place(g, hx, hy, 1, () => cane(g, s.long ? (s.tip - hx) * side : .72 * (1 - .05 * s.lift)), side > 0 ? (1 - s.lift) * TAU / 4 : 0, side);
  glove(g, hx, hy);
}
function doll(g, s, t) {
  const front = s.c >= 0, w = Math.max(.32, Math.abs(s.c)), flip = front ? 1 : -1, dark = shade(RED, -.35);
  g.rotate(Math.sin(t * 17) * .1 * s.dizzy);
  // turntable he stands on
  rect(g, '#a8680c', -.55, -.02, 1.1, .1); rect(g, GOLD, -.55, -.02, 1.1, .035);
  const hy = -(CANE - CASE.base);
  g.lineJoin = 'round';
  if (!front) caneHand(g, s);
  g.save(); g.scale(w, 1);
  if (front) place(g, -.24, -.92, 1, () => winder(g, t, s.awake > .2));
  // legs, shoes
  for (const d of [-1, 1]) { poly(g, d < 0 ? '#2b3a6b' : '#1d2850', d * .04, -.62, d * .23, -.62, d * .2, -.08, d * .06, -.08); rect(g, GOLD, d < 0 ? -.215 : .185, -.6, .03, .5); poly(g, '#14121c', d * .03, 0, d * .05, -.12, d * .2, -.12, d * .28, -.03, d * .28, 0); }
  // jacket
  poly(g, dark, -.3, -1.24, .3, -1.24, .33, -.6, -.33, -.6); poly(g, RED, -.3, -1.24, .06, -1.24, .04, -.6, -.33, -.6); poly(g, shade(RED, .3), -.3, -1.24, -.18, -1.24, -.24, -.6, -.33, -.6);
  rect(g, GOLD, -.33, -.66, .66, .07);
  for (const d of [-1, 1]) { poly(g, GOLD, d * .2, -1.27, d * .38, -1.23, d * .38, -1.13, d * .2, -1.17); for (let i = 0; i < 3; i++) rect(g, '#f0b024', d * (.24 + i * .055) - .015, -1.15, .03, .07); }
  if (front) {
    for (const y of [-1.1, -.95, -.8]) { rect(g, GOLD, -.17, y, .34, .025); for (const x of [-.15, .15]) { g.save(); g.translate(x, y); poly(g, '#ffe88a', ...ring(6, .045)); g.restore(); } }
    rect(g, GOLD, -.16, -1.28, .32, .07);
  } else { rect(g, dark, -.015, -1.2, .03, .54); place(g, 0, -.92, 1, () => { const k = Math.cos(t * 16); for (const d of [-1, 1]) poly(g, d > 0 ? '#f0b024' : GOLD, 0, 0, d * .26 * k - .06, -.22, d * .26 * k + .06, -.02, d * .2 * k, .1); poly(g, '#a8680c', ...ring(6, .06)); }); }
  // the other arm: at his side, on his hat once the nodding is over
  const hold = s.lift;
  arm(g, RED, -.26, -1.16, -.46 - .1 * hold, -.96 - .3 * hold, -.4 + .14 * hold, -.72 - 1.1 * hold); glove(g, -.4 + .14 * hold, -.72 - 1.1 * hold);
  // the head
  const drop = s.nod * .17;
  place(g, 0, -1.27 + drop, 1, () => {
    g.scale(1, 1 - s.nod * .16);
    if (front) {
      for (const d of [-1, 1]) poly(g, '#e9a681', d * .27, -.3, d * .36, -.33, d * .35, -.17, d * .27, -.14);
      poly(g, '#e9a681', -.29, -.42, .29, -.42, .27, -.1, .14, 0, -.14, 0, -.27, -.1); poly(g, SKIN, -.29, -.42, .08, -.42, .05, 0, -.14, 0, -.27, -.1);
      poly(g, '#7a3b1c', -.3, -.44, .3, -.44, .31, -.28, .25, -.36, -.25, -.36, -.31, -.28);
      for (const d of [-1, 1]) { g.save(); g.translate(d * .19, -.14 + drop * .3); poly(g, '#ff7a7a', ...ring(7, .055)); g.restore(); }
      // a nutcracker's jaw
      const gape = s.long * .07; for (const d of [-1, 1]) line(g, '#8a4a30', .02, d * .09, -.12, d * .09, 0);
      rect(g, '#7a1020', -.085, -.1, .17, .035 + gape); rect(g, '#fff', -.085, -.1, .17, .02);
      const sleepy = 1 - s.awake; if (sleepy > .3) for (const d of [-1, 1]) line(g, '#4a2418', .03, d * .04, -.26, d * .1, -.235, d * .17, -.26);
      if (s.awake > .3) place(g, 0, -.25 + drop * .35, 1.25, () => eyes(g, [0, 0], s.awake));
    } else { poly(g, '#e9a681', -.27, -.4, .27, -.4, .2, 0, -.2, 0); poly(g, '#7a3b1c', -.3, -.44, .3, -.44, .29, -.14, .16, -.06, -.16, -.06, -.29, -.14); }
    // the pillbox hat
    poly(g, dark, -.27, -.42, .27, -.42, .24, -.66, -.24, -.66); poly(g, RED, -.27, -.42, .05, -.42, .04, -.66, -.24, -.66); poly(g, shade(RED, .35), -.24, -.66, .24, -.66, .16, -.71 - s.nod * .1, -.16, -.71 - s.nod * .1); rect(g, GOLD, -.275, -.47, .55, .06);
    if (front) line(g, '#2b1b12', .018, -.27, -.42, -.2, -.02, 0, .03, .2, -.02, .27, -.42);
  }, 0);
  g.restore();
  // what the tip has just drawn
  if (s.long > .9 && s.s < DONE) for (const [r, a, o] of [[REACH, .05, '99'], [REACH * .85, 0, '66'], [REACH * .7, -.04, '40']]) { g.strokeStyle = '#ffffff' + o; g.lineWidth = .07; g.beginPath(); g.ellipse(0, hy + a, r, .2, 0, s.turn - 1.5, s.turn - .15); g.stroke(); }
  if (s.dizzy > .15) for (let i = 0; i < 3; i++) { const a = t * 6 + i * TAU / 3; place(g, Math.cos(a) * .45, -2.02 + Math.sin(a) * .1, .09, () => poly(g, i ? '#fff3b0' : GOLD, 0, -1, .3, -.3, 1, 0, .3, .3, 0, 1, -.3, .3, -1, 0, -.3, -.3)); }
}
/** The rails on the wall, the case with its counterweight, and him. */
export function boy(g, s, t) {
  const { half: H, tall, base, top } = CASE, W = shade(BRASS, -.25), wood = '#7a3f2a';
  const jolt = s.landing * Math.abs(Math.sin(s.s * 24)) * .05;
  greyed(THINGS_GREY, () => {
    // cable and wheel are fixed to the wall: undo the ride
    const wall = s.up; g.save(); g.translate(0, wall);
    const spin = s.up * 1.6, wy = -top;
    line(g, '#3a3f48', .05, 0, wy, 0, -s.up - tall); const other = CASE.stops[1] - s.up;
    line(g, '#3a3f48', .05, 1.3, wy, 1.3, -other - 1.9);
    block(g, '#5f6b76', 1.15, -other - 1.9, .3, 1.1); rect(g, BRASS, 1.15, -other - 1.6, .3, .08); rect(g, BRASS, 1.15, -other - 1.1, .3, .08);
    for (const [x, r] of [[.1, .3], [1.1, .2]]) place(g, x, wy - .05, 1, () => { poly(g, W, ...ring(12, r)); poly(g, BRASS, ...ring(12, r * .8)); poly(g, '#5a4630', ...ring(12, r * .62)); for (let i = 0; i < 3; i++) place(g, 0, 0, 1, () => rect(g, BRASS, -r * .7, -.03, r * 1.4, .06), i * TAU / 6); poly(g, GOLD, ...ring(6, .07)); }, spin);
    line(g, '#3a3f48', .05, .1, wy - .35, 1.1, wy - .25);
    g.restore();
    // the back of the case
    rect(g, '#3a2430', -H + .06, -tall + .3, H * 2 - .12, tall - .5); poly(g, '#52323f', -H + .06, -tall + .3, H - .06, -tall + .3, .2, -base, -H + .06, -base);
    for (let x = -.7; x < .9; x += .35) line(g, '#5f3b49', .025, x, -tall + .3, x, -base);
  });
  place(g, 0, -base - jolt, 1, () => { doll(g, s, t); if (s.c >= 0 && !s.lift) caneHand(g, s); });
  greyed(THINGS_GREY, () => {
    // doors: glass in a brass frame, hinged at the outer posts
    for (const d of [-1, 1]) {
      const a = s.doors * 1.9, x0 = d * (H - .06), x1 = d * (H - .06 - Math.cos(a) * (H - .08)), sk = Math.sin(a) * .1, y0 = -tall + .36, y1 = -base;
      poly(g, '#cfe6ee2e', x0, y0, x1, y0 - sk, x1, y1 + sk, x0, y1); poly(g, '#ffffff3c', x0 + (x1 - x0) * .25, y0, x0 + (x1 - x0) * .5, y0, x0 + (x1 - x0) * .3, y1, x0 + (x1 - x0) * .05, y1);
      line(g, W, .07, x0, y0, x1, y0 - sk, x1, y1 + sk, x0, y1); line(g, shade(BRASS, .3), .025, x1, y0 - sk, x1, y1 + sk);
      g.save(); g.translate(x1 + (x0 - x1) * .14, (y0 + y1) / 2); poly(g, '#ffe88a', ...ring(6, .05)); g.restore();
    }
    // plinth, posts and cornice with a little dome
    block(g, wood, -H - .08, -base, H * 2 + .16, base); rect(g, BRASS, -H - .08, -base, H * 2 + .16, .06);
    for (const x of [-H, H - .1]) { rect(g, W, x, -tall + .3, .1, tall - base - .3); rect(g, shade(BRASS, .35), x, -tall + .3, .035, tall - base - .3); }
    block(g, wood, -H - .1, -tall + .12, H * 2 + .2, .24); rect(g, BRASS, -H - .14, -tall + .06, H * 2 + .28, .08);
    poly(g, wood, -H + .1, -tall + .06, -.4, -tall - .14, .4, -tall - .14, H - .1, -tall + .06); poly(g, shade(wood, .25), -H + .1, -tall + .06, -.4, -tall - .14, 0, -tall - .14, -.2, -tall + .06);
  });
  if (s.c >= 0 && s.lift) place(g, 0, -base - jolt, 1, () => caneHand(g, s), Math.sin(t * 17) * .1 * s.dizzy);
  // two lamps in the cornice: the way he is going next
  const next = s.up < 2.4 ? 0 : 1, lit = s.s > SHUT || s.nod > .3;
  for (const i of [0, 1]) { const x = -.18 + i * .36, y = -tall + .24, on = lit && i === next; poly(g, on ? '#ffe37a' : '#4a3520', ...(i ? [x - .1, y - .06, x + .1, y - .06, x, y + .08] : [x - .1, y + .06, x + .1, y + .06, x, y - .08])); }
}
const block = (g, c, x, y, w, h) => { rect(g, c, x, y, w, h); rect(g, shade(c, .25), x, y, w, .05); rect(g, shade(c, .15), x, y, .06, h); rect(g, shade(c, -.3), x + w - .07, y, .07, h); };

// ---- the hand that came off the statue: creeps along the floor on its
// fingertips, gathers itself and springs on to the column and off again
const TOP = COLUMN[1], MIDDLE = COLUMN[0] + COLUMN[2] / 2, LOOP = 9.4, A = 17.1, B = 15.3, C = 12.35;
const creep = (f, steps) => { const n = Math.min(1, Math.max(0, f)) * steps, i = Math.floor(n); return (i + smooth((n - i) / .7)) / steps; };
export const handAt = moving((t) => {
  const s = t % LOOP, put = (x, up, dir, more) => ({ x, up, dir, w: 1, h: .66, walk: x * 5.2, crouch: 0, drum: 0, air: 0, ...more });
  if (s < .9) return put(A, 0, -1, { drum: 1 });
  if (s < 2.2) return put(A + (B - A) * creep((s - .9) / 1.3, 4), 0, -1);
  if (s < 2.9) return put(B, 0, -1, { crouch: smooth((s - 2.2) / .5) });
  if (s < 3.5) { const f = (s - 2.9) / .6; return put(B + (MIDDLE - B) * f, TOP * f + 4 * 1.1 * f * (1 - f), -1, { air: 1, f }); }
  if (s < 4.5) return put(MIDDLE, TOP, -1, { drum: 1, crouch: Math.max(0, 1 - (s - 3.5) / .2) });
  if (s < 5) return put(MIDDLE, TOP, -1, { crouch: smooth((s - 4.5) / .4) });
  if (s < 5.5) { const f = (s - 5) / .5; return put(MIDDLE + (C - MIDDLE) * f, TOP * (1 - f * f) + 4 * .4 * f * (1 - f), -1, { air: 1, f }); }
  if (s < 6.2) return put(C, 0, s < 5.85 ? -1 : 1, { crouch: Math.max(0, 1 - (s - 5.5) / .25) });
  if (s < 7.5) return put(C + 2.35 * creep((s - 6.2) / 1.3, 5), 0, 1);
  if (s < 7.9) return put(C + 2.35, 0, 1, { drum: 1 });
  return put(C + 2.35 + (A - C - 2.35) * creep((s - 7.9) / 1.3, 5), 0, 1);
});
export function hand(g, s, t) {
  const L = '#f6e2c4', M = '#d8bd9c', D = '#86685c', NAIL = '#e8203c';
  g.scale(s.dir, 1); g.lineJoin = g.lineCap = 'round';
  const down = s.crouch * .16, by = -.42 + down + (s.air ? -.02 : Math.abs(Math.sin(s.walk)) * -.05), tilt = s.air ? (s.f - .5) * .9 : -s.crouch * .16;
  if (s.air) for (const [y, l] of [[-.55, .5], [-.35, .8], [-.15, .5]]) line(g, '#ffffff80', .045, -.65, y, -.65 - l, y + (s.f - .4) * 1.1);
  if (s.crouch > .3 && !s.air) g.translate(Math.sin(t * 60) * .025 * s.crouch, 0);
  g.translate(0, by); g.rotate(tilt);
  const floor = -by;
  // a finger: from the knuckle over its joint to the tip. far ones first and darker
  const finger = (kx, ky, i, reach, far) => {
    const a = s.walk * 2 + i * 1.7, step = s.air ? 0 : Math.sin(a), up = s.air ? 0 : Math.max(0, Math.cos(a)) * .1 * (s.drum || s.crouch ? 0 : 1);
    const tap = s.drum ? Math.max(0, Math.sin(t * 11 - i * .9)) * .2 : 0;
    const moves = s.drum || s.crouch ? 0 : 1;
    const tx = s.air ? reach + .16 : reach + step * .08 * moves, ty = s.air ? .1 + i * .03 : floor - .08 - up - tap, jx = (kx + tx) / 2 + .1, jy = Math.min(ky, ty) - .1 - tap * .4 + down * .4;
    const c = far ? M : L;
    line(g, D, .2, kx, ky, jx, jy, tx, ty); line(g, c, .145, kx, ky - .01, jx, jy - .01, tx, ty - .01);
    poly(g, D, jx - .05, jy + .02, jx + .06, jy - .02, jx + .03, jy + .05);
    line(g, NAIL, .1, tx + .03, ty - .09, tx + .06, ty - .01); line(g, '#ff8a96', .03, tx + .03, ty - .1, tx + .05, ty - .05);
  };
  finger(.2, -.04, 0, .3, true); finger(.26, -.06, 1, .52, true);
  // wrist, broken off, with the iron that held it
  line(g, '#6b4630', .05, -.52, -.2, -.74, -.32, -.72, -.42); line(g, '#6b4630', .04, -.52, -.1, -.68, -.12);
  poly(g, D, -.2, -.24, -.5, -.36, -.56, -.24, -.5, -.18, -.6, -.08, -.5, 0, -.2, .14); poly(g, M, -.2, -.24, -.5, -.36, -.56, -.24, -.5, -.18, -.55, -.12, -.2, -.02); poly(g, '#c79a8a', -.5, -.36, -.56, -.24, -.5, -.18, -.6, -.08, -.5, 0, -.45, -.1, -.43, -.24);
  // the back of the hand
  poly(g, D, -.3, -.24, -.05, -.32, .2, -.26, .36, -.1, .34, .08, .1, .16, -.24, .14); poly(g, L, -.3, -.24, -.05, -.32, .2, -.26, .36, -.1, .12, .02, -.26, .02); poly(g, M, -.26, .02, .12, .02, .36, -.1, .34, .08, .1, .12, -.24, .1);
  line(g, D, .02, -.3, -.12, -.22, -.06, -.24, .02, -.16, .08);
  finger(.3, .0, 2, .62, false); finger(.14, .06, 3, .4, false);
  // thumb, trailing, and a ring on the last finger
  { const a = s.walk * 2 + 4, tx = -.12 + (s.air || s.drum ? 0 : Math.sin(a) * .07), ty = s.air ? .2 : floor - .09; line(g, D, .21, -.16, .06, -.28, .16, tx, ty); line(g, L, .15, -.16, .05, -.28, .15, tx, ty - .01); line(g, NAIL, .1, tx + .02, ty - .08, tx + .05, ty); }
  place(g, .22, .06, 1, () => { line(g, '#c78a14', .07, -.08, .03, .08, .09); line(g, GOLD, .035, -.08, .02, .08, .08); poly(g, '#3fd0ff', ...ring(6, .055)); });
  place(g, .04, -.13, 1.35, () => eyes(g, [0, 0], 1));
}

// ---- a pair of vases. Each totters off its bracket, breaks, and puts itself together again
const REST = 2.3, TOTTER = 1, FALL = Math.sqrt((VASES[0].up - VASES[0].over) / 14), LIE = 1, MEND = .9, ROUND = 6.2, LEAN = .62;
const SIZE = 1.25;
export const vaseAt = ({ x, up, way, over, offset }) => (t) => {
  const s = (t + offset) % ROUND, put = (px, pup, more) => ({ x: px, up: pup, w: .86, h: 1.12, safe: true, awake: 0, tilt: 0, broken: 0, way, dx: x - px, dup: up - pup, ...more });
  if (s < REST) return put(x, up);
  if (s < REST + TOTTER) { const f = (s - REST) / TOTTER, k = smooth((f - .15) / .85); return put(x + way * LEAN * k, up, { awake: Math.min(1, f * 3), tilt: Math.sin(f * 21) * .2 * (.4 + f) + way * .25 * smooth((f - .75) / .25) }); }
  const f = s - REST - TOTTER, fx = x + way * LEAN;
  if (f < FALL) return put(fx, up - 14 * f * f, { safe: false, awake: 1, falling: f / FALL, tilt: way * (.25 + f * .6), vy: 28 * f });
  const b = f - FALL;
  if (b < LIE) return put(fx, over, { safe: b > .1, broken: Math.min(1, b / .32), hop: b < .32 ? Math.sin(b / .32 * Math.PI) : 0, since: b, vy: 6 });
  if (b < LIE + MEND) return put(fx, over, { broken: 1, mend: (b - LIE) / MEND });
  return put(x, up, { landed: Math.max(0, 1 - (b - LIE - MEND) / .3) });
};
const WHITE = '#d6e5fd', SOFT = '#a3b8e2', BLUE = '#2456d6';
// its pieces: colour, outline, where each lies when broken, and its brushwork
const PIECES = [
  [WHITE, [-.22, -.95, .22, -.95, .13, -.76, -.13, -.76], [-.75, 1.4], (g) => { rect(g, BLUE, -.2, -.93, .4, .05); poly(g, SOFT, .08, -.95, .22, -.95, .13, -.76, .06, -.76); }],
  [WHITE, [-.13, -.76, .02, -.76, -.04, -.5, -.39, -.52], [-.42, .5], (g) => poly(g, BLUE, -.12, -.7, .0, -.7, -.01, -.65, -.17, -.65)],
  [SOFT, [.02, -.76, .13, -.76, .39, -.52, -.04, -.5], [.4, -.6], (g) => poly(g, '#1a3f9f', 0, -.7, .16, -.7, .21, -.65, 0, -.65)],
  [WHITE, [-.39, -.52, -.04, -.5, .02, -.25, -.3, -.2], [-.12, -1.2], (g) => { line(g, BLUE, .035, -.33, -.4, -.24, -.33, -.27, -.25); line(g, BLUE, .035, -.2, -.24, -.14, -.31, -.06, -.27); }],
  [SOFT, [-.04, -.5, .39, -.52, .3, -.2, .02, -.25], [.72, 1.9], (g) => { line(g, '#1a3f9f', .035, .33, -.42, .24, -.34, .28, -.25); line(g, '#1a3f9f', .035, .06, -.27, .14, -.31, .2, -.24); }],
  [WHITE, [-.3, -.2, .02, -.25, .3, -.2, .2, 0, -.2, 0], [.16, .3], (g) => { poly(g, SOFT, .06, -.24, .3, -.2, .2, 0, .06, 0); rect(g, BLUE, -.21, -.07, .42, .045); }],
];
export function vase(g, s, t) {
  const m = s.mend ?? 0;
  if (s.falling) for (const d of [-.3, 0, .3]) line(g, '#ffffff90', .05, d, -1.3, d, -1.3 - s.falling * (.9 - Math.abs(d)));
  if (s.since < .3) { const k = s.since / .3; for (const d of [-1, -.55, .55, 1]) line(g, '#fff', .05 * (1 - k) + .01, d * (.3 + k * .4), -.1 - (1.1 - Math.abs(d)) * k * .5, d * (.5 + k * .6), -.15 - (1.1 - Math.abs(d)) * k); }
  if (s.landed) g.scale(1 + .08 * Math.sin(s.landed * 12) * s.landed, 1 - .08 * Math.sin(s.landed * 12) * s.landed);
  g.rotate(s.tilt); g.scale(SIZE, SIZE);
  PIECES.forEach(([color, pts, [far, spin], paint], i) => {
    const cx = pts.reduce((a, v, j) => (j % 2 ? a : a + v), 0) / (pts.length / 2), cy = pts.reduce((a, v, j) => (j % 2 ? a + v : a), 0) / (pts.length / 2);
    // broken: thrown out in a hop to lie flat. mending: one after another in a curl, up to the bracket
    const k = s.broken, back = smooth(m * 1.7 - i * .13), lx = cx + (far - cx) * k, ly = cy + (-.1 - cy) * k - (s.hop ?? 0) * (.35 + (i % 3) * .2);
    const rattle = s.since > .75 || (m && !back) ? Math.sin(t * 50 + i) * .04 : 0;
    const x = lx + (cx + s.dx / SIZE - lx) * back + Math.sin(back * Math.PI) * .35 * (i % 2 ? 1 : -1), y = ly + (cy - s.dup / SIZE - ly) * back;
    place(g, x, y + rattle * .4, 1, () => { g.translate(-cx, -cy); poly(g, shade(color, -.45), ...pts.map((v, j) => (j % 2 ? cy + (v - cy) * 1.1 : cx + (v - cx) * 1.1))); poly(g, color, ...pts); paint(g); }, spin * k * (1 - back) + rattle + back * (1 - back) * 12);
  });
  // the gold it has been mended with so many times
  if (!s.broken) { for (const c of [[-.13, -.76, .02, -.76, -.04, -.5, -.39, -.52], [-.04, -.5, .39, -.52], [-.04, -.5, .02, -.25, -.3, -.2], [.02, -.25, .3, -.2]]) line(g, '#f0b024', .022, ...c); if (s.awake) place(g, 0, -.47, 1.25, () => eyes(g, [0, 0], s.awake)); }
}

// ---- the flying lizard of bones, torn off its wire, circles the topmost shelf. It is a
// solid: x along its body to the beak, y down, z to its right. It is turned in space and
// drawn bone by bone, those farther away first, each face as light as it faces the lamp
const FLIGHT = { x: 16.75, up: 8.85, rx: 2.05, ry: 1.75, period: 4.6 };
const ABOVE = .34, NEARER = .22, SUN = [-.42, -.72, .55]; // the eye looks down a little; how much what is near grows
/** Turns a point of the lizard: `roll` lowers its right side, `pitch` lifts the beak, `yaw` leads it to the eye. */
function turner({ roll, pitch, yaw }) {
  const [cr, sr, cp, sp, cy, sy, ca, sa] = [roll, pitch, yaw, ABOVE].flatMap((a) => [Math.cos(a), Math.sin(a)]);
  return ([x, y, z]) => {
    const y1 = y * cr + z * sr, z1 = z * cr - y * sr, x2 = x * cp + y1 * sp, y2 = y1 * cp - x * sp, x3 = x2 * cy - z1 * sy, z3 = x2 * sy + z1 * cy;
    return [x3, y2 * ca + z3 * sa, z3 * ca - y2 * sa];
  };
}
const seen = ([x, y, z]) => { const k = 1 / (1 - z * NEARER); return [x * k, y * k]; };
/** A point of the wing: `out` along it from the shoulder, `x` along the body. The hand bends at the wrist. */
const WRIST = .52, SHOULDER = [.13, -.07, .1];
const onWing = ({ arm, tip }, side, x, out) => {
  const a = Math.min(out, WRIST), b = Math.max(0, out - WRIST);
  return [x, SHOULDER[1] - Math.sin(arm) * a - Math.sin(tip) * b, side * (SHOULDER[2] + Math.cos(arm) * a + Math.cos(tip) * b)];
};
export const lizardAt = moving((t) => {
  const a = t / FLIGHT.period * TAU, x = FLIGHT.x + Math.cos(a) * FLIGHT.rx, up = FLIGHT.up + Math.sin(a) * FLIGHT.ry, end = Math.cos(a);
  // at the right end of its ring it comes round past the eye, at the left end away from it
  const pose = { yaw: a + TAU / 4 + Math.sin(a * 2) * .36, pitch: end * .4, roll: end * end * .3 };
  const s = { x, up, ...pose, arm: .2 + Math.sin(t * 7) * .6, tip: .1 + Math.sin(t * 7 - .9) * .85 }, put = turner(pose);
  const part = (p, r) => { const [px, py] = seen(put(p)); return { x: x + px, up: up - py, r }; };
  return { ...s, parts: [part([0, .05, 0], .32), part([.68, -.16, 0], .26), part(onWing(s, 1, .02, .55), .2), part(onWing(s, -1, .02, .55), .2)] };
});
const BONE = '#fff0c6', OLD = '#ecd097', EDGE = '#7d5830', SKIN_A = '#f58a3e', SKIN_B = '#ffa552';
const less = (a, b) => a.map((v, i) => v - b[i]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const centre = (points) => [0, 1, 2].map((i) => points.reduce((q, p) => q + p[i], 0) / points.length);
/** Collects the pieces of a solid; `draw` paints them from the farthest to the nearest. */
function solid(put) {
  const pieces = [];
  // faces: [colour, points, both sides are seen, 'plain' also without light]. inside: a point behind every face
  const piece = (faces, { inside, edge = .05, lift = 0 } = {}) => {
    const core = inside && put(inside), shown = [], all = [];
    for (const [color, points, both] of faces) {
      const far = points.map(put), mid = centre(far); all.push(mid);
      let n = unit(cross(less(far[1], far[0]), less(far[2], far[0])));
      const eye = less([0, 0, 1 / NEARER], mid);
      if (dot(n, both ? eye : less(mid, core)) < 0) n = n.map((v) => -v);
      if (dot(n, eye) <= 0) continue;
      const l = dot(n, SUN), k = l < 0 ? l * .25 - .26 : l * .42 - .26;
      shown.push([both === 'plain' ? color : shade(color, Math.round(k * 20) / 20), far.flatMap(seen)]);
    }
    pieces.push({ z: centre(all)[2] + lift, shown, edge });
  };
  /** Rings of [centre, half height, half width] along the body, joined into one skin. */
  const loft = (color, rings, more) => {
    const N = 6, at = rings.map(([[x, y, z], h, w]) => Array.from({ length: N }, (_, i) => { const a = (i + .5) / N * TAU; return [x, y + Math.sin(a) * h, z + Math.cos(a) * w]; }));
    const faces = [[color, at[0]], [color, at.at(-1)]];
    for (let n = 1; n < at.length; n++) for (let i = 0; i < N; i++) { const j = (i + 1) % N; faces.push([color, [at[n - 1][i], at[n - 1][j], at[n][j], at[n][i]]]); }
    piece(faces, { inside: centre(rings.map(([c]) => c)), ...more });
  };
  /** A bone from a to b, r0 thick at a and r1 at b. */
  const bone = (color, a, b, r0, r1 = r0, more) => {
    const d = unit(less(b, a)), u = unit(cross(d, Math.abs(d[1]) < .8 ? [0, 1, 0] : [1, 0, 0])), v = cross(d, u), N = 5;
    const end = (c, r) => Array.from({ length: N }, (_, i) => { const w = i / N * TAU; return c.map((q, k) => q + (u[k] * Math.cos(w) + v[k] * Math.sin(w)) * r); }), p = end(a, r0), q = end(b, r1);
    piece([[color, p], [color, q], ...p.map((_, i) => [color, [p[i], p[(i + 1) % N], q[(i + 1) % N], q[i]]])], { inside: centre([a, b]), ...more });
  };
  const draw = (g) => {
    g.lineJoin = g.lineCap = 'round';
    for (const { shown, edge } of pieces.sort((a, b) => a.z - b.z)) {
      if (edge) for (const [, p] of shown) line(g, EDGE, edge, ...p, p[0], p[1]);
      for (const [c, p] of shown) { poly(g, c, ...p); line(g, c, .008, ...p, p[0], p[1]); }
    }
  };
  return { piece, loft, bone, draw };
}
export function lizard(g, s, t) {
  const put = turner(s), { piece, loft, bone, draw } = solid(put);
  // the torn wire
  const wire = [[0, -.1, 0], [-.08, -.45, 0], [-.3 + Math.sin(t * 5) * .06, -.72, .05], [-.6 + Math.sin(t * 5 - .8) * .12, -.8, .1]];
  line(g, '#aeb8c4', .035, ...wire.flatMap((p) => seen(put(p))));
  // spine, tail with its blade, ribs, breastbone, legs
  const spine = [[-.34, .04, 0], [-.18, -.02, 0], [0, -.05, 0], [.18, -.07, 0], [.34, -.11, 0], [.46, -.2, 0]], sway = Math.sin(t * 7 - 1.5) * .07;
  for (let i = 1; i < spine.length; i++) bone(i % 2 ? BONE : OLD, spine[i - 1], spine[i], .068, .05);
  bone(OLD, [-.34, .04, 0], [-.62, .07 + sway * .4, 0], .05, .035); bone(BONE, [-.62, .07 + sway * .4, 0], [-.88, .02 + sway, 0], .035, .025);
  { const y = .02 + sway, tail = [[-.84, y, 0], [-1, y - .15, 0], [-1.16, y, 0], [-1, y + .15, 0]]; piece([1, -1].flatMap((d) => tail.map((p, i) => [OLD, [p, tail[(i + 1) % 4], [-1, y, d * .05]]])), { inside: [-1, y, 0] }); }
  bone(OLD, [-.12, .27, 0], [.22, .22, 0], .035);
  for (const d of [-1, 1]) {
    for (let i = 0; i < 4; i++) { const x = -.14 + i * .11, w = .19 - Math.abs(i - 1.8) * .02; bone(i % 2 ? OLD : BONE, [x, -.03, d * .03], [x + .03, .11, d * w], .026, .026, { edge: .03 }); bone(i % 2 ? OLD : BONE, [x + .03, .11, d * w], [x + .01, .26, d * .03], .026, .02, { edge: .03 }); }
    bone(BONE, [-.3, .06, d * .07], [-.44, .27, d * .13], .04, .032); bone(OLD, [-.44, .27, d * .13], [-.68, .25, d * .12], .032, .02);
    for (const k of [-.05, .05]) bone(BONE, [-.68, .25, d * .12], [-.8, .29, d * .12 + k], .018, .008);
  }
  // wings: skin between the fingers, torn here and there, and the bones over it
  for (const d of [-1, 1]) {
    const w = (x, out) => onWing(s, d, x, out), elbow = w(.0, .26), wrist = w(.24, WRIST), tip = w(-.3, 1.28), long = w(-.36, .92), mid = w(-.4, .52), hip = [-.3, .03, d * .06], root = w(.13, 0);
    const skin = (color, points, tear) => piece([[color, points, true], ...(tear ? [['#6b301c', tear, true]] : [])], { edge: .03 });
    skin(SKIN_A, [wrist, tip, w(-.22, 1), long], [w(-.1, .84), w(-.19, .92), w(-.14, .79)]); skin(SKIN_B, [wrist, long, w(-.28, .72), mid]); skin(SKIN_A, [wrist, mid, elbow]); skin(SKIN_B, [root, elbow, mid, w(-.26, .26), hip], [w(-.14, .28), w(-.24, .33), w(-.2, .21)]);
    bone(BONE, root, elbow, .055, .042, { lift: .03 }); bone(BONE, elbow, wrist, .045, .04, { lift: .03 }); bone(BONE, wrist, tip, .042, .015, { lift: .03 });
    bone(OLD, wrist, long, .024, .012, { lift: .02 }); bone(OLD, wrist, mid, .024, .012, { lift: .02 }); bone(BONE, wrist, w(.36, .5), .026, .006, { lift: .04 });
  }
  // the skull with its crest, and a beak that snaps
  const gape = .1 + Math.max(0, Math.sin(t * 9)) * .3, jaw = (x, y, z) => [.5 + x * Math.cos(gape) - y * Math.sin(gape), -.1 + x * Math.sin(gape) + y * Math.cos(gape), z];
  bone(OLD, [.56, -.3, 0], [.08, -.62, 0], .095, .02);
  loft(OLD, [[jaw(-.04, .02, 0), .045, .1], [jaw(.2, .03, 0), .04, .075], [jaw(.62, 0, 0), .012, .012]]);
  loft(BONE, [[[.4, -.22, 0], .09, .09], [[.54, -.24, 0], .16, .17], [[.7, -.19, 0], .11, .11], [[1.24, -.08, 0], .015, .015]], { lift: .05 });
  for (const d of [-1, 1]) {
    for (let i = 0; i < 4; i++) { const x = .76 + i * .1, z = d * (.08 - i * .017), y = -.115 + i * .012; piece([['#ffffff', [[x - .035, y, z], [x + .035, y, z], [x, y + .1, z]], 'plain']], { edge: .025, lift: .06 }); }
    // an eye on either cheek, turned forward so that both are seen from in front
    const c = [.62, -.24, d * .155], along = unit([.8, .04, -d * .6]), out = unit([.6, -.12, d * .8]), at = (u, v, o = 0) => c.map((q, k) => q + along[k] * u + (k === 1 ? v : 0) + out[k] * o);
    const [px, py] = seen(put(c)), look = gaze(g, px, py), lead = put(along)[0], m = [Math.max(-1, Math.min(1, look[0] * lead * 1.5)) * .04, look[1] * .03];
    if (dot(put(out), less([0, 0, 1 / NEARER], put(c))) <= 0) continue;
    const flat = (color, o, [dx, dy], ...pts) => [color, pts.map(([u, v]) => at(u + dx, v + dy, o)), 'plain'];
    piece([
      flat('#ffffff', .01, [0, 0], [-.13, -.1], [.13, -.01], [.1, .1], [-.09, .1]),
      flat('#c3152b', .012, m, [-.045, -.045], [.045, -.045], [.045, .055], [-.045, .055]),
      flat('#1a1018', .02, [0, 0], [-.17, -.17], [.17, -.06], [.16, .01], [-.16, -.09]),
    ], { edge: 0, lift: .2 });
  }
  draw(g);
}
