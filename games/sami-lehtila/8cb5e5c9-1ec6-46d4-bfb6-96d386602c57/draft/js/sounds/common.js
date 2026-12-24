// The sounds of the whole game, by event name (README.md here lists them). s holds
// the tools, d what the event tells.
import { TUNE } from '../tune.js';

const CRIES = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `die-${n}.wav`);
/** Recordings to fetch before they are needed, so that they are not late. */
export const SOON = CRIES;
/** Plays cry number i of CRIES with the saved tuning. */
export const cryOut = (s, i) => s.file(CRIES[i], TUNE.cry);
// what he gets rings upwards, and the same notes ring down an octave lower when he turns it off
const GOT = [523, 659, 784, 1047], ring = (s, notes, gain = .2) => notes.forEach((from, i) => s.tone({ from, time: .22, type: 'triangle', gain, wait: i * .08 }));
export default {
  jump: (s) => { s.tone({ from: 260, to: 520, time: .14, type: 'triangle', gain: .16 }); s.noise({ from: 700, to: 1800, time: .12, gain: .07 }); },
  land: (s, { speed }) => { const k = Math.min(1, speed / 20); s.tone({ from: 130, to: 55, time: .12, gain: .15 + .25 * k }); s.noise({ from: 500, to: 160, time: .1, gain: .1 + .15 * k }); },
  // one bare foot, one slipper: every other step slaps
  step: (s) => { slap = !slap; s.noise({ from: slap ? 1500 : 420, to: slap ? 700 : 200, time: slap ? .05 : .06, gain: .07 }); },
  rung: (s) => s.tone({ from: 540, to: 430, time: .05, type: 'triangle', gain: .07 }),
  trash: (s) => { s.noise({ from: 3200, to: 1400, time: .09, gain: .14 }); s.tone({ from: 620, to: 930, time: .09, type: 'triangle', gain: .16, wait: .04 }); },
  item: (s) => ring(s, GOT),
  'item-off': (s) => ring(s, [...GOT].reverse().map((f) => f / 2), .28),
  open: (s) => { s.tone({ from: 1500, to: 900, time: .05, type: 'square', gain: .07 }); s.noise({ from: 300, to: 700, time: .35, narrow: 6, gain: .3, wait: .07 }); },
  locked: (s) => { for (const wait of [0, .09]) s.noise({ from: 900, to: 500, time: .05, narrow: 4, gain: .25, wait }); },
  passage: (s) => { s.noise({ from: 90, to: 160, time: 1.1, narrow: 2, gain: .5 }); },
  book: (s) => { s.noise({ from: 700, to: 300, time: .12, gain: .2 }); s.tone({ from: 180, to: 120, time: .1, gain: .2, wait: .06 }); },
  'lift-start': (s) => { s.tone({ from: 60, to: 110, time: .7, type: 'sawtooth', gain: .12 }); },
  // dinggg: a bell, its overtones dying before the note
  'lift-stop': (s) => { for (const [k, time, gain] of [[1, 2.8, .3], [2.76, 1.4, .12], [5.4, .6, .07], [1.004, 2.8, .16]]) s.tone({ from: 1318 * k, time, gain }); s.noise({ from: 5000, time: .02, gain: .1 }); },
  'match-out': (s) => s.noise({ from: 2600, to: 600, time: .4, gain: .16 }),
  // two of Ilmari's own cries at once, neither of them heard the last time
  die: (s) => {
    const fresh = CRIES.map((_, i) => i).filter((i) => !cries.includes(i));
    cries = [0, 1].map(() => fresh.splice(Math.floor(Math.random() * fresh.length), 1)[0]);
    for (const i of cries) cryOut(s, i);
  },
  // now and then a real pop among the small ones
  crackle: (s) => { const big = Math.random() < .2; s.noise({ from: big ? 700 + Math.random() * 600 : 1800 + Math.random() * 3500, time: big ? .05 : .014 + Math.random() * .02, narrow: 2, gain: big ? .5 : .1 + Math.random() * .25 }); },
  back: (s) => s.tone({ from: 200, to: 420, time: .3, type: 'triangle', gain: .12 }),
  over: (s) => [392, 349, 311, 196].forEach((from, i) => s.tone({ from, time: .45, type: 'triangle', gain: .2, wait: .5 + i * .28 })),
  clean: (s) => [523, 659, 784, 659, 784, 1047].forEach((from, i) => s.tone({ from, time: .35, type: 'triangle', gain: .2, wait: i * .13 })),
};
let slap = false, cries = [];
