// The landing: the gramophone gives the beat.
import { boing, buzz, count, either, flutter, knock, swings, ting } from './palette.js';

export default {
  'aalto matossa': { live: (s) => { s.noise({ from: 260, to: 620, time: .7, narrow: 1, gain: .16, rise: .25 }); flutter(s, 700, .07, .1, 4, .1); } },
  'portaita kävelevä vieterijousi': { cue: either(count('walks', 'steps')), live: (s) => boing(s, 340, .13), rest: (s) => { ting(s, 900, .05, 0, .2); ting(s, 1250, .04, .05, .2); } },
  'vihainen yöperhonen': { turn: (s) => flutter(s, 700, .1, 0, 6, .045), pass: (s) => buzz(s, 58, .16, 0, .4) },
  // tick and tock
  'vihainen metronomi': { cue: swings('a', 'tick'), tick: (s, d) => knock(s, d.h?.vx > 0 ? 950 : 720, .16) },
};
