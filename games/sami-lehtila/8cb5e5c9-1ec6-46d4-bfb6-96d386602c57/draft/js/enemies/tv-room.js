// tv-room: what comes out of the television and what else moves there
import { KEY_SIZE, goldKey } from '../keys.js';
import { eyes, line, place, poly, rect, ring, rnd } from '../props.js';
import { BOWL, CABLE, HOOP, KICK, LEVELS, OUT, TAU, TOPS, TUBE, TUNED_IN, TV, moving } from '../rooms/tv-room-plan.js';

const smooth = (k) => { const f = Math.max(0, Math.min(1, k)); return f * f * (3 - 2 * f); };
// What is on its way out is seen small and far away in the tube first, and grows.
const FAR = .22, NEAR = .72;
/** Its size while it is still behind the glass, s seconds into its show. */
const coming = (s) => FAR + (NEAR - FAR) * smooth((s - TUNED_IN) / (OUT - TUNED_IN));
const hidden = { x: TUBE.x, up: TUBE.up, r: .4, size: 0, inside: true, safe: true };
/** Draws in the tube only while s is inside it. 0,0 is where s is; s.mid is its x in the room. */
function behindGlass(g, s, draw) {
  if (!s.size) return;
  g.save();
  if (s.inside) { g.beginPath(); g.rect(TUBE.x - TUBE.w / 2 - s.mid, s.up - TUBE.up - TUBE.h / 2, TUBE.w, TUBE.h); g.clip(); }
  try { draw(); } finally { g.restore(); }
}
/** Leaps from stop to stop. stops: [time, x, up, height of the leap that starts there]. */
function leaps(s, stops) {
  const i = Math.max(0, stops.findLastIndex(([at]) => at <= s)), [t0, x0, up0, arc] = stops[i], [t1, x1, up1] = stops[Math.min(i + 1, stops.length - 1)];
  const f = t1 > t0 ? Math.min(1, (s - t0) / (t1 - t0)) : 0;
  return { x: x0 + (x1 - x0) * f, up: up0 + (up1 - up0) * f + 4 * arc * f * (1 - f), f, i, way: Math.sign(x1 - x0), air: t1 - t0 };
}

// ---- what the recliner, the ball and the power know of him. He lands on the top of the back
// of the chair: its footrest kicks. If the football is within its reach just then, the ball
// flies in an arc down through the hoop and frees the key from the net. The key falls on the
// television and knocks it out for good: no other show follows. The popcorn maker goes on.
// A later kick goes flat against the side of the television.
// Once the room is clean and calm (`him.calm`, since when), its hazards are gone. If the key still
// hangs in the net, the television throws the ball out one last time: it comes to rest in front
// of the footrest, harms nobody and waits there for a kick.
// The mind: `on` that he stands on the back, `at` when he landed, `kick` when the ball was hit,
// `flight` its way from there, `until` when the next show begins, `key` when the key came loose,
// `missed` that a kick went past a ball that was out, `over` when it hit the television, `gift` when the show of the last ball began.
const FOOT = [6, 7.2, 1.75], SWING = [.03, KICK + .06]; // the ball is reached from x to x, below a height, in these seconds after the landing
const CLEARED = 1.5; // seconds from the calm to that show: the others are out of sight by then
const over = (mind, t) => mind?.over <= t;
/** The programme as the mind has it: the show of the last ball does not end. */
export const airing = (air) => (t, mind) => (t >= mind?.gift ? { show: 'football', s: t - mind.gift, end: 1e6, next: Infinity, pop: -1, surge: null } : air(t));
export const sitter = (air, path, high) => {
  const kicks = kicker(air, path, high);
  return (was, him, t) => {
    let mind = kicks(was ?? {}, him, t);
    if (him.calm !== undefined && mind.gift === undefined && mind.key === undefined) {
      const { show, s } = air(t, mind); mind = { ...mind, gift: show === 'football' && s < path.rests ? t - s : t + CLEARED }; // a ball that is out already stays
    }
    const has = him.done?.has('libraryKey'), end = mind.key !== undefined ? mind.key + DROP + TO_TV : !has ? undefined : mind.over ?? (was ? t : 0);
    return end === mind.over ? mind : { ...mind, over: end };
  };
};
const kicker = (air, path, high) => (mind, him, t) => {
  const [a, b, up] = LEVELS[0], on = him.x > a - .3 && him.x < b + .3 && Math.abs(him.up - up) < .005;
  if (on && !mind.on) {
    const now = { ...mind, on, at: t };
    for (let hit = t + SWING[0]; hit < t + SWING[1]; hit += 1 / 60) {
      const q = where(air, path, hit, mind);
      if (!q || q.x < FOOT[0] || q.x > FOOT[1] || q.up > FOOT[2]) continue;
      const until = air(hit, mind).next, flight = fly(q.x, q.up, ...(mind.key <= t ? atTelevision(q) : intoHoop(q, high)), Math.min(until - hit, LONGEST));
      return { ...now, kick: hit, flight, until, key: mind.key <= t ? mind.key : hit + flight.goal };
    }
    return mind.key === undefined && where(air, path, t, mind) ? { ...now, missed: true } : now;
  }
  return !!mind.on !== on ? { ...mind, on } : mind;
};
/** at(t, mind) of what comes out of the television, which stays away once that is knocked out. */
const onAir = (at, away) => (t, mind) => (over(mind, t) ? away : at(t, mind));

