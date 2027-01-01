// The east corridor: the portraits.
import { as, clang, creak, either, flutter, knock, scrape, ting, whoosh } from './palette.js';

export default {
  'tädin viuhka': { live: (s) => { flutter(s, 2400, .16, 0, 4, .035); knock(s, 820, .2, .12); }, rest: (s) => flutter(s, 1800, .1, 0, 3, .03) },
  'kenraalin sapeli': { cue: either(as('warn')), warn: (s) => { for (const [f, w] of [[2100, 0], [2700, .1]]) s.tone({ from: f, to: f * 1.4, time: .3, gain: .03, wait: w, rise: .1 }); scrape(s, 3200, .06, 0, .25); }, live: (s) => { whoosh(s, 900, .28, 0, .16); ting(s, 1900, .05, .08, .5); }, rest: (s) => clang(s, 900, .07, 0, .15) },
  'enon savurengas': { cue: either(as('burst')), live: (s) => { s.tone({ from: 190, to: 110, time: .12, gain: .2 }); s.noise({ from: 700, to: 320, time: .35, narrow: 1.2, gain: .2 }); }, burst: (s) => s.noise({ from: 900, to: 400, time: .25, gain: .08 }) },
  'serkkupojan kastanja': { cue: either(as('hit')), live: (s) => { creak(s, 520, .03, 0, .1); s.tone({ from: 300, to: 180, time: .1, type: 'triangle', gain: .2, wait: .08 }); whoosh(s, 800, .16, .08, .15); }, hit: (s) => knock(s, 620, .28) },
};
