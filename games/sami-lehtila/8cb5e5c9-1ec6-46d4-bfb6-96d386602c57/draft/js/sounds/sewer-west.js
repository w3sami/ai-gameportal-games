// The west sewer.
import { bubbles, buzz, chomp, either, every, growl, some, splash, squelch } from './palette.js';

export default {
  viemärikrokotiili: { boil: (s) => bubbles(s, 170, .2, 0, 9, .07), leap: (s) => { splash(s, .3, 0, 600); growl(s, 78, .24, .03, .4); chomp(s, 130, .4, .3); }, gone: (s) => splash(s, .26, 0, 450) },
  limaläjä: { cue: (now, before) => (now.squash > .05 && !(before.squash > .05) ? 'slaps' : null), slaps: (s) => squelch(s, 190, .14), pass: (s) => squelch(s, 230, .2) },
  'lihava kärpänen': { cue: either(every(.9, 'hums')), hums: (s) => buzz(s, 105, .06, 0, 1.1, some(98, 116)), pass: (s) => buzz(s, 135, .15, 0, .4, 96) },
};
