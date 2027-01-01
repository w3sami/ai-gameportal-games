// the upstairs bathroom: the tub gushes over again and again, and the water runs out to
// both doors, thinner all the way; the fish, the sponge and the razor blade keep the air
import { blade, bladeAt, fish, fishAt, sponge, spongeAt, water, waterAt } from '../enemies/bathroom.js';
import { MIRROR_X, basket, board, boat, boiler, bottles, commode, keg, mirror, porthole, towels, tub, wall, washstand, watched } from '../furniture/bathroom.js';
import { TALL, TUB, flow } from './bathroom-plan.js';

export default {
  wall, items: {},
  build(room) {
    flow.dry = room.knob('tulviva kylpyvesi', 'kuivaa sekuntia', [3.2, 1.5, 10]);
    flow.spread = room.knob('tulviva kylpyvesi', 'leviää sekuntia', [2.8, 1.5, 6]);
    flow.stand = room.knob('tulviva kylpyvesi', 'seisoo sekuntia', [1, 0, 5]);
    flow.gush = room.knob('tulviva kylpyvesi', 'ryöpyn korkeus', [1.4, .7, 2.2]);
    const high = room.knob('loikkiva kultakala', 'hypyn korkeus', [3.7, 1.5, 4.5]);
    const rest = room.knob('pomppiva pesusieni', 'lepo hyppyjen välissä', [1, .6, 3]);
    const many = room.knob('pomppiva pesusieni', 'kuplien määrä', [1, 0, 3]);
    const stays = room.knob('pomppiva pesusieni', 'vaahto säilyy sekuntia', [2, .3, 8]);
    const whirr = {
      period: room.knob('pyörivä partaterä', 'kierros sekuntia', [6.5, 3, 14]),
      speed: room.knob('pyörivä partaterä', 'pyörimisnopeus', [13, 3, 36]),
    };
    room.mind('mirror', watched);
    room.furniture(mirror, MIRROR_X, 0, 0, [], { up: 4.85, mind: 'mirror', sees: true });
    room.furniture(porthole, 14.2, 0, 0, [], { up: 8.6 });
    room.furniture(washstand, 2.9, 3, 2.5, [2.5]);
    room.furniture(boiler, 9.4, 2.8, 0, [7.4], { up: 7.4 });
    room.furniture(tub, TUB.x, TUB.w, TUB.h, []);
    room.furniture(board, 8.75, 1.5, 0, [2.2], { up: 2.2 });
    room.furniture(basket, 6.6, 1.3, TALL, []);
    room.furniture(boat, 12.95, 1.5, TALL, []);
    room.furniture(keg, 15.05, 1, TALL, []);
    room.furniture(commode, 16.4, 1.9, 2.6, [2.6]);
    room.furniture(towels, 6.4, 2.3, 0, [4.8], { up: 4.8, colors: ['#d8604e', '#e8c35a', '#4f8fc4'] });
    room.furniture(towels, 12.9, 2.4, 0, [5], { up: 5, colors: ['#6fb08a', '#e6a2b4', '#6fb08a'] });
    room.furniture(bottles, 2.4, 3.8, 0, [8.6], { up: 8.6, things: [[.45, '#7f6fae', .55], [.95, '#4f9a78', .75], [3.3, '#d8604e', .6]] });
    room.furniture(bottles, 15.9, 2.6, 0, [7.6], { up: 7.6, things: [[2.3, '#4f8fc4', .5]] });
    room.trash([[3.5, 2.5, 'bottle'], [8.1, 4.8, 'can'], [10.6, 7.4, 'pizza'], [13.3, 5, 'banana'], [16.5, 7.6, 'chips'], [4.4, 8.6, 'cup'], [8.25, 0, 'sock'], [14.75, 0, 'apple']]);
    room.hazard('pyörivä partaterä', bladeAt(whirr), blade);
    room.hazard('loikkiva kultakala', fishAt(high), fish);
    room.hazard('pomppiva pesusieni', spongeAt(rest, many, stays), sponge);
    room.hazard('tulviva kylpyvesi', waterAt, water, { wade: true });
  },
};
