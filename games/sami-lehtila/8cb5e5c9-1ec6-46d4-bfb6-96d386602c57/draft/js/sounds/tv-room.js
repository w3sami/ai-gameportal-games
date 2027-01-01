// The television room: what the programmes let out.
import { as, boing, clang, crash, either, every, flutter, pop, some, thud, ting, whoosh, zap } from './palette.js';

export default {
  televisio: { later: ['dies'], cue: (now, before) => (now.since >= 0 && !(before.since >= 0) ? 'dies' : null), dies: (s) => { s.tone({ from: 1900, to: 90, time: .35, gain: .16 }); zap(s, .2, .05, 8); crash(s, .12, .12); } },
  lumipyry: { cue: every(.9, 'blows', (now) => now.s > 0), blows: (s) => { const f = some(420, 900); s.noise({ from: f, to: f * some(.7, 1.5), time: 1.8, narrow: 2, gain: .16, rise: .6 }); } },
  koripallokori: { later: ['rings'], cue: (now, before) => (now.since >= 0 && !(before.since >= 0) ? 'rings' : null), rings: (s) => clang(s, 380, .3, 0, .6) },
  'sähkö johdossa': { turn: (s) => zap(s, .16), pass: (s) => zap(s, .2, 0, 8) },
  lumihiutale: { live: (s) => { ting(s, some(2300, 3300), .06, 0, .5); }, rest: (s) => ting(s, 2900, .03, 0, .2) },
  'karannut kaktus': { cue: either(as('touch', 'lands')), live: (s) => { crash(s, .12); boing(s, 180, .14, .05); }, lands: (s) => { thud(s, 130, .2); flutter(s, 3400, .06, 0, 2); }, rest: (s) => thud(s, 110, .22) },
  'poksuva popcorn': { cue: either((now, before) => (now.pop !== before.pop && now.pop > 0 && !(before.pop > 0) ? 'pops' : null)), pops: (s) => pop(s, 420, .22), live: (s) => pop(s, some(360, 620), .24) },
  jalkapallo: { cue: either(as('touch', 'bounces')), live: (s) => { thud(s, 150, .36); whoosh(s, 420, .14, .02); }, bounces: (s) => thud(s, 170, .24) },
  'korin verkko': { later: ['swish'], cue: (now, before) => (now.since >= 0 && !(before.since >= 0) ? 'swish' : null), swish: (s) => { flutter(s, 2300, .2, .06, 4, .05); [784, 988, 1319].forEach((from, i) => s.tone({ from, time: .3, type: 'triangle', gain: .12, wait: .2 + i * .08 })); } },
};
