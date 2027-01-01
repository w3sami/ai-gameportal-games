// The potato cellar.
import { chomp, creak, flutter, some, squelch, thud, whoosh } from './palette.js';

export default {
  'kurkottava itu': { awake: (s) => { creak(s, 210, .06, 0, .5); }, snatch: (s) => { whoosh(s, 420, .28, 0, .16); s.noise({ from: 1500, to: 500, time: .05, gain: .22, wait: .1 }); }, limp: (s) => creak(s, 150, .04, 0, .5) },
  'vyöryvä jättiperuna': { warn: (s) => { thud(s, 80, .2); creak(s, 110, .06, .05, .4); }, roll: (s) => { for (let i = 0; i < 12; i++) thud(s, some(58, 78), .22 - i * .008, i * .11); }, fall: (s) => whoosh(s, 180, .2, 0, .4), mash: (s) => { thud(s, 60, .5); squelch(s, 170, .36); squelch(s, 230, .2, .1); }, grow: (s) => creak(s, 180, .035, 0, .5) },
  'heiluva sipuliletti': { turn: (s) => flutter(s, 3000, .05, 0, 4, .06), pass: (s) => flutter(s, 2500, .13, 0, 4, .05) },
  punajuurihai: { bulge: (s) => { for (let i = 0; i < 6; i++) s.noise({ from: some(180, 320), time: .12, narrow: 1.4, gain: .24, wait: i * .1 }); }, leap: (s) => { s.noise({ from: 260, to: 900, time: .25, gain: .4 }); chomp(s, 150, .4, .15); }, stuck: (s) => { thud(s, 85, .34); squelch(s, 200, .12, .05); } },
};
