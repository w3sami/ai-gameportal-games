// What kills, and where the player comes back. No DOM.
import { HAZARDS, PRESSES, MUSIC, PARTS, MINDS, CHIMNEYS, CHECKPOINTS, ROOM_LIST, ITEMS, PITS, FLOORS, WAKE, SPUTTER, REST, ROOM, roofTop, isIn, isReady, ONEWAYS } from './level.js';
import { CLEANED, pieceOf } from './house.js';
import { TRASH } from './registry.js';
import { moverOf, turned } from './enemies/common.js';
import { attempt } from './guard.js';
import { HALF } from './player.js';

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

/** The place he stands at where up does something (kit.js, press), if any. */
export const pressAt = (p) => (p.ground && !p.ladder && !p.behind ? PRESSES.find((q) => Math.abs(p.x - q.x) < q.w / 2 && Math.abs(p.y - q.y) < .1 && (!q.open || !!attempt(q, `${q.file}: ${q.name}`, () => q.open(p.minds[q.mind])))) : undefined);
/** The tune that his room plays now, or null. */
export function tuneAt(p) {
  const r = roomOf(p), q = r && MUSIC.find((o) => o.file === r.file);
  return (q && attempt(q, `${q.file}: music`, () => q.pick(p.minds[q.mind]))) ?? null;
}
// The floor of the room above is the very top of a room's area: who stands on it is not in the room below.
const OVER = .01;
/** Lets what is near him notice him. What they make of it is in p.minds, which
 *  goes with him; `left` are the things he has left in their rooms (carried.js, `landed`), `done` the ids of the quest items he has or has done, and `calm` the rooms that have calmed down, with since when. A new life starts with a clean slate, but for the minds that keep (keptMinds). */
export function think(p, t, left = [], done = new Set(), calm = {}) {
  for (const { key, react, area: a, file, stays } of MINDS) {
    const was = p.minds[key];
    let now = stays ? was : undefined; // the others forget him as he goes away
    if (p.x > a.x - ROOM && p.x < a.x + a.w + ROOM && p.y > a.y + OVER && p.y < a.y + a.h + 1) now = attempt(react, `${file}: mind ${key}`, () => react(was, { x: p.x - a.x, up: a.y + a.h - p.y + (p.sunk ?? 0), crouch: p.crouch, sunk: p.sunk ?? 0, behind: p.behind?.name, rides: !!p.board?.on, press: p.press && p.press.file === file ? p.press.name : undefined, lying: p.lying && p.lying.file === file ? p.lying.name : undefined, tune: p.tune ?? undefined, dance: p.dance ?? undefined, holds: p.holds ?? undefined, left: left.find((q) => q.file === file)?.id, done, calm: calm[file] }, t));
    if (now !== was) p.minds = { ...p.minds, [key]: now };
  }
}

/** What of these minds goes on in his next life. */
export const keptMinds = (minds) => Object.fromEntries(MINDS.filter((m) => m.keeps && minds[m.key]).map((m) => [m.key, minds[m.key]]));

/** Where a hazard is at time t, minds being p.minds. */
export function hazardAt(h, t, minds) {
  if (h.place) return { ...h, vx: 0, vy: 0, ...h.place(t, minds) };
  if (h.legs) return flingerAt(h, t);
  if (h.spin) return spinnerAt(h, t);
  if (h.flame) return flameAt(h, t);
  if (h.radius) return roundAt(h, t);
  return h;
}

// The rooms that have calmed down (`calm`: file -> since when, difficulty.js): their hazards hurt nobody, are not heard
// and fade out of sight. Their minds go on, for the furniture and the quest things.
export const CALMING = 1; // seconds
// These hurt nobody either but are seen on: without them the room would miss a piece of itself or a quest its means.
const STAYS = new Set(['bedroom/patja', 'junk-room/jousipatja', 'attic/jousipatja', 'attic/matala patja 1', 'attic/matala patja 2', 'attic/matala patja 3', 'attic/matala patja 4', 'attic/hyllyn patja 1', 'attic/hyllyn patja 2', 'attic/hyllyn patja 3', 'tv-room/televisio', 'tv-room/koripallokori', 'tv-room/korin verkko', 'tv-room/jalkapallo', 'reading-room/takkatuli']);
// In the attic they go a piece at a time (house.js, CLEANED): one belongs to the piece where it starts, or to the nearest one west of it that has trash.
const homes = new WeakMap();
/** What has to be clean for this hazard to calm down: its room, or its piece of the attic. */
export function homeOf(h) {
  if (!homes.has(h)) {
    const pieces = CLEANED.filter((r) => r.whole && r.whole === h.file), own = Number.isFinite(h.x) ? pieces.findIndex((r) => r.file === pieceOf({ file: h.file }, h.x)) : -1;
    homes.set(h, pieces.slice(0, own + 1).findLast((r) => TRASH.some((q) => q.file === h.file && pieceOf(q, q.x) === r.file))?.file ?? h.file);
  }
  return homes.get(h);
}
export const isCalm = (h, calm) => !!calm && calm[homeOf(h)] !== undefined;
/** How well a hazard is seen, 1..0. */
export const seenAt = (h, t, calm) => (isCalm(h, calm) && !STAYS.has(`${h.file}/${h.label}`) ? Math.max(0, Math.min(1, 1 - (t - calm[homeOf(h)]) / CALMING)) : 1);

