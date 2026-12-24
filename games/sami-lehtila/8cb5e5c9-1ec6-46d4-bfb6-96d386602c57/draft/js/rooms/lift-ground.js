// the lift's hall on the ground floor, where the family has just come home from a
// holiday: souvenirs on one side of the shaft, the luggage and the palm on the
// other, and both sides are climbed on their own
import { bag, biteAt, crab, crabAt, hungry, key, keyAt, nut, nutAt } from '../enemies/lift-ground.js';
import { shaft } from '../furniture/lift-first.js';
import { WALL, keepsakes, lock, palm, pile, pillar, plates, pole, presents, sideboard, skis, surfboard, wardrobe } from '../furniture/lift-ground.js';
import { CASE, KEEPSAKES, LOCKS, PALM, PILE, POLE, PRESENTS, SATCHEL, SHAFT, SIDEBOARD, SKIS, SURFBOARD, WARDROBE } from './lift-ground-plan.js';

export default {
  name: 'Hissi 1. krs', wall: WALL,
  build(room) {
    const stands = (look, [x, up, w]) => room.furniture(look, x, w, up, [up]), hangs = (look, [x, up, w]) => room.furniture(look, x, w, 0, [up], { up });
    room.furniture(shaft, SHAFT[0], SHAFT[1] - SHAFT[0], 11.5, []);
    room.furniture(pillar, SHAFT[0] - .42, .42, 11.5, []);
    room.furniture(pillar, SHAFT[1], .42, 11.5, [], { button: true });
    // the souvenirs' side
    room.furniture(plates, 5.05, 0, 0, [], { up: 7.85 });
    LOCKS.forEach(([x, up], i) => room.furniture(lock, x, 0, 0, [], { up, way: i ? -1 : 1 }));
    stands(pole, POLE);
    room.furniture(keepsakes, KEEPSAKES[0], KEEPSAKES[2], 1.7, [KEEPSAKES[1]], { up: KEEPSAKES[1] - 1.7 });
    hangs(presents, PRESENTS);
    hangs(surfboard, SURFBOARD);
    stands(sideboard, SIDEBOARD);
    // the luggage's side
    hangs(skis, SKIS);
    stands(palm, PALM);
    stands(wardrobe, WARDROBE);
    stands(pile, PILE);
    room.trash([[7.5, 2.3, 'cup'], [1.5, 7.4, 'bottle'], [6, 9.4, 'pizza'], [17.2, 4.8, 'banana'], [13.8, 7, 'chips'], [17.65, 9, 'can']]);

    for (const [name, label, b] of [['case', 'nälkäinen matkalaukku', CASE], ['satchel', 'nälkäinen käsilaukku', SATCHEL]]) {
      const chew = room.knob(label, 'pureskelun kesto (s)', [1.9, 1, 4]);
      room.mind(name, hungry(b, chew));
      room.hazard(label, biteAt(b, chew), bag, { mind: name });
    }
    room.hazard('erakkorapu', crabAt(room.knob('erakkorapu', 'hypyn korkeus', [.85, .4, 1.8]), room.knob('erakkorapu', 'uni lipastolla (s)', [1.8, .8, 5])), crab);
    room.hazard('kotiin pomppiva kookospähkinä', nutAt(room.knob('kotiin pomppiva kookospähkinä', 'lepo palmussa (s)', [2.4, 1, 6])), nut);
    room.hazard('lentävä avain', keyAt(room.knob('lentävä avain', 'aika lukossa (s)', [2.1, 1.3, 5])), key);
  },
};
