// The lift's hall on the first floor.
import { chatter, crash, knock, ting, whoosh } from './palette.js';

export default {
  kipsikäsi: { cue: (now, before) => (now.drum !== before.drum && now.drum && !before.drum ? 'drums' : !now.air && before.air ? 'lands' : now.walk && Math.floor(now.walk * 2) !== Math.floor((before.walk || 0) * 2) ? 'taps' : null), drums: (s) => chatter(s, 760, .13, 0, 4, .07), lands: (s) => { knock(s, 420, .24); s.noise({ from: 3000, time: .1, gain: .05 }); }, taps: (s) => knock(s, 900, .05) },
  'horjuva maljakko': { cue: (now, before) => (now.broken && !before.broken ? 'breaks' : now.landed > 0 && !(before.landed > 0) ? 'lands' : null), breaks: (s) => crash(s, .34), lands: (s) => { ting(s, 520, .12, 0, .3); knock(s, 440, .12); } },
  'lentoliskon luuranko': { turn: (s) => chatter(s, 820, .09, 0, 6, .07), pass: (s) => { whoosh(s, 260, .24, 0, .4); chatter(s, 1000, .06, .1, 3); } },
};
