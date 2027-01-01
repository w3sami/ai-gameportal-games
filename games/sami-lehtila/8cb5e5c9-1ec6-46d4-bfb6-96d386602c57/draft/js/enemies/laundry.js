// laundry: what moves there, when and where, and how it looks
import { eyes, line, place, poly, rect, ring, rnd, shade } from '../props.js';
import { BANK, LINES, MANGLE, TOWELS, moving, smooth } from '../rooms/laundry-plan.js';

const wobble = (t, k = 0) => Math.sin(t * 61 + k);

// ---- the washing machines. A round has two halves: the door lies open and trembles
// before it slams, then the machine boils over and its suds cover the whole front, so
// nobody is left standing where the door was
const OPEN = .6, SLAM = .15, FALL = .25, WARN = .8;
export const doorAt = ({ x, up, late }, round) => (t) => {
  const s = (t + (1 - late) * round) % round, shut = round * OPEN, live = s > shut || s < FALL * .8;
  const open = s < FALL ? (s / FALL) ** 2 : s < shut ? 1 : 1 - smooth((s - shut) / SLAM);
  const foam = s > shut ? smooth((s - shut) / .2) : Math.max(0, 1 - s / FALL), wide = .55 + .45 * foam, high = .6 + .4 * foam;
  // the door, and the suds round it: on the floor below one crouches under them
  const suds = foam > .2 ? [[2.5, 1.2], [2, 1.72]].map(([w, h]) => ({ x, up: up + .79 - h * high / 2, w: w * wide, h: h * high })) : [];
  return { x, up, open, warn: s < shut ? smooth((s - shut + WARN) / WARN) : 0, foam, safe: !live, parts: [{ x, up, w: BANK.r * 2, h: Math.max(.2, BANK.r * 2 * (1 - open)) }, ...suds] };
};
const SUDS = Array.from({ length: 15 }, (_, i) => { const a = i / 15 * Math.PI * 2; return { x: Math.cos(a) * (.93 + rnd(i) * .12), y: Math.sin(a) * (.6 + rnd(i + 40) * .1), r: .17 + rnd(i + 80) * .13 }; });
const RAGS = ['#ff5a4d', '#ffc928', '#3f86f7', '#e0408f', '#35c08a'];
export function door(g, h, t) {
  const { r } = BANK, { open, warn, foam } = h, mid = -r, shake = warn * .035 + foam * .02;
  g.translate(wobble(t) * shake, wobble(t * .8, 2) * shake);
  if (open < .5) { // the wash goes round behind the glass
    poly(g, '#1d4f86', ...ring(16, r - .1).map((v, i) => (i % 2 ? v + mid : v)));
    RAGS.forEach((c, i) => place(g, 0, mid, 1, () => poly(g, c, .12, -.1, .5, -.3, .66, -.02, .5, .24, .2, .16), t * 9 + i * Math.PI * .4));
    g.save(); g.globalAlpha *= .45; poly(g, '#7fd0ff', ...ring(16, r - .1).map((v, i) => (i % 2 ? v + mid : v)).slice(0, 18)); g.restore();
  }
  // the door seen from the front: a disc when shut, nearly edge on when open
  const ry = r * (1 - open) + .17 * open, y = -ry + .17 * open, oval = (k, dy = 0) => ring(18, 1).map((v, i) => (i % 2 ? v * ry * k + y + dy : v * (r + .07 * open) * k));
  if (open > .5) { // its glass bulges out under it
    poly(g, '#2f6ea8', -.52, y + .1, .52, y + .1, .4, y + .36, .2, y + .46, -.2, y + .46, -.4, y + .36); poly(g, '#8fd2ff', -.52, y + .1, -.06, y + .1, -.1, y + .46, -.2, y + .46, -.4, y + .36);
    poly(g, '#7a2a10', ...oval(1, .1)); poly(g, '#ff7a2e', ...oval(1)); poly(g, '#ffb35c', ...oval(1).slice(18), r, y); poly(g, '#2f6ea8', ...oval(.7)); poly(g, '#8fd2ff', ...oval(.7).slice(18), .6, y);
    rect(g, '#c3ccd4', -.24, y + ry - .03, .48, .1); rect(g, '#ffffff', -.24, y + ry - .03, .48, .04);
  } else {
    g.lineJoin = 'round';
    const o = oval(.92); line(g, '#a8431c', .2, ...o, o[0], o[1], o[2], o[3]); line(g, '#ff7a2e', .13, ...o, o[0], o[1], o[2], o[3]); line(g, '#ffc48a', .05, ...oval(.95).slice(16, 30));
    rect(g, '#c3ccd4', r - .1, y - .16, .16, .32); poly(g, '#ffffffa0', -.46, y - .2 * ry, -.2, y - .62 * ry, -.06, y - .62 * ry, -.36, y - .1 * ry);
  }
  if (foam > 0) {
    SUDS.forEach((b, i) => { const k = foam * (1 + .18 * Math.sin(t * 7 + i * 2.4)); place(g, b.x * (.55 + .45 * foam), mid + .1 + b.y * (.6 + .4 * foam), k, () => { poly(g, '#9fd0ee', ...ring(8, b.r + .04)); poly(g, '#ffffff', ...ring(8, b.r, .3).map((v) => v - .025)); }); });
    for (let i = 0; i < 7; i++) { const a = (t * 1.4 + i * .143) % 1, d = i % 2 ? 1 : -1; place(g, d * (.5 + a * .55), mid - .1 - a * .55 + (i % 3) * .3, foam * (1 - a * .5), () => { const q = ring(8, .1); line(g, '#ffffff', .03, ...q, q[0], q[1]); }); }
  }
  // the eyes look out of the glass, and over the rim of the drum while it warns
  place(g, 0, mid + .02, open < .5 ? 2.6 : 2.4, () => eyes(g, [0, 0], open < .5 ? 1 : warn));
}

