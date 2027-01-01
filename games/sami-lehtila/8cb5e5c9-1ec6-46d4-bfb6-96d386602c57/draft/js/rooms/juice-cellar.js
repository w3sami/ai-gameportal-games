// the juice cellar: everything pressed here has fermented. The corks go off one after
// another, back and forth along the shelf in an order one can learn
import { bottle, bottleAt, hose, hoseAt, drip, dripAt, peel, peelAt, wasp, waspAt, whirl, whirlAt } from '../enemies/juice-cellar.js';
import { apples, bottleShelf, cask, demijohns, fruit, kegs, lamp, plank, press, sinceCalm, wall } from '../furniture/juice-cellar.js';
import { CASK, CRATE, DEMIJOHNS, FRUIT, HOSE, KEGS, ORDER, PLANK, PRESS, SHELF, THROWS } from './juice-cellar-plan.js';

export default {
  wall,
  build(room) {
    const wave = room.knob('poksahtava pullo', 'aallon kierros (s)', [5.6, 4, 12]), gap = room.knob('poksahtava pullo', 'pullojen väli (s)', [.42, .2, .7]);
    const round = room.knob('lentävä kuori', 'lingon kierros (s)', [6.4, 4, 14]);
    const step = room.knob('tahmea tippa', 'tippojen väli (s)', [2, 1.5, 5]), stays = room.knob('tahmea tippa', 'lätäkön kesto (s)', [.35, .1, 2]);
    const trip = room.knob('humalainen ampiainen', 'lennon kierros (s)', [8, 5, 16]);
    room.furniture(lamp, 3.4, 0, 0, [], { up: 9.6 });
    room.furniture(lamp, 12.2, 0, 0, [], { up: 9.6 });
    room.furniture(kegs, KEGS.x, KEGS.w, 0, [KEGS.up], { up: KEGS.up });
    room.furniture(demijohns, DEMIJOHNS.x, DEMIJOHNS.w, 0, [DEMIJOHNS.up], { up: DEMIJOHNS.up });
    room.furniture(fruit, FRUIT.x, FRUIT.w, 0, [FRUIT.up], { up: FRUIT.up });
    room.furniture(bottleShelf, SHELF.x, SHELF.w, 0, [SHELF.up], { up: SHELF.up });
    room.furniture(cask, CASK.x, CASK.w, CASK.h, [CASK.h]);
    room.furniture(apples, CRATE.x, CRATE.w, CRATE.h, [CRATE.h]);
    room.furniture(plank, PLANK.x, PLANK.w, 0, [PLANK.up], { up: PLANK.up });
    room.mind('rauhoittui', sinceCalm, { stays: true });
    room.furniture(press, PRESS.x, PRESS.w, PRESS.h, [], { round, mind: 'rauhoittui' });
    room.trash([[1.9, KEGS.up, 'cup'], [5.3, CASK.h, 'apple'], [7, DEMIJOHNS.up, 'sock'], [SHELF.gap, SHELF.up, 'can'], [16.9, FRUIT.up, 'pizza'], [PLANK.x + 1.6, PLANK.up, 'banana']]);
    ORDER.forEach((n) => room.hazard('poksahtava pullo', bottleAt(n, wave, gap), bottle));
    room.hazard('mehulinko', whirlAt(round), whirl);
    THROWS.forEach((_, n) => room.hazard('lentävä kuori', peelAt(n, round), peel));
    HOSE.spots.forEach((_, n) => room.hazard('tahmea tippa', dripAt(n, step, stays), drip));
    room.hazard('luikerteleva letku', hoseAt(step), hose);
    room.hazard('humalainen ampiainen', waspAt(trip), wasp);
  },
};