// ---- snowfall: flakes sail up out of the tube and come down all over the room.
// [where it falls, seconds after the first one]
export const FLAKES = [[6, 0], [14.2, .15], [8.1, .5], [16.8, .55], [3.5, .8], [12.6, 1.05]];
const RISE = 1.05, MELT = .35;
/** speed: tiles a second on the way down */
export const snowTime = (speed) => OUT + FLAKES.at(-1)[1] + RISE + 9.5 / speed + MELT;
export const flakeAt = (air, [x, late], speed) => moving(onAir((t, mind) => {
  const { show, s } = air(t, mind), up = s - OUT - late, top = 9.9, fall = (top - .4) / speed;
  if (show !== 'snow' || s < TUNED_IN || up > RISE + fall + MELT) return hidden;
  const turn = t * 1.1 + x;
  if (up < 0) return { ...hidden, x: TUBE.x + (x - 10) * .14, up: TUBE.up + Math.sin(t * 2 + x * 3) * .5, size: coming(s) * .55, turn };
  if (up < RISE) { const f = up / RISE, e = 1 - (1 - f) ** 2; return { x: TUBE.x + (x - TUBE.x) * f, up: TUBE.up + (top - TUBE.up) * e, r: .53 * (.4 + .6 * f), size: .4 + .6 * f, turn, safe: f < .75 }; }
  const down = up - RISE, melt = Math.max(0, down - fall) / MELT;
  return { x: x + Math.sin(down * 2.4) * .35, up: top - Math.min(down, fall) * speed, r: .53, size: 1, melt, turn, safe: melt > 0 };
}, hidden));
export function flake(g, s) {
  behindGlass(g, s, () => {
    if (s.melt) { g.translate(0, .4); g.scale(1 + s.melt * .7, Math.max(.05, 1 - s.melt)); g.translate(0, -.4); }
    g.scale(s.size, s.size);
    place(g, 0, 0, 1, () => {
      for (let i = 0; i < 6; i++) place(g, 0, 0, 1, () => {
        poly(g, '#4aa3e0', -.075, 0, -.075, -.5, 0, -.6, .075, -.5, .075, 0);
        for (const d of [-1, 1]) poly(g, '#4aa3e0', 0, -.26, d * .22, -.45, d * .27, -.36, 0, -.13);
        poly(g, '#e9f8ff', -.04, 0, -.04, -.49, 0, -.55, .04, -.49, .04, 0);
        for (const d of [-1, 1]) poly(g, '#e9f8ff', 0, -.25, d * .21, -.42, d * .235, -.37, 0, -.17);
      }, i * TAU / 6);
      poly(g, '#4aa3e0', ...ring(6, .34)); poly(g, '#bfe6fb', ...ring(6, .29)); poly(g, '#ffffff', ...ring(6, .29).slice(4, 10), 0, 0);
    }, s.turn);
    place(g, 0, .02, 1.45, () => eyes(g, [0, 0], 1));
  });
}
// The small snow that blows out with them harms nobody.
export const blizzardAt = (air) => (t, mind) => { const { show, s } = air(t, mind); return { x: 10, up: 0, r: .1, safe: true, s: show === 'snow' && !over(mind, t) ? s : 0 }; };
export function blizzard(g, { s }) {
  for (let i = 0; i < 70; i++) {
    const up = s - OUT - rnd(i) * 1.9, x = 1.5 + rnd(i + .3) * 17, top = 7 + rnd(i + .6) * 4, fall = top / (2.4 + rnd(i + .8) * 1.4);
    if (up < 0 || up > .9 + fall) continue;
    const f = Math.min(1, up / .9), h = up < .9 ? 1.6 + (top - 1.6) * (1 - (1 - f) ** 2) : top - (up - .9) * top / fall, r = .04 + rnd(i + .1) * .055;
    place(g, (x - 10) * f + Math.sin(up * 3 + i) * .2, -h, 1, () => poly(g, '#e9f8ff', ...ring(5, r)), i + up);
  }
}

