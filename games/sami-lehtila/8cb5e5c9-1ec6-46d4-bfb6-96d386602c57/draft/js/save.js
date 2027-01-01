// The game being played: a page loaded anew puts him back at his last checkpoint, with everything he has found, done and
// collected. A new game is begun from the pause.
import { CHECKPOINTS, GATES, ITEMS } from './level.js';
import { LEVELS } from './difficulty.js';

const KEY = 'hangover.place';
let written = null;

export function savePlace(c) {
  if (c === written) return;
  written = c;
  try { localStorage.setItem(KEY, JSON.stringify(c.own ? [c.x, c.y, true] : [c.x, c.y])); } catch { /* no storage: he starts from the lawn */ }
}
/** The game is over: a page loaded anew begins with the name of the game. */
export function forgetGame() { written = null; try { localStorage.removeItem(KEY); } catch { /* nothing was kept */ } saveGame(null); }
/** The checkpoint nearest the saved place, or null. One that a room brings (`own`) is given as it was, for the room may not be in yet. */
export function loadPlace() {
  let at = null;
  try { at = JSON.parse(localStorage.getItem(KEY)); } catch { /* as if nothing was saved */ }
  if (!Array.isArray(at) || !at.slice(0, 2).every(Number.isFinite) || at.length < 2) return null;
  if (at[2]) return { x: at[0], y: at[1], own: true };
  const far = (c) => Math.hypot(c.x - at[0], c.y - at[1]);
  return CHECKPOINTS.reduce((a, b) => (far(b) < far(a) ? b : a));
}

const GAME = 'hangover.game';
const pack = (k, v) => (v instanceof Set ? { set: [...v] } : v), unpack = (k, v) => (Array.isArray(v?.set) ? new Set(v.set) : v);
// what is only for a moment: it would go on in the middle, and he is at the checkpoint
const PASSING = { flights: [], left: {}, deed: null, thought: undefined, recall: undefined, told: undefined, show: undefined, thrown: undefined, taken: undefined, slides: undefined, shine: undefined, urge: undefined, burn: 0 };
/** Keeps the game as it is at the time t. null forgets it. */
export function saveGame(state, t) {
  try {
    if (!state) { localStorage.removeItem(GAME); return; }
    localStorage.setItem(GAME, JSON.stringify({ t, lives: state.lives, world: { ...state.world, ...PASSING } }, pack));
  } catch { /* no storage: only the place is lost with it */ }
}
/** Puts the kept game into `state`, whose world is new, and returns its time, or null. What the house has no more is left out. */
export function loadGame(state) {
  let was = null; try { was = JSON.parse(localStorage.getItem(GAME), unpack); } catch { /* as if nothing was kept */ }
  if (!Number.isFinite(was?.t) || !(was.lives > 0) || !(was.world?.items instanceof Set)) return null;
  const { lift, ...world } = was.world, own = state.world, known = (list, set) => new Set([...set ?? []].filter((id) => list.some((q) => q.id === id)));
  Object.assign(own, world, { items: known(ITEMS, world.items), open: known(GATES, world.open) }); Object.assign(own.lift, lift, { riding: false });
  own.items.delete('flame'); own.books.pressed = false; state.lives = was.lives;
  return was.t;
}

const FALLS = 'hangover.falls';
/** Whether a long fall kills (falling.js); it is kept like the difficulty. */
export function saveFalls(on) { try { localStorage.setItem(FALLS, on ? 'on' : 'off'); } catch { /* off again next time */ } }
export function loadFalls() { try { return localStorage.getItem(FALLS) === 'on'; } catch { return false; } }

const LEVEL = 'hangover.difficulty';
// the key of the three difficulties, and what each of them is among the four
const OLD = 'hangover.level', NOW = { easy: 'noob', mid: 'easy', hard: 'hard' };
/** The difficulty of the game being played, one of LEVELS in difficulty.js; it is kept from one game to the next. */
export function saveLevel(level) { try { localStorage.setItem(LEVEL, level); } catch { /* asked again next time */ } }
export function loadLevel() {
  try { const v = localStorage.getItem(LEVEL) ?? NOW[localStorage.getItem(OLD)]; return LEVELS.includes(v) ? v : null; } catch { return null; }
}
