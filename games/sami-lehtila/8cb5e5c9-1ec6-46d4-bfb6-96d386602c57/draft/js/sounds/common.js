// The sounds of the whole game, by event name (README.md here lists them). s holds
// the tools, d what the event tells.
import { TUNE } from '../tune.js';
import { windAt, windOf } from '../wind.js';
import { boing, clang, creak, drip, flutter, hiss, knock, pop, scrape, some, splash, squelch, thud, ting, whoosh } from './palette.js';

const CRIES = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `die-${n}.wav`);
/** Recordings to fetch before they are needed, so that they are not late. */
export const SOON = [...CRIES, 'door-narahdus.mp3'];
/** Plays cry number i of CRIES with the saved tuning. */
export const cryOut = (s, i) => s.file(CRIES[i], TUNE.cry);
// what he gets rings upwards, and the same notes ring down an octave lower when he turns it off
const GOT = [523, 659, 784, 1047], ring = (s, notes, gain = .2) => notes.forEach((from, i) => s.tone({ from, time: .22, type: 'triangle', gain, wait: i * .08 }));
// The lift's folding gates, iron on iron: they slide on their rail, squeal, and the slats
// knock together until the last one shuts with a clank. way: 1 closing, rising in pitch, -1 opening.
const KNOCKS = [.03, .09, .12, .2, .24, .33, .37]; // seconds
function gates(s, way) {
  const turn = (a, b) => (way > 0 ? { from: a, to: b } : { from: b, to: a });
  s.noise({ ...turn(550, 1500), time: .42, narrow: 5, gain: .16 }); s.noise({ ...turn(160, 310), time: .4, narrow: 3, gain: .12 });
  // two notes out of tune with each other, which waver
  for (let i = 0; i < 6; i++) { const up = way > 0 ? i : 5 - i, high = 925 + up * 47 + (i % 2) * 65; for (const k of [1, 1.043]) s.tone({ from: high * k, to: (high + (i % 2 ? -55 : 55)) * k, time: .11, type: 'sawtooth', gain: .022, wait: .04 + i * .055 }); }
  KNOCKS.forEach((at, i) => {
    const wait = way > 0 ? at : .4 - at, high = 625 + (i * 7 % 5) * 105;
    s.noise({ from: 2100, to: 1200, time: .025, narrow: 2, gain: .16, wait }); for (const [k, gain] of [[1, .06], [2.76, .035]]) s.tone({ from: high * k, time: .07, type: 'triangle', gain, wait });
  });
  const wait = .44; s.tone({ from: 105, to: 60, time: .14, type: 'triangle', gain: .36, wait }); s.noise({ from: 750, to: 250, time: .06, gain: .3, wait });
  for (const [k, time, gain] of [[1, .32, .1], [2.76, .2, .07], [5.4, .1, .05]]) s.tone({ from: (way > 0 ? 235 : 195) * k, time, gain, wait });
}
// electricity at the end of a loose wire: snaps at `waits`, each a little quieter
const snaps = (s, waits, gain = 1) => waits.forEach((wait, i) => { s.noise({ from: 3000 + (i % 3) * 900, time: .02, narrow: 2, gain: gain * (.2 - i * .012), wait }); s.tone({ from: 110, time: .03, type: 'sawtooth', gain: gain * .07, wait }); });
// dinggg: a bell, its overtones dying before the note
const bell = (s, wait = 0) => { for (const [k, time, gain] of [[1, 2.8, .3], [2.76, 1.4, .12], [5.4, .6, .07], [1.004, 2.8, .16]]) s.tone({ from: 1318 * k, time, gain, wait }); s.noise({ from: 5000, time: .02, gain: .1, wait }); };
// ta-daa: a short chord and a long one above it, for what has been done
const tadaa = (s, at) => { for (const [wait, time, chord] of [[0, .13, [392, 494, 587]], [.18, 1.1, [523, 659, 784, 1047]]]) for (const from of chord) { s.tone({ from, time, type: 'triangle', gain: .13, wait: at + wait }); s.tone({ from: from * 1.004, time: time * .7, type: 'sawtooth', gain: .028, wait: at + wait }); } };
/** `n` drops that fall into water within `time` seconds, the later the quieter. */
const plops = (s, n, gain, wait, time) => { for (let i = 0; i < n; i++) { const k = (i + Math.random()) / n; drip(s, some(260, 950), gain * (1 - k * .75) * some(.5, 1), wait + k * time); } };
const plunge = (s, k, thick) => {
  s.noise({ from: thick ? 420 : 900, to: thick ? 240 : 2300, time: .55, narrow: .5, gain: .85 * k, rise: .05 }); s.noise({ from: thick ? 700 : 2600, to: thick ? 260 : 700, time: 1.1, narrow: .5, gain: .6 * k, wait: .1, rise: .12 });
  s.tone({ from: 130, to: 55, time: .22, gain: .45 * k }); plops(s, Math.round(26 * k), .22 * k, .12, 1.2);
};
/** The wind (sounds/wind.js) as it is now at a place. gain: how loud here; top: hertz over which it is muffled. */
const wind = (s, place, gain, top = 2600) => { const { pace, howl, pitch } = windOf(place); s.drone('wind', { gain, top, strength: windAt(performance.now() / 1000, place), pace, howl, pitch }); };
const STEPS = {
  water: (s) => { splash(s, .16, 0, 1300); },
  sludge: (s) => { squelch(s, 260, .2); },
  grass: (s) => { s.noise({ from: some(2600, 3600), to: 1500, time: .08, narrow: .8, gain: .055 }); s.noise({ from: 380, to: 180, time: .06, gain: .05 }); },
  bush: (s) => { flutter(s, 3400, .13, 0, 4, .05); },
};
export default {
  jump: (s) => { s.tone({ from: 260, to: 520, time: .14, type: 'triangle', gain: .16 }); s.noise({ from: 700, to: 1800, time: .12, gain: .07 }); },
  land: (s, { speed }) => { const k = Math.min(1, speed / 20); s.tone({ from: 130, to: 55, time: .12, gain: .15 + .25 * k }); s.noise({ from: 500, to: 160, time: .1, gain: .1 + .15 * k }); },
  // one bare foot, one slipper: every other step slaps
  step: (s, { on, loud = 1 }) => { if (STEPS[on]) { STEPS[on](s); return; } slap = !slap; s.noise({ from: slap ? 1500 : 420, to: slap ? 700 : 200, time: slap ? .05 : .06, gain: .07 * loud }); },
  // the end of the game: his wife's heels, and the small wheels of her suitcase, which those of the skateboard sound like, each time a little different
  'her-step': (s, { on }) => { if (STEPS[on]) { STEPS[on](s); return; } knock(s, some(760, 900), .1); },
  'her-jump': (s) => { s.tone({ from: 420, to: 780, time: .12, type: 'triangle', gain: .09 }); s.noise({ from: 1200, to: 2600, time: .1, gain: .05 }); },
  // often: how many of them a second, which are shorter when they would run into each other (board.js, SQUEAKS)
  suitcase: (s, { often = 1 }) => { const f = some(1500, 1900), up = Math.random() < .5 ? 1.18 : .86, k = Math.min(1, 4.3 / often); s.tone({ from: f, to: f * up, time: .11 * k, gain: .03, rise: .04 * k }); s.tone({ from: f * 2.02, to: f * 2.02 * up, time: .09 * k, type: 'triangle', gain: .01, rise: .03 * k }); s.tone({ from: f * up, to: f * .97, time: .08 * k, gain: .02, wait: .13 * k, rise: .03 * k }); },
  // he brakes on the skateboard, one breath of it: a rough hiss that never stands still, and in most of them a short squeal that slides
  // down, at a moment and a pitch of its own. Breaths overlap by `rise` (board.js, SCRAPE). hard: 0..1
  brake: (s, { hard = 1 }) => {
    const long = { time: .22, rise: .08, even: true }, k = (.35 + .65 * hard) * some(.75, 1.15);
    s.noise({ from: some(2700, 3600), to: some(2500, 3400), narrow: 1.8, gain: .1 * k, ...long }); s.noise({ from: some(5400, 6600), narrow: 3, gain: .05 * k, ...long }); s.noise({ from: some(850, 1050), narrow: 1.2, gain: .06 * k, ...long });
    for (let n = Math.random() < .3 ? 0 : Math.random() < .3 ? 2 : 1; n > 0; n--) { const f = some(2100, 3200), time = some(.04, .09); s.tone({ from: f, to: f * some(.72, .9), time, type: 'triangle', gain: some(.03, .06) * k, wait: some(0, .13), rise: time * .3 }); }
    for (let i = 0; i < 3; i++) s.noise({ from: some(3800, 6500), time: .018, narrow: 2, gain: some(.04, .1) * k, wait: some(0, .14) });
  },
  // the kiss in the lift: lips that suck and let go with a wet smack. `long`: the last one, mmm-wah
  kiss: (s, { long = false }) => {
    const at = long ? .42 : some(.1, .16), k = some(.88, 1.14); if (long) for (const [f, gain] of [[1, .1], [2, .05], [3, .015]]) s.tone({ from: 215 * f, to: 290 * f, time: .44, gain, rise: .14 });
    s.noise({ from: 1500 * k, to: 3100 * k, time: at, narrow: 4, gain: .06, rise: at * .75 });
    s.noise({ from: 2700 * k, to: 1300 * k, time: .035, narrow: 1.4, gain: long ? .3 : .22, wait: at }); s.tone({ from: 520 * k, to: 1500 * k, time: .05, gain: long ? .2 : .15, wait: at }); drip(s, 900 * k, .05, at + .045);
    if (long) s.tone({ from: 480, to: 260, time: .2, type: 'triangle', gain: .09, wait: at + .03 });
  },
  // the hearts that bubble up from it: one plop each, the bigger the heart the lower. sizes: tiles, every: seconds from one to the next
  hearts: (s, { sizes = [.12, .25, .17, .21], every = .085 }) => sizes.forEach((size, i) => { const f = 1150 - size * 2900; s.tone({ from: f * some(.95, 1.05), to: f * 2.1, time: .075, gain: some(.07, .12), wait: i * every, rise: .012 }); }),
  rung: (s) => s.tone({ from: 540, to: 430, time: .05, type: 'triangle', gain: .07 }),
  trash: (s) => { s.noise({ from: 3200, to: 1400, time: .09, gain: .14 }); s.tone({ from: 620, to: 930, time: .09, type: 'triangle', gain: .16, wait: .04 }); },
  item: (s) => ring(s, GOT),
  'item-off': (s) => ring(s, [...GOT].reverse().map((f) => f / 2), .28),
  // the creak of an old wooden door (Sami 31.12.2026). A hatch and a window have `open`
  door: (s) => s.file('door-narahdus.mp3', { gain: .9, rate: some(.95, 1.05) }),
  open: (s) => { s.tone({ from: 1500, to: 900, time: .05, type: 'square', gain: .07 }); s.noise({ from: 300, to: 700, time: .35, narrow: 6, gain: .3, wait: .07 }); },
  // a key: two pins of the lock as it goes in, the bolt giving way with a clunk
  unlock: (s) => { for (const [wait, from] of [[0, 2600], [.09, 3100]]) { s.noise({ from, time: .02, narrow: 4, gain: .2, wait }); s.tone({ from: from * .7, time: .04, type: 'triangle', gain: .07, wait }); }
    s.noise({ from: 1700, to: 900, time: .05, narrow: 3, gain: .3, wait: .3 }); s.tone({ from: 240, to: 120, time: .09, type: 'triangle', gain: .32, wait: .31 }); s.tone({ from: 1250, time: .12, type: 'triangle', gain: .06, wait: .31 }); },
  locked: (s) => { for (const wait of [0, .09]) s.noise({ from: 900, to: 500, time: .05, narrow: 4, gain: .25, wait }); },
  // the bookcase turns, and then ta-daa: a short chord and a long one above it
  passage: (s) => {
    s.noise({ from: 90, to: 160, time: 1.1, narrow: 2, gain: .5 });
    tadaa(s, .95);
  },
  // held up for all to see (show.js)
  found: (s) => { tadaa(s, .05); },
  // the mains: the lever's clack, and the lift's bell tells that it is awake
  'power-on': (s) => { s.noise({ from: 1600, to: 500, time: .05, narrow: 2, gain: .35 }); s.tone({ from: 150, to: 80, time: .09, type: 'triangle', gain: .35 }); bell(s, .1); tadaa(s, .75); },
  // the match to dry wood: air rushing in, and the first snaps
  'fire-lit': (s) => {
    s.noise({ from: 2400, to: 3600, time: .16, narrow: 1.5, gain: .12 }); s.tone({ from: 90, to: 42, time: .4, gain: .35, wait: .14 }); s.noise({ from: 170, to: 1300, time: .45, narrow: .6, gain: .45, wait: .12 }); s.noise({ from: 1100, to: 240, time: .9, narrow: .6, gain: .3, wait: .4 });
    [.5, .62, .85, 1, 1.22].forEach((wait, i) => s.noise({ from: 1500 + (i * 7 % 5) * 700, time: .03, narrow: 2, gain: .25, wait }));
    tadaa(s, 1);
  },
  // a bowl of water over the fire: a splash, and a long hiss that thins out
  'fire-out': (s) => {
    s.noise({ from: 1500, to: 350, time: .22, narrow: .7, gain: .5 }); [[.04, 420], [.11, 610], [.17, 350], [.26, 720]].forEach(([wait, from]) => s.tone({ from, to: from * 1.8, time: .06, gain: .12, wait }));
    s.noise({ from: 5200, to: 6800, time: .5, narrow: .7, gain: .3, wait: .12 }); s.noise({ from: 6200, to: 2600, time: 1.9, narrow: .8, gain: .26, wait: .4 }); tadaa(s, 1.3);
  },
  // through a level: a short rush of air
  drop: (s) => whoosh(s, 520, .13, 0, .18),
  // he falls into water: one big rush of it, and drops that go on plopping. speed: tiles a second
  splash: (s, { speed = 10, on }) => plunge(s, Math.min(1, .45 + speed * .035), on === 'sludge'),
  // through the bowl of the fountain: the same, and the fish's gush that rains down into the basin
  gush: (s) => { plunge(s, 1); s.noise({ from: 700, to: 2600, time: 1.3, narrow: .6, gain: .26, wait: .05, rise: .25 }); s.noise({ from: 2400, to: 900, time: 1.5, narrow: .5, gain: .24, wait: .7, rise: .35 }); plops(s, 26, .12, .7, 1.5); },
  // the lid of a manhole: iron over stone, and it falls open
  lid: (s) => { scrape(s, 620, .3, 0, .42); s.noise({ from: 160, to: 110, time: .4, gain: .3 }); clang(s, 128, .4, .44, .7); thud(s, 90, .4, .44); },
  // a life: his head pops in, and three quick notes run up
  life: (s) => { pop(s, 260, .25); [659, 880, 1319].forEach((from, i) => { s.tone({ from, time: .3, type: 'triangle', gain: .17, wait: .06 + i * .07 }); s.tone({ from: from * 2, time: .16, gain: .05, wait: .06 + i * .07 }); }); },
  // a springy level, never twice at the same pitch
  bounce: (s) => boing(s, 210, .26),
  crouch: (s) => flutter(s, 1500, .06, 0, 2, .06),
  lie: (s, { name = '' }) => { flutter(s, 1200, .09, 0, 3, .08); if (/vesi/.test(name)) for (const [w, f] of [[.1, 300], [.38, 220], [.7, 270], [1.05, 200]]) { s.noise({ from: f, to: f * 2.2, time: .32, narrow: 2, gain: .2, wait: w, rise: .1 }); drip(s, f * 1.6, .08, w + .12); } },
  'rope-take': (s) => { s.noise({ from: 1100, to: 600, time: .07, narrow: 2, gain: .2 }); creak(s, 170, .07, .05, .3); },
  'rope-swing': (s) => creak(s, 140, .05, 0, .34),
  'rope-leave': (s) => { whoosh(s, 420, .14); s.noise({ from: 900, to: 1500, time: .06, narrow: 2, gain: .12 }); },
  // his body against the house after a death; speed: tiles a second
  thump: (s, { speed = 12 }) => thud(s, some(75, 115), Math.min(.42, .08 + speed * .018)),
  take: (s) => { knock(s, 520, .12); flutter(s, 1500, .06, .03, 2); },
  put: (s) => knock(s, 330, .16),
  'map-open': (s) => { flutter(s, 1100, .07, 0, 2, .09); [.42, .55, .66, .76, .86, .95].forEach((wait, i) => s.noise({ from: 2600 + (i % 3) * 700, to: 1500, time: .08, narrow: .9, gain: .15, wait })); },
  'map-close': (s) => { [0, .08, .16, .25, .34].forEach((wait, i) => s.noise({ from: 1800 + (i % 3) * 600, to: 2600, time: .07, narrow: .9, gain: .14, wait })); flutter(s, 900, .08, .5, 2, .08); },
  // hmmm: his mouth shut, up a little and down
  think: (s) => { for (const [k, gain] of [[1, .16], [2, .1], [3, .035], [4, .02]]) { s.tone({ from: 118 * k, to: 142 * k, time: .3, gain, rise: .09 }); s.tone({ from: 142 * k, to: 104 * k, time: .55, gain, wait: .17, rise: .08 }); } },
  dance: (s, { key, hit }) => { knock(s, { left: 420, right: 480, up: 560, down: 360 }[key] ?? 440, .2); s.noise({ from: 2600, to: 1700, time: .03, narrow: 1.5, gain: .22 }); if (hit) { knock(s, 640, .2, .1); s.tone({ from: 1319, time: .2, type: 'triangle', gain: .08, wait: .1 }); } },
  // the menus: these are heard also while the game stands still
  'menu-move': (s) => s.tone({ from: 520, to: 560, time: .045, type: 'triangle', gain: .16 }),
  'menu-pick': (s) => { s.tone({ from: 660, time: .05, type: 'triangle', gain: .18 }); s.tone({ from: 990, time: .09, type: 'triangle', gain: .18, wait: .05 }); },
  // the scene of the west chimney: its puff, and the stork in it
  'smoke-puff': (s) => { s.tone({ from: 120, to: 55, time: .3, gain: .45 }); hiss(s, 700, .4, .02, 1.1, .05); },
  'stork-cough': (s) => { for (const wait of [0, .2]) { s.noise({ from: 900, to: 420, time: .12, narrow: 1.4, gain: .4, wait }); s.tone({ from: 390, to: 240, time: .1, type: 'sawtooth', gain: .1, wait }); } },
  'stork-squawk': (s) => { // a hoarse "kraak": short rasps, faster than one can tell apart, over a voice that leaps up and sinks
    for (let i = 0; i < 20; i++) { const k = i / 19, from = 430 + 330 * Math.sin(Math.min(1, k * 2.6) * Math.PI / 2) - 380 * k * k, gain = .28 * Math.min(1, .45 + k * 4) * (1 - k ** 3 * .75), wait = i * .024; s.tone({ from, to: from * .8, time: .034, type: 'sawtooth', gain, wait, rise: .003 }); s.noise({ from: 1500 + 500 * (1 - k), time: .03, narrow: 3, gain: gain * 1.5, wait }); }
  },
  'stork-leaves': (s) => { for (let i = 0; i < 4; i++) knock(s, 900, .12, i * .06); for (let i = 0; i < 7; i++) whoosh(s, 300, .26 - i * .03, .25 + i * .24, .2); },
  // the air of the places, a breath a second, each going over into the next
  'air-yard': (s, { quick }) => { wind(s, 'yard', .15); if (!quick && Math.random() < .5) { const f = some(4100, 4500), wait = some(0, .5); for (let i = 0; i < 4; i++) s.tone({ from: f, time: .035, gain: .018, wait: wait + i * .055 }); } },
  'air-roof': (s) => wind(s, 'roof', .21),
  'air-cellar': (s) => { s.tone({ from: 55, time: 2, gain: .035, rise: 1, even: true }); s.noise({ from: 130, time: 3, narrow: 2, gain: .017, rise: 1, even: true }); if (Math.random() < .16) drip(s, some(700, 1200), .06, some(0, .8)); },
  'air-sewer': (s) => { s.noise({ from: some(220, 330), to: some(220, 330), time: 3, narrow: .9, gain: .04, rise: 1, even: true }); if (Math.random() < .35) { const f = some(500, 1100), wait = some(0, .6); for (let i = 0; i < 3; i++) drip(s, f, .08 / (1 + i * 1.6), wait + i * .17); } },
  'air-attic': (s, { quick }) => { if (!quick && Math.random() < .13) creak(s, some(80, 130), .035, some(0, .4), some(.3, .6)); wind(s, 'attic', .045, 900); },
  // the fountain: an even hush of the falling water, and the purl of it in the basin all the time under it
  'air-fountain': (s) => {
    for (const [from, narrow, gain] of [[2300, .5, .05], [900, .6, .05], [380, 1.6, .035]]) s.noise({ from, time: 3, narrow, gain, rise: 1, even: true });
    for (let i = 0; i < 17; i++) { const wait = (i + Math.random()) / 17, f = some(260, 620) * (Math.random() < .25 ? 1.9 : 1); s.tone({ from: f, to: f * some(1.25, 1.9), time: some(.05, .13), gain: some(.025, .075), wait, rise: .015 }); }
  },
  // the lift's button without electricity
  'lift-dead': (s) => { s.noise({ from: 1300, to: 700, time: .025, narrow: 2, gain: .2 }); s.tone({ from: 125, to: 78, time: .13, type: 'triangle', gain: .4, wait: .02 }); },
  book: (s) => { s.noise({ from: 700, to: 300, time: .12, gain: .2 }); s.tone({ from: 180, to: 120, time: .1, gain: .2, wait: .06 }); },
  'lift-start': (s) => { gates(s, 1); s.tone({ from: 60, to: 110, time: .7, type: 'sawtooth', gain: .12 }); },
  // the gates, and the bell
  'lift-stop': (s) => { gates(s, -1); bell(s); },
  // the lamp of the lift's top button: a sharp pop, its glass tinkling down, and the wire crackling
  'lamp-pop': (s) => {
    s.tone({ from: 420, to: 70, time: .12, type: 'triangle', gain: .5 }); s.noise({ from: 2600, to: 500, time: .09, gain: .45 });
    [.07, .11, .18, .22, .31, .43].forEach((wait, i) => { const high = 2300 + (i * 5 % 7) * 420; for (const [k, gain] of [[1, .07], [2.7, .03]]) s.tone({ from: high * k, time: .16, gain: gain * (1 - i * .1), wait }); });
    snaps(s, [.2, .24, .27, .35, .38, .46, .52, .55, .66]);
  },
  // the wire alone, as he presses the button again: thinning out while it sparks. Pressed over and over
  // the sounds lie on each other, so one that comes soon after the last is quieter
  'lamp-spark': (s, { since = 1 }) => snaps(s, [0, .03, .07, .1, .16, .2, .27, .36, .42, .55, .72, .84], Math.max(.35, Math.min(1, since / .9))),
  'match-out': (s) => s.noise({ from: 2600, to: 600, time: .4, gain: .16 }),
  // two of Viljo's own cries at once, neither of them heard the last time
  die: (s) => {
    const fresh = CRIES.map((_, i) => i).filter((i) => !cries.includes(i));
    cries = [0, 1].map(() => fresh.splice(Math.floor(Math.random() * fresh.length), 1)[0]);
    for (const i of cries) cryOut(s, i);
  },
  // now and then a real pop among the small ones
  crackle: (s) => { const big = Math.random() < .2; s.noise({ from: big ? 700 + Math.random() * 600 : 1800 + Math.random() * 3500, time: big ? .05 : .014 + Math.random() * .02, narrow: 2, gain: big ? .5 : .1 + Math.random() * .25 }); },
  back: (s) => s.tone({ from: 200, to: 420, time: .3, type: 'triangle', gain: .12 }),
  over: (s) => [392, 349, 311, 196].forEach((from, i) => s.tone({ from, time: .45, type: 'triangle', gain: .2, wait: .5 + i * .28 })),
  // the last piece of a room: a little fanfare, two short notes and a long chord with a shimmer over it. wait: seconds, so that a life that comes with it rings first
  'room-clean': (s, { wait = 0 } = {}) => {
    for (const [at, from, time, gain] of [[0, 587, .1, .17], [.12, 587, .1, .17], [.24, 784, .7, .17], [.24, 988, .7, .11], [.24, 1175, .7, .09]]) { s.tone({ from, time, type: 'triangle', gain, wait: wait + at }); s.tone({ from: from / 2, time, type: 'square', gain: gain * .16, wait: wait + at }); }
    [2349, 3136, 2637, 3951].forEach((from, i) => s.tone({ from, time: .25, gain: .035, wait: wait + .34 + i * .11 }));
  },
  // the medal of an achievement comes in: it rings as it is tossed up, and lands in two bright notes
  award: (s) => { whoosh(s, 900, .05); ting(s, 1319, .1, .06, .25); ting(s, 1760, .13, .2, .3); ting(s, 2637, .15, .34, 1); for (const [from, gain] of [[659, .1], [880, .08], [1319, .06]]) s.tone({ from, time: .6, type: 'triangle', gain, wait: .34 }); },
  // the counters go once the house is clean (sums.js). left: how much of the number is left, 1..0; n: 0 what they are out of, 1..4 a number or an icon
  'sum-tick': (s, { left = 1 }) => { const f = 620 + 620 * left; s.tone({ from: f, to: f * .8, time: .03, type: 'triangle', gain: .09 }); s.noise({ from: 3200, time: .012, narrow: 2, gain: .06 }); },
  'sum-gone': (s, { n = 1 }) => {
    if (!n) { s.noise({ from: 900, to: 2600, time: .28, narrow: 2, gain: .07, rise: .12 }); return; }
    const f = [784, 659, 523, 392][n - 1]; s.tone({ from: f, to: f * 1.5, time: .09, type: 'triangle', gain: .13, rise: .03 }); s.tone({ from: f * 1.5, to: f * .5, time: .2, type: 'triangle', gain: .15, wait: .09 }); pop(s, f * .6, .14, .24);
  },
  clean: (s) => [523, 659, 784, 659, 784, 1047].forEach((from, i) => s.tone({ from, time: .35, type: 'triangle', gain: .2, wait: i * .13 })),
};
let slap = false, cries = [];