// ---- the football: straight up out of the tube, past the top shelf, and down in an arc past
// the end of the lower one to its spot in front of the footrest. There it bounces three
// times, first up to the lower shelf and then lower and lower, and goes back into the tube,
// unless it is kicked. The last ball stays at its spot (`gift`)
const R = .48, SEEN = .54, SPOT = 6.65, G = 22; // R: how near its middle comes to what it bounces on, SEEN: its size as drawn, G: tiles a second squared
/** The ball's way when nobody kicks it, s seconds into its show. top: how high it flies,
 *  high: how high its first bounce rises. */
export function ballPath(top, high) {
  const lasts = (h) => Math.sqrt(2 * h / G), rise = top - TUBE.up, drop = top - R, stops = [[OUT, TUBE.x, TUBE.up, rise / 4], [OUT + lasts(rise), TUBE.x, top, drop / 4]];
  let left = OUT + lasts(rise) + lasts(drop);
  for (const h of [high, high * .45, high * .18]) { stops.push([left, SPOT, R, h]); left += 2 * lasts(h); }
  stops.push([left, SPOT, R, .55], [left + .5, 8.3, R, .9], [left + 1.1, TUBE.x, TUBE.up, 0], [left + 1.4, TUBE.x, TUBE.up, 0]);
  const path = (s) => {
    if (s < TUNED_IN || s >= left + 1.4) return hidden;
    if (s < OUT) return { ...hidden, r: R, size: coming(s), turn: s * 5 };
    const q = leaps(s, stops), home = s - left - .85, size = s < OUT + .2 ? NEAR + (1 - NEAR) * (s - OUT) / .2 : home > 0 ? Math.max(FAR, 1 - home / .5) : 1;
    const touch = q.i > 1 && q.i < 7 ? Math.max(0, 1 - q.f * q.air / .09) : 0;
    return { x: q.x, up: q.up, r: SEEN, size, turn: q.x * 1.9 + s * 2, inside: home > .25, safe: s < OUT + .08 || home > .15, touch };
  };
  // rests: when the last bounce is over
  return Object.assign(path, { time: left + 1.4, rests: left, stay: (s) => (s < left ? path(s) : { x: SPOT, up: R, size: 1, turn: SPOT * 1.9 + left * 2 }) });
}
/** The speed, sideways and up, that takes the ball from q over the height `high` down through the hoop. */
function intoHoop(q, high) {
  const vy = Math.sqrt(2 * G * (high - q.up));
  return [(HOOP.x - q.x) / (vy / G + Math.sqrt(2 * (high - HOOP.up) / G)), vy];
}
/** The speed that takes it from q against the near side of the television. */
function atTelevision(q) {
  const vx = 14, time = (TV.x - TV.left - R - q.x) / vx;
  return [vx, (1.5 - q.up) / time + G * time / 2];
}
/** The way of a kicked ball: thrown from x, up at vx, vy tiles a second (vy up) for `long`
 *  seconds, LONGEST at most. It bounces off the walls, the ceiling and whatever it comes down on, passes the
 *  levels from below, rolls and stops. A list of [x, up, speed, turn], FRAMES a second, and
 *  the seconds until it hits a side of the television, `side`, and falls through the hoop,
 *  `goal`, NaN if it does not. */
