// attic: two parrots that have moved in among the lianas, two spiders on their threads between them, the spring mattress of the junk room under them, and snapping plants between the mattresses;
// in the maze at the east end two rats on the floor and four small spiders that walk about on the back wall; the bicycle of the junk room under the loft
import { THINGS_GREY, ballRow, eyes, gaze, greyed, line, place, poly, rect, ring, rnd, shade } from '../props.js';
import { spider, spiderParts } from './cellar-corridor.js';
import { pressed, springs, springsAt } from './junk-room.js';
import { WEB } from '../rooms/cellar-corridor-plan.js';
import { MATTRESS, clamp, moving, smooth } from '../rooms/junk-room-plan.js';

/** The mattress of the junk room with its left end at x here and its feet `foot` over the floor: its mind and its place, for `springs` of enemies/junk-room.js to draw. */
export const mattressMind = (x, foot = 0) => (mind, him, t) => pressed(mind, { ...him, x: him.x - x + MATTRESS.x, up: him.up - foot }, t);
export const mattressAt = (x, foot = 0) => (t, mind) => { const q = springsAt(t, mind); return { ...q, x: q.x + x - MATTRESS.x, up: q.up + foot }; };
/** The same mattress with a cloth of its own colours over it, `cloth` and the stripes on it: each colour is one height that a mattress throws him. Bends as `springs` does. */
export const covered = (cloth, stripe) => (g, h) => {
  springs(g, h); // leaves 0,0 at the left end
  const { w, up } = MATTRESS, base = .2, top = (x) => up - h.deep * (.25 + .75 * Math.exp(-(((x - h.at) / .62) ** 2))), low = (x) => base + (top(x) - base) * .46, edge = (x) => top(x) - .17;
  const strip = (color, a, z) => { const xs = Array.from({ length: 13 }, (_, i) => a + (z - a) * i / 12); poly(g, color, ...xs.flatMap((x) => [x, -edge(x)]), ...xs.reverse().flatMap((x) => [x, -low(x)])); };
  greyed(THINGS_GREY, () => { strip(cloth, -.03, w + .03); for (let x = .25; x < w - .1; x += .42) strip(stripe, x, x + .15); });
};

const TAU = Math.PI * 2;
/** Flies a lying eight round x, up: `wide` tiles to either side and `high` up and down, one round in `round` seconds.
 *  `yaw` is the way it heads: 0 to the right, a quarter turn straight at the eye, by way of which it turns round at either end. */
export const parrotAt = (x, up, wide, high, round, ahead) => (t) => {
  const a = (t / round + ahead) * TAU, k = TAU / round, vx = Math.cos(a) * wide * k, vy = -Math.cos(2 * a) * high * 2 * k;
  const end = Math.sin(a) ** 2, yaw = Math.atan2(.3 + end * .35, Math.cos(a));
  const s = { x: x + Math.sin(a) * wide, up: up + Math.sin(2 * a) * high, vx, vy, beat: t * 14, yaw, pitch: -Math.atan2(vy, Math.abs(vx) + 4) * .7, roll: Math.sin(a) * end * .25 };
  return { ...s, parts: birdParts(s) };
};

// ---- the spiders look as the one in the cellar corridor
const LARGE = 1.15; // their size, that of the one in the cellar corridor being 1
const FALL = .3, DOWN = .12; // the shares of a round that it drops for and that it bounces at the lowest point for; then it climbs
/** Goes up and down on a thread that hangs from `hook` at x like a yo-yo: drops from `high` to `low`, bounces and climbs back, one round in `round` seconds. */
export const danglerAt = (x, hook, low, high, round, ahead) => (t) => {
  const s = ((t / round + ahead) % 1 + 1) % 1, deep = high - low, at = (up, vy, more) => ({ x, up, parts: spiderParts(x, up, LARGE), vy, hook, open: 1, ...more });
  if (s < FALL) { const k = s / FALL; return at(high - deep * k * k, deep * 2 * k / (FALL * round), { phase: 'drop' }); }
  if (s < FALL + DOWN) { const k = (s - FALL) / DOWN; return at(low + Math.sin(k * Math.PI) * .5, 0, { phase: 'snap', bite: Math.abs(Math.sin(k * 9)) }); }
  const k = (s - FALL - DOWN) / (1 - FALL - DOWN); return at(low + deep * Math.sin(k * Math.PI / 2), -deep * Math.cos(k * Math.PI / 2) * Math.PI / 2 / ((1 - FALL - DOWN) * round), { phase: 'climb' });
};
export function dangler(g, s, t) {
  line(g, '#ffffff', .045, 0, s.up - s.hook, 0, -.3);
  g.scale(LARGE, LARGE); spider(g, { ...s, up: WEB.hook - .3 }, t); // at this height the thread that its look has is no longer than its body
}

// ---- a plant that has turned carnivorous, in a pot on the floor: 0,0 at the middle of the pot's bottom
const POT = { w: 1.1, h: .75 }, HEAD = .5, WAKING = .5, NODDING = .35; // HEAD: the radius of the head; seconds that it shivers and rises for, and that it sinks for
const NAP = 1.2; // how high the middle of its head is while it dozes
const ease = (k) => k * k * (3 - 2 * k), bend = (a, b, c, k) => a * (1 - k) ** 2 + 2 * b * k * (1 - k) + c * k * k;
/** The stem's point a share k of the way from the pot to the head, which is at dx, up: [x, up]. It hangs over to one side as it dozes, sunk 1, is a little bent
 *  while awake, and straight when it is stretched to its full length, taut 1. */
const stemAt = ({ dx, head, taut = 0, sunk = 0 }, k) => {
  const slack = [-.9 * sunk - dx * .25, (ROOT + head) / 2 + .35], tight = [dx * .45, (ROOT + head) / 2 + .2], by = (i) => slack[i] + (tight[i] - slack[i]) * taut;
  return [bend(0, by(0), dx, k), bend(ROOT, by(1), head, k)];
};
const ROOT = POT.h - .1, DRAWN = .5; // ROOT: where the stem comes out of the pot; how much of its reach the head is out at when it is drawn back for a bite
const LOWEST = .1, SPREAD = .45, NEAR = 3; // radians over level that the lowest bites go, and that a bite goes wide of him at most; how many tiles beyond its reach it tries for him
/** One that stands at x: `at`, where it is, and `mind`, which it notices him with. For `awake` seconds it sways `wide` to either side, its top `tall` over the floor. While he is near it bites now and then,
 *  with the chance `eager` at every `bite` seconds: it draws back towards the pot with its jaws open, and then snaps as far as the stem reaches, roughly at where he was as it began and always to his side.
 *  Then it nods off for `nap` seconds and wakes with a shiver. ahead: the share of a round it starts at. */
