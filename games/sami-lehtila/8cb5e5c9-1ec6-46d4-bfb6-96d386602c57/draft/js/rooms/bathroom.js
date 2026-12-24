// the upstairs bathroom: the tub runs over again and again. While the floor is under
// water one crosses it on what floats; the fish, the sponge and the razor keep the air
import { fish, fishAt, razor, razorAt, sponge, spongeAt, water, waterAt } from '../enemies/bathroom.js';
import { basket, board, boat, boiler, bottles, commode, hook, keg, mirror, porthole, towels, tub, wall, washstand } from '../furniture/bathroom.js';
import { DECK, RAZOR, TUB, flow } from './bathroom-plan.js';

export default {
  name: 'Kylpyhuone', wall, items: {},
  build(room) {
    flow.dry = room.knob('tulviva kylpyvesi', 'kuivaa sekuntia', [4.6, 2, 10]);
    flow.high = room.knob('tulviva kylpyvesi', 'vettä sekuntia', [2.3, 1, 8]);
    const high = room.knob('loikkiva kultakala', 'hypyn korkeus', [3.7, 1.5, 4.5]);
    const rest = room.knob('pomppiva pesusieni', 'lepo hyppyjen välissä', [1, .6, 3]);
    const reach = room.knob('heiluva partaveitsi', 'heilahduksen laajuus', [RAZOR.reach, .3, 1]);
    room.furniture(mirror, 4.4, 0, 0, [], { up: 5.35 });
    room.furniture(porthole, 14.2, 0, 0, [], { up: 8.6 });
    room.furniture(washstand, 2.9, 3, 2.5, [2.5]);
    room.furniture(boiler, 9.4, 2.8, 0, [7.4], { up: 7.4 });
    room.furniture(tub, TUB.x, TUB.w, TUB.h, []);
    room.furniture(board, 8.75, 1.5, 0, [2.2], { up: 2.2 });
    room.furniture(basket, 6.6, 1.3, DECK, [DECK]);
    room.furniture(boat, 12.95, 1.5, DECK, [DECK]);
    room.furniture(keg, 15.05, 1, DECK, [DECK]);
    room.furniture(commode, 16.4, 1.9, 2.6, [2.6]);
    room.furniture(towels, 6.4, 2.3, 0, [4.8], { up: 4.8, colors: ['#d8604e', '#e8c35a', '#4f8fc4'] });
    room.furniture(towels, 12.9, 2.4, 0, [5], { up: 5, colors: ['#6fb08a', '#e6a2b4', '#6fb08a'] });
    room.furniture(bottles, 2.4, 3.8, 0, [8.6], { up: 8.6, things: [[.45, '#7f6fae', .55], [.95, '#4f9a78', .75], [3.3, '#d8604e', .6]] });
    room.furniture(bottles, 15.9, 2.6, 0, [7.6], { up: 7.6, things: [[2.3, '#4f8fc4', .5]] });
    room.furniture(hook, RAZOR.x, 0, 0, [], { up: RAZOR.up });
    room.trash([[3.5, 2.5, 'bottle'], [8.1, 4.8, 'can'], [10.6, 7.4, 'pizza'], [13.3, 5, 'banana'], [16.5, 7.6, 'chips'], [4.4, 8.6, 'cup']]);
    room.hazard('heiluva partaveitsi', razorAt(reach), razor);
    room.hazard('loikkiva kultakala', fishAt(high), fish);
    room.hazard('pomppiva pesusieni', spongeAt(rest), sponge);
    room.hazard('tulviva kylpyvesi', waterAt, water);
  },
};
