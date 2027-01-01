// The junction of the sewer.
import { chatter, chomp, growl, splash } from './palette.js';

export default {
  'ammottava krokotiili': { cue: (now, before) => (now.clapped > 0 && !(before.clapped > 0) ? 'claps' : now.shake > 0 && !(before.shake > 0) ? 'growls' : null), claps: (s) => { chomp(s, 125, .42); splash(s, .1, .04, 600); }, growls: (s) => growl(s, 72, .12, 0, .5) },
  'toinen krokotiili': { cue: (now, before) => (now.clapped > 0 && !(before.clapped > 0) ? 'claps' : now.shake > 0 && !(before.shake > 0) ? 'growls' : null), claps: (s) => { chomp(s, 142, .42); splash(s, .1, .04, 600); }, growls: (s) => growl(s, 82, .12, 0, .5) },
  jojohämähäkki: { drop: (s) => s.tone({ from: 900, to: 380, time: .3, gain: .08 }), snap: (s) => chomp(s, 300, .32), climb: (s) => chatter(s, 1500, .045, 0, 7, .08) },
  'toinen hämähäkki': { drop: (s) => s.tone({ from: 900, to: 380, time: .3, gain: .08 }), snap: (s) => chomp(s, 300, .32), climb: (s) => chatter(s, 1500, .045, 0, 7, .08) },
};