export const snapperOf = (x, { tall, wide, bite, eager, awake, nap, ahead }) => {
  const round = WAKING + awake + NODDING + nap, high = tall - HEAD * 1.1, reach = high - ROOT, bites = Math.max(1, Math.round(awake / bite)), long = awake / bites;
  const to = TAU * Math.max(1, Math.round(awake / 1.3)) / awake, mix = (a, b, k) => a + (b - a) * k, clock = (t) => { const n = Math.floor(t / round + ahead); return [n, t + ahead * round - n * round]; };
  /** Which bite it is time for at t, and how much of it has gone, 0..1. Nothing while it is not awake. */
  const turnAt = (t) => { const [n, s] = clock(t), k = (s - WAKING) / long; return k >= 0 && k < bites ? { id: n * bites + Math.floor(k), k: k % 1 } : null; };
  const mind = (was, him, t) => {
    const now = turnAt(t); if (!now || was?.id === now.id) return was;
    const dx = him.x - x, up = him.up + .8 - ROOT, tries = now.k < .1 && Math.hypot(dx, up) < reach + NEAR && rnd(now.id * 7 + x) < eager;
    if (!tries) return { id: now.id };
    const high = Math.max(LOWEST, Math.min(Math.PI / 2 - .05, Math.atan2(up, Math.abs(dx)) + (rnd(now.id * 11 + x) * 2 - 1) * SPREAD)); return { id: now.id, a: dx < 0 ? Math.PI - high : high };
  };
  /** The head s seconds after it woke, with the bite q of turnAt that goes the way a. */
  const awakeAt = (s, q, a) => {
    const sway = s * to, [dx, head, gape] = [Math.sin(sway) * wide, high, .1 + .9 * Math.abs(Math.cos(sway * 2))]; if (a === undefined) return { dx, head, gape };
    const out = (r) => [Math.cos(a) * reach * r, ROOT + Math.sin(a) * reach * r], { k } = q, go = (r, e, more) => { const [ox, oup] = out(r); return { dx: mix(dx, ox, e), head: mix(head, oup, e), aim: a, turn: e, ...more }; };
    if (k < .4) { const e = ease(k / .4); return go(DRAWN, e, { gape: mix(gape, 1, e) }); }
    if (k < .55) { const e = 1 - (1 - (k - .4) / .15) ** 2; return go(mix(DRAWN, 1, e), 1, { gape: 1, taut: e }); }
    if (k < .68) return go(1, 1, { gape: Math.max(0, 1 - (k - .55) / .05), taut: 1 });
    const e = 1 - ease((k - .68) / .32); return go(1, e, { gape: mix(gape, 0, e), taut: e });
  };
  const pose = ({ dx, head, ...more }) => {
    const q = { dx, head, ...more }, tilt = Math.asin(Math.sin(q.aim ?? 0)) * (q.turn ?? 0), jaws = q.turn ? [{ x: x + dx + Math.sign(Math.cos(q.aim)) * Math.cos(tilt) * .42, up: head + Math.sin(tilt) * .42, r: .24 }] : [];
    return { x, up: 0, vx: 0, ...q, tilt, parts: [{ x, up: 0, w: POT.w, h: POT.h }, ...[.35, .6, .8].map((k) => { const [a, b] = stemAt(q, k); return { x: x + a, up: b, r: .13 }; }), ...ballRow([x + dx - .05, head], [x + dx + .05, head], HEAD), ...jaws] };
  };
  const at = (t, state) => {
    const [, s] = clock(t);
    if (s < WAKING) { // the eyes open and it trembles; it rises only at the end of that
      const k = s / WAKING, up = ease(Math.max(0, (k - .55) / .45)); return pose({ head: NAP + (high - NAP) * up, dx: up ? 0 : Math.sin(s * 60) * .05, open: Math.min(1, k * 2.5), gape: up, sunk: 1 - up });
    }
    const now = turnAt(t), DT = .01;
    if (now) {
      const way = (q) => (q && state?.id === q.id ? state.a : undefined), before = turnAt(t - DT), q = awakeAt(s - WAKING, now, way(now)), was = before ? awakeAt(s - WAKING - DT, before, way(before)) : q;
      return pose({ ...q, open: 1, vx: (q.dx - was.dx) / DT, vy: (was.head - q.head) / DT });
    }
    const k = Math.max(0, Math.min(1, (s - WAKING - awake) / NODDING)); return pose({ head: high + (NAP - high) * ease(k) + (k === 1 ? Math.sin(t * 3) * .04 : 0), dx: 0, open: 1 - k, gape: 1 - k, sunk: ease(k) });
  };
  return { at, mind };
};
/** Its head is of colour c. It looks to the side he is on, and as it bites its jaws point to where it does. */
export const snapper = (c) => (g, s, t) => {
  const { w, h } = POT, stem = Array.from({ length: 9 }, (_, i) => stemAt(s, i / 8)).flatMap(([x, up]) => [x, -up]);
  for (const [d, a, long] of [[-1, .35, .95], [1, .35, .95], [-1, .95, .75], [1, .95, .75]]) place(g, 0, -h + .05, 1, () => { // the leaves at its foot
    g.scale(d, 1); g.rotate(-a + Math.sin(t * 2 + a * 5) * .05); poly(g, '#4fa04a', 0, 0, long * .45, -.22, long, 0); poly(g, '#2f6e3a', 0, 0, long * .45, .2, long, 0);
  });
  g.lineJoin = g.lineCap = 'round'; line(g, '#22452c', .28, ...stem); line(g, '#5cae48', .17, ...stem);
  poly(g, '#c2683c', -w / 2 + .06, -h + .15, w / 2 - .06, -h + .15, w / 2 - .2, 0, -w / 2 + .2, 0); poly(g, '#8c4527', .12, -h + .15, w / 2 - .06, -h + .15, w / 2 - .2, 0, .06, 0); rect(g, '#d98555', -w / 2, -h, w, .2);
  const { tilt } = s, side = (s.turn ? Math.cos(s.aim) : gaze(g, s.dx, -s.head)[0]) < 0 ? -1 : 1, wide = s.gape * .5, dark = shade(c, -.35), R = HEAD;
  place(g, s.dx, -s.head, 1, () => {
    g.scale(side, 1); g.rotate(-tilt);
    poly(g, '#3a0f22', -.2, 0, R * 1.05, -wide * R * 1.1, R * .7, 0, R * 1.05, wide * R * 1.1); // the throat
    for (const d of [-1, 1]) { // the two jaws, hinged behind: the upper one is d -1
      g.save(); g.translate(-.2, 0); g.rotate(d * wide);
      for (let i = 0; i < 4; i++) { const x = .3 + i * .13; poly(g, '#fff6dc', x, 0, x + .12, 0, x + .06, -d * .15 * Math.min(1, .3 + s.gape)); }
      poly(g, d < 0 ? c : dark, -.33, 0, -.24, d * .32, .06, d * .5, .4, d * .46, .68, d * .22, .74, 0);
      if (d < 0) { poly(g, shade(c, .25), -.12, -.36, .06, -.46, .36, -.42, .1, -.32); for (const [x, y] of [[-.1, -.16], [.52, -.2]]) poly(g, '#ffe08a', x - .06, y, x, y - .06, x + .06, y, x, y + .06); }
      g.restore();
    }
  });
  const [ex, ey] = [.06, -.24 - wide * .22], [cos, sin] = [Math.cos(tilt), Math.sin(tilt)]; // the eyes stay upright on the back of the turned head
  if (s.open > 0) place(g, s.dx + side * (ex * cos + ey * sin), -s.head + ey * cos - ex * sin, 1.5, () => eyes(g, [0, 0], s.open));
  else line(g, '#1a1018', .05, s.dx - .2, -s.head - .24, s.dx - .06, -s.head - .2, s.dx + .06, -s.head - .24, s.dx + .2, -s.head - .2);
};

