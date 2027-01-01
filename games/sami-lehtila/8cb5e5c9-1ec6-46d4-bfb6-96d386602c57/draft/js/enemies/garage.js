// garage: what moves there, when and where, and how it looks
import { along } from '../motion.js';
import { ballRow, eyes, line, place, poly, rect, ring, shade } from '../props.js';
import { CAR, HINGE, PAINT, RUBBER, STACK, STEEL, VICE, WIRE, moving, smooth } from '../rooms/garage-plan.js';

// ---- the bonnet is the car's upper jaw. It gapes, trembles and snaps shut, and only
// the snap hurts. Shut, it lies still and can be stood on; it shivers, then flies open at once and rocks there.
// As it flies open it throws who stands on it up and to the left. Who comes down on it while it is
// open slides along it to its hinge.
// What lies in the mouth is held while it is shut, and from who is on the lid or over it, also
// for a moment after he has left: it is had from below.
const GAPE = .95, SNAP = .13, OPEN = .09;
/** Knows who is on the lid or over it, and for `wait` seconds after that who was. */
export const lidded = (wait) => (was, him, t) => {
  if (him.up > CAR.lid - .05 && him.x > CAR.x + 4.4 && him.x < CAR.x + 7.7) return was?.over ? was : { over: true };
  if (was?.over) return { left: t };
  return was && t - was.left < wait ? was : undefined;
};
/** gape, shut: how many seconds it stays open and shut; high, angle: how many tiles up it throws, and how steeply, in degrees. */
export const jawAt = (gape, shut, high, angle) => (t, mind) => {
  const s = t % (gape + SNAP + shut + OPEN), down = gape + SNAP, up = down + shut;
  const a = s < gape ? GAPE * (1 + .2 * Math.exp(-5 * s) * Math.sin(22 * s)) : s < down ? GAPE * (1 - ((s - gape) / SNAP) ** 2) : s < up ? 0 : GAPE * (s - up) / OPEN;
  const shake = s < gape ? smooth((s - gape + .75) / .6) : s > down && s < up ? smooth((s - up + .6) / .5) : 0, bite = s >= gape && s < down + .03;
  // the lid with its teeth, and the hump with its eyes; d along the lid, over it `high`
  const at = (d, high) => [HINGE.x + Math.cos(a) * d - Math.sin(a) * high, HINGE.up + Math.sin(a) * d + Math.cos(a) * high], hump = at(.82, .38), parts = [...ballRow(at(.25, -.02), at(HINGE.long - .2, -.02), .21), { x: hump[0], up: hump[1], r: .37 }];
  return { x: HINGE.x, up: HINGE.up, parts, a, shake, hit: s > down ? Math.max(0, 1 - (s - down) / .3) : 0, safe: !bite, holds: !!mind || (s >= gape && a < .3), flings: s >= up ? { high, angle, way: -1 } : undefined, slides: s < gape || s >= up ? [[HINGE.x, HINGE.up], at(HINGE.long - .1, .15)] : undefined, vy: bite ? 6 : 0 };
};
const teeth = (g, x0, x1, y0, y1, n, long) => {
  for (let i = 0; i < n; i++) {
    const w = (x1 - x0) / n, x = x0 + i * w, y = y0 + (y1 - y0) * (i + .5) / n, l = long * (i % 2 ? .75 : 1);
    poly(g, '#fff8e2', x + .02, y, x + w - .02, y, x + w / 2, y + l); poly(g, '#d3c49c', x + w / 2, y, x + w - .02, y, x + w / 2, y + l);
  }
};
export function jaw(g, h, t) {
  const { long } = HINGE, lip = .32;
  // a rag hangs out for a tongue
  const lick = Math.sin(t * 5) * .06;
  poly(g, '#b3203c', 1.9, lip, 2.36, lip + .02, 2.62, lip + .28, 2.56 + lick, lip + .95, 2.3 + lick, lip + .8, 2.32, lip + .3); poly(g, '#ff4f6b', 1.9, lip, 2.36, lip + .02, 2.56, lip + .28, 2.42 + lick, lip + .78, 2.32, lip + .3);
  g.save(); g.rotate(-h.a + Math.sin(t * 61) * .035 * h.shake);
  teeth(g, .45, long - .05, .06, .06, 6, .32);
  poly(g, shade(PAINT, -.45), 0, .1, 0, -.08, long, -.06, long + .06, .1); 
  poly(g, PAINT, 0, .03, 0, -.12, .3, -.2, long - .25, -.18, long + .06, -.03, long + .06, .03); poly(g, shade(PAINT, .4), 0, -.12, .3, -.2, long - .25, -.18, long + .02, -.05, long - .3, -.11, .3, -.13);
  poly(g, '#8c3a1c', 1.75, -.02, 1.85, -.13, 2.05, -.1, 2.16, .03, 1.9, .03);
  // eyes on the lid like a crocodile's
  poly(g, shade(PAINT, -.3), .3, -.17, .38, -.62, .6, -.76, 1.08, -.76, 1.26, -.6, 1.34, -.17); poly(g, PAINT, .3, -.17, .38, -.62, .6, -.76, .9, -.76, .8, -.17);
  place(g, .82, -.42, 2.1, () => eyes(g, [0, 0], 1), h.a * .45);
  g.restore();
  if (h.hit) for (const [x, y] of [[.25, -.3], [.5, 0], [.3, .3]]) line(g, '#ffe37a', .06, long + .1 + x * .4, .2 + y * .5, long + .1 + x, .2 + y);
}

