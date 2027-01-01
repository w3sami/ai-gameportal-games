// The store of preserves.
import { as, bubbles, chomp, drip, either, pop, splash, ting, whoosh } from './palette.js';

export default {
  'lentävä kansi': { cue: either(as('boil', 'boils'), (now, before) => (now.land < before.land ? 'land' : null)), boils: (s) => bubbles(s, 260, .1, 0, 7, .07), live: (s) => { pop(s, 280, .34); ting(s, 1500, .08, .02, .4); }, land: (s) => { ting(s, 1250, .1, 0, .2); ting(s, 1400, .06, .09, .15); } },
  'haukkova kurkku': { cue: either(as('tell', 'tells')), tells: (s) => bubbles(s, 300, .1, 0, 4), live: (s) => { splash(s, .16); chomp(s, 230, .3, .04); }, rest: (s) => drip(s, 420, .12) },
  'pyörivä purkinkansi': { pass: (s) => { whoosh(s, 700, .18, 0, .2); ting(s, 1700, .03, .05, .3); } },
  'pyörivä kurkkuhaarukka': { pass: (s) => { whoosh(s, 880, .18, 0, .2); ting(s, 2600, .025, .05, .35); } },
};
