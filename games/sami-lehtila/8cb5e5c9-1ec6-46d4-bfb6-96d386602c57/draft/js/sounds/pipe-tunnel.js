// The pipe tunnel: the slimes.
import { bubbles, pop, some, squelch } from './palette.js';

export default {
  putkilima: { peek: (s) => bubbles(s, 210, .13, 0, 4, .08), out: (s) => { pop(s, 130, .26); squelch(s, 190, .26, .03); }, move: (s) => { for (let i = 0; i < 3; i++) squelch(s, some(170, 230), .09, i * .24); } },
  'kiertävä lima': { turn: (s) => squelch(s, 210, .13), pass: (s) => squelch(s, 260, .2) },
  'jakautuva lima': { cue: (now, before) => (now.two && !before.two ? 'splits' : now.land > 0 && !(before.land > 0) ? 'lands' : null), splits: (s) => { pop(s, 180, .24); squelch(s, 300, .16, .03); }, lands: (s) => squelch(s, 200, .16) },
};
