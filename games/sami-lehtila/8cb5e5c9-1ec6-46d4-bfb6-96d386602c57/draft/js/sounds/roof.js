// The roof: the stork, the bats and the raccoon with its barrels.
import { as, clang, either, every, flutter, growl, knock, rolls, some, squeak, thud, whoosh } from './palette.js';

export default {
  haikara: { cue: either(as('coil', 'clatters'), as('out', 'strikes')), clatters: (s) => { for (let i = 0; i < 9; i++) knock(s, 1050, .13, i * .045); }, strikes: (s) => { whoosh(s, 620, .24, 0, .14); knock(s, 700, .3, .1); } },
  lepakko: { turn: (s) => squeak(s, 3300, .035, 0, 3), pass: (s) => flutter(s, 700, .17, 0, 5, .05) },
  tynnyri: { cue: (now, before) => (now.burst !== undefined && before.burst === undefined ? 'breaks' : now.vx && !before.vx ? 'lands' : every(.5, 'rolls', (h) => !!h.vx && h.burst === undefined)(now, before)), lands: (s) => { thud(s, 90, .3); knock(s, 260, .2); }, rolls: (s) => rolls(s, 130, .16, 0, .6), breaks: (s) => { for (let i = 0; i < 6; i++) knock(s, some(260, 620), .26, i * .04); clang(s, 420, .14, .05, .3); } },
  pesukarhu: { cue: (now, before) => (now.air && !before.air ? 'hops' : before.hold > .7 && !(now.hold > .7) ? 'throws' : null), hops: (s) => { for (let i = 0; i < 4; i++) squeak(s, 1150, .05, i * .07, 1); }, throws: (s) => { growl(s, 190, .14, 0, .3); whoosh(s, 300, .2, .1); } },
};
