// The way to the portal: which site the game is played on, and the calls that it makes by itself. The leaderboards themselves go through a plugin (records.js).
export const GAME = '8cb5e5c9-1ec6-46d4-bfb6-96d386602c57';
export const TOKEN = 'lb_l1SlBoKrrsDeKFzkMKa-ekuMi6Tihope'; // from the portal's share_leaderboard: opens the board of this game on itch.io. Public
export const LOCAL = ['localhost', '127.0.0.1'].includes(globalThis.location?.hostname); // serve.py has a board of its own
/** Is it played on itch.io, which serves the game from a site of its own? */
export const AWAY = !!TOKEN && !!globalThis.location?.hostname.endsWith('.itch.zone');
/** Is there a leaderboard for this site? */
export const SERVED = LOCAL || AWAY || !!globalThis.location?.pathname.includes('/api/play/');
/** Which game it is in the portal, as a copy there has an id of its own. */
const here = () => { const parts = globalThis.location?.pathname.split('/') ?? [], n = parts.indexOf('play'); return (n > 0 && parts[n + 2]) || GAME; };
const WAIT = 12000; // milliseconds
/** Calls the portal: `path` is what comes after the game. With `data` it is sent. Resolves always, to { status, body }, the status 0 when there was no answer. */
export async function ask(path, data) {
  const stop = new AbortController(), late = setTimeout(() => stop.abort(), WAIT), body = typeof data === 'object' ? JSON.stringify(data) : data;
  try {
    const r = await fetch(`${AWAY ? `https://${GAME}.game.bigbools.fi` : ''}/api/leaderboard/${here()}/${path}`, { ...(body ? { method: 'POST', body } : {}), signal: stop.signal, cache: 'no-store', headers: { ...(body ? { 'content-type': 'application/json' } : {}), ...(AWAY ? { 'x-leaderboard-token': TOKEN } : {}) } });
    return { status: r.status, body: await r.json().catch(() => null) };
  } catch { return { status: 0 }; } finally { clearTimeout(late); }
}
