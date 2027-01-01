// west-corridor: what moves there, when and where, and how it looks
import { eyes, line, place, poly, rect, ring, shade } from '../props.js';
import { ANCHOR, POOLS, RUG, SCONCES, TAU, clamp, smooth } from '../rooms/west-corridor-plan.js';

// ---- the wrinkle in the rug runs from one end to the other, goes flat, shivers there
// and runs back. high: how high its crest is, pace: tiles a second
const HALF = 1.15, LEAN = .34, ENDS = [RUG[0] + .9, RUG[1] - .9], PAUSE = 1.1;
export const waveAt = (high, pace) => (t) => {
  const run = (ENDS[1] - ENDS[0]) / pace, leg = run + PAUSE, n = Math.floor(t / leg), s = t - n * leg - PAUSE, way = n % 2 ? -1 : 1;
  const [from, to] = way > 0 ? ENDS : [ENDS[1], ENDS[0]], f = clamp(s / run), c = from + (to - from) * f;
  const size = s > 0 ? smooth(s / .45) * smooth((run - s) / .35) : 0, top = high * size, warn = s < 0 ? smooth((s + .8) / .7) : 0;
  // a step for each third of the slope: from, to, as shares of the crest, how wide and how far it leans
  const parts = [[0, .36, 1.34, .1], [.34, .7, .96, .4], [.68, .98, .52, .8]].map(([low, high, w, lean]) => ({ x: c + LEAN * size * lean * way, up: top * low, w: HALF * w, h: Math.max(.1, top * (high - low)) }));
  return { x: 0, up: 0, c, size, top, way, warn, parts, safe: size < .5, vx: pace * way };
};
const WEAVE = 88, DEEP = .24;
/** The whole rug, flat where the wrinkle is not. Its far edge is on the floor line, its near edge DEEP below. */
export function rug(g, s, t) {
  const [from, to] = RUG, pts = [];
  for (let i = 0; i <= WEAVE; i++) {
    const x = from + (to - from) * i / WEAVE, u = (x - s.c) / HALF, k = Math.abs(u) < 1 ? Math.cos(u * Math.PI / 2) ** 2 : 0;
    const fear = s.warn * k * (.1 + .06 * Math.sin(t * 50 + x * 9));
    pts.push([x + LEAN * s.size * s.way * k ** 1.5, -s.top * k - fear, k]);
  }
  // the dark under it, with the eyes in there
  if (s.size > .02) {
    const under = pts.filter(([, , k], i) => k || pts[i + 1]?.[2] || pts[i - 1]?.[2]);
    poly(g, '#170b33', ...under.flatMap(([x, y]) => [x, y + DEEP]), under.at(-1)[0], DEEP, under[0][0], DEEP);
    place(g, s.c + LEAN * s.size * s.way * .45, DEEP - s.top * .42, 1.9 * s.size, () => eyes(g, [0, 0], 1));
  }
  // the pile, a strip at a time: light on the slope that faces left, dark on the other
  for (let i = 0; i < WEAVE; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], lit = Math.max(-.3, Math.min(.3, -(by - ay) / Math.max(.05, Math.abs(bx - ax)) * .16));
    const band = (c, p, q) => poly(g, shade(c, lit), ax, ay + DEEP * p, bx + .01, by + DEEP * p, bx + .01, by + DEEP * q, ax, ay + DEEP * q);
    band(i < 2 || i >= WEAVE - 2 ? '#ffc93a' : '#7a3fe0', 0, 1);
    if (i >= 2 && i < WEAVE - 2) { band('#ffc93a', .12, .26); const m = i % 4; if (m === 1 || m === 2) band('#ffe9a0', .42, .72); else band('#4a1f9e', .42, .72); }
  }
  const hem = pts.flatMap(([x, y]) => [x, y + DEEP]);
  g.lineJoin = 'round'; line(g, '#3d1c8a', .13, ...hem); line(g, '#ffb03a', .06, ...hem.map((v, i) => i % 2 ? v - .03 : v));
  // tassels, which flutter where the wrinkle is about to start
  for (const [[x, y], d] of [[pts[0], -1], [pts[WEAVE], 1]]) for (let i = 0; i < 4; i++) { const h = y + DEEP * (i + .5) / 4, up = d === -s.way ? s.warn * (.08 + .08 * Math.sin(t * 44 + i * 2)) : 0; line(g, '#ffe9a0', .035, x, h, x + d * .2, h + .02 - y * .3 - up); }
  // dust off the crest
  if (s.size > .3) for (let i = 0; i < 5; i++) {
    const q = (t * 1.7 + i * .2) % 1, x = s.c - s.way * (.2 + q * 1.1 + i * .06), y = -s.top * (.75 - q * .35) - Math.sin(i * 2.4) * .18 - q * .2;
    g.save(); g.globalAlpha *= (1 - q) * .75; place(g, x, y, s.size, () => poly(g, i % 2 ? '#fff3c0' : '#e8c9a0', ...ring(6, .05 + q * .08))); g.restore();
  }
}
rug.rug = true; // is not seen from the room below (render.js)

