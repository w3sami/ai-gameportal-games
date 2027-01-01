// the reading room: the people who used to read here still do. The gentleman lives in
// the portrait over the fireplace, the lady hunts him by turns and the cat has the watch
// upstairs. She stops and trembles at a burning match. A fire in the hearth gives them
// peace: the two settle in the portrait and the cat on the mantelpiece
import { cat, catAt, disturbed, fire, fireAt, fleeing, gentleman, gentlemanAt, hunting, kindled, lady, ladyAt, settling, untilFire } from '../enemies/reading-room.js';
import { bookcase, carpet, firelight, hearth, ladder, mantel, pane, pile, portrait, wallshelf, wingchair } from '../furniture/reading-room.js';
import { poly } from '../props.js';
import { CASES, FRAME, SHELVES } from './reading-room-plan.js';

const [LOWCASE, CASE] = CASES;

export default {
  items: { fireWest: hearth },
  wall: { paper: ['#2b3c5c', '#324566', '#5a7096'], panel: ['#a06a3c', '#54331f', '#452817', '#75482b', '#2e1a10'],
    // an open book
    motif: (g, c) => { poly(g, c, 0, -.1, -.13, -.18, -.3, -.15, -.3, .1, -.13, .07, 0, .15); poly(g, c, .03, -.1, .16, -.18, .33, -.15, .33, .1, .16, .07, .03, .15); } },
  build(room) {
    room.furniture(carpet, 5.6, 8.8, 0, []);
    room.furniture(pane, 5.8, 0, 0, [], { up: 4.6 });
    room.furniture(mantel, 7.85, 4.3, 2.8, [2.8]);
    room.furniture(portrait, FRAME.x, FRAME.w, 0, [FRAME.h + FRAME.up], { up: FRAME.up, mind: 'gentleman' });
    room.furniture(bookcase, LOWCASE.x, LOWCASE.w, LOWCASE.h, [LOWCASE.h], { rows: 3 });
    room.furniture(wingchair, 5.65, 1.8, 2.1, [2.1]);
    SHELVES.forEach(([x, up, w], i) => room.furniture(wallshelf, x, w, 0, [up], { up, books: !i }));
    room.furniture(bookcase, CASE.x, CASE.w, CASE.h, [CASE.h], { rows: 5 });
    room.furniture(ladder, 12.75, 1.45, 4.9, [4.9]);
    room.furniture(pile, 12.3, 1.5, 2.3, [2.3]);
    room.trash([[2.9, LOWCASE.h, 'cup'], [5.8, 9.4, 'paper'], [8.5, 2.8, 'can'], [10, 7.4, 'pizza'], [16.1, CASE.h, 'bottle'], [16.8, 9.6, 'chips']]);
    room.furniture(firelight, 0, 20, 0, [], { mind: 'fire', tall: 11.5, glow: room.knob('takkatuli', 'hehku', [.6, 0, 1]), colour: room.knob('takkatuli', 'värikylläisyys', [.18, 0, 1]) });
    room.mind('fire', kindled, { keeps: true });
    room.hazard('takkatuli', fireAt, fire, { mind: 'fire' });
    const round = gentlemanAt(room.knob('muotokuvan aave', 'puolikkaan kesto', [3.6, 2, 8]));
    room.mind('gentleman', untilFire(disturbed, round), { keeps: true });
    room.hazard('muotokuvan aave', fleeing(round), gentleman, { mind: 'gentleman' });
    const watch = catAt(room.knob('aaveiden kissa', 'kävelyvauhti', [3.2, 1, 7]), room.knob('aaveiden kissa', 'lepo nurkassa', [3, 0, 8])), AWAKE = {};
    room.mind('cat', untilFire(() => AWAKE, watch), { keeps: true });
    room.hazard('aaveiden kissa', settling(watch), cat, { mind: 'cat' });
    const speed = room.knob('ujo aave', 'nopeus', [3.8, 1, 8]), chase = room.knob('ujo aave', 'jahdin kesto', [2.1, 1, 10]), pause = room.knob('ujo aave', 'pysähdys', [1.08, .5, 6]);
    room.mind('lady', untilFire(hunting(speed, chase, pause), ladyAt(pause)), { keeps: true });
    room.hazard('ujo aave', fleeing(ladyAt(pause)), lady, { mind: 'lady' });
  },
};
