// The laundry. The machines are the rhythm of the room and are heard all over it; the rest only from near, or they would all sound at once (Sami 30.12.2026).
import { as, bubbles, buzz, creak, either, every, flutter, knock, pop, splash, squelch, thud, whoosh } from './palette.js';

// the rollers of the mangle go round: a purr whose pitch is their speed
const vrr = (s, from, to, gain, time) => { for (const [k, g] of [[1, 1], [2.03, .6]]) s.tone({ from: from * k, to: to * k, time, type: 'sawtooth', gain: gain * g, rise: .07, even: true }); s.noise({ from: from * 13, to: to * 13, time, narrow: 1.2, gain: gain * .5, rise: .07, even: true }); };

export default {
  'sylkevä pesukone': { cue: either(as('warn', 'churns')), churns: (s) => { for (let i = 0; i < 5; i++) { thud(s, 72, .2, i * .13); squelch(s, 200, .06, i * .13); } }, live: (s) => { pop(s, 140, .3); splash(s, .26, .03, 800); }, rest: (s) => { knock(s, 260, .2); bubbles(s, 380, .06, .1, 5) } },
  'mankelin lakana': { reach: 7, cue: either(as('tense', 'winds'), (now, before) => (before.blow && !now.blow ? 'reels' : null)), winds: (s) => { creak(s, 220, .05, 0, .4); vrr(s, 26, 62, .1, .85); }, reels: (s) => vrr(s, 40, 32, .075, 1.35), live: (s) => { vrr(s, 78, 70, .1, .72); whoosh(s, 380, .2, 0, .25); s.noise({ from: 1700, to: 600, time: .07, gain: .28, wait: .12 }); }, rest: (s) => flutter(s, 600, .09, 0, 4, .1) },
  'kävelevä linko': { reach: 6, cue: every(.8, 'spins', (now) => !now.still), spins: (s) => { buzz(s, 78, .09, 0, 1.1, 80); for (let i = 0; i < 4; i++) thud(s, 64, .09, i * .2); } },
  'pariton sukka': { reach: 5, cue: (now, before) => (now.f < before.f - .4 ? 'slaps' : null), slaps: (s) => { s.noise({ from: 1300, to: 500, time: .06, gain: .16 }); squelch(s, 360, .06); } },
};
