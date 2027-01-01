// upstairs-corridor: what came out of the broom cupboard, how it moves and how it looks
import { along, pendulum } from '../motion.js';
import { ballRow, eyes, line, place, poly, rect, ring, shade } from '../props.js';
import { GALLERY, HOLD, LAMP, PELMET, REEL, SHOOT, TAU, WINDOWS, clamp, draught, mix, moving, smooth, vacuumAt } from '../rooms/upstairs-corridor-plan.js';

const blob = (n, r, x, y, from = 0) => ring(n, r, from).map((v, i) => v + (i % 2 ? y : x));
/** The points [x, y] of a bent tube from a over c to b. */
const bend = ([ax, ay], [cx, cy], [bx, by], n = 12) => Array.from({ length: n + 1 }, (_, i) => { const k = i / n, j = 1 - k; return [j * j * ax + 2 * j * k * cx + k * k * bx, j * j * ay + 2 * j * k * cy + k * k * by]; });

// ---- the vacuum cleaner. As it starts to draw breath it takes aim at where he is, and
// that is where the nozzle goes, so he has the length of the breath to be elsewhere.
// The mind: `aim` is the round it aims in and the place, [round, x, height]
export const notice = (pace, breath) => (mind, him, t) => {
  const { n, breath: b, after } = vacuumAt(t, pace, breath);
  if (!b || after > SHOOT + HOLD + REEL) return undefined;
  return mind?.aim[0] === n ? mind : { aim: [n, Math.round(him.x * 2) / 2, Math.round(him.up * 2) / 2] };
};
const ROOT = .95; // how high the hose leaves it
export const vacuumMoves = (pace, breath, long) => moving((t, mind) => {
  const v = vacuumAt(t, pace, breath), { x, dir, after } = v, aimed = mind?.aim[0] === v.n, tx = aimed ? mind.aim[1] - x : dir * long, tup = aimed ? mind.aim[2] + .6 - ROOT : -.3;
  const far = Math.hypot(tx, tup) || 1, reach = Math.max(1.5, Math.min(long, far)), ux = tx / far, uup = tup / far;
  // at rest the nozzle lies on the floor before it; it rears up to aim and shoots
  const turned = v.drives ? 1 : 1 - 2 * smooth((after - SHOOT - HOLD - REEL) / .3), rest = [dir * turned * 1.35, .36 - ROOT + (1 - Math.abs(turned)) * .8];
  const rear = smooth(v.breath * 2.5) * (after < SHOOT + HOLD ? 1 : 1 - smooth((after - SHOOT - HOLD) / REEL)), out = after < 0 ? 0 : after < SHOOT ? after / SHOOT : 1 - smooth((after - SHOOT - HOLD) / (REEL * .7));
  const d = mix(1.15 - .2 * v.breath * (after < 0 ? 1 : 0), reach, out), nx = mix(rest[0], ux * d, rear), nup = Math.max(ROOT + mix(rest[1], uup * d, rear), .36), mid = [nx * .45, ROOT + .55 + (nup - ROOT) * .4 - out * .35];
  const tube = bend([0, ROOT], mid, [nx, nup]);
  const way = dir * (turned < 0 ? -1 : 1), aim = rear > .02 ? Math.atan2(-(uup * rear + (1 - rear) * -.3), ux * rear + (1 - rear) * dir) : dir > 0 ? .25 : Math.PI - .25;
  return {
    x, up: 0, dir: way, roll: x * 3.2, nx, nup, tube, breath: after < 0 ? v.breath : 0, suck: v.suck, shoots: after > 0 && after < SHOOT + HOLD, awake: v.drives ? .7 : 1,
    aim,
    // the tub, its bag, the hose and the nozzle
    parts: [{ x, up: 0, w: 1.7, h: .78 }, { x: x - way * .25, up: .98, r: .54 }, ...tube.slice(2, 12).map(([u, v]) => ({ x: x + u, up: v, r: .14 })), { x: x + nx + Math.cos(aim) * .16, up: nup - Math.sin(aim) * .16, r: .4 }],
  };
});
export function vacuum(g, s, t) {
  const shake = s.breath * Math.sin(t * 70) * .03, full = 1 + s.breath * .12 - (s.shoots ? .06 : 0);
  g.lineJoin = 'round';
  // its flex trails behind
  line(g, '#26222e', .06, -s.dir * .7, -.4, -s.dir * 1.05, -.1, -s.dir * 1.35, -.04, -s.dir * 1.6, -.12, -s.dir * 1.75, -.05); rect(g, '#f4efe2', -s.dir * 1.8 - .1, -.13, .2, .13);
  place(g, shake, 0, 1, () => {
    // a cloth bag that swells, over a red tub on wheels
    place(g, -.12, -.72, full, () => { poly(g, '#1f6fb8', -.62, .1, -.72, -.22, -.56, -.62, -.16, -.8, .24, -.66, .46, -.3, .4, .1); poly(g, '#3f9ae8', -.62, .1, -.72, -.22, -.56, -.62, -.16, -.8, -.06, -.4, -.2, .1); poly(g, '#8cc8ff', -.6, -.24, -.48, -.56, -.2, -.7, -.3, -.4); line(g, '#ffd24a', .05, -.16, -.8, -.06, -.4, -.12, .1); poly(g, '#ffd24a', -.26, -.78, -.16, -.94, -.04, -.78); });
    poly(g, '#a81f33', -.82, -.16, -.86, -.5, -.68, -.74, .6, -.74, .88, -.46, .84, -.16); poly(g, '#ea3b4c', -.82, -.16, -.86, -.5, -.68, -.74, .2, -.74, .06, -.16); poly(g, '#ff8a86', -.8, -.52, -.66, -.7, .16, -.7, .12, -.62, -.62, -.62);
    rect(g, '#ffd24a', -.86, -.24, 1.72, .08);
    // gritted teeth, wide open once it draws breath
    const open = .07 + s.suck * .13; poly(g, '#3a0d18', .1, -.34, .74, -.36, .7, -.34 + open, .16, -.34 + open); for (let i = 0; i < 4; i++) poly(g, '#ffffff', .14 + i * .15, -.35, .27 + i * .15, -.35, .2 + i * .15, -.35 + open * .7);
  }, 0, s.dir);
  for (const x of [-.52, .52]) place(g, x, -.18, 1, () => { poly(g, '#26222e', ...ring(10, .2)); poly(g, '#d9dde8', ...ring(6, .1)); rect(g, '#26222e', -.09, -.02, .18, .04); }, s.roll);
  place(g, s.dir * .42 + shake, -.6, 1.35, () => eyes(g, [0, 0], s.awake));
  // the hose, ribbed
  const pts = s.tube.map(([x, up]) => [x, -up + (s.breath ? Math.sin(t * 60 + x * 5) * .02 * s.breath : 0)]);
  line(g, '#35303f', .27, ...pts.flat()); line(g, '#8a86a0', .19, ...pts.flat());
  for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], l = Math.hypot(bx - ax, by - ay) || 1, mx = (ax + bx) / 2, my = (ay + by) / 2; line(g, '#35303f', .05, mx - (by - ay) / l * .12, my + (bx - ax) / l * .12, mx + (by - ay) / l * .12, my - (bx - ax) / l * .12); }
  // what it swallows bulges down the hose
  if (s.suck > .2) { const k = 1 - (t * 1.7) % 1, i = Math.min(11, Math.floor(k * 12)); poly(g, '#8a86a0', ...blob(8, .2, ...pts[i])); }
  place(g, s.nx, -s.nup, 1, () => {
    // the air drawn in from ahead, with fluff in it
    if (s.suck && !s.shoots) for (let i = 0; i < 9; i++) { const k = (t * 1.9 + i * .37) % 1, far = .35 + (1 - k) * 1.9, y = ((i * 7) % 9 - 4) * .19 * (1 - k); g.save(); g.globalAlpha *= s.suck * Math.min(1, k * 3) * .85; if (i % 3) line(g, '#ffffff', .045, far, y, far + .35 * (1.2 - k), y * 1.25); else poly(g, '#cfc6da', ...blob(6, .08, far, y, t * 5)); g.restore(); }
    if (s.shoots) for (const y of [-.3, 0, .3]) line(g, '#ffffff99', .06, -.4, y, -1.2, y * .8);
    rect(g, '#ffd24a', -.36, -.13, .22, .26);
    poly(g, '#a81f33', -.2, -.15, .1, -.42, .38, -.46, .38, .46, .1, .42, -.2, .15); poly(g, '#ea3b4c', -.2, -.15, .1, -.42, .38, -.46, .38, -.02, -.2, 0);
    poly(g, '#2a0a14', .27, -.38, .38, -.4, .38, .4, .27, .38); for (let i = 0; i < 5; i++) poly(g, '#fff6e0', .3, -.38 + i * .155, .5, -.31 + i * .155, .3, -.24 + i * .155);
  }, s.aim);
}

