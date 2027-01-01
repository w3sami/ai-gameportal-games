// gym: what moves there, when and where, and how it looks
import { pendulum } from '../motion.js';
import { ballRow, eyes, line, place, poly, rect, ring, shade } from '../props.js';
import { BAR, STEEL, moving, smooth } from '../rooms/gym-plan.js';

// ---- the punch bag swings from the ceiling
const BAG = { x: 5.9, up: 11.3, long: 4.9, reach: .39, period: 2.8 };
export const bagAt = moving((t) => { const at = pendulum(t, BAG), end = (d) => [at.x + Math.sin(at.a) * d, at.up - Math.cos(at.a) * d]; return { ...at, parts: ballRow(end(-.76), end(.71), .56) }; });
export function bag(g, h, t) {
  const { long } = BAG;
  const speed = Math.cos(t / BAG.period * Math.PI * 2);
  g.rotate(-h.a);
  place(g, 0, -long, 1, () => { poly(g, '#59646e', -.3, -.14, .3, -.14, .14, .12, -.14, .12); poly(g, '#87939d', -.3, -.14, 0, -.14, -.02, .12, -.14, .12); }, h.a);
  for (const [y, k] of [[-.7, .6], [0, .8], [.7, 1]]) if (Math.abs(speed) > .5) line(g, '#ffffff60', .05, -Math.sign(speed) * .72, y, -Math.sign(speed) * (.72 + Math.abs(speed) * k * .7), y - .05);
  for (let y = -long; y < -2; y += .24) { rect(g, '#59646e', -.05, y, .1, .15); rect(g, STEEL, -.025, y + .14, .05, .1); }
  for (const x of [-.42, -.14, .14, .42]) line(g, '#4a545d', .05, 0, -1.95, x, -1.25);
  poly(g, '#d9b45a', -.1, -2.04, .1, -2.04, .1, -1.86, -.1, -1.86);
  poly(g, '#8f1424', -.52, -1.2, -.4, -1.32, .4, -1.32, .52, -1.2, .57, 0, .52, 1.12, .36, 1.27, -.36, 1.27, -.52, 1.12, -.57, 0);
  poly(g, '#d3202f', -.52, -1.2, -.4, -1.32, .12, -1.32, .2, 0, .12, 1.27, -.36, 1.27, -.52, 1.12, -.57, 0);
  poly(g, '#f5524d', -.52, -1.2, -.4, -1.32, -.22, -1.32, -.26, 0, -.24, 1.27, -.36, 1.27, -.52, 1.12, -.57, 0);
  poly(g, '#2a1a22', -.52, -1.2, -.4, -1.32, .4, -1.32, .52, -1.2, .53, -1, -.53, -1); poly(g, '#4d3440', -.52, -1.2, -.4, -1.32, .1, -1.32, .13, -1, -.53, -1);
  poly(g, '#2a1a22', -.53, .92, .53, .92, .52, 1.12, .36, 1.27, -.36, 1.27, -.52, 1.12); poly(g, '#4d3440', -.53, .92, .12, .92, .11, 1.27, -.36, 1.27, -.52, 1.12);
  // tape over a split seam
  for (const a of [.5, -.45]) place(g, .02, .52, 1, () => { rect(g, '#f0e2bd', -.27, -.07, .54, .14); rect(g, '#c9b98e', -.27, .03, .54, .04); }, a);
  place(g, 0, -.38, 1.9, () => eyes(g, [0, 0], 1));
  line(g, '#4a0a16', .07, -.2, .1, -.07, .03, .07, .03, .2, .1);
}

