// The upstairs corridor: the cleaning tools.
import { as, buzz, clang, either, every, hiss, pop, splash, whoosh } from './palette.js';

// the duster is heard only as it goes by right beside him (Sami): so many tiles from its middle to his,
// which leaves about one between them
const BESIDE = 2.6;

// the poodle barks as it crouches before each leap, and at no other time (Sami)
export default {
  'pölyinen villakoira': { reach: 7, cue: (now, before) => (now.down && !before.down ? 'barks' : null), barks: (s) => { for (const w of [0, .15]) { s.tone({ from: 520, to: 300, time: .08, type: 'sawtooth', gain: .06, wait: w }); s.noise({ from: 900, to: 500, time: .09, gain: .12, wait: w }); } } },
  'heiluva pölyhuiska': { pass: (s, d) => { if (!(d.h?.far > BESIDE)) whoosh(s, 760, .22, 0, .2); } },
  // an iron bucket set down on the floor, the water that leaps out of it, and what is left lapping from side to side
  'harppova moppi': { reach: 12, cue: (now, before) => (now.landed < before.landed ? 'lands' : null), lands: (s) => { clang(s, 480, .2, 0, .35); splash(s, .24, .03, 800); for (const [w, f, g] of [[.26, 420, .13], [.46, 340, .09], [.64, 380, .05]]) s.noise({ from: f, to: f * 2, time: .17, narrow: 2.5, gain: g, wait: w, rise: .06 }); } },
  'ahnas imuri': { cue: either(every(.7, 'sucks', (now) => now.suck > 0), as('shoots', 'coughs')), sucks: (s) => { buzz(s, 125, .1, 0, 1.1, 132); hiss(s, 1700, .1, 0, 1.2, .3); }, coughs: (s) => { pop(s, 160, .3); s.noise({ from: 700, to: 260, time: .16, gain: .24 }); } },
};