const LONGEST = 15, FRAMES = 60, STEPS = 4, SIDES = [[TV.x - TV.left, -1], [TV.x + TV.right, 1]];
function fly(x, up, vx, vy, long) {
  const way = Object.assign([], { side: NaN, goal: NaN }), h = 1 / FRAMES / STEPS; let turn = 0;
  for (let n = 0; n <= long * FRAMES * STEPS; n++) {
    if (n % STEPS === 0) way.push([x, up, Math.hypot(vx, vy), turn]);
    const was = up, from = x; vy -= G * h; x += vx * h; up += vy * h; turn += vx * h / R;
    if (x < R || x > 20 - R) { x = Math.max(R, Math.min(20 - R, x)); vx *= -.7; }
    if (up > 11.5 - R) { up = 11.5 - R; vy *= -.6; }
    // the sides of the television, and the hoop: the two ends of its rim, and its net that slows the ball
    if (up < TV.top) for (const [side, d] of SIDES) if ((from - side) * d >= R - .001 && (x - side) * d < R && vx * d < 0) { x = side + d * R; if (Math.abs(vx) > 2) way.side = Number.isNaN(way.side) ? n * h : way.side; vx *= -.6; }
    if (vy < 0 && was > HOOP.up && up <= HOOP.up && Math.abs(x - HOOP.x) < HOOP.r - .15) { if (Number.isNaN(way.goal)) way.goal = n * h; vx *= .25; vy *= .5; }
    for (const d of [-HOOP.r, HOOP.r]) {
      const u = x - HOOP.x - d, v = up - HOOP.up, far = Math.hypot(u, v), into = (vx * u + vy * v) / far;
      if (far < R * .8 && into < 0) { vx -= 1.6 * into * u / far; vy -= 1.6 * into * v / far; }
    }
    if (vy < 0) for (const [a, b, top] of TOPS) if (x > a && x < b && was >= top + R - .001 && up <= top + R) {
      up = top + R; if (vy < -1.5) { vy *= -.62; vx *= .85; } else { vy = 0; vx -= Math.sign(vx) * Math.min(Math.abs(vx), 1.6 * h); }
      break;
    }
  }
  return way;
}
/** The ball's way out of the tube: the last one does not go back. */
const pathOf = (path, mind) => (mind?.gift === undefined ? path : path.stay);
/** Where the football is outside the tube at time t, or null. */
function where(air, path, t, mind) {
  if (mind?.flight && t >= mind.kick && t < mind.until) { const way = mind.flight, i = Math.min(way.length - 1, (t - mind.kick) * FRAMES), n = Math.floor(i), [x, up, speed, turn] = way[n], next = way[n + 1] ?? way[n]; return { x: x + (next[0] - x) * (i - n), up: up + (next[1] - up) * (i - n), speed, turn: turn + (next[3] - turn) * (i - n) }; }
  const { show, s } = air(t, mind), q = show === 'football' && s > OUT && !over(mind, t) ? pathOf(path, mind)(s) : null;
  return q && !q.safe ? q : null;
}
export const ballAt = (air, path) => moving((t, mind) => {
  if (!mind?.flight || t < mind.kick || t >= mind.until) {
    const { show, s } = air(t, mind); if (show !== 'football' || over(mind, t)) return hidden;
    return t >= mind?.gift ? { r: SEEN, ...path.stay(s), calm: true, safe: true } : path(s);
  }
  // it hurts while it goes fast, and shrinks away before the next show
  const q = where(air, path, t, mind), calm = q.speed < 3 || mind.gift !== undefined;
  return { ...q, r: SEEN, size: Math.min(1, (mind.until - t) / .3), fast: q.speed > 9, calm, safe: calm || t < mind.kick + .1 };
});
export function ball(g, s) {
  behindGlass(g, s, () => {
    if (s.fast) { const v = Math.hypot(s.vx, s.vy) || 1, u = s.vx / v, w = s.vy / v; for (const [k, l] of [[-.28, .9], [0, 1.3], [.28, .8]]) line(g, '#ffffff90', .06, -u * .6 - w * k, -w * .6 + u * k, -u * (.6 + l) - w * k, -w * (.6 + l) + u * k); }
    g.scale(s.size * (1 + (s.touch ?? 0) * .18), s.size * (1 - (s.touch ?? 0) * .22));
    place(g, 0, 0, 1, () => {
      poly(g, '#20242e', ...ring(14, .55)); poly(g, '#ffffff', ...ring(14, .5));
      poly(g, '#20242e', ...ring(5, .19, .3));
      for (let i = 0; i < 5; i++) { const a = .3 + i * TAU / 5, p = (r, d) => [Math.cos(a + d) * r, Math.sin(a + d) * r]; line(g, '#20242e', .035, ...p(.18, 0), ...p(.36, 0)); poly(g, '#20242e', ...p(.34, 0), ...p(.42, -.3), ...p(.5, -.26), ...p(.5, .26), ...p(.42, .3)); }
    }, s.turn);
    // the light stays on the upper left while it rolls
    poly(g, '#1b2a5030', ...ring(14, .5, -.4).slice(0, 14), 0, .1);
    place(g, 0, -.04, 2.1, () => eyes(g, [0, 0], s.calm ? .2 : 1));
    line(g, '#20242e', .05, -.13, .27, 0, .21, .13, .27);
  });
}

