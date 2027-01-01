// the lift's hall on the ground floor, where the family has just come home from a
// holiday: souvenirs on one side of the shaft, the luggage and the palm on the
// other, and both sides are climbed on their own
import { bag, biteAt, crab, crabAt, crabFears, hungry, mask, maskAt, nut, nutAt } from '../enemies/lift-ground.js';
import { shaft } from '../furniture/lift-first.js';
import { WALL, clatterAt, keepsakes, palm, pile, pillar, plates, pole, presents, sideboard, skis, surfboard, turning, wardrobe } from '../furniture/lift-ground.js';
import { CASE, KEEPSAKES, PALM, PILE, POLE, PRESENTS, SATCHEL, SHAFT, SIDEBOARD, SKIS, SURFBOARD, WARDROBE } from './lift-ground-plan.js';

export default {
  wall: WALL,
  build(room) {
    const stands = (look, [x, up, w]) => room.furniture(look, x, w, up, [up]), hangs = (look, [x, up, w]) => room.furniture(look, x, w, 0, [up], { up });
    room.furniture(shaft, SHAFT[0], SHAFT[1] - SHAFT[0], 11.5, []);
    room.furniture(pillar, SHAFT[0] - .42, .42, 11.5, []);
    room.furniture(pillar, SHAFT[1], .42, 11.5, [], { button: true });
    // the souvenirs' side
    room.furniture(plates, 5.05, 0, 0, [], { up: 7.85 });
    room.mind('pole', turning(POLE, room.knob('pole', 'kierroksia täydestä juoksusta', [2, .5, 6]), room.knob('pole', 'pyörimisen kesto (s)', [1.7, .6, 5])), { stays: true });
    room.furniture(pole, POLE[0], POLE[2], POLE[1], [POLE[1]], { mind: 'pole' });
    const highs = [['alimman', 300], ['keskimmäisen', 390], ['ylimmän', 500]].map(([piece, hertz]) => room.knob('pole', `${piece} palan äänen korkeus (Hz)`, [hertz, 80, 1600]));
    room.hazard('pole', clatterAt(POLE, highs, room.knob('pole', 'naksuja kierroksella', [12, 4, 24])), () => {}, { mind: 'pole' }); // harmless: the sound of it
    room.furniture(keepsakes, KEEPSAKES[0], KEEPSAKES[2], 1.7, [KEEPSAKES[1]], { up: KEEPSAKES[1] - 1.7 });
    hangs(presents, PRESENTS);
    hangs(surfboard, SURFBOARD);
    stands(sideboard, SIDEBOARD);
    // the luggage's side
    room.furniture(skis, SKIS[0], SKIS[2], 0, [SKIS[1]], { up: SKIS[1], solid: .4 });
    stands(palm, PALM);
    stands(wardrobe, WARDROBE);
    stands(pile, PILE);
    room.trash([[7.5, 2.3, 'cup'], [1.5, PRESENTS[1], 'bottle'], [6, 9.4, 'pizza'], [17.2, 4.8, 'banana'], [13.8, 7, 'chips'], [17.65, 9, 'can']]);

    for (const [name, label, b] of [['case', 'nälkäinen matkalaukku', CASE], ['satchel', 'nälkäinen käsilaukku', SATCHEL]]) {
      const chew = room.knob(label, 'pureskelun kesto (s)', [1.9, 1, 4]);
      room.mind(name, hungry(b, chew));
      room.hazard(label, biteAt(b, chew), bag, { mind: name });
    }
    const hops = [room.knob('erakkorapu', 'hypyn korkeus', [.85, .4, 1.8]), room.knob('erakkorapu', 'uni lipastolla (s)', [1.8, .8, 5])];
    room.mind('crab', crabFears(...hops, room.knob('erakkorapu', 'pelkää tikkua (ruutua)', [6, 0, 20])), { keeps: true });
    room.hazard('erakkorapu', crabAt(...hops), crab, { mind: 'crab' });
    room.hazard('kotiin pomppiva kookospähkinä', nutAt(room.knob('kotiin pomppiva kookospähkinä', 'lepo palmussa (s)', [2.4, 1, 6])), nut);
    room.hazard('lentävä naamio', maskAt(room.knob('lentävä naamio', 'edestakaisen matkan kesto (s)', [5, 3, 10]), room.knob('lentävä naamio', 'vaapunnan korkeus', [.06, 0, .8])), mask);
  },
};
