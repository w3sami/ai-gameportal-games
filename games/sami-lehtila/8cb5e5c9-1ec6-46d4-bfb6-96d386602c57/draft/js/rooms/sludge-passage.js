// a part of the sewer, 30 wide, from x 40 of the house on: sewer mouths high in the wall pour
// sludge to the floor, every other one at a time, and the way goes from grating to grating between the falls
import { crawler, crawlerAt, fall, fallAt } from '../enemies/sludge-passage.js';
import { sewerWall, sludge } from '../furniture/sewer.js';
import { grate, mouth } from '../furniture/sludge-passage.js';
import { CRAWLS, GRATES, MOUTH, MOUTHS, lipOf } from './sludge-passage-plan.js';

const AFLOAT = .36; // how high trash floats in the sludge

export default {
  dark: true, wall: sewerWall({ part: 2, slime: [[6.4, 5, 1.6, 1.4], [27.6, 5, 2, 1.2]] }),
  build(room) {
    const round = room.knob('lieteputous', 'putouksen kierros (s)', [4.8, 3.6, 9]), pours = room.knob('lieteputous', 'valumisen kesto (s)', [1.5, .6, 2.4]);
    const crawl = room.knob('lietemöykky', 'edestakainen matka (s)', [5.6, 3.6, 12]);
    for (const m of MOUTHS) room.furniture(mouth, m.x - MOUTH.w / 2, MOUTH.w, 0, [], { up: m.up, long: lipOf(m) });
    for (const [x, up, w] of GRATES) room.furniture(grate, x, w, 0, [up], { up });
    room.trash([[.9, 2.3, 'can'], [6.1, AFLOAT, 'chips', { under: true }], [11.35, 2.2, 'banana'], [15.05, AFLOAT, 'pizza', { under: true }], [22.4, 1.9, 'sock'], [28.7, 3.2, 'cup']]);
    MOUTHS.forEach((_, n) => room.hazard('lieteputous', fallAt(n, round, pours), fall));
    CRAWLS.forEach((_, n) => room.hazard('lietemöykky', crawlerAt(n, crawl), crawler));
    room.light('liejuvesi', sludge({ part: 2 }));
  },
};
