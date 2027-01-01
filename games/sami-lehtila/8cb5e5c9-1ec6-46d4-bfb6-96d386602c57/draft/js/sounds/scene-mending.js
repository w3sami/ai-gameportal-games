// The sounds of mending the lift (createMending, race.js), laid on its time in scenes.json. The scene itself tells the hop onto the rail and down,
// the three times the wire sparks, and the mains (`power-on`), whose bell and ta-daa ring over the last second. So what is here is short and lies between them.
// The tools and the lamp in his hands are recordings, files/scene-mending-*.
import { clang, creak, some, ting, whoosh } from './palette.js';

export default {
  'työkalut': {
    // the wrench and the screwdriver spring up over the car, .2 s, and glint; the recording clinks as they are there
    'nousevat': (s) => { whoosh(s, 620, .13, 0, .2); ting(s, 2349, .06, .2, .4); },
    // two irons against each other, in place of the recording
    'vara-kilahtavat': (s) => { for (const [i, f] of [1175, 988, 1319, 1047].entries()) clang(s, f, .1 * (1 - i * .12), i * some(.13, .17), .16); },
  },
  // the glass turns in its thread, three short turns of the hand: in place of the recording
  lamppu: { 'vara-kiertyy': (s) => { for (let i = 0; i < 3; i++) creak(s, 880 + i * 90, .15, i * some(.4, .46), .2); } },
  // the motor on the roof gets its current: a low hum that rises to its note and dies away under the bell
  hissi: { 'herää': (s) => { const k = some(.97, 1.03); for (const [f, type, gain] of [[1, 'sawtooth', .09], [1.01, 'sawtooth', .06], [2, 'triangle', .16]]) { s.tone({ from: 52 * f * k, to: 98 * f * k, time: .4, type, gain, rise: .25 }); s.tone({ from: 98 * f * k, to: 92 * f * k, time: .7, type, gain, wait: .28, rise: .12 }); } } },
};