// ---- the flames of the sconces. In turn, from left to right, each swells, leaps down onto
// the furniture, bounces off it to the floor and goes out. A new one grows on the candle.
// gap: seconds from one leap to the next, big: how big the flames are
// It smokes from the moment it starts to shake, and the smoke stays where it was let out.
const DROP = .8, BOUNCE = .7, SMOKE = .5, SWELL = .9, PUFF = .04, FADE = .95;
const flameAt = (i, gap, big) => (t) => {
  const [home, land, end] = SCONCES[i], loop = gap * SCONCES.length, s = (((t - i * gap - SWELL) % loop) + loop) % loop, left = loop - s;
  const arc = ([ax, ah], [bx, bh], f, high, time) => ({ x: ax + (bx - ax) * f, up: ah + (bh - ah) * f + 4 * high * f * (1 - f), vx: (bx - ax) / time, vy: -(bh - ah + 4 * high * (1 - 2 * f)) / time });
  const still = { x: home[0], up: home[1] + .26 * big - .04, r: .33 * big, big, safe: true, vx: 0, vy: 0 }, foot = (p) => [p[0], p[1] + .34 * big];
  if (s < DROP) return { ...still, ...arc([home[0], home[1] + .26 * big - .04], foot(land), s / DROP, .75, DROP), safe: false, look: 'leap', open: 1, size: 1 };
  if (s < DROP + BOUNCE) return { ...still, ...arc(foot(land), foot(end), (s - DROP) / BOUNCE, .9, BOUNCE), safe: false, look: 'leap', open: 1, size: 1 };
  if (s < DROP + BOUNCE + SMOKE) return { ...still, x: end[0], up: .34 * big, look: 'smoke', k: (s - DROP - BOUNCE) / SMOKE };
  const swell = smooth(1 - left / SWELL);
  return { ...still, look: 'sit', open: swell, swell, size: .45 * smooth((s - DROP - BOUNCE - SMOKE) / .4) + .55 * swell };
};
export const sparkAt = (i, gap, big) => {
  const at = flameAt(i, gap, big);
  return (t) => {
    const now = at(t), puffs = [];
    for (let n = Math.floor(t / PUFF); n * PUFF > t - FADE; n--) {
      const was = at(n * PUFF), k = (t - n * PUFF) / FADE, thick = was.look === 'leap' ? 1 : was.look === 'sit' && was.swell > .05 ? .5 + .5 * was.swell : 0;
      if (thick) puffs.push({ n, k, thick, x: was.x - now.x, y: now.up - was.up });
    }
    if (now.look !== 'leap') return { ...now, puffs };
    const back = Math.atan2(-now.vx, now.vy + 3); // the way the fire streams
    return { ...now, puffs, parts: [[0, .38], [.42, .25]].map(([far, r]) => ({ x: now.x + Math.sin(back) * far * big, up: now.up + Math.cos(back) * far * big, r: r * big })) };
  };
};
// a tongue of fire from its round foot to its tip, which whips from side to side. swing: how far
function tongue(g, color, t, wide, long, swing, phase) {
  const left = [], right = [], N = 5;
  for (let i = 0; i <= N; i++) {
    const q = i / N, x = Math.sin(t * 31 - q * 4.6 + phase) * swing * q, y = .24 - q * (long + .24), w = wide * (1 - q) ** .8 * (1 + .22 * Math.sin(t * 43 - q * 9 + phase) * q);
    left.push(x - w, y); right.unshift(x + w, y);
  }
  poly(g, color, -wide * .55, .36, ...left, ...right, wide * .55, .36);
}
export function spark(g, s, t) {
  // smoke, oldest first
  for (const { n, k, thick, x, y } of s.puffs.toReversed()) {
    g.save(); g.globalAlpha *= Math.min(1, (1 - k) * 1.5) * .8 * thick;
    place(g, x + Math.sin(n * 2.4) * (.05 + k * .16), y - .12 - k * .75, 1, () => { const r = (.17 + k * .25) * (.8 + .3 * Math.abs(Math.sin(n * 1.7))); poly(g, n % 3 ? '#2b2830' : '#1c1a21', ...ring(7, r, n)); poly(g, '#4c4754', ...ring(6, r * .5, n).map((v, i) => v - r * (i % 2 ? .3 : .2))); });
    g.restore();
  }
  if (s.look === 'smoke') return;
  const w = (n) => Math.sin(t * 24 + n * 2.1) * .05;
  if (s.look === 'leap') {
    // the fire streams away from where it is going, and flaps
    const back = Math.atan2(-s.vx, s.vy + 3), beat = (n) => Math.sin(t * 37 + n * 2.3);
    place(g, 0, 0, s.big, () => {
      tongue(g, '#ff4a1f', t, .2, .72 + .2 * beat(1), .42, 1.9); g.save(); g.translate(-.16, .02); g.rotate(-.5 + .25 * beat(2)); tongue(g, '#ff4a1f', t, .17, .5 + .2 * beat(3), .26, 0); g.restore(); g.save(); g.translate(.16, .02); g.rotate(.5 + .25 * beat(4)); tongue(g, '#ff4a1f', t, .17, .5 + .2 * beat(5), .26, 3.4); g.restore();
      tongue(g, '#ff4a1f', t, .36, .98 + .16 * beat(0), .36, 0); tongue(g, '#ff9a24', t, .27, .7 + .16 * beat(6), .3, .3); tongue(g, '#ffe56a', t, .18, .4 + .12 * beat(7), .2, .6);
    }, back);
    place(g, 0, 0, s.big, () => eyes(g, [0, .06], 1.25));
    return;
  }
  g.translate(s.swell * Math.sin(t * 63) * .035, .26 * s.big); g.scale(s.size * s.big, s.size * s.big); g.translate(0, -.26);
  poly(g, '#ff4a1f', -.2, .3, -.36, .08, -.32 + w(0), -.2, -.2, -.12, -.1 + w(1), -.58, .1, -.24, .24 + w(2), -.44, .36, .04, .2, .3);
  poly(g, '#ff9a24', -.17, .28, -.27, .08, -.2 + w(3), -.12, -.08 + w(1), -.38, .1, -.1, .2 + w(2), -.24, .27, .06, .17, .28);
  poly(g, '#ffe56a', -.12, .27, -.19, .1, -.04 + w(4), -.16, .16, .04, .13, .27);
  eyes(g, [0, .06], s.open * 1.25);
}

