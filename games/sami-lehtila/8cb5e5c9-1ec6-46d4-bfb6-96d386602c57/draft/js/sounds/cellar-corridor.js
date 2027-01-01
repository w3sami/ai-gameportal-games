// The cellar's corridor: the pipes.
import { chatter, chomp, clang, hiss, splash, squeak } from './palette.js';

export default {
  'vihainen vesipisara': { fall: (s) => s.tone({ from: 1300, to: 600, time: .3, gain: .06 }), split: (s) => { splash(s, .22, 0, 1100); } },
  'kävelevät putkipihdit': { snap: (s) => { clang(s, 520, .26, 0, .25); }, walk: (s) => { clang(s, 330, .07, 0, .1); clang(s, 380, .06, .18, .1); } },
  'nälkäinen hämähäkki': { wake: (s) => hiss(s, 3400, .09, 0, .5, .15), drop: (s) => s.tone({ from: 900, to: 380, time: .3, gain: .08 }), snap: (s) => chomp(s, 320, .34), climb: (s) => chatter(s, 1500, .05, 0, 7, .08) },
  'kiukkuinen venttiili': { warn: (s) => { squeak(s, 700, .06, 0, 3); s.tone({ from: 900, to: 1700, time: .7, gain: .05, wait: .15, rise: .4 }); }, blow: (s) => { hiss(s, 1900, .32, 0, 1.3, .03); hiss(s, 3600, .14, .3, 1, .1); }, rest: (s) => hiss(s, 2800, .06, 0, .4) },
};
