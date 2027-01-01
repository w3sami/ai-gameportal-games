// the junk room: everything broken is in one heap, and the heap breathes. It sleeps
// with a key in its open mouth and wakes when the key is taken, and
// its breath keeps an umbrella in the air above it
import { speedLines } from '../enemies/attic.js';
import { bike, bikeAt, chasing, clock, clockAt, fridge, fridgeAt, pressed, springs, springsAt, umbrella, umbrellaAt } from '../enemies/junk-room.js';
import { waitingKey } from '../keys.js';
import { armchair, boat, bulb, heap, mattress, shelf, skis, wall, washer } from '../furniture/junk-room.js';
import { BOAT, CHAIR, HEAP, MATTRESS, SHELF, TOP, WASHER } from './junk-room-plan.js';

export default {
  wall, items: { junkKey: waitingKey('junkKey') },
  build(room) {
    const breath = room.knob('puuskuttava sateenvarjo', 'kasan hengitys (s)', [5.6, 3.5, 12]);
    room.furniture(bulb, 15.2, 0, 0, [], { up: 10.9 });
    room.furniture(skis, 18.1, .6, 3.4, []);
    room.furniture(boat, BOAT.x, BOAT.w, 0, [BOAT.up], { up: BOAT.up });
    room.furniture(shelf, SHELF.x, SHELF.w, 0, [SHELF.up], { up: SHELF.up });
    room.furniture(washer, WASHER.x, WASHER.w, WASHER.up, [WASHER.up]);
    room.furniture(armchair, CHAIR.x, CHAIR.w, CHAIR.up - HEAP.top, [CHAIR.up], { up: HEAP.top });
    room.furniture(heap(breath), HEAP.x, HEAP.w, HEAP.top, []);
    room.ledge(HEAP.x, HEAP.brow, HEAP.w);
    room.ledge(TOP.x, HEAP.top, TOP.w);
    room.furniture(mattress, MATTRESS.x, MATTRESS.w, MATTRESS.up, [MATTRESS.sunk], { bounce: MATTRESS.bounce });
    room.mind('jousipatja', pressed);
    room.hazard('jousipatja', springsAt, springs, { mind: 'jousipatja' });
    room.trash([[2.2, BOAT.up, 'fish'], [5.6, HEAP.brow, 'sardines'], [9.8, CHAIR.up, 'pizza'], [12.75, HEAP.top, 'can'], [14, HEAP.brow, 'banana'], [17.4, SHELF.up, 'bottle']]);
    const cold = (name, range) => room.knob('hyinen jääkaappi', name, range);
    room.hazard('hyinen jääkaappi', fridgeAt(cold('ovi kiinni (s)', [2.2, .8, 6]), cold('puhallus (s)', [1.3, .4, 3])), fridge);
    room.hazard('puuskuttava sateenvarjo', umbrellaAt(breath), umbrella);
    const ride = (name, range) => room.knob('itsekseen ajava polkupyörä', name, range);
    const pace = ride('vauhti', [4.6, 2, 9]), turn = ride('kääntymisen kesto (s)', [.8, .3, 2]);
    room.mind('polkupyörä', chasing(pace, turn, ride('kiihdytys (kertaa vauhti)', [1.9, 1, 3])));
    room.hazard('itsekseen ajava polkupyörä', bikeAt(pace, turn, ride('mutkittelu', [.25, 0, .8])), (g, h, t) => { speedLines(g, h, t); bike(g, h, t); }, { mind: 'polkupyörä' });
    const ring = (name, range) => room.knob('pirisevä herätyskello', name, range);
    room.hazard('pirisevä herätyskello', clockAt([[18.2, SHELF.up], [13.7, HEAP.brow]], ring('uni (s)', [1, .2, 5]), ring('lentovauhti', [8, 3, 16]), ring('kaaren korkeus', [1.3, 0, 4])), clock);
  },
};
