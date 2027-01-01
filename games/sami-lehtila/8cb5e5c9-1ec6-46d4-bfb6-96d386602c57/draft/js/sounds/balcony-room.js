// The balcony room: the plants are hungry.
import { as, chew, chomp, creak, drip, either, flutter, growl, knock, pop, some, squelch, whoosh } from './palette.js';

/** A cork out of a bottle: a round tone that leaps up, and a little air after it. */
const plop = (s, f, g) => { const k = f * some(.93, 1.07); s.tone({ from: k, to: k * 3.6, time: .1, gain: g, rise: .008 }); s.tone({ from: k * .6, to: k * 1.2, time: .07, gain: g * .6 }); s.noise({ from: k * 6, to: k * 3, time: .05, narrow: 2, gain: g * .2, wait: .05 }); };

// The needles: the note that rises while the cactus loads ends at the pitch the needles then ring at in the wall.
let pitch = 132;
const riser = (s) => {
  pitch = 132 * some(.93, 1.07);
  // loudest and at `pitch` after .7 seconds, as the shot goes
  for (const [k, gain] of [[1, .2], [2, .09], [3, .04]]) s.tone({ from: pitch * k * .5, to: pitch * k * 1.19, time: .875, type: 'triangle', gain, rise: .7 });
  s.noise({ from: 500, to: 2400, time: .8, narrow: 2, gain: .05, rise: .64 });
};
/** Breath through a blowpipe. */
const blow = (s) => { const k = some(.92, 1.08); s.noise({ from: 1500 * k, to: 480 * k, time: .17, narrow: 1.4, gain: .3, rise: .012 }); s.noise({ from: 4200 * k, to: 1900 * k, time: .1, narrow: .9, gain: .14, rise: .008 }); s.tone({ from: 210 * k, to: 105 * k, time: .07, gain: .2 }); };
/** Bow-ow-ow-ouung: a knock, and what stuck swings to and fro until it only hums. */
const twang = (s) => {
  knock(s, 300, .22);
  for (let i = 0; i < 5; i++) for (const [k, gain, time] of [[1, .2, .15], [2, .12, .12], [3, .08, .09], [4, .05, .07]]) s.tone({ from: pitch * k * 1.08, to: pitch * k * .95, time, type: 'triangle', gain: gain * (1 - i * .15), rise: .03, wait: .01 + i * .1 });
  s.tone({ from: pitch, to: pitch * .94, time: .45, type: 'triangle', gain: .13, rise: .06, wait: .5 });
};

export default {
  'nälkäinen kärpäsloukku': { reach: 7, gape: (s) => { creak(s, 190, .04, 0, .4); squelch(s, 240, .08); }, rear: (s) => growl(s, 88, .1, 0, .3), snap: (s) => { whoosh(s, 420, .2, 0, .12); }, shut: (s) => chomp(s, 170, .42), chew: (s) => chew(s, 200, .13, .1, 5) },
  'piikikäs köynnös': { turn: (s) => flutter(s, 2600, .07, 0, 4, .08), pass: (s) => flutter(s, 3000, .14, 0, 4, .05) },
  'äkäinen kaktus': { reach: 8, cue: either(as('load'), as('shoots', 'shoot'), as('hits', 'hit')), live: (s) => pop(s, 330, .16), load: riser, shoot: blow, hit: twang },
  // `live` is the plop out of the box and `bite` the jaws, so that each can have a recording of its own
  'nälkäinen leijonankita': { reach: 5, cue: either(as('warn'), as('shut', 'bite')), warn: (s) => drip(s, 210, .07), live: (s) => plop(s, 170, .42), bite: (s) => chomp(s, 230, .2), rest: (s) => drip(s, 160, .05) },
};
