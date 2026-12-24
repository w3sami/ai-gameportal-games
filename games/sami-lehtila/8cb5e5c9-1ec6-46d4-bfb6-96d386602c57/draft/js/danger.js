// What kills, and where the player comes back. No DOM.
import { HAZARDS, PARTS, MINDS, CHIMNEYS, CHECKPOINTS, ROOM_LIST, WAKE, SPUTTER, REST, ROOM, roofTop } from './level.js';
import { moverOf } from './enemies/common.js';
import { attempt } from './guard.js';

export const LIVES = 10, MATCH_TIME = 26, SAFE_TIME = 1.2;

/** A flinger at time t: `phase` is sleep, wake (`wake` 0..1) or fly. */
function flingerAt(h, t) {
  const at = (t + h.offset) % h.loop, i = h.legs.findLastIndex((l) => l.start <= at), leg = h.legs[i], since = at - leg.start;
  const toward = Math.sign(leg.tx - leg.x), prev = h.legs.at(i - 1), left = leg.rest - since;
  const put = (x, y, more) => ({ ...h, x: x - h.w / 2, y: y - h.h, turn: 0, vx: 0, vy: 0, wake: 0, face: toward, ...more });
  if (left > WAKE) {
    // a small bounce where it came down
    const hop = moverOf(h.kind).hangs ? 0 : Math.abs(Math.sin(since * 11)) * .35 * Math.max(0, 1 - since / .55);
    return put(leg.x, leg.y - hop, { phase: 'sleep', face: Math.sign(leg.x - prev.x) });
  }
  if (left > 0) return put(leg.x, leg.y, { phase: 'wake', wake: 1 - left / WAKE });
  const f = Math.min(1, -left / leg.fly), glides = moverOf(h.kind).glides;
  const vx = (leg.tx - leg.x) / leg.fly, vy = (leg.ty - leg.y - 4 * h.arc * (1 - 2 * f)) / leg.fly;
  const turn = glides ? Math.sin(f * Math.PI * 4) * .3 : f * Math.PI * 2 * Math.max(1, Math.round(leg.fly * 1.6)) * toward;
  return put(leg.x + (leg.tx - leg.x) * f, leg.y + (leg.ty - leg.y) * f - 4 * h.arc * f * (1 - f), { phase: 'fly', turn, vx, vy });
}

// Slows down at both ends of its path; `turn` is the angle of the blade.
function spinnerAt(h, t) {
  const w = Math.PI * 2 / h.period, k = (t + h.offset) * w, f = (1 - Math.cos(k)) / 2, dx = h.b[0] - h.a[0], dy = h.b[1] - h.a[1];
  const cx = h.a[0] + dx * f, cy = h.a[1] + dy * f, v = Math.sin(k) / 2 * w;
  return { ...h, cx, cy, x: cx - h.w / 2, y: cy - h.h / 2, vx: dx * v, vy: dy * v, turn: (t + h.offset) * h.spin };
}
/** The points of a blade that cut, at its present angle. */
export const edge = (h) => moverOf(h.kind).cuts.map(([u, v]) => [h.cx + u * Math.cos(h.turn) - v * Math.sin(h.turn), h.cy + u * Math.sin(h.turn) + v * Math.cos(h.turn)]);

// `phase` is off, sputter or fire; the flame shoots up, stands and drops.
function flameAt(h, t) {
  const at = (((t + h.offset) % h.cycle) + h.cycle) % h.cycle, left = h.cycle - at;
  if (at >= h.burn) return { ...h, phase: left < SPUTTER ? 'sputter' : 'off', near: Math.max(0, 1 - left / SPUTTER), tall: 0 };
  const tall = Math.min(1, at / .12, (h.burn - at) / .18);
  return { ...h, phase: 'fire', near: 1, tall, y: h.y + h.h * (1 - tall), h: h.h * tall };
}

// The round ones: cx, cy is the middle. `safe` while the slice is in the toaster.
function roundAt(h, t) {
  const put = (cx, cy, more) => ({ ...h, cx, cy, x: cx - h.radius, y: cy - h.radius, vx: 0, vy: 0, turn: 0, ...more });
  if (h.run) { const w = Math.PI * 2 / h.period; return put(h.cx + h.run * (1 - Math.cos(t * w)) / 2, h.cy, { vx: h.run * Math.sin(t * w) / 2 * w }); }
  const at = (t + h.offset) % (h.air + REST), f = at / h.air;
  if (f >= 1) return put(h.cx, h.cy, { safe: true, warm: (at - h.air) / REST });
  return put(h.cx, h.cy - h.pop * 4 * f * (1 - f), { vy: -h.pop * 4 * (1 - 2 * f) / h.air, turn: Math.sin(f * Math.PI * 2) * .35 });
}

/** Lets what is near him notice him. What they make of it is in p.minds, which
 *  goes with him: a new life starts with a clean slate. */