// ---- the mop walks on two buckets. Its feet are G apart when both are down, and it takes
// STEPS steps each way, always lifting the hind one over the other. Who stands between its
// feet or runs under the lifted one is not touched. It has no handle: one cannot tell whether
// a thin stick kills (Sami)
const FIRST = 11.2, G = 1.9, STEPS = 2, HIP = 3.6, LIFT = 2.15;
// the splash of a bucket set down: a narrow spray straight up from its rim, as from the fountain's fish (Sami). Seconds it
// lasts, how high the rim is, how fast the drops leave it at most and how fast they fall
const SPRAY = .78, RIM = .8, SPOUT = 7.4, FALL = 22;
/** wide: how far to either side the spray spreads. */
export const mopAt = (stand, swing, wide = .6) => (t) => {
  const each = stand + swing, n = Math.floor(t / each), s = t - n * each, k = n % (STEPS * 2), right = k < STEPS, low = right ? k : STEPS * 2 - k, dir = right ? 1 : -1;
  const f = clamp((s - stand) / swing), warn = clamp((s - stand + .35) / .35) * (f ? 0 : 1), go = smooth(f), foot = (i) => FIRST + i * G;
  const still = foot(low + (right ? 1 : 0)), start = foot(low + (right ? 0 : 1)), lifted = { x: start + dir * 2 * G * go, up: LIFT * Math.sin(Math.PI * f) ** .7 + warn * .06 }, planted = { x: still, up: 0 };
  const hips = (start + still) / 2 + dir * G * go, hup = HIP + Math.sin(Math.PI * f) * .2 - warn * .12;
  const leg = (q) => { const knee = [(q.x + hips) / 2 + (q === lifted ? dir * Math.sin(f * Math.PI) * .35 : 0), (q.up + .5 + hup) / 2]; return [...ballRow([hips, hup - .1], knee, .15), ...ballRow(knee, [q.x, q.up + .85], .15)]; };
  const lean = Math.sin(f * Math.PI) * dir * .1, over = (d) => [hips + Math.sin(lean) * d, hup + .1 + Math.cos(lean) * d];
  return {
    x: hips, up: 0, x0: hips, hup, dir, f, warn, landed: s < SPRAY && t > each ? s / SPRAY : 1, wide, lastFoot: k && k <= STEPS ? foot(low + 1) : foot(low), feet: [planted, lifted], vx: f && f < 1 ? dir * G / swing * 1.5 : 0, vy: 0,
    parts: [planted, lifted].flatMap((q) => [{ x: q.x, up: q.up, w: .9, h: .8 }, ...leg(q)]).concat({ x: hips, up: hup - .05, w: 1.85, h: .8 }, { x: over(1)[0], up: hup + .73, w: 1.15, h: .7 }),
  };
};
const YARN = ['#e9dcc0', '#fff6e2', '#cdbb98', '#f6ead0'];
export function mop(g, s, t) {
  const hy = -s.hup, sway = Math.sin(s.f * Math.PI) * s.dir;
  // legs of twisted yarn, each in its bucket
  s.feet.forEach((q, i) => {
    const x = q.x - s.x0, y = -q.up, tilt = i ? Math.sin(s.f * TAU) * -.28 * s.dir : 0, kx = (x + 0) / 2 + (i ? s.dir * Math.sin(s.f * Math.PI) * .35 : 0), ky = (y - .5 + hy) / 2;
    g.lineJoin = 'round'; line(g, '#a8946e', .36, 0, hy + .1, kx, ky, x, y - .4); line(g, YARN[0], .24, -.03, hy + .1, kx - .03, ky, x - .03, y - .4); for (let k = 1; k < 7; k++) { const v = k / 7, lx = v < .5 ? mix(0, kx, v * 2) : mix(kx, x, v * 2 - 1), ly = v < .5 ? mix(hy, ky, v * 2) : mix(ky, y - .5, v * 2 - 1); line(g, '#a8946e', .045, lx - .13, ly - .07, lx + .12, ly + .07); }
    place(g, x + (i ? Math.sin(t * 60) * .03 * s.warn : 0), y, 1, () => {
      line(g, '#5c6b86', .05, -.4, -.68, -.5, -.36, 0, -.16, .5, -.36, .4, -.68);
      const c = i === (s.dir > 0 ? 0 : 1) ? '#12b0a0' : '#f08a1e';
      poly(g, shade(c, -.3), -.44, -.76, .44, -.76, .32, 0, -.32, 0); poly(g, c, -.44, -.76, .08, -.76, .04, 0, -.32, 0); poly(g, shade(c, .4), -.4, -.7, -.28, -.7, -.22, -.06, -.29, -.06); rect(g, shade(c, .25), -.48, -.8, .96, .1); rect(g, shade(c, -.4), -.34, -.09, .68, .06);
      for (let k = 0; k < 4; k++) poly(g, '#ffffff', ...blob(7, .11 + (k % 2) * .04, -.3 + k * .2, -.8 + Math.sin(t * 3 + k) * .02));
      if (i && s.f) for (let k = 0; k < 4; k++) { const v = (t * 2.2 + k * .29) % 1; if (.2 + v * 1.1 < q.up) poly(g, '#6fd0ff', ...blob(4, .06, -.25 + k * .17, .1 + v * 1.1)); }
    }, tilt);
  });
  // the splash of the bucket that has just come down
  if (s.landed < 1) for (let i = 0; i < 18; i++) {
    const a = s.landed * SPRAY - (i % 4) * .035, out = (i * 7 % 18 - 8.5) / 8.5, v = SPOUT * (1 - Math.abs(out) * .35 - (i * 5 % 9) * .06), up = RIM + v * a - FALL * a * a / 2; if (a < 0 || up < .04) continue;
    const r = .045 + (i % 3) * .015, long = 1 + Math.min(.9, Math.abs(v - FALL * a) * .12); poly(g, ['#6fd0ff', '#dff4ff', '#4aa8d6'][i % 3], ...ring(6, r, .3).map((q, n) => (n % 2 ? q * long - up : q + s.lastFoot - s.x0 + out * s.wide * (.3 + .7 * a / SPRAY))));
  }
  place(g, 0, hy - .1, 1, () => {
    // the clamp and a shaggy head
    const n = 11; for (const back of [1, 0]) for (let i = 0; i < n; i++) {
      const a = (i / (n - 1) - .5) * 2, w = Math.sin(t * 6 + i * 1.3) * .05 - sway * .22, x = a * .8, c = back ? '#b7a47c' : YARN[i % 4], y = back ? .3 : .12 - (1 - Math.abs(a)) * .1;
      if (!back && Math.abs(a) < .5) { poly(g, c, a * .3 - .09, -1.22, a * .3 + .09, -1.22, x + .13 + w * .3, -.72, x - .13 + w * .3, -.7); continue; }
      poly(g, c, a * .3 - .09, -1.2, a * .3 + .09, -1.2, x + .15, -.6, x + .14 + w, y, x - .14 + w, y + .08, x - .15, -.6);
    }
    poly(g, '#8b6f4a', -.42, -.72, .42, -.72, .4, -.1, .22, .1, -.22, .1, -.4, -.1); poly(g, '#b8946a', -.42, -.72, .1, -.72, 0, .1, -.22, .1, -.4, -.1);
    if (s.f) { poly(g, '#3a1410', -.2, -.24, .2, -.24, .14, .02, -.14, .02); for (const x of [-.12, .02]) rect(g, '#fff', x, -.24, .09, .07); } else line(g, '#3a1410', .06, -.2, -.1, -.07, -.17, .07, -.1, .2, -.17);
    rect(g, '#7f8aa0', -.4, -1.34, .8, .2); rect(g, '#d3dbea', -.4, -1.34, .8, .08);
    place(g, 0, -.46, 1.7, () => eyes(g, [0, 0], 1));
  }, sway * .1 + Math.sin(t * 58) * .02 * s.warn);
}

