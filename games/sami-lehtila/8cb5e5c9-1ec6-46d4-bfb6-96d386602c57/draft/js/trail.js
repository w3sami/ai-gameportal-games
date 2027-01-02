// The course of a speedrun, told to the portal while it is being run: which rooms were cleaned and where he died, each with the time. It goes there once in a minute of play and at the end, and the portal
// puts its own time on each and lets none be changed (packages/core/src/run-log.ts). A time on the leaderboard then says whether the two agree. Nothing here is shown, and a run goes on all the same when the portal does not answer.
// The trail is a part of the run, so it is kept in the browser with it: { id, n: how many beats are there, wait: those that are not, marks: what has happened since the last one, next: when the next one goes }.
import { SERVED, ask } from './portal.js';
import { PENALTY, keepRun } from './speedrun.js';

const EVERY = 60; // seconds of play between two beats
const MARKS = 150; // in a beat. What is over that is left out
const DEATHS = 200; // are told of in a run
const DIED = 'death';
const ms = (s) => Math.round(s * 1000), playedOf = (run) => ms(run.time - (run.fines ?? 0) * PENALTY), on = (run) => !!run?.trail && !run.done && !run.saves;

/** A new run sets off. */
export function beginTrail(run) { if (!run || !SERVED) return; run.trail = { id: null, n: 0, wait: [], marks: [], next: EVERY }; keepRun(run); tell(run.trail, () => keepRun(run)); }
const mark = (run, name) => { if (on(run) && run.trail.marks.length < MARKS) run.trail.marks.push([name, playedOf(run)]); };
/** These places have been cleaned. */
export const markCleaned = (run, places) => { for (const place of places) mark(run, place); };
/** He died. Called before the penalty is counted. */
export const markDeath = (run) => { if ((run?.deaths ?? 0) < DEATHS) mark(run, DIED); };
function beat(run, end) {
  const { trail } = run; trail.wait.push({ at: playedOf(run), score: ms(run.time), marks: trail.marks, end }); trail.marks = []; trail.next = playedOf(run) / 1000 + EVERY;
  keepRun(run); tell(trail, () => keepRun(run));
}
/** As the time goes on. */
export function stepTrail(run) { if (on(run) && playedOf(run) >= run.trail.next * 1000) beat(run, false); }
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