export function think(p, t) {
  for (const { key, react, area: a, file } of MINDS) {
    const was = p.minds[key];
    let now;
    if (p.x > a.x - ROOM && p.x < a.x + a.w + ROOM && p.y > a.y - 1 && p.y < a.y + a.h + 1) now = attempt(react, `${file}: mind ${key}`, () => react(was, { x: p.x - a.x, up: a.y + a.h - p.y, crouch: p.crouch }, t));
    if (now !== was) p.minds = { ...p.minds, [key]: now };
  }
}

/** Where a hazard is at time t, minds being p.minds: bats sway in the air. */
export function hazardAt(h, t, minds) {
  if (h.place) return { ...h, vx: 0, vy: 0, ...h.place(t, minds) };
  if (h.legs) return flingerAt(h, t);
  if (h.spin) return spinnerAt(h, t);
  if (h.flame) return flameAt(h, t);
  if (h.radius) return roundAt(h, t);
  if (h.bat) return { ...h, x: h.x + Math.sin(t * .9 + h.x) * h.bat, y: h.y + Math.sin(t * 2.3 + h.x) * .4 };
  return h;
}

/** Whether a hazard of its room keeps this piece of trash from him now. */
export const heldAt = (q, t, minds) => !!q.heldBy && (PARTS[q.file]?.hazards ?? []).some((h) => h.label === q.heldBy && hazardAt(h, t, minds).holds);

// Each chimney blows for two seconds and rests for two; the wind leans right.
export function smokeAt(t, done) {
  const puffs = [];
  CHIMNEYS.forEach(({ x, smokes }, c) => {
    if (!smokes(done)) return;
    for (let k = 0; k < 14; k++) {
      const born = (Math.floor(t / .4) - k) * .4, age = t - born;
      if ((born + c * 1.3 + 400) % 4 < 2 && age < 4) puffs.push({ x: x + age * 1.5, y: roofTop(x) - 2.6 - age * .7, r: .4 + age * .28, a: 1 - age / 4 });
    }
  });
  return puffs;
}

const touches = (p, tall, b) => (b.radius
  ? Math.hypot(b.cx - Math.max(p.x - .22, Math.min(p.x + .22, b.cx)), b.cy - Math.max(p.y - tall, Math.min(p.y, b.cy))) < b.radius - .08
  : p.x + .22 > b.x + .1 && p.x - .22 < b.x + b.w - .1 && p.y > b.y + .1 && p.y - tall < b.y + b.h);
/** The label of what touches the player, or null. Slightly forgiving. */
export function hitBy(p, t, done) {
  const tall = p.crouch ? .85 : 1.3;
  for (const h0 of HAZARDS) {
    const a = h0.area;
    if (a ? p.x < a.x || p.x > a.x + a.w || p.y < a.y || p.y > a.y + a.h : Math.abs(h0.x - p.x) > 8 || Math.abs(h0.y - p.y) > 6) continue;
    const h = hazardAt(h0, t, p.minds);
    if ((h.legs && h.phase !== 'fly') || (h.flame && h.tall < .3) || h.safe) continue;
    if (h.spin) {
      if (edge(h).some(([x, y]) => Math.hypot(x - Math.max(p.x - .22, Math.min(p.x + .22, x)), y - Math.max(p.y - tall, Math.min(p.y, y))) < (moverOf(h.kind).keen ?? .1))) return h.label;
      continue;
    }
    if ((h.parts ?? [h]).some((b) => touches(p, tall, b))) return h.label;
  }
  if (p.y < -30) for (const f of smokeAt(t, done)) {
    const y = Math.max(p.y - tall, Math.min(p.y, f.y));
    if (f.a > .4 && Math.hypot(p.x - f.x, y - f.y) < f.r * .75) return 'savu';
  }
  return null;
}

// A room's checkpoint is taken by coming in, however he comes: through a door,
// off a ladder, by lift or through a hatch. It is the one nearest the way in,
// and nothing in the room changes it. The sewer, the attic and the outdoors
// have no doors; there he only has to pass one.
const HOUSE = ROOM_LIST.filter((r) => r.w === ROOM);
/** The room of the house at a point; the sewer, the attic and the outdoors have none. */
export const roomOf = (q) => HOUSE.find((r) => q.x > r.x && q.x <= r.x + r.w && q.y > r.y && q.y <= r.y + r.h + .1);
const OWN = new Map(HOUSE.map((r) => [r, []])), OPEN = [];
for (const c of CHECKPOINTS) (OWN.get(roomOf(c)) ?? OPEN).push(c);
/** The checkpoint taken this moment, if any. Notes the room in `p.room`. */
export function checkpointAt(p) {
  const room = roomOf(p), came = room !== p.room;
  p.room = room;
  if (room) return came ? OWN.get(room).reduce((a, b) => (Math.abs(b.x - p.x) < Math.abs(a.x - p.x) ? b : a)) : undefined;
  return OPEN.find((c) => Math.abs(c.x - p.x) < 1.5 && p.y < c.y + .6 && p.y > c.y - 4);
}
