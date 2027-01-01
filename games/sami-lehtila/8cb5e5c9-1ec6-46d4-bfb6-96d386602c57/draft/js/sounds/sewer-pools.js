// The pools of the sewer.
import { as, bubbles, chatter, chomp, growl, splash, squeak } from './palette.js';

export default {
  'uiva krokotiili': { boil: (s) => bubbles(s, 170, .2, 0, 9, .07), leap: (s) => { splash(s, .3, 0, 600); growl(s, 78, .24, .03, .4); chomp(s, 130, .4, .3); }, gone: (s) => splash(s, .26, 0, 450) },
  'väijyvä krokotiili': { boil: (s) => bubbles(s, 170, .2, 0, 9, .07), leap: (s) => { splash(s, .3, 0, 600); growl(s, 78, .24, .03, .4); chomp(s, 130, .4, .3); }, gone: (s) => splash(s, .26, 0, 450) },
  viemärirotta: { cue: as('air', 'hops'), hops: (s) => { squeak(s, 2100, .05); splash(s, .06, .02, 1300); } },
  'rotta krokotiilin selässä': { pass: (s) => squeak(s, 2400, .06, 0, 3) },
  'pudottautuva hämähäkki': { drop: (s) => s.tone({ from: 900, to: 380, time: .3, gain: .08 }), snap: (s) => chomp(s, 300, .32), climb: (s) => chatter(s, 1500, .045, 0, 7, .08) },
};
