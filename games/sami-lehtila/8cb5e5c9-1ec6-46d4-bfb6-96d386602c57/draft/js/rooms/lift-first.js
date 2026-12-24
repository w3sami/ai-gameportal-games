// the lift's waiting hall on the first floor: a small museum on either side of the
// shaft, whose lift boy still works, on a lift of his own
import { boy, boyAt, hand, handAt, lizard, lizardAt, vase, vaseAt } from '../enemies/lift-first.js';
import { WALL, bracket, cabinet, caryatid, column, dial, hippo, ledge, moonLift, pilaster, rails, rope, shaft, spots } from '../furniture/lift-first.js';
import { BONES, CABINET, CASE, CATS, COLUMN, LEFT, MASKS, RIGHT, SHAFT, SLAB, VASES } from './lift-first-plan.js';

export default {
  name: 'Hissi 2. krs', wall: WALL,
  build(room) {
    const shelf = ([x, up, w], holds) => room.furniture(ledge, x, w, 0, [up], { up, holds });
    room.furniture(shaft, SHAFT[0], SHAFT[1] - SHAFT[0], 11.5, []);
    room.furniture(pilaster, SHAFT[0] - .42, .42, 11.5, []);
    room.furniture(pilaster, SHAFT[1], .42, 11.5, [], { button: true });
    room.furniture(spots, 12.7, 4.1, 0, [], { up: 11.1, aims: [[3.2, 0, 6.2], [.95, .01, 8.7, .15]] });
    room.furniture(dial, 6.98, 0, 0, [], { up: 4.45 });
    room.furniture('portrait', 1.95, 0, 0, [], { up: 6.08, who: moonLift });
    room.furniture('portrait', 18.45, 0, 0, [], { up: 4.1, who: hippo });
    room.furniture(rails, CASE.x, 0, 0, []);
    room.furniture(cabinet, CABINET[0], CABINET[2], CABINET[1], [CABINET[1]]);
    shelf(MASKS, [['mask', .5, .8]]);
    shelf(LEFT, []);
    shelf(CATS, [['cat', 2.1], ['amphora', 1.45]]);
    room.furniture(column, COLUMN[0], COLUMN[2], COLUMN[1], [COLUMN[1]]);
    room.furniture(caryatid, SLAB[0], SLAB[2], SLAB[1], [SLAB[1]]);
    shelf(RIGHT, []);
    shelf(BONES, [['jaws', .85]]);
    for (const v of VASES) room.furniture(bracket, v.x, 0, 0, [], { up: v.up });
    room.furniture(rope, 14.85, 2.1, 0, []);
    room.trash([[2.4, 4.9, 'cup'], [7.35, 7.1, 'can'], [1, 9.3, 'pizza'], [13.1, 2.4, 'banana'], [12.6, 7.1, 'bottle'], [17.6, 9.3, 'chips']]);
    room.hazard('hissipojan keppi', boyAt, boy);
    room.hazard('kipsikäsi', handAt, hand);
    VASES.forEach((v) => room.hazard('horjuva maljakko', vaseAt(v), vase));
    room.hazard('lentoliskon luuranko', lizardAt, lizard);
  },
};