/** `calm` for a scene that goes through the house: the hazards of every room are out of sight from t on, for their minds stand still. Those of the roof are seen. */
export const hiddenFrom = (t, calm) => ({ ...Object.fromEntries(CLEANED.map((r) => [r.file, t])), ...calm });

/** The throw { high, angle, way } that a hazard gives him now on the level he stands on (kit.js, `flungBy`), or undefined. A room that has calmed down gives none. */
export function flingAt(p, t, minds, calm) {
  if (!p.ground || p.ladder || p.behind || p.lying) return undefined;
  const on = ONEWAYS.find((o) => o.flungBy && Math.abs(p.y - o.y) < .03 && p.x + HALF > o.x && p.x - HALF < o.x + o.w && !isCalm(o, calm));
  return on && (PARTS[on.file]?.hazards ?? []).filter((h) => h.label === on.flungBy).map((h) => hazardAt(h, t, minds).flings).find(Boolean);
}

/** The faces that the hazards of his room have now for him to slide down (kit.js, `slides`; slide.js). A room that has calmed down has none. */
export const slidesAt = (p, t, minds, calm) => HAZARDS.filter((h) => h.area && p.x > h.area.x && p.x < h.area.x + h.area.w && p.y > h.area.y && p.y < h.area.y + h.area.h + .1 && !isCalm(h, calm))
  .flatMap((h) => { const q = hazardAt(h, t, minds).slides; return q ? [{ id: `${h.file}/${h.label}`, ...q }] : []; });

/** Whether a hazard of its room keeps this from him now: a piece of trash, or what ITEM_HELD has of a quest item. A room that has calmed down keeps nothing. */
export const heldAt = (q, t, minds, calm) => !!q?.heldBy && !isCalm(q, calm) && (PARTS[q.file]?.hazards ?? []).some((h) => h.label === q.heldBy && hazardAt(h, t, minds).holds);

// Each chimney blows for two seconds and rests for two; the wind leans right.
const PUFF = 2.6; // seconds
export const LIT = {}; // chimney -> when its smoke began, if that was seen; the others have smoked all along
/** The puffs of smoke now, those of a chimney from the oldest on: x, y, r, a (1 thick .. 0 gone), age and a seed for their shape. */
export function smokeAt(t, done) {
  const puffs = [];
  CHIMNEYS.forEach(({ id, x, thick, smokes }, c) => {
    if (thick || !smokes(done)) return;
    for (let i = 0; i < 16; i++) { // the first smoke is one great puff
      const age = t - (LIT[id] ?? -Infinity) - i * .06, up = 1 - Math.exp(-1.5 * age); if (!(age > 0 && age < PUFF)) continue;
      puffs.push({ x: x + Math.sin(i * 2.4) * 2.1 * up + age * .5, y: roofTop(x) - 2.6 - (2.2 + (i % 5) * .75) * up, r: .45 + (1.1 + (i % 3) * .25) * up, a: 1 - age / PUFF, age, seed: i * 7 + 3 });
    }
    for (let k = 13; k >= 0; k--) {
      const born = (Math.floor(t / .4) - k) * .4, age = t - born;
      if (born >= (LIT[id] ?? -Infinity) && (born + c * 1.3 + 400) % 4 < 2 && age < 4) puffs.push({ x: x + age * 1.5, y: roofTop(x) - 2.6 - age * .7, r: .4 + age * .28, a: 1 - age / 4, age, seed: Math.round(born / .4) % 97 + c * 5 });
    }
  });
  return puffs;
}

// What of him can be hurt: from behind him to before him, and how high, as he is drawn but for the tips of his hair, his hands and his heels.
// Crouching, his head is ahead of his feet.
const STANDING = [-.2, .32, 1.7], LOW = [-.12, .6, 1.28];
/** His body for the hazards, feet at p: left, right, top, bottom. */
export function bodyOf(p) {
  const [back, front, tall] = p.crouch || p.lying ? LOW : STANDING, left = (p.face ?? 1) < 0;
  return { left: p.x + (left ? -front : back), right: p.x + (left ? -back : front), top: p.y - tall, bottom: p.y };
}
const ROUND = .99, SQUARE = .035, SLIVER = .1; // a ball hurts to its rim, a box but for this much of each side; what is thinner than a sliver is only just coming out
/** What of a hazard, as hazardAt gives it, hurts now: balls { cx, cy, r } and boxes { x, y, w, h }. */
export function hurting(h) {
  if ((h.legs && h.phase !== 'fly') || (h.flame && h.tall < .3) || h.safe) return [];
  if (h.legs) return turned(h.x + h.w / 2, -(h.y + h.h), h.w, h.h, h.turn * (h.face || 1)).map((b) => ({ cx: b.x, cy: -b.up, r: b.r * ROUND }));
  if (h.spin) return edge(h).map(([cx, cy]) => ({ cx, cy, r: moverOf(h.kind).keen ?? .1 }));
  return (h.parts ?? [h]).filter((b) => b.radius || (b.w > SLIVER && b.h > SLIVER)).map((b) => (b.radius ? { cx: b.cx, cy: b.cy, r: b.radius * ROUND }
    : { x: b.x + b.w * SQUARE, y: b.y + b.h * SQUARE, w: b.w * (1 - 2 * SQUARE), h: b.h * (1 - 2 * SQUARE) }));
}
const clampTo = (v, a, b) => Math.max(a, Math.min(b, v));
/** Does his body m touch the ball or the box b? */
export const touches = (m, b) => (b.r ? Math.hypot(b.cx - clampTo(b.cx, m.left, m.right), b.cy - clampTo(b.cy, m.top, m.bottom)) < b.r
  : m.right > b.x && m.left < b.x + b.w && m.bottom > b.y && m.top < b.y + b.h);
