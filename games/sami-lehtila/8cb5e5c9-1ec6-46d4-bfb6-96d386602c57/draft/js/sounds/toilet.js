// The toilet of the ground floor.
import { bubbles, drip, flutter, pop, splash, squeak, squelch, thud, whoosh } from './palette.js';

export default {
  'kylpyankka putkissa': { peek: (s) => { bubbles(s, 320, .1, 0, 4, .06); squeak(s, 760, .07, .15, 1); }, jet: (s) => { splash(s, .22); squeak(s, 980, .12, .03, 2); }, swim: (s) => drip(s, 420, .1) },
  'vihainen imukuppi': { cue: (now, before) => (now.f === 0 && before.f > 0 ? 'lands' : now.f > 0 && before.f === 0 ? 'leaves' : null), lands: (s) => { squelch(s, 210, .2); thud(s, 140, .14); }, leaves: (s) => pop(s, 190, .32) },
  'heiluva vessaharja': { pass: (s) => whoosh(s, 520, .18), turn: (s) => drip(s, 700, .05) },
  'jojoava paperirulla': { turn: (s) => flutter(s, 1900, .07, 0, 5, .045), pass: (s) => flutter(s, 2300, .1, 0, 3, .04) },
};
