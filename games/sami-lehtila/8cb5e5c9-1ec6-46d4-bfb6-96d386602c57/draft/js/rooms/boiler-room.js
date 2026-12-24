// the boiler room: the gauge on the boiler keeps the time. As its needle climbs the
// pipes leak and the ash hatch claps faster, and at the top the safety valve blows.
// Embers get out of the hatch and hop away towards the workshop.
// The floor behind the boiler is the place to wait in. All other levels float
import { EMBERS, LEAKS, ember, emberAt, hatch, hatchAt, leak, leakAt, valve, valveAt } from '../enemies/boiler-room.js';
import { boiler, coal, lamp, lid, wall, wheel } from '../furniture/boiler-room.js';
import { BOILER, COAL, LEVELS } from './boiler-room-plan.js';

export default {
  name: 'Pannuhuone', wall,
  build(room) {
    const round = room.knob('varoventtiili', 'paineen kierros (s)', [10, 6, 20]);
    // `him` is an object, so the mind stays the same to checks.mjs wherever he stands
    room.mind('pannun takana', (was, him, t) => {
      const x = him.x - BOILER.x;
      return him.up < 1 && x > .2 && x < BOILER.w - .2 ? { him: { x, since: was?.him.since ?? t } } : undefined;
    });
    room.furniture(lamp, 4.6, 0, 0, [], { up: 10.2 });
    room.furniture(lamp, 15.4, 0, 0, [], { up: 10.2 });
    const { leftWheel, leftHatch, topWheel, rightHatch, rightWheel } = LEVELS, float = (look, { x, w, up }, more) => room.furniture(look, x, w, 0, [up], { up, ...more });
    float(coal, COAL);
    float(wheel, leftWheel);
    float(lid, leftHatch);
    float(wheel, topWheel, { round });
    float(lid, rightHatch);
    float(wheel, rightWheel);
    room.furniture(boiler, BOILER.x, BOILER.w, BOILER.h, [BOILER.h], { round, mind: 'pannun takana' });
    room.trash([[5.3, COAL.up, 'can'], [2.3, leftWheel.up, 'banana'], [8.4, BOILER.h, 'drumstick'], [10, topWheel.up, 'fish'], [16.2, rightHatch.up, 'pizza'], [15.9, rightWheel.up, 'sock']]);
    const jet = (name, range) => room.knob('höyrysuihku', name, range), blow = jet('suihkun kesto (s)', [1.1, .4, 2]), reach = jet('suihkun pituus', [1, .5, 1.5]), warn = jet('varoituksen kesto (s)', [.7, .3, 1.6]), thin = jet('varoitussuihkun pituus', [1.4, .4, 2.5]);
    LEAKS.forEach((_, n) => room.hazard('höyrysuihku', leakAt(n, round, blow, reach, warn, thin), leak));
    room.hazard('läpsyvä tuhkaluukku', hatchAt(round), hatch);
    room.hazard('varoventtiili', valveAt(round), valve);
    const high = room.knob('karannut kekäle', 'pompun korkeus', [1, .4, 2]);
    EMBERS.forEach((_, n) => room.hazard('karannut kekäle', emberAt(n, round, high), ember, { rooms: 1 }));
  },
};
