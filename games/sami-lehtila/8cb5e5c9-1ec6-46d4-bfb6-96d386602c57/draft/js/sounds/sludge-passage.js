// The sludge passage.
import { as, bubbles, drip, either, growl, some, splash, squelch } from './palette.js';

export default {
  lieteputous: { cue: either(as('tell', 'gurgles')), gurgles: (s) => bubbles(s, 130, .2, 0, 7, .08), live: (s) => { splash(s, .3, 0, 420); for (let i = 0; i < 4; i++) s.noise({ from: some(260, 420), to: some(200, 360), time: 1.1, narrow: .7, gain: .26, wait: i * .4, rise: .25 }); }, rest: (s) => { squelch(s, 170, .16); drip(s, 300, .1, .25); } },
  lietemöykky: { turn: (s) => squelch(s, 160, .16), pass: (s) => { squelch(s, 190, .2); growl(s, 66, .06, 0, .3); } },
};
