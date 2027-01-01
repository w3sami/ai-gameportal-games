// The music of the game: tunes that go round without a seam, by name. `length` is
// one round in seconds, and `play` writes it with s.tone and s.noise (README.md
// here). playMusic in ../audio.js plays them.
import LOFT from './loft-music.js';
import HOME from './home-music.js';

const EIGHTH = .27, BARS = 8;
const hertz = (note) => 440 * 2 ** ((note - 69) / 12); // notes are midi numbers, 69 is a'

// The lift: a slow bossa nova in F. A bar for each chord: its bass note, the
// fifth below or above it, and what the guitar plucks.
const CHORDS = [
  [41, 48, [57, 60, 64]], [41, 48, [57, 60, 62]], [43, 38, [58, 62, 65]], [36, 43, [58, 62, 64]], // F F6 Gm7 C9
  [45, 40, [55, 60, 64]], [38, 45, [54, 60, 64]], [43, 38, [58, 62, 65]], [36, 43, [58, 62, 64]], // Am7 D9 Gm7 C9
];
// the vibraphone: [eighth of the round, note, how many eighths it rings]
const MELODY = [
  [0, 72, 3], [3, 69, 3], [6, 67, 2], [8, 69, 6], [15, 69, 1],
  [16, 70, 3], [19, 67, 3], [22, 65, 2], [24, 67, 6], [31, 67, 1],
  [32, 72, 3], [35, 76, 3], [38, 74, 2], [40, 72, 3], [43, 69, 2], [45, 66, 3],
  [48, 70, 2], [50, 69, 2], [52, 67, 2], [54, 74, 2], [56, 67, 3], [59, 70, 4],
];
const CLAVE = [0, 3, 6, 10, 13]; // eighths of two bars
function lift(s) {
  const at = (eighth) => eighth * EIGHTH;
  CHORDS.forEach(([root, fifth, notes], bar) => {
    for (const [e, note, long] of [[0, root, 3], [3, fifth, 1], [4, fifth, 3], [7, root, 1]]) s.tone({ from: hertz(note), time: long * EIGHTH + .15, type: 'triangle', gain: .1, wait: at(bar * 8 + e) });
    for (const e of CLAVE) if (Math.floor(e / 8) === bar % 2) {
      const wait = at(bar * 8 + e % 8);
      notes.forEach((note, i) => s.tone({ from: hertz(note), time: .6, type: 'triangle', gain: .028, wait: wait + i * .012 }));
      s.tone({ from: 1700, to: 1500, time: .035, gain: .025, wait }); // a stick on the rim
    }
    for (let e = 0; e < 8; e++) s.noise({ from: 7000, time: .05, gain: e % 2 ? .012 : .006, wait: at(bar * 8 + e) }); // a shaker
  });
  for (const [e, note, long] of MELODY) for (const [k, gain, ring] of [[1, .075, 1], [4, .012, .3]]) s.tone({ from: hertz(note) * k, time: (long * EIGHTH + .7) * ring, gain, wait: at(e) });
}
export default { ...LOFT, ...HOME, lift: { length: BARS * 8 * EIGHTH, play: lift } };
