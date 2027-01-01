// The gym: the machines train on their own.
import { boing, clang, creak, thud, whoosh } from './palette.js';

export default {
  'vihainen nyrkkeilysäkki': { turn: (s) => { creak(s, 180, .035, 0, .2); clang(s, 700, .025, .05, .12); }, pass: (s) => whoosh(s, 200, .22) },
  'pomppiva jumppapallo': { cue: (now, before) => (now.f < before.f - .5 ? 'hop' : null), hop: (s) => boing(s, 120, .3) },
  'itsekseen pumppaava levytanko': { cue: (now, before) => (now.hit > .8 && !(before.hit > .8) ? 'drop' : now.up > before.up && !(before.vy > 0) && now.vy > 0 ? 'lift' : null), drop: (s) => { clang(s, 190, .36, 0, .5); clang(s, 260, .2, .05, .4); thud(s, 70, .4); } },
  'vihainen nyrkkeilyhanska': { live: (s) => { boing(s, 260, .14); whoosh(s, 480, .22); }, rest: (s) => { thud(s, 160, .2); creak(s, 420, .03, .1, .25); } },
};
