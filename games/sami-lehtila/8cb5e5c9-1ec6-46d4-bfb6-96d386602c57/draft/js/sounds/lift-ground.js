// The sounds of the lift's hall on the ground floor.
import { as, chatter, chew, chomp, creak, either, knock, moan, whoosh } from './palette.js';

/** Wood on wood: a short knock with its overtone and the snap of the hit. fast: 0..1, how hard. */
function click(s, { wait, high, fast }) {
  const gain = .08 + fast * .14;
  s.tone({ from: high * 1.2, to: high, time: .05, type: 'triangle', gain, wait });
  s.tone({ from: high * 2.7, to: high * 2.5, time: .022, gain: gain * .45, wait });
  s.noise({ from: high * 5, to: high * 3, time: .014, narrow: 1.5, gain: gain * .6, wait });
}
const TRY = [300, 390, 500].map((high, i) => ({ wait: i * .15, high, fast: .6 })); // before the pole has turned

export default {
  // the carved pole's pieces rattle over their notches, a span of time at once (clatterAt)
  pole: {
    cue: (now, before) => (now.n !== before.n && now.clicks.length ? 'rattle' : null),
    rattle: (s, { h }) => (h?.clicks ?? TRY).forEach((q) => click(s, q)),
  },

  'nälkäinen matkalaukku': { cue: either(as('awake')), awake: (s) => creak(s, 210, .06), live: (s) => { creak(s, 300, .05, 0, .12); chomp(s, 150, .4, .1); }, rest: (s) => chew(s, 210, .1, .1) },
  'nälkäinen käsilaukku': { cue: either(as('awake')), awake: (s) => creak(s, 380, .05, 0, .2), live: (s) => chomp(s, 260, .3, .1), rest: (s) => chew(s, 330, .07, .1) },
  erakkorapu: { cue: either(as('warn'), as('snap'), as('land')), warn: (s) => chatter(s, 1300, .08, 0, 4, .05), snap: (s) => { knock(s, 1500, .2); knock(s, 1100, .2, .05); }, live: (s) => { knock(s, 1500, .16); whoosh(s, 500, .1); }, land: (s) => chatter(s, 800, .12, 0, 3, .04) },
  'kotiin pomppiva kookospähkinä': { cue: either(as('land')), land: (s) => { knock(s, 340, .28); knock(s, 520, .1, .03); }, live: (s) => { knock(s, 300, .26); whoosh(s, 340, .12, .03); } },
  'lentävä naamio': { turn: (s) => { moan(s, 98, .1, 0, .7); chatter(s, 620, .06, .1, 3, .09); }, pass: (s) => moan(s, 132, .1, 0, .4) },
};
