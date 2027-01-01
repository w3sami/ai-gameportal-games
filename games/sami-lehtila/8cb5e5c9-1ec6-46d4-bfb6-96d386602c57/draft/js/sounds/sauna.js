// The sauna: the stove is the clock of the room.
import { clang, every, flutter, hiss, knock, pop, scrape, some, splash, squeak, squelch, whoosh } from './palette.js';

export default {
  kiuas: { cue: every(1.2, 'simmer'), simmer: (s) => { hiss(s, 2600, .025, 0, 1.8, .6); if (Math.random() < .3) s.tone({ from: some(900, 1500), time: .02, type: 'triangle', gain: .05, wait: some(0, 1) }); } },
  'kuuma kiuaskivi': { peek: (s) => { scrape(s, 420, .12, 0, .2); knock(s, 330, .1, .15); }, fly: (s) => { pop(s, 230, .32); whoosh(s, 380, .14, .03); }, cool: (s) => { knock(s, 260, .26); hiss(s, 3600, .13, .05, .7); } },
  löylykauha: { turn: (s) => { splash(s, .2, .05, 1100); clang(s, 620, .06, 0, .2); hiss(s, 2800, .24, .25, 1.3, .15); } },
  'kuuma löyly': { live: (s) => hiss(s, 1200, .2, 0, 1.4, .4) },
  'liukas saippua': { live: (s) => { squeak(s, 640, .07, 0, 1); squelch(s, 420, .1); }, rest: (s) => squelch(s, 340, .1) },
  'viuhtova vihta': { turn: (s) => { flutter(s, 2200, .12, 0, 3, .05); s.noise({ from: 1800, to: 700, time: .05, gain: .13, wait: .13 }); }, pass: (s) => whoosh(s, 760, .22, 0, .2) }, // the air of the dining room's knife, without its ring (Sami 31.12.2026)
};
