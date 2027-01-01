// The sounds of his nap and the dream of the lift's lamp (nap.js, createNap), laid on its time in scenes.json. The snore, the switch and the tools are
// recordings (files/scene-nap-…, files/scene-mending-…). His steps, leaps and landings, the waterbed, the lamp, the burst, the start and the tools held up are told by the scene itself.
import { drip, flutter, pop, some, whoosh } from './palette.js';

/** A letter z: a soft buzz between the teeth that rises and thins out, f its pitch. */
const zed = (s, f, g) => {
  const k = f * some(.96, 1.04);
  for (const off of [1, 1.012]) s.tone({ from: k * off, to: k * 1.35 * off, time: .3, type: 'sawtooth', gain: g * .32, rise: .09 });
  s.noise({ from: 3600, to: 4600, time: .28, narrow: 2.2, gain: g * .5, rise: .09 });
};
/** His head goes to one side: the hair whips, and a letter flies off with a falling zip. */
const flung = (s, f) => {
  const k = f * some(.95, 1.05);
  whoosh(s, 900, .22, 0, .11); flutter(s, 1900, .1, .02, 2, .045);
  s.tone({ from: k * 1.9, to: k * .55, time: .24, type: 'sawtooth', gain: .1, wait: .04, rise: .015 }); s.noise({ from: 4800, to: 2200, time: .2, narrow: 2, gain: .13, wait: .04, rise: .015 });
};

export default {
  // the letters that rise from his head, by turns a lower and a higher one
  uni: { 'z-matala': (s) => zed(s, 150, .16), 'z-korkea': (s) => zed(s, 190, .14) },
  kuplat: {
    // three balls leave his ear as one
    korvasta: (s) => { pop(s, 310, .15); s.noise({ from: 420, to: 900, time: .4, narrow: 2.2, gain: .05, wait: .05, rise: .2 }); },
    // the first of them stops, small, and the second, a little larger and so lower
    'pysähtyy-1': (s) => drip(s, 780, .2),
    'pysähtyy-2': (s) => drip(s, 560, .24),
    // the third swells into the cloud: air that fills it, and a soft plop as it is full
    pilveksi: (s) => {
      const k = some(.96, 1.04);
      s.tone({ from: 170 * k, to: 390 * k, time: 1.05, gain: .13, rise: .45 }); s.tone({ from: 255 * k, to: 585 * k, time: 1.05, gain: .05, rise: .5 });
      s.noise({ from: 480, to: 1300, time: 1.05, narrow: 1.1, gain: .1, rise: .5 }); drip(s, 330, .13, 1.08);
    },
  },
  // the letters are shaken off, one a shake, and to each side by turns
  ravistus: { 'z-lentää-1': (s) => flung(s, 420), 'z-lentää-2': (s) => flung(s, 350) },
};