// ---- the spin dryer has come loose and walks the floor under the doors
const WALK = { from: 4.6, to: 13.4, rest: .9, go: 3.3 };
export const spinnerAt = moving((t) => {
  const { from, to, rest, go } = WALK, half = rest + go, n = Math.floor(t / half), s = t % half, f = smooth((s - rest) / go), back = n % 2;
  const pace = s < rest ? 0 : Math.sin((s - rest) / go * Math.PI);
  return { x: back ? to + (from - to) * f : from + (to - from) * f, up: 0, w: 1.15, h: 1.3, pace, to: back ? -1 : 1, still: s < rest ? s / rest : 0 };
});
export function spinner(g, h, t) {
  const { pace, to } = h, hop = Math.abs(Math.sin(t * 11)) * .09 * pace, tilt = Math.sin(t * 11) * .09 * pace + wobble(t) * .02;
  // the torn cord drags behind it
  line(g, '#22282e', .06, -to * .45, -.3, -to * .8, -.05, -to * 1.05, -.12 - hop, -to * 1.3, -.04); rect(g, '#f4f1e8', -to * 1.38 - .1, -.13, .2, .13); for (const y of [-.11, -.05]) line(g, '#c3ccd4', .03, -to * 1.48, y, -to * 1.6, y);
  if (pace > .4) for (const y of [-.4, -.75, -1.05]) line(g, '#ffffff80', .05, -to * .7, y, -to * (.75 + pace * .4), y);
  for (const d of [-1, 1]) for (const k of [0, 1]) line(g, '#ffffffb0', .04, d * (.62 + k * .13), -1.05 + k * .1, d * (.62 + k * .13) + wobble(t, k) * .03, -.65 - k * .1);
  g.translate(0, -hop); g.rotate(tilt);
  for (const x of [-.4, .22]) { rect(g, '#22282e', x, -.12, .18, .12); rect(g, '#59646e', x, -.12, .07, .12); }
  poly(g, '#0f7f86', -.54, -.12, -.57, -1.02, -.48, -1.12, .48, -1.12, .57, -1.02, .54, -.12); poly(g, '#17b3b5', -.54, -.12, -.57, -1.02, -.48, -1.12, .16, -1.12, .2, -.12); poly(g, '#7ff0e6', -.54, -.12, -.57, -1.02, -.48, -1.12, -.36, -1.12, -.4, -.12);
  rect(g, '#f4f1e8', -.56, -.32, 1.11, .09); rect(g, '#c9c4b4', .18, -.32, .37, .09);
  // the lid claps as it spins
  place(g, -.5, -1.12, 1, () => { poly(g, '#c3ccd4', 0, 0, .06, -.14, .94, -.14, 1, 0); poly(g, '#ffffff', 0, 0, .06, -.14, .5, -.14, .46, 0); rect(g, '#ff5a3c', .4, -.22, .2, .09); }, -Math.abs(wobble(t * .5)) * .12);
  place(g, to * .08, -.76, 2.1, () => eyes(g, [0, 0], 1));
  poly(g, '#0a4a50', -.2, -.45, .2, -.45, .26, -.38, -.26, -.38);
}

