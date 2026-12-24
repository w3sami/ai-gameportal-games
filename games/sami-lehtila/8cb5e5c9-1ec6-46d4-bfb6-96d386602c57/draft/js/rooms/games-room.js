// the games room: every game goes on by itself. The pinball machine is as tall as the room,
// and he climbs it as its ball: the flippers throw him from one to the next
import { dart, dartAt, eight, eightAt, pressed, roller, rollAt, steel, steelAt, thrower } from '../enemies/games-room.js';
import { aces, billiardTable, chimney, cueRack, dartCabinet, flipper, pinball, tableLamp } from '../furniture/games-room.js';
import { CABINET, FLIPPERS, PIN, SUITS, TABLE } from './games-room-plan.js';

export default {
  name: 'Pelihuone',
  // hearts and spades by turns on the paper
  wall: { paper: ['#4d3f63', '#56476d', '#79688f'], panel: ['#a5763f', '#5a3a2a', '#4c3023', '#7a5236', '#2f1e18'], first: 3.8,
    motif: (g, c) => { SUITS.heart(g, c, 0, 0, .15); SUITS.spade(g, c, 0, .8, .15); } },
  build(room) {
    const BALL = 'vihainen biljardipallo', EIGHT = 'karkaileva kasipallo', DART = 'ilkeä tikka', STEEL = 'flipperin kuula';
    const wait = room.knob(STEEL, 'odotus ennen laukaisua (s)', [1.9, 1, 6]);
    const darts = { speed: room.knob(DART, 'nopeus', [11, 5, 20]), hold: room.knob(DART, 'tähtäysaika (s)', [.45, .1, 1.5]), rest: room.knob(DART, 'tikkojen väli (s)', [1.5, .2, 5]) };
    room.furniture('portrait', 5, 0, 0, [], { up: 7.5, who: aces });
    room.furniture(chimney, 7.9, 4.2, 2.8, [2.8]);
    room.mind('darts', thrower(darts));
    room.furniture(dartCabinet, CABINET.x, CABINET.w, CABINET.top - CABINET.up, [CABINET.top], { up: CABINET.up, mind: 'darts' });
    room.furniture(tableLamp, 3.1, 3.6, 0, [4.6], { up: 4.6 });
    room.furniture(cueRack, .7, 2.3, 0, [7.3], { up: 7.3 });
    room.furniture(billiardTable, TABLE.x, TABLE.w, TABLE.up, [TABLE.up]);
    room.furniture(pinball, PIN.x, PIN.w, PIN.top, [PIN.top], { wait });
    room.mind('flippers', pressed);
    FLIPPERS.forEach(({ x, w, up, side, bounce }, i) => room.furniture(flipper, x, w, 0, [up], { up, side, i, bounce, wait, mind: 'flippers' }));
    room.trash([[4.9, TABLE.up, 'chips'], [3.6, 4.6, 'cup'], [1.4, 7.3, 'bottle'], [10.6, CABINET.top, 'pizza'], [14.4, FLIPPERS[2].up, 'can'], [16, PIN.top, 'drumstick']]);

    const speed = room.knob(BALL, 'nopeus', [2.6, 1, 6]);
    room.hazard(BALL, rollAt(0, speed), roller('#ff7a1a', true));
    room.hazard(BALL, rollAt(1, speed), roller('#e3243f', false));
    room.hazard(EIGHT, eightAt(room.knob(EIGHT, 'aika pussissa (s)', [1.2, .2, 5]), room.knob(EIGHT, 'hypyn korkeus', [1.75, .8, 3])), eight);
    // bound to the flippers' mind so that no slider takes the ball out of step with them
    room.hazard(STEEL, steelAt(wait), steel, { mind: 'flippers' });
    room.hazard(DART, dartAt(darts), dart, { mind: 'darts' });
  },
};
