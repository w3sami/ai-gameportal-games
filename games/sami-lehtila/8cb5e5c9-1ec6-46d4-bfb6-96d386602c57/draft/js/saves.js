// Games kept on the portal under a code of five letters (packages/core/src/game-saves.ts): one saved here goes on from any device. The code is all there is to it,
// so whoever has it can play the game on. It takes the way of the leaderboard (records.js), and so works in the portal, on itch.io and at serve.py.
import { AWAY, GAME, HERE, TOKEN } from './records.js';
import { CHECKPOINTS, GATES, ITEMS, TRASH } from './level.js';
import { LIVES } from './danger.js';
import { LEVELS } from './difficulty.js';
import { startRace } from './race.js';
import { allKept } from './awards.js';
import { savesOf } from './speedrun.js';

// ---- the game as an object of plain JSON
const byFile = (ids) => { const files = {}; for (const id of ids) { const cut = id.lastIndexOf('/'); (files[id.slice(0, cut)] ??= []).push(id.slice(cut + 1)); } return files; };
const KEPT = ['items', 'open', 'prized', 'faces', 'seen', 'met', 'calm', 'lift', 'books', 'freed', 'finale', 'race', 'rides', 'missed']; // not the `streak` of clean rooms (awards.js): a stretch could be run again until nobody dies
const pack = (k, v) => (v instanceof Set ? [...v] : v);
/** The whole game with its time and deaths. A speedrun goes on as one from a code, but `saves` tells which save of the run it is and `loads` how many times it was loaded before, and a run that was ever saved makes no record:
 * the same stretch could be run again until it goes well (Sami 31.12.2026). */
export function gameToSend({ world, lives, level, falls, checkpoint: c, run, tally }, t, unlocked) {
  const played = run ?? tally;
  return JSON.parse(JSON.stringify({ v: 1, t, lives, level, falls: !!falls, unlocked: !!unlocked, at: [c.x, c.y, c.own ? 1 : 0], played: played && { time: played.time, deaths: played.deaths ?? 0 }, run: run && { penalty: !!run.penalty, done: !!run.done, saves: savesOf(run), loads: run.loads ?? 0 }, awards: allKept(), trash: byFile(world.trash), world: Object.fromEntries(KEPT.map((k) => [k, world[k]])) }, pack));
}
const isPlain = (v) => !!v && typeof v === 'object' && !Array.isArray(v), texts = (v) => (Array.isArray(v) ? v.filter((id) => typeof id === 'string') : []), known = (v, list) => new Set(texts(v).filter((id) => list.some((q) => q.id === id)));
const only = (o, kinds) => Object.fromEntries(Object.entries(isPlain(o) ? o : {}).filter(([, v]) => kinds.includes(typeof v))), times = (o, by) => Object.fromEntries(Object.entries(only(o, ['number'])).map(([k, v]) => [k, v + by]));
/** Puts a game that was sent into the new `world` of the time t. Returns the rest of it for the state, or null when it is no game. What the house has no more is left out. Every room has to be in. */
export function gameFrom(was, world, t) {
  const from = was?.world, at = was?.at; if (!isPlain(from) || !isPlain(was.trash) || !Number.isFinite(was.t) || !LEVELS.includes(was.level) || !Array.isArray(at) || !at.every(Number.isFinite)) return null;
  const by = t - was.t, taken = new Set(Object.entries(was.trash).flatMap(([file, list]) => texts(list).map((n) => `${file}/${n}`)));
  Object.assign(world, { items: known(from.items, ITEMS), open: known(from.open, GATES), trash: new Set(TRASH.filter((q) => taken.has(q.id)).map((q) => q.id)), calm: times(from.calm, by), freed: times(from.freed, by) }); world.items.delete('flame');
  for (const k of ['prized', 'faces', 'seen', 'met']) world[k] = new Set(texts(from[k]));
  Object.assign(world.lift, only(from.lift, ['number', 'boolean']), { riding: false }); if (Number.isFinite(from.lift?.woke)) world.lift.woke = from.lift.woke + by;
  if (from.rides > 0) world.rides = Math.round(from.rides); if (from.missed === true) world.missed = true;
  const { goal, out } = from.books ?? {}; if (Array.isArray(goal) && goal.length === world.books.goal.size && goal.every(Number.isInteger)) Object.assign(world.books, { goal: new Set(goal), out: new Set((Array.isArray(out) ? out : []).filter(Number.isInteger)) });
  if (['clean', 'bed', 'lift', 'race', 'home'].includes(from.finale)) world.finale = from.finale;
  if (from.finale === 'race') { const lift = { ...world.lift }, { calm } = world, { left, fixed, done, said, was: before } = from.race ?? {}; startRace(world, t, was.level); world.calm = calm; if (Number.isFinite(left)) world.race.left = left; Object.assign(world.race, { was: times(before, by), fixed: !!fixed, done: only(done, ['boolean', 'number']), said: only(said, ['boolean', 'number']) }); if (fixed) { delete world.lift.blown; delete world.lift.sparked; Object.assign(world.lift, lift); } }
  const far = (c) => Math.hypot(c.x - at[0], c.y - at[1]), checkpoint = at[2] ? { x: at[0], y: at[1], own: true } : CHECKPOINTS.reduce((a, b) => (far(b) < far(a) ? b : a));
  const played = isPlain(was.played) && was.played.time >= 0 && was.played.deaths >= 0 ? { time: +was.played.time, deaths: +was.played.deaths } : null, run = played && isPlain(was.run) ? { ...played, done: !!was.run.done, penalty: !!was.run.penalty, level: was.run.penalty ? null : was.level, falls: !!was.falls, saves: Math.max(1, Math.round(was.run.saves) || 1), loads: Math.max(0, Math.round(was.run.loads) || 0), savedAt: played.time } : null;
  return { level: was.level, falls: !!was.falls, unlocked: !!was.unlocked, lives: Math.max(1, Math.min(LIVES, Math.round(was.lives) || LIVES)), checkpoint, run, tally: played && !run ? { ...played, done: false, tally: true } : null };
}

