// reading room: the fire. Each beat adds a breath of low roar and a few snaps that
// overlap the next one, so that it goes on without a seam and never repeats itself
import { as, creak, either, flutter, growl, moan } from './palette.js';
const some = (a, b) => a + Math.random() * (b - a);
export default {
  takkatuli: {
    with: ['crackle'], // the snaps that every burning fireplace has follow this one's slider too
    cue: (now, before) => (now.beat !== before.beat ? 'beat' : null),
    beat: (s, d) => {
      const lit = d.h?.lit ?? 0; if (!lit) return;
      for (const wait of [0, .17, .34]) s.noise({ from: some(90, 150), to: some(110, 200), time: some(1.1, 1.6), narrow: .6, gain: .05 * lit, wait: wait + some(0, .1) });
      s.noise({ from: some(500, 800), to: some(350, 600), time: .9, narrow: .7, gain: .025 * lit, wait: some(0, .3) });
      for (let i = 0, n = 2 + Math.floor(Math.random() * 5); i < n; i++) s.noise({ from: some(1500, 5200), time: some(.012, .035), narrow: 2, gain: some(.06, .2) * lit, wait: some(0, .5) });
      if (Math.random() < .18) s.noise({ from: some(600, 1100), time: .06, narrow: 2, gain: .35 * lit, wait: some(0, .4) });
    },
  },

  'muotokuvan aave': { live: (s) => { creak(s, 180, .06); moan(s, 165, .24, .2, 1.2); }, pass: (s) => moan(s, 196, .16, 0, .7) },
  'aaveiden kissa': { cue: either(as('wake')), wake: (s) => { s.tone({ from: 520, to: 780, time: .18, type: 'triangle', gain: .12, rise: .05 }); s.tone({ from: 780, to: 420, time: .34, type: 'triangle', gain: .12, wait: .16, rise: .04 }); }, pass: (s) => growl(s, 82, .06, 0, .5) },
  'ujo aave': { live: (s) => moan(s, 330, .13, 0, .9), rest: (s) => { moan(s, 262, .07, 0, .5); flutter(s, 900, .06, .1, 2); } },
};