// ---- the cactus climbs out of its western and stamps along the sofa and back
// boots, body, arms, the brim of the hat and its crown: [from its middle, from the floor, width, height]
const LIMBS = [[0, 0, .6, .3], [0, .16, .87, 1.4], [-.65, .7, .27, .7], [.65, .7, .27, .7], [0, 1.47, 1.62, .18], [0, 1.6, .7, .38]];
const cactusSize = (x, up, size, more) => ({ x, up, size, way: 1, f: 0, touch: 0, parts: LIMBS.map(([dx, low, w, h]) => ({ x: x + dx * size, up: up + low * size, w: w * size, h: h * size })), ...more });
const gone = cactusSize(TUBE.x, .9, 0, { safe: true, inside: true });
export const CACTUS_TIME = 5;
export const cactusAt = (air, hop) => moving(onAir((t, mind) => {
  const { show, s } = air(t, mind), put = cactusSize, stops = [[OUT, TUBE.x, .9, 1.1], [2, 13.4, 0, hop], [2.45, 14.6, 0, hop], [2.9, 15.8, 0, 0], [3.2, 15.8, 0, hop], [3.65, 14.6, 0, hop], [4.1, 13.4, 0, 1.3], [4.65, TUBE.x, .9, 0], [4.9, TUBE.x, .9, 0]];
  if (show !== 'desert' || s < TUNED_IN || s >= 4.9) return gone;
  if (s < OUT) return put(TUBE.x, .75, coming(s), { safe: true, inside: true });
  const q = leaps(s, stops), size = s < 1.7 ? NEAR + (1 - NEAR) * (s - OUT) / .3 : s > 4.4 ? Math.max(FAR, 1 - (s - 4.4) / .4) : 1;
  return put(q.x, q.up, size, { way: s < 3.05 ? 1 : -1, f: q.f, safe: s < OUT + .12 || s > 4.55, inside: s > 4.65, stand: s > 2.9 && s < 3.2 ? 1 : 0, touch: q.i > 0 && q.i < 7 ? Math.max(0, 1 - q.f * q.air / .12) : 0 });
}, gone));
export function cactus(g, s, t) {
  behindGlass(g, s, () => {
    g.scale(s.size * (1 + s.touch * .16), s.size * (1 - s.touch * .18));
    if (s.touch > .1) for (const d of [-1, 1]) for (const k of [.5, .8]) poly(g, '#e8c48a', d * k, -.02, d * (k + .1), -.2 * s.touch, d * (k + .22), -.02);
    const wave = Math.sin(t * 11) * .07;
    place(g, 0, 0, 1, () => {
      // boots
      for (const d of [-1, 1]) { poly(g, '#7a3416', d * .1 - .13, -.28, d * .1 + .13, -.28, d * .1 + .15, 0, d * .1 - .15, 0); poly(g, '#b5562a', .1 + d * .1 - .06, -.13, d * .1 + .33, -.1, d * .1 + .33, 0, d * .1 - .1, 0); }
      const limb = (d, c, lit) => {
        const y = -.82 + d * wave, top = -1.36 + d * wave;
        poly(g, c, d * .25, y + .14, d * .62, y + .14, d * .76, y, d * .78, top + .06, d * .67, top - .06, d * .55, top + .06, d * .52, y - .12, d * .25, y - .12);
        poly(g, lit, d * .25, y - .02, d * .56, y - .02, d * .62, top + .02, d * .55, top + .06, d * .52, y - .12, d * .25, y - .12);
      };
      limb(-1, '#23a04c', '#5fd873'); limb(1, '#17803d', '#23a04c');
      poly(g, '#17803d', -.4, -.24, -.44, -.8, -.4, -1.36, -.2, -1.62, .2, -1.62, .4, -1.36, .44, -.8, .4, -.24, .25, -.14, -.25, -.14);
      poly(g, '#23a04c', -.4, -.24, -.44, -.8, -.4, -1.36, -.2, -1.62, .08, -1.62, .16, -.8, .1, -.14, -.25, -.14);
      poly(g, '#5fd873', -.4, -.24, -.44, -.8, -.4, -1.36, -.2, -1.62, -.14, -1.62, -.24, -.8, -.22, -.14, -.25, -.14);
      // its spines stand out as it stamps
      const long = .11 + s.touch * .1 + s.stand * .05;
      for (const [x, y, u, v] of [[-.42, -.5, -1, .2], [-.43, -.78, -1, 0], [.42, -.5, 1, .2], [.43, -.7, 1, 0], [-.77, -1.1, -1, -.1], [.77, -1.1, 1, -.1], [-.66, -1.4, -.3, -1], [.66, -1.4, .3, -1], [-.68, -.72, -.5, .8], [.68, -.72, .5, .8]]) line(g, '#fff3c9', .045, x, y, x + u * long, y + v * long);
      for (const [x, y] of [[-.2, -.5], [.1, -.42], [.26, -.66], [-.05, -.68]]) { line(g, '#fff3c9', .03, x - .05, y - .05, x + .05, y + .05); line(g, '#fff3c9', .03, x + .05, y - .05, x - .05, y + .05); }
      // neckerchief, hat
      poly(g, '#e0263a', -.44, -.94, .44, -.94, .43, -.8, .06, -.76, -.02, -.52, -.18, -.76, -.43, -.8); poly(g, '#ff6a6a', -.44, -.94, 0, -.94, -.1, -.84, -.43, -.82);
      poly(g, '#a86a1c', -.86, -1.56, -.7, -1.46, .7, -1.46, .86, -1.56, .4, -1.62, -.4, -1.62); poly(g, '#f2b632', -.86, -1.6, -.68, -1.52, .68, -1.52, .86, -1.6, .36, -1.66, -.36, -1.66);
      poly(g, '#d9922a', -.36, -1.62, -.26, -2, -.08, -1.93, .08, -2.02, .27, -1.97, .36, -1.62); poly(g, '#f8cc55', -.36, -1.62, -.26, -2, -.08, -1.93, -.1, -1.62); rect(g, '#e0263a', -.36, -1.72, .72, .1);
    }, 0, s.way);
    place(g, s.way * .06, -1.22, 2, () => eyes(g, [0, 0], 1));
    line(g, '#0b3d1c', .05, s.way * .06 - .14, -.98, s.way * .06, -1.03, s.way * .06 + .14, -.98);
  });
}

