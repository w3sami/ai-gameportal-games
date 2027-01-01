// The sounds of Viljo combing his hair (chores.js, hair), laid on its time in scenes.json. The strokes of the comb are recordings; the game itself plays his hops, the comb taken and the ta-daa.
import { boing, flutter, pop, some } from './palette.js';

/** The tuft is on end again: a small spring, and the air in the hair. f: its pitch, g: how loud. */
const springs = (s, f, g) => { pop(s, f * .7, g * .5); boing(s, f, g, .02); flutter(s, 2600, g * .35, .01, 3, .05); };

export default {
  hiukset: {
    // the comb has let go of it
    ponnahtaa: (s) => springs(s, some(380, 430), .3),
    // at the end, as he lands: lower and louder, for all the work was for nothing
    'ponnahtaa lopuksi': (s) => springs(s, 290, .38),
  },
};
