// The fuse room.
import { crash, every, pop, ting, whoosh, zap } from './palette.js';

export default {
  irtojohto: { later: ['crackles', 'whips'], cue: (now, before) => (now.flat && !before.flat ? 'whips' : now.shake > .1 && !(before.shake > .1) ? 'crackles' : null), crackles: (s) => zap(s, .13, 0, 6), whips: (s) => { zap(s, .24, 0, 10); whoosh(s, 520, .16, 0, .25); } },
  'heiluva hehkulamppu': { later: ['hums'], cue: every(1, 'hums', (now) => !!now.on), hums: (s) => { for (const [f, gain] of [[100, .035], [200, .018], [300, .008]]) s.tone({ from: f, time: 2, type: 'triangle', gain: gain * .6, rise: 1, even: true }); } },
  'sinkoava sulake': { rattle: (s) => { for (let i = 0; i < 6; i++) ting(s, 2100 + i % 2 * 300, .045, i * .06, .08); }, fly: (s) => { pop(s, 240, .32); whoosh(s, 640, .16, .02); }, broken: (s) => crash(s, .2) },
  kipinäkaari: { cue: every(.45, 'jumps', (now) => !now.safe), jumps: (s) => zap(s, .12, 0, 4), pass: (s) => zap(s, .2, 0, 8) },
};