// ---- popcorn: a seed flies up out of the popcorn maker, bursts at the top and comes down big.
// [where it lands, seconds after the first one, true for one that flies up to the ceiling]
export const CORNS = [[13.9, 0], [17.2, .3], [13.2, .45, true], [15, .6], [16.6, .9], [14.4, 1.2], [17.5, 1.35, true]];
const POP = 1; // seconds it rattles before the first one
const unpopped = { x: BOWL[0], up: BOWL[1], r: .34, size: 0, safe: true };
/** high: how far over the bowl it bursts. The higher, the longer it is in the air */
export const cornAt = (air, [to, late], high) => { const long = .62 * Math.sqrt(high); return moving((t, mind) => {
  const s = air(t, mind).pop - POP - late, [x0, up0] = BOWL, land = .3;
  if (s < 0 || s > long + .3) return unpopped;
  const f = Math.min(1, s / long), peak = .42, up = f < peak ? up0 + high * (1 - (1 - f / peak) ** 2) : land + (up0 + high - land) * (1 - ((f - peak) / (1 - peak)) ** 2);
  const open = smooth((f - .34) / .1), gone = Math.max(0, s - long) / .3;
  return { x: x0 + (to - x0) * f, up, r: .45, size: 1 - gone, open, turn: f * 7 * Math.sign(to - x0), pop: f > .36 && f < .52 ? (f - .36) / .16 : 0, safe: open < .8 || gone > 0 };
}); };
export function corn(g, s) {
  if (!s.size) return;
  if (s.pop) for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .2, r = .42 + s.pop * .4; line(g, '#ffe37a', .06 * (1 - s.pop) + .01, Math.cos(a) * r, Math.sin(a) * r, Math.cos(a) * (r + .18), Math.sin(a) * (r + .18)); }
  g.scale(s.size, s.size);
  if (s.open < 1) place(g, 0, 0, 1.1 - s.open * .5, () => { poly(g, '#d9820f', 0, -.17, .13, .02, .08, .14, -.08, .14, -.13, .02); poly(g, '#ffc62e', 0, -.17, .02, .14, -.08, .14, -.13, .02); }, s.turn);
  if (!s.open) return;
  place(g, 0, 0, s.open, () => {
    const puffs = [[-.2, -.14, .22], [.19, -.17, .23], [.22, .14, .2], [-.18, .17, .21], [0, .02, .25]];
    for (const [x, y, r] of puffs) poly(g, '#e0a53a', ...ring(7, r + .045, x).map((v, i) => v + (i % 2 ? y : x)));
    for (const [x, y, r] of puffs) { const p = ring(7, r, x).map((v, i) => v + (i % 2 ? y : x)); poly(g, '#ffeeb8', ...p); poly(g, '#fffdf2', ...p.slice(6, 14), x, y); }
    poly(g, '#f0a51e', -.08, .2, .1, .18, .04, .32);
  }, s.turn * .5);
  place(g, 0, -.02, 1.6 * s.open, () => eyes(g, [0, 0], 1));
}