// ---- the spanner whirls along its wire. The hub with its eyes does not turn.
const ARM = .86;
export const spannerAt = (period, spin) => moving((t) => {
  const k = .5 - .5 * Math.cos(t / period * Math.PI * 2), [ax, ah] = WIRE.from, [bx, bh] = WIRE.to, x = ax + (bx - ax) * k, up = ah + (bh - ah) * k, a = t * spin;
  return { x, up, a, parts: [[-.7, .25], [-.42, .13], [0, .34], [.4, .14], [.67, .31]].map(([d, r]) => ({ x: x + Math.cos(a) * d, up: up - Math.sin(a) * d, r })) };
});
export function spanner(g, h, t) {
  g.save(); g.rotate(h.a);
  g.lineWidth = .1; for (const from of [0, Math.PI]) for (const [r, c] of [[ARM - .04, '#e6f2ff55'], [.6, '#e6f2ff30']]) { g.strokeStyle = c; g.beginPath(); g.arc(0, 0, r, from - 1, from - .15); g.stroke(); }
  poly(g, '#2473c9', -.62, -.12, .5, -.1, .5, .12, -.62, .14); poly(g, '#5cb0ff', -.62, -.12, .5, -.1, .5, .0, -.62, .02);
  // the open jaws, one of them on a screw, and the ring at the other end
  poly(g, '#7f8d99', .4, -.17, .56, -.32, .9, -.33, .96, -.15, .68, -.1, .68, .12, .94, .16, .88, .33, .56, .32, .4, .17); poly(g, '#e9f2f8', .4, -.17, .56, -.32, .9, -.33, .96, -.15, .68, -.1, .6, -.02, .4, 0);
  for (const x of [.47, .53, .59]) line(g, '#46525c', .025, x, .08, x, .25);
  poly(g, '#7f8d99', ...ring(8, .24).map((v, i) => (i % 2 ? v : v - .7))); poly(g, '#e9f2f8', ...ring(8, .24).slice(8).map((v, i) => (i % 2 ? v : v - .7))); poly(g, '#2b343c', ...ring(6, .11).map((v, i) => (i % 2 ? v : v - .7)));
  g.restore();
  poly(g, '#17508f', ...ring(8, .34, .39)); poly(g, '#2f86e0', ...ring(8, .28, .39));
  place(g, 0, .01, 1.5, () => eyes(g, [0, 0], 1));
}

