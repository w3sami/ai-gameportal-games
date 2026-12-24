// the potato cellar: everything in store has sprouted. A beetroot swims in the soil of the
// floor like a shark, with its leaves for a fin, and leaps at whoever walks there
import { beet, beetAt, braid, braidAt, greedy, shark, sprouts, sproutsAt, spud, spudAt } from '../enemies/potato-cellar.js';
import { barrow, bin, fork, lantern, loft, ramp, sacks, shelf, soil, wall } from '../furniture/potato-cellar.js';
import { BARROW, BINS, LEFT, LOFT, RAMP, RIGHT, SACKS, treadUp } from './potato-cellar-plan.js';

export default {
  name: 'Perunakellari', wall,
  build(room) {
    const round = room.knob('vyöryvä jättiperuna', 'kierros (s)', [6.6, 6, 14]);
    const tell = room.knob('kurkottava itu', 'varoitus (s)', [.5, .2, 1.2]), limp = room.knob('kurkottava itu', 'lepo iskun jälkeen (s)', [1.5, .4, 4]);
    const speed = room.knob('punajuurihai', 'uintinopeus', [3.2, 1, 8]), high = room.knob('punajuurihai', 'loikan korkeus', [2.4, 1.6, 4]);
    const period = room.knob('heiluva sipuliletti', 'heilahdus (s)', [3.4, 2, 7]), reach = room.knob('heiluva sipuliletti', 'heilahduksen laajuus', [.75, .3, 1.1]);
    room.furniture(lantern, 9.7, 0, 0, [], { up: 9.6 });
    room.furniture(lantern, 18.4, 0, 0, [], { up: 9.4 });
    room.furniture(fork, 12.1, 0, 0, []);
    room.furniture(shelf, LEFT.x, LEFT.w, 0, [LEFT.up], { up: LEFT.up, pots: [.45, 1.1] });
    room.furniture(shelf, RIGHT.x, RIGHT.w, 0, [RIGHT.up], { up: RIGHT.up, pots: [2.05, .4] });
    room.furniture(ramp, RAMP.x, RAMP.n * RAMP.tread, 0, [], { up: treadUp(0) });
    for (let i = 0; i < RAMP.n; i++) room.ledge(RAMP.x + i * RAMP.tread, treadUp(i), RAMP.tread);
    room.furniture(loft, LOFT.x, LOFT.w, 0, [LOFT.up], { up: LOFT.up, round });
    for (const b of BINS) room.furniture(bin, b.x, b.w, b.h, [b.h]);
    room.furniture(sacks, SACKS.x, SACKS.w, SACKS.h, [SACKS.h]);
    room.furniture(barrow, BARROW.x, BARROW.w, BARROW.h, [BARROW.h], { round });
    room.furniture(soil, 2.2, 15.6, 0, []);
    room.trash([[4, LEFT.up, 'pizza'], [3.5, BINS[0].h, 'can'], [10.3, SACKS.h, 'chips'], [14.5, BINS[1].h, 'sock'], [17.8, RIGHT.up, 'bottle'], [17.2, LOFT.up, 'noodles']]);
    BINS.forEach((b, i) => {
      room.mind(`laari ${i + 1}`, greedy(b, tell, limp));
      room.hazard('kurkottava itu', sproutsAt(b), sprouts, { mind: `laari ${i + 1}` });
    });
    room.hazard('vyöryvä jättiperuna', spudAt(round), spud);
    room.hazard('heiluva sipuliletti', braidAt(period, reach), braid);
    room.mind('punajuuri', shark(speed));
    room.hazard('punajuurihai', beetAt(speed, high), beet, { mind: 'punajuuri' });
  },
};