// ---- the mangle sucks the sheet in slowly, squints, and lashes it out over the table,
// too low to stand under and high enough to crouch under
const LASH = { round: 5.2, warn: 2.1, out: 2.9, hold: 3.6, back: 4.9 };
export const sheetAt = (long) => (t) => {
  const s = (t + 1) % LASH.round, { warn, out, hold, back } = LASH;
  const k = s < out ? 0 : s < out + .22 ? smooth((s - out) / .22) : s < hold ? 1 : 1 - smooth((s - hold) / (back - hold));
  const w = .3 + k * (long - .3);
  const x = MANGLE.x - w / 2, up = MANGLE.mouth - .24;
  return { x, up, parts: [{ x, up: up + .05, w, h: .4 }], long: w, k, blow: s > out && s < hold, tense: s > warn && s < out ? smooth((s - warn) / (out - warn)) : 0, wake: s < warn ? 0 : s < back ? 1 : 1 - (s - back) / (LASH.round - back), safe: k < .06, vx: s > out && s < out + .22 ? -12 : 0 };
};
export function sheet(g, h, t) {
  const mouth = h.long / 2, n = 12, wave = (u) => Math.sin(u * 8 - t * (h.blow ? 26 : 9)) * .09 * u, top = [], low = [];
  for (let i = 0; i <= n; i++) { const u = i / n, x = mouth - u * h.long; top.push([x, -.42 + wave(u)]); low.push([x, -.08 + wave(u)]); }
  if (h.blow) for (const [y, l] of [[-.62, .8], [.08, .6]]) line(g, '#ffffff90', .05, -mouth + .2, y, -mouth + .2 + l, y);
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [top[i], top[i + 1], low[i + 1], low[i]], m = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k], pink = i % 2;
    poly(g, pink ? '#ff6fa5' : '#fff3ea', ...a, ...b, ...c, ...d); poly(g, pink ? '#c93d78' : '#d9c4c4', ...m(a, d, .62), ...m(b, c, .62), ...c, ...d);
  }
  const [ex, ey] = top[n], [, fy] = low[n]; poly(g, '#ff6fa5', ex, ey, ex - .16, ey + .06, ex - .06, ey + .12, ex - .18, ey + .2, ex - .05, ey + .26, ex, fy);
  // the rollers, and its face under them
  g.translate(mouth + .78 + wobble(t) * .03 * h.tense, 0);
  const roll = t * (h.blow ? 22 : h.k ? -7 : h.tense * 12);
  for (const [y, d] of [[-.47, 1], [-.02, -1]]) { rect(g, '#b8864a', -.78, y - .19, 1.42, .38); rect(g, '#f0c98a', -.78, y - .19, 1.42, .12); for (let i = 0; i < 4; i++) { const a = (i / 4 + d * roll / 6.3 % 1 + 1) % 1; rect(g, '#7a5428', -.78, y - .19 + a * .36, 1.42, .025); } for (const x of [-.82, .6]) rect(g, '#e2453a', x, y - .22, .1, .44); }
  place(g, .1, .54, 2.3, () => eyes(g, [0, 0], h.wake));
}

