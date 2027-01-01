// the lift's waiting hall on the first floor: a small museum on either side of the
// shaft, whose exhibits have come to life
import { hand, lizard, lizardAt, shyHand, vase, vaseRound } from '../enemies/lift-first.js';
import { WALL, bracket, cabinet, caryatid, column, dial, hippo, ledge, moonLift, pilaster, rope, shaft, spots } from '../furniture/lift-first.js';
import { BONES, CABINET, CATS, COLUMN, LEFT, MASKS, RIGHT, SHAFT, SLAB, VASES } from './lift-first-plan.js';

export default {
  wall: WALL,
  build(room) {
    const shelf = ([x, up, w], holds, more) => room.furniture(ledge, x, w, 0, [up], { up, holds, ...more });
    room.furniture(shaft, SHAFT[0], SHAFT[1] - SHAFT[0], 11.5, []);
    room.furniture(pilaster, SHAFT[0] - .42, .42, 11.5, []);
    room.furniture(pilaster, SHAFT[1], .42, 11.5, [], { button: true });
    room.furniture(spots, 12.7, 4.1, 0, [], { up: 11.1, aims: [[3.2, 0, 6.2], [.95, .01, 8.7, .15]] });
    room.furniture(dial, 6.98, 0, 0, [], { up: 4.45 });
    room.furniture('portrait', 1.95, 0, 0, [], { up: 6.08, who: moonLift });
    room.furniture('portrait', 18.45, 0, 0, [], { up: 4.1, who: hippo });
    room.furniture(cabinet, CABINET[0], CABINET[2], CABINET[1], [CABINET[1]]);
    // one gets on the solid ones only by a jump round their ends
    shelf(MASKS, [['mask', .5, .8]]);
    shelf(LEFT, [], { solid: .4 });
    shelf(CATS, [['cat', 2.1], ['amphora', 1.45]], { solid: .4 });
    room.furniture(column, COLUMN[0], COLUMN[2], COLUMN[1], [COLUMN[1]]);
    room.furniture(caryatid, SLAB[0], SLAB[2], SLAB[1], [SLAB[1]]);
    shelf(RIGHT, []);
    shelf(BONES, [['jaws', .85]]);
    for (const { stops: [[up, x]] } of VASES) room.furniture(bracket, x, 0, 0, [], { up });
    room.furniture(rope, 14.85, 2.1, 0, []);
    room.trash([[2.4, 4.9, 'cup'], [7.35, 7.1, 'can'], [1, 9.3, 'pizza'], [13.1, 2.4, 'banana'], [12.6, 7.1, 'bottle'], [17.6, 9.3, 'chips']]);
    const fright = shyHand(room.knob('kipsikäsi', 'pakenemisen nopeus', [8, 4, 14]));
    room.mind('hand', fright.react); room.hazard('kipsikäsi', fright.at, hand, { mind: 'hand' });
    const wait = room.knob('horjuva maljakko', 'varoitus ennen loikkaa (s)', [.9, .5, 3]);
    VASES.forEach(({ stops, near }, i) => {
      const mind = `vase ${i}`, { react, at } = vaseRound(stops, near, wait);
      room.mind(mind, react); room.hazard('horjuva maljakko', at, vase, { mind });
    });
    room.hazard('lentoliskon luuranko', lizardAt, lizard);
  },
};
