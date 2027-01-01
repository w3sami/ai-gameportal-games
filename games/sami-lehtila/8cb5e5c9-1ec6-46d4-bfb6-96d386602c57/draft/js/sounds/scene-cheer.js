// The sounds of his dance when the last piece is taken (nap.js, createCheer), laid on its time in scenes.json. The knock of each move is the common `dance`,
// and the fanfare `clean` rings over the first second, so what is here is a tune in a key that goes with it, and cloth and air. The instruments and his shout are recordings, files/scene-cheer-*.
import { flutter, knock, some, thud, whoosh } from './palette.js';

/** The sleeve of his bathrobe: the air of the arm, and the cloth that snaps as it stops. */
const sleeve = (s, f, g) => { whoosh(s, f, g, 0, .15); s.noise({ from: f * 2.6, to: f * 1.5, time: .05, narrow: 1.1, gain: g * .8, wait: some(.095, .115) }); };

// A note for each of the four first moves, high as the arm goes up and low as it comes down, and the whole falling: E, C, D and A go with the C major of the fanfare.
// Each is a recording of its own on cellos, from where the bow takes the string
const cello = (n) => (s) => s.file(`scene-cheer-sello-${n}.mp3`, { gain: .85, reverb: .12, tail: .5 });

export default {
  // as the arm goes up, down, up and down
  sello: Object.fromEntries([1, 2, 3, 4].map((n) => [`nuotti-${n}`, cello(n)])),
  // the arm up at the sky, and down across the hip
  hiha: { 'ylös': (s) => sleeve(s, 820, .12), alas: (s) => sleeve(s, 560, .12) },
  // a hand to his head, the other out, and the hip to the side: the skirt of the robe swings after it
  hattu: { asento: (s) => { sleeve(s, 640, .15); flutter(s, 1100, .1, .12, 3, .09); } },
  spagaatti: {
    // the legs go apart and he drops
    putoaa: (s) => { s.tone({ from: 620, to: 190, time: .17, type: 'triangle', gain: .13, rise: .02 }); whoosh(s, 520, .16, 0, .17); },
    // his seat and both heels on the floor, and the robe comes down round him
    'tömähtää': (s) => { thud(s, 120, .42); knock(s, 250, .14, .012); knock(s, 280, .11, .035); flutter(s, 900, .1, .07, 3, .08); },
  },
};
