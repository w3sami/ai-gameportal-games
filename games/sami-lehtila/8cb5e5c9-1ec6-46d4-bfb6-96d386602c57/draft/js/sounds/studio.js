// The studio.
import { hiss, knock, pop, scrape, some, squeak, squelch, thud, whoosh } from './palette.js';

export default {
  'luihu patsas': { wake: (s) => { scrape(s, 260, .12, 0, .3); }, go: (s) => { scrape(s, 200, .24, 0, .6); s.noise({ from: 130, to: 90, time: .6, gain: .2 }); }, still: (s) => thud(s, 85, .26) },
  'pyörivä sivellin': { live: (s) => whoosh(s, 500, .2, 0, .4), rest: (s) => { knock(s, 700, .12); squelch(s, 400, .08); }, pass: (s) => whoosh(s, 620, .2, 0, .2) },
  maalitela: { live: (s) => { squelch(s, 300, .12); for (let i = 0; i < 6; i++) s.noise({ from: some(700, 1100), time: .13, narrow: 3, gain: .1, wait: i * .11 }); }, rest: (s) => squeak(s, 480, .05, 0, 1) },
  maaliruiske: { live: (s) => { pop(s, 200, .22); hiss(s, 1500, .2, .02, .5); }, rest: (s) => squelch(s, 320, .16) },
};
