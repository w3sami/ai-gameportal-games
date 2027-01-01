// lift-first: what moves there, when and where, and how it looks
import { eyes, gaze, greyed, line, place, poly, rect, ring, shade } from '../props.js';
import { COLUMN, TAU, moving, smooth } from '../rooms/lift-first-plan.js';

const GOLD = '#ffce4a';

// ---- the hand that came off the statue: creeps along the floor on its
// fingertips, gathers itself and springs on to the column and off again
const TOP = COLUMN[1], MIDDLE = COLUMN[0] + COLUMN[2] / 2, LOOP = 9.4, A = 17.1, B = 15.3, C = 12.35;
const creep = (f, steps) => { const n = Math.min(1, Math.max(0, f)) * steps, i = Math.floor(n); return (i + smooth((n - i) / .7)) / steps; };
const put = (x, up, dir, more) => { const { air = 0, crouch = 0 } = more ?? {}; return { x, up, dir, parts: [{ x: x + .07 * dir, up: up + air * .2, w: 1.28, h: air ? .66 : .8 - crouch * .16 }], walk: x * 5.2, crouch, drum: 0, air, ...more }; };
const handAt = (t) => {
  const s = t % LOOP;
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
};
// It is afraid of a burning match: while he is in the room with one it runs to the corner on the
// right and trembles there, harmless and dimmed. Without the match it gathers itself, still
// harmless, and creeps back to where its round begins
const CORNER = 19.2, DROP = .45, CALM = 1, BACK = .9; // DROP: seconds to come down; CALM: to gather itself; BACK: to creep back
/** speed: tiles a second to the corner. Gives react(mind, him, t) and at(t, mind). The mind: `fled` is when
 *  it took fright and `from` where it was then, `calm` when the match was gone. */
