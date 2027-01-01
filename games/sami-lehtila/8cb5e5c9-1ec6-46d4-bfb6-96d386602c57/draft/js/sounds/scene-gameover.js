// The sounds of the end of a game (gameover.js), laid on its time in scenes.json. The four notes of the common `over` ring while he still lies there,
// so the lives go down a scale of the same key and he after them. The head comes down with the common sound title/kopsahdus/bonk.
import { flutter, knock, some, thud, ting, whoosh } from './palette.js';

const NOTES = [1047, 932, 784, 698, 622, 523, 466, 392, 349, 311]; // hertz: one for each life, in the order they go
/** A life lets go of the row and drops, turning over: a small plop on its note that sinks away. The low ones are made louder, for the ear hears them less. */
const drops = (s, f) => { const g = f < 500 ? 1.3 : 1; s.tone({ from: f, to: f * 1.25, time: .05, type: 'triangle', gain: .16 * g, rise: .006 }); s.tone({ from: f * 1.2, to: f * .5, time: some(.2, .24), type: 'triangle', gain: .15 * g, wait: .045, rise: .02 }); s.noise({ from: f * 3, to: f * 1.4, time: .03, gain: .05 }); };
/** Something falls and turns over as it goes: the note sinks faster and faster, and swings a little with each turn. */
const sinks = (s, from, to, time, g) => {
  const n = 8, at = (k) => from * (to / from) ** (k * k), v = some(.96, 1.04);
  for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, up = i % 2 ? 1.07 : .95; s.tone({ from: at(a) * up * v, to: at(b) * (2 - up) * v, time: time / n + .05, type: 'triangle', gain: g * (1 - a * .55), wait: a * time, rise: .018 }); }
};

// The music under it all (Sami 31.12.2026), 4.2 s from the moment he falls, in C minor as the notes above. Its beat is that of the common `over`, whose four notes are its tune
// in the game: a bass that goes down a step at a time under soft broken chords, and a last low chord that is left ringing in the dark after he has gone.
const BEAT = .56, FIRST = .5, OVER = 4.2, hertz = (note) => 440 * 2 ** ((note - 69) / 12); // notes are midi numbers
const LAMENT = [[48, [63, 67, 72]], [46, [63, 67, 70]], [44, [60, 63, 67]], [43, [58, 62, 65]]]; // Cm Eb/Bb Ab Gm7, a beat each. The last chord comes right after them, as he is about to go: Sami took out the run between (31.12.2026)
const LAST = [36, [55, 60, 63, 67]], END = FIRST + LAMENT.length * BEAT; // Cm
/** A soft bar struck: the note, and a glint of its overtone. */
const bar = (s, note, wait, time, gain) => { s.tone({ from: hertz(note), time, gain, wait, rise: .012 }); s.tone({ from: hertz(note) * 4, time: time * .25, gain: gain * .14, wait }); };
const bass = (s, note, wait, time, gain) => { s.tone({ from: hertz(note), time, type: 'triangle', gain, wait, rise: .015 }); s.tone({ from: hertz(note) * 2, time: time * .7, type: 'triangle', gain: gain * .4, wait, rise: .015 }); };
const lament = (s) => {
  for (const n of [48, 55, 63]) s.tone({ from: hertz(n), time: .8, type: 'triangle', gain: .05, rise: .4 }); // it swells up as he falls
  LAMENT.forEach(([low, chord], i) => { const at = FIRST + i * BEAT; bass(s, low, at, .62, .15); [chord[0], chord[2], chord[1], chord[2]].forEach((n, k) => bar(s, n, at + k * BEAT / 4, .5, k ? .045 : .06)); });
  bass(s, LAST[0], END, OVER - END, .19); LAST[1].forEach((n, i) => bar(s, n, END + i * .035, OVER - END - i * .035, .06));
};
/** Another: a musical box that runs down, each note later than the one before. */
const box = (s) => {
  const tune = [84, 79, 75, 82, 79, 75, 80, 75, 72, 79, 74, 70, 72]; let at = .1;
  tune.forEach((n, i) => { const last = i === tune.length - 1; bar(s, n, at, last ? OVER - at : .7, .1); if (i % 3 === 0) bar(s, n - 12, at, last ? OVER - at : .9, .07); at += .19 + .018 * i; });
};

export default {
  musiikki: { 'laskeva molli': lament, 'vara-soittorasia': box },
  // the dark closes round him in half a second, and is shut
  pimeys: { sulkeutuu: (s) => { s.noise({ from: 900, to: 170, time: .5, narrow: 1.1, gain: .2, rise: .3 }); s.tone({ from: 150, to: 62, time: .5, gain: .16, rise: .3 }); thud(s, 78, .2, .47); } },
  'pää': {
    // it comes in from above, .35 s
    putoaa: (s) => { s.tone({ from: 880, to: 330, time: .36, type: 'triangle', gain: .13, rise: .1 }); whoosh(s, 480, .1, .06, .24); },
    // the small bounce after the bonk
    pomppaa: (s) => { knock(s, 330, .24); thud(s, 130, .16); },
    // he goes after his lives, over the lower edge
    lähtee: (s) => { sinks(s, 440, 82, .62, .24); whoosh(s, 300, .15, .02, .5); flutter(s, 700, .08, .08, 4, .12); },
    // not in the picture: he comes down somewhere far below, in the dark
    'vara-tömähtää kaukana': (s) => { thud(s, 90, .3); s.noise({ from: 260, to: 110, time: .3, gain: .1, wait: .02 }); },
  },
  'elämät': {
    ...Object.fromEntries(NOTES.map((f, i) => [`putoaa-${i + 1}`, (s) => drops(s, f)])),
    // wooden instead of notes
    'vara-kopsahtaa': (s) => { knock(s, some(420, 620), .26); s.tone({ from: 420, to: 170, time: .2, type: 'triangle', gain: .09, wait: .03, rise: .02 }); },
  },
  // they are thrown out of their orbit, each its own way
  'tähdet': { sinkoavat: (s) => [2637, 2093, 3136, 1760, 2349].forEach((f, i) => ting(s, f, .055 * (1 - i * .1), i * some(.045, .065), .32)) },
};
