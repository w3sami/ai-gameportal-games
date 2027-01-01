// The cellar hall: the dog and its chain, and the iron gate.
// A link of the chain: short and high, the pitch tells how tight it is.
import { clang, creak, whoosh } from './palette.js';
const link = (s, from, gain, wait = 0) => { s.tone({ from, time: .06, type: 'triangle', gain, wait }); s.tone({ from: from * 2.7, time: .035, gain: gain * .5, wait }); s.noise({ from: from * 3, time: .03, narrow: 3, gain: gain * .5, wait }); };
const bark = (s, from, gain, wait = 0) => { s.tone({ from: from * 1.5, to: from * .7, time: .15, type: 'sawtooth', gain, wait }); s.noise({ from: from * 5, to: from * 2.5, time: .14, narrow: 1.2, gain: gain * 1.2, wait }); };
const iron = (s, from, gain, wait = 0) => { for (const [k, time, loud] of [[1, .7, 1], [1.52, .5, .6], [2.37, .3, .4], [3.6, .14, .25]]) s.tone({ from: from * k, time, type: k === 1 ? 'triangle' : 'sine', gain: gain * loud, wait }); };
export default {
  vahtikoira: {
    awake: (s) => { for (let i = 0; i < 5; i++) s.tone({ from: 78 + i % 2 * 8, to: 66, time: .1, type: 'sawtooth', gain: .16, wait: i * .085 }); link(s, 620, .08, .1); },
    tell: (s) => { for (let i = 0; i < 3; i++) s.tone({ from: 96 + i * 10, to: 80, time: .1, type: 'sawtooth', gain: .2, wait: i * .085 }); },
    // the links run out faster and higher the tighter it gets
    charge: (s) => { bark(s, 190, .3); bark(s, 210, .3, .22); for (let i = 0, wait = 0; i < 9; i++) { link(s, 520 * 1.11 ** i, .09 + i * .012, wait); wait += .075 - i * .005; } },
    daze: (s) => { iron(s, 330, .32); s.tone({ from: 1500, to: 900, time: .22, type: 'square', gain: .07 }); s.tone({ from: 880, to: 420, time: .3, gain: .28, wait: .08 }); s.noise({ from: 150, time: .16, gain: .45, wait: .36 }); for (let i = 0; i < 5; i++) link(s, 700 - i * 60, .08, .4 + i * .06); },
    back: (s) => { for (let i = 0; i < 6; i++) link(s, 480 + (i * 137) % 160, .05, i * .17); },
  },
  rautaportti: {
    warn: (s) => { for (let i = 0; i < 7; i++) link(s, 260 + (i * 83) % 110, .12, i * .09); },
    down: (s) => { s.tone({ from: 80, to: 42, time: .3, gain: .6 }); iron(s, 118, .4); iron(s, 171, .2, .03); s.noise({ from: 500, time: .12, gain: .4 }); },
    wind: (s) => { for (let i = 0; i < 8; i++) link(s, 210 + i * 9, .08, i * .1625); },
  },

  'heiluva lyhty': { turn: (s) => { creak(s, 420, .03, 0, .2); clang(s, 900, .02, .05, .12); }, pass: (s) => whoosh(s, 300, .1) },
  'koiran kirppu': { fly: (s) => s.tone({ from: 900, to: 2200, time: .06, gain: .06 }) },
};
