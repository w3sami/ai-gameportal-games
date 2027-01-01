// The sounds of the end credits (credits.js) that nobody in the house has, laid on its time in scenes.json. The cast is heard with the sounds of its own rooms.
import { some } from './palette.js';

/** Current that goes through something: an even buzz of the mains with a bright edge, for `time` seconds, that swells to `to` times as loud half way, and a snap as it lets go. */
const current = (s, time, g, to) => {
  const k = some(.97, 1.03), even = true;
  const hum = (wait, long, gain, rise) => {
    for (const [f, c] of [[100, .5], [101.3, .5], [200.6, .3]]) s.tone({ from: f * k, time: long, type: 'sawtooth', gain: gain * c, wait, rise, even });
    for (const [f, c] of [[3300, .55], [5600, .8]]) s.noise({ from: f * k, time: long, narrow: 3, gain: gain * c, wait, rise, even });
  };
  hum(0, time, g, .03); if (to > 1) hum(time * .2, time * .65, g * (to - 1), time * .25);
  s.noise({ from: 4200, to: 2600, time: .03, narrow: 1.2, gain: g * 2.2, wait: time - .02 });
};

// how the ball runs through a name (credits.js, CHARGE): seconds from ball to ball, which part of that it runs, and how far apart the two balls are in units
const STEP = 1.4436, RUNS = .48, APART = 14;
/** Seconds into its run that the ball is at `x` units from the middle. */
const passes = (x) => RUNS * STEP * (.5 - Math.sin(Math.asin(-2 * x / APART) / 3));
/** A name of so many letters, `wide` units in all, as the ball runs through it: every letter spits as the ball is at it, over a sizzle that lasts from the first to the last of them, and then a few sparks. Begins with the first letter. */
const charged = (letters, wide, g) => (s) => {
  const begins = passes(-wide / 2), lasts = passes(wide / 2) - begins, k = some(.96, 1.04);
  s.noise({ from: 5200 * k, to: 7400 * k, time: lasts + .07, narrow: 1.4, gain: g, rise: .025, even: true }); s.noise({ from: 6400 * k, to: 3000, time: .1 + lasts * .9, narrow: 1.2, gain: g * .7, wait: lasts + .03, rise: .01 });
  for (let i = 0; i < letters; i++) {
    const wait = passes(((i + .5) / letters - .5) * wide) - begins;
    s.tone({ from: (1100 + 900 * i / letters) * k, to: 240, time: .055, type: 'sawtooth', gain: g * .8, wait, rise: .003 }); s.noise({ from: some(4200, 7800), time: .03, narrow: 2, gain: g * 2.4, wait, rise: .002 });
  }
  for (let i = 0; i < letters * 1.5; i++) s.noise({ from: some(3200, 8500), time: some(.008, .02), narrow: 3, gain: g * some(.8, 2), wait: lasts + .04 + (.12 + lasts) * Math.random() ** 1.4 });
};

export default {
  // through a name, and down from ball to ball
  kipinä: { zzzzt: (s) => current(s, .95, .1, 2), zzt: (s) => current(s, .4, .08, 1) },
  nimi: { Sami: charged(4, 2.6, .07), Claude: charged(6, 3.6, .07), freesound: charged(13, 7.2, .07), Sinä: charged(4, 2.3, .07) },
};
