// the lobby: the grandest room of the house, under a chandelier one can stand on
import { WAX, antlerAt, cuckoo, cuckooAt, flyingAntler, fromRoom, grudge, halberd, halberdAt, watchful, wax, waxAt } from '../enemies/lobby.js';
import { CLOCK, CROWN, WALL, armour, chandelier, clock, gallery, hearth, lady, mantel, moose, sofa, urn } from '../furniture/lobby.js';
import { ARMOUR, DRIPS, MOOSE, RIM } from './lobby-plan.js';

export default {
  wall: WALL, items: { fireOut: hearth },
  build(room) {
    room.furniture('rug', 5.4, 9.2, 0, []);
    room.furniture(mantel, 5.8, 4.4, 2.8, [2.8]);
    room.furniture('portrait', 6.97, 0, 0, [], { up: 3.72, who: 'mister' });
    room.furniture('portrait', 9.03, 0, 0, [], { up: 3.72, who: lady });
    room.furniture(gallery, .15, 3.75, 0, [5.2], { up: 5.2 });
    room.furniture(armour, ARMOUR - .65, 0, 0, [], { mind: 'knight' });
    const bird = cuckooAt(room.knob('vihainen käki', 'varoitus ennen iskua', [1.5, .5, 3]));
    room.furniture(clock, CLOCK, 1.5, 5, [5], { bird });
    room.furniture(sofa, 15.2, 3.1, 2.3, [2.3]);
    room.furniture(moose, MOOSE[0], 0, 0, [], { up: MOOSE[1], mind: 'moose' });
    room.furniture(urn, 2.35, 0, 0, [], { tint: '#3f6fa0' });
    room.furniture(chandelier, RIM[0], RIM[2], 0, [RIM[1]], { up: RIM[1] });
    room.furniture(() => {}, CROWN[0], CROWN[2], 0, [CROWN[1]]);
    room.trash([[1.2, 5.2, 'cup'], [6.7, 2.8, 'bottle'], [10, 9.6, 'pizza'], [14.1, 5, 'banana'], [16.1, 2.3, 'chips'], [17, 6.75, 'paper']]);
    room.mind('knight', watchful(room.knob('ritarin hilpari', 'odotus ennen iskua', [.8, 0, 2])));
    room.hazard('ritarin hilpari', halberdAt, halberd, { mind: 'knight' });
    room.hazard('vihainen käki', bird, fromRoom(cuckoo));
    const antlers = (name, range) => room.knob('hirven sarvi', name, range);
    room.mind('moose', grudge({ speed: antlers('nopeus', [5.5, 2, 14]), spread: antlers('heiton hajonta', [2.4, 0, 5]), gap: antlers('sarvien väli', [1, .3, 3]), rest: antlers('tauko parin jälkeen', [2, .5, 6]) }));
    for (const side of [-1, 1]) room.hazard('hirven sarvi', (t, mind) => antlerAt(t, mind, side), flyingAntler, { mind: 'moose' });
    // what drips over the fireplace lands on its shelf, 2.8 up; neighbours take turns
    DRIPS.forEach((x, i) => room.hazard('kuuma steariini', waxAt(x, i * .4 % 1 * WAX, x < 10.4 ? 2.8 : 0), wax));
  },
};
