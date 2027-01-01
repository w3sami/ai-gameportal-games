// The workshop: the tools.
import { as, buzz, clang, either, every, flutter, knock, whoosh } from './palette.js';

const shavings = (s) => s.noise({ from: 900, to: 2400, time: .28, narrow: 1.6, gain: .24, rise: .06 });
/** The plane's motor. Fast and high as it cuts (push), lower on the slow way back (live). */
const motor = (s, f, time) => { buzz(s, f, .15, 0, time, f * 1.1); s.tone({ from: f * 5, to: f * 5.5, time: time * .9, type: 'sawtooth', gain: .022, rise: .2 }); };

/** The saw goes by like a racing car: high all the way along its slot (live), and the pitch falls as it sinks into the table (sinks). It has no other sounds (Sami 30.12.2026). */
const HIGH = 455, FADE = .12, engine = (s, from, to, o) => { for (const k of [1, 1.03]) s.tone({ from: from * k, to: to * k, type: 'sawtooth', gain: .07, ...o }); s.noise({ from: from * 9, to: to * 9, narrow: 2, gain: .035, ...o }); };
const goes = (s, d) => engine(s, HIGH, HIGH, { time: (d?.h?.lasts ?? 1.6) + FADE, rise: FADE, even: true });
const sinks = (s) => engine(s, HIGH, 190, { time: .8, rise: FADE });

/** The drills growl low all the time they are awake, in breaths that go over into each other, and louder and higher as they dive (Sami 30.12.2026). Two saw waves just out of tune throb against each other. */
const rumble = (s, from, to, gain, o) => { for (const k of [1, 1.09]) s.tone({ from: from * k, to: to * k, type: 'sawtooth', gain, ...o }); s.tone({ from: from * 2, to: to * 2, type: 'triangle', gain: gain * .6, ...o }); s.noise({ from: from * 4, to: to * 4, narrow: 1, gain: gain * .5, ...o }); };
const BREATH = .8, breath = every(BREATH, 'bores', (now) => now.wake > 0), begins = either(as('wake'), as('dives'));
// a breath is never skipped: what begins at the same moment waits for the next frame
const growls = (now, before) => { const beat = breath(now, before), name = begins(now, before), due = ['wake', 'dives'].includes(name) ? name : before.due; if (beat && due) now.due = due; return beat ?? due ?? null; };

export default {
  'kiukkuinen sirkkeli': { cue: either(as('sinks')), live: goes, sinks },
  'ahkera vasara': { cue: (now, before) => (now.hit > 0 && !(before.hit > 0) ? 'strikes' : now.falls > 0 && !(before.falls > 0) ? 'falls' : null), strikes: (s) => { clang(s, 880, .18, 0, .2); knock(s, 260, .26); }, falls: (s) => whoosh(s, 520, .1, 0, .12) },
  'sylkevä höylä': { cue: either((now, before) => (before.safe && !now.safe && now.since < .5 ? 'push' : null)), push: (s) => { shavings(s); motor(s, 430, .9); }, live: (s) => { shavings(s); motor(s, 370, 1.5); }, rest: (s) => flutter(s, 2600, .05, 0, 3) },
  'hurja pora': { cue: growls, wake: (s) => rumble(s, 38, 62, .12, { time: .6, rise: .3 }), dives: (s) => rumble(s, 64, 118, .12, { time: .75, rise: .3 }), bores: (s) => rumble(s, 62, 62, .1, { time: BREATH + .15, rise: .15, even: true }) },
};