// ---- the exercise ball hops over the vaulting box and back
const BALL = { r: .62, hop: .9, arc: 1.55, stops: [[8.1, 0], [9.6, 2.4], [11.5, 0], [9.6, 2.4]] };
/** How flat it is at f of a hop, 1 on the floor and 0 in the air. */
const flatAt = (f) => Math.max(0, 1 - Math.min(f, 1 - f) / .1);
export const ballAt = moving((t) => {
  const n = t / BALL.hop, i = Math.floor(n) % 4, f = n - Math.floor(n), [ax, ah] = BALL.stops[i], [bx, bh] = BALL.stops[(i + 1) % 4];
  const x = ax + (bx - ax) * f, up = ah + (bh - ah) * f + BALL.r + 4 * BALL.arc * f * (1 - f), flat = flatAt(f);
  return { x, up, f, to: Math.sign(bx - ax), parts: [-1, 1].map((d) => ({ x: x + d * .28 * flat, up: up - BALL.r * .24 * flat, r: .65 * (1 - .24 * flat) })) };
});
export function ball(g, h, t) {
  const { r } = BALL, near = Math.min(h.f, 1 - h.f), flat = flatAt(h.f), long = near > .1 && near < .35 ? .06 : 0;
  g.translate(0, r); g.scale(1 + flat * .2 - long, 1 - flat * .24 + long); g.translate(0, -r);
  if (flat > .2) for (const d of [-1, 1]) line(g, '#ffffff90', .05, d * .5, r - .02, d * (.72 + flat * .2), r - .12);
  const at = (a, k) => [Math.cos(a) * r * k, Math.sin(a) * r * k], roll = h.x * 1.6;
  // light comes from the upper left, whatever the turn
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + roll, b = a + Math.PI / 6 + .02, k = Math.cos((a + b) / 2 + 2.3); poly(g, k > 0 ? shade('#8a4df0', k * .3) : shade('#8a4df0', k * .38), 0, 0, ...at(a, 1.06), ...at(b, 1.06)); }
  for (const k of [.98, .7]) { const pts = ring(12, r * k, roll); line(g, k > .9 ? '#c9a6ff' : '#5b28b5', .045, ...pts, pts[0], pts[1]); }
  poly(g, '#ffffffb0', -.36, -.26, -.2, -.42, -.12, -.36, -.28, -.2);
  place(g, h.to * .12, -.02, 1.8, () => eyes(g, [0, 0], 1), 0, h.to);
  line(g, '#35106e', .06, h.to * .12 - .14, .3, h.to * .12, .24, h.to * .12 + .14, .3);
}
// the discs on either end of the bar: how far out, radius, width, colour
const DISCS = [[1.06, .75, .24, '#19b36b'], [1.31, .62, .2, '#ffc928'], [1.5, .42, .15, '#ff5a3c']];
export const barAt = moving((t) => {
  const s = t % BAR.period, { x, low, high } = BAR, put = (k, more) => {
    const up = low + (high - low) * k, bend = more.bend ?? 0, part = (dx, w, h) => ({ x: x + dx, up: up + .75 - bend * (dx / 1.4) ** 2 - h / 2, w, h });
    return { x, up, bend: 0, shake: 0, hit: 0, ...more, parts: [part(0, 3.4, .17), part(0, .88, .52), ...DISCS.flatMap(([dx, r, w]) => [part(-dx, w, r * 2), part(dx, w, r * 2)])] };
  };
  if (s < .9) return put(Math.abs(Math.sin(s * 9)) * .05 * Math.max(0, 1 - s / .6), { hit: Math.max(0, 1 - s / .35), bend: Math.cos(s * 24) * .12 * Math.max(0, 1 - s / .6) });
  if (s < 2) { const f = (s - .9) / 1.1; return put(smooth(f) + Math.sin(f * Math.PI * 3) * .05 * (1 - f), { bend: .16 * Math.sin(f * Math.PI), shake: .3 }); }
  if (s < 4.2) return put(1, { shake: smooth((s - 2.9) / .9) });
  return put(1 - ((s - 4.2) / .2) ** 2, { bend: -.14 });
});
export function barbell(g, { bend = 0, shake = 0, hit = 0 }, t) {
  g.translate(Math.sin(t * 67) * .05 * shake, 0);
  for (let i = 0; i < 6; i++) if (shake > .35) { const a = (t * 1.9 + i * .37) % 1, d = i % 2 ? 1 : -1, x = d * (.3 + a * .6), y = -1.1 - Math.sin(a * Math.PI) * .5; poly(g, '#7fd4ff', x, y - .11, x + .055, y + .02, x, y + .07, x - .055, y + .02); }
  if (hit) for (const d of [-1, 1]) for (const [x, y] of [[.22, .55], [.42, .3], [.5, 0]]) line(g, '#ffe37a', .06, d * (1.62 + x * .5), -.75 - y, d * (1.62 + x * (1 + hit)), -.75 - y * 1.7);
  g.rotate(Math.sin(t * 31) * .025 * shake);
  const y = (x) => -.75 + bend * (x / 1.4) ** 2, bar = [-1.72, -1.1, -.5, 0, .5, 1.1, 1.72].flatMap((x) => [x, y(x)]);
  line(g, '#5f6b76', .15, ...bar); g.save(); g.translate(0, -.035); line(g, '#e4eef5', .06, ...bar); g.restore();
  for (const d of [-1, 1]) for (const [x, r, w, c] of DISCS) {
    const m = y(x), l = d * x - w / 2, b = r * .16;
    poly(g, shade(c, -.32), l, m - r + b, l + .05, m - r, l + w - .05, m - r, l + w, m - r + b, l + w, m + r - b, l + w - .05, m + r, l + .05, m + r, l, m + r - b);
    poly(g, c, l, m - r + b, l + .05, m - r, l + w * .6, m - r, l + w * .6, m + r * .25, l, m + r * .55); poly(g, shade(c, .45), l, m - r + b, l + .05, m - r, l + w * .3, m - r, l + w * .3, m, l, m + r * .1);
  }
  // the face sits on the padding round the middle of the bar
  const m = y(0); poly(g, '#8c1f58', -.44, m - .2, -.36, m - .26, .36, m - .26, .44, m - .2, .44, m + .2, .36, m + .26, -.36, m + .26, -.44, m + .2); poly(g, '#e0408f', -.44, m - .2, -.36, m - .26, .36, m - .26, .3, m, -.44, m + .1);
  place(g, 0, m, 1.9, () => eyes(g, [0, 0], 1));
}