// ---- the flying fish lives in the two seascapes. It rises to the painted surface, looks
// about, and glides across the corridor into the other one. To the right it passes over the
// clock, to the left up along the ceiling over the topmost painting, and either way above
// whoever crouches there. wait: seconds under water, high: how far its path to the right
// rises, top: the height of its way back
const RISE = .9, GLIDE = 1.75, BACK = 2.2;
export const fishAt = (wait, high, top) => (t) => {
  const there = wait + RISE + GLIDE, back = wait + RISE + BACK, turn = t % (there + back), way = turn < there ? 1 : -1, s = way > 0 ? turn : turn - there, time = way > 0 ? GLIDE : BACK;
  const [from, to] = way > 0 ? POOLS : [POOLS[1], POOLS[0]], f = clamp((s - wait - RISE) / time), dx = to[0] - from[0], dh = to[1] - from[1], m = 2 * f - 1;
  // a bow to the right; to the left a steep climb, a level stretch and a dive
  const lift = way > 0 ? high : top - (from[1] + to[1]) / 2, bow = way > 0 ? 1 - m * m : 1 - Math.abs(m) ** 3, slope = way > 0 ? -4 * m : -6 * m * Math.abs(m);
  const x = from[0] + dx * f, up = from[1] + dh * f + lift * bow, vx = dx / time, vy = -(dh + lift * slope) / time, out = f > 0, a = Math.atan2(vy, Math.abs(vx)) * way, spread = smooth(f * 8) * smooth((1 - f) * 8);
  return {
    x, up, f, out, way, rise: smooth((s - wait) / RISE), splash: out ? clamp(1 - f / .22) : clamp(1 - s / .4) * (t > 1 ? 1 : 0), from: [from[0] - x, up - from[1]], safe: !out, vx: out ? vx : 0, vy: out ? vy : 0,
    // tail end, belly, head and snout, and the wings that spread over its back
    parts: [[-.38, .01, .22], [-.02, 0, .32], [.34, .01, .27], [.6, 0, .13], [-.3, .3 * spread, .24], [-.42, .42 * spread, .18]].map(([u, v, r]) => ({ x: x + way * u * Math.cos(a) + v * Math.sin(a), up: up + v * Math.cos(a) - way * u * Math.sin(a), r })),
  };
};
function fishBody(g, t, open, spread) {
  const flap = Math.sin(t * 30) * .12 * spread, tail = Math.sin(t * 22) * .1;
  // far wing, tail, body, near wing
  poly(g, '#b01f86', .12, -.12, -.12, -.12, -.62, -.62 - flap, -.36, -.68 - flap, .02, -.5 - flap);
  poly(g, '#e0359a', -.5, 0, -.92, -.36 + tail, -.8, 0, -.96, .3 + tail); poly(g, '#ff6cc0', -.5, 0, -.92, -.36 + tail, -.8, 0);
  poly(g, '#e09a00', -.62, .02, -.3, .26, .14, .32, .5, .2, .72, .02, .5, -.04); poly(g, '#ffce1f', -.62, 0, -.3, -.24, .14, -.31, .52, -.2, .74, 0, .5, .08, 0, .12); poly(g, '#fff0a0', -.3, -.24, .14, -.31, .52, -.2, .2, -.16, -.2, -.14);
  poly(g, '#fff8dc', -.1, .29, .14, .32, .5, .2, .72, .04, .4, .12);
  for (const x of [-.34, -.16]) poly(g, '#e07a10', x, -.1, x + .09, 0, x, .1, x - .05, 0);
  poly(g, '#7a1430', .5, .1, .74, .02, .66, .14); for (const x of [.56, .64]) poly(g, '#ffffff', x - .03, .08, x + .03, .06, x, .13);
  poly(g, '#ff3fa8', .06, .08, -.16, .1, -.72, .1 - flap * 3 - spread * .5, -.5, -.28 - flap * 3 - spread * .3, -.04, -.16); poly(g, '#ff9ad4', .06, .08, -.72, .1 - flap * 3 - spread * .5, -.5, -.28 - flap * 3 - spread * .3);
  for (const k of [.35, .65]) line(g, '#b01f86', .025, 0, .04, -.6 * (.7 + k * .3), -.04 - flap * 3 * k - spread * .5 * k);
  place(g, .36, -.06, 1.5, () => eyes(g, [0, 0], open));
}
export function fish(g, s, t) {
  // the water it leaves or has dropped back into
  if (s.splash > 0) for (let i = 0; i < 7; i++) { const a = (i - 3) * .32, k = 1 - s.splash; place(g, s.from[0] + a * (1 + k * .7), s.from[1] - k * (1 - k) * (3.4 - Math.abs(i - 3) * .6), 1 - k * .5, () => poly(g, i % 2 ? '#8fdcff' : '#e8fbff', 0, -.16, .09, .02, 0, .1, -.09, .02)); }
  if (s.out) { place(g, 0, 0, 1, () => fishBody(g, t, 1, smooth(s.f * 8) * smooth((1 - s.f) * 8)), Math.atan2(s.vy, Math.abs(s.vx)) * s.way, s.way); return; }
  if (!s.rise) return;
  for (const [r, o] of [[.75, .5], [.5, .8]]) { g.save(); g.globalAlpha *= o * s.rise; line(g, '#e8fbff', .045, -r - Math.sin(t * 9) * .05, .02, r + Math.sin(t * 9) * .05, .02); g.restore(); }
  g.save(); g.beginPath(); g.rect(-1.2, -1.4, 2.4, 1.4); g.clip(); place(g, Math.sin(t * 40) * .025 * s.rise, .5 - .42 * s.rise, 1, () => fishBody(g, t, 1, 0), 0, s.way); g.restore();
}

