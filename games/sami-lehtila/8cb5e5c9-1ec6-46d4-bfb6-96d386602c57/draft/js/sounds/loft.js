// The mancave: the water bed.
import { drip } from './palette.js';

export default {
  vesipatja: { later: ['slosh'], cue: (now, before) => (now.gone < before.gone - .5 || (now.press > .3 && !(before.press > .3)) ? 'slosh' : null), slosh: (s) => { for (const [w, f] of [[0, 260], [.24, 200], [.55, 240], [.9, 180]]) { s.noise({ from: f, to: f * 2.1, time: .3, narrow: 2, gain: .2 * (1 - w * .6), wait: w, rise: .1 }); drip(s, f * 1.7, .07, w + .1); } } },
};
