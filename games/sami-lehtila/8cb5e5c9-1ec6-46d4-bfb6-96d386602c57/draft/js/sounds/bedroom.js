// The master bedroom.
import { as, chatter, chomp, either, flutter, growl, scrape, ting, whoosh } from './palette.js';

export default {
  'läimähtävä katosvaate': { cue: either(as('warn')), warn: (s) => flutter(s, 700, .08, 0, 3, .1), live: (s) => { whoosh(s, 260, .28, 0, .3); s.noise({ from: 900, to: 260, time: .16, gain: .36, wait: .16 }); }, rest: (s) => flutter(s, 600, .1, 0, 4, .1) },
  'hammaslasin tekohampaat': { cue: either(as('warn')), warn: (s) => { chatter(s, 1500, .1, 0, 7, .045); ting(s, 1800, .06, 0, .2); }, live: (s) => { chomp(s, 420, .16); }, rest: (s) => ting(s, 1500, .05, 0, .2) },
  'syöksyvä tyyny': { turn: (s) => { whoosh(s, 300, .13, 0, .4); }, pass: (s) => { s.noise({ from: 500, to: 240, time: .14, gain: .22 }); } },
  'vihainen tyyny': { turn: (s) => flutter(s, 600, .1, 0, 3, .1), pass: (s) => s.noise({ from: 460, to: 220, time: .16, gain: .22 }) },
  'käpälä sängyn alta': { cue: either(as('awake')), awake: (s) => growl(s, 70, .14, 0, .6), live: (s) => { whoosh(s, 360, .26, 0, .2); scrape(s, 1500, .18, .08, .2); }, rest: (s) => scrape(s, 500, .1, 0, .35) },
};
