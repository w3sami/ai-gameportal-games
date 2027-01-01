// The sounds of Viljo changing into his suit (chores.js, suit), laid on its time in scenes.json. What flies out of the closet sounds here; the clothes, the slipper on the floor, the robe in
// the basket and the zip are recordings, files/scene-wardrobe-*. The game itself plays the doors, the bumps in the closet, the robe's leap and the ta-daa.
import { flutter, some, thud, whoosh } from './palette.js';

export default {
  tossu: {
    // it turns once round in the air on its way down, .9 s
    'lentää': (s) => { const f = some(520, 620); whoosh(s, f, .16, 0, .24); whoosh(s, f * .8, .13, .42, .24); },
    // its rubber sole flat on the floor, in place of the recording
    'vara-lätkähtää': (s) => { s.noise({ from: 1700, to: 600, time: .05, gain: .3 }); thud(s, 150, .22, .005); },
  },
  sukka: {
    // a light thing goes up and falls: a whistle that slides down, .8 s
    'lentää': (s) => { const k = some(.95, 1.05); s.tone({ from: 1250 * k, to: 520 * k, time: .8, gain: .06, rise: .12 }); whoosh(s, 900 * k, .06, 0, .3); },
    // and slaps softly on the edge of the basket, where its foot swings
    'jää roikkumaan': (s) => { flutter(s, some(620, 760), .2, 0, 2, .09); s.tone({ from: 300, to: 170, time: .08, gain: .12 }); },
  },
  takki: {
    // the long robe flaps as it flies: one flap of cloth recorded, four times, each softer
    'lepattaa': (s) => { for (let i = 0; i < 4; i++) s.file('scene-wardrobe-takki-lepattaa.mp3', { gain: .8 - i * .14, rate: some(.82, 1), wait: i * .19 }); },
    'vara-lepattaa': (s) => { whoosh(s, 380, .16, 0, .4); flutter(s, some(850, 1000), .2, .08, 7, .1); },
  },
};
