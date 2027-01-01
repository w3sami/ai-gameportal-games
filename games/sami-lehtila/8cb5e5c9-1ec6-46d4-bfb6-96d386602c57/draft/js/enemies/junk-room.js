// junk room: what moves there, when and where, and how it looks
import { along } from '../motion.js';
import { THINGS_GREY, eyes, greyed, line, place, poly, rect, ring, rnd, shade } from '../props.js';
import { FRIDGE, MATTRESS, PIPE, blowing, clamp, moving, smooth } from '../rooms/junk-room-plan.js';

const TAU = Math.PI * 2;
const disc = (g, color, x, y, r, n = 10, from = 0) => poly(g, color, ...ring(n, r, from).map((v, i) => v + (i % 2 ? y : x)));

// ---- the fridge on the heap's brow: rattles, throws its door open and blows cold to
// the left. Below the brow and on the fridge the cold does not reach
const RATTLE = .9, FLING = .14, CLOSE = .35, COLD = { long: 3.5, low: .08, high: 1.75 };
/** rest: seconds shut; blow: seconds of cold. */
export const fridgeAt = (rest, blow) => (t) => {
  const { x, w, up } = FRIDGE, s = t % (rest + RATTLE + FLING + blow + CLOSE), a = rest + RATTLE, z = a + FLING + blow;
  const open = s < a ? 0 : s < z ? smooth((s - a) / FLING) : 1 - smooth((s - z) / CLOSE), k = s < a ? 0 : clamp((s - a) / .3) * (1 - clamp((s - z) / .2));
  const long = Math.max(.1, COLD.long * k);
  return { x: x + w / 2, up, parts: [{ x: x - long / 2 + .1, up: up + COLD.low, w: long, h: COLD.high - COLD.low }], k, open, shake: s < rest ? 0 : s < a ? smooth((s - rest) / .5) : 0, s: s - a, safe: k < .3, vx: -9 };
};
export function fridge(g, h, t) {
  const { w, h: high } = FRIDGE, body = '#38b6c9', lit = '#8fe9f2', dark = '#1d7f95', split = 1.78;
  g.save(); g.translate(-w / 2 + Math.sin(t * 57) * .035 * h.shake, -Math.abs(Math.sin(t * 31)) * .05 * h.shake);
  for (const x of [.12, w - .3]) rect(g, '#26323c', x, -.1, .18, .1);
  poly(g, dark, 0, -.08, w, -.08, w, -high + .12, w - .12, -high, .12, -high, 0, -high + .12);
  // inside: shelves, a bone dry fish and a light
  rect(g, '#e9fbff', .1, -split + .06, w - .2, split - .22); rect(g, '#b5e6f2', w * .6, -split + .06, w * .4 - .1, split - .22);
  for (const y of [.65, 1.15]) rect(g, '#5fa9c0', .1, -y, w - .2, .06);
  poly(g, '#7fbf5a', .3, -.65, .62, -.65, .56, -.93, .36, -.93); poly(g, '#ffce4a', .85, -1.15, 1.25, -1.15, 1.25, -1.38);
  rect(g, '#ff8a8a', .8, -.42, .4, .26);
  for (let i = 0; i < 6; i++) poly(g, i % 2 ? '#ffffff' : '#a9e4ff', .12 + i * .21, -split + .06, .32 + i * .21, -split + .06, .22 + i * .21, -split + .34 + (i * 7 % 3) * .08);
  // the freezer above, where its eyes are
  poly(g, body, .04, -split - .04, w - .04, -split - .04, w - .04, -high + .12, w - .14, -high + .04, .14, -high + .04, .04, -high + .12); poly(g, lit, .04, -split - .04, .16, -split - .04, .24, -high + .04, .14, -high + .04, .04, -high + .12);
  rect(g, '#9c4a2c', 1.1, -split - .14, .3, .08);
  place(g, w / 2, -2.17, 2.35, () => eyes(g, [0, 0], .45 + .55 * Math.max(h.shake, h.open)));
  // the door swings on its right edge
  const a = h.open * 1.95, edge = w - .04 - Math.cos(a) * (w - .08), out = Math.sin(a) * .16, near = [edge, -.14 + out, edge, -split - out], far = [w - .04, -split, w - .04, -.14];
  poly(g, a > Math.PI / 2 ? '#d9f4fa' : body, ...near, ...far);
  if (a < Math.PI / 2) {
    const at = (f) => edge + (w - .04 - edge) * f;
    poly(g, lit, at(0), -.14 + out, at(0), -split - out, at(.09), -split - out * .9, at(.09), -.14 + out * .9); poly(g, '#eef5f8', at(.13), -1.5, at(.13), -.9, at(.2), -.9, at(.2), -1.5);
    poly(g, '#9c4a2c', at(.6), -.16, at(.95), -.16, at(.9), -.42, at(.7), -.34); poly(g, '#ffce4a', at(.5), -1.2, at(.66), -1.3, at(.72), -1.14, at(.56), -1.04); 
  } else line(g, '#7cc3d4', .05, edge - .06, -.5, w, -.5, w, -1.05, edge - .06, -1.05);
  g.restore();
  if (h.shake) for (const d of [-1, 1]) line(g, '#dff8ff', .05, d * (w / 2 + .12), -1.1, d * (w / 2 + .26 + .06 * Math.sin(t * 40)), -1.3);
  if (h.k <= 0) return;
  // the cold: lumps of white air with splinters of ice in it
  const x0 = -w / 2 + .2, long = COLD.long * h.k;
  for (let i = 0; i < 22; i++) {
    const f = (t * 1.9 + i / 22) % 1, y = -.42 - rnd(i) * 1.05, r = .24 + f * .2; if (f * COLD.long > long) continue;
    const x = x0 - f * (COLD.long - .3); disc(g, `rgba(120,205,240,${.75 * h.k})`, x, y + .06, r, 8, i); disc(g, `rgba(235,251,255,${.85 * h.k})`, x - .03, y - .03, r * .8, 8, i + 1);
  }
  for (let i = 0; i < 9; i++) {
    const f = (t * 2.7 + i / 9) % 1, x = x0 - f * (COLD.long - .1), y = -.3 - rnd(i + 40) * 1.3; if (f * COLD.long > long) continue;
    place(g, x, y, 1, () => { poly(g, '#3fb4ee', -.24, 0, .1, -.08, .16, 0, .1, .08); poly(g, '#ffffff', -.24, 0, .1, -.08, .1, 0); }, rnd(i) - .5);
  }
}