// ---- a rat that runs along the floor from one end of its stretch to the other. At each end it stops, sniffs with its head up and turns round
const STRIDE = 1.5, START = .25; // STRIDE: tiles from one bound to the next; START: seconds that it takes to get up to speed, and to stop
/** speed: tiles a second; sniff: seconds that it stays at an end; ahead: the share of a round it starts at. */
export const scurryAt = (from, to, speed, sniff, ahead) => (t) => {
  const far = to - from, run = far / speed + START, half = run + sniff, all = ((t / (2 * half) + ahead) % 1 + 1) % 1 * 2 * half, back = all >= half, s = back ? all - half : all, way = back ? -1 : 1;
  const went = s < START ? s * s / 2 / START : s < run - START ? s - START / 2 : run - START - Math.max(0, run - s) ** 2 / 2 / START, k = Math.min(1, s / START, Math.max(0, (run - s) / START));
  const turned = Math.max(0, Math.min(1, (s - run - sniff * .55) / .18)), d = way * Math.cos(turned * Math.PI), x = back ? to - went * speed : from + went * speed;
  const bound = went * speed / STRIDE * TAU, lift = Math.max(0, Math.sin(bound)) * .12 * k, nose = 1 - k; // nose: how high it holds its head, 0..1
  const side = Math.abs(d) < .2 ? (d < 0 ? -.2 : .2) : d, at = (u, v, r) => ({ x: x + side * u, up: lift + v, r });
  return { x, up: 0, d: side, bound, lift, k, nose, vx: way * speed * k, parts: [at(-.34, .42, .26), at(.04, .42, .27), at(.4, .44 + nose * .14, .2), at(.66, .38 + nose * .22, .1)] };
};
/** Its fur is of colour c; 0,0 is on the floor under its middle. */
export const rat = (c) => (g, s, t) => {
  const { bound, k, nose } = s, dark = shade(c, -.45), pink = '#f08ca0', leg = (x, phase, far) => {
    const a = Math.sin(bound + phase) * .3 * k, up = Math.max(0, Math.cos(bound + phase)) * .12 * k, tone = far ? '#a85468' : pink;
    line(g, far ? shade(c, -.55) : dark, .15, x, -.3, x + a * .5 - .04, -.16 - up); line(g, tone, .09, x + a * .5 - .04, -.17 - up, x + a, -.04 - up + s.lift, x + a + .12, -.04 - up + s.lift);
  };
  g.lineJoin = g.lineCap = 'round';
  g.scale(s.d, 1); g.translate(0, -s.lift);
  const tail = Array.from({ length: 7 }, (_, i) => [-.55 - i * .14, -.36 - Math.sin(i * .8 + t * (3 + k * 9)) * .035 * i - i * .03 * k]).flat();
  line(g, '#8d3f55', .11, ...tail); line(g, pink, .06, ...tail);
  leg(-.3, .7, true); leg(.3, Math.PI + .7, true);
  const arch = Math.sin(bound) * .05 * k; // the back bends as it bounds
  poly(g, dark, -.66, -.34, -.6, -.6, -.36, -.76 - arch, -.02, -.76 - arch, .34, -.68, .46, -.4, .3, -.2, -.1, -.14, -.5, -.17);
  poly(g, c, -.6, -.36, -.54, -.58, -.34, -.71 - arch, -.02, -.71 - arch, .32, -.63, .42, -.42, .2, -.34, -.3, -.32); poly(g, shade(c, .3), -.5, -.58, -.34, -.7 - arch, -.02, -.7 - arch, .3, -.62, .02, -.6 - arch, -.3, -.58);
  poly(g, shade(c, .5), -.3, -.22, -.04, -.28, .3, -.32, .26, -.21, -.1, -.17);
  leg(-.42, 0); leg(.22, Math.PI);
  place(g, .3, -.46, 1, () => { // the head, turned about the neck
    for (const [x, y, q] of [[.13, -.24, .6], [-.03, -.24, 1]]) { poly(g, dark, ...ring(8, .17 * (.8 + q * .2)).map((v, i) => v + (i % 2 ? y : x))); poly(g, q < 1 ? '#b8607a' : pink, ...ring(8, .11).map((v, i) => v + (i % 2 ? y : x))); }
    poly(g, dark, -.14, -.16, .06, -.26, .26, -.18, .52, .04, .48, .13, .24, .2, -.06, .2); poly(g, c, -.1, -.13, .06, -.21, .24, -.14, .47, .05, .24, .09, -.06, .1); poly(g, shade(c, .5), 0, .1, .24, .08, .46, .06, .42, .12, .22, .16, 0, .16);
    for (const x of [.33, .39]) poly(g, '#ffffff', x, .11, x + .055, .11, x + .045, .24, x + .01, .24);
    for (const a of [-.07, .01, .09]) line(g, '#fff2dc', .02, .4, .06, .66, a + Math.sin(t * 16 + a * 30) * .03);
    poly(g, '#ff5c7c', ...ring(6, .06).map((v, i) => v + (i % 2 ? .05 + Math.sin(t * 20) * .01 * nose : .5)));
    place(g, .15, -.03, 1.05, () => eyes(g, [0, 0], 1));
  }, -.42 * nose + arch);
};