// ---- two odd socks looking for their pairs: one hops along the lines, the other
// between the towel shelf and the top of the machines
const SOCKS = [
  { hop: .8, r: .4, colors: ['#e8323f', '#fff3dc'], stops: [3.4, 5.4, 7.4, 9, 11.4, 13.4, 15.4, 17.1].map((x) => [x, LINES.up]) },
  { hop: .85, r: .4, late: .4, colors: ['#7a4df0', '#ffd23f'], stops: [[3.9, TOWELS.up], [6.6, BANK.top], [8.7, BANK.top], [10.8, BANK.top]] },
];
/** How wide and how high it is: flat as it lands, long as it leaps. */
const stretch = (f) => { const low = f >= 1 ? 1 : Math.max(0, 1 - Math.min(f, 1 - f) / .12), long = f < .5 && !low ? .1 : 0; return [1 + low * .2 - long, 1 - low * .22 + long]; };
const flapping = (t, f) => Math.sin(t * 15) * .06 + (f - .5) * .22;
export const sockAt = (n, arc) => moving((t) => {
  const { hop, r, stops, late = 0 } = SOCKS[n], last = stops.length - 1, k = t / hop + late, i = Math.floor(k) % (last * 2), f = Math.min(1, (k - Math.floor(k)) / .88);
  const [ax, ah] = stops[i <= last ? i : last * 2 - i], j = (i + 1) % (last * 2), [bx, bh] = stops[j <= last ? j : last * 2 - j];
  const x = ax + (bx - ax) * f, up = ah + (bh - ah) * f + r + 4 * arc * f * (1 - f), to = Math.sign(bx - ax), [wide, high] = stretch(f), sway = flapping(t, f) * .7;
  return { x, up, parts: [{ x: x + .1 * to * wide, up: up - r, w: .82 * wide, h: .62 * high }, { x: x - (.11 + sway) * to * wide, up: up - r, w: .5 * wide, h: 1.1 * high }], f, to, n };
});
export function sock(g, { f, to, n }, t) {
  const { r, colors: [c, stripe] } = SOCKS[n], [wide, high] = stretch(f);
  g.translate(0, r); g.scale(to * wide, high); g.translate(0, -r);
  const flap = flapping(t, f);
  // the leg stands up from the foot and its open top flaps
  poly(g, shade(c, -.3), -.3, .16, -.3 - flap * .4, -.36, -.34 - flap, -.62, .12 - flap, -.66, .1 - flap * .4, -.36, .14, -.02, .4, .06, .5, .24, .4, .4, -.18, .4);
  poly(g, c, -.3, .16, -.3 - flap * .4, -.36, -.34 - flap, -.62, -.04 - flap, -.65, -.04, -.1, .1, .16, .44, .2, .36, .32, -.24, .3);
  for (const y of [-.44, -.22]) poly(g, stripe, -.31 - flap * .5, y, .11 - flap * .5, y - .02, .1 - flap * .4, y + .09, -.3 - flap * .4, y + .11);
  poly(g, stripe, .28, .06, .4, .06, .5, .24, .4, .4, .26, .4); poly(g, stripe, -.3, .12, -.14, .26, -.1, .4, -.18, .4, -.3, .24);
  poly(g, shade(c, .35), -.37 - flap, -.68, .15 - flap, -.72, .15 - flap, -.58, -.36 - flap, -.54);
  place(g, -.04, -.02, 1.5, () => eyes(g, [0, 0], 1), 0, to);
}
