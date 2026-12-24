// the juice cellar: everything pressed here has fermented. The corks go off from left to
// right, and one of the casks rocks in its cradle and throws him up to the top shelves
import { bottle, bottleAt, hose, hoseAt, drip, dripAt, peel, peelAt, wasp, waspAt } from '../enemies/juice-cellar.js';
import { apples, bottleShelf, cask, demijohns, fruit, kegs, lamp, press, rocker, wall } from '../furniture/juice-cellar.js';
import { CASK, CRATE, DEMIJOHNS, FRUIT, HOSE, KEGS, PRESS, ROCKER, SHELF, THROWS } from './juice-cellar-plan.js';

export default {
  name: 'Mehukellari', wall,
  build(room) {
    const wave = room.knob('poksahtava pullo', 'aallon kierros (s)', [5.6, 4, 12]), gap = room.knob('poksahtava pullo', 'pullojen väli (s)', [.42, .2, .7]);
    const round = room.knob('lentävä kuori', 'lingon kierros (s)', [6.4, 4, 14]);
    const step = room.knob('tahmea tippa', 'tippojen väli (s)', [2, 1.5, 5]), stays = room.knob('tahmea tippa', 'lätäkön kesto (s)', [1.3, .3, 3]);
    const trip = room.knob('humalainen ampiainen', 'lennon kierros (s)', [8, 5, 16]);
    // where he landed on the rocking cask rolls it; the object keeps the mind the same to checks.mjs
    room.mind('keinuva tynnyri', (was, him, t) => {
      const x = him.x - ROCKER.x - ROCKER.w / 2, on = Math.abs(x) < ROCKER.w / 2 + .2 && him.up > ROCKER.h - .05 && him.up < ROCKER.h + .3;
      if (on && !(was && t - was.hit.at < .4)) return { hit: { at: t, side: x < 0 ? -1 : 1 } };
      return was && t - was.hit.at < 2 ? was : undefined;
    });
    room.furniture(lamp, 3.4, 0, 0, [], { up: 9.6 });
    room.furniture(lamp, 12.2, 0, 0, [], { up: 9.6 });
    room.furniture(kegs, KEGS.x, KEGS.w, 0, [KEGS.up], { up: KEGS.up });
    room.furniture(demijohns, DEMIJOHNS.x, DEMIJOHNS.w, 0, [DEMIJOHNS.up], { up: DEMIJOHNS.up });
    room.furniture(fruit, FRUIT.x, FRUIT.w, 0, [FRUIT.up], { up: FRUIT.up });
    room.furniture(bottleShelf, SHELF.x, SHELF.w, 0, [SHELF.up], { up: SHELF.up });
    room.furniture(cask, CASK.x, CASK.w, CASK.h, [CASK.h]);
    room.furniture(apples, CRATE.x, CRATE.w, CRATE.h, [CRATE.h]);
    room.furniture(rocker, ROCKER.x, ROCKER.w, ROCKER.h, [ROCKER.h], { bounce: ROCKER.bounce, mind: 'keinuva tynnyri' });
    room.furniture(press, PRESS.x, PRESS.w, PRESS.h, [PRESS.h], { round });
    room.trash([[1.9, KEGS.up, 'cup'], [5.3, CASK.h, 'apple'], [7, DEMIJOHNS.up, 'sock'], [13.82, SHELF.up, 'can'], [16.9, FRUIT.up, 'pizza'], [16.6, PRESS.h, 'banana']]);
    SHELF.bottles.forEach((_, n) => room.hazard('poksahtava pullo', bottleAt(n, wave, gap), bottle));
    THROWS.forEach((_, n) => room.hazard('lentävä kuori', peelAt(n, round), peel));
    HOSE.spots.forEach((_, n) => room.hazard('tahmea tippa', dripAt(n, step, stays), drip));
    room.hazard('luikerteleva letku', hoseAt(step), hose);
    room.hazard('humalainen ampiainen', waspAt(trip), wasp);
  },
};
