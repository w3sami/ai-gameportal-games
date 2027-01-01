// the games room: every game goes on by itself. The pinball machine is as tall as the room,
// and he climbs it as its ball: the flippers throw him from one to the next
import { eight, eightAt, knight, knightAt, pressed, roller, rollAt, steel, steelAt } from '../enemies/games-room.js';
import { aces, billiardTable, chimney, cueRack, dartCabinet, flipper, pinball, tableLamp } from '../furniture/games-room.js';
import { CABINET, FLIPPERS, PIN, SUITS, TABLE } from './games-room-plan.js';

export default {
  // hearts and spades by turns on the paper
  wall: { paper: ['#4d3f63', '#56476d', '#79688f'], panel: ['#a5763f', '#5a3a2a', '#4c3023', '#7a5236', '#2f1e18'], first: 3.8,
    motif: (g, c) => { SUITS.heart(g, c, 0, 0, .15); SUITS.spade(g, c, 0, .8, .15); } },
  build(room) {
    const BALL = 'vihainen biljardipallo', EIGHT = 'karkaileva kasipallo', KNIGHT = 'shakkihevonen', STEEL = 'flipperin kuula';
    const wait = room.knob(STEEL, 'odotus ennen laukaisua (s)', [1.9, 1, 6]);
    room.furniture('portrait', 5, 0, 0, [], { up: 7.5, who: aces });
    room.furniture(chimney, 7.9, 4.2, 2.8, [2.8]);
    room.furniture(dartCabinet, CABINET.x, CABINET.w, CABINET.top - CABINET.up, [CABINET.top], { up: CABINET.up });
    room.furniture(tableLamp, 3.1, 3.6, 0, [4.6], { up: 4.6 });
    room.furniture(cueRack, .7, 2.3, 0, [7.3], { up: 7.3 });
    room.furniture(billiardTable, TABLE.x, TABLE.w, TABLE.up, [TABLE.up]);
    room.furniture(pinball, PIN.x, PIN.w, PIN.top, [PIN.top], { wait });
    room.mind('flippers', pressed);
    FLIPPERS.forEach(({ x, w, up, side, bounce }, i) => room.furniture(flipper, x, w, 0, [up], { up, side, i, bounce, wait, mind: 'flippers' }));
    room.trash([[4.9, TABLE.up, 'chips'], [3.6, 4.6, 'cup'], [1.4, 7.3, 'bottle'], [10.6, CABINET.top, 'pizza'], [14.4, FLIPPERS[2].up, 'can'], [16, PIN.top, 'drumstick']]);

    const speed = room.knob(BALL, 'nopeus', [2.6, 1, 6]);
    // what must keep step is bound to a mind, so that no slider of its own takes it out: the
    // balls with the eight they knock out, the steel ball with the flippers
    const inStep = { mind: 'flippers' };
    room.hazard(BALL, rollAt(0, speed), roller('#ff7a1a', true), inStep);
    room.hazard(BALL, rollAt(1, speed), roller('#e3243f', false), inStep);
    room.hazard(EIGHT, eightAt(speed, room.knob(EIGHT, 'aika pussissa vähintään (s)', [1, .5, 5]), room.knob(EIGHT, 'hypyn korkeus', [1.45, 1.4, 3])), eight, inStep);
    room.hazard(KNIGHT, knightAt({ high: room.knob(KNIGHT, 'hypyn korkeus', [1.1, .4, 2.5]), fly: room.knob(KNIGHT, 'hypyn kesto (s)', [.8, .5, 1.6]), rest: room.knob(KNIGHT, 'tauko tasolla (s)', [.8, .3, 3]) }), knight);
    room.hazard(STEEL, steelAt(wait), steel, inStep);
  },
};
