// The music of the loft, one tune for each mood that has one. Made as in music.js, which takes them in.
const hertz = (note) => 440 * 2 ** ((note - 69) / 12); // notes are midi numbers, 69 is a'
const BARS = 8;

// Chill: a slow electric piano over a soft beat, 72 beats a minute, in E flat. The off beats come late.
const SLOW = 60 / 72, LATE = .06;
const DREAM = [ // the bass and the chord of each bar
  [39, [58, 62, 65, 67]], [39, [58, 62, 65, 67]], [36, [58, 63, 65, 67]], [36, [55, 58, 63, 65]], // Ebmaj9, Cm11
  [44, [55, 60, 63, 70]], [44, [55, 60, 63, 70]], [41, [56, 60, 63, 67]], [46, [56, 60, 62, 67]], // Abmaj9, Fm9 Bb13
];
// a flute-like voice with much room round it: [beat of the round, note, beats]
const HUM = [[2, 74, 1.5], [3.5, 70, 2], [9, 72, 1], [10, 75, 1.5], [11.5, 70, 2.5], [17, 79, 1.5], [18.5, 77, .5], [19, 75, 2], [22, 72, 2], [25, 72, .5], [25.5, 75, 1.5], [28, 74, 1], [29, 70, 2]];
function chill(s) {
  const at = (beat) => beat * SLOW + (beat % 1 === .5 ? LATE : 0);
  DREAM.forEach(([bass, chord], bar) => {
    const b = bar * 4;
    for (const [beat, long, gain] of [[0, 2, .13], [2.5, 1.2, .09]]) s.tone({ from: hertz(bass), time: long * SLOW, type: 'triangle', gain, wait: at(b + beat) });
    // the piano: rolled from below, and once more softly
    for (const [beat, gain] of [[0, .04], [2.5, .022]]) chord.forEach((note, i) => { const wait = at(b + beat) + i * .03; s.tone({ from: hertz(note), time: 2, type: 'triangle', gain, wait }); s.tone({ from: hertz(note) * 2.003, time: 1.1, gain: gain * .3, wait }); });
    for (const beat of [0, 2.5]) s.tone({ from: 105, to: 45, time: .2, gain: .14, wait: at(b + beat) });
    for (const beat of [1, 3]) s.noise({ from: 1700, to: 1100, time: .16, narrow: .8, gain: .022, wait: at(b + beat) });
    for (let e = 0; e < 8; e++) s.noise({ from: 6500, time: .05, gain: e % 2 ? .004 : .007, wait: at(b + e / 2) });
  });
  for (const [beat, note, long] of HUM) { s.tone({ from: hertz(note), time: long * SLOW + .7, gain: .06, wait: at(beat) }); s.tone({ from: hertz(note), time: long * SLOW + .5, gain: .018, wait: at(beat) + SLOW * .75 }); } // and its echo
}

// Disco: 120 beats a minute in D minor, the beat of the loudspeaker's cones (furniture/loft.js)
const FAST = .5;
const FLOOR = [ // the bass and the strings of each bar
  [38, [65, 69, 72, 76]], [43, [65, 69, 71, 76]], [38, [65, 69, 72, 76]], [43, [65, 69, 71, 74]], // Dm9 G13
  [46, [65, 69, 70, 74]], [36, [64, 67, 70, 74]], [41, [65, 69, 72, 76]], [45, [64, 67, 70, 73]], // Bbmaj7 C9 Fmaj7 A7
];
const STABS = [.5, 1.75, 2.5]; // beats of a bar
const RIFF = [[0, 81, .5], [.75, 79, .5], [1.5, 77, .5], [2, 74, 1], [6, 72, .5], [6.5, 74, .5], [7, 77, .75], [8, 81, .5], [8.75, 79, .5], [9.5, 77, .5], [10, 79, 1.5], [14, 77, .5], [14.5, 74, 1],
  [16, 77, .5], [16.75, 77, .5], [17.5, 74, 1], [20, 79, .5], [20.75, 79, .5], [21.5, 76, 1], [24, 81, .5], [24.75, 81, .5], [25.5, 77, 1], [28, 79, .5], [28.75, 76, .5], [29.5, 73, .5], [30, 76, 1.25]];
function disco(s) {
  FLOOR.forEach(([bass, chord], bar) => {
    const at = (beat) => (bar * 4 + beat) * FAST;
    for (let beat = 0; beat < 4; beat++) {
      s.tone({ from: 150, to: 42, time: .2, gain: .26, wait: at(beat) });
      if (beat % 2) { s.noise({ from: 1500, to: 1200, time: .13, narrow: .9, gain: .06, wait: at(beat) }); s.noise({ from: 1700, time: .05, narrow: .9, gain: .035, wait: at(beat) + .018 }); } // a clap
      s.noise({ from: 8000, time: .13, gain: .026, wait: at(beat + .5) }); for (const q of [0, .25, .75]) s.noise({ from: 9000, time: .035, gain: .009, wait: at(beat + q) }); // the hats
      // the bass hops an octave
      for (const [q, note] of [[0, bass], [.5, bass + 12]]) { s.tone({ from: hertz(note), time: .24, type: 'triangle', gain: .15, wait: at(beat + q) }); s.tone({ from: hertz(note), time: .12, type: 'sawtooth', gain: .025, wait: at(beat + q) }); }
    }
    for (const beat of STABS) for (const note of chord) s.tone({ from: hertz(note), time: .2, type: 'sawtooth', gain: .014, wait: at(beat) });
    for (const note of chord.slice(1)) s.tone({ from: hertz(note + 12), time: 1.9, gain: .012, wait: at(0) }); // the strings
  });
  for (const [beat, note, long] of RIFF) { s.tone({ from: hertz(note), time: long * FAST + .18, type: 'triangle', gain: .06, wait: beat * FAST }); s.tone({ from: hertz(note) * 1.006, time: long * FAST + .12, type: 'square', gain: .01, wait: beat * FAST }); }
}
export default { chill: { length: BARS * 4 * SLOW, play: chill }, disco: { length: BARS * 4 * FAST, play: disco } };
