// The upstairs lobby: the grand piano.
import { as, creak, either, knock, swings, thud, ting, whoosh } from './palette.js';

export default {
  'flyygelin kansi': { cue: either(as('fear', 'opens')), opens: (s) => creak(s, 130, .06, 0, .7), live: (s) => { whoosh(s, 180, .2, 0, .16); s.noise({ from: 420, to: 130, time: .2, gain: .44, wait: .08 }); thud(s, 70, .4, .08); for (const f of [65, 98, 139, 185, 233, 311]) s.tone({ from: f, time: 1.8, type: 'triangle', gain: .055, wait: .09 }); } },
  'metronomin paino': { cue: swings('a', 'tick'), tick: (s, d) => knock(s, d.h?.vx > 0 ? 820 : 620, .16) },
  'hyppivä nuotti': { cue: (now, before) => (now.squash > .05 && !(before.squash > .05) ? 'plays' : null), plays: (s) => { const from = [523, 587, 659, 784, 880][Math.floor(Math.random() * 5)]; s.tone({ from, time: .5, type: 'triangle', gain: .16 }); s.tone({ from: from * 2, time: .25, gain: .06 }); } },
  lautaset: { cue: either(as('warn')), warn: (s) => { for (let i = 0; i < 5; i++) ting(s, 2100 + i * 60, .02, i * .05, .1); }, live: (s) => { s.noise({ from: 7200, to: 4200, time: 1.1, narrow: .6, gain: .26 }); for (const f of [523, 811, 1190, 1720]) s.tone({ from: f, time: .5, gain: .035 }); } },
};
