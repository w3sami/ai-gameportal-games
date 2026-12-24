// the reading room: the people who used to read here still do. The gentleman lives in
// the portrait over the cold fireplace, the lady comes only when nobody looks
import { cat, catAt, gentleman, gentlemanAt, lady, ladyAt, stealthy } from '../enemies/reading-room.js';
import { bookcase, carpet, hearth, ladder, mantel, pane, pile, portrait, wallshelf, wingchair } from '../furniture/reading-room.js';
import { poly } from '../props.js';
import { CASE, FRAME } from './reading-room-plan.js';

export default {
  name: 'Lukusali', items: { fireWest: hearth },
  wall: { paper: ['#2b3c5c', '#324566', '#5a7096'], panel: ['#a06a3c', '#54331f', '#452817', '#75482b', '#2e1a10'],
    // an open book
    motif: (g, c) => { poly(g, c, 0, -.1, -.13, -.18, -.3, -.15, -.3, .1, -.13, .07, 0, .15); poly(g, c, .03, -.1, .16, -.18, .33, -.15, .33, .1, .16, .07, .03, .15); } },
  build(room) {
    room.furniture(carpet, 5.6, 8.8, 0, []);
    room.furniture(pane, 5.8, 0, 0, [], { up: 4.6 });
    room.furniture(mantel, 7.85, 4.3, 2.8, [2.8]);
    room.furniture(portrait, FRAME.x, FRAME.w, 0, [FRAME.h + FRAME.up], { up: FRAME.up });
    room.furniture(bookcase, 2.3, 3.1, 4.7, [4.7], { rows: 3 });
    room.furniture(wingchair, 5.65, 1.8, 2.1, [2.1]);
    room.furniture(wallshelf, 2.2, 2.4, 0, [7], { up: 7, what: 'books' });
    room.furniture(wallshelf, 5.2, 2.3, 0, [9.4], { up: 9.4, what: 'hourglass' });
    room.furniture(bookcase, CASE.x, CASE.w, CASE.h, [CASE.h], { rows: 5 });
    room.furniture(ladder, 12.75, 1.45, 4.9, [4.9]);
    room.furniture(pile, 12.3, 1.5, 2.3, [2.3]);
    room.furniture(wallshelf, 16.2, 2.3, 0, [9.6], { up: 9.6, what: 'books' });
    room.trash([[2.9, 4.7, 'cup'], [5.8, 9.4, 'paper'], [8.5, 2.8, 'can'], [10, 7.4, 'pizza'], [16.1, CASE.h, 'bottle'], [16.8, 9.6, 'chips']]);
    const rest = room.knob('muotokuvan aave', 'lepo taulussa', [1.9, 1, 6]), round = room.knob('muotokuvan aave', 'kierroksen kesto', [3.6, 2, 8]);
    room.hazard('muotokuvan aave', gentlemanAt(rest, round), gentleman);
    room.hazard('aaveiden kissa', catAt, cat);
    room.mind('lady', stealthy(room.knob('ujo aave', 'nopeus', [3.8, 1, 8])));
    room.hazard('ujo aave', ladyAt, lady, { mind: 'lady' });
  },
};
