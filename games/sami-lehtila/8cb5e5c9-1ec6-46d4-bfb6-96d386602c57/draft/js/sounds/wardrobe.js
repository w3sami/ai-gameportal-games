// The wardrobe.
import { as, clang, creak, either, knock, rolls, thud, whoosh } from './palette.js';

export default {
  'vyöryvä nappi': { live: (s) => { knock(s, 900, .14); rolls(s, 420, .12, .04, 1); }, rest: (s) => { for (let i = 0; i < 6; i++) knock(s, 1100, .11 * (1 - i / 7), i * .07 * (1 - i * .07)); } },
  sovitusnukke: { cue: either(as('awake'), (now, before) => (now.hurt >= 0 && before.hurt < 0 ? 'hurt' : null)), awake: (s) => creak(s, 140, .07, 0, .5), live: (s) => { creak(s, 260, .06, 0, .2); whoosh(s, 280, .26, .05, .3); }, hurt: (s) => thud(s, 120, .3), rest: (s) => knock(s, 240, .2) },
  'heiluva mittanauha': { pass: (s) => whoosh(s, 640, .16, 0, .2), turn: (s) => { for (let i = 0; i < 5; i++) s.noise({ from: 2600 + i * 200, time: .015, narrow: 3, gain: .06, wait: i * .03 }); } },
  'leikkaavat sakset': { cue: (now, before) => (now.open < .1 && !(before.open < .1) ? 'snip' : null), snip: (s) => { s.noise({ from: 3600, to: 5200, time: .07, narrow: 2, gain: .16 }); clang(s, 1900, .07, .06, .16); } },
};
