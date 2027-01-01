// Enemies any room can use by name, and how each kind of hazard is drawn. What
// belongs to one room is in the file named after it.
import { greyed, poly, rect, line, place, ring, eyes, THINGS_GREY } from '../paint.js';
import { attempt } from '../guard.js';
import { shoe, hat, coat } from '../clothes.js';

function knife(g) {
  poly(g, '#dfe9f2', -.12, -.12, .5, -.12, .82, -.03, .5, .1, -.12, .12); poly(g, '#a9bccb', -.12, .02, .82, -.03, .5, .1, -.12, .12); poly(g, '#ffffff', -.12, -.12, .5, -.12, .82, -.03, .5, -.07, -.12, -.07);
  poly(g, '#ffce4a', -.2, -.15, -.1, -.15, -.1, .15, -.2, .15);
  poly(g, '#d8323f', -.2, -.1, -.72, -.12, -.78, 0, -.72, .1, -.2, .1); poly(g, '#ff6a6a', -.2, -.1, -.72, -.12, -.75, -.04, -.2, -.02);
  for (const x of [-.34, -.56]) rect(g, '#ffe9b8', x, -.03, .06, .06);
}
function cleaver(g) {
  poly(g, '#c9d6e0', -.1, -.16, .74, -.2, .78, .3, .7, .38, -.06, .34); poly(g, '#eef5fa', -.1, -.16, .74, -.2, .3, .1, -.08, .1); poly(g, '#ffffff', -.07, .26, .775, .24, .7, .38, -.06, .34);
  poly(g, '#37424d', .56, -.1, .66, -.1, .66, 0, .56, 0);
  poly(g, '#d8323f', -.1, -.1, -.68, -.12, -.74, 0, -.68, .1, -.1, .1); poly(g, '#ff6a6a', -.1, -.1, -.68, -.12, -.71, -.04, -.1, -.02); rect(g, '#ffce4a', -.16, -.13, .09, .26);
  for (const x of [-.32, -.54]) rect(g, '#ffe9b8', x, -.03, .06, .06);
}
/** A spinning blade with the arc its tip has just drawn. */
export function blade(g, X, Y, S, h) {
  const x = X(h.cx), y = Y(h.cy);
  g.lineWidth = S * .09;
  for (const [r, a] of [[.74, .3], [.55, .18]]) { g.strokeStyle = `rgba(230,242,255,${a})`; g.beginPath(); g.arc(x, y, S * r, h.turn - 1.1, h.turn - .1); g.stroke(); }
  place(g, x, y, S, () => moverOf(h.kind).draw(g), h.turn);
}
// runs to the right; `t` moves the feet and the tail
function mouse(g, t) {
  const w = (k) => Math.sin(t * 26 + k);
  line(g, '#ff9db0', .07, -.5, .18, -.72, .12 + w(0) * .05, -.92, -.04 + w(1) * .08, -1.12, -.1 + w(2) * .1);
  for (const [x, k] of [[-.34, 0], [-.14, 2], [.2, 1], [.36, 3]]) poly(g, '#ff9db0', x - .06, .24, x + .06, .24, x + .1 + w(k) * .12, .42, x - .04 + w(k) * .12, .42);
  poly(g, '#7a6bb0', -.56, .3, -.6, .02, -.36, -.28, 0, -.34, .34, -.2, .72, .16, .62, .28); poly(g, '#9d8fd6', -.6, .02, -.36, -.28, 0, -.34, .34, -.2, .1, -.04, -.3, .02); poly(g, '#c9bff0', -.3, .3, -.1, .16, .4, .18, .62, .28);
  poly(g, '#ff9db0', .66, .08, .8, .14, .7, .24);
  for (const [x, y] of [[.2, -.34], [.0, -.4]]) { g.save(); g.translate(x, y); poly(g, '#6a5a9e', ...ring(8, .2)); poly(g, '#ff9db0', ...ring(8, .12)); g.restore(); }
  for (const d of [-.08, .04]) line(g, '#fff', .02, .6, .16, .86, .1 + d * 2.4);
}
function toast(g) {
  poly(g, '#9c5a22', -.3, .36, -.32, -.1, -.4, -.24, -.26, -.4, .26, -.4, .4, -.24, .32, -.1, .3, .36); poly(g, '#f0b460', -.23, .29, -.25, -.12, -.31, -.23, -.21, -.33, .21, -.33, .31, -.23, .25, -.12, .23, .29); poly(g, '#ffd08a', -.23, .29, -.25, -.12, -.31, -.23, -.21, -.33, .02, -.33, -.06, .29);
}
/** One of the round ones, facing the way it goes. */
export function critter(g, X, Y, S, h, t) {
  const look = moverOf(h.kind), x = X(h.cx), y = Y(h.cy), flip = h.vx < 0 ? -1 : 1;
  if (h.safe) { // the toaster hides all but the top of the slice, which shakes
    place(g, x + Math.sin(t * 60) * S * .03, Y(h.cy - .1 - .16 * h.warm), S, () => { g.beginPath(); g.rect(-.5, -.5, 1, .42); g.clip(); toast(g); });
    return;
  }
  place(g, x, y, S, () => { look.draw(g, t); eyes(g, look.eyes, 1); }, h.turn, flip);
}
/** A room's own hazard, drawn by the room's file. */
export const ownHazard = (g, X, Y, S, h, t) => attempt(h.draw, `${h.file}: ${h.label}`, () => place(g, X(h.px), Y(h.py), S, () => h.draw(g, h, t)));
/** A burner: sparks and a small blue ring first, then a tongue of fire. */
export function flame(g, X, Y, S, h, t) {
  const base = h.y + h.h, x = X(h.x + h.w / 2), y = Y(base);
  if (h.phase === 'off') return;
  place(g, x, y, S, () => {
    const k = h.phase === 'sputter' ? h.near * (.6 + .4 * Math.sin(t * 40)) : 1;
    for (const d of [-.24, -.08, .08, .24]) poly(g, '#58b7ff', d - .07, 0, d, -.16 - .16 * k, d + .07, 0);
    if (h.phase === 'sputter') { for (let i = 0; i < 3; i++) { const a = (t * 2.3 + i * .37) % 1; rect(g, '#ffd24a', Math.sin(i * 9 + Math.floor(t * 2.3 + i * .37) * 5) * .4 * a - .03, -.15 - a * .9 * h.near, .06, .06); } return; }
    const tall = h.h, w = (n) => Math.sin(t * 23 + n * 2.1) * .07;
    poly(g, '#ff5a26', -.38, 0, -.44 + w(0), -tall * .3, -.26 + w(1), -tall * .62, -.3 + w(2), -tall * .8, -.06 + w(3), -tall, .1 + w(4), -tall * .74, .28 + w(5), -tall * .84, .3 + w(6), -tall * .5, .44 + w(7), -tall * .28, .38, 0);
    poly(g, '#ff9a2e', -.28, 0, -.3 + w(1), -tall * .28, -.12 + w(2), -tall * .54, -.02 + w(3), -tall * .78, .14 + w(4), -tall * .5, .28 + w(5), -tall * .26, .28, 0);
    poly(g, '#ffe37a', -.17, 0, -.16 + w(3), -tall * .2, 0 + w(4), -tall * .46, .16 + w(5), -tall * .18, .17, 0);
  });
}

