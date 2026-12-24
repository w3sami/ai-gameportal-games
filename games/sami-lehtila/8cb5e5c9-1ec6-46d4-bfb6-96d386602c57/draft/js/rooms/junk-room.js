// the junk room: everything broken is in one heap, and the heap breathes. It sleeps with
// a crowbar between its teeth, and its breath keeps an umbrella in the air above it
import { CLOCK, bike, bikeAt, fridge, fridgeAt, umbrella, umbrellaAt } from '../enemies/junk-room.js';
import { armchair, boat, bulb, crowbar, heap, mattress, shelf, skis, wall, washer } from '../furniture/junk-room.js';
import { BOAT, CHAIR, HEAP, MATTRESS, SHELF, TOP, WASHER } from './junk-room-plan.js';

export default {
  name: 'Romuvarasto', wall,
  items: { crowbar: (g, t, got) => { if (!got) crowbar(g, t); } },
  build(room) {
    const breath = room.knob('puuskuttava sateenvarjo', 'kasan hengitys (s)', [5.6, 3.5, 12]);
    room.furniture(bulb, 15.2, 0, 0, [], { up: 10.9 });
    room.furniture(skis, 18.1, .6, 3.4, []);
    room.furniture(boat, BOAT.x, BOAT.w, 0, [BOAT.up], { up: BOAT.up });
    room.furniture(shelf, SHELF.x, SHELF.w, 0, [SHELF.up], { up: SHELF.up });
    room.furniture(washer, WASHER.x, WASHER.w, WASHER.up, [WASHER.up]);
    room.furniture(armchair, CHAIR.x, CHAIR.w, CHAIR.up - HEAP.top, [CHAIR.up - HEAP.top], { up: HEAP.top });
    room.furniture(heap(breath), HEAP.x, HEAP.w, HEAP.top, []);
    room.ledge(HEAP.x, HEAP.brow, HEAP.w);
    room.ledge(TOP.x, HEAP.top, TOP.w);
    room.furniture(mattress, MATTRESS.x, MATTRESS.w, MATTRESS.up, [MATTRESS.up], { bounce: 6.6 });
    room.trash([[2.2, BOAT.up, 'fish'], [5.6, HEAP.brow, 'sardines'], [9.8, CHAIR.up, 'pizza'], [12.75, HEAP.top, 'can'], [14, HEAP.brow, 'banana'], [17.4, SHELF.up, 'bottle']]);
    const cold = (name, range) => room.knob('hyinen jääkaappi', name, range);
    room.hazard('hyinen jääkaappi', fridgeAt(cold('ovi kiinni (s)', [2.2, .8, 6]), cold('puhallus (s)', [1.3, .4, 3])), fridge);
    room.hazard('puuskuttava sateenvarjo', umbrellaAt(breath), umbrella);
    room.hazard('itsekseen ajava polkupyörä', bikeAt(room.knob('itsekseen ajava polkupyörä', 'vauhti', [4.6, 2, 9])), bike);
    room.flinger(CLOCK, '#ff4a4a', 'pirisevä herätyskello', 8, 1.3, 1.9, 0, [[18.2, SHELF.up], [13.7, HEAP.brow]]);
  },
};
