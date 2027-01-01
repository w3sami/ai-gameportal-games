// the east corridor: a gallery of relatives who do not stay in their frames. The aunt raps
// with her fan, the uncle blows smoke rings to jump through, the general thrusts his sabre
// over the uncle's head and the boy shoots a chestnut off the other frames
import { aunt, calmAunt, calmBoy, calmGeneral, calmed, fanAt, general, mischief, mischiefAt, ringAt, sabreAt, smokeRing, uncle } from '../enemies/east-corridor.js';
import { dresser, fern, frame, pedestal, pictureLamp, runner } from '../furniture/east-corridor.js';
import { poly, rect } from '../props.js';
import { AUNT, BOY, DOG, DRESSER, GENERAL, LAKE, LOW, SHEEP, TALL, UNCLE, midOf, topOf } from './east-corridor-plan.js';

export default {
  // the family crest on the paper: a shield under a crown
  wall: { paper: ['#4c4468', '#554c73', '#786e9c'], panel: ['#a98a68', '#5e4a4c', '#514042', '#73595a', '#3a2c30'],
    motif: (g, c) => { poly(g, c, -.17, -.12, .17, -.12, .15, .1, 0, .28, -.15, .1); poly(g, c, -.18, -.18, -.2, -.36, -.09, -.27, 0, -.4, .09, -.27, .2, -.36, .18, -.18); rect(g, '#554c73', -.02, -.08, .04, .26); } },
  build(room) {
    room.furniture(runner, 2.4, 15.2, 0, []);
    const hang = (p, more) => room.furniture(frame, p.x, p.w, p.h, [topOf(p)], { up: p.up, ...more });
    hang(AUNT, { ground: '#3f5a52' }); hang(LAKE, { who: 'lake' }); hang(BOY, { ground: '#4a6a86' }); hang(DOG, { who: 'dog' });
    hang(GENERAL, { ground: '#6b4438' }); hang(UNCLE, { ground: '#3d4a5e' }); hang(SHEEP, { who: 'mountain' });
    room.furniture(pictureLamp, midOf(DOG), 0, 0, [], { up: topOf(DOG) + 2.6 });
    room.furniture(dresser, DRESSER.x, DRESSER.w, DRESSER.h, [DRESSER.h]);
    room.furniture(pedestal, LOW.x, LOW.w, LOW.h, [LOW.h]);
    room.furniture(pedestal, TALL.x, TALL.w, TALL.h, [TALL.h]);
    room.furniture(fern, 13.35, 0, 0, []);
    room.trash([[3.7, topOf(LAKE), 'banana'], [7.9, topOf(BOY), 'pizza'], [10.1, topOf(DOG), 'chips'], [12.7, topOf(GENERAL), 'bottle'], [15.5, topOf(UNCLE), 'cup'], [16.9, topOf(SHEEP), 'fish']]);

    const FAN = 'tädin viuhka', SMOKE = 'enon savurengas', SABRE = 'kenraalin sapeli', NUT = 'serkkupojan kastanja';
    const gap = room.knob(SMOKE, 'renkaiden väli (s)', [2.8, 2.2, 6]);
    room.mind('siivottu', calmed, { stays: true });
    room.furniture(uncle, UNCLE.x, 0, 0, [], { up: UNCLE.up, gap, mind: 'siivottu' });
    for (const [look, p] of [[calmAunt, AUNT], [calmGeneral, GENERAL], [calmBoy, BOY]]) room.furniture(look, p.x, 0, 0, [], { up: p.up, mind: 'siivottu' });
    const wait = room.knob(NUT, 'tauko ennen tähtäystä (s)', [1.3, .3, 5]), pace = room.knob(NUT, 'kastanjan nopeus', [8.5, 4, 14]);
    room.hazard(FAN, fanAt(room.knob(FAN, 'näpäysten väli (s)', [1.5, .4, 5]), room.knob(FAN, 'näpäyksen kesto (s)', [.5, .25, 1.2])), aunt);
    room.hazard(SABRE, sabreAt(room.knob(SABRE, 'pistojen väli (s)', [1.6, .3, 5]), room.knob(SABRE, 'aika ojossa (s)', [.6, .1, 2])), general);
    room.hazard(SMOKE, ringAt(gap, room.knob(SMOKE, 'renkaan nopeus', [3.4, 2.6, 8]), room.knob(SMOKE, 'reiän korkeus', [2.7, 2, 3.6])), smokeRing);
    room.hazard(NUT, mischiefAt(wait, pace), mischief);
  },
};
