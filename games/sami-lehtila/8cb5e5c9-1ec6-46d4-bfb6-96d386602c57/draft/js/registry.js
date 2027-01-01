// What the house holds, gathered from everywhere. A room's parts come in at once
// when it is whole. While a room is being made they are changed for new ones
// (takeOut), and a list's `swaps` then grows, for those who keep an index of it. No DOM.
import { TRASH_KINDS, looksOf } from './trash.js';
import { FILES } from './rooms/index.js';
import { emit } from './events.js';

// FURNISHED: room file -> its wall. ITEM_DRAW: quest item -> how it is drawn.
// ITEM_HELD: quest item -> { file, heldBy }, the hazard of its room that keeps it from him at times (danger.js, `heldAt`).
// ACTORS: what lives in full colour and hurts nobody. MINDS: what notices him.
// BACKS: the openings to behind a wall (behind.js). THINGS: what he can hold in one room only (carried.js).
// PRESSES: places where up does something. RESTS: places where down lays him on his back (rest.js).
// LAMPS: what lights a place in a dark room.
// LIGHTS: what is painted over a whole room. MUSIC: the tune that a room plays.
// ROPES: ropes that swing with him (rope.js). DANCES: the moves a room asks for (dance.js). SHUTS: when the passage's opening in a room is shut.
// BOARDS: skateboards, KICKERS: ramps that throw one up (board.js). CHECKPOINTS: where he comes back to life; the house has its own (house.js), and a room may bring more.
// PITS: holes in the floor of the sewer, which SOLIDS has cut open (dig).
// SLOPES: slanting bars. Those that nobody gets through have their strips in SOLIDS (kit.js).
export const SOLIDS = [], ONEWAYS = [], FURNITURE = [], HAZARDS = [], ACTORS = [], MINDS = [], TRASH = [], BACKS = [], THINGS = [], SLOPES = [], PRESSES = [], RESTS = [], LIGHTS = [], MUSIC = [], ROPES = [], DANCES = [], SHUTS = [], PITS = [], LAMPS = [], BOARDS = [], KICKERS = [], CHECKPOINTS = [], FURNISHED = new Map(), ITEM_DRAW = {}, ITEM_HELD = {};
const LISTS = { solids: SOLIDS, oneways: ONEWAYS, furniture: FURNITURE, hazards: HAZARDS, actors: ACTORS, minds: MINDS, backs: BACKS, things: THINGS, slopes: SLOPES, presses: PRESSES, rests: RESTS, lights: LIGHTS, music: MUSIC, ropes: ROPES, dances: DANCES, shuts: SHUTS, pits: PITS, lamps: LAMPS, boards: BOARDS, kickers: KICKERS, checkpoints: CHECKPOINTS };

/** How far down the bottom of a pit is, out of sight. */
export const PIT_DEEP = 6;
let ground = null;
/** The floor that pits are dug in, a solid as SOLIDS has them. */
export function groundOf(q) { ground = q; dig(); }
/** Puts the floor in SOLIDS anew with an opening at each pit, and under the floor the walls and the bottom of the pit. */
export function dig() {
  let n = 0; for (const q of SOLIDS) if (!q.dug) SOLIDS[n++] = q; SOLIDS.length = n;
  const { x, y, w, h } = ground, low = y + h, put = (a, b, top, deep, kind) => { if (b > a) SOLIDS.push({ x: a, y: top, w: b - a, h: deep, kind, dug: true }); };
  let from = x;
  for (const p of [...PITS].sort((a, b) => a.x - b.x)) {
    const end = p.x + p.w; put(from, p.x, y, h, ground.kind); from = Math.max(from, end);
    put(p.x - 1, p.x, low, PIT_DEEP - h, 'pit'); put(end, end + 1, low, PIT_DEEP - h, 'pit'); put(p.x - 1, end + 1, y + PIT_DEEP, 1, 'pit');
  }
  put(from, x + w, y, h, ground.kind); SOLIDS.swaps = (SOLIDS.swaps ?? 0) + 1;
}

