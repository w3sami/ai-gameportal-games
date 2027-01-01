// The sounds of the armpits (chores.js, armpits), laid on its time in scenes.json: the fly that lived there and the can on its way back to the shelf.
// The rest is recorded: files/scene-armpits-*.
import { buzz, knock, pop, some, thud, whoosh } from './palette.js';

export default {
  'kärpänen': {
    // up out of the armpit for .75 s, ever weaker as its wings give in
    lentää: (s) => { const f = some(185, 215); pop(s, 420, .07); buzz(s, f, .14, 0, .42, f * 1.25); buzz(s, f * 1.25, .11, .34, .2, f * .9); for (let i = 0; i < 3; i++) buzz(s, f * (.8 - i * .14), .08 - i * .02, .54 + i * .09, .06); },
    // down to the floor in .75 s, a whistle that sinks
    putoaa: (s) => { const f = some(1250, 1400); s.tone({ from: f, to: f * .33, time: .74, gain: .08, rise: .12 }); s.tone({ from: f * 2, to: f * .66, time: .7, type: 'triangle', gain: .012, rise: .12 }); },
    // small and dry
    tupsahtaa: (s) => { knock(s, 900, .1); thud(s, 190, .14, .01); },
  },
  // one turn over in the air, .55 s
  purkki: { pyörii: (s) => { for (let i = 0; i < 3; i++) whoosh(s, 620 + i * 130, .13 - i * .02, i * .16, .15); } },
};