// ---- the boxing glove lunges out of its box along the shelf
const GLOVE = { x: 18.15, up: 7.72, reach: 4.1, period: 4 };
export const gloveAt = moving((t) => {
  const s = (t + 1.4) % GLOVE.period, { x, up, reach } = GLOVE;
  const out = s < 1.7 ? 0 : s < 2.5 ? -.05 * smooth((s - 1.7) / .7) : s < 2.68 ? smooth((s - 2.5) / .18) : s < 3 ? 1 - Math.sin((s - 2.68) * 40) * .02 : 1 - smooth((s - 3) / .85);
  const wake = smooth((s - 1.7) / .3) * (s < 3.7 ? 1 : 1 - smooth((s - 3.7) / .3));
  const fist = x - out * reach;
  return { x: fist, up, parts: [{ x: fist - .18, up: up - .04, r: .52 }, { x: fist - .1, up: up + .46, r: .25 }, { x: fist + .5, up: up - .41, w: .4, h: .8 }], out, wake, tense: s > 1.7 && s < 2.5 ? smooth((s - 1.7) / .7) : 0, blow: s > 2.5 && s < 2.85, safe: out < .08 };
});
export function glove(g, h, t) {
  const back = h.out * GLOVE.reach + .72, n = 6, d = (back - .45) / n, tall = Math.min(.36, .42 - d * .16);
  // the lazy tongs behind it
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const x = .45 + i * d; line(g, s < 0 ? '#5f6b76' : '#b9c6d0', .085, x, s * tall, x + d, -s * tall); }
  for (let i = 0; i <= n; i++) for (const s of [-1, 1]) rect(g, '#ffce4a', .45 + i * d - .045, s * tall - .045, .09, .09);
  g.translate(Math.sin(t * 63) * .05 * h.tense, Math.sin(t * 47) * .03 * h.tense);
  if (h.blow) for (const [y, l] of [[-.5, .9], [0, 1.3], [.5, .8]]) line(g, '#ffffff80', .06, .75, y, .75 + l, y);
  // cuff
  poly(g, '#aebdc9', .3, -.3, .66, -.4, .7, .42, .3, .34); poly(g, '#ffffff', .3, -.3, .66, -.4, .68, .02, .3, .02); poly(g, '#ffce4a', .46, -.35, .56, -.38, .58, .39, .46, .37);
  // the fist, its knuckles to the left, and the thumb lying along its top
  poly(g, '#0f3f9e', .36, -.32, -.1, -.46, -.5, -.42, -.7, -.16, -.7, .18, -.52, .46, -.14, .56, .2, .5, .36, .36);
  poly(g, '#1f6df0', .36, -.32, -.1, -.46, -.5, -.42, -.7, -.16, -.7, .18, -.5, .26, -.1, .3, .36, .16);
  poly(g, '#5d9dff', -.5, -.42, -.7, -.16, -.7, .18, -.58, .1, -.54, -.14, -.4, -.34);
  line(g, '#0b2f7a', .04, -.5, .3, -.1, .36, .34, .24);
  poly(g, '#0b2f7a', .38, -.28, .2, -.52, -.1, -.7, -.36, -.68, -.44, -.52, -.3, -.4, .04, -.3, .3, -.16);
  poly(g, '#3f86f7', .34, -.32, .18, -.52, -.1, -.7, -.36, -.68, -.4, -.54, -.26, -.46, .06, -.38); poly(g, '#9cc6ff', .1, -.58, -.1, -.7, -.36, -.68, -.38, -.61, -.12, -.6);
  place(g, -.24, -.02, 1.75, () => eyes(g, [0, 0], h.wake), 0, -1);
}
