// attic: the bell of the bicycle
import { buzz, chatter, chomp, flutter, knock, moan, squeak, squelch, thud } from './palette.js';

/** The bell of the bicycle that rides on its own, the junk room's or the attic's: ring ring, as it begins to ride faster at him. */
export const bicycle = {
  cue: (now, before) => (now.rush > 0 && !(before.rush > 0) ? 'ring' : null),
  // twice a short push of the thumb: the hammer strikes a steel dome, whose partials are out of tune with each other. The lowest is a pair
  // that beats, the high ones die first, and each stroke rings on under the next
  ring: (s) => {
    for (const start of [0, .27]) for (let i = 0; i < 3; i++) {
      const wait = start + i * .05, last = i === 2;
      for (const [k, gain, time] of [[1, .07, .75], [1.006, .05, .75], [2.42, .045, .4], [3.9, .022, .2], [5.6, .01, .09]]) s.tone({ from: 1960 * k, time: last ? time : time * .4, gain: last ? gain : gain * .7, wait });
      s.noise({ from: 6000, time: .008, narrow: 2, gain: .04, wait });
    }
  },
};
export default { 'itsekseen ajava polkupyörä': bicycle,
  'läntinen lihansyöjäkasvi': { cue: (now, before) => (now.gape < .15 && !(before.gape < .15) ? 'bites' : null), bites: (s) => { chomp(s, 170, .24); squelch(s, 260, .08, .05); } },
  'keskimmäinen lihansyöjäkasvi': { cue: (now, before) => (now.gape < .15 && !(before.gape < .15) ? 'bites' : null), bites: (s) => { chomp(s, 150, .24); squelch(s, 260, .08, .05); } },
  'itäinen lihansyöjäkasvi': { cue: (now, before) => (now.gape < .15 && !(before.gape < .15) ? 'bites' : null), bites: (s) => { chomp(s, 190, .24); squelch(s, 260, .08, .05); } },
  'punainen papukaija': { turn: (s) => { for (const w of [0, .2]) { s.tone({ from: 1500, to: 930, time: .13, type: 'sawtooth', gain: .055, wait: w }); s.noise({ from: 2600, to: 1700, time: .12, narrow: 2, gain: .1, wait: w }); } }, pass: (s) => flutter(s, 600, .2, 0, 4, .09) },
  'sininen papukaija': { turn: (s) => { for (const w of [0, .2]) { s.tone({ from: 1250, to: 775, time: .13, type: 'sawtooth', gain: .055, wait: w }); s.noise({ from: 2600, to: 1700, time: .12, narrow: 2, gain: .1, wait: w }); } }, pass: (s) => flutter(s, 600, .2, 0, 4, .09) },
  'läntinen hämähäkki': { drop: (s) => { s.tone({ from: 900, to: 420, time: .3, gain: .06 }); }, snap: (s) => chomp(s, 380, .24), climb: (s) => chatter(s, 1500, .035, 0, 6, .07) },
  'itäinen hämähäkki': { drop: (s) => { s.tone({ from: 900, to: 420, time: .3, gain: .06 }); }, snap: (s) => chomp(s, 380, .24), climb: (s) => chatter(s, 1500, .035, 0, 6, .07) },
  'läntinen rotta': { turn: (s) => squeak(s, 2300, .045, 0, 2), pass: (s) => { squeak(s, 2600, .04, 0, 1); chatter(s, 2100, .03, .05, 5, .04); } },
  'itäinen rotta': { turn: (s) => squeak(s, 2300, .045, 0, 2), pass: (s) => { squeak(s, 2600, .04, 0, 1); chatter(s, 2100, .03, .05, 5, .04); } },
  'pimeän rotta': { turn: (s) => squeak(s, 2300, .045, 0, 2), pass: (s) => { squeak(s, 2600, .04, 0, 1); chatter(s, 2100, .03, .05, 5, .04); } },
  'käytävän seinähämähäkki': { pass: (s) => chatter(s, 1700, .045, 0, 7, .035) },
  'käytävän toinen seinähämähäkki': { pass: (s) => chatter(s, 1700, .045, 0, 7, .035) },
  'ylätason seinähämähäkki': { pass: (s) => chatter(s, 1700, .045, 0, 7, .035) },
  'ylätason toinen seinähämähäkki': { pass: (s) => chatter(s, 1700, .045, 0, 7, .035) },
  'pimeän seinähämähäkki': { pass: (s) => chatter(s, 1700, .045, 0, 7, .035) },
  'ylempi matka-arkku': { cue: (now, before) => (now.gape < .1 && !(before.gape < .1) ? 'slams' : now.squash > .05 && !(before.squash > .05) ? 'lands' : null), slams: (s) => { chomp(s, 140, .34); knock(s, 260, .16, .03); }, lands: (s) => thud(s, 85, .26) },
  'alempi matka-arkku': { cue: (now, before) => (now.gape < .1 && !(before.gape < .1) ? 'slams' : now.squash > .05 && !(before.squash > .05) ? 'lands' : null), slams: (s) => { chomp(s, 165, .34); knock(s, 260, .16, .03); }, lands: (s) => thud(s, 85, .26) },
  'hälytyslaserit': { live: (s) => { buzz(s, 110, .07, 0, .8, 112); s.tone({ from: 1760, to: 1740, time: .12, type: 'square', gain: .025 }); }, rest: (s) => s.tone({ from: 700, to: 180, time: .16, gain: .05 }) },
  'nouseva lakanakummitus': { turn: (s) => { flutter(s, 520, .12, 0, 4, .12); moan(s, 208, .07, .1, .9); }, pass: (s) => { flutter(s, 640, .16, 0, 3, .09); moan(s, 262, .09, 0, .6); } },
  'laskeva lakanakummitus': { turn: (s) => { flutter(s, 520, .12, 0, 4, .12); moan(s, 208, .07, .1, .9); }, pass: (s) => { flutter(s, 640, .16, 0, 3, .09); moan(s, 262, .09, 0, .6); } },
  'jyrkkä lakanakummitus': { turn: (s) => { flutter(s, 520, .12, 0, 4, .12); moan(s, 208, .07, .1, .9); }, pass: (s) => { flutter(s, 640, .16, 0, 3, .09); moan(s, 262, .09, 0, .6); } },
};
