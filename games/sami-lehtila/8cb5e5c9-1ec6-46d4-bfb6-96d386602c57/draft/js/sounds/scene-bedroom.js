// The sounds of the new goldfish (chores.js, goldfish), laid on its time in scenes.json. The drawer, the clothes, the water and the glass are recordings (files/scene-bedroom-…).
import { drip, flutter, some, whoosh } from './palette.js';

export default {
  // a piece of clothing flies out of the drawer: a short rush of air, and the cloth flaps in it
  vaatteet: { lentää: (s) => { const f = some(480, 680); whoosh(s, f, .16, 0, .24); flutter(s, f * 2.2, .07, .1, 4, .07); } },
  // flakes fall on the water, light and uneven
  ruoka: { ripisee: (s) => { for (let i = 0; i < 9; i++) drip(s, some(1500, 2600), some(.035, .07), i * .1 + some(0, .06)); } },
  // the fish snaps up a flake: its lips, and the bubble that comes after
  kala: { nappaa: (s) => { const f = some(420, 520); drip(s, f, .16); drip(s, f * 1.5, .09, .09); } },
};
