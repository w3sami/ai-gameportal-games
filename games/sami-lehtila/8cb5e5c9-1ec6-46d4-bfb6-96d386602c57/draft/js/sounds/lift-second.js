// The lift's hall on the second floor: the winch.
import { as, clang, creak, either, every, scrape, thud, whoosh } from './palette.js';

export default {
  vastapaino: { cue: either(as('warn')), warn: (s) => creak(s, 170, .06, 0, .35), live: (s) => { s.noise({ from: 190, to: 320, time: .4, narrow: 1.5, gain: .24, rise: .1 }); scrape(s, 700, .1, 0, .35); }, rest: (s) => { thud(s, 62, .46); clang(s, 105, .26, 0, .6); } },
  'karannut hammasratas': { cue: every(1.1, 'grinds'), grinds: (s) => { for (let i = 0; i < 5; i++) clang(s, 480 + i % 2 * 60, .035, i * .2, .07); } },
  'irronnut vaijeri': { cue: either(as('warn')), warn: (s) => creak(s, 520, .05, 0, .3), live: (s) => { whoosh(s, 700, .3, 0, .2); s.tone({ from: 420, to: 180, time: .5, type: 'triangle', gain: .1 }); s.noise({ from: 4000, to: 1600, time: .06, gain: .3, wait: .14 }); } },
  'kärrynpyöriä heittävä jakoavain': { cue: (now, before) => (now.thump < before.thump ? 'clanks' : null), clanks: (s) => clang(s, 440, .15, 0, .25) },
};
