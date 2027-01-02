// The two leaking batteries out of the remote control: solid bodies that turn over in the air, bounce on what is under them
// and are gone a while after they were thrown (show.js). Lengths in tiles, z towards us.
import { poly, ring } from './paint.js';
import { drip } from './control.js';
import { onewaysAt, solidsAt } from './player.js';

const SIDES = 12, R = .17, LONG = .4, GRAVITY = 30, BOUNCE = .52, STAYS = 5, FADES = .5; // LONG: from its middle to its end; STAYS: seconds it is there, FADES of them going
const LIGHT = [-.45, -.75, .5]; // from where the light comes, y down
// [how far along its length, its radius, the colour from there to the next]: the crusted end, the dull case, the band and the knob
const CASE = [[-LONG - .04, .1, '#bfe9d6'], [-LONG, R * 1.04, '#8fd0b6'], [-.27, R, '#3a3f4c'], [.14, R, '#b8762c'], [LONG, R, '#9aa39c'], [LONG, .065, '#c8cfc6'], [LONG + .08, .065, '#dfe5dc']];
const SLIME = '#9be23c', DEEP = '#5fae2a';

/** One thrown from x, y at vx, vy. */
export const thrown = (x, y, vx, vy, spin) => ({ x, y, vx, vy, age: 0, turn: Math.sign(vx) * .5, spin, roll: Math.sign(vx), yaw: .5 });

/** The nearest top under a point, a floor or a level. */
function under(x, y) {
  let top = Infinity;
  for (const q of [...solidsAt(x), ...onewaysAt(x)]) if (x > q.x && x < q.x + q.w && q.y >= y - .02 && q.y < top) top = q.y;
  return top;
}
/** Goes on with those there are, and returns those still there. `inside`: the room's walls, { x, w }. */
export function stepBatteries(list, dt, inside) {
  for (const b of list) {
    b.age += dt; if (b.still) { b.lain = (b.lain ?? 0) + dt; continue; }
    const low = under(b.x, b.y) - R; b.vy += GRAVITY * dt; b.x += b.vx * dt; b.y += b.vy * dt;
    if (inside && (b.x < inside.x + .6 || b.x > inside.x + inside.w - .6)) { b.x = Math.max(inside.x + .6, Math.min(inside.x + inside.w - .6, b.x)); b.vx *= -.5; }
    if (b.y >= low && b.vy > 0) { b.y = low; b.vy *= -BOUNCE; b.vx *= .72; b.spin *= .6; if (b.vy > -1.3) { b.still = true; b.vy = b.vx = 0; } }
    b.turn += b.spin * dt; b.roll += b.spin * .7 * dt; b.yaw += b.spin * .23 * dt;
    // near the floor for the last time it comes to lie on its side
    if (Math.abs(b.vy) < 5 && low - b.y < .5) b.turn += (Math.round(b.turn / Math.PI) * Math.PI - b.turn) * Math.min(1, 14 * dt);
    if (b.still) b.turn = Math.round(b.turn / Math.PI) * Math.PI;
  }
  return list.filter((b) => b.age < STAYS);
}
/** How much of it is to be seen. */
export const leftOf = (b) => Math.min(1, (STAYS - b.age) / FADES);

function shaded(hex, k) { const n = parseInt(hex.slice(1), 16), c = (v) => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`; }
/** The battery about 0,0. turn: of its length on the picture, yaw: of its length towards us, roll: round its length. */
export function battery(g, { turn = 0, yaw = .5, roll = 0 }) {
  const ct = Math.cos(turn), st = Math.sin(turn), tilt = Math.sin(yaw) * .75, along = Math.sqrt(1 - tilt * tilt);
  const d = [ct * along, st * along, tilt], u = [-st, ct, 0], v = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
  const at = (l, r, i) => { const a = i / SIDES * Math.PI * 2 + roll, c = Math.cos(a) * r, s = Math.sin(a) * r; return [0, 1, 2].map((k) => d[k] * l + u[k] * c + v[k] * s); };
  const faces = [];
  const face = (color, points, out) => { if (out[2] <= 0) return; const lit = .62 + .55 * Math.max(0, out[0] * LIGHT[0] + out[1] * LIGHT[1] + out[2] * LIGHT[2]); faces.push([points.reduce((z, q) => z + q[2], 0) / points.length, shaded(color, lit), points]); };
  for (let j = 0; j < CASE.length - 1; j++) for (let i = 0; i < SIDES; i++) {
    const [l0, r0, color] = CASE[j], [l1, r1] = CASE[j + 1], slope = l1 - l0 > .001 ? (r0 - r1) / (l1 - l0) : 9, n = at(slope * .2, .2, i + .5), size = Math.hypot(...n);
    // slime has run down some of its sides
    const slimy = (j === 2 && (i % 5 < 2)) || (j === 3 && i % 6 === 1) || (j === 1 && i % 3 === 0);
    face(slimy ? (i % 2 ? SLIME : DEEP) : color, [at(l0, r0, i), at(l0, r0, i + 1), at(l1, r1, i + 1), at(l1, r1, i)], n.map((q) => q / size));
  }
  const cap = (l, r, color, way) => face(color, Array.from({ length: SIDES }, (_, i) => at(l, r, i)), d.map((q) => q * way));
  cap(CASE[0][0], CASE[0][1], CASE[0][2], -1); cap(CASE.at(-1)[0], CASE.at(-1)[1], CASE.at(-1)[2], 1);
  faces.sort((a, b) => a[0] - b[0]); for (const [, color, points] of faces) poly(g, color, ...points.flatMap(([x, y]) => [x, y]));
}
/** It stands on its crusted end and leaks from it; `wait`: its place in the round of drops, 0..1. */
export function leaking(g, t, wait, how) {
  battery(g, how);
  poly(g, DEEP, -.19, .27, -.08, .2, .03, .29, .12, .18, .19, .26, .17, .47, -.17, .47); poly(g, SLIME, -.18, .33, -.08, .26, .03, .35, .12, .25, .18, .32, .15, .46, -.16, .46);
  drip(g, t, -.09, .42, wait, .34); drip(g, t, .08, .42, wait + .45, .24);
}
/** What has run out under one that lies still, about its middle. */
export function puddle(g, b) {
  const k = 1 - Math.exp(-(b.lain ?? 0) * 1.6); if (k <= 0) return;
  for (const [color, wide, high] of [[DEEP, .42, .07], [SLIME, .34, .045]]) poly(g, color, ...ring(10, 1).map((v, i) => (i % 2 ? R + v * high * k : v * wide * k - Math.cos(b.turn) * .12)));
}
