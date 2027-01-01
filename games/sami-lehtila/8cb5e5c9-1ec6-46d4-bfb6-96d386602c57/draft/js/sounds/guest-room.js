// The guest room.
import { alarm, as, chatter, chomp, clang, creak, either, knock, moan, scrape, thud, whoosh } from './palette.js';

export default {
  taittosänky: { cue: either(as('creak', 'creaks')), creaks: (s) => { creak(s, 150, .1, 0, .6); creak(s, 210, .05, .2, .4); }, live: (s) => { whoosh(s, 200, .24, 0, .2); }, rest: (s) => { s.noise({ from: 600, to: 160, time: .2, gain: .42 }); thud(s, 80, .46); for (let i = 0; i < 4; i++) clang(s, 330 + i * 40, .05, .05 + i * .07, .15); } },
  'pureva matkalaukku': { cue: either(as('warn')), warn: (s) => creak(s, 230, .05, 0, .3), live: (s) => chomp(s, 160, .36), rest: (s) => chatter(s, 900, .07, 0, 2, .08) },
  matkaherätyskello: { cue: either(as('wind', 'winds')), winds: (s) => { knock(s, 1100, .08); for (let i = 0; i < 6; i++) scrape(s, 1700, .1, .2 + i * .1, .06); }, live: (s) => alarm(s, 1450, .1, 0, 16) },
  // a yawn
  'yömyssyinen haamu': { cue: either(as('creak', 'creaks')), creaks: (s) => creak(s, 200, .05), live: (s) => { moan(s, 247, .2, 0, 1.3); }, rest: (s) => { moan(s, 175, .1, 0, .9); s.noise({ from: 900, to: 400, time: .9, narrow: .8, gain: .06, rise: .3 }); } },
};