// ---- the bicycle rides on its own: from the left door to the mattress, which throws it
// back. Who is on the floor ahead of it makes it ride faster. It is a solid model, X
// forward, Y up and Z across it, and turns round towards us
const BIKE = { from: 3.3, to: 13.75, up: -.25, wheel: .44, base: .62, rear: .35 };
const CHASE = { sees: 7, high: 1.9, gain: 1.6, brake: 3 };
/** The way there and back at the time `s` of its own: which way, how far along and how far round. */
const lap = (s0, speed, turn) => {
  const { from, to } = BIKE, far = to - from, ride = far / speed, s = s0 % (2 * (ride + turn)), out = s < ride + turn, q = out ? s : s - ride - turn, f = clamp(q / ride);
  return { far, out, f, r: clamp((q - ride) / turn), x: out ? from + far * f : to - far * f };
};
/** What the bicycle knows. `began` is when its ride would have begun at an even pace, and `pace`
 *  how many times its own speed it goes. boost: the pace at its fastest. */
export const chasing = (speed, turn, boost) => (mind, him, t) => {
  const { sees, high, gain, brake } = CHASE;
  if (!mind) return { began: 0, now: { t, pace: 1 } };
  const dt = t - mind.now.t; if (dt <= 0) return mind;
  const { pace } = mind.now, { out, f, x } = lap(t - mind.began, speed, turn), ahead = (him.x - x) * (out ? 1 : -1);
  const after = f < 1 && him.x > 0 && him.x < 20 && him.up < high && ahead > 0 && ahead < sees, next = after ? Math.min(boost, pace + gain * dt) : Math.max(1, pace - brake * dt);
  return { began: mind.began - (pace - 1) * dt, now: { t, pace: next } };
};
/** How far towards us the bicycle has swerved at the share f of its way; it starts and ends straight. */
const swerve = (f, wide) => wide * smooth(Math.min(f, 1 - f) / .16) * Math.sin(f * TAU * 3);
/** speed: tiles a second; turn: seconds it takes to turn round; wide: tiles it swerves to either side. */
export const bikeAt = (speed, turn, wide) => (t0, mind) => moving((t) => {
  const { base, wheel } = BIKE, pace = mind?.now.pace ?? 1, rush = clamp(pace - 1), own = mind ? t - mind.began + (pace - 1) * (t - mind.now.t) : t, { far, out, f, r, x } = lap(own, speed, turn);
  const half = Math.PI * smooth(r), e = .004, side = (d) => swerve(clamp(f + d), wide), veer = Math.atan((side(e) - side(-e)) / (2 * e * far)), bend = clamp(.5 - (side(e) + side(-e) - 2 * side(0)) / e ** 2 / 700) - .5, way = out ? 1 : -1,
    yaw = out ? half + veer : Math.PI - half - veer, swing = Math.sin(half), pitch = BIKE.rear * swing + .13 * rush * (1 - swing), ahead = Math.cos(yaw), lift = Math.sin(pitch) * base * 2;
  // a point of the bicycle as `solid` below has it, but for the leaning and the depth
  const at = (u, y) => [x + ((u + base) * Math.cos(pitch) - (y - wheel) * Math.sin(pitch) - base) * ahead, BIKE.up + (u + base) * Math.sin(pitch) + (y - wheel) * Math.cos(pitch) + wheel];
  const ball = (u, y, r) => { const [bx, up] = at(u, y); return { x: bx, up, r }; }, [mx, mid] = at(-.05, .75);
  return { x, up: BIKE.up, parts: [ball(-base, wheel, wheel - .2 * swing), ball(base, wheel, wheel - .2 * swing), ball(.62, 1.24, .3), ball(.76, .84, .27), { x: mx, up: mid - .45, w: .3 + .65 * Math.abs(ahead), h: .95 }], yaw, pitch, z: side(0), lean: -way * bend * .6, steer: way * (.55 * Math.sin(half * 2) - bend), swing, roll: (out ? far * f : far * (1 + f)) / wheel, rush };
})(t0);
const EYE = { up: 1.5, away: 7 }, LIGHT = [-.35, .75, .55];
/** A space for the model: what is put in it is sorted by depth and then painted.
 *  turn(p) takes a point of the model to the room, depth towards us. */