// ---- the power on its way along the cable, a lump in it that crackles. It hurts nobody
const LONG = CABLE.slice(1).map(([x, up], i) => Math.hypot(x - CABLE[i][0], up - CABLE[i][1])), WHOLE = LONG.reduce((a, b) => a + b);
export const surgeAt = (air) => (t, mind) => {
  const { surge } = air(t, mind);
  if (surge === null) return { x: CABLE[0][0], up: CABLE[0][1], r: .2, safe: true, off: true };
  let far = Math.abs(surge) * WHOLE, i = 0;
  while (i < LONG.length - 1 && far > LONG[i]) far -= LONG[i++];
  const [x, up] = CABLE[i], [u, v] = CABLE[i + 1], f = Math.min(1, far / LONG[i]);
  return { x: x + (u - x) * f, up: up + (v - up) * f, r: .2, safe: true, turn: Math.atan2(up - v, u - x) };
};
export function surge(g, s, t) {
  if (s.off) return;
  place(g, 0, 0, 1, () => { poly(g, '#1c93d8', -.34, 0, -.14, -.17, .14, -.17, .34, 0, .14, .17, -.14, .17); poly(g, '#8fe6ff', -.24, 0, -.1, -.11, .1, -.11, .24, 0, .1, .11, -.1, .11); poly(g, '#ffffff', -.12, 0, 0, -.06, .12, 0, 0, .06); }, s.turn);
  const n = Math.floor(t * 18);
  for (let i = 0; i < 4; i++) { const a = rnd(n + i * 3.7) * TAU, p = (r, d) => [Math.cos(a + d) * r, Math.sin(a + d) * r]; line(g, i % 2 ? '#ffffff' : '#8fe6ff', .045, ...p(.18, 0), ...p(.3, .35), ...p(.38, -.15), ...p(.54, .15)); }
}

// ---- the television once the key has hit it: a flash, then a test card and eyes that go round
export const dazedAt = (t, mind) => ({ x: TUBE.x, up: 0, w: TV.left + TV.right, h: TV.top, safe: true, since: over(mind, t) ? t - mind.over : -1, over: mind?.over, gift: mind?.gift });
export function dazed(g, { since }, t) {
  if (since < 0) return;
  const w = TUBE.w / 2, h = TUBE.h;
  g.translate(0, TUBE.h / 2 - TUBE.up);
  g.save(); g.beginPath(); g.rect(-w, -h, w * 2, h); g.clip();
  ['#e6ebf2', '#f2d13c', '#3cc8d8', '#3fbf5a', '#d14fc0', '#e0463c', '#3a5fd0'].forEach((c, i) => rect(g, c, -w + i * w * 2 / 7, -h, w * 2 / 7 + .01, h));
  rect(g, '#1a1c26', -w, -.42, w * 2, .42); for (let i = 0; i < 6; i++) rect(g, ['#1a1c26', '#4a4f5e', '#7d8494', '#aab1bf', '#d5dae3', '#ffffff'][i], -w + i * w / 3, -.42, w / 3 + .01, .2);
  for (const d of [-1, 1]) {
    poly(g, '#1a1018', ...ring(12, .5).map((v, i) => v + (i % 2 ? -1.2 : d * .62))); poly(g, '#ffffff', ...ring(12, .45).map((v, i) => v + (i % 2 ? -1.2 : d * .62)));
    const spiral = Array.from({ length: 22 }, (_, i) => { const a = i * .62 * d + t * 5 * d, r = .02 + i * .019; return [d * .62 + Math.cos(a) * r, -1.2 + Math.sin(a) * r]; }).flat(); line(g, '#c3152b', .06, ...spiral);
  }
  poly(g, '#1a1018', -.3, -.5, -.18, -.62, .16, -.62, .3, -.5); poly(g, '#ff5fa8', .02, -.52, .24, -.52, .2, -.24, .08, -.24); // its tongue hangs out
  if (since < .3) rect(g, '#ffffff' + Math.round((1 - since / .3) * 255).toString(16).padStart(2, '0'), -w, -h, w * 2, h);
  for (let y = -h; y < 0; y += .16) rect(g, '#00000022', -w, y, w * 2, .05);
  g.restore();
  // stars go round over it; confetti
  const k = Math.min(1, since * 3);
  for (let i = 0; i < 5; i++) { const a = t * 2.6 + i * TAU / 5; place(g, .35 + Math.cos(a) * 1.7, -h - 1.05 + Math.sin(a) * .28, k * (.8 + Math.sin(a) * .25), () => poly(g, '#ffd24a', ...ring(10, .24, -TAU / 4 + t).map((v, n) => (Math.floor(n / 2) % 2 ? v * .45 : v)))); }
  if (since < 1.5) for (let i = 0; i < 36; i++) { const a = -TAU / 4 + (rnd(i) - .5) * 2.6, v = 4 + rnd(i + .5) * 4; place(g, Math.cos(a) * v * since * .8, -1 + Math.sin(a) * v * since + 5 * since ** 2, 1 - since / 1.5, () => rect(g, ['#ff5a3c', '#ffd24a', '#5fd873', '#5fc8ff', '#ff5fa8'][i % 5], -.07, -.05, .14, .1), i + since * 9); }
}

