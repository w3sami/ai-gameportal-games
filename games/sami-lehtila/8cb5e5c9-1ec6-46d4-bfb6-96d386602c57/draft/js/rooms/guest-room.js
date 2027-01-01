// the guest room: the folding bed is the clock of the room. It snaps upright
// and throws out the guest, who has never left. What is above the furniture floats
import { alarm, alarmAt, bed, bedAt, guest, guestAt, suitcase, suitcaseAt } from '../enemies/guest-room.js';
import { bedstead, blindWindow, dresser, floatingCase, hatDown, nightstand, pegs, pillow, trunk, view, wardrobe } from '../furniture/guest-room.js';
import { BED, BOLSTER, CASE, DRESSER, LUGGAGE, NIGHTSTAND, TOPPER, WARDROBE } from './guest-room-plan.js';
import { poly } from '../props.js';

export default {
  // moons and stars by turns on the paper
  wall: { paper: ['#4a6478', '#526d82', '#8fa9b8'], panel: ['#d8c8a6', '#7f8f8c', '#72827f', '#94a4a0', '#46524f'], first: 3.8,
    motif: (g, c) => { poly(g, c, .06, -.24, -.12, -.16, -.2, 0, -.12, .16, .06, .24, -.03, .08, -.03, -.08); poly(g, c, .02, .68, .06, .78, .16, .8, .06, .84, .02, .94, -.02, .84, -.12, .8, -.02, .78); } },
  build(room) {
    room.furniture(blindWindow, 1.3, 2, 2.9, [], { up: 4.5 });
    room.furniture(view, 8.6, 0, 0, [], { up: 5 });
    room.furniture(pegs, 16.6, 2.1, 0, [], { up: 5.6 });
    room.furniture('lamp', 14.9, 0, 0, [], { up: 9.9, cord: .9 });
    room.furniture('rug', 9.6, 5, 0, []);
    room.furniture(bedstead, BED.x, BED.w, BED.up, [BED.up]);
    const stand = (look, { x, w, up }) => room.furniture(look, x, w, up, [up]);
    stand(nightstand, NIGHTSTAND);
    stand(dresser, DRESSER);
    stand(wardrobe, WARDROBE);
    room.furniture(trunk, LUGGAGE.x, LUGGAGE.w, LUGGAGE.low, []);
    const float = (look, { x, w, up }) => room.furniture(look, x, w, 0, [up], { up });
    float(floatingCase, CASE);
    float(pillow('#cf7f9a', 3), BOLSTER);
    float(hatDown('#5b5470', '#b03a4a', 1.05, 4), TOPPER);
    room.ledge(LUGGAGE.x, LUGGAGE.up, LUGGAGE.w);
    room.trash([[11.45, DRESSER.up, 'cup'], [5.95, TOPPER.up, 'banana'], [17.25, LUGGAGE.up, 'sardines', { heldBy: 'pureva matkalaukku' }], [14.4, WARDROBE.up, 'sock'], [11.35, BOLSTER.up, 'bottle'], [17.8, CASE.up, 'chips']]);
    const SNAP = 'taittosänky', GUEST = 'yömyssyinen haamu', ALARM = 'matkaherätyskello', BITER = 'pureva matkalaukku';
    const rest = room.knob(SNAP, 'aika alhaalla (s)', [3, 1, 8]), flight = room.knob(GUEST, 'lennon kesto (s)', [4.2, 2.5, 9]);
    room.hazard(SNAP, bedAt(rest, flight), bed);
    room.hazard(BITER, suitcaseAt(room.knob(BITER, 'puraisujen väli (s)', [2.6, 1, 6])), suitcase);
    room.hazard(ALARM, alarmAt(room.knob(ALARM, 'juoksun kesto (s)', [3, 1.5, 7])), alarm);
    room.hazard(GUEST, guestAt(rest, flight), guest);
  },
};
