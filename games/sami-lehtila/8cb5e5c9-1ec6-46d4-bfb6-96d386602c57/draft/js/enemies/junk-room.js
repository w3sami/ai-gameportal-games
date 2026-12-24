// junk room: what moves there, when and where, and how it looks
import { along } from '../motion.js';
import { eyes, line, place, poly, rect, ring, rnd, shade } from '../props.js';
import { FRIDGE, PIPE, blowing, clamp, moving, smooth } from '../rooms/junk-room-plan.js';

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

// ---- the bicycle rides on its own: from the left door to the mattress, which throws it back
const BIKE = { from: 3.3, to: 13.75, turn: .55, wheel: .44, base: .62 };
/** speed: tiles a second. */
export const bikeAt = (speed) => moving((t) => {
  const { from, to, turn } = BIKE, ride = (to - from) / speed, s = t % (2 * (ride + turn)), out = s < ride + turn, q = out ? s : s - ride - turn, f = clamp(q / ride), r = clamp((q - ride) / turn);
  const x = out ? from + (to - from) * f : to - (to - from) * f, face = (out ? 1 : -1) * Math.cos(r * Math.PI), rear = Math.sin(r * Math.PI);
  return { x, up: 0, parts: [-.62, .62].map((d) => ({ x: x + d * face, up: .44 + (d > 0 ? .6 : 0) * rear, r: .4 - .2 * rear })).concat({ x, up: .3 * (1 + rear), w: .2 + .7 * Math.abs(face), h: .85 }), face: Math.abs(face) < .15 ? .15 * (Math.sign(face) || 1) : face, rear, roll: (out ? 1 : -1) * (x - from) / BIKE.wheel };
});
export function bike(g, h, t) {
  const { wheel: r, base } = BIKE, dir = Math.sign(h.face), spin = h.roll * dir, bump = Math.abs(Math.sin(t * 13)) * .03;
  g.scale(h.face, 1); g.translate(-base, -r); g.rotate(-h.rear * .5); g.translate(base, r - bump);
  if (!h.rear) for (const [y, l] of [[-.35, .5], [-.75, .35], [-1.05, .45]]) line(g, '#ffffff70', .05, -1.2 - l, y, -1.2, y);
  const wheel = (x, bent) => place(g, x, -r, 1, () => {
    g.scale(1, bent);
    disc(g, '#20242e', 0, 0, r, 14); disc(g, '#e9eef2', 0, 0, r - .07, 14); disc(g, '#5a6472', 0, 0, r - .11, 14);
    for (let i = 0; i < 4; i++) line(g, '#dfe8ee', .025, Math.cos(i * TAU / 8) * r * .8, Math.sin(i * TAU / 8) * r * .8, -Math.cos(i * TAU / 8) * r * .8, -Math.sin(i * TAU / 8) * r * .8);
    disc(g, '#ffce4a', 0, 0, .08, 6);
  }, spin);
  wheel(-base, 1); wheel(base, .93);
  const hub = [-base, -r], foot = [-.08, -.36], seat = [-.26, -1.02], head = [.42, -1.06], pink = '#ff3d7f', deep = '#b81e57';
  line(g, deep, .11, ...hub, ...foot, ...head); line(g, pink, .1, ...hub, ...seat, ...head); line(g, pink, .1, ...seat, ...foot); line(g, '#ff9cc0', .035, seat[0], seat[1] - .03, head[0], head[1] - .03);
  line(g, pink, .1, base, -r, .46, -.95, .38, -1.26); line(g, '#cfd8df', .07, .38, -1.26, .2, -1.36, .08, -1.28); rect(g, '#2b2f3a', -.02, -1.33, .2, .1);
  line(g, '#cfd8df', .06, ...seat, -.3, -1.16); poly(g, '#7a4a2a', -.56, -1.26, -.5, -1.16, -.04, -1.14, -.02, -1.22); poly(g, '#b87845', -.56, -1.26, -.02, -1.22, -.3, -1.2);
  // the pedals go round by themselves
  disc(g, '#ffce4a', ...foot, .13, 8);
  for (const d of [0, Math.PI]) { const x = foot[0] + Math.cos(spin * .6 + d) * .2, y = foot[1] + Math.sin(spin * .6 + d) * .2; line(g, '#3a414e', .045, ...foot, x, y); rect(g, '#2b2f3a', x - .1, y - .03, .2, .06); }
  // the lamp is its face, and it has a basket for a jaw
  poly(g, '#a86f35', .5, -.98, 1.02, -.98, .94, -.62, .58, -.62); for (const y of [-.88, -.76]) line(g, '#e3aa62', .035, .54, y, .98, y); for (const x of [.66, .78, .9]) line(g, '#e3aa62', .03, x, -.96, x, -.64);
  disc(g, '#8d98a3', .68, -1.2, .27, 10); disc(g, '#ffe37a', .7, -1.2, .22, 10);
  place(g, .7, -1.19, 1.5, () => eyes(g, [0, 0], 1), 0, dir);
}

// ---- the broken umbrella over the stovepipe. The heap breathes out and lifts it, and
// when the heap runs out of breath it sinks low enough to be ducked
const LOW = PIPE.up + .7, HIGH = 9.75;
/** round: seconds in one breath of the heap. */
export const umbrellaAt = (round) => moving((t) => {
  const s = (t / round) % 1, k = along(s, [[0, 0], [.52, 0], [.62, .8], [.7, 1], [.86, 1], [1, 0], [9, 0]]), lift = smooth(k), x = PIPE.x + Math.sin(t * 2.1) * .12 * lift;
  return { x, up: LOW + (HIGH - LOW) * lift, parts: [{ x, up: LOW + (HIGH - LOW) * lift, w: 1.9, h: .55 }], lift, turn: t * 2 + lift * 4, near: smooth((s - .36) / .14) * (s < .52 ? 1 : 0), blow: blowing(t, round) };
});
export function umbrella(g, h, t) {
  g.rotate(Math.sin(t * 2.1 + 1) * .05 * h.lift + Math.sin(t * 50) * .02 * h.near);
  // the shaft goes down into the pipe
  line(g, '#5a3720', .08, 0, -.4, 0, .5); line(g, '#c98a4a', .1, 0, .42, 0, .72, .08, .82, .2, .8, .24, .7);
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

// ---- the alarm clock leaps between the shelf and the heap's shoulder
export const CLOCK = {
  w: .85, h: .95, eyes: [0, -.5],
  draw(g) {
    for (const d of [-1, 1]) { line(g, '#8a5a12', .09, d * .2, -.18, d * .34, 0); poly(g, '#d99a1e', d * .08, -.86, d * .4, -.74, d * .44, -.92, d * .28, -1.06, d * .1, -1.02); poly(g, '#ffe07a', d * .12, -.94, d * .28, -1.04, d * .38, -.94, d * .26, -.96); }
    line(g, '#dfe8ee', .05, 0, -.85, 0, -1.02); rect(g, '#dfe8ee', -.07, -1.1, .14, .1);
    disc(g, '#a81f2a', 0, -.48, .43, 12); disc(g, '#ff4a4a', -.02, -.5, .39, 12); disc(g, '#fff8e2', 0, -.48, .32, 12);
    for (let i = 0; i < 12; i++) disc(g, '#2b2f3a', Math.cos(i / 12 * TAU) * .27, -.48 + Math.sin(i / 12 * TAU) * .27, .018, 4);
    line(g, '#2b2f3a', .04, 0, -.3, .12, -.24); line(g, '#2b2f3a', .03, 0, -.3, -.15, -.27);
  },
};
