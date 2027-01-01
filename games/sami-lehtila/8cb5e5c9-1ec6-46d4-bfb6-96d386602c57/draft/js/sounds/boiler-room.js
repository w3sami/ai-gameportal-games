// The boiler room.
import { as, clang, creak, either, hiss, pop, some } from './palette.js';

// Steam through a hole in a pipe under pressure. It bursts out at once, stays as loud and as
// sharp as long as it blows, whistles at the edge of the hole and is cut off with a spit.
// Water on hot stones (sauna.js) is the opposite: soft, low and dying away.
const jet = (s, f, g, time) => {
  const k = some(.96, 1.04), end = time - .02;
  s.noise({ from: 1400, to: 5200, time: .07, narrow: .8, gain: g * 1.3 });
  s.noise({ from: f * 1.7 * k, time, narrow: .9, gain: g, rise: .02, even: true });
  s.noise({ from: f * .82 * k, to: f * .86 * k, time, narrow: 16, gain: g * .45, rise: .03, even: true });
  s.noise({ from: f * 1.31 * k, to: f * 1.27 * k, time, narrow: 20, gain: g * .25, rise: .03, even: true });
  s.noise({ from: 330, time, narrow: .8, gain: g * .35, rise: .03, even: true });
  for (const [at, loud] of [[.05, .6], [.13, .3]]) s.noise({ from: 3600, to: 1500, time: .04, narrow: 1.2, gain: g * loud, wait: end + at });
};
// It leaks first: spits, then a thin whistle that climbs as the pressure grows.
const seep = (s) => {
  for (let i = 0; i < 5; i++) s.noise({ from: some(4800, 6800), time: some(.015, .035), narrow: 2, gain: .1, wait: i * .055 + some(0, .03) });
  s.noise({ from: 6200, to: 7400, time: .75, narrow: 2.5, gain: .06, wait: .2, rise: .08, even: true });
  s.noise({ from: 2500, to: 3300, time: .75, narrow: 22, gain: .06, wait: .2, rise: .12, even: true });
};

export default {
  höyrysuihku: { cue: either(as('hiss')), hiss: seep, live: (s) => jet(s, 3300, .19, 1) },
  'läpsyvä tuhkaluukku': { live: (s) => { creak(s, 300, .03, 0, .1); s.noise({ from: 300, to: 900, time: .25, gain: .1 }); }, rest: (s) => { clang(s, 230, .2, 0, .3); clang(s, 260, .08, .1, .2); } },
  varoventtiili: { cue: either(as('on', 'whistles')), whistles: (s) => { for (const k of [1, 1.19]) s.tone({ from: 1100 * k, to: 1500 * k, time: .9, gain: .055, rise: .3 }); }, live: (s) => { jet(s, 2700, .25, 1.2); for (const k of [1, 1.19]) s.tone({ from: 1560 * k, to: 1500 * k, time: .7, gain: .05, rise: .05 }); } },
  'karannut kekäle': { live: (s) => { pop(s, 260, .24); for (let i = 0; i < 5; i++) s.noise({ from: some(1800, 4800), time: .02, narrow: 2, gain: .13, wait: some(.05, .7) }); }, rest: (s) => hiss(s, 4400, .1, 0, .5) },
};
