// the fuse room: electricity gets about. An arc goes round from electrode to electrode, a
// loose cable whips the floor and fuses shoot out of their board. What he climbs on is
// the room's machines, afloat; each is an anchor. When he throws the main switch the lights come on,
// and a bulb wakes up as well
import { FUSES, arc, arcAt, bulb, bulbAt, cable, cableAt, cableMind, fuse, fuseAt } from '../enemies/fuse-room.js';
import { LEVELS, dusk, electrodes, fuseboard, lamp, mainSwitch, post, wall } from '../furniture/fuse-room.js';
import { shaft } from '../furniture/lift-first.js';
import { BOARD, BOARD_W, CABLE, DECKS, NAMES, SHAFT, SWING, currentIn, measure } from './fuse-room-plan.js';

export default {
  wall,
  items: { power: mainSwitch },
  build(room) {
    // what can be moved as one thing in the wishes view; the rest is measured from where these are
    const decks = Object.fromEntries(Object.entries(DECKS).map(([name, at]) => [name, room.anchor(NAMES[name], at)])), board = room.anchor('sulaketaulu', BOARD), [foot] = room.anchor('irtojohdon pistorasia', CABLE), plan = measure(decks, board);
    room.furniture(shaft, SHAFT[0], SHAFT[1] - SHAFT[0], 11.5, []);
    room.furniture(dusk, 0, 20, 0, []); // as wide as what it draws: the game leaves out what is off the screen
    room.furniture(post, SHAFT[0] - .4, .4, 11.5, []);
    room.furniture(post, SHAFT[1], .4, 11.5, [], { button: true });
    // on the wall
    room.furniture(lamp, 7.1, 0, 0, [], { up: 10.2 });
    room.furniture(lamp, 14, 0, 0, [], { up: 10.2 });
    room.furniture(fuseboard, 0, BOARD_W, 0, [], { parent: 'sulaketaulu' });
    room.furniture(electrodes(plan.poles), 0, 20, 0, []);
    // in the air
    for (const [name, [, , w]] of Object.entries(decks)) room.furniture(LEVELS[name], 0, w, 0, [0], { parent: NAMES[name] });
    room.trash([['transformer', 1.5, 'can'], ['meters', .6, 'banana'], ['coils', 1.4, 'pizza'], ['locker', 1.2, 'noodles'], ['reels', .8, 'bottle'], ['bars', 1.8, 'sock']].map(([name, aside, kind]) => [aside, 0, kind, { parent: NAMES[name] }]));

    const loose = (name, range) => room.knob('irtojohto', name, range);
    const whip = { x: 0, power: currentIn(loose('herääminen (s)', [2, 0, 5])), long: loose('pituus (x)', [.5, .5, 2]), up: loose('uhkailu pystyssä (s)', [1.6, .8, 3]), down: loose('lepo lattialla (s)', [.7, .3, 2]) };
    room.mind('irtojohto', cableMind({ ...whip, x: foot }));
    room.hazard('irtojohto', cableAt(whip), cable, { mind: 'irtojohto', parent: 'irtojohdon pistorasia' });
    room.hazard('heiluva hehkulamppu', bulbAt(plan.bulb, room.knob('heiluva hehkulamppu', 'heilahduksen laajuus', [SWING.reach, .4, 1.3]), room.knob('heiluva hehkulamppu', 'heilahduksen kesto (s)', [SWING.period, 2, 6])), bulb, { partOf: NAMES.bars });
    const gap = room.knob('sinkoava sulake', 'laukausten väli (s)', [1.7, 1.65, 4]);
    for (const n of FUSES) room.hazard('sinkoava sulake', fuseAt(plan, n, gap), fuse, { partOf: 'sulaketaulu' });
    room.hazard('kipinäkaari', arcAt(plan.poles, room.knob('kipinäkaari', 'askeleen kesto (s)', [1.1, .7, 2.5])), arc);
  },
};
