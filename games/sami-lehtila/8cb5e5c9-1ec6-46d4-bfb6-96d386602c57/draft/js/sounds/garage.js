// The garage: the car, and the tools round it.
import { as, boing, chatter, clang, creak, either, growl, hiss, rolls, thud, whoosh } from './palette.js';

export default {
  'nälkäinen konepelti': { cue: (now, before) => (now.hit > 0 && !(before.hit > 0) ? 'slam' : now.shake > 0 && !(before.shake > 0) ? 'growls' : !now.holds && before.holds ? 'opens' : null), slam: (s) => { clang(s, 95, .42, 0, .6); s.noise({ from: 700, to: 200, time: .14, gain: .4 }); }, growls: (s) => growl(s, 62, .16, 0, .5), opens: (s) => creak(s, 230, .06, 0, .45) },
  'pyörivä jakoavain': { pass: (s) => { whoosh(s, 420, .24); clang(s, 900, .03, .06, .2); }, turn: (s) => clang(s, 760, .03, 0, .15) },
  'karannut rengas': { cue: either(as('wake')), wake: (s) => creak(s, 120, .05), live: (s) => { boing(s, 95, .24); rolls(s, 120, .16, .1, .8); }, rest: (s) => { thud(s, 90, .28); hiss(s, 3000, .06, .1, .4); } },
  'raivostunut vasara': { cue: (now, before) => (now.hit > 0 && !(before.hit > 0) ? 'strike' : now.shake > .1 && !(before.shake > .1) ? 'shakes' : null), shakes: (s) => chatter(s, 620, .06, 0, 6, .05), strike: (s) => { clang(s, 330, .4, 0, .5); thud(s, 110, .26); } },
};
