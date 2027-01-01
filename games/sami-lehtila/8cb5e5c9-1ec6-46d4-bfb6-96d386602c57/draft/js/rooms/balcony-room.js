// the winter garden: glass, snow behind it, and plants that nobody has fed since autumn
import { cactus, cactusAt, dragon, dragonAt, flytrap, flytrapAt, hungry, vine, vineAt } from '../enemies/balcony-room.js';
import { basket, bigPot, cactusPot, flowerBox, glasshouse, pottingBench, shelf, snow, stand, wateringCan } from '../furniture/balcony-room.js';
import { BASKETS, BOX, CACTUS, DEEP, DRAGONS, END, POT, STEPS } from './balcony-room-plan.js';

export default {
  wall: glasshouse,
  build(room) {
    const [boxX, boxUp, boxW] = room.anchor('kukkalaatikko', BOX);
    room.furniture(snow, 0, 20, 9.6, [], { up: 1.6 });
    room.furniture(pottingBench, 2.3, 2.5, 2.4, [2.4]);
    room.furniture(wateringCan, 3.2, 0, 0, [], { up: 2.4 });
    room.furniture(shelf, .8, 2.6, 0, [5], { up: 5, things: [['fern', 2.05, .8], ['tongue', .4, .6, '#6fae7c', '#5b86a3']] });
    // no way through it: he goes round its ends
    room.furniture(flowerBox, 0, boxW, 0, [0], { up: 0, solid: DEEP, parent: 'kukkalaatikko' });
    room.furniture(bigPot, POT.x - POT.w / 2, POT.w, POT.h, [POT.h], { solid: true }); // bars the floor: over it is the only way
    room.furniture(cactusPot, CACTUS - .6, 1.2, .8, []);
    // one drawing, and a level for each of its steps
    const steps = STEPS.map(([x, up], i) => [x - STEPS[0][0], up, (STEPS[i + 1]?.[0] ?? END) - x]);
    room.furniture(stand, STEPS[0][0], END - STEPS[0][0], STEPS[2][1], [], { steps });
    STEPS.forEach(([x, up], i) => room.ledge(x, up, steps[i][2]));
    BASKETS.forEach(([x, up, w], i) => room.furniture(basket, x, w, 0, [up], { up, drop: 11.2 - up, bloom: ['#d98a5a', '#c9669c'][i] }));
    room.furniture(shelf, 16.3, 3, 0, [6.6], { up: 6.6, things: [['bush', .5, .85, '#5fae5c', '#8a6ea0'], ['tulips', 2.55, .8]] });
    room.trash([[1.75, 5, 'cup'], [1.25, 0, 'noodles', { parent: 'kukkalaatikko' }], [8.6, 6.7, 'banana'], [17.9, STEPS[2][1], 'sock'], [17.8, 6.6, 'bottle'], [CACTUS - 1.5, 0, 'fish'], [CACTUS + 1.5, 0, 'apple']]);
    const trap = (name, range) => room.knob('nälkäinen kärpäsloukku', name, range);
    room.mind('flytrap', hungry({ wait: trap('odotus ennen iskua', [.3, 0, 2]), bites: trap('puraisuja peräkkäin', [2, 1, 4]), rest: trap('pureskelu (s)', [1.6, .3, 5]) }));
    room.hazard('nälkäinen kärpäsloukku', flytrapAt, flytrap, { mind: 'flytrap' });
    room.hazard('piikikäs köynnös', vineAt, vine);
    const hide = room.knob('äkäinen kaktus', 'piilossa ruukussa (s)', [1.87, .5, 5]);
    room.hazard('äkäinen kaktus', cactusAt(hide), cactus);
    const high = room.knob('nälkäinen leijonankita', 'nousun korkeus', [1.05, .7, 2]);
    DRAGONS.forEach((x, i) => room.hazard('nälkäinen leijonankita', dragonAt(boxX + x, boxUp, i * 1.1, high), dragon(['#ff5a4a', '#ffb52e', '#ff6fb0'][i]), { partOf: 'kukkalaatikko' }));
  },
};
