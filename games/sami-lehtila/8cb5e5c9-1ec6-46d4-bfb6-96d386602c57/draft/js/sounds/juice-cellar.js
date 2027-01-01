// The juice cellar.
import { as, bubbles, buzz, clang, creak, drip, either, every, hiss, pop, some, squelch, thud, whoosh } from './palette.js';

// A peel lands: one of the two hits of Sami's recording (files/juice-cellar-lentava-kuori-molemmat.wav), each time at a slightly different pitch.
const splat = (s) => s.file(`juice-cellar-lentava-kuori-osuma-${Math.random() < .5 ? 1 : 2}.wav`, { gain: .9, rate: some(.93, 1.08) });

export default {
  'poksahtava pullo': { volume: 1.35, reach: 7, cue: either(as('tell', 'swells')), swells: (s) => { bubbles(s, 340, .07, 0, 6, .06); creak(s, 420, .03, .1, .25); }, live: (s) => { pop(s, 240, .38); hiss(s, 3000, .16, .03, .6); } },
  mehulinko: { cue: either(every(.9, 'churns', (now) => now.k > .05), as('hit', 'kicks')), churns: (s, { h }) => { const k = h?.k ?? 1; buzz(s, 60 + 45 * k, .1, 0, 1.2, 62 + 45 * k); squelch(s, 220, .06, .3); }, kicks: (s) => { thud(s, 75, .36); clang(s, 210, .14, 0, .3); } },
  'lentävä kuori': { volume: 1.23, live: (s) => { pop(s, 200, .22); whoosh(s, 520, .1, .03); }, rest: splat },
  'tahmea tippa': { live: (s) => s.tone({ from: 700, to: 420, time: .25, gain: .05 }), rest: (s) => { drip(s, 260, .2); squelch(s, 260, .1, .03); } },
  'luikerteleva letku': { turn: (s) => hiss(s, 4200, .08, 0, .6, .2), pass: (s) => hiss(s, 4800, .14, 0, .5, .15) },
  'humalainen ampiainen': { cue: either(every(.9, 'hums')), hums: (s) => { const f = some(150, 200); buzz(s, f, .055, 0, 1, f * some(.8, 1.3)); }, pass: (s) => buzz(s, 235, .13, 0, .35, 170), turn: (s) => (Math.random() < .12 ? s.tone({ from: 420, to: 900, time: .05, gain: .12 }) : null) },
};