// ---- a spider that walks about on the back wall, minding its own business: from one place to the next, and at each it stands for a while.
// The places are drawn once from a seed, so that where it is depends on the time only
const PLACES = 14, GRAIN = .1, BLUNT = 8; // PLACES: how many it goes round; GRAIN: tiles between the points its way is kept as; BLUNT: how many points to either side a corner is rounded over
const GAIT = .8, REACH = .3; // GAIT: tiles it walks for each leg to step once; REACH: how far to either side of its middle a foot goes
/** areas: the boxes it keeps to, [from x, to x, from up, to up], where a box's `to up` may be a function of x; between two of them it goes by way of `gate`, [x, up], which each can be walked to straight from.
 *  speed: tiles a second; stand: seconds at a place; size: 1 is a body 1.5 tiles long. */
export const wandererAt = (areas, gate, speed, stand, size, seed) => {
  const random = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; };
  random(); random(); // the first numbers from small seeds are alike
  const pick = (area) => { const [a, b, low, high] = area, x = a + (b - a) * random(), top = typeof high === 'function' ? high(x) : high; return { area, x, up: low + Math.max(0, top - low) * random() }; };
  const turn = (p, q, r) => { const [ax, ay, bx, by] = [q.x - p.x, q.up - p.up, r.x - q.x, r.up - q.up]; return Math.abs(Math.atan2(ax * by - ay * bx, ax * bx + ay * by)); };
  const way = [pick(areas[0])];
  for (let n = 1; n < PLACES; n++) { // of several the one that it need not turn sharply for, and which is not next to where it is
    const [p, q] = [way.at(-2), way.at(-1)], cost = (r) => (p ? Math.max(0, turn(p, q, r) - 1.4) : 0) + Math.max(0, 3 - Math.hypot(r.x - q.x, r.up - q.up));
    const next = Array.from({ length: 12 }, () => pick(areas[Math.floor(random() * areas.length)])).sort((a, b) => cost(a) - cost(b))[0];
    if (next.area !== q.area) way.push({ x: gate[0], up: gate[1], by: true });
    way.push(next);
  }
  if (way.at(-1).area !== way[0].area) way.push({ x: gate[0], up: gate[1], by: true });
  const raw = [], stops = [];
  way.forEach((p, i) => { const q = way[(i + 1) % way.length], n = Math.max(1, Math.round(Math.hypot(q.x - p.x, q.up - p.up) / GRAIN)); if (!p.by) stops.push(raw.length); for (let k = 0; k < n; k++) raw.push([p.x + (q.x - p.x) * k / n, p.up + (q.up - p.up) * k / n]); });
  const N = raw.length, path = raw.map((_, i) => { let x = 0, up = 0; for (let k = -BLUNT; k <= BLUNT; k++) { const q = raw[(i + k + N) % N]; x += q[0]; up += q[1]; } return [x / (2 * BLUNT + 1), up / (2 * BLUNT + 1)]; });
  const long = [0]; for (let i = 0; i < N; i++) { const [a, b] = [path[i], path[(i + 1) % N]]; long.push(long[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const soft = .3; let round = 0; // soft: seconds that it takes to get going, and to stop
  const legs = stops.map((from, i) => { const a = long[from], b = i + 1 < stops.length ? long[stops[i + 1]] : long[N] + long[stops[0]], leg = { start: round, a, far: b - a, time: (b - a) / speed + soft }; round += leg.time + stand; return leg; });
  const at = (d) => { // the point after d tiles of its way
    d = (d % long[N] + long[N]) % long[N]; let lo = 0, hi = N; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (long[m] <= d) lo = m; else hi = m; }
    const f = (d - long[lo]) / (long[lo + 1] - long[lo] || 1), p = path[lo], q = path[(lo + 1) % N]; return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
  };
  return (t) => {
    const u = (t % round + round) % round, leg = legs.findLast((l) => l.start <= u), s = Math.min(leg.time, u - leg.start), going = Math.max(0, Math.min(1, s / soft, (leg.time - s) / soft));
    const went = s < soft ? s * s / 2 / soft : s < leg.time - soft ? s - soft / 2 : leg.time - soft - (leg.time - s) ** 2 / 2 / soft, d = leg.a + Math.min(leg.far, went * speed);
    const [x, up] = at(d), [ax, aup] = at(d - .3), [bx, bup] = at(d + .3), a = Math.atan2(bup - aup, bx - ax), c = Math.cos(a), n = Math.sin(a);
    return { x, up, a, size, walked: d / size, vx: c * speed * going, vy: -n * speed * going, parts: [[-.28, .42], [.32, .26]].map(([ahead, r]) => ({ x: x + c * ahead * size, up: up + n * ahead * size, r: r * size })) };
  };
};
/** Seen from above, 0,0 in its middle and its head to where it goes. A foot stays where it has been put until it is that leg's turn to step. */
export const wanderer = (c) => (g, s, t) => {
  const dark = shade(c, -.65), foot = '#ff8a2e';
  g.scale(s.size, s.size); g.save(); g.rotate(-s.a); g.lineJoin = g.lineCap = 'round';
  for (const d of [-1, 1]) for (let i = 0; i < 4; i++) {
    const f = ((s.walked / GAIT + (i + (d > 0 ? 1 : 0)) % 2 * .5 + i * .04) % 1 + 1) % 1, steps = f > .7, k = steps ? ease((f - .7) / .3) : 1 - f / .7; // k: 1 where the foot is put down, 0 where it is lifted
    const out = [.62, .8, .8, .66][i], x = [.62, .24, -.2, -.6][i] + (k - .5) * 2 * REACH * .93, y = d * (out + (steps ? -.07 : 0)), kx = [.42, .2, -.06, -.34][i] + (k - .5) * REACH * .8, ky = d * (out * .62 + (steps ? .05 : 0));
    line(g, dark, .12, .1 - i * .07, d * .12, kx, ky, x, y); line(g, foot, .055, kx, ky, x, y);
  }
  const spot = (color, x, y, rx, ry, n = 10) => poly(g, color, ...ring(n, 1, .2).map((v, i) => (i % 2 ? y + v * ry : x + v * rx)));
  spot(dark, -.32, 0, .5, .43); spot(c, -.32, 0, .43, .36); spot(shade(c, .3), -.36, -.1, .27, .17, 8);
  for (const [x, r] of [[-.12, .09], [-.34, .12], [-.56, .08]]) poly(g, '#ffd23e', x - r, 0, x, -r, x + r, 0, x, r);
  spot(dark, .3, 0, .33, .32); spot(c, .3, 0, .27, .26);
  for (const d of [-1, 1]) { const bite = Math.sin(t * 5) * .03; poly(g, '#fff8e2', .54, d * .15, .6, d * .05, .78, d * (.06 + bite)); }
  g.restore();
  place(g, Math.cos(s.a) * .32, -Math.sin(s.a) * .32, 1.35, () => eyes(g, [0, 0], 1)); // upright whichever way it goes
};

// ---- a parrot is a solid: x along its body to the beak, y down, z to its right. It is turned in space and drawn piece by
// piece, those farther away first, each face as light as it faces the lamp
const ABOVE = .16, NEARER = .16, SUN = [-.42, -.72, .55]; // the eye looks down a little; how much what is near grows
const less = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const centre = (points) => [0, 1, 2].map((i) => points.reduce((q, p) => q + p[i], 0) / points.length);
/** Turns a point of the parrot: `roll` lowers its right side, `pitch` lifts the beak, `yaw` leads it to the eye. */
function turner({ roll, pitch, yaw }) {
  const [cr, sr, cp, sp, cy, sy, ca, sa] = [roll, pitch, yaw, ABOVE].flatMap((a) => [Math.cos(a), Math.sin(a)]);
  return ([x, y, z]) => {
    const y1 = y * cr + z * sr, z1 = z * cr - y * sr, x2 = x * cp + y1 * sp, y2 = y1 * cp - x * sp, x3 = x2 * cy - z1 * sy, z3 = x2 * sy + z1 * cy;
    return [x3, y2 * ca + z3 * sa, z3 * ca - y2 * sa];
  };
}
const seen = ([x, y, z]) => { const k = 1 / (1 - z * NEARER); return [x * k, y * k]; };
/** Collects the pieces of a solid; `draw` paints them from the farthest to the nearest. */
function solid(put) {
  const pieces = [];
  // faces: [colour, points, 'both' sides are seen or 'plain': also without light]. inside: a point behind every face; lift: tiles nearer in the order
  const piece = (faces, { inside, lift = 0 } = {}) => {
    const core = inside && put(inside), shown = [], all = [];
    for (const [color, points, both] of faces) {
      const far = points.map(put), mid = centre(far), eye = less([0, 0, 1 / NEARER], mid); all.push(mid);
      let n = unit(cross(less(far[1], far[0]), less(far[2], far[0]))); if (dot(n, both ? eye : less(mid, core)) < 0) n = n.map((v) => -v);
      if (dot(n, eye) <= 0) continue;
      const l = dot(n, SUN), k = l < 0 ? l * .3 - .16 : l * .4 - .16;
      shown.push([both === 'plain' ? color : shade(color, Math.round(k * 20) / 20), far.flatMap(seen)]);
    }
    pieces.push({ z: centre(all)[2] + lift, shown });
  };
  /** Rings of [centre, half height, half width] along the body, joined into one skin. color(n, i): of the face i after ring n. */
  const loft = (color, rings, more) => {
    const N = 6, at = rings.map(([[x, y, z], h, w]) => Array.from({ length: N }, (_, i) => { const a = (i + .5) / N * TAU; return [x, y + Math.sin(a) * h, z + Math.cos(a) * w]; }));
    const faces = [[color(0, 0), at[0]], [color(at.length - 2, 0), at.at(-1)]];
    for (let n = 1; n < at.length; n++) for (let i = 0; i < N; i++) { const j = (i + 1) % N; faces.push([color(n - 1, i), [at[n - 1][i], at[n - 1][j], at[n][j], at[n][i]]]); }
    piece(faces, { inside: centre(rings.map(([c]) => c)), ...more });
  };
  const draw = (g) => { g.lineJoin = 'round'; for (const { shown } of pieces.sort((a, b) => a.z - b.z)) for (const [c, p] of shown) { poly(g, c, ...p); line(g, c, .01, ...p, p[0], p[1]); } };
  return { piece, loft, draw };
}
const GOLD = '#ffd23a', BEAK = '#4a4152';
const JOINTS = [.3, .3, .3, .26]; // how long each length of a wing is, from the shoulder out
const WING = [[.24, .06, -.32], [.33, .12, -.42], [.3, .1, -.42], [.16, 0, -.4], [-.14, -.2, -.32]]; // at each joint how far along the body the front, the end of the arm and the back of the wing are
/** How much each length of a wing is bent, and its joints from the shoulder out: [y, z]. */
function wingAt(beat) {
  const bend = JOINTS.map((_, i) => .12 + Math.sin(beat - i * .75) * (.5 + i * .2)), joints = [[-.12, .16]];
  JOINTS.forEach((long, i) => { const [y, z] = joints[i]; joints.push([y - Math.sin(bend[i]) * long, z + Math.cos(bend[i]) * long]); });
  return joints;
}
const BIRD = 1.25; // its size
/** What of it hurts: the body, the head with the beak, the root of the tail and the wings but for their tips. */
function birdParts(s) {
  const put = turner(s), ball = (p, r) => { const [x, y] = seen(put(p)); return { x: s.x + x * BIRD, up: s.up - y * BIRD, r: r * BIRD }; }, joints = wingAt(s.beat);
  return [ball([-.55, .08, 0], .1), ball([-.28, .06, 0], .19), ball([.06, .02, 0], .24), ball([.28, -.12, 0], .19), ball([.48, -.35, 0], .22), ball([.76, -.32, 0], .11),
    ...[-1, 1].flatMap((d) => joints.slice(1).flatMap(([y, z], i) => (i < 3 ? [.16, -.06, -.28] : [.04, -.18]).map((x) => ball([x, y, d * z], i < 3 ? .14 : .1))))];
}
/** An angry parrot, 0,0 in the middle of its body, c: the colour of its body, wing: of its wings. */
export const parrot = (c, wing) => (g, s, t) => {
  g.scale(BIRD, BIRD);
  const put = turner(s), { piece, loft, draw } = solid(put), beat = s.beat, sway = Math.sin(beat - 1.6) * .05;
  // the body, its belly paler; the tail, three long feathers
  loft((n, i) => (i === 1 && n > 0 ? shade(c, .22) : c), [[[-.5, .06, 0], .07, .08], [[-.25, .06, 0], .2, .19], [[.08, .02, 0], .25, .23], [[.34, -.1, 0], .18, .17]]);
  for (const [z, long, color] of [[-.1, 1.05, wing], [.1, 1.05, wing], [0, 1.3, c]]) { // each a flat rod with a point
    const end = [-long, .16 + sway, z * 1.8], mid = [-long + .22, .12 + sway * .8, z * 1.6], ring = [[-.07, 0], [0, -.07], [.07, 0], [0, .07]].map(([dz, dy]) => [[-.42, .04 + dy * .8, z * .5 + dz * .6], [mid[0], mid[1] + dy, mid[2] + dz]]);
    piece(ring.flatMap(([p, q], i) => { const [p2, q2] = ring[(i + 1) % 4]; return [[color, [p, q, q2, p2]], [color, [q, end, q2]]]; }), { inside: [-long * .7, .09 + sway * .5, z * 1.2] });
  }
  // the wings: four lengths, each jointed to the one before and a little later than it, so that a beat runs out along the
  // wing. An arm of the body's colour along its front, long feathers behind, gold at the tips
  const joints = wingAt(beat);
  for (const d of [-1, 1]) {
    const w = (x, i, sunk = 0) => [x, joints[i][0] + sunk, d * joints[i][1]];
    for (let i = 0; i < JOINTS.length; i++) {
      const [[f0, m0, b0], [f1, m1, b1]] = [WING[i], WING[i + 1]], last = i === JOINTS.length - 1, feather = i % 2 ? shade(wing, -.12) : wing;
      piece([[last ? wing : c, [w(f0, i), w(f1, i + 1), w(m1, i + 1), w(m0, i)], 'both']], { lift: .02 });
      piece([[feather, [w(m0, i), w(m1, i + 1), w(b1, i + 1), w(b0, i, i ? 0 : .06)], 'both'], [GOLD, [w(b0, i, i ? 0 : .06), w(b1, i + 1), w((b0 + b1) / 2 - .13, i + 1)], 'both']]);
    }
  }
  // the head and a hooked beak that snaps
  loft(() => c, [[[.26, -.2, 0], .15, .15], [[.4, -.34, 0], .23, .22], [[.58, -.36, 0], .21, .2], [[.72, -.33, 0], .11, .12]], { lift: .06 });
  const gape = .06 + Math.max(0, Math.sin(t * 8)) * .14;
  loft(() => BEAK, [[[.7, -.36, 0], .11, .11], [[.86, -.3, 0], .09, .07], [[.95, -.14, 0], .02, .015]], { lift: .08 });
  loft(() => shade(BEAK, -.3), [[[.68, -.22, 0], .04, .07], [[.82, -.2 + gape, 0], .02, .03]], { lift: .05 });
  // an eye on either cheek, turned forward so that both are seen from in front
  for (const d of [-1, 1]) {
    const o = [.6, -.42, d * .195], along = unit([.8, .04, -d * .5]), out = unit([.5, -.1, d * .85]), at = (u, v, h) => o.map((q, k) => q + along[k] * u + (k === 1 ? v : 0) + out[k] * h);
    if (dot(put(out), less([0, 0, 1 / NEARER], put(o))) <= 0) continue;
    const look = gaze(g, ...seen(put(o))), m = [Math.max(-1, Math.min(1, look[0] * put(along)[0] * 1.5)) * .04, look[1] * .03];
    const flat = (color, h, [dx, dy], ...pts) => [color, pts.map(([u, v]) => at(u + dx, v + dy, h)), 'plain'];
    piece([flat('#ffffff', .01, [0, 0], [-.13, -.1], [.13, -.01], [.1, .11], [-.09, .11]), flat('#c3152b', .015, m, [-.045, -.04], [.045, -.04], [.045, .055], [-.045, .055]), flat('#1a1018', .02, [0, 0], [-.17, -.18], [.17, -.06], [.16, .01], [-.16, -.1])], { lift: .3 });
  }
  draw(g);
};

// ---- an old dust sheet with something under it, which flies aslant through the floors and walls of the dark maze, lamps or no lamps
const SHEET = { w: .5, h: 1.75 }; // half its width, and its height
/** Goes between two places [x, height] in a straight line at about `speed` tiles a second, slower at the ends. ahead: the share of a round it starts at. */
export const ghostAt = ([x0, up0], [x1, up1], speed, ahead) => (t) => {
  const far = Math.hypot(x1 - x0, up1 - up0), a = (t * speed / far / 2 + ahead) * TAU, done = (1 - Math.cos(a)) / 2, x = x0 + (x1 - x0) * done, way = Math.sin(a) * Math.sign(x1 - x0);
  const up = up0 + (up1 - up0) * done + .12 + Math.sin(t * 3) * .06; return { x, up, vx: way * speed * Math.PI / 2, lean: way * .16, parts: ballRow([x, up + .5], [x + way * .12, up + SHEET.h - .45], .42) };
};
/** 0,0 is under its middle, at its hem. */
export function ghost(g, s, t) {
  const { lean } = s, at = (x, y) => [x * SHEET.w - lean * (1 - y) * 1.6, -y * SHEET.h], hem = Array.from({ length: 7 }, (_, i) => at(1 - i / 3, (i % 2 ? .07 : 0) * (1 + Math.sin(t * 5 + i) * .6)));
  poly(g, '#d5d0c4', ...hem.flat(), ...at(-.92, .5), ...at(-.62, .86), ...at(-.15, 1), ...at(.3, .98), ...at(.7, .8), ...at(.95, .45));
  poly(g, '#f1ece0', ...at(-1, 0), ...at(-.92, .5), ...at(-.62, .86), ...at(-.15, 1), ...at(-.02, .6), ...at(-.3, .3), ...at(-.4, .05)); // the light side, and the folds
  poly(g, '#b4aea2', ...at(.3, .5), ...at(.42, .03), ...at(.62, .05)); poly(g, '#b4aea2', ...at(-.45, .4), ...at(-.55, .04), ...at(-.36, .05)); poly(g, '#8f9a78', ...at(.5, .62), ...at(.72, .6), ...at(.68, .42), ...at(.48, .46)); // a patch
  place(g, ...eyesOfGhost, 1.7, () => eyes(g, [0, 0], 1));
}
const eyesOfGhost = [0, -SHEET.h * .72];
/** The eyes of those who live in the dark maze, for the dark to leave them seen: each gives [x, height, size, how open] where the one it is of is as s. */
export const eyesIn = {
  ghost: (s) => [s.x, s.up - eyesOfGhost[1], 1.7, 1],
  rat: (s) => [s.x + s.d * .52, s.up + .62 + (s.nose ?? 0) * .18, 1.1, 1],
  spider: (s) => [s.x + Math.cos(s.a) * .4 * s.size, s.up + Math.sin(s.a) * .4 * s.size, .9, 1],
};

// ---- a travelling trunk that bites
export const TRUNK = { w: 1.5, h: .62, lid: .26, most: 1.25 }; // its box, the thickness of its lid, and how far the lid opens, in radians
/** How a trunk is with its middle at x, its bottom at the height `up`, looking to `side`, -1 or 1, its mouth open by `gape`, 0..1, and flattened by `squash`. */
function trunkOf(x, up, side, gape, squash, vx) {
  const a = gape * TRUNK.most, back = TRUNK.w / 2 - .1, lid = [.45, .9, 1.25].map((d) => ({ x: x + side * (Math.cos(a) * d - Math.sin(a) * .1 - back), up: up + TRUNK.h + Math.sin(a) * d + Math.cos(a) * .1, r: .15 }));
  return { x, up, side, gape, a, squash, vx, parts: [{ x, up, w: TRUNK.w, h: TRUNK.h }, ...lid] };
}
const REST = .16; // the share of a hop that it stands on the floor for, pressed down
/** A hop at its share f: how far on its way it is, how high, both 0..1, and how flat. */
const hop = (f) => { const k = Math.max(0, (f - REST) / (1 - REST)); return { on: k, high: 4 * k * (1 - k), squash: f < REST ? Math.sin(f / REST * Math.PI) * .2 : 0 }; };
/** Hops to and fro between two x, its middle there, in `hops` hops of `each` seconds, without a stop, and bites once in each: its mouth is wide open at the top of the hop and snaps shut as it lands. high: how high a hop goes. */
export const hopperAt = (from, to, up, hops, each, high) => (t) => {
  const n = Math.floor(t / each) % (2 * hops), east = n < hops, q = hop(t / each % 1), bite = q.on < .45 ? ease(q.on / .45) : q.on < .7 ? 1 : 1 - ((q.on - .7) / .3) ** 2, done = ((east ? n : n - hops) + q.on) / hops, far = to - from;
  return trunkOf(east ? from + far * done : to - far * done, up + q.high * high, east ? 1 : -1, bite, q.squash, q.on ? (east ? 1 : -1) * far / hops / each : 0);
};
const HOPS = 3; // that it takes between two stops
/** Starts at x and goes west in `rounds` rounds of `far` tiles, then back: in each it takes three low hops with its mouth shut, stops, throws its mouth open and holds it for `wait` seconds. */
export const stopperAt = (x, up, rounds, far, each, wait) => (t) => {
  const long = HOPS * each + wait, n = Math.floor(t / long) % (2 * rounds), west = n < rounds, s = t % long, moving = s < HOPS * each, q = hop(s / each % 1), done = moving ? (Math.floor(s / each) + q.on) / HOPS : 1;
  const k = (s - HOPS * each) / wait, gape = moving ? 0 : k < .2 ? ease(k / .2) : k < .85 ? 1 - .12 * Math.sin((k - .2) * 24) ** 2 : 1 - ((k - .85) / .15) ** 2, gone = ((west ? n : 2 * rounds - n) + (west ? done : -done)) * far;
  return trunkOf(x - gone, up + (moving ? q.high * .45 : 0), west ? -1 : 1, gape, moving ? q.squash : 0, moving && q.on ? (west ? -1 : 1) * far / HOPS / each : 0);
};
/** 0,0 is on the floor under its middle. */
export function trunk(g, s, t) {
  const { w, h, lid } = TRUNK; g.scale(s.side * (1 + s.squash * .6), 1 - s.squash);
  if (s.gape > .12) { poly(g, '#3a0f22', -w / 2 + .1, -h, w / 2 - .06, -h, -w / 2 + .1 + Math.cos(s.a) * (w - .16), -h - Math.sin(s.a) * (w - .16)); poly(g, '#d8455e', -.1, -h, .25, -h - .16 * s.gape, .85, -h - .1 * s.gape + Math.sin(t * 9) * .03, .7, -h + .12, .3, -h); } // the throat and the tongue
  for (let i = 0; i < 5; i++) poly(g, '#fff6dc', -.3 + i * .2, -h + .01, -.12 + i * .2, -h + .01, -.21 + i * .2, -h - .17 * Math.min(1, s.gape * 4));
  rect(g, '#7a4a2c', -w / 2, -h, w, h); rect(g, '#9a6238', -w / 2, -h, w, h * .45); for (const x of [-w / 2, -.42, .3, w / 2 - .12]) rect(g, '#d9a94a', x, -h, .12, h); rect(g, '#5a3420', -w / 2, -.08, w, .08);
  place(g, -w / 2 + .1, -h, 1, () => {
    for (let i = 0; i < 5; i++) poly(g, '#fff6dc', .5 + i * .18, 0, .66 + i * .18, 0, .58 + i * .18, .17 * Math.min(1, s.gape * 4));
    poly(g, '#8a5632', -.1, 0, -.1, -lid * .7, .1, -lid - .06, w - .3, -lid - .06, w - .1, -lid * .7, w - .1, 0); poly(g, '#b0743f', -.1, -lid * .7, .1, -lid - .06, w - .3, -lid - .06, w - .1, -lid * .7); for (const x of [.23, .95]) rect(g, '#d9a94a', x, -lid - .06, .12, lid + .06);
    eyes(g, [.7, -lid * .5 - .05], .55 + .45 * Math.min(1, s.gape * 3));
  }, -s.a);
}

// ---- lasers of a burglar alarm, let down from a rail under a ceiling to the floor
export const LASERS = { high: 3.3, r: .07, box: 7.1 }; // from the floor up to the ceiling, half as thick as one is, and where on the rail the box hangs
const tent = (x) => [[x, x - 1.8], [x, x + 1.8]]; // two from one place: he is safe upright under it
const crossed = (x) => [[x + 2.36, x - 3.2], [x - 2.36, x + 3.2]]; // two that cross at the height of his head: he is safe under it only as he crouches
/** The patterns take turns: [x at the ceiling, x at the floor] of each laser, from the west end of the floor, where he is safe in all of them. */
export const PATTERNS = [
  [[2.9, 3.3], ...tent(4.5), ...crossed(8.4), [11.1, 11.5]],
  [[2.9, 3.3], [3.8, 4.2], ...crossed(LASERS.box), [10, 10.5], [10.9, 11.4]], // its one safe place is under the box, on from that of the first
];
/** All lasers are off for `rest` seconds, those of the next pattern are seen, thin and harmless, for `warn`, and then burn for `on`. x: the west end of the floor, on the height `up`. */
export const lasersAt = (x, up, on, rest, warn) => {
  const parts = PATTERNS.map((list) => list.map(([a, b]) => ballRow([x + b, up], [x + a, up + LASERS.high], LASERS.r)).flat());
  return (t) => { const long = rest + warn + on, n = Math.floor(t / long) % PATTERNS.length, s = t % long, burns = s >= rest + warn; return { x, up, n, thin: s >= rest && !burns, burns, safe: !burns, vx: 0, parts: parts[n] }; };
};
/** 0,0 is at the west end of the floor. */
export function lasers(g, { n, thin, burns }, t) {
  const { high, box } = LASERS, list = PATTERNS[n], first = 2.8, last = 11.3, all = g.globalAlpha;
  if (thin) { g.globalAlpha = all * (.6 + .2 * Math.sin(t * 40)); for (const [a, b] of list) line(g, '#ff6a76', .05, a, -high, b, 0); g.globalAlpha = all; }
  if (burns) {
    g.globalAlpha = all * (.32 + .08 * Math.sin(t * 30)); for (const [a, b] of list) line(g, '#ff2a40', .26, a, -high, b, 0);
    g.globalAlpha = all; for (const [a, b] of list) { line(g, '#ff2a40', .13, a, -high, b, 0); line(g, '#ffe3e0', .05, a, -high, b, 0); }
  }
  rect(g, '#3c4250', first, -high, last - first, .12); rect(g, '#5b6373', first, -high, last - first, .04);
  for (const x of new Set(PATTERNS.flat().map(([a]) => a))) { const lit = (thin || burns) && list.some(([a]) => a === x); rect(g, '#2b303c', x - .11, -high + .08, .22, .16); rect(g, lit ? '#ff4d5e' : '#6b2530', x - .05, -high + .2, .1, .07); }
  rect(g, '#7d2630', box - .5, -high + .1, 1, .52); rect(g, '#b23a45', box - .5, -high + .1, 1, .12); rect(g, '#4c1820', box - .5, -high + .56, 1, .06); eyes(g, [box, -high + .38], burns ? 1 : thin ? .8 : .55);
}

// ---- the bicycle of the junk room (`bike` there draws it) on the floor under the loft. It rides to and fro on its own and turns round on its back wheel, and
// who is on the floor ahead of it makes it ride faster
const BIKE = { from: 123.3, to: 140.9, wheel: .44, base: .62, rear: .35 }; // from, to: where its middle turns; base: from its middle to a wheel's; rear: how far up it rears, in radians
const CHASE = { high: 1.9, gain: 1.6, brake: 3 }, WAVES = 5, RIDE = BIKE.to - BIKE.from; // WAVES: how many times it swerves to and fro on its way
/** The way there and back at the time `s0` of its own: whether it is on its way out, the share f of the way and r of the turn. */
const rideOf = (s0, speed, turn) => {
  const long = RIDE / speed + turn, s = s0 % (2 * long), out = s < long, q = out ? s : s - long, f = clamp(q * speed / RIDE);
  return { out, f, r: clamp((q - long + turn) / turn), x: out ? BIKE.from + RIDE * f : BIKE.to - RIDE * f };
};
/** What it knows. began: when its ride would have begun at an even pace; pace: how many times its own speed it goes, `boost` at its fastest. sees: how many tiles
 *  ahead it notices him; blind: how many of its own lengths before it turns it notices nobody; once round, it notices him at once. */
export const bikeMind = (speed, turn, boost, sees, blind) => (mind, him, t) => {
  if (!mind) return { began: 0, now: { t, pace: 1 } };
  const dt = t - mind.now.t; if (dt <= 0) return mind;
  const { pace } = mind.now, { out, f, x } = rideOf(t - mind.began, speed, turn), ahead = (him.x - x) * (out ? 1 : -1);
  const after = (1 - f) * RIDE > blind * 2 * (BIKE.base + BIKE.wheel) && him.up < CHASE.high && ahead > 0 && ahead < sees;
  return { began: mind.began - (pace - 1) * dt, now: { t, pace: after ? Math.min(boost, pace + CHASE.gain * dt) : Math.max(1, pace - CHASE.brake * dt) } };
};
/** speed: tiles a second; turn: seconds it takes to turn round; wide: tiles it swerves towards us and away. */
export const bikeAt = (speed, turn, wide) => (t0, mind) => moving((t) => {
  const { base, wheel, rear } = BIKE, pace = mind?.now.pace ?? 1, rush = clamp(pace - 1), { out, f, r, x } = rideOf(mind ? t - mind.began + (pace - 1) * (t - mind.now.t) : t, speed, turn), way = out ? 1 : -1;
  const e = .004, side = (d) => { const k = clamp(f + d); return wide * smooth(Math.min(k, 1 - k) / .1) * Math.sin(k * TAU * WAVES); }, veer = Math.atan((side(e) - side(-e)) / (2 * e * RIDE));
  const bend = clamp(.5 - (side(e) + side(-e) - 2 * side(0)) / (e * RIDE) ** 2 / 6.4) - .5, half = Math.PI * smooth(r), swing = Math.sin(half), yaw = out ? half + veer : Math.PI - half - veer, ahead = Math.cos(yaw), pitch = rear * swing + .13 * rush * (1 - swing);
  // a point of the bicycle, u ahead of its middle and y up, as it is drawn but for the leaning and the depth
  const at = (u, y) => [x + ((u + base) * Math.cos(pitch) - (y - wheel) * Math.sin(pitch) - base) * ahead, (u + base) * Math.sin(pitch) + (y - wheel) * Math.cos(pitch) + wheel];
  const ball = (u, y, size) => { const [bx, up] = at(u, y); return { x: bx, up, r: size }; }, [mx, mid] = at(-.05, .75);
  return { x, up: 0, parts: [ball(-base, wheel, wheel - .2 * swing), ball(base, wheel, wheel - .2 * swing), ball(.62, 1.24, .3), ball(.76, .84, .27), { x: mx, up: mid - .45, w: .3 + .65 * Math.abs(ahead), h: .95 }],
    yaw, pitch, z: side(0), lean: -way * bend * .6, steer: way * (.55 * Math.sin(half * 2) - bend), swing, roll: RIDE * (out ? f : 1 + f) / wheel, rush };
})(t0);
// up, how far behind its middle, how long and how thick each speed line is
const LINES = [[1.62, .5, 1.5, .05], [1.3, .95, 2.2, .07], [.98, .8, 1.3, .05], [.66, 1.15, 2, .07], [.3, 1.2, 1.4, .05]];
/** The speed lines behind it as it rides faster than on its own; they grow with its pace. */
export function speedLines(g, { rush, yaw, swing }, t) {
  if (!(rush > .08) || swing > 0) return;
  const back = Math.cos(yaw) < 0 ? 1 : -1, all = g.globalAlpha;
  LINES.forEach(([up, from, long, thick], i) => {
    const beat = (t * 4.5 + i * .37) % 1, a = back * (from + beat * .7), b = a + back * long * Math.min(1, rush * 1.2) * (1 - beat * .4);
    g.globalAlpha = all * Math.min(1, rush * 1.6) * (.85 - beat * .6);
    poly(g, '#fff3d0', a, -up - thick / 2, b, -up, a, -up + thick / 2);
  });
  g.globalAlpha = all;
}
