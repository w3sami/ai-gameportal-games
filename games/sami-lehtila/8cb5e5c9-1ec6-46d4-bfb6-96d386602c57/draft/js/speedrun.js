// The speedrun: a game against the clock. It can be chosen once the game has been played through, in any difficulty, or with
// a penalty: then no difficulty counts, the lives never run out, and each death adds PENALTY to the time.
// The time stays in the browser, so a page loaded anew goes on from it. No DOM.
const DONE = 'hangover.done', WISH = 'hangover.speedrun', TIME = 'hangover.run', PENAL = 'hangover.penalty', RESULTS = 'hangover.results', TALLY = 'hangover.tally';
export const PENALTY = 5; // seconds
const KEPT = 200; // results
const read = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
const write = (key, v) => { try { if (v === null) localStorage.removeItem(key); else localStorage.setItem(key, v); } catch { /* until the page closes */ } };

/** Has the game been played through? */
export const isUnlocked = () => read(DONE) === '1';
export const unlock = (on) => write(DONE, on ? '1' : null);
/** What was chosen last, for the next choice. */
export const wished = () => read(WISH) === '1';
export const penaltyWished = () => read(PENAL) === '1';

/** A new game: with a clock from nought, or without one. Returns it, or null: { time, done, penalty, level, falls, deaths }, `level` null with a penalty. It gets `fines`, how many times PENALTY was added, and `trail` (trail.js). */
export function startRun(on, penalty, level, falls) {
  if (isUnlocked()) { write(WISH, on ? '1' : '0'); write(PENAL, penalty ? '1' : '0'); }
  const run = on ? { time: 0, done: false, penalty, level: penalty ? null : level, falls, deaths: 0 } : null; keepRun(run); return run;
}
/** He died. `costs`: this death adds PENALTY whatever the run is, as in the race at the end, where it takes no life. Returns whether it did. */
export function countDeath(run, costs = run?.penalty) { if (!run || run.done) return false; run.deaths = (run.deaths ?? 0) + 1; if (costs) { run.time += PENALTY; run.fines = (run.fines ?? 0) + 1; } keep(run); return !!costs; }
/** The penalty as the clock shows it: the hands race through it in WIND seconds, and the time goes on meanwhile, so they gain PENALTY + WIND. */
const WIND = 1.5;
export function createWind() {
  let from = 0, age = WIND, start = '';
  const owed = () => { const k = Math.min(1, age / WIND); return from * (1 - k * k * (3 - 2 * k)); };
  return {
    /** A death cost PENALTY, and `run.time` has it already. One in the middle of another goes on from what is shown. */
    add(run) { from = owed() + PENALTY; age = 0; start = timeText(run.time - from); },
    tick(dt) { age = Math.min(WIND, age + dt); },
    stop() { age = WIND; },
    /** What the clock reads: [the digits that stay, those that change]. */
    read(run) {
      const text = timeText(run.time - owed()); if (age >= WIND) return [text, ''];
      const end = timeText(run.time + WIND - age); let n = 0;
      if (end.length === start.length) while (n < end.length && end[n] === start[n]) n++;
      return [text.slice(0, n), text.slice(n)];
    },
  };
}
/** The runs played through, the oldest first, each as its run was and `at`, when. */
export function results() { try { const v = JSON.parse(read(RESULTS)); return Array.isArray(v) ? v : []; } catch { return []; } }
/** The clock of the game being played, as the page is loaded. */
export function loadRun() { try { const v = JSON.parse(read(TIME)); return Number.isFinite(v?.time) && v.time >= 0 ? { ...v, done: !!v.done } : null; } catch { return null; } }
export const keepRun = (run) => write(TIME, run && JSON.stringify(run));
/** The time and the deaths of a game without a speedrun, told only at its end: { time, deaths, done, tally }. Null for a game begun before they were counted. */
export function startTally() { const q = { time: 0, deaths: 0, done: false, tally: true }; keep(q); return q; }
export const keepTally = (q) => write(TALLY, q && JSON.stringify(q));
export function loadTally() { try { const v = JSON.parse(read(TALLY)); return Number.isFinite(v?.time) && Number.isFinite(v.deaths) ? v : null; } catch { return null; } }
const keep = (q) => { if (q?.tally) write(TALLY, JSON.stringify(q)); else keepRun(q); };
/** The best time so far with the penalty (`level` null) or in a difficulty, or null. */
export const bestOf = (level) => results().reduce((best, q) => ((q.penalty ? null : q.level) === level && (best === null || q.time < best) ? q.time : best), null);
/** Time goes on. It is kept once a second. */
export function tick(run, dt) { if (!run || run.done) return; const was = Math.floor(run.time); run.time += dt; if (Math.floor(run.time) !== was) keep(run); }
/** The game has been played through: the clock stops, and the speedrun can be chosen from now on. The time of a run that was saved under a code (`saves`) is no result. */
export function playedThrough(run) { unlock(true); if (run && !run.done) { run.done = true; keepRun(run); if (run.saves) return; const { done, trail, ...result } = run; write(RESULTS, JSON.stringify([...results(), { ...result, at: Date.now() }].slice(-KEPT))); } }

/** Which save under a code (saves.js) the next one of the run is. One of the same moment again is no new one. */
export const savesOf = (run) => (run.savedAt === run.time ? run.saves : (run.saves ?? 0) + 1);
export function markSaved(run) { run.saves = savesOf(run); run.savedAt = run.time; delete run.trail; keepRun(run); }
/** What stands by the disk under the clock and at the end: the saves by an arrow up and the loads by one down, [icon, number] each. */
export const savesTold = (run) => (run?.saves ? [['saved', run.saves], ...(run.loads ? [['loaded', run.loads]] : [])] : []);
/** 1:02:03.4, or 2:03.4 */
export function timeText(time) {
  const all = Math.floor(time * 10 + 1e-6), two = (v) => String(v).padStart(2, '0'), h = Math.floor(all / 36000), m = Math.floor(all / 600) % 60, s = Math.floor(all / 10) % 60;
  return `${h ? `${h}:${two(m)}` : m}:${two(s)}.${all % 10}`;
}