// ---- the tyres take turns: off the stack, across the floor in low hops, back again
const TYRE = { r: .58, wait: 1.5, turn: .3 }, TRACK = [[3, STACK.up], [5.3, 0], [7.6, 0], [9.9, 0], [12.2, 0], [14.5, 0], [16.6, 0]], HOPS = TRACK.length - 1;
/** The tyre at q with what hurts of it, which is lower and wider as it lands. */
const squashed = (q) => ({ ...q, parts: [-1, 1].map((d) => ({ x: q.x + d * .21 * q.flat, up: q.up - TYRE.r * .2 * q.flat, r: .6 * (1 - .2 * q.flat) })) });
/** n: 0 or 1, half a round apart. arc: how high a hop is; air: seconds in one. */
export const tyreAt = (n, arc, air) => moving((t) => squashed(tyreWay(n, arc, air, t)));
function tyreWay(n, arc, air, t) {
  const { r, wait, turn } = TYRE, loop = wait + turn + HOPS * 2 * air, s = (t + n * loop / 2) % loop;
  const still = (i, more) => ({ x: TRACK[i][0], up: TRACK[i][1] + r, r, flat: 0, wake: 1, shake: 0, roll: 0, ...more });
  if (s < wait) return still(0, { safe: true, wake: 1 - smooth((s - .1) / .2) + smooth((s - .6) / .2), shake: smooth((s - .7) / .4), flat: Math.max(0, 1 - s / .2) });
  const out = s < wait + HOPS * air, q = (s - wait - (out ? 0 : HOPS * air + turn)) / air;
  if (!out && q < 0) return still(HOPS, { flat: Math.sin(-q * air / turn * Math.PI) });
  const i = Math.min(HOPS - 1, Math.floor(q)), f = q - i, a = TRACK[out ? i : HOPS - i], b = TRACK[out ? i + 1 : HOPS - i - 1];
  const x = a[0] + (b[0] - a[0]) * f, near = Math.min(f, 1 - f);
  return { x, up: a[1] + (b[1] - a[1]) * f + r + 4 * (a[1] === b[1] ? arc : arc + .35) * f * (1 - f), r, flat: Math.max(0, 1 - near / .13), wake: 1, shake: 0, roll: (x - 3) / r };
}
export function tyre(g, h, t) {
  const { r } = TYRE, k = h.flat;
  g.translate(Math.sin(t * 67) * .045 * h.shake, r); g.scale(1 + k * .16, 1 - k * .2); g.translate(0, -r);
  if (k > .3 && !h.safe) for (const d of [-1, 1]) line(g, '#ffffff80', .05, d * .5, r - .02, d * .9, r - .16);
  // tread, sidewall, and the rim with its bolts
  for (let i = 0; i < 12; i++) { const a = h.roll + i / 12 * Math.PI * 2, at = (b, q) => [Math.cos(b) * q, Math.sin(b) * q]; poly(g, '#171a21', ...at(a, r - .08), ...at(a + .06, r + .03), ...at(a + .36, r + .03), ...at(a + .42, r - .08)); }
  poly(g, RUBBER, ...ring(12, r - .03, h.roll)); poly(g, '#59627a', ...ring(12, r - .03, Math.PI).slice(0, 14), ...ring(12, r - .12, Math.PI).slice(0, 14).reverse().flatMap((_, i, l) => (i % 2 ? [] : [l[i + 1], l[i]])));
  poly(g, '#f4efe2', ...ring(12, r - .15, h.roll)); poly(g, '#c42f3a', ...ring(12, r - .2, h.roll)); poly(g, '#ff5a55', ...ring(12, r - .2, Math.PI * .9).slice(0, 14));
  for (let i = 0; i < 5; i++) { const a = h.roll + i / 5 * Math.PI * 2; rect(g, '#ffd9a0', Math.cos(a) * .3 - .03, Math.sin(a) * .3 - .03, .06, .06); }
  place(g, 0, 0, 1.75, () => eyes(g, [0, 0], h.wake));
}

