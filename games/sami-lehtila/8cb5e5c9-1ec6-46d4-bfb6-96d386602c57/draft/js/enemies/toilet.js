// toilet: what moves there, when and where, and how it looks
import { ballRow, eyes, line, place, poly, rect, ring, shade } from '../props.js';
import { HOOK, REEL, RIM, TANK, TAU, WOOD, lid } from '../rooms/toilet-plan.js';

const clamp = (v) => Math.max(0, Math.min(1, v));
const RED = '#e23b36';
const HIGH = 4.5, FOAM = .2; // FOAM: how high over the rim the jet begins to hurt, over the head of one who crouches before the pot
const openLid = (g) => { poly(g, shade(WOOD, -.3), -.5, 0, -.54, -.62, -.36, -.98, .36, -.98, .54, -.62, .5, 0); poly(g, WOOD, -.42, 0, -.45, -.6, -.3, -.89, .3, -.89, .45, -.6, .42, 0); poly(g, shade(WOOD, .2), -.42, 0, -.45, -.6, -.3, -.89, -.02, -.89, -.2, 0); };
function duck(g) {
  poly(g, '#e79a12', -.5, -.36, -.66, -.62, -.4, -.5, .1, -.42, .46, -.34, .4, -.06, .2, .06, -.3, .06, -.46, -.1);
  poly(g, '#ffd21f', -.5, -.36, -.66, -.62, -.36, -.5, .12, -.46, .44, -.36, .2, -.16, -.3, -.08, -.46, -.12);
  poly(g, '#ffe985', -.3, -.36, .04, -.38, .12, -.24, -.12, -.14, -.28, -.2);
  poly(g, '#ffd21f', -.04, -.44, -.12, -.74, .02, -.96, .3, -.98, .46, -.78, .4, -.48, .2, -.38); poly(g, '#ffe985', -.12, -.74, .02, -.96, .3, -.98, .1, -.8); poly(g, '#f0ae17', .3, -.98, .46, -.78, .4, -.48, .2, -.38, .3, -.6);
  poly(g, '#ff6a1f', .4, -.72, .72, -.66, .7, -.54, .4, -.5); poly(g, '#d94a10', .4, -.6, .71, -.6, .7, -.54, .4, -.5);
  // left over from the party
  poly(g, '#d9308a', -.04, -.94, .3, -.98, .06, -1.4); poly(g, '#ff7abf', -.04, -.94, .1, -.96, .06, -1.4); poly(g, '#7df0ff', .0, -1.08, .22, -1.1, .17, -1.18, .02, -1.16); rect(g, '#fff6a8', -.01, -1.47, .13, .12);
  eyes(g, [.2, -.72], 1);
}
export const jetHeight = (t, k) => HIGH * k + (k === 1 ? Math.sin(t * 19) * .08 : 0);
/** What hurts of the jet: the water, its crown, and the duck with its hat on top. high: from the rim to the back of the duck. */
export function jetParts(x, up, high) {
  const tall = Math.max(.1, high - .85);
  return [{ x, up: up + FOAM, w: .88, h: Math.max(.1, tall - FOAM) }, { x, up: up + tall - .35, w: 1.3, h: .5 }, { x: x - .06, up: up + tall, w: 1.05, h: .52 }, { x: x + .17, up: up + tall + .73, r: .3 }, { x: x + .1, up: up + tall + 1.1, w: .22, h: .28 }];
}
export function drawDuck(g, d, t) {
  if (d.phase === 'swim') {
    if (d.up < RIM + .2 || (d.up > TANK - 1.2 && d.up < TANK + .1)) return;
    const k = 1 + Math.sin(t * 34) * .1;
    if (d.flat) g.rotate(Math.PI / 2);
    poly(g, '#a35f16', -.17, -.66, .17, -.66, .4 * k, -.28, .4 * k, .28, .17, .66, -.17, .66, -.4 * k, .28, -.4 * k, -.28);
    poly(g, '#e6a02c', -.17, -.66, .06, -.66, .16, -.26, .16, .26, .06, .66, -.17, .66, -.4 * k, .28, -.4 * k, -.28); poly(g, '#ffd98a', -.13, -.56, -.05, -.56, -.15, -.2, -.15, .2, -.3, .2, -.3, -.24);
    if (d.flat) g.rotate(-Math.PI / 2);
    eyes(g, [0, 0], 1);
    return;
  }
  if (d.phase === 'peek') {
    const up = .1 + .3 * d.k * (.75 + .25 * Math.sin(t * 38));
    poly(g, '#18262c', -.46, .1, -.46, -up, .46, -up + .06, .46, .1); poly(g, '#ffd21f', -.3, .1, -.26, -up + .06, .26, -up + .1, .3, .1); eyes(g, [0, -.05], clamp(d.k * 2.5));
    place(g, 0, .0, 1, () => lid(g, up, Math.sin(t * 38) * .07));
    for (let i = 0; i < 5; i++) { const a = (t * 2.4 + i * .21) % 1, side = i % 2 ? 1 : -1; poly(g, '#7fd4ff', side * (.45 + a * .4), -.1 - Math.sin(a * 3.1) * .6 * d.k, side * (.45 + a * .4) + .06, .02 - Math.sin(a * 3.1) * .6 * d.k, side * (.45 + a * .4) - .06, .02 - Math.sin(a * 3.1) * .6 * d.k); }
    return;
  }
  const tall = d.high - .85, w = (n) => Math.sin(t * 27 + n * 2.3) * .06, steps = 6;
  g.save(); g.translate(0, .1); openLid(g); g.restore();
  // the jet: three widths of water with a wavy edge, wider where it falls apart at the top
  for (const [c, r, up] of [['#1f7fd0', .43, 1], ['#46b4f5', .32, .99], ['#bfeaff', .13, .95]]) {
    const pts = [];
    for (let i = 0; i <= steps; i++) pts.push(-(r + (i === steps ? .16 : 0) * r * 2) + w(i + r * 9), -tall * up * i / steps);
    for (let i = steps; i >= 0; i--) pts.push((r + (i === steps ? .16 : 0) * r * 2) + w(i + 4 + r * 9), -tall * up * i / steps);
    poly(g, c, ...pts);
  }
  for (let i = 0; i < 4; i++) { const y = -tall * ((t * 2.6 + i / 4) % 1); poly(g, '#e9f9ff', -.24 + (i % 2) * .3, y, -.12 + (i % 2) * .3, y - .22, -.06 + (i % 2) * .3, y); }
  // water falling off both sides of the crown and foam round the seat
  for (const s of [-1, 1]) {
    poly(g, '#1f7fd0', s * .2, -tall - .12, s * .52, -tall - .2 + w(1), s * .76, -tall + .12 + w(2), s * .7, -tall + .62 + w(3), s * .58, -tall + .28, s * .34, -tall + .12);
    poly(g, '#8fdcff', s * .2, -tall - .12, s * .5, -tall - .2 + w(1), s * .68, -tall + .08 + w(2), s * .42, -tall + .02);
    for (let i = 0; i < 4; i++) { const a = (t * 1.9 + i * .27 + (s > 0 ? .13 : 0)) % 1, x = s * (.5 + a * .55), y = -tall * .96 + a * a * 2.6 - .35 * Math.sin(a * 3.1); if (y < -.1) poly(g, i % 2 ? '#8fdcff' : '#46b4f5', x, y - .14, x + .07, y, x, y + .06, x - .07, y); }
    poly(g, '#e9f9ff', s * .02, .14, s * .2, -.24 + w(5), s * .42, -.3 + w(6), s * .62, -.12 + w(7), s * .6, .14);
  }
  g.save(); g.translate(0, -tall - .02); g.rotate(Math.sin(t * 13) * .12); duck(g); g.restore();
}

