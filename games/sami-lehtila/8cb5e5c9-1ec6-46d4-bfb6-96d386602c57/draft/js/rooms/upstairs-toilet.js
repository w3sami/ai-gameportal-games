// the upstairs toilet: one pot, and it sits on a throne. Its lid claps, and the flush runs
// down the steps into the drain. The paper has rolled along the wall and hangs as a rope
import { can, canAt, cloud, cloudAt, lid, lidAt, paper, paperAt, remote, ringAt, seatRing, suction, suctionAt, wave, waveAt } from '../enemies/upstairs-toilet.js';
import { basin, canopy, cistern, dais, drain, garland, glass, highShelf, lowShelf, mirror, rack, rollShelf, rope, throne, wall } from '../furniture/upstairs-toilet.js';
import { ATTIC, BASIN, CANOPY, DRAIN, HAMMOCK, HIGH, MID, RACK, RIM, ROPE, SEAT, SHELF, STEPS, TANK, beat } from './upstairs-toilet-plan.js';

export default {
  name: 'Yläkerran WC', wall, items: { remote },
  build(room) {
    beat.rest = room.knob('läpsyvä pöntönkansi', 'lepo ennen avautumista (s)', [1.6, .8, 5]);
    const rest = room.knob('ilmanraikastimen pilvi', 'suihkausten väli (s)', [1, .3, 4]);
    const fly = room.knob('lepattava aikakauslehti', 'lennon kesto (s)', [3.8, 2.4, 8]);
    room.furniture(glass, 6.45, 0, 0, [], { up: 3.3 });
    room.furniture(mirror, BASIN.x + 1.1, 0, 0, [], { up: 4.02 });
    room.furniture(garland, 0, 0, 0, []);
    room.furniture(dais, MID - STEPS[0].w / 2, STEPS[0].w, STEPS[0].up, [STEPS[0].up]);
    room.ledge(MID - STEPS[1].w / 2, STEPS[1].up, STEPS[1].w);
    room.furniture(canopy, MID - CANOPY.w / 2, CANOPY.w, 0, [CANOPY.up], { up: CANOPY.up });
    room.furniture(cistern, MID - TANK.w / 2, TANK.w, 0, [TANK.up], { up: TANK.up });
    room.furniture(throne, MID - SEAT / 2, SEAT, RIM - STEPS[1].up, [RIM], { up: STEPS[1].up });
    room.furniture(basin, BASIN.x, BASIN.w, BASIN.h, [BASIN.h]);
    room.furniture(lowShelf, SHELF.x, SHELF.w, 0, [SHELF.up], { up: SHELF.up });
    room.furniture(highShelf, HIGH.x, HIGH.w, 0, [HIGH.up], { up: HIGH.up });
    room.ledge(HAMMOCK.x, HAMMOCK.up, HAMMOCK.w, { bounce: 2.6 });
    room.furniture(rack, RACK.x, RACK.w, RACK.h, [RACK.h]);
    room.furniture(rollShelf, ATTIC.x, ATTIC.w, 0, [ATTIC.up], { up: ATTIC.up });
    room.furniture(rope, ROPE.x, 0, 0, [], { top: ROPE.top });
    for (const up of ROPE.knots) room.ledge(ROPE.x - .7, up, 1.4);
    room.furniture(drain, DRAIN, 0, 0, []);
    room.trash([[2.5, SHELF.up, 'can'], [2.6, HIGH.up, 'bottle'], [8.8, TANK.up, 'banana'], [11.4, CANOPY.up, 'pizza'], [17.2, ROPE.knots[1], 'sock'], [14.5, ATTIC.up, 'chips']]);
    room.actor('ilmanraikastin', canAt(rest), can);
    room.actor('lattiakaivon imu', suctionAt, suction);
    room.hazard('läpsyvä pöntönkansi', lidAt, lid);
    room.hazard('huuhteluaalto', waveAt, wave);
    room.hazard('ilmanraikastimen pilvi', cloudAt(rest), cloud);
    room.hazard('vierivä wc-rengas', ringAt, seatRing);
    room.hazard('lepattava aikakauslehti', paperAt(fly), paper);
  },
};
