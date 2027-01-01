// The east bathroom.
import { as, bubbles, buzz, clang, drip, either, hiss, knock, squeak, squelch, thud } from './palette.js';

export default {
  'kuuma suihku': { live: (s) => { squeak(s, 900, .05, 0, 1); for (let i = 0; i < 3; i++) hiss(s, 3000, .13, i * .5, 1.4, .3); }, rest: (s) => { drip(s, 600, .1, .15); drip(s, 520, .08, .55); } },
  'kiemurteleva suihkuletku': { cue: either(as('awake')), awake: (s) => { clang(s, 700, .06, 0, .15); hiss(s, 2200, .1, .05, .4); }, live: (s) => { for (let i = 0; i < 3; i++) hiss(s, 3800, .17, i * .4, .9, .1); } },
  'ärhäkkä hiustenkuivaaja': { cue: either(as('near', 'starts')), starts: (s) => buzz(s, 90, .16, 0, .7, 260), live: (s) => { buzz(s, 240, .13, 0, .9, 270); hiss(s, 1500, .12, 0, 1, .2); }, rest: (s) => buzz(s, 220, .1, 0, .5, 70) },
  'hehkuva kiharrin': { pass: (s) => hiss(s, 5200, .1, 0, .4, .1), turn: (s) => (Math.random() < .25 ? knock(s, 1200, .06) : null) },
  'kiehuva kuumavesipullo': { cue: either(as('land')), live: (s) => { bubbles(s, 240, .12, 0, 5, .05); hiss(s, 2400, .2, .1, .7); }, land: (s) => { thud(s, 120, .24); squelch(s, 200, .12, .03); } },
};
