// a part of the sewer, 30 wide, from x 190 of the house on. The way in from the back yard. The sludge runs down into
// three pits: two on the way west, and one on the way to the trash by the east wall. It pours
// out of two drain pipes on the wall, between the pits
import { drainpipe } from '../furniture/outfall.js';
import { sewerWall, sludge } from '../furniture/sewer.js';

export default {
  dark: true, wall: sewerWall({ part: 7, arches: [[26, 1.7, 2]] }),
  build(room) {
    for (const [x, w] of [[4, 5.4], [13.55, 3.8], [25.05, 5.4]]) room.pit(x, w); // a jump from the very edge clears 7
    for (const x of [9.3, 17.7]) room.furniture(drainpipe, x - .8, 1.6, 0, [], { up: 3.6 }); // only to look at
    room.trash([[29.3, -.05, 'drumstick']]); // sunk in the sludge
    room.light('liejuvesi', sludge({ part: 7 }));
  },
};
