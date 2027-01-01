// The nursery: the toys.
import { as, boing, chatter, creak, either, knock, some, ting } from './palette.js';

export default {
  'vihainen pikkujuna': { cue: either(as('signal')), signal: (s) => { for (const w of [0, .28]) for (const k of [1, 1.26]) s.tone({ from: 880 * k, to: 860 * k, time: .22, type: 'triangle', gain: .1, wait: w, rise: .03 }); }, live: (s) => { for (let i = 0; i < 10; i++) s.noise({ from: i % 2 ? 700 : 480, to: 300, time: .06, gain: .16, wait: i * .1 }); } },
  'kalisevat tekohampaat': { turn: (s) => chatter(s, 1500, .09, 0, 6, .05) },
  'huojuva palikkatorni': { cue: either(as('warn')), warn: (s) => { creak(s, 320, .04); knock(s, 600, .07, .1); }, live: (s) => { for (let i = 0; i < 7; i++) knock(s, some(420, 900), .22, i * .055 + some(0, .03)); }, rest: (s) => chatter(s, 640, .1, 0, 4, .12) },
  vieteriukko: { cue: either(as('awake')), awake: (s) => [659, 784, 880, 784].forEach((from, i) => ting(s, from * 2, .05, i * .11, .2)), live: (s) => { knock(s, 520, .2); boing(s, 280, .28, .02); }, rest: (s) => { boing(s, 180, .1); knock(s, 420, .14, .3); } },
};
