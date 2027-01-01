// The upstairs toilet: the flush.
import { as, bubbles, creak, either, flutter, hiss, knock, rolls, some, splash } from './palette.js';

export default {
  'läpsyvä pöntönkansi': { open: (s) => creak(s, 260, .05, 0, .2), clap: (s) => { for (const w of [0, .14, .27]) knock(s, 330, .24, w); }, rest: (s) => knock(s, 290, .28) },
  huuhteluaalto: { gape: (s) => bubbles(s, 170, .14, 0, 6, .08), run: (s) => { splash(s, .26, 0, 700); for (let i = 0; i < 3; i++) s.noise({ from: some(500, 900), to: some(400, 700), time: 1.1, narrow: .7, gain: .2, wait: i * .35, rise: .25 }); }, suck: (s) => { for (let i = 0; i < 8; i++) s.tone({ from: 240 - i * 14, to: 380 - i * 24, time: .09, gain: .13, wait: i * .075 }); } },
  'ilmanraikastimen pilvi': { live: (s) => { knock(s, 1300, .07); hiss(s, 4600, .22, .03, .5, .02); } },
  'vierivä wc-rengas': { live: (s) => rolls(s, 260, .13, 0, .9), rest: (s) => { for (let i = 0; i < 7; i++) knock(s, 380, .15 * (1 - i / 8), i * .08 * (1 - i * .06)); } },
  'lepattava aikakauslehti': { cue: either(as('awake')), awake: (s) => flutter(s, 2200, .08, 0, 2), live: (s) => flutter(s, 1600, .18, 0, 8, .06), pass: (s) => flutter(s, 1900, .14, 0, 3, .05) },
};
