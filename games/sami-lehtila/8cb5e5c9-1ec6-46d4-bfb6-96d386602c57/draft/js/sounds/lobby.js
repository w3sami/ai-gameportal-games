// The lobby: the knight's iron suit and halberd, and the moose.
// Thick plate struck: a dull knock and low overtones out of tune with each other, the
// high ones gone first. Pitches stay put, since a sliding one sounds like a ray gun.
import { as, creak, drip, either, hiss, knock } from './palette.js';
const clank = (s, from, gain, wait = 0) => {
  s.noise({ from: from * 2.2, time: .05, narrow: 1.2, gain: gain * .7, wait });
  for (const [k, time, loud] of [[1, .34, 1], [1.58, .24, .6], [2.31, .15, .38], [3.42, .08, .2]]) s.tone({ from: from * k, time, type: k === 1 ? 'triangle' : 'sine', gain: gain * loud, wait });
};
const rattle = (s, n, gain, wait = 0) => { for (let i = 0; i < n; i++) clank(s, 170 + (i * 97) % 190, gain * (1 - i / n), wait + i * .065 + (i % 3) * .014); };
export default {
  'ritarin hilpari': {
    awake: (s) => clank(s, 230, .12),
    raise: (s) => { rattle(s, 4, .2); clank(s, 150, .22, .3); },
    swing: (s) => s.noise({ from: 260, to: 700, time: .16, gain: .4 }),
    hit: (s) => { s.tone({ from: 90, to: 48, time: .24, gain: .6 }); clank(s, 125, .5); clank(s, 188, .3, .03); rattle(s, 6, .2, .12); },
    tug: (s) => { s.noise({ from: 190, time: .18, narrow: 3, gain: .2 }); rattle(s, 3, .16, .04); },
    lift: (s) => { clank(s, 210, .24); rattle(s, 3, .12, .3); },
  },
  'hirven sarvi': {
    warn: (s) => { for (const wait of [0, .3]) s.noise({ from: 420, to: 180, time: .22, narrow: 1.5, gain: .4, wait }); },
    fly: (s) => { for (let i = 0; i < 6; i++) s.noise({ from: 500, to: 1100, time: .16, narrow: 2, gain: .3 - i * .035, wait: i * .2 }); },
  },

  'vihainen käki': { cue: either(as('warn')), warn: (s) => { knock(s, 700, .12); creak(s, 420, .04, .05, .15); }, live: (s) => { s.tone({ from: 740, time: .16, gain: .24, rise: .02 }); s.tone({ from: 587, time: .28, gain: .24, wait: .22, rise: .02 }); }, rest: (s) => knock(s, 480, .16) },
  'kuuma steariini': { live: (s) => drip(s, 520, .1), rest: (s) => hiss(s, 4200, .07, 0, .3) },
};