/** Is a place, feet at p, down in the sludge of the sewer? It lies over the whole floor and kills who has no wellingtons. */
export const inSludge = (p) => p.y > FLOORS.sewer - .25;
const WADERS = ITEMS.filter((it) => it.wade).map((it) => it.id);
/** What the sludge does to him: its label, or null. */
export const sunkBy = (p, items) => (inSludge(p) && !p.behind && !WADERS.some((id) => items.has(id)) ? 'viemärin lieju' : null);
const GONE = 2; // tiles under the floor
/** Is x over a pit in the floor of the sewer? */
export const overPit = (x) => PITS.some((q) => x > q.x && x < q.x + q.w);
/** What a pit does to him once he is out of sight in it: its label, or null. Nothing saves him from it. */
export const pitBy = (p) => (p.y > FLOORS.sewer + GONE ? 'viemärin kolo' : null);
/** The label of what touches the player, or null. */
export function hitBy(p, t, done, calm) {
  if (p.behind) return null;
  const body = bodyOf(p), dry = WADERS.some((id) => done?.has(id));
  for (const h0 of HAZARDS) {
    const a = h0.area; if (isCalm(h0, calm) || (h0.wade && dry)) continue;
    if (a ? p.x < a.x || p.x > a.x + a.w || p.y <= a.y + OVER || p.y > a.y + a.h : Math.abs(h0.x - p.x) > 8 || Math.abs(h0.y - p.y) > 6) continue;
    if (hurting(hazardAt(h0, t, p.minds)).some((b) => touches(body, b))) return h0.label;
  }
  if (p.y < -30 && !skates(p)) for (const f of smokeAt(t, done)) {
    if (f.a > .4 && touches(body, { cx: f.x, cy: f.y, r: f.r * .75 })) return 'savu';
  }
  return null;
}

// A room's checkpoint is taken by coming in, however he comes: through a door,
// off a ladder, by lift or through a hatch. It is the one nearest the way in,
// and nothing in the room changes it. The sewer and the attic (`open`) and the outdoors
// have no doors; there he only has to pass one.
const HOUSE = ROOM_LIST.filter((r) => r.file);
/** The room at a point; the outdoors have none. */
export const roomOf = (q) => HOUSE.find((r) => isIn(r, q));
/** The deed that up does wherever he is in this room (items.js, `press`), once he has all it asks for. Whatever else up does where he is comes first. */
export const deedAt = (p, items) => (p.ladder || p.rope || p.behind || p.lying || p.dance || pressAt(p) ? undefined : ITEMS.find((it) => it.press && !items.has(it.id) && isReady(it, items) && roomOf(p)?.file === it.press));
// those of each closed room, and all others; shared out anew when a room brings more
const OWN = new Map(HOUSE.filter((r) => !r.open).map((r) => [r, []])), OPEN = []; let shared = '';
function share() {
  const now = `${CHECKPOINTS.length}/${CHECKPOINTS.swaps ?? 0}`; if (now === shared) return; shared = now;
  OPEN.length = 0; for (const list of OWN.values()) list.length = 0;
  for (const c of CHECKPOINTS) (OWN.get(roomOf(c)) ?? OPEN).push(c);
}
/** Is he on a skateboard? So he is until he stands on his own feet again, also in its jumps and when he has steered off it in the air. */
const skates = (p) => !!(p.board?.on || p.board?.fly);
/** The checkpoint taken this moment, if any. Notes the room in `p.room`. */
export function checkpointAt(p) {
  share(); const room = roomOf(p), came = room !== p.room;
  p.room = room;
  if (room && !room.open) return came ? OWN.get(room).reduce((a, b) => (Math.abs(b.x - p.x) < Math.abs(a.x - p.x) ? b : a)) : undefined;
  if (skates(p)) return undefined; // he passes them all, so a death on the way brings him back to where it waits
  return OPEN.find(({ area: a, ...c }) => a ? p.x > a.x && p.x < a.x + a.w && p.y > a.y && p.y < a.y + a.h + .05 : Math.abs(c.x - p.x) < 1.5 && p.y < c.y + .6 && p.y > c.y - 4);
}