// ---- the plunger: hops along the floor, sticks to it and pulls itself loose.
const STOPS = [14.9, 16.15, 17.4, 16.15];
const STICK = .5;
const HOP = .6;
export function plungerAt(t) {
  const n = Math.floor(t / (STICK + HOP)), at = t - n * (STICK + HOP), a = STOPS[n % 4], b = STOPS[(n + 1) % 4], f = clamp((at - STICK) / HOP);
  const v = f > 0 ? 1 / HOP : 0;
  const x = a + (b - a) * f, up = 4 * 1.45 * f * (1 - f), stuck = at / STICK, still = f === 0, land = still ? Math.max(0, 1 - stuck * 2.5) : 0, pull = still ? clamp(stuck * 2 - 1) : 0;
  const tall = still ? 1 - .4 * land * Math.cos(stuck * 20) + .28 * pull : 1.12, wide = 1 / Math.sqrt(tall), sway = still ? Math.sin(stuck * 24) * .3 * land : Math.sign(b - a) * .2 * Math.cos(f * Math.PI);
  const stick = (d) => [x + Math.sin(sway * .4) * .6 * tall + Math.sin(sway * 1.4) * d * tall, up + (Math.cos(sway * .4) * .6 + Math.cos(sway * 1.4) * d) * tall];
  return { x, up, parts: [{ x, up, w: .92 * wide, h: .4 * tall }, { x, up: up + .38 * tall, w: .55 * wide, h: .28 * tall }, ...ballRow(stick(.1), stick(.88), .09)], vx: (b - a) * v, vy: -4 * 1.45 * (1 - 2 * f) * v, f, stuck, land, pull, tall, wide, sway };
}
export function drawPlunger(g, p, t) {
  const stuck = p.f === 0, { tall, wide } = p, sway = p.sway + Math.sin(t * 60) * .04 * p.pull;
  if (stuck && p.stuck < .3) for (const s of [-1, 1]) line(g, '#ffffffb0', .05, s * .55, -.08, s * (.68 + p.stuck), -.16);
  g.save(); g.rotate(sway * .4); g.scale(wide, tall);
  g.save(); g.translate(0, -.6); g.rotate(sway); rect(g, '#b5702a', -.075, -.86, .15, .92); rect(g, '#f0b45c', -.075, -.86, .06, .92); poly(g, '#ffd21f', -.1, -.8, -.1, -.92, 0, -.98, .1, -.92, .1, -.8); g.restore();
  poly(g, shade(RED, -.35), -.46, 0, -.46, -.1, .46, -.1, .46, 0);
  poly(g, shade(RED, -.2), -.44, -.08, -.38, -.4, -.2, -.58, -.12, -.68, .12, -.68, .2, -.58, .38, -.4, .44, -.08); poly(g, RED, -.44, -.08, -.38, -.4, -.2, -.58, -.12, -.68, .02, -.68, .06, -.4, .08, -.08); poly(g, '#ff8a78', -.36, -.16, -.31, -.38, -.17, -.53, -.12, -.5, -.22, -.34, -.26, -.16);
  eyes(g, [.02, -.3], 1); g.restore();
}
const CORD = 3.55;
const SWING = .92;
const BEAT = 3.4;
export function brushAt(t) {
  const w = TAU / BEAT, a = Math.sin(t * w) * SWING, va = Math.cos(t * w) * SWING * w;
  const at = (far) => [HOOK[0] + Math.sin(a) * far, HOOK[1] - Math.cos(a) * far], [x, up] = at(CORD);
  return { x, up, parts: [{ x, up, r: .51 }, ...ballRow(at(CORD - .55), at(CORD - 1.72), .1)], a, vx: Math.cos(a) * va * CORD, vy: -Math.sin(a) * va * CORD, go: va };
}
export function drawBrush(g, b, t) {
  g.save(); g.rotate(-b.a);
  for (let y = -CORD; y < -1.75; y += .16) rect(g, Math.round(y / .16) % 2 ? '#ffd873' : '#a8741f', -.04, y, .08, .14);
  g.lineWidth = .06; for (const [r, k] of [[CORD * .95, .55], [CORD * 1.05, .4]]) { g.strokeStyle = `rgba(255,255,255,${k * Math.min(1, Math.abs(b.go) * .5)})`; const mid = Math.PI / 2, s = Math.sign(b.go); g.beginPath(); g.arc(0, -CORD, r, mid + s * .17, mid + s * (.17 + .18 * Math.abs(b.go)), s < 0); g.stroke(); }
  poly(g, '#6a3fb0', -.08, -.4, -.1, -1.7, .1, -1.7, .08, -.4); poly(g, '#a67cf0', -.08, -.4, -.1, -1.7, -.02, -1.7, -.02, -.4); poly(g, '#6a3fb0', ...ring(8, .13).map((v, i) => (i % 2 ? v - 1.74 : v))); rect(g, '#6a3fb0', -.18, -.56, .36, .12);
  const n = 18, spikes = (r1, r2, from) => Array.from({ length: n * 2 }, (_, i) => { const a = from + i / (n * 2) * TAU, r = i % 2 ? r2 : r1 + Math.sin(t * 22 + i) * .02; return [Math.cos(a) * r, Math.sin(a) * r]; }).flat();
  poly(g, '#2f8f2c', ...spikes(.54, .42, .1)); poly(g, '#6fdc3f', ...spikes(.45, .32, .25)); poly(g, '#b9ff7a', -.34, -.12, -.2, -.33, .02, -.38, -.1, -.2, -.24, -.04);
  g.restore(); eyes(g, [Math.sign(b.go) * .06, .02], 1);
}
const SHAKE = .8;
const DROP = .75;
const WIND = 1.7;
const ROUND = SHAKE + DROP + WIND;
export function rollAt(t) {
  const at = (t + 1.2) % ROUND, long = REEL.top - REEL.low;
  const put = (f, v, more) => ({ x: REEL.x, up: REEL.top - long * f, r: .52 * (1 - .14 * f), vy: v * long, f, ...more });
  if (at < SHAKE) return put(0, 0, { shake: at / SHAKE });
  const d = (at - SHAKE) / DROP;
  if (d < 1) return put(d * d, 2 * d / DROP, { shake: 0 });
  const u = (d - 1) * DROP / WIND;
  return put((1 + Math.cos(u * Math.PI)) / 2, -Math.sin(u * Math.PI) / 2 * Math.PI / WIND, { shake: 0 });
}
export function drawRoll(g, r, t) {
  const long = REEL.top - r.up, wave = (y) => Math.sin(y * 1.6 + t * 7) * .1 * Math.min(1, y / 2) * Math.min(1, (long - y) / 1.5);
  g.save(); g.translate(Math.sin(t * 66) * .06 * r.shake, 0);
  // the strip between the reel and the roll, with its tear lines
  if (long > .3) {
    for (let y = 0; y < long; y += .3) { const b = Math.min(long, y + .3), top = -long + y - .1, x = .34 + wave(y), x2 = .34 + wave(b); poly(g, '#f7f3ff', x - .22, top, x + .12, top, x2 + .12, top + b - y + .01, x2 - .22, top + b - y + .01); poly(g, '#c9c3ea', x + .04, top, x + .12, top, x2 + .12, top + b - y + .01, x2 + .04, top + b - y + .01); if (Math.round(y / .3) % 3 === 2) line(g, '#8f86c9', .03, x - .22, top, x + .12, top); }
  }
  const size = 1 - .14 * r.f, turn = r.f * 26;
  g.scale(size, size);
  poly(g, '#b9b1e6', ...ring(12, .54, .1)); g.save(); g.rotate(turn); poly(g, '#ffffff', ...ring(12, .49)); poly(g, '#dcd6fa', 0, 0, ...ring(12, .49).slice(0, 10)); for (const k of [.4, .31]) { const p = ring(12, k); line(g, '#a79fdb', .025, ...p, p[0], p[1]); } poly(g, '#c07c3e', ...ring(10, .2)); poly(g, '#5b3318', ...ring(10, .13)); g.restore();
  eyes(g, [0, -.12], 1); g.restore();
}
