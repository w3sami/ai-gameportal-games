// The east sewer.
import { as, bubbles, either, growl, hiss, splash, squelch, whoosh } from './palette.js';

export default {
  'vihreä liejuhirviö': { cue: either(as('awake')), awake: (s) => { bubbles(s, 120, .2, 0, 6, .1); growl(s, 58, .22, .1, .7); }, live: (s) => { whoosh(s, 220, .26, 0, .3); squelch(s, 170, .3, .1); }, rest: (s) => { splash(s, .14, 0, 420); } },
  'höyryputken suutin': { cue: either(as('warn', 'spits')), spits: (s) => { for (const w of [0, .15, .27]) hiss(s, 3300, .1, w, .1, .01); }, live: (s) => { hiss(s, 2200, .3, 0, 1.2, .03); hiss(s, 1400, .13, .4, 1, .2); } },
};
