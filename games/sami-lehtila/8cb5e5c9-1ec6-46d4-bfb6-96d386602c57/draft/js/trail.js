// The course of a speedrun, told to the portal while it is being run: each piece of trash as it was taken, his deaths, and in the race at the end, where there is no trash, its start, his calls at the doors, his chores and the lift mended, all with the time. It goes there once in a minute of play and at the end, and the portal
// puts its own time on each and lets none be changed (packages/core/src/run-log.ts). A time on the leaderboard then says whether the two agree. Nothing here is shown, and a run goes on all the same when the portal does not answer.
// The trail is a part of the run, so it is kept in the browser with it: { id, n: how many beats are there, wait: those that are not, marks: what has happened since the last one, [name, milliseconds of play], raced: how many marks of the race there have been, next: when the next one goes }.
import { SERVED, ask } from './portal.js';
import { PENALTY, keepRun } from './speedrun.js';

const NAME = 48; // letters in the name of a mark
const EVERY = 60; // seconds of play between two beats
const MARKS = 150; // in a beat. What is over that is left out
const DEATHS = 150, RACED = 90; // as many deaths and marks of the race are told of in a run. With the trash they stay under the 600 marks that the portal takes
const DIED = 'death';
const ms = (s) => Math.round(s * 1000), playedOf = (run) => ms(run.time - (run.fines ?? 0) * PENALTY), on = (run) => !!run?.trail && !run.done && !run.saves;

/** A new run sets off. */
export function beginTrail(run) { if (!run || !SERVED) return; run.trail = { id: null, n: 0, wait: [], marks: [], next: EVERY }; keepRun(run); tell(run.trail, () => keepRun(run)); }
const mark = (run, name) => { if (on(run) && run.trail.marks.length < MARKS) run.trail.marks.push([name.slice(0, NAME), playedOf(run)]); };
/** A piece of trash was taken. A room is clean at its last one. */
export const markTaken = (run, q) => mark(run, q.id);
/** He died. Called before the penalty is counted. */
export const markDeath = (run) => { if ((run?.deaths ?? 0) < DEATHS) mark(run, DIED); };
function beat(run, end) {
  const { trail } = run; trail.wait.push({ at: playedOf(run), score: ms(run.time), marks: trail.marks, end }); trail.marks = []; trail.next = playedOf(run) / 1000 + EVERY;
  keepRun(run); tell(trail, () => keepRun(run));
}
let raced = null; // the marks of the race so far, by the name of each, or null before the first look
/** What has come about in the race since the last look: `race`, `call:<room>`, `do:<chore>` and `lift`. A race begun anew tells them again. */
function watchRace(run, world) {
  const q = world.finale === 'race' ? world.race : null, now = new Set(q ? ['race', ...Object.keys(q.said).map((k) => `call:${k}`), ...Object.keys(q.done).map((k) => `do:${k}`), ...(q.fixed ? ['lift'] : [])] : []);
  if (raced) for (const name of now) if (!raced.has(name) && (run.trail.raced ?? 0) < RACED) { run.trail.raced = (run.trail.raced ?? 0) + 1; mark(run, name); }
  raced = now;
}
/** As the time goes on. */
export function stepTrail(run, world) { if (on(run)) watchRace(run, world); if (on(run) && playedOf(run) >= run.trail.next * 1000) beat(run, false); }
/** The game has been played through. Called before the run is marked as done. */
export function endTrail(run) { if (on(run)) beat(run, true); }

const isLater = (status) => status === 0 || status === 429 || status >= 500; // nothing is wrong with what was sent
const going = new WeakMap(); // the sending of each trail
/** Sends what waits, in turn. `kept()` is called as each gets there. Resolves to false when it has to be tried again later. What the portal does not take is given up: the run is then not checked. */
export function tell(trail, kept = () => {}) {
  const now = (going.get(trail) ?? Promise.resolve()).then(async () => {
    if (trail.lost) return true;
    if (!trail.id) { const { status, body } = await ask('~run', {}); if (isLater(status)) return false; if (status === 200 && body?.run) trail.id = body.run; else trail.lost = true; kept(); }
    while (!trail.lost && trail.wait.length) {
      const { status } = await ask(`~run/${trail.id}`, { seq: trail.n, ...trail.wait[0] }); if (isLater(status)) return false;
      if (status === 200) { trail.wait.shift(); trail.n++; } else trail.lost = true; kept();
    }
    return true;
  }).catch((e) => { console.error('trail', e); return true; });
  going.set(trail, now); return now;
}