// ---- the anchor of the painted ship hangs against her side like any anchor. Then eyes open
// on it, it shakes, drops out of the picture to the floor, lies there a moment and is hauled
// up again. wait: seconds it hangs still
const RATTLE = .85, FALL = .45, LIE = .55, HAUL = 1.5;
export const anchorAt = (wait) => (t) => {
  const s = t % (wait + RATTLE + FALL + LIE + HAUL), { x, rest } = ANCHOR, drop = s - wait - RATTLE, lie = drop - FALL, haul = clamp((lie - LIE) / HAUL);
  // hauled hand over hand
  const up = drop < 0 ? rest : lie < 0 ? rest * (1 - (drop / FALL) ** 2) : rest * (haul + Math.sin(haul * TAU * 4) * .02);
  const falls = drop >= 0 && lie < 0, size = ANCHOR.small + (1 - ANCHOR.small) * smooth((rest - up) / 1.6);
  return {
    x, up, warn: drop < 0 ? smooth((s - wait) / .3) : 0, hit: lie >= 0 ? clamp(1 - lie / .45) : 0, open: drop < 0 ? smooth((s - wait) / .3) : smooth((1 - haul) / .12), falls,
    size,
    safe: drop < 0 || haul > .97, vx: 0, vy: falls ? 2 * rest * drop / FALL ** 2 : haul ? -rest / HAUL : 0,
    // arms, flukes, shank with its eyes, and stock
    parts: [[0, .66, .32], [.28, 1.24, .35], [.6, .44, .3], [.84, .74, .16]].map(([low, w, h]) => ({ x, up: up + low * size, w: w * size, h: h * size })),
  };
};
export function anchor(g, s, t) {
  const swing = s.warn * Math.sin(t * 46) * .07, top = (ANCHOR.hole - s.up) / s.size;
  g.scale(s.size, s.size);
  // the chain, link by link from the ring to the hole in the hull
  for (let y = 1.2, i = 0; y < top; y += .17, i++) { const x = s.warn * Math.sin(t * 46 + y * 3) * .03; if (i % 2) line(g, '#5a6c86', .06, x, -y, x, -Math.min(top, y + .2)); else { poly(g, '#3a4860', x - .085, -y, x, -y - .05, x + .085, -y, x + .085, -y - .16, x, -y - .21, x - .085, -y - .16); poly(g, '#a9bdd6', x - .05, -y - .02, x + .02, -y - .04, x + .02, -y - .17, x - .05, -y - .15); } }
  if (s.falls && s.up < 5.5) for (const x of [-.45, 0, .45]) line(g, '#ffffff80', .05, x, -1.35, x, -2.1);
  if (s.hit) for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const k = 1 - s.hit; g.save(); g.globalAlpha *= s.hit * .85; place(g, d * (.55 + k * (.5 + i * .3)), -.08 - i * .12 - k * .2, 1, () => poly(g, i % 2 ? '#fff3c0' : '#e8c9a0', ...ring(6, .1 + k * .1))); g.restore(); }
  g.rotate(swing);
  g.lineJoin = 'round';
  line(g, '#ffce4a', .08, 0, -1.02, .12, -1.13, 0, -1.25, -.12, -1.13, 0, -1.02);
  rect(g, '#c98a12', -.36, -.98, .72, .13); rect(g, '#ffce4a', -.36, -.98, .72, .06);
  poly(g, '#1f4fb0', -.1, -1.04, .1, -1.04, .14, -.1, -.14, -.1); poly(g, '#4f8cff', -.1, -1.04, 0, -1.04, 0, -.1, -.14, -.1);
  // arms and flukes
  poly(g, '#1f4fb0', 0, 0, .34, -.12, .56, -.44, .4, -.42, .24, -.27, 0, -.2); poly(g, '#4f8cff', 0, 0, -.34, -.12, -.56, -.44, -.4, -.42, -.24, -.27, 0, -.2); poly(g, '#9cc2ff', -.34, -.12, -.56, -.44, -.48, -.43, -.29, -.17);
  for (const d of [-1, 1]) poly(g, d < 0 ? '#ff5a4a' : '#d42f35', d * .62, -.62, d * .3, -.4, d * .62, -.32);
  place(g, 0, -.52, 1.9, () => eyes(g, [0, .01], s.open));
}
