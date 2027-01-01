// The music of the walk home and of the ride up at the end of the game (home.js). Made as in music.js, which takes it in.
const hertz = (note) => 440 * 2 ** ((note - 69) / 12); // notes are midi numbers, 69 is a'

// Stroll: a whistled tune over a ukulele and a plucked bass, swung, in G as the fanfare of a clean room is. The two walk through a room
// in two bars, so that the fanfare of every room comes on the first beat of a bar, one whose chord it fits: every second one in CHORDS from the fourth on.
export const BEAT = 20 / 5.5 / 8;
const STRUM = 4; // the round begins with the last bar, a long note over the ukulele, which fades in before the two set off
/** Beats from the beginning of the round to the bar of the first room's fanfare, the fourth. */
export const TO_FANFARE = STRUM + 3 * 4;
const SWING = .14, BARS = 16; // how much later than halfway an off beat comes, in beats
const CHORDS = [ // the bass, the note it goes to in the middle of the bar, and what the ukulele strums
  [38, 45, [60, 64, 66, 69]], [43, 38, [62, 67, 71, 76]], [40, 47, [62, 64, 67, 71]], [48, 43, [64, 67, 71, 72]], // D9 G6 Em7 Cmaj7
  [38, 45, [60, 64, 66, 69]], [43, 38, [62, 67, 71, 76]], [40, 44, [62, 64, 68, 71]], [45, 40, [60, 64, 67, 69]], // D9 G6 E7 Am7
  [38, 45, [60, 64, 66, 69]], [48, 43, [64, 67, 71, 72]], [48, 43, [60, 63, 67, 69]], [47, 43, [62, 66, 67, 71]], // D9 Cmaj7 Cm6 Gmaj7
  [40, 44, [62, 64, 68, 71]], [45, 40, [60, 64, 67, 69]], [38, 45, [60, 64, 66, 69]], [43, 38, [62, 67, 71, 76]], // E7 Am7 D9 G6
];
// the whistle: [beat of the round, note, beats]
const WHISTLE = [
  [2, 74, .5], [2.5, 76, .5], [3, 78, 1], [4, 79, 1.5], [5.5, 83, .5], [6, 81, 1], [7, 79, 1], [8, 76, 2.5], [10.5, 74, .5], [11, 76, 1], [12, 79, 1.5], [13.5, 76, .5], [14, 74, 1], [15, 72, 1],
  [16, 74, 2.5], [18.5, 76, .5], [19, 78, 1], [20, 79, 1.5], [21.5, 83, .5], [22, 81, 1], [23, 83, 1], [24, 86, 1.5], [25.5, 83, .5], [26, 80, 2], [28, 81, 1.5], [29.5, 84, .5], [30, 83, 1], [31, 81, 1],
  [32, 78, 2], [34.5, 79, .5], [35, 81, 1], [36, 83, 1.5], [37.5, 84, .5], [38, 83, 1], [39, 79, 1], [40, 81, 1], [41, 79, 1], [42, 75, 2], [44, 74, 1.5], [45.5, 79, .5], [46, 83, 2],
  [48, 80, 1], [49, 83, 1], [50, 86, 1.5], [51.5, 83, .5], [52, 84, 1.5], [53.5, 81, .5], [54, 79, 1], [55, 76, 1], [56, 78, 1.5], [57.5, 81, .5], [58, 84, 1], [59, 81, 1], [60, 79, 2.5],
];
const STRUMS = [[0, .5], [1, 1], [1.5, .55], [2.5, .7], [3, 1], [3.5, .55]]; // beat of a bar, and how hard; those off the beat go upwards
function stroll(s) {
  const at = (beat) => ((beat + STRUM) % (BARS * 4) + (beat % 1 === .5 ? SWING : 0)) * BEAT;
  CHORDS.forEach(([root, then, chord], bar) => {
    const b = bar * 4;
    for (const [beat, note, gain] of [[0, root, .15], [2, then, .12], [3.5, then, .06]]) { s.tone({ from: hertz(note), time: .42, type: 'triangle', gain, wait: at(b + beat) }); s.tone({ from: hertz(note) * 2, time: .12, gain: gain * .4, wait: at(b + beat) }); }
    for (const [beat, hard] of STRUMS) (beat % 1 ? [...chord].reverse() : chord).forEach((note, i) => { const wait = at(b + beat) + i * .011; s.tone({ from: hertz(note), time: .3, type: 'triangle', gain: .03 * hard, wait }); s.tone({ from: hertz(note) * 2, time: .1, type: 'triangle', gain: .009 * hard, wait }); });
    for (const beat of [1, 3]) { s.noise({ from: 2300, to: 1700, time: .06, narrow: 2, gain: .05, wait: at(b + beat) }); s.tone({ from: 1500, to: 1150, time: .03, gain: .025, wait: at(b + beat) }); } // fingers snap
    for (let e = 0; e < 8; e++) s.noise({ from: 7500, time: .045, gain: e % 2 ? .011 : .006, wait: at(b + e / 2) });
  });
  // lips: each note slides up into its pitch, with a little air round it
  for (const [beat, note, long] of WHISTLE) {
    const f = hertz(note), wait = at(beat), time = long * BEAT;
    s.tone({ from: f * .955, to: f, time: .07, gain: .035, wait }); s.tone({ from: f, time: time + .16, gain: .06, wait: wait + .02, rise: .035 }); s.tone({ from: f * 1.006, time: time + .1, gain: .022, wait: wait + .1, rise: .08 });
    s.noise({ from: f, time: time * .8, narrow: 9, gain: .006, wait, rise: .03 });
  }
}
export default { stroll: { length: BARS * 4 * BEAT, play: stroll } };
