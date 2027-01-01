// the garage: the car on the lift chews with its bonnet, its wheels have gone
// hopping, and the tools that left their board are at large
import { hammer, hammerAt, jaw, jawAt, lidded, spanner, spannerAt, tyre, tyreAt } from '../enemies/garage.js';
import { barrel, board, car, drip, engine, lamp, lift, shelf, trolley, tyres, wall, window_, wire } from '../furniture/garage.js';
import { stormLantern } from '../quest.js';
import { CAR, SHELF, STACK, VICE } from './garage-plan.js';

export default {
  wall, items: { lantern: (g, t, got) => { if (!got) { g.scale(.75, .75); stormLantern(g, t); } }, whiteKey: { heldBy: 'nälkäinen konepelti' } },
  build(room) {
    room.furniture(lamp, 6.6, 3, 0, [], { up: 10.6 });
    room.furniture(window_, 2, 2.1, 2, [], { up: 3.9 });
    room.furniture(board, 14.7, 2.7, 2.3, [], { up: 3.5 });
    room.furniture(wire, 0, 0, 0, []);
    room.furniture(lift, 9.9, 0, 4.5, []);
    room.furniture(drip, 11.4, 1.5, 0, []);
    room.furniture(tyres, STACK.x, STACK.w, STACK.up, [STACK.up]);
    room.furniture(car, CAR.x, CAR.w, 0, [], { up: CAR.up });
    room.ledge(CAR.x + .1, CAR.boot, 1.7);
    room.ledge(CAR.x + 2.1, CAR.roof, 2.3);
    room.ledge(CAR.x + 4.9, CAR.lid, 2.3, { flungBy: 'nälkäinen konepelti' });
    room.furniture(trolley, 14.7, 1.9, 2.3, [2.3]);
    room.furniture(barrel, 17.15, 1.05, 1.5, []);
    room.furniture(shelf, 1.5, 3, 0, [6.9], { up: 6.9, things: [['cans', .4]] });
    room.furniture(shelf, SHELF.x, SHELF.w, 0, [SHELF.up], { up: SHELF.up, things: [['vice', VICE.x - SHELF.x]] });
    room.furniture(engine, 10.9, 2.2, 0, [9], { up: 9 });
    room.trash([[3.6, 6.9, 'can'], [9.7, 4.9, 'pizza'], [3.1, 0, 'fish'], [15.7, 2.3, 'drumstick'], [17.4, 7.1, 'chips'], [11.4, 9, 'banana']]);
    const mouth = (name, range) => room.knob('nälkäinen konepelti', name, range);
    room.mind('lid', lidded(mouth('avain kiinni kannelta lähdettyä (s)', [.5, 0, 2])));
    room.hazard('nälkäinen konepelti', jawAt(mouth('suu auki (s)', [2, 1, 5]), mouth('suu kiinni (s)', [2.4, 1, 6]), mouth('heiton korkeus', [3.1, 1, 6]), mouth('heiton kulma (astetta)', [60, 40, 80])), jaw, { mind: 'lid' });
    const spin = (name, range) => room.knob('pyörivä jakoavain', name, range);
    room.hazard('pyörivä jakoavain', spannerAt(spin('matka edestakaisin (s)', [5.2, 2, 12]), spin('pyörimisnopeus', [6, 1, 15])), spanner);
    const hop = (name, range) => room.knob('karannut rengas', name, range), arc = hop('hypyn korkeus', [.75, .2, 2.5]), air = hop('hypyn kesto (s)', [.6, .3, 1.2]);
    for (const n of [0, 1]) room.hazard('karannut rengas', tyreAt(n, arc, air), tyre);
    room.hazard('raivostunut vasara', hammerAt(room.knob('raivostunut vasara', 'odotus ennen iskua (s)', [1.3, .5, 4])), hammer);
  },
};
