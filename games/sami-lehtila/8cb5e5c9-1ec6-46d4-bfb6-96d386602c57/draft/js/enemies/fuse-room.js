// fuse room: what moves there, when and where, and how it looks
import { along, pendulum } from '../motion.js';
import { ballRow, eyes, greyed, line, place, poly, rect, rnd, shade } from '../props.js';
import { BOARD, BOLT, BRASS, CHINA, DARK, DECKS, RED, SOCKETS, STEEL, TAU, clamp, disc, facet, mix, measure, powered, smooth } from '../rooms/fuse-room-plan.js';

const turned = (t, period) => ((t % period) + period) % period;
/** A crackling line from a to b. `n` picks its shape, which changes 18 times a second. */
function crackle(g, [ax, ay], [bx, by], wide, n, layers) {
  const long = Math.hypot(bx - ax, by - ay), k = Math.max(3, Math.round(long / .38)), ux = (by - ay) / long, uy = -(bx - ax) / long, pts = [];
  for (let i = 0; i <= k; i++) { const off = i && i < k ? (rnd(n + i * 7.3) - .5) * 2 * wide : 0; pts.push(ax + (bx - ax) * i / k + ux * off, ay + (by - ay) * i / k + uy * off); }
  for (const [c, w] of layers) line(g, c, w, ...pts);
}
const HOT = [['#3aa0ff66', .34], ['#58c8ff', .15], ['#ffffff', .06]], THIN = [['#58c8ff', .06], ['#ffffff', .025]];
const sparks = (g, x, y, n, t, far, c = '#ffe37a') => { for (let i = 0; i < n; i++) { const f = (t * 2.7 + i / n) % 1, a = rnd(i + Math.floor(t * 2.7 + i / n) * 3) * TAU, r = f * far; rect(g, c, x + Math.cos(a) * r - .035, y + Math.sin(a) * r + f * f * .3 - .035, .07, .07); } };

