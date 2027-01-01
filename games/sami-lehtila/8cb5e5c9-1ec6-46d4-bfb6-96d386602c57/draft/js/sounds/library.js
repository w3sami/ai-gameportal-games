// The library.
import { knock, moan, rolls } from './palette.js';

export default {
  'äkäinen karttapallo': { turn: (s) => { knock(s, 260, .16); rolls(s, 150, .13, .05, .9); }, pass: (s) => rolls(s, 170, .16, 0, .35) },
  // shhh: a breath in, then the finger on the lips
  kirjastonhoitaja: { breath: (s) => s.noise({ from: 900, to: 1900, time: .45, narrow: 1, gain: .16, rise: .3 }), hunt: (s) => { s.noise({ from: 4600, to: 3900, time: .75, narrow: 1, gain: .3, rise: .06 }); moan(s, 220, .1, .1, .7); }, back: (s) => s.noise({ from: 1500, to: 600, time: .5, narrow: .9, gain: .07, rise: .15 }) },
};