function solid(turn) {
  const things = [];
  const flat = ([x, y, z]) => { const k = EYE.away / (EYE.away - z); return [x * k, -(EYE.up + (y - EYE.up) * k), k]; };
  const deep = (pts) => pts.reduce((sum, p) => sum + p[2], 0) / pts.length;
  return {
    // a flat face, lit by the way it looks; near: moves it forward in the order
    face(color, pts, near = 0) {
      const p = pts.map(turn), [a, b, c] = p, u = b.map((v, i) => v - a[i]), v = c.map((w, i) => w - a[i]);
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const long = Math.hypot(...n) || 1, side = n[2] < 0 ? -1 : 1;
      const k = n.reduce((sum, w, i) => sum + w * LIGHT[i], 0) * side / long;
      things.push([deep(p) + near, (g) => poly(g, color.length > 7 ? color : shade(color, Math.max(-.4, Math.round((k - .5) * 8) / 10)), ...p.flatMap((q) => flat(q).slice(0, 2)))]);
    },
    tube(color, width, pts, near = 0) {
      for (let i = 1; i < pts.length; i++) {
        const p = [turn(pts[i - 1]), turn(pts[i])];
        things.push([deep(p) + near, (g) => { const [a, b] = p.map(flat), w = width * (a[2] + b[2]) / 2; g.lineCap = 'round'; line(g, shade(color, -.3), w, a[0], a[1], b[0], b[1]); line(g, color, w * .62, a[0] - w * .1, a[1] - w * .16, b[0] - w * .1, b[1] - w * .16); g.lineCap = 'butt'; }]);
      }
    },
    // anything else, drawn about a point
    at(p, draw, near = 0) { const q = turn(p); things.push([q[2] + near, (g) => { const [x, y, k] = flat(q); place(g, x, y, k, () => draw(g)); }]); },
    paint(g) { for (const [, draw] of things.sort((a, b) => a[0] - b[0])) draw(g); },
  };
}
const TYRE = 14, SPOKES = 8;
/** A wheel about x: a tyre with sides and tread, a rim and spokes. put: from the wheel's
 *  own place to the model's, for the front one, which steers. */
