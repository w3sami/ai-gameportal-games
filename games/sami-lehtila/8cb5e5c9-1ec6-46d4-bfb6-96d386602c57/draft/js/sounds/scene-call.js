// The sounds of calling his wife at the door (createCall, race.js), laid on its time in scenes.json. The voices are recordings; the foot, the leap and
// the landing are told by the scene itself. It is seen at every door of the race, so these are short, under the voices, and a little different each time.
import { flutter, pop, some, ting, whoosh } from './palette.js';

// Her shout has won the room (Sami 31.12.2026): brass in C major, two voices a hair apart. The overtones come in a little after the note and die before it, as in a real horn
const horn = (s, f, g, w, time) => { for (const off of [.997, 1.003]) for (let n = 1; n <= 7; n++) s.tone({ from: f * off * n * .97, to: f * off * n, time: .05, gain: g / n ** 1.1, wait: w, rise: .01 + n * .002, even: true }), s.tone({ from: f * off * n, time: time - .03 * n, gain: g / n ** 1.1, wait: w + .035, rise: .02 }); };
const C = 523, E = 659, G = 784, HIGH = 1047;

export default {
  voitto: {
    // ta-ta-ta-daa, up the chord, and the last one is a whole chord with a glitter on it
    fanfaari: (s) => { [[G / 2, 0], [C, .1], [E, .2]].forEach(([f, w]) => horn(s, f, .075, w, .11)); for (const [f, g] of [[G, .075], [E, .045], [C, .045]]) horn(s, f, g, .31, .62); [HIGH * 2, E * 4, G * 4].forEach((f, i) => ting(s, f, .035, .36 + i * .06, .35)); },
    // only ta-daa
    'vara-lyhyt': (s) => { horn(s, G / 2, .08, 0, .1); for (const [f, g] of [[C, .075], [E, .05], [G, .05]]) horn(s, f, g, .11, .45); },
    // an old arcade machine: a quick run up the chord and a trembling top
    'vara-kolikkopeli': (s) => { [C, E, G, HIGH, E * 2, G * 2].forEach((from, i) => s.tone({ from, time: .09, type: 'square', gain: .14, wait: i * .055 })); for (let i = 0; i < 6; i++) s.tone({ from: i % 2 ? G * 2 : HIGH * 2, time: .08, type: 'square', gain: .12 * (1 - i / 8), wait: .33 + i * .06 }); },
  },
  kupla: {
    // the jagged bubble springs out of his mouth
    'pamahtaa': (s) => { pop(s, 260, .24); flutter(s, 2600, .07, .03, 2, .05); },
    // it swells into hers and gets its red edge: two notes that grate on each other, and rise
    'muuttuu': (s) => { const k = some(.95, 1.05); for (const [f, gain] of [[196, .09], [277, .07]]) s.tone({ from: f * k, to: f * k * 1.5, time: .16, type: 'sawtooth', gain, rise: .02 }); s.noise({ from: 700, to: 2600, time: .14, narrow: .9, gain: .14, rise: .03 }); },
    // it shrinks away
    'kutistuu': (s) => { const k = some(.95, 1.05); s.tone({ from: 620 * k, to: 190 * k, time: .13, type: 'triangle', gain: .15, rise: .02 }); pop(s, 420, .09, .12); },
  },
  // the five waves of her shout, .11 s apart as they are drawn, farther and quieter
  huuto: { aallot: (s) => { for (let i = 0; i < 5; i++) whoosh(s, 520 - i * 50, .13 * (1 - i * .15), i * .11, .2); } },
};
