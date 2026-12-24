// the winter garden: glass, snow behind it, and plants that nobody has fed since autumn
import { cactus, cactusAt, dragon, dragonAt, flytrap, flytrapAt, hungry, needles, needlesAt, vine, vineAt } from '../enemies/balcony-room.js';
import { basket, bigPot, cactusPot, flowerBox, glasshouse, palm, pottingBench, shelf, snow, stand, wateringCan } from '../furniture/balcony-room.js';
import { BASKETS, BOX, CACTUS, DRAGONS, END, POT, STEPS } from './balcony-room-plan.js';

export default {
  name: 'Parvekehuone', wall: glasshouse,
  build(room) {
    room.furniture(snow, 0, 20, 9.6, [], { up: 1.6 });
    room.furniture(palm, 13.9, 0, 0, []);
    room.furniture(pottingBench, 2.3, 2.5, 2.4, [2.4]);
    room.furniture(wateringCan, 3.2, 0, 0, [], { up: 2.4 });
    room.furniture(shelf, .8, 2.6, 0, [5], { up: 5, things: [['fern', 2.05, .8], ['tongue', .4, .6, '#6fae7c', '#5b86a3']] });
    room.furniture(flowerBox, BOX.x, BOX.w, 0, [BOX.up], { up: BOX.up });
    room.furniture(bigPot, POT.x - POT.w / 2, POT.w, POT.h, [POT.h]);
    room.furniture(cactusPot, CACTUS - .6, 1.2, .8, []);
    // one drawing, and a level for each of its steps
    const steps = STEPS.map(([x, up], i) => [x - STEPS[0][0], up, (STEPS[i + 1]?.[0] ?? END) - x]);
    room.furniture(stand, STEPS[0][0], END - STEPS[0][0], STEPS[2][1], [], { steps });
    STEPS.forEach(([x, up], i) => room.ledge(x, up, steps[i][2]));
    BASKETS.forEach(([x, up, w], i) => room.furniture(basket, x, w, 0, [up], { up, drop: 11.2 - up, bloom: ['#d98a5a', '#c9669c'][i] }));
    room.furniture(shelf, 16.3, 3, 0, [6.6], { up: 6.6, things: [['bush', .5, .85, '#5fae5c', '#8a6ea0'], ['tulips', 2.55, .8]] });
    room.trash([[1.75, 5, 'cup'], [2.9, BOX.up, 'noodles'], [POT.x - .55, POT.h, 'drumstick'], [8.6, 6.7, 'banana'], [17.9, STEPS[2][1], 'sock'], [17.8, 6.6, 'bottle']]);
    const trap = (name, range) => room.knob('nälkäinen kärpäsloukku', name, range);
    room.mind('flytrap', hungry({ wait: trap('odotus ennen iskua', [.3, 0, 2]), bites: trap('puraisuja peräkkäin', [2, 1, 4]), rest: trap('pureskelu (s)', [1.6, .3, 5]) }));
    room.hazard('nälkäinen kärpäsloukku', flytrapAt, flytrap, { mind: 'flytrap' });
    room.hazard('piikikäs köynnös', vineAt, vine);
    room.hazard('äkäinen kaktus', cactusAt, cactus);
    for (const side of [-1, 1]) room.hazard('kaktuksen piikit', needlesAt(side), needles);
    const high = room.knob('nälkäinen leijonankita', 'nousun korkeus', [1.05, .7, 2]);
    DRAGONS.forEach((x, i) => room.hazard('nälkäinen leijonankita', dragonAt(x, BOX.up, i * 1.1, high), dragon(['#ff5a4a', '#ffb52e', '#ff6fb0'][i])));
  },
};