function wheel3(m, x, roll, put) {
  const r = BIKE.wheel, on = (a, q, z) => put([x + Math.cos(a) * q, r + Math.sin(a) * q, z]), W = .05;
  m.face('#5a647288', Array.from({ length: TYRE }, (_, i) => on(i / TYRE * TAU, r - .1, 0)), -.03);
  for (let i = 0; i < TYRE; i++) {
    const a = i / TYRE * TAU - roll, b = a + TAU / TYRE;
    m.face(i % 2 ? '#2b303c' : '#3a4150', [on(a, r, -W), on(b, r, -W), on(b, r, W), on(a, r, W)]);
    for (const z of [-W, W]) { m.face('#2b303c', [on(a, r, z), on(b, r, z), on(b, r - .075, z), on(a, r - .075, z)]); m.face('#e9eef2', [on(a, r - .075, z * .7), on(b, r - .075, z * .7), on(b, r - .12, z * .7), on(a, r - .12, z * .7)]); }
  }
  for (let i = 0; i < SPOKES; i++) { const a = i / SPOKES * TAU - roll; m.tube('#eef4f8', .026, [on(a, 0, (i % 2 ? 1 : -1) * .05), on(a, r - .1, 0)]); }
  m.tube('#ffce4a', .13, [put([x, r, -.08]), put([x, r, .08])]);
}
export function bike(g, h, t) {
  const { wheel: r, base } = BIKE, bump = h.swing > 0 ? 0 : Math.abs(Math.sin(t * 13)) * .03, cy = Math.cos(h.yaw), sy = Math.sin(h.yaw), cp = Math.cos(h.pitch), sp = Math.sin(h.pitch), cl = Math.cos(h.lean), sl = Math.sin(h.lean), cs = Math.cos(h.steer), ss = Math.sin(h.steer);
  // up on the back wheel first, then over to the side it bends to, then round and off its line
  const turn = ([x, y, z]) => { const a = x + base, b = y - r, X = a * cp - b * sp - base, H = a * sp + b * cp + r, Y = H * cl - z * sl + bump, Z = H * sl + z * cl; return [X * cy - Z * sy, Y, X * sy + Z * cy + h.z]; };
  // the front of the bicycle turns about its steering post
  const front = ([x, y, z]) => { const d = x - base; return [base + d * cs - z * ss, y, d * ss + z * cs]; };
  const m = solid(turn), pink = '#ff3d7f', steel = '#cfd8df', plain = (p) => p;
  wheel3(m, -base, h.roll, plain); wheel3(m, base, h.roll, front);
  // the frame: one plane of tubes, with two stays round the back wheel
  const foot = [-.08, .36, 0], seat = [-.26, 1.02, 0], head = [.42, 1.06, 0], low = [.47, .92, 0];
  m.tube(pink, .11, [foot, low]); m.tube(pink, .11, [seat, head]); m.tube(pink, .11, [seat, foot]); m.tube(pink, .12, [head, low]);
  for (const d of [-1, 1]) { m.tube(pink, .07, [[-base, r, d * .09], foot]); m.tube(pink, .07, [[-base, r, d * .09], seat]); m.tube(pink, .08, [[base, r, d * .09], [.5, .86, d * .08], [.46, .98, 0]].map(front)); }
  m.tube(steel, .06, [seat, [-.3, 1.16, 0]]);
  // the saddle, broad behind and narrow in front
  const top = [[-.58, 1.27, -.15], [-.58, 1.27, .15], [-.3, 1.24, .1], [-.02, 1.22, .04], [-.02, 1.22, -.04], [-.3, 1.24, -.1]], under = top.map(([x, y, z]) => [x, y - .1, z * .6]);
  m.face('#b87845', top, .02); top.forEach((p, i) => m.face('#7a4a2a', [p, top[(i + 1) % 6], under[(i + 1) % 6], under[i]]));
  // the handlebar goes across, its ends swept back
  m.tube(steel, .07, [head, [.38, 1.3, 0]].map(front)); m.tube(steel, .07, [[.12, 1.34, -.34], [.34, 1.38, -.24], [.38, 1.3, 0], [.34, 1.38, .24], [.12, 1.34, .34]].map(front));
  for (const d of [-1, 1]) m.tube('#3a4150', .11, [[.16, 1.345, d * .33], [-.04, 1.31, d * .36]].map(front));
  // the pedals go round by themselves, one on either side
  m.tube('#ffce4a', .24, [[-.08, .36, -.03], [-.08, .36, .03]], .02); m.tube('#59626f', .06, [[-.08, .36, -.13], [-.08, .36, .13]]);
  for (const d of [-1, 1]) {
    const a = -h.roll * .6 + (d > 0 ? Math.PI : 0), x = -.08 + Math.cos(a) * .2, y = .36 + Math.sin(a) * .2; m.tube('#59626f', .05, [[-.08, .36, d * .13], [x, y, d * .13]]);
    m.face('#3a4150', [[x - .09, y, d * .14], [x + .09, y, d * .14], [x + .09, y, d * .3], [x - .09, y, d * .3]], .01); m.face('#ffce4a', [[x - .09, y - .03, d * .3], [x + .09, y - .03, d * .3], [x + .09, y + .03, d * .3], [x - .09, y + .03, d * .3]], .02);
  }
  // the basket: four woven sides, open above, and a floor
  const rim = [[.52, 1, -.24], [1.02, 1, -.24], [1.02, 1, .24], [.52, 1, .24]].map(front), floor = [[.6, .64, -.16], [.94, .64, -.16], [.94, .64, .16], [.6, .64, .16]].map(front), mix = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
  m.face('#a86f35', floor);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4, a = rim[i], b = rim[j], c = floor[j], d = floor[i]; m.face('#b87a3c', [a, b, c, d]);
    for (const f of [.3, .65]) m.face('#e8b36c', [mix(a, d, f - .05), mix(b, c, f - .05), mix(b, c, f + .05), mix(a, d, f + .05)], .012);
    for (const f of [.25, .5, .75]) m.face('#e8b36c', [mix(mix(a, b, f - .03), mix(d, c, f - .03), 0), mix(a, b, f + .03), mix(d, c, f + .03), mix(d, c, f - .03)], .013);
    m.tube('#e8b36c', .06, [a, b], .02);
  }
  // the lamp is its face, a drum on the handlebar that always looks half towards us
  const look = Math.PI / 2 + (h.yaw - Math.PI / 2) * .42 - h.yaw, [lx, , lz] = front([.62, 0, 0]), ahead = [Math.cos(look), Math.sin(look)], R = .27;
  const drum = (a, q, out) => [lx + ahead[0] * out - ahead[1] * Math.cos(a) * q, 1.24 + Math.sin(a) * q, lz + ahead[1] * out + ahead[0] * Math.cos(a) * q], N = 10, hoop = (q, out) => Array.from({ length: N }, (_, i) => drum(i / N * TAU, q, out));
  const back = hoop(R * .55, -.2), mouth = hoop(R, .06); m.tube(steel, .06, [front([.4, 1.22, 0]), [lx, 1.22, lz]]);
  for (let i = 0; i < N; i++) m.face('#9aa6b2', [back[i], back[(i + 1) % N], mouth[(i + 1) % N], mouth[i]]);
  m.face('#c3ced8', mouth, .16); m.face('#ffe37a', hoop(R - .05, .065), .17);
  m.at(drum(0, 0, .07), (q) => { const wide = 1.4 + .3 * h.rush; q.scale(wide * Math.sin(look + h.yaw), wide); eyes(q, [0, 0], 1); }, .3);
  m.paint(g);
}