// ---- the hammer, its handle caught in the vice, slams the shelf beside it. Then
// it is out of breath, and that is the time to jump over it.
const HAMMER = { long: 1.62, slam: .15, lie: 1.2, lift: .8 };
export const hammerAt = (wait) => (t) => {
  const { long, slam, lie, lift } = HAMMER, s = t % (wait + slam + lie + lift), down = wait + slam, flat = Math.PI / 2;
  const a = along(s, [[0, 0], [wait * .35, 0], [wait * .6, -.24], [wait, -.28], [wait + slam * .5, .5], [down, flat], [down + .09, flat - .1], [down + .18, flat], [down + lie, flat], [down + lie + lift * .4, 1.1], [down + lie + lift, 0], [99, 0]]);
  // d: along the handle, side: across it, to the claw's side
  const at = (d, side = 0) => [VICE.x - Math.sin(a) * d + Math.cos(a) * side, VICE.up + Math.cos(a) * d + Math.sin(a) * side], head = [[-.22, .27], [.08, .27], [.45, .16]].map(([side, r]) => { const [x, up] = at(long, side); return { x, up, r }; }), blow = s > wait && s < down + .1;
  return { x: VICE.x, up: VICE.up, a, parts: [...ballRow(at(0), at(long - .3), .1), ...head], blow, hit: s > down ? Math.max(0, 1 - (s - down) / .3) : 0, tired: s > down + .15 && s < down + lie ? 1 : 0, shake: s < wait ? smooth((s / wait - .5) * 3) : 0, safe: !blow, vx: blow ? -9 : 0, vy: blow ? 5 : 0 };
};
export function hammer(g, h, t) {
  const { long } = HAMMER;
  if (h.hit) for (const [x, y] of [[-.75, -.1], [-.6, -.45], [.6, -.35]]) line(g, '#ffe37a', .07, -long + x * .8, .4 + y * .6, -long + x * (1.2 + h.hit * .4), .4 + y * 1.5);
  g.rotate(-h.a + Math.sin(t * 59) * .03 * h.shake);
  if (h.blow && !h.hit) for (const d of [.9, 1.3, 1.6]) line(g, '#ffffff80', .06, .35, -d, .95, -d - .18);
  poly(g, '#a5642a', -.09, .25, -.07, -long, .07, -long, .11, .25); poly(g, '#eab06a', -.09, .25, -.07, -long, 0, -long, 0, .25); rect(g, '#d8323f', -.1, -.62, .2, .3); rect(g, '#ff7a70', -.1, -.62, .09, .3);
  // the head: its face to the left, the claw to the right
  g.translate(0, -long);
  poly(g, '#6b3fc4', -.3, -.24, .16, -.28, .5, -.2, .66, .1, .4, -.02, .2, .22, -.3, .22); poly(g, '#a37bff', -.3, -.24, .16, -.28, .5, -.2, .3, -.12, -.3, -.06);
  poly(g, '#8b96a0', -.46, -.29, -.3, -.24, -.3, .22, -.46, .28); poly(g, '#f0f6fa', -.46, -.29, -.3, -.24, -.3, 0, -.46, 0);
  place(g, 0, -.02, 1.55, () => eyes(g, [0, 0], h.tired ? .45 : 1), h.a * .7);
  if (h.tired) for (const d of [-1, 1]) { const f = (t * 1.6 + d * .25 + 1) % 1; poly(g, '#7fd4ff', .3 + f * .5, d * .2, .4 + f * .5, d * .2 - .05, .46 + f * .5, d * .2, .4 + f * .5, d * .2 + .05); }
}