// ---- the basketball hoop on its bracket: the back of the rim is behind the ball, the net and
// the front of the rim before it. The key hangs in the net until a ball comes through
const HANGS = HOOP.up - HOOP.net - .22, DROP = .12, TO_TV = Math.sqrt(2 * (HANGS - TV.top) / G);
export const hoopAt = (t, mind) => ({ x: HOOP.x, up: HOOP.up, w: 1.9, h: 1.9, safe: true, since: mind?.key <= t ? t - mind.key : -1 });
/** Where the end of the key is, `since` seconds after it came loose, negative before that.
 *  `free`: it stands on the television and can be taken. */
export function keyAt(since, t) {
  const f = since - DROP, hop = f - TO_TV;
  if (f < 0) return { x: HOOP.x, up: HANGS, turn: Math.sin(t * 2.2) * .06, free: false };
  if (hop < 0) return { x: HOOP.x, up: HANGS - G / 2 * f * f, turn: smooth(f / TO_TV) * TAU, free: false };
  return { x: HOOP.x, up: TV.top + (hop < .3 ? 1.4 * hop / .3 * (1 - hop / .3) : Math.max(0, Math.sin(t * 2.2)) ** 4 * .1), turn: .16 * smooth(hop / .3), free: true };
}
/** The key as a quest item of the room. `freed`: seconds since it came to rest on the television, where it then stays. */
export const libraryKey = {
  mind: 'sitter', before: 'korin verkko', at: (t, mind, freed) => keyAt(freed === undefined ? hoopAt(t, mind).since : DROP + TO_TV + .001 + freed, t),
  look: (g, t, got, trash, q) => { g.scale(KEY_SIZE, KEY_SIZE); g.translate(0, -.75); g.rotate(q?.turn ?? 0); g.translate(0, .75); goldKey(g, 'libraryKey'); }, // it turns about its middle
};
export function hoop(g) {
  poly(g, '#20242e', -.24, -.34, .24, -.34, .24, .16, -.24, .16); poly(g, '#7a2a14', -.18, -.28, .18, -.28, .18, .1, -.18, .1);
  line(g, '#a83a16', .1, -HOOP.r, 0, -HOOP.r * .7, -.13, HOOP.r * .7, -.13, HOOP.r, 0);
}
export function net(g, { since }, t) {
  const swing = since >= 0 && since < 1 ? Math.sin(since * 16) * (1 - since) : 0, long = HOOP.net * (1 + Math.abs(swing) * .25);
  const at = (k, d) => [(HOOP.r - .34 * d) * k + swing * .12 * d, long * d];
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const way = []; for (let j = 0; j <= 3; j++) way.push(...at(Math.max(-1, Math.min(1, -1 + (i + .5) / 2 + s * (j % 2 ? .25 : -.25))), j / 3)); line(g, '#20242e90', .07, ...way); line(g, '#ffffff', .04, ...way); }
  line(g, '#7a2a14', .17, -HOOP.r, 0, -HOOP.r * .7, .1, HOOP.r * .7, .1, HOOP.r, 0); line(g, '#ff7a2e', .1, -HOOP.r, 0, -HOOP.r * .7, .1, HOOP.r * .7, .1, HOOP.r, 0);
}