// ---- the broken umbrella over the stovepipe. The heap breathes out and lifts it, and
// when the heap runs out of breath it sinks low enough to be ducked
const LOW = PIPE.up + .93, HIGH = 9.75;
/** round: seconds in one breath of the heap. */
export const umbrellaAt = (round) => moving((t) => {
  const s = (t / round) % 1, k = along(s, [[0, 0], [.52, 0], [.62, .8], [.7, 1], [.86, 1], [1, 0], [9, 0]]), lift = smooth(k), x = PIPE.x + Math.sin(t * 2.1) * .12 * lift;
  return { x, up: LOW + (HIGH - LOW) * lift, parts: [{ x, up: LOW + (HIGH - LOW) * lift, w: 1.85, h: .3 }, { x, up: LOW + (HIGH - LOW) * lift, w: 1.2, h: .56 }], lift, turn: t * 2 + lift * 4, near: smooth((s - .36) / .14) * (s < .52 ? 1 : 0), blow: blowing(t, round) };
});
export function umbrella(g, h, t) {
  g.rotate(Math.sin(t * 2.1 + 1) * .05 * h.lift + Math.sin(t * 50) * .02 * h.near);
  // the shaft goes down into the pipe
  line(g, '#5a3720', .08, 0, -.4, 0, .73); line(g, '#c98a4a', .1, 0, .65, 0, .95, .08, 1.05, .2, 1.03, .24, .93);
  // six gores seen from the side; one is torn
  const cols = ['#8b3ff0', '#ffcf3a'], n = 8, edge = (i) => Math.cos(((i + h.turn) / n) * TAU);
  poly(g, '#4a1c8c', -.95, 0, .95, 0, .6, -.2, -.6, -.2);
  for (let i = 0; i < n; i++) {
    const m = ((i + h.turn) / n) * TAU, a = edge(i), b = edge(i + 1); if (Math.sin(m + TAU / n / 2) < 0) continue;
    const l = Math.min(a, b) * .97, r = Math.max(a, b) * .97, c = shade(cols[i % 2], (l + r) / 2 > .1 ? -.22 : .06), torn = i === 2;
    poly(g, c, 0, -.6, l * .62, -.44, l, 0, (l + r) / 2, torn ? -.3 : -.1, r, 0, r * .62, -.44);
  }
  for (const d of [-1, 1]) line(g, '#dfe8ee', .035, d * .9, -.04, d * 1.02, .1);
  poly(g, '#dfe8ee', -.05, -.56, .05, -.56, 0, -.86);
  place(g, 0, -.29, 1.9, () => eyes(g, [0, 0], 1));
  for (const d of [-1, 1]) if (h.blow > .2 && h.lift > .1) line(g, '#ffffff90', .05, d * .5, .3 + .1 * Math.sin(t * 30), d * .6, .7);
}

