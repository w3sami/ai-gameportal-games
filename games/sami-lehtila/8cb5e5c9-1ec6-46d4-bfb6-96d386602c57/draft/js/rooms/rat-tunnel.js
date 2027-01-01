// a part of the sewer, 30 wide, from x 10 of the house on. The sludge runs down into four
// pits, with a short stretch of floor between each two: the key is on the middle one, the trash on the last.
// The sludge pours out of a drain pipe over each of the three
import { drainpipe } from '../furniture/outfall.js';
import { sewerWall, sludge } from '../furniture/sewer.js';

export default {
  dark: true, wall: sewerWall({ part: 1, arches: [[8, 1.3, 1.6], [26, 1.3, 1.6]] }),
  build(room) {
    for (const [x, w] of [[7.6, 3.4], [13.5, 3.2], [19.9, 4], [26.6, 4.2]]) room.pit(x, w);
    for (const x of [10.6, 16.5, 23.2]) room.furniture(drainpipe, x - .8, 1.6, 0, [], { up: 3.4 }); // only to look at
    room.trash([[22.35, .36, 'can']]); // afloat, clear of what pours
    room.light('liejuvesi', sludge({ part: 1 }));
  },
};
