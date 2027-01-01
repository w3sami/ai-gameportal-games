// junk room: the bell of its bicycle, the same as the attic's
import { alarm, as, boing, clang, either, flutter, scrape, some, thud, ting, whoosh } from './palette.js';
import { bicycle } from './attic.js';

export default { 'itsekseen ajava polkupyörä': bicycle,

  'hyinen jääkaappi': { cue: either(as('shake', 'rattles')), rattles: (s) => { for (let i = 0; i < 6; i++) clang(s, 210 + i % 2 * 30, .06, i * .075, .1); }, live: (s) => { clang(s, 150, .22, 0, .3); for (let i = 0; i < 3; i++) s.noise({ from: some(700, 1000), to: some(1100, 1500), time: 1.2, narrow: 1.6, gain: .17, wait: i * .45, rise: .4 }); for (let i = 0; i < 4; i++) ting(s, some(2600, 3600), .025, .2 + i * .22, .3); }, rest: (s) => { thud(s, 110, .32); clang(s, 180, .12, .02, .2); } },
  'puuskuttava sateenvarjo': { turn: (s) => { flutter(s, 520, .22, 0, 1, .16); flutter(s, 900, .1, .08, 3, .07); }, pass: (s) => whoosh(s, 340, .16, 0, .35) },
  'pirisevä herätyskello': { cue: either(as('flying', 'live'), as('coil', 'winds')), winds: (s) => { for (let i = 0; i < 4; i++) scrape(s, 1500, .08, i * .07, .04); }, live: (s) => { boing(s, 300, .1); alarm(s, 1250, .09, .03, 11); }, rest: (s) => { clang(s, 700, .1, 0, .2); } },
};