// ---- the alarm clock leaps between the shelf and the heap's shoulder. Grey it is asleep or
// only trembling. From the moment it has its colours until it has landed, it kills
const CLOCK = { warn: .9, coil: .3, land: .28, mid: .48, r: .44 };
/** stops: two places [x, up]; sleep: seconds asleep on each; speed: tiles a second; arc: how high it rises. */
export const clockAt = (stops, sleep, speed, arc) => moving((t) => {
  const { warn, coil, land, mid, r } = CLOCK, [[ax, ah], [bx, bh]] = stops, fly = Math.hypot(bx - ax, bh - ah) / speed, leg = sleep + warn + coil + fly + land, n = Math.floor(t / leg) % 2, s = t % leg;
  const [from, to] = n ? [stops[1], stops[0]] : stops, dir = Math.sign(to[0] - from[0]), go = s - sleep - warn, f = clamp((go - coil) / fly), down = go - coil - fly;
  const x = from[0] + (to[0] - from[0]) * f, up = from[1] + (to[1] - from[1]) * f + 4 * arc * f * (1 - f) + (down > 0 ? .22 * Math.sin(down / land * Math.PI) : 0);
  const turn = dir * f * TAU * 2, bell = (d) => ({ x: x + d * Math.cos(turn) + .43 * Math.sin(turn), up: up + mid + .43 * Math.cos(turn) - d * Math.sin(turn), r: .17 });
  return { x, up, parts: [{ x, up: up + mid, r }, bell(-.26), bell(.26)], safe: go < 0, shake: go < 0 ? clamp((s - sleep) / .4) : 0, coil: go >= 0 && go < coil ? Math.sin(go / coil * Math.PI) : 0, flying: f > 0 && f < 1, turn };
});
export function clock(g, h, t) {
  if (h.flying) for (const y of [.25, .5, .75]) line(g, '#ffffff70', .05, -h.vx * .05, -y, -h.vx * .11, -y - h.vy * .08);
  if (h.shake || h.coil) for (const d of [-1, 1]) for (const k of [0, 1]) line(g, h.safe ? '#a9a9b2' : '#ffe37a', .05, d * (.5 + k * .14), -.95 - k * .05, d * (.58 + k * .16 + .04 * Math.sin(t * 44)), -1.12 - k * .1);
  g.translate(Math.sin(t * 71) * .05 * h.shake, -CLOCK.mid); g.rotate(h.turn + Math.sin(t * 53) * .12 * Math.max(h.shake, h.coil)); g.translate(0, CLOCK.mid); g.scale(1 + .14 * h.coil, 1 - .2 * h.coil);
  greyed(h.safe ? THINGS_GREY : 0, () => { face(g); eyes(g, [0, -.5], h.safe ? h.shake * .7 : 1); });
}
function face(g) {
  for (const d of [-1, 1]) { line(g, '#8a5a12', .09, d * .2, -.18, d * .34, 0); poly(g, '#d99a1e', d * .08, -.86, d * .4, -.74, d * .44, -.92, d * .28, -1.06, d * .1, -1.02); poly(g, '#ffe07a', d * .12, -.94, d * .28, -1.04, d * .38, -.94, d * .26, -.96); }
  line(g, '#dfe8ee', .05, 0, -.85, 0, -1.02); rect(g, '#dfe8ee', -.07, -1.1, .14, .1);
  disc(g, '#a81f2a', 0, -.48, .43, 12); disc(g, '#ff4a4a', -.02, -.5, .39, 12); disc(g, '#fff8e2', 0, -.48, .32, 12);
  for (let i = 0; i < 12; i++) disc(g, '#2b2f3a', Math.cos(i / 12 * TAU) * .27, -.48 + Math.sin(i / 12 * TAU) * .27, .018, 4);
  line(g, '#2b2f3a', .04, 0, -.3, .12, -.24); line(g, '#2b2f3a', .03, 0, -.3, -.15, -.27);
}