// ---- what wakes up or moves: size of the box that hurts, the look and its eyes
/** Balls side by side from one point to another, r their radius: the `parts` of what is long and thin and leans or turns, such as a stick. Points are [x, up] in the room's tiles. */
export function ballRow([x1, up1], [x2, up2], r) {
  const n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, up2 - up1) / (r * 1.2)));
  return Array.from({ length: n + 1 }, (_, i) => ({ x: x1 + (x2 - x1) * i / n, up: up1 + (up2 - up1) * i / n, r }));
}
/** The `parts` of a thing w by h that turns about its middle, x, up being the middle of its bottom before it turns: a row of balls as thick as its shorter side. */
export function turned(x, up, w, h, turn) {
  const r = Math.min(w, h) / 2, half = Math.max(w, h) / 2 - r, a = w > h ? turn : turn - Math.PI / 2, dx = Math.cos(a) * half, dup = -Math.sin(a) * half, mid = up + h / 2;
  return ballRow([x - dx, mid - dup], [x + dx, mid + dup], r);
}
/** What moves: a name in MOVERS or, from a room's own file, the thing itself. */
export const moverOf = (kind) => (typeof kind === 'string' ? MOVERS[kind] : kind);
export const MOVERS = {
  sneaker: { w: .85, h: .45, draw: (g, c) => shoe(g, 'sneaker', c), eyes: [.12, -.36] },
  boot: { w: .8, h: .9, draw: (g, c) => shoe(g, 'boot', c), eyes: [-.04, -.62] },
  pump: { w: .85, h: .45, draw: (g, c) => shoe(g, 'pump', c), eyes: [.12, -.24] },
  hat: { w: .9, h: .5, draw: (g, c) => hat(g, 'fedora', c), eyes: [.08, -.28], glides: true },
  coat: { w: 1, h: 1.7, draw: coat, eyes: [0, -1.42], glides: true, hangs: true },
  // round ones, drawn about their middle
  mouse: { radius: .42, draw: mouse, eyes: [.38, -.04] },
  toast: { radius: .36, draw: toast, eyes: [0, 0] },
  // blades turn about 0,0; `cuts` are the points of the steel that hurt,
  // each as far round it as `keen` says, .1 if it does not
  knife: { w: 1.5, h: 1.5, draw: knife, keen: .12, cuts: [-.67, -.48, -.29, -.1, .09, .28, .47, .69].map((x) => [x, 0]) },
  cleaver: { w: 1.4, h: 1.4, draw: cleaver, keen: .14, cuts: [[-.6, 0], [-.4, 0], [-.2, 0], [-.03, -.1], [-.02, .1], [0, .3], [.2, -.12], [.2, .3], [.45, -.13], [.45, .1], [.45, .32], [.7, -.14], [.73, .1], [.7, .32]] },
};
/** A thing at the state danger.js gives it: asleep, waking or flying. Its
 *  colour comes with waking up. */
export function mover(g, X, Y, S, m, t) {
  const look = moverOf(m.kind), fly = m.phase === 'fly', shake = m.phase === 'wake' ? m.wake : 0;
  const x = X(m.x + m.w / 2 + Math.sin(t * 71) * .06 * shake), y = Y(m.y + m.h - Math.abs(Math.sin(t * 37)) * .06 * shake);
  if (fly) for (const [k, d] of [[.25, .3], [.5, .55], [.75, .8]]) line(g, '#ffffff70', Math.max(1, S * .04), X(m.x + m.w / 2) - m.vx * S * .05, Y(m.y + m.h * k), X(m.x + m.w / 2) - m.vx * S * (.08 + .07 * d), Y(m.y + m.h * k) - m.vy * S * .1);
  place(g, x, y, S, () => { greyed(fly ? 0 : THINGS_GREY * (1 - Math.min(1, shake * 2.5)), () => look.draw(g, m.color, fly ? 1 : shake * .25, t)); eyes(g, look.eyes, fly ? 1 : Math.min(1, shake * 2.5)); }, m.turn + Math.sin(t * 53) * .13 * shake, m.face, m.h / 2);
}