// ---- the feather duster hangs from the lamp by its loop. At the bottom of its swing it is
// just over the head of one who crouches on the linen cupboard
export const dusterAt = (period, reach) => moving((t) => { const p = pendulum(t, { ...LAMP, reach, period }); const at = (side, far) => ({ x: p.x + Math.cos(p.a) * side + Math.sin(p.a) * far, up: p.up + Math.sin(p.a) * side - Math.cos(p.a) * far }), rod = (far) => { const q = at(0, far); return [q.x, q.up]; };
  // the feathers, fanned out to both sides, and the handle
  return { ...p, x0: p.x, parts: [{ ...at(0, -.05), r: .55 }, { ...at(-.42, -.18), r: .42 }, { ...at(.42, -.18), r: .42 }, ...ballRow(rod(-.65), rod(-1.92), .1)] };
});
const PLUMES = ['#ff4fa0', '#ffb02a', '#7d4be0', '#1fb8a8'];
export function duster(g, s, t, air) {
  const lag = Math.cos(s.a * 2) * Math.max(-1, Math.min(1, s.vx / 6)), pull = draught(t, s.x0, air);
  // drawn hanging straight down from the knot, 0,0 the middle of the feathers
  place(g, 0, 0, 1, () => {
    line(g, '#f4efe2', .05, 0, -LAMP.long, .03, -3.2, 0, -2.2);
    g.strokeStyle = '#f4efe2'; g.lineWidth = .05; g.beginPath(); g.arc(0, -2.1, .12, 0, TAU); g.stroke();
    rect(g, '#7a2f1c', -.08, -2, .16, 1.5); rect(g, '#d8643a', -.08, -2, .07, 1.5); for (const y of [-1.85, -1.3]) rect(g, '#ffd24a', -.1, y, .2, .08);
    for (const [r, n, w] of [[.92, 13, .17], [.7, 11, .15], [.48, 9, .13]]) for (let i = 0; i < n; i++) {
      const a = (i / (n - 1) - .5) * 4.3, b = a + lag * .35 - pull * .3 * Math.cos(a) + Math.sin(t * 8 + i * 2) * .05, l = r * (.86 + (i % 3) * .07), c = PLUMES[(i + n) % 4], q = (k, side) => [Math.sin(a + (b - a) * k) * l * k + Math.cos(b) * side, -.2 + Math.cos(a + (b - a) * k) * l * k * .8 - Math.sin(b) * side];
      poly(g, shade(c, -.22), 0, -.3, ...q(.6, w), ...q(1, .04), ...q(.92, -.05), ...q(.6, -w)); poly(g, c, 0, -.3, ...q(.6, w), ...q(1, .04), ...q(.5, 0));
    }
    rect(g, '#ffd24a', -.17, -.6, .34, .16);
    place(g, 0, 0, 1.6, () => eyes(g, [0, 0], 1), s.a);
  }, -s.a);
}

