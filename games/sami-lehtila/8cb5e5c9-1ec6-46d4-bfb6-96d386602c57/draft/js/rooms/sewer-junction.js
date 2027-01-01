// a part of the sewer, 30 wide, from x 70 of the house on. On either side
// of its middle a crocodile keeps the sludge and a spider hangs from the ceiling; the trash floats where they go.
// The right hand spider hangs over a pit,
// and a drain pipe on the wall pours sludge down near the middle
import { croc, gaperAt, hanger, yoyoAt } from '../enemies/sewer-junction.js';
import { drainpipe } from '../furniture/outfall.js';
import { sewerWall, sludge } from '../furniture/sewer.js';
import { web } from '../furniture/sewer-junction.js';
import { CEILING, THREADS } from './sewer-junction-plan.js';

const AFLOAT = .36, WEB = 2.4;

export default {
  dark: true, wall: sewerWall({ part: 3, arches: [[6, 1.9, 2], [23, 1.9, 2]] }),
  build(room) {
    for (const x of THREADS) room.furniture(web, x - WEB / 2, WEB, 0, [], { up: CEILING });
    room.furniture(drainpipe, 16.55, 1.6, 0, [], { up: 3.5 }); // only to look at
    room.trash([[1.6, 'bottle'], [5, 'fish'], [10.2, 'pizza'], [18.9, 'apple'], [21.8, 'chips'], [27, 'banana']].map(([x, kind]) => [x, AFLOAT, kind, { under: true }]));
    // the two sides keep different time
    const croco = (label, way, speed, hold) => room.hazard(label, gaperAt(way, room.knob(label, 'uintivauhti', [speed, .5, 4]), room.knob(label, 'kita auki (s)', [hold, .3, 3])), croc);
    const hangs = (label, x, wait, hold, late) => room.hazard(label, yoyoAt(x, room.knob(label, 'aika ylhäällä (s)', [wait, .2, 4]), room.knob(label, 'aika alhaalla (s)', [hold, .2, 3]), late), hanger);
    croco('ammottava krokotiili', [3.6, 6.4], 1.5, .9); hangs('jojohämähäkki', THREADS[0], 1, .8, 0);
    croco('toinen krokotiili', [16.6, 19.2], 1.3, 1.1); hangs('toinen hämähäkki', THREADS[1], 1.5, .6, 1.7);
    room.pit(24.55, 4.95);
    room.light('liejuvesi', sludge({ part: 3 }));
  },
};
