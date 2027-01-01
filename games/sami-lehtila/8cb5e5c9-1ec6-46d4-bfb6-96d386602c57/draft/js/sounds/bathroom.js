// The bathroom.
import { some, splash, squeak, squelch, ting, whoosh } from './palette.js';

export default {
  'pyörivä partaterä': { pass: (s) => { whoosh(s, 900, .2, 0, .18); ting(s, 3400, .025, .05, .3); } },
  'loikkiva kultakala': { under: (s) => splash(s, .2, 0, 700), leap: (s) => { splash(s, .26); squeak(s, 620, .05, .1, 1); } },
  'pomppiva pesusieni': { cue: (now, before) => (now.squash < .85 && before.squash >= .85 ? 'squish' : null), squish: (s) => squelch(s, 300, .16) },
  'tulviva kylpyvesi': { live: (s) => { splash(s, .26, 0, 600); for (let i = 0; i < 3; i++) s.noise({ from: some(300, 600), to: some(500, 900), time: 1.3, narrow: .7, gain: .15, wait: i * .5, rise: .4 }); }, rest: (s) => { for (let i = 0; i < 5; i++) s.tone({ from: 210 - i * 18, to: 330 - i * 26, time: .1, gain: .12, wait: i * .12 }); } },
};
