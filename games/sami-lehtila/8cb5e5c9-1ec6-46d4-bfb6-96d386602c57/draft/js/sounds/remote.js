// The sounds of finding the remote control (show.js), laid on its time in scenes.json. The game itself plays the common `found` as it begins.
// The batteries bounce at the same moments whichever way he faces: the first on the porcelain beside him, the second on the floor.
import { bubbles, clang, drip, hiss, knock, pop, some, squelch, thud, ting, whoosh } from './palette.js';

/** A battery hits something: a dull tin can, and the slime on it. ring: how much the porcelain sounds under it. */
const hits = (s, g, ring = 0) => { knock(s, 520, g); clang(s, 880, g * .22, 0, .16); squelch(s, 420, g * .35, .015); if (ring) ting(s, 1480, g * ring, .004, .3); };
/** It leaves his hand: the slime lets go, and it turns over in the air. f: how high it flies. */
const flies = (s, f) => { squelch(s, 520, .2); s.tone({ from: f * .55, to: f, time: .2, type: 'triangle', gain: .1, wait: .03, rise: .03 }); for (let i = 0; i < 3; i++) whoosh(s, f * 2, .15 - i * .035, .05 + i * .12, .13); };

export default {
  // the burst behind it opens
  'tähti': { pamahdus: (s) => { pop(s, 210, .32); s.noise({ from: 900, to: 4200, time: .2, narrow: .8, gain: .16, rise: .03 }); [1568, 2093, 2637].forEach((f, i) => ting(s, f, .035, .1 + i * .05, .3)); } },
  'käsi': { laskee: (s) => { whoosh(s, 620, .2, 0, .22); squelch(s, 300, .26, .22); } },
  lima: {
    tippuu: (s) => { drip(s, some(300, 380), .2); squelch(s, 340, .15, .05); },
    // under a battery that lies still
    leviää: (s) => { squelch(s, 210, .3); bubbles(s, 240, .1, .12, 4, .11); },
  },
  patterit: {
    // he sees what has leaked: they swell into the bubble, and the acid eats at them
    'syövyttää': (s) => { pop(s, 240, .2); squelch(s, 260, .22, .05); hiss(s, 3600, .045, .12, .75, .15); bubbles(s, 420, .08, .18, 7, .09); },
    'lentää korkealta': (s) => flies(s, 620), 'lentää matalalta': (s) => flies(s, 420),
    'osuu posliiniin': (s) => hits(s, .3, .4), 'osuu lattiaan': (s) => { hits(s, .36); thud(s, 150, .22); }, pomppaa: (s) => hits(s, .2),
  },
  'säädin': {
    // clean again
    puhdas: (s) => { s.noise({ from: 1800, to: 5200, time: .16, narrow: 2, gain: .07, rise: .06 }); [1319, 1976, 2637].forEach((f, i) => ting(s, f, .085, .08 + i * .07, .4)); },
    // up to the row in .8 s, and there
    lentää: (s) => { s.noise({ from: 500, to: 2300, time: .8, narrow: 1.6, gain: .13, rise: .4 }); s.tone({ from: 330, to: 880, time: .78, type: 'triangle', gain: .06, rise: .3 }); },
    paikallaan: (s) => { knock(s, 700, .16); ting(s, 1047, .1, .01, .35); },
  },
  // where to get new ones: two short notes and one that is left hanging
  viljo: { ihmettelee: (s) => { for (const [f, to, w, time] of [[196, 190, 0, .16], [220, 330, .2, .42]]) for (const [k, g] of [[1, .2], [2, .09], [3, .035]]) s.tone({ from: f * k, to: to * k, time, gain: g, wait: w, rise: .04 }); } },
  kupla: { poks: (s) => { pop(s, 330, .2); drip(s, 700, .05, .06); } },
};
