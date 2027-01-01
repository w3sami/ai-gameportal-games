// a part of the sewer, 30 wide, from x 130 of the house on. Big pipes to walk on, and the slimes that live in
// them: each keeps one stretch and moves in a way of its own. The pipe in the west is where to watch from
import { creeper, creeperAt, parter, parterAt, shooter, shooterAt } from '../enemies/pipe-tunnel.js';
import { JOINT, copper, joint, mouth, teal } from '../furniture/pipe-tunnel.js';
import { drainpipe } from '../furniture/outfall.js';
import { sewerWall, sludge } from '../furniture/sewer.js';
import { LEFT, MOUTHS, PARTING, REST, RIGHT, ROUND, STAND } from './pipe-tunnel-plan.js';

export default {
  dark: true, wall: sewerWall({ part: 5, arches: [[16.7, 1, 1.2], [25.15, 1, 1.2]] }),
  build(room) {
    room.furniture(drainpipe, 7.15, 1.6, 0, [], { up: 2.9 }); // only to look at, behind the joining pipe
    room.furniture(joint, JOINT[0], JOINT[2], 0, [], { up: JOINT[1] });
    for (const [x, up] of MOUTHS) room.furniture(mouth, x - STAND.rim / 2, STAND.rim, up, [up]);
    for (const [look, [x, up, w]] of [[copper, REST], [copper, ROUND], [teal, LEFT], [teal, RIGHT]]) room.furniture(look, x, w, 0, [up], { up });
    const [, tall] = MOUTHS;
    room.trash([[1.8, REST[1], 'can'], [tall[0], tall[1], 'sock', { under: true }], [ROUND[0] + ROUND[2] / 2, ROUND[1], 'cup', { under: true }], [PARTING, .36, 'pizza', { under: true }], [25.15, 1.95, 'drumstick', { under: true }], [28.4, RIGHT[1], 'noodles']]);
    const shoots = (name, range) => room.knob('putkilima', name, range), parts = (name, range) => room.knob('jakautuva lima', name, range);
    room.hazard('putkilima', shooterAt(shoots('matka putkesta toiseen (s)', [1, .4, 3]), shoots('nousun korkeus', [1.7, .8, 2.6])), shooter);
    const rounds = (name, range) => room.knob('kiertävä lima', name, range);
    room.hazard('kiertävä lima', creeperAt(ROUND, rounds('kierros putken ympäri (s)', [7, 4, 16])), creeper);
    room.hazard('kiertävä lima', creeperAt(RIGHT, rounds('kierros oikean putken ympäri (s)', [5, 3, 12])), creeper);
    room.hazard('jakautuva lima', parterAt(parts('hypyn kesto (s)', [.5, .3, 1.2]), parts('hypyn korkeus', [.6, .2, 1.2])), parter);
    room.light('liejuvesi', sludge({ part: 5 }));
  },
};
