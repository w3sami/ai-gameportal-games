// a part of the sewer, 30 wide, from x 160 of the house on. Two green lurkers of the kind that lives under the bed lie in
// the sludge, and a pipe over them blows steam down: one keeps moving for the paws and stops for the steam
import { lurking, nozzle, paw, pawAt, steamAt } from '../enemies/sewer-east.js';
import { steamPipe } from '../furniture/sewer-east.js';
import { sewerWall, sludge } from '../furniture/sewer.js';
import { LURKERS, NOZZLES, PIPE } from './sewer-east-plan.js';

const AFLOAT = .36;

export default {
  dark: true, wall: sewerWall({ part: 6, arches: [[13.75, 1.5, 1.4], [26, 1.2, 1.6]] }),
  build(room) {
    room.furniture(steamPipe, PIPE.x, PIPE.w, 0, [], { up: PIPE.up });
    room.trash([[5.3, 'can'], [10.2, 'banana'], [13.75, 'pizza'], [17.3, 'bottle'], [22, 'sardines'], [28, 'sock']].map(([x, kind]) => [x, AFLOAT, kind, { under: true }]));
    const PAW = 'vihreä liejuhirviö', STEAM = 'höyryputken suutin';
    const wait = room.knob(PAW, 'odotus ennen nostoa (s)', [.45, .1, 1.5]), hold = room.knob(PAW, 'käpälä tärisee ylhäällä (s)', [.8, 0, 2]);
    LURKERS.forEach((m, i) => { room.mind(`lurker ${i}`, lurking(m, wait, hold)); room.hazard(PAW, pawAt(m, hold), paw, { mind: `lurker ${i}` }); });
    const cycle = room.knob(STEAM, 'puhallusten väli (s)', [3.4, 2, 8]), blow = room.knob(STEAM, 'puhallus (s)', [1.2, .4, 3]);
    NOZZLES.forEach((x, n) => room.hazard(STEAM, steamAt(x, n, cycle, blow), nozzle));
    room.light('liejuvesi', sludge({ part: 6 }));
  },
};
