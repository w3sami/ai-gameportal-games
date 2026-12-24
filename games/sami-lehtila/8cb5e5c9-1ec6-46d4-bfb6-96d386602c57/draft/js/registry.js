// What the house holds, gathered from everywhere. A room's parts come in at once
// when it is whole. While a room is being made they are changed for new ones
// (takeOut), and a list's `swaps` then grows, for those who keep an index of it. No DOM.
import { TRASH_KINDS, looksOf } from './trash.js';
import { FILES } from './rooms/index.js';
import { emit } from './events.js';

// FURNISHED: room name -> its wall. ITEM_DRAW: quest item -> how it is drawn.
// ACTORS: what lives in full colour and hurts nobody. MINDS: what notices him.
export const SOLIDS = [], ONEWAYS = [], FURNITURE = [], HAZARDS = [], ACTORS = [], MINDS = [], TRASH = [], FURNISHED = new Map(), ITEM_DRAW = {};
const LISTS = { solids: SOLIDS, oneways: ONEWAYS, furniture: FURNITURE, hazards: HAZARDS, actors: ACTORS, minds: MINDS };

/** How much there is to collect: in all, by file, and how many rooms have told theirs. */
export const TALLY = { trash: 0, by: {}, rooms: 0, of: Object.values(FILES).flat().length };
export const allIn = () => TALLY.rooms === TALLY.of;

// Which look of a kind a room starts from: the next room along and the one below start from another.
const firstLook = (file) => Object.values(FILES).reduce((n, row, f) => (row.includes(file) ? row.indexOf(file) + f * 2 : n), 0);
/** What each room has brought, as kit.js made it. */
export const PARTS = {};
/** Takes in the parts of a room, or of the house outside the rooms. */
export function register(file, parts) {
  PARTS[file] = parts;
  for (const [key, list] of Object.entries(LISTS)) list.push(...(parts[key] ?? []));
  const trash = parts.trash ?? [];
  parts.pieces = trash.map((q, i) => ({ kind: TRASH_KINDS[Math.abs(Math.round(q.x * 7 + q.y * 3)) % TRASH_KINDS.length], ...q, id: `${file}/${i}`, n: q.x + q.y }));
  const seen = {}, start = firstLook(file);
  for (const q of parts.pieces) { seen[q.kind] = (seen[q.kind] ?? -1) + 1; q.look ??= (start + seen[q.kind]) % looksOf(q.kind); }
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
  out(TRASH, parts.pieces); TALLY.trash -= TALLY.by[file]; delete PARTS[file];
}
/** The room is in: `wall` and `items` as its file gives them, if it is furnished. */
export function roomIn(r, { wall, items } = {}) {
  const first = !r.ready;
  if (wall) FURNISHED.set(r.name, wall);
  for (const [id, look] of Object.entries(items ?? {})) ITEM_DRAW[id] = { look, file: r.file };
  if (!first) return;
  r.ready = true; TALLY.rooms++;
  emit('room', { file: r.file, trash: TALLY.by[r.file], furnished: !!wall });
}