// ---- the springs of the mattress, which hurt nobody. They give way under his feet, throw
// him and swing on for a moment. In front of the level's own light edge, so that the edge
// bends with them
const CALMS = 1.3;
/** What the mattress knows: `now`, where he is over it; `press`, that he is in it; `let`, where and when it threw him. */
export function pressed(mind, him, t) {
  const { x, w, up, sunk } = MATTRESS, over = him.x > x - .3 && him.x < x + w + .3 && him.up < 4;
  const now = over ? { x: him.x, up: him.up } : undefined, was = mind?.now, still = mind?.let && t - mind.let.at < CALMS ? mind.let : undefined;
  // who comes up through it from the floor does not press it
  if (over && him.up < up && him.up > sunk - .03 && (him.up < sunk + .03 || mind?.press && him.up <= was.up || was && him.up < was.up)) return { now, press: true };
  if (mind?.press) return { now, let: { x: was.x, deep: up - was.up, at: t } };
  return now || still ? { now, let: still } : undefined;
}
export const springsAt = (t, mind) => {
  const { x, w, up } = MATTRESS, s = mind?.let ? t - mind.let.at : 0;
  const deep = mind?.press ? up - mind.now.up : mind?.let ? mind.let.deep * Math.exp(-3 * s) * Math.cos(s * 19) * (1 - smooth((s - .9) / .4)) : 0;
  return { x: x + w / 2, up: 0, w, h: up, safe: true, deep, at: (mind?.press ? mind.now.x : mind?.let?.x ?? x + w / 2) - x };
};
export function springs(g, { deep, at }) {
  const { w, up } = MATTRESS, n = 24, base = .2, cream = '#e8ddc8';
  // deepest under his feet, and the whole of it a little
  const sink = (x) => deep * (.25 + .75 * Math.exp(-(((x - at) / .62) ** 2))), top = (x) => up - sink(x), low = (x) => base + (Math.min(up, top(x)) - base) * .46;
  const xs = Array.from({ length: n + 1 }, (_, i) => -.03 + i / n * (w + .06)), strip = (color, a, z, hi, lo) => { const q = xs.filter((x) => x > a - .001 && x < z + .001); q.unshift(a); q.push(z); poly(g, color, ...q.flatMap((x) => [x, -hi(x)]), ...q.reverse().flatMap((x) => [x, -lo(x)])); };
  g.translate(-w / 2, 0);
  greyed(THINGS_GREY, () => {
    for (let i = 0; i < 9; i++) { const x = .18 + i * (w - .36) / 8, high = low(x) - base + .04, q = []; for (let j = 0; j <= 6; j++) q.push(x + (j % 2 ? .1 : -.1), -base - j * high / 6); line(g, '#c3ced6', .045, ...q); }
    const seam = (x) => low(x) + (top(x) - low(x)) * .4;
    strip(shade(cream, -.2), -.03, w + .03, seam, low); strip(cream, -.03, w + .03, top, seam);
    for (let x = .25; x < w - .1; x += .42) strip('#7fa3c9', x, x + .15, top, low);
    // the patch that a spring has come through
    const y = (low(.7) + top(.7)) / 2; poly(g, '#8a6a4a', .5, -y + .14, .95, -y + .14, 1.02, -y - .04, .7, -y - .14, .48, -y - .02);
    line(g, '#eef3f6', .045, .62, -y + .08, .78, -y - .02, .64, -y - .1, .78, -y - .16);
  });
  strip('#0c0a12a0', 0, w, (x) => top(x) - .1, (x) => top(x) - .17); strip('#f6e7c4', 0, w, top, (x) => top(x) - .1);
}
