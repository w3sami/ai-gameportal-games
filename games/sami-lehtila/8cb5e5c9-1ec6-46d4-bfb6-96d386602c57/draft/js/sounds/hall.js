// The hall: the clothes that fly.
import { chatter, flutter, knock, squeak, thud, whoosh } from './palette.js';

export default {
  'lentävä lenkkari': { wake: (s) => squeak(s, 900, .06), fly: (s) => { whoosh(s, 420, .2); squeak(s, 700, .04, .1, 1); }, sleep: (s) => thud(s, 150, .22) },
  'lentävä korkokenkä': { wake: (s) => chatter(s, 1100, .1, 0, 2, .09), fly: (s) => whoosh(s, 620, .18), sleep: (s) => knock(s, 1250, .2) },
  'lentävä saapas': { wake: (s) => thud(s, 120, .16), fly: (s) => whoosh(s, 280, .24, 0, .34), sleep: (s) => thud(s, 95, .34) },
  'lentävä hattu': { wake: (s) => flutter(s, 1500, .07, 0, 2), fly: (s) => whoosh(s, 700, .13, 0, .4), sleep: (s) => flutter(s, 700, .1, 0, 1) },
  'lentävä takki': { wake: (s) => flutter(s, 900, .1, 0, 3), fly: (s) => flutter(s, 800, .2, 0, 6, .09), sleep: (s) => flutter(s, 500, .15, 0, 2) },
};
