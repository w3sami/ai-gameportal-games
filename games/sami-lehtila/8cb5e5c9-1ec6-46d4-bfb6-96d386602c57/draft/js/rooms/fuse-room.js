// the fuse room: electricity gets about. An arc climbs from electrode to electrode, a
// loose cable whips the floor and fuses shoot out of their board. What he climbs on is in
// the air: reels, fuses and insulators. When he throws the main switch the lights come on,
// and a bulb wakes up as well
import { FUSES, arc, arcAt, bulb, bulbAt, cable, cableAt, cableMind, fuse, fuseAt } from '../enemies/fuse-room.js';
import { cartridge, dusk, electrodes, fuseboard, lamp, mainSwitch, meters, plate, post, reel, wall, warning } from '../furniture/fuse-room.js';
import { shaft } from '../furniture/lift-first.js';
import { BOARD, BULB, CABLE_X, DECKS, METERS, SHAFT, currentIn } from './fuse-room-plan.js';

export default {
  name: 'Sulakehuone', wall,
  items: { power: mainSwitch },
  build(room) {
    const floats = (look, [x, up, w], more) => room.furniture(look, x, w, 0, [up], { up, ...more }), { left, right } = DECKS;
    room.furniture(shaft, SHAFT[0], SHAFT[1] - SHAFT[0], 11.5, []);
    room.furniture(dusk, 0, 0, 0, []);
    room.furniture(post, SHAFT[0] - .4, .4, 11.5, []);
    room.furniture(post, SHAFT[1], .4, 11.5, [], { button: true });
    // on the wall
    room.furniture(lamp, 7.1, 0, 0, [], { up: 10.2 });
    room.furniture(lamp, 14, 0, 0, [], { up: 10.2 });
    room.furniture(warning, 1.9, 0, 0, [], { up: 6.9 });
    room.furniture(warning, 17.5, 0, 0, [], { up: 6.7 });
    room.furniture(fuseboard, BOARD[0], BOARD[2], 0, [], { up: BOARD[1] });
    room.furniture(meters, METERS[0], METERS[2], 0, [], { up: METERS[1] });
    room.furniture(electrodes, 0, 0, 0, []);
    // in the air
    floats(reel, left[0]);
    floats(cartridge, left[1]);
    floats(plate, left[2]);
    floats(reel, right[0], { color: '#3f78c0' });
    floats(plate, right[1]);
    floats(cartridge, right[2]);
    floats(plate, right[3]);
    room.trash([[7.3, left[0][1], 'can'], [1.9, left[1][1], 'banana'], [7.5, left[2][1], 'pizza'], [17.5, right[1][1], 'noodles'], [13.2, right[2][1], 'bottle'], [18.2, right[3][1], 'sock']]);

    const loose = (name, range) => room.knob('irtojohto', name, range);
    const whip = { x: CABLE_X, power: currentIn(loose('herääminen (s)', [2, 0, 5])), long: loose('pituus (x)', [.5, .5, 2]), up: loose('uhkailu pystyssä (s)', [1.6, .8, 3]), down: loose('lepo lattialla (s)', [.7, .3, 2]) };
    room.mind('irtojohto', cableMind(whip));
    room.hazard('irtojohto', cableAt(whip), cable, { mind: 'irtojohto' });
    room.hazard('heiluva hehkulamppu', bulbAt(room.knob('heiluva hehkulamppu', 'heilahduksen laajuus', [BULB.reach, .4, 1.3]), room.knob('heiluva hehkulamppu', 'heilahduksen kesto (s)', [BULB.period, 2, 6])), bulb);
    const gap = room.knob('sinkoava sulake', 'laukausten väli (s)', [1.7, 1.65, 4]);
    for (const n of FUSES) room.hazard('sinkoava sulake', fuseAt(n, gap), fuse);
    room.hazard('kipinäkaari', arcAt(room.knob('kipinäkaari', 'askeleen kesto (s)', [1.1, .7, 2.5])), arc);
  },
};