// ---- the way to the portal and back

const at = () => `${AWAY ? `https://${GAME}.game.bigbools.fi` : ''}/api/leaderboard/${HERE()}/~save`, WAIT = 12000; // milliseconds
async function ask(url, more) {
  const stop = new AbortController(), late = setTimeout(() => stop.abort(), WAIT);
  try { const r = await fetch(url, { ...more, signal: stop.signal, cache: 'no-store', headers: { ...(more?.body ? { 'content-type': 'application/json' } : {}), ...(AWAY ? { 'x-leaderboard-token': TOKEN } : {}) } }); return { status: r.status, body: await r.json().catch(() => null) }; } catch { return { status: 0 }; } finally { clearTimeout(late); }
}
let last = {}; // a game that has not gone on since is not sent twice
/** Resolves to the code of the game, or to null when it did not get there. */
export async function sendGame(game) {
  const body = JSON.stringify({ data: game }); if (last.body === body) return last.code;
  const { status, body: got } = await ask(at(), { method: 'POST', body }), code = status === 200 && typeof got?.code === 'string' ? got.code : null; if (code) last = { body, code }; return code;
}
/** Resolves to { game } of a code, or to { fault }: 'code' when there is none by it, and 'net' when it could not be asked. */
export async function fetchGame(code) {
  const own = code.toUpperCase().replace(/[^0-9A-Z]/g, ''); if (own.length !== LENGTH) return { fault: 'code' };
  const { status, body } = await ask(`${at()}/${own}`); return status === 200 && body?.data ? { game: body.data, code: own } : { fault: status === 404 && body?.error ? 'code' : 'net' };
}
export const LENGTH = 5; // letters in a code
const LOADS = 'hangover.loads', CODES = 60; // as many are remembered
/** How many times the game of this code has been begun in this browser, this one included. */
export function countLoad(code) {
  let list = []; try { const v = JSON.parse(localStorage.getItem(LOADS)); if (Array.isArray(v)) list = v; } catch { /* the first one */ }
  const n = (list.find((q) => q?.[0] === code)?.[1] ?? 0) + 1; try { localStorage.setItem(LOADS, JSON.stringify([...list.filter((q) => q?.[0] !== code), [code, n]].slice(-CODES))); } catch { /* counted anew each time */ }
  return n;
}