// ---- the poodle is a ball of dust that has been under a bed for too long. It trots along the
// curtain rail, crouches, leaps over to the banister, looks down and comes back
const BED = WINDOWS[1].x + WINDOWS[1].w - .45, EDGE = WINDOWS[1].x + .4, OVER = 13.2, FAR = 12.4, R = .42;
const ROUTE = [[0, BED], [.6, BED], [1.9, EDGE], [2.3, EDGE], [2.9, OVER], [3.3, FAR], [4, FAR], [4.4, OVER], [4.8, OVER], [5.4, EDGE], [6.7, BED]], ROUND = 6.7;
// legs, body, head with its topknot, and snout: [ahead of its middle, over it, how thick]
const DOG = [[-.2, -.24, .18], [.18, -.24, .18], [-.2, .02, .3], [.13, .04, .29], [.35, .6, .21], [.42, .34, .2], [.68, .28, .1]];
export const poodleAt = (high) => moving((t) => {
  const s = t % ROUND, x = along(Math.min(s, ROUND - .001), ROUTE), leap = s > 2.3 && s < 2.9 ? (s - 2.3) / .6 : s > 4.8 && s < 5.4 ? (s - 4.8) / .6 : -1, back = s > 4, k = back ? 1 - leap : leap;
  const ground = leap >= 0 ? mix(PELMET, GALLERY.rail, k) : s > 2.5 && s < 5 ? GALLERY.rail : PELMET, down = (s > 1.9 && s < 2.3) || (s > 4.4 && s < 4.8) ? 1 : 0, sits = s < .6 || (s > 3.3 && s < 4);
  const up = ground + R + (leap >= 0 ? 4 * high * leap * (1 - leap) : 0), dir = back || s < .3 ? 1 : -1, a = leap >= 0 ? (leap - .5) * .7 : down * .12;
  return { x, x0: x, up, parts: DOG.map(([u, v, r]) => ({ x: x + dir * u * Math.cos(a) + v * Math.sin(a), up: up + v * Math.cos(a) - dir * u * Math.sin(a), r })), dir, leap, down, sits };
});
export function poodle(g, s, t, air) {
  const pull = draught(t, s.x0, air) * s.dir, run = !s.sits && !s.down && s.leap < 0, step = (k) => (run ? Math.sin(t * 24 + k) * .13 : s.leap >= 0 ? (k ? -.2 : .2) : 0), dip = s.down * .1 + (run ? Math.abs(Math.sin(t * 12)) * -.05 : 0);
  // fluff that comes loose and drifts to the vacuum cleaner
  for (let i = 0; i < 4; i++) { const k = (t * .9 + i * .25) % 1; g.save(); g.globalAlpha *= (1 - k) * .8; poly(g, '#b9b2cc', ...blob(6, .09 * (1 - k * .5), -s.dir * k * .5 + pull * s.dir * k * 1.6, -.1 + Math.sin(i * 9) * .3 + k * .4, k * 5)); g.restore(); }
  const puff = (x, y, r, n) => { const w = (k) => Math.sin(t * 7 + k + n) * .02; poly(g, '#6f6790', ...ring(11, r, n).map((v, i) => (i % 2 ? v * (1 + w(i)) + y + .03 : v * (1 + w(i)) + x + (v > 0 ? pull * .12 : 0)))); poly(g, '#a79fc6', ...blob(9, r * .82, x - .03, y - .03, n)); poly(g, '#d8d2ec', ...blob(7, r * .48, x - .08, y - .1, n)); };
  place(g, 0, dip, 1, () => {
    for (const [x, k] of [[-.26, 0], [-.14, 3], [.12, 1.5], [.24, 4.5]]) { const fx = x + step(k); line(g, '#8a80ae', .08, x, .05, fx, R - .1 - dip); poly(g, '#a79fc6', ...blob(8, .11, fx, R - .1 - dip)); }
    line(g, '#8a80ae', .07, -.36, -.05, -.5, -.32); puff(-.53 + Math.sin(t * 14) * .04, -.4, .15, 1);
    puff(-.2, -.02, .3, 0); puff(.13, -.04, .28, 2); 
    // head, with a topknot, long ears and a bow
    place(g, .4, -.34, 1, () => { puff(-.06, -.27, .2, 3); poly(g, '#8a80ae', .02, -.16, .3, -.04, .44, .04, .4, .14, .02, .18); poly(g, '#c4bce0', .02, -.16, .3, -.04, .42, .04, .06, .06); poly(g, '#26222e', .36, -.02, .48, 0, .45, .1); if (s.leap >= 0 || s.sits) { poly(g, '#5a1030', .12, .12, .38, .12, .24, .24); poly(g, '#ff6a8a', .2, .16, .32, .15, .28, .32); } puff(-.14, .08, .16, 5); poly(g, '#ff4f6e', -.1, -.12, -.26, -.22, -.24, -.02); poly(g, '#ff4f6e', -.1, -.12, .06, -.22, .04, -.02); });
  }, s.leap >= 0 ? (s.leap - .5) * .7 : s.down * .12, s.dir);
  place(g, s.dir * .46, -.42 + dip, 1, () => eyes(g, [0, 0], 1));
}
