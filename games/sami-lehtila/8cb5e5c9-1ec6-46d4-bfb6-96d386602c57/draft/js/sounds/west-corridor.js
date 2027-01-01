// The west corridor: the sea is in its pictures.
import { as, clang, either, flutter, growl, scrape, splash } from './palette.js';

export default {
  'ryppy matossa': { cue: either(as('warn')), warn: (s) => scrape(s, 340, .08, 0, .25), live: (s) => { growl(s, 74, .1, 0, .3); scrape(s, 300, .16, 0, .7); } },
  'lampetin liekki': { live: (s) => { s.tone({ from: 110, to: 55, time: .2, gain: .22 }); s.noise({ from: 220, to: 1400, time: .4, narrow: .7, gain: .3 }); s.noise({ from: 1100, to: 300, time: .5, narrow: .7, gain: .2, wait: .15 }); } },
  'laivan ankkuri': { cue: either(as('hit', 'hits'), as('warn')), warn: (s) => { for (let i = 0; i < 4; i++) clang(s, 640 + i % 2 * 90, .06, i * .08, .1); }, live: (s) => { for (let i = 0; i < 9; i++) clang(s, 560 + i % 3 * 70, .07, i * .045, .09); }, hits: (s) => { clang(s, 118, .4, 0, .8); splash(s, .1, .02); } },
  lentokala: { live: (s) => { splash(s, .24); flutter(s, 1700, .08, .12, 4, .05); }, rest: (s) => splash(s, .18, 0, 700) },
};
