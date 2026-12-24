// the east bathroom: small and steamy, and the danger is heat. One lever sends the hot
// water to the shower or to the hose, never to both, so one of them is always at rest
import { bottle, bottleAt, dryer, dryerAt, hose, hoseAt, shower, showerAt, tongs, tongsAt } from '../enemies/east-bathroom.js';
import { cabinet, caddy, door, lamp, mat, mixer, radiator, shelf, tray, tub, wall, washstand, window_ } from '../furniture/east-bathroom.js';
import { COUNTER, MIXER, SHELF, SHOWER, TUB, flow } from './east-bathroom-plan.js';

const nothing = () => {};
export default {
  name: 'Itäkylpyhuone', wall, items: {},
  build(room) {
    flow.pour = room.knob('kuuma suihku', 'suihkuaa sekuntia', [2.7, 1, 6]);
    const blow = room.knob('ärhäkkä hiustenkuivaaja', 'puhaltaa sekuntia', [1.5, .5, 4]), rest = room.knob('ärhäkkä hiustenkuivaaja', 'lepo puhallusten välissä', [1.1, .3, 4]);
    const high = room.knob('kiehuva kuumavesipullo', 'lennon korkeus', [4.7, 2, 6.5]), wait = room.knob('kiehuva kuumavesipullo', 'lepo lentojen välissä', [1.7, .5, 5]);
    const step = room.knob('hehkuva kiharrin', 'haukkausten väli', [.6, .35, 1.5]);
    room.furniture(window_, 2.7, 0, 0, [], { up: 8.6 });
    room.furniture(lamp, 15.6, 0, 0, [], { up: 11.2 });
    room.furniture(tray, SHOWER.x - 1.1, 2.2, 0, []);
    room.furniture(radiator, 1.9, 1.5, 2.4, [2.4]);
    room.furniture(caddy, 1.8, 1.8, 0, [5], { up: 5 });
    room.furniture(mat, 8.3, 3.3, 0, []);
    room.furniture(tub, TUB.x, TUB.w, TUB.h, [TUB.h]);
    room.furniture(nothing, TUB.x + TUB.w - .9, 1, 0, [3], { up: 3 }); // the back of the tub
    room.furniture(shelf, SHELF.x, SHELF.w, 0, [SHELF.up], { up: SHELF.up });
    room.furniture(washstand, COUNTER.x, COUNTER.w, COUNTER.h, [COUNTER.h]);
    room.furniture(cabinet, 14.7, 1.8, 0, [7.3], { up: 7.3 });
    room.furniture(door, 13.4, 1.2, 0, [5.5], { up: 5.5, loose: true });
    room.furniture(door, 16.6, 1.2, 0, [6.4], { up: 6.4 });
    room.trash([[2.4, 5, 'bottle'], [9.5, 2.1, 'noodles'], [9.2, 7, 'pizza'], [15.6, 7.3, 'cup'], [17.2, 6.4, 'chips'], [14.2, 2.7, 'sock']]);
    room.actor('sekoitin', () => ({ x: MIXER[0], up: MIXER[1] }), mixer);
    room.hazard('kuuma suihku', showerAt, shower);
    room.hazard('kiemurteleva suihkuletku', hoseAt, hose);
    room.hazard('ärhäkkä hiustenkuivaaja', dryerAt(blow, rest), dryer);
    room.hazard('hehkuva kiharrin', tongsAt(step), tongs);
    room.hazard('kiehuva kuumavesipullo', bottleAt(high, wait), bottle);
  },
};
