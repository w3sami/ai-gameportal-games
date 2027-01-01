// the west end of the sewer, 30 wide, from x -20 of the house on: raised bricks and sludge up to
// the shins. West of the ladder is a key, two jumps away over the sludge, and east of it a crocodile keeps the sludge
// and the lump of fat throws him up to what is high
import { croc, crocAt, fly, flyAt, slime, slimeAt } from '../enemies/sewer-west.js';
import { croc as lurker, gaperAt } from '../enemies/sewer-junction.js';
import { barrels, catwalk, cornice, fatberg, pier, pillar, pipe, redLamp, spout } from '../furniture/sewer-west.js';
import { sewerWall, sludge } from '../furniture/sewer.js';
import { BARRELS, CATWALK, FATBERG, KEY_LEDGE, LAMP, LANDING, LURKER, PILLAR, PIPE, SPOUT, STUMP } from './sewer-west-plan.js';

export default {
  dark: true, wall: sewerWall({ part: 0, arches: [[20.3, 1.7, 2], [1.7, 1.1, 1.6]] }),
  build(room) {
    const stands = (look, [x, up, w], more) => room.furniture(look, x, w, up, [up], more), hangs = (look, [x, up, w]) => room.furniture(look, x, w, 0, [up], { up });
    room.furniture(spout, SPOUT[0], SPOUT[2], SPOUT[1], []);
    stands(pier, LANDING); stands(pier, STUMP); hangs(cornice, [KEY_LEDGE.x, KEY_LEDGE.up, KEY_LEDGE.w]);
    room.furniture(redLamp, LAMP.x, 0, 0, [], { up: LAMP.up }); room.lamp(LAMP.x, LAMP.up, LAMP.reach, '#ff3b2a');
    stands(barrels, BARRELS); stands(pillar, PILLAR);
    hangs(pipe, PIPE); hangs(catwalk, CATWALK);
    stands(fatberg, FATBERG, { bounce: 2.4, drop: 1.4 });
    room.trash([[5.8, STUMP[1], 'sardines'], [11.1, LANDING[1], 'sock'], [13.1, 1.9, 'bottle'], [17.2, 3, 'noodles'], [22.4, 3.2, 'drumstick'], [25.2, 1.25, 'banana'], [28.7, 3.2, 'balloon']]);
    const crocs = (name, range) => room.knob('viemärikrokotiili', name, range), slimes = (name, range) => room.knob('limaläjä', name, range);
    room.actor('väijyvä krokotiili', gaperAt(LURKER, 1.1, 1.2), lurker);
    room.hazard('viemärikrokotiili', crocAt(crocs('uintivauhti', [1.7, .6, 5]), crocs('loikan korkeus', [4.3, 2, 4.8])), croc);
    room.hazard('limaläjä', slimeAt(slimes('hypyn kesto (s)', [.75, .4, 1.5]), slimes('hypyn korkeus', [.6, .3, 1.2])), slime);
    room.hazard('lihava kärpänen', flyAt(room.knob('lihava kärpänen', 'kierros (s)', [4.2, 2, 9])), fly);
    room.light('liejuvesi', sludge({ part: 0 }));
  },
};