export const shyHand = (speed) => {
  const runs = ([x, up]) => Math.max((CORNER - x) / speed, up > 0 ? DROP : .01);
  const spot = (t, mind) => {
    if (!mind) return handAt(t);
    if (mind.from) {
      const [x, up] = mind.from, s = t - mind.fled, f = s / runs(mind.from), k = s / DROP;
      if (f >= 1) return put(CORNER, 0, -1, { crouch: .8, afraid: 1, safe: true });
      return put(x + (CORNER - x) * f, up > 0 && k < 1 ? up * (1 - k * k) + k * (1 - k) : 0, 1, { afraid: 1, safe: true, ...(up > 0 && k < 1 ? { air: 1, f: k } : {}) });
    }
    const s = t - mind.calm;
    if (s < CALM) return put(CORNER, 0, -1, { drum: 1, afraid: 1 - smooth(s / CALM), safe: true });
    if (s < CALM + BACK) return put(CORNER + (A - CORNER) * creep((s - CALM) / BACK, 4), 0, -1);
    return handAt(s - CALM - BACK);
  };
  const react = (mind, him, t) => {
    if (him.done.has('flame') && him.x > 0 && him.x < 20) { if (mind?.from) return mind; const { x, up } = spot(t, mind); return { fled: t, from: [x, up] }; }
    return mind?.from && t - mind.fled >= runs(mind.from) ? { calm: t } : mind;
  };
  return { react, at: (t, mind) => moving((q) => spot(q, mind))(t) };
};
export const hand = (g, s, t) => greyed(DIM * (s.afraid ?? 0), () => drawHand(g, s, t));
function drawHand(g, s, t) {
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

// ---- a pair of vases. Each goes down from its bracket by every level there is, one jump at a
// time: whole, it stands still until he is near, then waddles to the edge, jumps, breaks on
// the next level and puts itself together there. From the floor its pieces vanish, and turn up
// in a heap on the bracket. Whole it kills wherever it is, and its eyes are open; its pieces
// are harmless and dimmed
const TOTTER = 1, LIE = .7, MEND = .6, GONE = .25, PULL = 14, SIZE = 1.25; // seconds; tiles a second squared, halved
// its belly, its foot and its neck, one over another
const whole = (x, up, tilt) => [[.6, .47], [.32, .34], [1.05, .22]].map(([high, r]) => ({ x: x + Math.sin(tilt) * high, up: up + Math.cos(tilt) * high, r }));
/** stops: [height, where it lands, the edge it leaves by] from the bracket to the floor; near: from
 *  where to where he stirs it; wait: seconds from that to its jump. Gives react(mind, him, t) and at(t, mind). */
export const vaseRound = (stops, near, wait) => {
  const [home, x0] = stops[0], last = stops.length - 1;
  const jumps = stops.slice(1).map(([up, to], i) => { const high = .25 + .18 * Math.abs(to - stops[i][2]), rise = Math.sqrt(high / PULL); return { high, rise, long: rise + Math.sqrt((stops[i][0] + high - up) / PULL) }; });
  const round = TOTTER + jumps.reduce((a, j) => a + j.long, 0) + (LIE + MEND + wait) * (last - 1) + LIE + GONE * 2 + MEND;
  // the moments of the round at which it is whole and still, one on each level but the floor
  const holds = [0]; for (let i = 1; i < last; i++) holds.push(holds[i - 1] + (i > 1 ? wait : TOTTER) + jumps[i - 1].long + LIE + MEND);
  const legs = holds.map((from) => ({ from: from + 1e-6 })); // a hair past the mending, so that rounding never leaves it in pieces
  legs.forEach((leg, i) => { leg.next = legs[i + 1]; });
  // The mind: `since` is when the round began, as if it had never stood still. `leg` is the jump
  // it is at, `still` that it waits for him before it. No mind: it waits on the bracket
  const react = (mind, him, t) => {
    const there = him.x > near[0] && him.x < near[1] && him.up > -.3 && him.up < 11;
    if (!mind || (!mind.still && t - mind.since >= round)) return there ? { since: t, leg: legs[0] } : undefined;
    const { leg, still } = mind, next = !still && leg.next && t - mind.since >= leg.next.from ? leg.next : null;
    if (!still && !next) return mind;
    const on = next ?? leg; return there ? { since: t - on.from, leg: on } : { since: t - on.from, leg: on, still: true };
  };
  const at = (t, mind) => {
    let s = !mind ? round : mind.still ? mind.leg.from : t - mind.since;
    const put = (x, up, more) => ({ x, up, parts: whole(x, up, more?.tilt ?? 0), safe: !!more?.broken, tilt: 0, broken: 0, ...more });
    if (s >= round) return put(x0, home);
    for (let i = 0; i <= last; i++) {
      const [up, x, edge] = stops[i], stand = i ? wait : TOTTER;
      if (i) {
        if (s < LIE) return put(x, up, { broken: Math.max(.01, Math.min(1, s / .32)), hop: s < .32 ? Math.sin(s / .32 * Math.PI) : 0, since: s });
        s -= LIE;
        if (i === last) {
          if (s < GONE) return put(x, up, { broken: 1, gone: s / GONE });
          s -= GONE; return put(x0, home, { broken: 1, heap: HEAP, gone: Math.max(0, 1 - s / GONE), mend: Math.max(0, Math.min(1, (s - GONE) / MEND)) });
        }
        if (s < MEND) return put(x, up, { broken: 1, mend: s / MEND });
        s -= MEND;
      }
      const way = Math.sign(edge - x);
      if (s < stand) { const f = s / stand, k = smooth((f - .15) / .85); return put(x + (edge - x) * k, up, { landed: mind.still ? 0 : Math.max(0, 1 - s / .25), tilt: Math.sin(f * 21) * .2 * Math.min(1, f * 4) * (.6 + f * .4) + way * .25 * smooth((f - .75) / .25) }); }
      s -= stand;
      const { high, rise, long } = jumps[i], to = stops[i + 1][1], f = s / long, fall = s - rise;
      if (f < 1) return put(edge + (to - edge) * f, up + high - PULL * fall * fall, { falling: Math.max(0, fall / (long - rise)), tilt: way * (.25 + f * .6), vx: (to - edge) / long, vy: 2 * PULL * fall });
      s -= long;
    }
    return put(x0, home);
  };
  return { react, at };
};
const HEAP = .4; // how far its pieces lie on the narrow bracket, of what they do elsewhere
const DIM = .4; // of its pieces, as of what is greyed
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
  greyed(s.broken ? DIM : 0, () => PIECES.forEach(([color, pts, [far, spin], paint], i) => {
    const cx = pts.reduce((a, v, j) => (j % 2 ? a : a + v), 0) / (pts.length / 2), cy = pts.reduce((a, v, j) => (j % 2 ? a + v : a), 0) / (pts.length / 2);
    // broken: thrown out in a hop to lie flat. mending: one after another in a curl. gone: shrunk to nothing
    const k = s.broken, back = smooth(m * 1.7 - i * .13), lx = cx + (far * (s.heap ?? 1) - cx) * k, ly = cy + (-.1 - cy) * k - (s.hop ?? 0) * (.35 + (i % 3) * .2);
    const rattle = s.since > .75 || (m && !back) ? Math.sin(t * 50 + i) * .04 : 0;
    const x = lx + (cx - lx) * back + Math.sin(back * Math.PI) * .35 * (i % 2 ? 1 : -1), y = ly + (cy - ly) * back;
    place(g, x, y + rattle * .4, 1 - smooth((s.gone ?? 0) * 1.5 - i * .1), () => { g.translate(-cx, -cy); poly(g, shade(color, -.45), ...pts.map((v, j) => (j % 2 ? cy + (v - cy) * 1.1 : cx + (v - cx) * 1.1))); poly(g, color, ...pts); paint(g); }, spin * k * (1 - back) + rattle + back * (1 - back) * 12);
  }));
  // the gold it has been mended with so many times
  if (!s.broken) { for (const c of [[-.13, -.76, .02, -.76, -.04, -.5, -.39, -.52], [-.04, -.5, .39, -.52], [-.04, -.5, .02, -.25, -.3, -.2], [.02, -.25, .3, -.2]]) line(g, '#f0b024', .022, ...c); place(g, 0, -.47, 1.25, () => eyes(g, [0, 0], 1)); }
}

// ---- the flying lizard of bones, torn off its wire, circles the topmost shelf. It is a
// solid: x along its body to the beak, y down, z to its right. It is turned in space and
// drawn bone by bone, those farther away first, each face as light as it faces the lamp
const FLIGHT = { x: 16.75, up: 9.17, rx: 2.05, ry: 1.43, period: 4.6 };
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
  return { ...s, parts: [part([0, .05, 0], .32), part([-.32, .09, 0], .17), part([.62, -.2, 0], .27), part([.98, -.08, 0], .1), part([.3, -.48, 0], .1), ...[1, -1].flatMap((d) => [[.02, .3, .16], [0, .58, .21], [-.12, .86, .17], [-.22, 1.1, .1]].map(([u, out, r]) => part(onWing(s, d, u, out), r)))] };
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
