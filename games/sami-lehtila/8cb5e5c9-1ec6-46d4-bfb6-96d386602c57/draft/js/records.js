// The leaderboards of the portal: the speedruns, and who got each achievement (awards.js) first.
// The fastest speedrun of everybody in each card of the choice (choice.js), on the leaderboard of the portal. One who is faster than it gives a name (result.js).
// A time that did not get there is kept in the browser and sent as the times are asked for the next time. Where there is no leaderboard nothing is told and nothing asked.
import { LEVELS } from './difficulty.js';
import { timeText } from './speedrun.js';

export const GAME = '8cb5e5c9-1ec6-46d4-bfb6-96d386602c57';
const BOARD = 'speedrun', AWARDED = 'achievements', LATE = 'hangover.late'; // a level of the board is a card, and of that of the achievements the id of one, with the second it was got as the score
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
let unkept = null; // what waits where the browser keeps nothing
const late = () => { if (unkept) return unkept; try { const v = JSON.parse(localStorage.getItem(LATE)); return Array.isArray(v) ? v : []; } catch { return []; } };
const keepLate = (list) => { unkept = null; try { if (list.length) localStorage.setItem(LATE, JSON.stringify(list)); else localStorage.removeItem(LATE); } catch { unkept = list; } };
const cardOf = (run) => (run.penalty ? 'penalty' : run.level), scoreOf = (run) => Math.round(run.time * 1000);

const fastest = {}; // by card: { name, time } of the fastest, null when there is none yet, and nothing when it is not known
/** The fastest of a card: { name, time }, null when nobody has one yet, undefined when it is not known. */
export const fastestOf = (card) => fastest[card];
/** Is this run faster than everybody's? False when that is not known. */
export const isFastest = (run) => { const q = fastest[cardOf(run)]; return q !== undefined && (!q || scoreOf(run) < Math.round(q.time * 1000)); };
let reached = false;
/** Is there a leaderboard here? Known once the fastest times have been asked for. */
export const hasBoard = () => reached;
/** Asks for the fastest times. Resolves always. */
export async function loadFastest() {
  const m = await board(); reached = !!m; if (!m) return;
  await sendLate(m);
  await Promise.all(CARDS.map(async (card) => { const { entries: [q], reason } = await m.top({ board: BOARD, level: card, limit: 1 }); if (!reason) fastest[card] = q ? { name: q.name, time: q.score / 1000 } : null; }));
}
/** Sends all that waits, one at a time and in turn, so that none is lost if the page closes on the way. Without a connection the rest goes on waiting. */
let sending = Promise.resolve();
const sendLate = (m) => (sending = sending.then(async () => {
  for (let q; (q = late()[0]);) { const { kept, reason } = await m.submit({ board: BOARD, ...q }); if (!kept && NO_FAULT.includes(reason)) return; keepLate(late().slice(1)); }
}).catch((e) => console.error('leaderboard', e)));
/** The name given the last time, or ''. */
export const nameBefore = async () => (await board())?.getName().slice(0, LONGEST) ?? '';
/** Sends a speedrun, or null, and achievements, [{ id, at }], under a name. Tells whether all got there now. */
export async function sendAll(name, run, awards) {
  const m = await board(); if (!m) return false;
  const first = run && isFastest(run), own = [...(run ? [{ level: cardOf(run), score: scoreOf(run), name, data: { deaths: run.deaths ?? 0, falls: !!run.falls } }] : []), ...awards.map(({ id, at }) => ({ board: AWARDED, level: id, score: at, name }))];
  keepLate([...late(), ...own]); await sendLate(m); if (late().length) return false;
  if (first) fastest[cardOf(run)] = { name, time: scoreOf(run) / 1000 }; return true;
}
const NAMED = 5;
/** The first ones to get an achievement, or the fastest speedruns with their times: { names, more: how many others }, or null when it is not known. */
export async function firstNames({ id, kind, mode }) {
  const m = await board(); if (!m) return null; const run = kind === 'run';
  const { entries, total, reason } = await m.top({ board: run ? BOARD : AWARDED, level: run ? mode : id, limit: NAMED }); if (reason) return null;
  return { names: entries.map((q) => (run ? `${q.name} ${timeText(q.score / 1000)}` : q.name)), more: Math.max(0, total - entries.length) };
}