// ---- the arc: a swarm of charged particles that goes round the electrodes without end, from
// the last straight to the first. It swells on one until the next
// one lights up, throws an arc across, runs along it, and swells again while the arc's tail
// still lets go behind it. What it leaves cools down from blue, and a few sparks stay to fall
// where the tail went
const LEGS = 6;
// when things happen in a step, 0..1: the next electrode lights, the arc leaps, the ball runs; TAIL is how far behind the tail comes
const LIGHTS = [.1, .32], LEAP = [.32, .4], RUN = [.4, .88], TAIL = .26;
const span = (v, [from, to]) => clamp((v - from) / (to - from));
const pole = (poles, n) => poles[turned(n, LEGS)];
/** The point `d` electrodes along the way, which goes on round and round. */
const wayAt = (poles, d) => { const n = Math.floor(d), [a, b] = [pole(poles, n), pole(poles, n + 1)]; return [mix(a[0], b[0], d - n), mix(a[1], b[1], d - n)]; };
const ballAt = (at) => Math.floor(at) + smooth(span(at - Math.floor(at), RUN));
/** The bends of the way from d to e, both ends included. */
const wayFrom = (poles, d, e) => { const stops = [d]; for (let n = Math.floor(d) + 1; n < e; n++) stops.push(n); return [...stops, e].map((s) => wayAt(poles, s)); };
/** poles: the LEGS electrodes it goes round. */
export const arcAt = (poles, step) => (t) => {
  const at = turned(t / step, LEGS), n = Math.floor(at), u = at - n, ball = ballAt(at), tail = ballAt(at - TAIL), head = Math.max(ball, n + span(u, LEAP));
  // size of the ball: 1 is ready to leap
  const size = .62 + .38 * smooth(span(u, [0, LEAP[0]])) * (1 - .7 * smooth(span(u, RUN)));
  const bends = wayFrom(poles, tail, head), [x, up] = wayAt(poles, ball), parts = [{ x, up, r: .42 * size }];
  if (head - tail > .01) for (let i = 1; i < bends.length; i++) {
    const [a, b] = [bends[i - 1], bends[i]], count = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .3);
    for (let j = 0; j <= count; j++) parts.push({ x: mix(a[0], b[0], j / count), up: mix(a[1], b[1], j / count), r: .22 });
  }
  const [px, py] = wayAt(poles, ballAt(at - .02)), runs = u > RUN[0] && u < RUN[1];
  return { x: 0, up: 0, poles, at, step, parts, ball: [x, up], bends, long: head - tail, size, next: ball < n + 1 ? { at: pole(poles, n + 1), lit: smooth(span(u, LIGHTS)) } : null, vx: runs ? (x - px) / (.02 * step) : 0, vy: runs ? -(up - py) / (.02 * step) : 0 };
};
/** A soft light, brightest in the middle. */
function glow(g, x, y, r, color, a) {
  const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(${color},${a})`); f.addColorStop(.4, `rgba(${color},${a * .38})`); f.addColorStop(1, `rgba(${color},0)`);
  g.fillStyle = f; g.fillRect(x - r, y - r, r * 2, r * 2);
}
const COLD = '58,150,255', MILD = '150,220,255', CORE = '255,255,255', FINE = [['#2f7de0', .04], ['#8fcbff', .015]];
/** Where particle i of the swarm is, in its radii: each circles the middle on its own tilted, uneven track. */
const SWARM = 90;
const orbit = (i, t) => {
  const a = rnd(i) * TAU + t * (3 + rnd(i + .3) * 7) * (i % 2 ? 1 : -1), tilt = rnd(i + .6) * Math.PI, flat = .25 + rnd(i + .8) * .75;
  const r = (.25 + .85 * rnd(i + .1) ** .8) * (1 + .22 * Math.sin(t * (5 + rnd(i + .5) * 9) + i)), x = Math.cos(a) * r, y = Math.sin(a) * r * flat;
  return [x * Math.cos(tilt) - y * Math.sin(tilt), x * Math.sin(tilt) + y * Math.cos(tilt)];
};
/** The swarm: a lump of light that boils, with particles racing round in it. In flight the outer ones trail behind. r: its radius; vx, vy: its speed. */
function swarm(g, x, y, r, vx, vy, n, t) {
  glow(g, x, y, r * 3.2, COLD, .5);
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + t * 1.7, k = .34 + .16 * Math.sin(t * 9 + i * 2.1); glow(g, x + Math.cos(a) * r * k, y + Math.sin(a) * r * k, r * (.85 + .25 * Math.sin(t * 13 + i * 1.7)), COLD, .34); }
  glow(g, x, y, r * .62, MILD, .75);
  for (let i = 0; i < 4; i++) { const [ax, ay] = orbit(Math.floor(rnd(n + i) * SWARM), t), [bx, by] = orbit(Math.floor(rnd(n + i + .5) * SWARM), t); if (Math.hypot(bx - ax, by - ay) > .3) crackle(g, [x + ax * r, y + ay * r], [x + bx * r * 1.5, y + by * r * 1.5], .07, n + i, [['#4d9ff0', .035], ['#9fd4ff', .014]]); }
  for (let i = 0; i < SWARM; i++) {
    const [ax, ay] = orbit(i, t), [bx, by] = orbit(i, t - .022), far = Math.hypot(ax, ay), lag = rnd(i + .9) * .05 * far, shine = .5 + .5 * rnd(i + Math.floor(t * 24) * .37);
    g.globalAlpha = shine; line(g, far < .4 ? '#d8f1ff' : i % 3 ? '#62b4f5' : '#2f7fe6', .018 + .026 * rnd(i + .2), x + ax * r - vx * lag, y + ay * r - vy * lag, x + bx * r - vx * (lag + .012), y + by * r - vy * (lag + .012));
  }
  g.globalAlpha = 1;
}
// the sparks left behind: LEFT of them on each stretch, let go as the tail passes
const LEFT = 9;
function leftovers(g, h) {
  for (let n = 0; n < LEGS; n++) for (let i = 0; i < LEFT; i++) {
    const id = n * 31 + i * 1.7, q = (i + rnd(id)) / LEFT, age = turned(h.at - (n + RUN[0] + TAIL + (RUN[1] - RUN[0]) * q), LEGS) * h.step, life = .5 + rnd(id + .4) * .8;
    if (age > life) continue;
    const [x, up] = wayAt(h.poles, n + Math.min(.999, smooth(q))), k = 1 - age / life, dx = (rnd(id + .2) - .5) * 1.5, dy = (rnd(id + .6) - .7) * 1.1, at = (s) => [x + dx * s, -up + dy * s + 1.7 * s * s], [ax, ay] = at(age), [bx, by] = at(Math.max(0, age - .035));
    glow(g, ax, ay, .2 * k + .05, COLD, .7 * k); g.globalAlpha = k * (.6 + .4 * rnd(id + Math.floor(age * 30))); line(g, k > .6 ? '#ffffff' : '#9fdcff', .05 * k + .02, ax, ay + .02, bx, by); g.globalAlpha = 1;
  }
}
export function arc(g, h, t) {
  const n = Math.floor(t * 18) * 3.7;
  g.save(); g.lineCap = 'round'; g.globalCompositeOperation = 'lighter';
  // an electrode it has left cools down
  for (let k = 0; k < LEGS; k++) {
    const since = turned(h.at - k - RUN[0], LEGS) - TAIL; if (since > .85) continue;
    const [x, up] = pole(h.poles, k), hot = 1 - smooth(clamp(since / .85)); glow(g, x, -up, .4 + .35 * hot, COLD, .85 * hot); glow(g, x, -up, .3, MILD, .8 * hot * hot);
  }
  if (h.next?.lit) {
    const [x, up] = h.next.at, k = h.next.lit; glow(g, x, -up, .85 * k, COLD, .8); glow(g, x, -up, .34 * k, CORE, .8);
    for (let i = 0; i < 3; i++) { const a = rnd(n + i) * TAU, r = .25 + .4 * k; crackle(g, [x, -up], [x + Math.cos(a) * r, -up + Math.sin(a) * r], .08, n + i, FINE); }
  }
  if (h.long > .01) for (let i = 1; i < h.bends.length; i++) {
    const [a, b] = [h.bends[i - 1], h.bends[i]].map(([x, up]) => [x, -up]); if (Math.hypot(b[0] - a[0], b[1] - a[1]) < .1) continue;
    crackle(g, a, b, .17, n + i, [['#2f7de024', .42], ['#2f7de040', .22], ['#2f86e0', .09], ['#a8dcff', .035]]); crackle(g, a, b, .28, n + 50 + i, FINE); crackle(g, a, b, .22, n + 80 + i, FINE);
  }
  leftovers(g, h);
  swarm(g, h.ball[0], -h.ball[1], .46 * h.size, h.vx, h.vy, n, t);
  g.restore();
}

// ---- the loose cable: rears up like a snake, leans calmly away from him, and whips the
// floor on his side. Each joint follows the one below it a little later. Without power it
// lies asleep on the floor and does no harm. The power wakes it: first its prongs crackle,
// then its eyes open, and only then it rises
const JOINTS = 8, LINK = .33, LAG = .026, SOCKET = .3, LIMP = [.7, 1.7, 2.5, 1.9, 1.35, 1.2, 1.7, 1.6]; // LIMP: each joint's turn from upright as it sleeps
const LOCK = .45, SWING = .4; // seconds before the strike when its mind is made up; seconds it takes to change sides
const round = (up, down) => up + down + .55;
// how far it leans towards him, 1 is flat on the floor: first calmly the other way, as if it had something else in mind
const leanAt = (t, up, down) => along(turned(t, round(up, down)), [[0, 0], [up * .6, -.5], [up - .08, -.58], [up, -.5], [up + .17, 1], [up + .17 + down, 1], [round(up, down), 0]]);
const alive = (t) => ({ charge: 1, k: 1, run: t });
/** Its mind, for room.mind: which side of it he is on. It takes the same object as cableAt. */
export const cableMind = ({ x: foot, up = 1.1, down = .7, power = alive }) => (mind, him, t) => {
  const { k, run } = power(t), side = him.x < foot ? -1 : 1, late = k > 0 && turned(run, round(up, down)) > up - LOCK;
  return mind && (mind.side === side || late || Math.abs(him.x - foot) < .2) ? mind : { side, since: t };
};
/** x: where its socket stands on the floor; long: 1 is a cable of 2.6 tiles, .5 half of that, as
 *  thick as ever; up, down: seconds it threatens and lies; power: the current in it, as `currentIn`
 *  in the room's plan, or none for a cable that is always live. Any room can use it, with cableMind
 *  as its mind; without one it strikes to the left. */
export const cableAt = ({ x: foot, long = 1, up = 1.1, down = .7, power = alive }) => (t, { side, since } = { side: -1, since: -9 }) => {
  const { charge, k, run } = power(t), awake = k > .6, q = turned(run, round(up, down)), facing = (s) => side * (2 * smooth((s - since) / SWING) - 1), flat = awake && q > up + .1 && q < up + .17 + down, shake = q < up ? smooth((q - up + .6) / .6) * k : 0, link = LINK * long, pts = [[foot, SOCKET]];
  for (let i = 1; i <= JOINTS; i++) {
    const lean = leanAt(run - i * LAG, up, down) * facing(t - i * LAG), sway = (1 - Math.abs(lean)) * Math.sin(t * 5 - i * .75) * .34, a = mix(LIMP[i - 1], (lean + sway * .6) * Math.PI / 2, k), [x, y] = pts[i - 1];
    pts.push([x + Math.sin(a) * link, Math.max((i === JOINTS ? .27 : .2) + (flat ? Math.abs(Math.sin(t * 16 + i * 1.7)) * .13 : 0), y + Math.cos(a) * link)]);
  }
  const [x, y] = pts[JOINTS], [px, py] = pts[JOINTS - 1], far = Math.hypot(x - px, y - py) || 1, ahead = (d) => [x + (x - px) / far * d, y + (y - py) / far * d];
  const parts = [...pts.slice(1).flatMap((q, i) => ballRow(pts[i], q, .13)), ...[[.08, .3], [.44, .2]].map(([d, r]) => { const [u, v] = ahead(d); return { x: u, up: v, r }; })];
  return { x: foot, foot, up: 0, pts, parts, side, flat, shake, charge, k, safe: !awake, a: Math.atan2(-(y - py), x - px), vx: awake && q > up && q < up + .17 ? side * 9 : 0, vy: 0 };
};
export function cable(g, h, t) {
  // the broken socket it hangs from
  facet(g, '#e8b52c', -.42, -.5, .84, .5); for (const x of [-.36, -.06, .24]) poly(g, DARK, x, -.02, x + .14, -.02, x + .24, -.14, x + .1, -.14); disc(g, DARK, 0, -.34, .15, 8);
  const p = h.pts.map(([x, up], i) => [x - h.foot + Math.sin(t * 60 + i) * .02 * h.shake, -up]).flat(), lit = p.map((v, i) => (i % 2 ? v - .04 : v - .02));
  greyed(.55 * (1 - smooth(h.charge * 1.6)), () => {
  g.lineJoin = 'round'; line(g, '#7d1220', .25, ...p); line(g, '#ff3b46', .17, ...p); line(g, '#ff9a8f', .05, ...lit);
  for (let i = 1; i < JOINTS; i += 2) disc(g, BOLT, p[i * 2], p[i * 2 + 1], .115, 7);
  });
  const [x, y] = p.slice(-2), left = h.side < 0; // its eyes stay on him while it leans away
  place(g, x, y, 1, () => {
    const gape = h.flat ? .1 : .05 * h.shake * Math.abs(Math.sin(t * 25));
    for (const d of [-1, 1]) { rect(g, '#9aa7b2', .34, d * (.13 + gape) - .04, .3, .08); rect(g, '#f2f7fb', .34, d * (.13 + gape) - .04, .3, .035); }
    poly(g, '#15181d', -.2, -.13, .06, -.3, .38, -.27, .38, .27, .06, .3, -.2, .13); poly(g, '#4a545e', -.2, -.13, .06, -.3, .38, -.27, .38, -.12, .02, -.1);
    if (h.flat || h.shake > .5) crackle(g, [.62, -.14], [.62, .14], .12, Math.floor(t * 18), THIN);
    if (h.flat) sparks(g, .6, 0, 9, t, .95);
    // the current reaches its prongs before it stirs
    if (h.charge > .02 && h.k < .6) { const c = smooth(h.charge * 2), n = Math.floor(t * 18); disc(g, '#58c8ff55', .62, 0, .16 + .2 * c, 9, t * 5); crackle(g, [.6, -.14], [.6, .14], .12, n, HOT.slice(1)); if (c > .4) crackle(g, [.62, .1], [.62 + .35 * c, (rnd(n) - .5) * .7], .1, n + 9, THIN); sparks(g, .62, 0, 6, t, .4 + .4 * c, '#bfeaff'); }
  }, h.a);
  const open = smooth((h.charge - .45) / .2);
  if (open < .1) { for (const d of [-.13, .13]) line(g, '#c3ccd4', .045, x + d - .08, y - .05, x + d, y, x + d + .08, y - .05); return; }
  place(g, x, y - .06, 1.55, () => { g.scale(1, open); eyes(g, [0, 0], .55 + .45 * Math.max(h.shake, h.flat ? 1 : 0)); }, 0, left ? -1 : 1);
}

// ---- the fuses: one after another rattles in its socket and shoots out of the board,
// each its own way: one drops on the meters, one comes off the left wall and hops over the
// meters to the transformer, one goes by the highest level of the left side to the jars.
// All end on the floor with a small hop before they break
const home = ([x0, up0], n) => { const { x, y } = SOCKETS.find((s) => s.fires === n); return [x0 + x, up0 - y]; };
const inside = (x) => Math.max(.4, Math.min(19.6, x));
// the hops of each: [where it hits, how high it hops on the way there, seconds]
const hops = ({ on, board }) => {
  const down = (name, aside) => [inside(on(name, aside)[0]), 0], a = down('meters', 4.3), b = down('transformer', 2.6), c = down('jars', 3.9), after = ([x]) => [inside(x + .4), 0];
  return [
    [[on('meters', 2.2), .15, .8], [a, 2.2, 1.05], [after(a), .35, .36]],
    [[[.6, board[1] - 2.2], .3, .4], [on('meters', 1.7), .3, .6], [on('transformer', 1.5), 1.2, .8], [b, 1.2, .75], [after(b), .35, .36]],
    [[on('coils', 1.1), .5, .7], [on('jars', 1.6), 1.9, 1.1], [c, 1.2, .7], [after(c), .35, .36]],
  ];
};
export const FUSES = [0, 1, 2];
const RATTLE = .9, FUSE = .3, SHARDS = .6, GROW = .6;
const far = (from, flight) => flight.map(([to], i) => { const a = i ? flight[i - 1][0] : from; return Math.max(.3, Math.hypot(to[0] - a[0], to[1] - a[1])); });
const plain = measure(DECKS, BOARD);
/** The hops of fuse n in a room measured so. A longer way takes longer, but all of it at most `most` seconds. */
function flightOf(n, room, most) {
  const flight = hops(room)[n], was = far(home(BOARD, n), hops(plain)[n]), now = far(home(room.board, n), flight);
  const longs = flight.map(([, , long], i) => long * Math.max(.6, Math.sqrt(now[i] / was[i]))), k = Math.min(1, most / longs.reduce((a, b) => a + b));
  return flight.map(([to, high], i) => [to, high, longs[i] * k]);
}
// The way each tips over as it flies: its head, which comes out of the board first, leans to
// that side of the picture; and how many times it goes round in a second
const TIPS = [{ lean: [.26, .97], rounds: 1.15 }, { lean: [-.94, .34], rounds: 1.1 }, { lean: [.8, .6], rounds: 1.2 }];
/** room: what `measure` gives. */
export const fuseAt = (room, n, gap) => { const from = home(room.board, n), { lean, rounds } = TIPS[n], round = gap * FUSES.length, flight = flightOf(n, room, round - RATTLE - SHARDS - .1); return (t) => {
  const now = turned(t - n * gap - RATTLE, round), left = round - now;
  // turn: how far its head has tipped away from him; the circles that hurt lie along it, from its head to its foot
  const put = (x, up, more) => { const q = { x, up, n, lean, turn: 0, vx: 0, vy: 0, safe: true, phase: 'rest', ...more }, k = Math.sin(q.turn); return { ...q, parts: [[.2, .31], [0, .3], [-.27, .18]].map(([d, r]) => ({ x: x + d * k * lean[0], up: up - d * k * lean[1], r })) }; };
  if (left < RATTLE) return put(...from, { phase: 'rattle', shake: smooth((RATTLE - left) / .35), out: smooth((RATTLE - left) / RATTLE), grown: 1 });
  let a = from, s = now;
  for (const [[x, floor], high, long] of flight) {
    const b = [x, floor + FUSE], f = s / long;
    if (f < 1) return put(mix(a[0], b[0], f), mix(a[1], b[1], f) + 4 * high * f * (1 - f), { vx: (b[0] - a[0]) / long, vy: -(b[1] - a[1] + 4 * high * (1 - 2 * f)) / long, turn: now * rounds * TAU, safe: false, phase: 'fly' });
    s -= long; a = b;
  }
  if (s < SHARDS) return put(...a, { phase: 'broken', gone: s / SHARDS });
  return put(...from, { grown: smooth((GROW - (left - RATTLE)) / GROW), out: 0 });
}; };

// The fuse is a solid turned on a lathe: rings from its head to its foot, each [how far
// along, radius, colour of the band up to the next]. It is turned in space and its faces
// are drawn flat, those farther away first, each as light as it faces the lamp
const RINGS = [[.44, .24, '#ffce4a'], [.32, .27, '#fff6e2'], [.2, .3, RED], [.12, .3, '#fff6e2'], [0, .3, '#fff6e2'], [-.06, .23, '#fff6e2'], [-.33, .17, '#ffce4a'], [-.35, .11, '#ffce4a'], [-.45, .1]];
const SIDES = 10, LAMP = [-.45, -.68, .58];
/** lean, turn: as in fuseAt; spin: round its own axis. */
function solidFuse(g, [lx, ly], turn, spin) {
  const c = Math.cos(turn), s = Math.sin(turn), ux = -ly, uy = lx;
  const put = ([x, y, z]) => { const d = (ux * x + uy * y) * (1 - c); return [x * c + uy * z * s + ux * d, y * c - ux * z * s + uy * d, z * c + (ux * y - uy * x) * s]; };
  const seen = ([x, y, z]) => { const k = 1 / (1 - z * .45); return [x * k, y * k]; }, faces = [];
  const face = (color, normal, points) => {
    const m = put(normal), far = points.map(put), mid = [0, 1, 2].map((i) => far.reduce((q, v) => q + v[i], 0) / far.length);
    // towards the eye, which is 1 / .45 tiles away
    if (m[0] * -mid[0] + m[1] * -mid[1] + m[2] * (1 / .45 - mid[2]) <= 0) return;
    const light = m[0] * LAMP[0] + m[1] * LAMP[1] + m[2] * LAMP[2]; faces.push({ z: mid[2], color: shade(color, Math.round((light < 0 ? light * .3 - .32 : light * .5 - .32) * 20) / 20), points: far.flatMap(seen) });
  };
  const round = (i, r, z) => { const a = spin + i / SIDES * TAU; return [Math.cos(a) * r, Math.sin(a) * r, z]; };
  for (let n = 0; n < RINGS.length - 1; n++) {
    const [z0, r0, color] = RINGS[n], [z1, r1] = RINGS[n + 1], slope = Math.hypot(z0 - z1, r1 - r0);
    for (let i = 0; i < SIDES; i++) face(color, round(i + .5, (z0 - z1) / slope, (r1 - r0) / slope), [round(i, r0, z0), round(i + 1, r0, z0), round(i + 1, r1, z1), round(i, r1, z1)]);
  }
  for (const [[z, r], d, color] of [[RINGS[0], 1, '#ffce4a'], [RINGS.at(-1), -1, '#ffe08a']]) face(color, [0, 0, d], Array.from({ length: SIDES }, (_, i) => round(i, r, z)));
  // the red eye in its head tells that it has blown
  face(RED, [0, 0, 1], Array.from({ length: SIDES }, (_, i) => round(i, .12, .45)));
  faces.sort((a, b) => a.z - b.z);
  // a thin line of its own colour closes the seams between the faces
  g.lineJoin = 'round'; for (const { color, points } of faces) { poly(g, color, ...points); line(g, color, .012, ...points, points[0], points[1]); }
}
export function fuse(g, h, t) {
  if (h.phase === 'broken') {
    for (let i = 0; i < 7; i++) { const a = Math.PI * (1 + (i + .5) / 7), r = .2 + h.gone * .7, x = Math.cos(a) * r, y = Math.sin(a) * r + h.gone ** 2 * .9 + .1; g.globalAlpha = 1 - h.gone ** 2; poly(g, i % 2 ? CHINA : BRASS, x - .1, y, x, y - .12, x + .09, y + .05); }
    g.globalAlpha = 1; return;
  }
  if (h.phase === 'rest' && !h.grown) return;
  const fly = h.phase === 'fly', shake = h.shake ?? 0;
  if (fly) { for (const i of [1, 2, 3]) disc(g, ['#ffe14ab0', '#ff9a2e80', '#ff5a2650'][i - 1], -h.vx * .032 * i, -h.vy * .032 * i, .36 - i * .07, 7, t * 9 + i); sparks(g, 0, 0, 5, t, .8); }
  // in its socket it is seen head first; before the shot it wriggles its way out
  g.save(); g.translate(Math.sin(t * 67) * .04 * shake, Math.sin(t * 53) * .03 * shake); const k = fly ? 1 : h.grown * (.68 + .32 * h.out); g.scale(k, k);
  greyed(fly ? 0 : .5 * (1 - shake), () => (fly ? solidFuse(g, h.lean, h.turn, t * 3) : solidFuse(g, [Math.cos(t * 23), Math.sin(t * 23)], .3 * shake, t * 5 * shake)));
  if (shake) for (let i = 0; i < 3; i++) { const a = rnd(Math.floor(t * 18) + i) * TAU; crackle(g, [Math.cos(a) * .22, Math.sin(a) * .22], [Math.cos(a) * .66, Math.sin(a) * .66], .08, t * 18 + i, THIN); }
  g.restore();
}

// ---- wakes up with the power: the naked bulb over the highest level lights up and swings
const SWELL = 2;
/** hung: { x, up, long }, where its cord is and how long. */
export const bulbAt = (hung, reach, period) => (t) => {
  const on = powered(t), k = on < 0 ? 0 : smooth(on / SWELL), at = pendulum(on < 0 ? 0 : on, { ...hung, reach: reach * k, period });
  return { ...at, long: hung.long, parts: [{ x: at.x, up: at.up, r: .41 }, { x: at.x - Math.sin(at.a) * .46, up: at.up + Math.cos(at.a) * .46, r: .17 }], on: on >= 0, k, safe: k < .6, phase: k < .6 ? 'rest' : 'swing', vx: Math.cos(Math.max(0, on) / period * TAU) * reach * k * TAU / period * hung.long };
};
export function bulb(g, h, t) {
  g.rotate(-h.a);
  line(g, DARK, .08, 0, -.4, 0, -h.long); line(g, '#5a6670', .03, -.02, -.4, -.02, -h.long);
  if (h.on) { const r = .72 + Math.sin(t * 31) * .03; disc(g, '#ffe37a38', 0, 0, r, 10); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .3; line(g, '#ffd23a', .06, Math.cos(a) * .52, Math.sin(a) * .52, Math.cos(a) * (.68 + .08 * Math.sin(t * 12 + i * 2)), Math.sin(a) * (.68 + .08 * Math.sin(t * 12 + i * 2))); } }
  facet(g, h.on ? BRASS : STEEL, -.17, -.62, .34, .3, .04); for (const y of [-.54, -.45]) line(g, shade(BRASS, -.5), .03, -.17, y, .17, y + .03);
  poly(g, h.on ? '#ffc42e' : '#7f8d94', -.16, -.36, .16, -.36, .4, -.06, .36, .22, .16, .42, -.16, .42, -.36, .22, -.4, -.06); poly(g, h.on ? '#fff0a0' : '#a8b6bc', -.16, -.36, .04, -.36, .08, .42, -.16, .42, -.36, .22, -.4, -.06);
  if (h.on) place(g, 0, .02, 1.75, () => eyes(g, [0, 0], clamp(h.k * 2)), h.a * .6); else { line(g, DARK, .03, -.1, -.3, -.12, 0, -.04, -.1, .04, 0, .12, -.1, .1, -.3); for (const d of [-.15, .15]) line(g, DARK, .04, d - .08, .14, d, .18, d + .08, .14); }
}
