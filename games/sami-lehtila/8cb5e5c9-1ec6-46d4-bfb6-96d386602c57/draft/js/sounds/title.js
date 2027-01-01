// The sounds of the name of the game (logo.js), laid on its time in scenes.json. The choir at its beginning, the burp and the bar chimes of the falling star are recordings, files/scene-title-*.
// The letters and the beer: what comes up here does so in the order of the picture, so that each letter has its own note.
import { boing, clang, drip, knock, pop, some, thud, ting } from './palette.js';

const NOTES = [262, 294, 330, 392, 440, 523, 587]; // hertz: H A N G V E R, each higher than the one before
/** A letter lands: a cork's plop on its own note, and a little weight under it. */
const plop = (s, f, g = .3, w = 0) => { s.tone({ from: f, to: f * 2.4, time: .09, gain: g, wait: w, rise: .012 }); s.tone({ from: f * .5, to: f * .3, time: .11, type: 'triangle', gain: g * .7, wait: w }); s.noise({ from: f * 4, to: f * 1.6, time: .03, gain: g * .4, wait: w }); };
/** A letter as large as a mattress that throws him up: a spring that swings round its pitch, slower and wider the larger it is. */
const spring = (s, f, g, time) => { boing(s, f, g); for (let i = 0, n = Math.round(time / .07); i < n; i++) { const k = i / n, a = i % 2 ? 1.28 - k * .2 : .84 + k * .12, b = i % 2 ? .84 + k * .12 : 1.28 - k * .2; s.tone({ from: f * a * (1 + k * .7), to: f * b * (1 + k * .7), time: .085, gain: g * .9 * (1 - k) ** 1.3, wait: i * .07, rise: .015 }); } };
const leap = (s, f, g = .2) => { s.tone({ from: f, to: f * 2.1, time: .16, type: 'triangle', gain: g }); s.noise({ from: 700, to: 1900, time: .13, gain: g * .4 }); };

export default {
  kirjaimet: {
    ...Object.fromEntries(NOTES.map((f, i) => [`plop-${i + 1}`, (s) => plop(s, f)])),
    // a whole word at once: its letters a hair apart
    over: (s) => [392, 494, 587, 784].forEach((f, i) => plop(s, f, .2, i * .022)),
    the: (s) => [523, 659, 880].forEach((f, i) => plop(s, f, .22, i * .022)),
    head: (s) => { pop(s, 190, .4); s.tone({ from: 150, to: 330, time: .2, type: 'triangle', gain: .2, wait: .03, rise: .05 }); },
  },
  hypyt: {
    jump: (s) => leap(s, 250), hop: (s) => leap(s, 330), away: (s) => leap(s, 290),
    lands: (s) => { thud(s, 135, .3); knock(s, 300, .1); }, ground: (s) => { thud(s, 95, .45); },
    'boing-over': (s) => spring(s, 210, .36, .6), 'boing-the': (s) => spring(s, 160, .4, .75),
  },
  // THE comes down on the head: a hollow skull, and the stars that begin to go round it
  kopsahdus: { bonk: (s) => { knock(s, 390, .6); knock(s, 640, .25, .012); s.tone({ from: 300, to: 210, time: .2, type: 'triangle', gain: .4 }); clang(s, 520, .12, 0, .5); [2093, 2637, 2349, 3136, 2794].forEach((f, i) => ting(s, f, .05 * (1 - i * .12), .16 + i * .1, .35)); } },
  // as long as the bubbles rise in the letters: most of them about the middle of it
  kuplat: { bubbles: (s) => { for (let i = 0; i < 46; i++) { const k = (i + Math.random()) / 46; drip(s, some(150, 430), some(.06, .12) * Math.min(1, .4 + k * 3, (1 - k) * 3 + .25), .15 + k * 2.1); } s.noise({ from: 1100, to: 1700, time: 2.4, narrow: .8, gain: .012, rise: .5 }); } },
  // the sign to go on swells up over its size and back
  nappi: { bjoing: (s) => { s.tone({ from: 170, to: 620, time: .22, type: 'triangle', gain: .42, rise: .02 }); for (let i = 0; i < 8; i++) { const k = i / 8, up = i % 2 ? 1.22 : .86; s.tone({ from: 520 * up, to: 520 / up, time: .075, type: 'triangle', gain: .46 * (1 - k), wait: .2 + i * .058, rise: .01 }); } } },
};
