// The achievements: what each of them is, when it is got, and what is kept of them. They belong to the browser and not to a game, so a new game
// takes none of them away. The page and the badge of them are in award-view.js. No DOM.
// What a game has come to on the way to one is in its world: `streak`, rooms cleaned since his last death, `rides`, how many times he has set off on the
// skateboard, and `missed`, whether he has kicked past the football.
import { tallyOf } from './clean.js';
import { LEVELS } from './difficulty.js';
import { speedAt, turnedBy } from './furniture/lift-ground.js';
import { isLeaving } from './hints.js';

const KEY = 'hangover.awards', TAU = Math.PI * 2;
export const STREAKS = [5, 10, 20, 30, 40, 50, 60], MODES = ['penalty', ...LEVELS];
const CALLED = { penalty: '5s', noob: 'ez', easy: 'mid', mid: 'hard', hard: '80s' }; // a mode in an id, by the name the player knows it by
const KINDS = [...['key', 'room'].map((kind) => ({ kind })), ...STREAKS.map((n) => ({ kind: 'streak', n })), ...['genius', 'pet', 'roll', 'dizzy', 'net', 'disco', 'hearth', 'fireman', 'skater', 'super'].map((kind) => ({ kind, secret: true })), { kind: 'done' }, { kind: 'run' }];
/** All of them are got in each mode by itself (Sami 1.1.2027): a difficulty, or the speedrun with the penalty, which has no `done` beside its `run`. In the order of the page: `id`, which is also the level on the leaderboard,
 *  `what` it is in any mode, its `kind`, which has the words, and the `mode`. `n`: rooms. */
export const AWARDS = MODES.flatMap((mode) => KINDS.filter((q) => mode !== 'penalty' || q.kind !== 'done').map((q) => { const what = q.n ? `${q.kind}-${q.n}` : q.kind; return { ...q, what, mode, id: `${CALLED[mode]}-${what}` }; }));
export const inMode = (mode) => AWARDS.filter((a) => a.mode === mode);

// ---- what is kept: by id { at: the second it was got, asked: has a name been asked for it, sent: has it been given to the leaderboard }
let kept = {}; try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && typeof v === 'object' && !Array.isArray(v)) kept = v; } catch { /* none yet */ }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(kept)); } catch { /* until the page closes */ } };
export const has = (id) => !!kept[id];
/** Has it been got in any mode? */
export const isKnown = ({ what }) => AWARDS.some((a) => a.what === what && has(a.id));
let tell = () => {}, modeNow = () => null, off = false;
/** Nothing is got from now on: the end of the game is only looked at. */
export const noAwards = () => { off = true; };
/** `fn(award)` is called for each new one, and `mode()` gives the mode of the game being played. */
export const onAward = (fn, mode) => { tell = fn; modeNow = mode; };
export function award(what) { if (off) return; const mode = modeNow(), a = AWARDS.find((q) => q.mode === mode && q.what === what); if (!a || has(a.id)) return; kept[a.id] = { at: Math.floor(Date.now() / 1000) }; keep(); tell(a); }
/** Those for which no name has been asked yet. */
export const unasked = () => AWARDS.filter((a) => has(a.id) && !kept[a.id].asked);
/** A name was asked. With `given` the ones that are not on the leaderboard yet are returned to be sent: [{ id, at }]. The speedruns are there by their times. */
export function asked(given) {
  for (const a of unasked()) kept[a.id].asked = true;
  const own = given ? AWARDS.filter((a) => a.kind !== 'run' && has(a.id) && !kept[a.id].sent) : []; for (const a of own) kept[a.id].sent = true;
  keep(); return own.map(({ id }) => ({ id, at: kept[id].at }));
}

/** All of them, to go along with a game that is saved under a code (saves.js): by id [the second, 1 if asked and 2 if sent]. */
export const allKept = () => Object.fromEntries(AWARDS.filter((a) => has(a.id)).map(({ id }) => [id, [kept[id].at, (kept[id].asked ? 1 : 0) + (kept[id].sent ? 2 : 0)]]));
/** Those that came with a code join the ones here. Of one that is in both the earlier time stays, and it is asked and sent if it was so in either. */
export function joinAwards(own) {
  if (off || !own || typeof own !== 'object') return;
  for (const { id } of AWARDS) { const [at, more] = Object.hasOwn(own, id) && Array.isArray(own[id]) ? own[id] : [], was = kept[id]; if (!Number.isInteger(at) || at <= 0) continue; kept[id] = { at: Math.min(at, was?.at ?? at), ...(more & 1 || was?.asked ? { asked: true } : {}), ...(more & 2 || was?.sent ? { sent: true } : {}) }; }
  keep();
}

// ---- when they are got
const DEEDS = { fireWest: 'hearth', fireOut: 'fireman' };
/** He got a thing or did a deed (items.js). */
export function gained(id) { if (id.endsWith('Key')) award('key'); if (DEEDS[id]) award(DEEDS[id]); }
/** A piece of trash was taken: `before` is how many places were clean before it. */
export function cleanedMore(world, before) {
  const more = tallyOf(world.trash).places[0] - before; if (more <= 0) return;
  world.streak = (world.streak ?? 0) + more; award('room'); for (const n of STREAKS) if (world.streak >= n) award(`streak-${n}`);
}
export const died = (world) => { world.streak = 0; ride = null; };
/** The game was played through. The time of a run that was saved under a code is no result (speedrun.js). */
export function finished(run) { award('done'); if (run && !run.saves) award('run'); }

// The ride down the roof: { b: the board, whole: has he been on it or in the air by it since it set off, out: has he left it as the hint at the eaves tells }
let ride = null;
function watchRide(world, p) {
  const b = p.board;
  if (b && b !== ride?.b) { ride = { b, whole: true, out: false }; world.rides = (world.rides ?? 0) + 1; }
  if (!ride) return;
  if (ride.out) { if (p.ground) { ride = { ...ride, whole: false, out: false }; award('skater'); if (world.rides === 1) award('super'); } return; }
  if (!b) { ride = null; return; }
  if (!b.on && p.ground) ride.whole = false;
  if (ride.whole && !b.on && b.spent && ride.by && !b.over && p.face === -b.way) ride.out = true;
  ride.by = isLeaving(p);
}
const TURNS = 1.95; // of the totem pole: he touches it a little before his full speed
/** Each step of the game in which he lives, after the rooms have seen him. */
export function watch(world, p, t) {
  watchRide(world, p);
  if (world.left.luu) award('pet');
  const mouse = p.minds['kitchen/hiiri']; if (mouse?.down !== undefined && mouse.dir > 0) award('genius');
  const pole = p.minds['lift-ground/pole']?.pieces ?? [];
  if (pole.some((q) => q && Math.abs(turnedBy(q, t)) >= TURNS * TAU)) award('roll');
  const speeds = pole.map((q) => speedAt(q, t)); if (speeds.some((v) => v > 0) && speeds.some((v) => v < 0)) award('dizzy');
  const ball = p.minds['tv-room/sitter']; if (ball?.missed) world.missed = true; if (ball?.key <= t && !world.missed) award('net');
  if (p.dance?.hit && p.minds['loft/valaistus']?.mood === 'disco') award('disco');
}
