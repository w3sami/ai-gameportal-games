// the gym: the equipment trains by itself, each machine at its own pace
import { bag, bagAt, ball, ballAt, barAt, barbell, glove, gloveAt } from '../enemies/gym.js';
import { beam, bench, champion, gloveBox, hoop, lamp, mirrors, pennants, rack, shelf, trampoline, trodden, vault, wallBars } from '../furniture/gym.js';
import { rect } from '../props.js';
import { TRAMPOLINE } from './gym-plan.js';

export default {
  name: 'Kuntosali',
  // little dumbbells on the paper, padding along the foot of the wall
  wall: { paper: ['#7d5a52', '#87635a', '#a87f72'], panel: ['#c9a25a', '#3f5f78', '#35526a', '#54789a', '#27323c'], first: 3.8,
    motif: (g, c) => { rect(g, c, -.09, -.025, .18, .05); for (const d of [-1, 1]) { rect(g, c, d * .12 - .03, -.12, .06, .24); rect(g, c, d * .19 - .02, -.08, .04, .16); } } },
  build(room) {
    room.furniture(lamp, 8.4, 3, 0, [], { up: 10.5 });
    room.furniture(pennants, 12.3, 3.7, 0, [], { up: 10.5 });
    room.furniture(champion, 9.55, 0, 0, [], { up: 3.2 });
    room.furniture(mirrors, 12.75, 4.3, 3.9, [], { up: .6 });
    room.furniture(wallBars, 1.75, 2.3, 7.4, [2.5, 4.9, 7.4], { boards: [2.5, 4.9, 7.4] });
    room.mind('canvas', trodden);
    room.furniture(trampoline, TRAMPOLINE.x, TRAMPOLINE.w, TRAMPOLINE.up, [TRAMPOLINE.up], { bounce: TRAMPOLINE.bounce, mind: 'canvas' });
    room.furniture(vault, 8.4, 2.8, 2.4, [2.4]);
    room.furniture(beam, 7.4, 4.2, 0, [6.6], { up: 6.6 });
    room.furniture(bench, 13.2, 3.4, 2.6, []);
    room.furniture(shelf, 13, 2.8, 0, [7], { up: 7, holds: 'towels' });
    room.furniture(rack, 17.95, 1.767, 2.5, [2.5]);
    room.furniture(hoop, 17.1, 1.5, 0, [5.1], { up: 5.1 });
    room.furniture(gloveBox, 18.25, 1.5, 1.4, [], { up: 7.02 });
    room.furniture(shelf, 16.3, 2.6, 0, [9.4], { up: 9.4, holds: 'prizes' });
    room.trash([[2.5, 7.4, 'can'], [10.8, 2.4, 'apple'], [8.6, 6.6, 'banana'], [17.85, 5.1, 'balloon'], [15.2, 7, 'pizza'], [18.3, 9.4, 'drumstick'], [15.42, 1.1, 'sock']]);
    room.hazard('vihainen nyrkkeilysäkki', bagAt(0), bag);
    for (const d of [-.72, .72]) room.hazard('vihainen nyrkkeilysäkki', bagAt(d), () => {}); // its two ends
    room.hazard('pomppiva jumppapallo', ballAt, ball);
    room.hazard('itsekseen pumppaava levytanko', barAt, barbell);
    room.hazard('vihainen nyrkkeilyhanska', gloveAt, glove);
  },
};
