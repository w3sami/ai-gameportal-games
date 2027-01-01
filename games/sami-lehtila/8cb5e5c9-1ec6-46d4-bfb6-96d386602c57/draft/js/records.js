// The fastest speedrun of everybody in each card of the choice (choice.js), on the leaderboard of the portal. One who is faster than it gives a name (result.js).
// A time that did not get there is kept in the browser and sent as the times are asked for the next time. Where there is no leaderboard nothing is told and nothing asked.
import { LEVELS } from './difficulty.js';

export const GAME = '8cb5e5c9-1ec6-46d4-bfb6-96d386602c57';
const BOARD = 'speedrun', LATE = 'hangover.late'; // a level of the board is a card
const CARDS = ['penalty', ...LEVELS], NO_FAULT = ['offline', 'busy', 'server']; // why a time may not get there although nothing is wrong with it
export const LONGEST = 12; // letters in a name
export const TOKEN = 'lb_l1SlBoKrrsDeKFzkMKa-ekuMi6Tihope'; // from the portal's share_leaderboard: opens the board of this game on itch.io. Public
export const LOCAL = ['localhost', '127.0.0.1'].includes(globalThis.location?.hostname); // serve.py has a board of its own
const ITCH = !!TOKEN && !!globalThis.location?.hostname.endsWith('.itch.zone'); // where itch.io serves the game from
/** Is it played on another site than the portal, and which game is it there, as a copy in the portal has an id of its own? */
export const AWAY = ITCH, HERE = () => { const parts = globalThis.location?.pathname.split('/') ?? [], n = parts.indexOf('play'); return (n > 0 && parts[n + 2]) || GAME; };
let plugin = null;
/** The plugin, or null where the game has no board: anywhere but the portal, itch.io and serve.py. */
const board = () => (plugin ??= LOCAL || ITCH || location.pathname.includes('/api/play/')
  ? import('https://plugins.game.bigbools.fi/leaderboard/v1/index.js').then((m) => { if (LOCAL) m.configure({ gameId: GAME }); if (ITCH) m.configure({ gameId: GAME, token: TOKEN }); return m; }).catch(() => null) : Promise.resolve(null));
const late = () => { try { const v = JSON.parse(localStorage.getItem(LATE)); return Array.isArray(v) ? v : []; } catch { return []; } };
const keepLate = (list) => { try { if (list.length) localStorage.setItem(LATE, JSON.stringify(list)); else localStorage.removeItem(LATE); } catch { /* until the page closes */ } };
const cardOf = (run) => (run.penalty ? 'penalty' : run.level), scoreOf = (run) => Math.round(run.time * 1000);

const fastest = {}; // by card: { name, time } of the fastest, null when there is none yet, and nothing when it is not known
/** The fastest of a card: { name, time }, null when nobody has one yet, undefined when it is not known. */
export const fastestOf = (card) => fastest[card];
/** Is this run faster than everybody's? False when that is not known. */
export const isFastest = (run) => { const q = fastest[cardOf(run)]; return q !== undefined && (!q || scoreOf(run) < Math.round(q.time * 1000)); };
/** Asks for the fastest times. Resolves always. */
export async function loadFastest() {
  const m = await board(); if (!m) return;
  const waiting = late(); if (waiting.length) { keepLate([]); for (const q of waiting) await post(m, q); }
  await Promise.all(CARDS.map(async (card) => { const { entries: [q], reason } = await m.top({ board: BOARD, level: card, limit: 1 }); if (!reason) fastest[card] = q ? { name: q.name, time: q.score / 1000 } : null; }));
}
async function post(m, q) {
  const { kept, reason } = await m.submit({ board: BOARD, ...q });
  if (!kept && NO_FAULT.includes(reason)) keepLate([...late(), q]); return kept;
}
/** The name given the last time, or ''. */
export const nameBefore = async () => (await board())?.getName().slice(0, LONGEST) ?? '';
/** Sends a run under a name. Tells whether it got there now. */
export async function sendRun(run, name) {
  const m = await board(); if (!m) return false;
  const kept = await post(m, { level: cardOf(run), score: scoreOf(run), name, data: { deaths: run.deaths ?? 0, falls: !!run.falls } });
  if (kept) fastest[cardOf(run)] = { name, time: scoreOf(run) / 1000 }; return kept;
}
