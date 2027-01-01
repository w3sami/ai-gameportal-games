// The games room.
import { as, clang, creak, either, knock, rolls, some, thud, ting } from './palette.js';

export default {
  'vihainen biljardipallo': { cue: as('clash', 'clash'), clash: (s) => { knock(s, 1500, .24); knock(s, 1150, .1, .02); } },
  'karkaileva kasipallo': { cue: either(as('tense'), as('banged')), tense: (s) => rolls(s, 240, .08, 0, .4), live: (s) => { knock(s, 900, .3); rolls(s, 260, .14, .05, .7); }, banged: (s) => knock(s, 1300, .26), rest: (s) => { thud(s, 160, .16); rolls(s, 200, .1, .1, .5); } },
  shakkihevonen: { cue: (now, before) => (now.landed > 0 && !(before.landed > 0) ? 'lands' : now.ready > 0 && !(before.ready > 0) && Math.random() < .35 ? 'neighs' : null), lands: (s) => { knock(s, 300, .26); knock(s, 360, .14, .05); }, neighs: (s) => { for (let i = 0; i < 8; i++) s.tone({ from: (i % 2 ? 1180 : 940) * (1 - i * .05), time: .055, type: 'sawtooth', gain: .055 * (1 - i * .08), wait: i * .05 }); } },
  'flipperin kuula': { cue: either(as('tense')), tense: (s) => { creak(s, 500, .03, 0, .25); }, live: (s) => { clang(s, 520, .16, 0, .2); ting(s, 1560, .1, .08, .4); }, turn: (s) => ting(s, some(1300, 2300), .07, 0, .25), rest: (s) => { ting(s, 1046, .1, 0, .3); ting(s, 784, .1, .09, .4); } },
};