/** How much there is to collect: in all, by file, and how many rooms have told theirs. */
export const TALLY = { trash: 0, by: {}, rooms: 0, of: Object.values(FILES).flat().length };
export const allIn = () => TALLY.rooms === TALLY.of;
/** Is the whole house without trash? Asked of each piece, for `taken` may hold ids that a room changed in development has no more. */
export const allTaken = (taken) => allIn() && TRASH.every((q) => taken.has(q.id));

// Which look of a kind a room starts from: the next room along and the one below start from another.
const firstLook = (file) => Object.values(FILES).reduce((n, row, f) => (row.includes(file) ? row.indexOf(file) + f * 2 : n), 0);
/** What each room has brought, as kit.js made it. */
export const PARTS = {};
/** Takes in the parts of a room, or of the house outside the rooms. */
export function register(file, parts) {
  PARTS[file] = parts;
  for (const [key, list] of Object.entries(LISTS)) list.push(...(parts[key] ?? []));
  if (parts.pits?.length) dig();
  const trash = parts.trash ?? [];
  parts.pieces = trash.map((q, i) => ({ kind: TRASH_KINDS[Math.abs(Math.round(q.x * 7 + q.y * 3)) % TRASH_KINDS.length], ...q, id: `${file}/${i}`, n: q.x + q.y }));
  const seen = {}, start = firstLook(file);
  for (const q of parts.pieces) { seen[q.kind] = (seen[q.kind] ?? -1) + 1; q.look ??= (start + seen[q.kind]) % looksOf(q.kind); }
  // what lies on a level that sinks goes down with it
  for (const q of parts.pieces) q.level = parts.oneways?.find((o) => o.sink && Math.abs(o.rest - q.y) < .05 && q.x > o.x && q.x < o.x + o.w);
  TRASH.push(...parts.pieces);
  TALLY.by[file] = trash.length; TALLY.trash += trash.length;
}
/** The trash of a room: how many pieces are left when `taken` holds the ids of those
 *  collected, and how many there are in all. */
export function trashIn(file, taken) {
  const all = PARTS[file]?.pieces ?? [];
  return { left: all.filter((q) => !taken.has(q.id)).length, of: all.length };
}
/** Takes a room's parts out again, before new ones come in their place. */
export function takeOut(file) {
  const parts = PARTS[file]; if (!parts) return;
  const out = (list, some) => { const gone = new Set(some); let n = 0; for (const q of list) if (!gone.has(q)) list[n++] = q; list.length = n; list.swaps = (list.swaps ?? 0) + 1; };
  for (const [key, list] of Object.entries(LISTS)) out(list, parts[key]);
  if (parts.pits?.length) dig();
  out(TRASH, parts.pieces); TALLY.trash -= TALLY.by[file]; delete PARTS[file];
}
/** The room is in: `wall`, `items` and `still` (the camera stays in its middle) as its file gives them, if it is furnished. */
export function roomIn(r, { wall, items, still, dark } = {}) {
  const first = !r.ready; r.still = !!still; r.dark = !!dark;
  if (wall) FURNISHED.set(r.file, wall);
  for (const id of Object.keys(ITEM_HELD)) if (ITEM_HELD[id].file === r.file) delete ITEM_HELD[id];
  for (const [id, own] of Object.entries(items ?? {})) {
    if (own.heldBy) ITEM_HELD[id] = { file: r.file, heldBy: own.heldBy };
    if (typeof own === 'function' || own.look) ITEM_DRAW[id] = { ...(typeof own === 'function' ? { look: own } : own), file: r.file, left: r.x, floor: r.y + r.h };
  }
  if (!first) return;
  r.ready = true; TALLY.rooms++;
  emit('room', { file: r.file, trash: TALLY.by[r.file], furnished: !!wall });
}
