// the library: a room where one keeps quiet. The librarian floats about in it and hears
// feet and falls; a short dash and a pause go unheard. The nine books and the way to the ladder stay free
import { beside, bookworm, globe, globeAt, librarian, librarianAt, listening, patrolAt } from '../enemies/library.js';
import { cardCabinet, carpet, floorLamp, globeStand, greatCase, moonWindow, plinth, secretCase, turningBook, wallshelf } from '../furniture/library.js';
import { line, poly } from '../props.js';
import { BUST, CASE, WORM } from './library-plan.js';

export default {
  // js/render.js draws the puzzle with these, where the house has put its parts
  items: { book: turningBook, passage: secretCase },
  // quills on the paper
  wall: { paper: ['#46562f', '#506238', '#7d8f58'], panel: ['#a3703e', '#553420', '#472a19', '#734729', '#2d1a10'], first: 3.8,
    motif: (g, c) => { poly(g, c, -.16, .16, -.17, -.06, .02, -.3, .2, -.36, .17, -.14, .02, .08); line(g, c, .035, -.1, .1, -.2, .34); } },
  build(room) {
    room.furniture(carpet, 3.6, 10.8, 0, []);
    room.furniture(moonWindow, 5.2, 0, 0, [], { up: 9.55 });
    room.furniture('portrait', 1.5, 0, 0, [], { up: 3.7, who: 'dog' });
    room.furniture('portrait', 12.7, 0, 0, [], { up: 8.75, who: 'mountain' });
    room.furniture('portrait', 16.28, 0, 0, [], { up: 5.3, who: 'uncle' });
    room.furniture(greatCase, CASE.x, CASE.w, CASE.h, [CASE.h]);
    room.furniture(cardCabinet, 1.55, 1.35, 2, [2]);
    room.furniture(wallshelf, .35, 2.2, 0, [6.9], { up: 6.9, what: 'inkwell' });
    room.furniture(wallshelf, 7.4, 2.7, 0, [9.7], { up: 9.7, what: 'hourglass' });
    room.furniture(wallshelf, 18.2, 1.6, 0, [7], { up: 7 });
    room.furniture(globeStand, 7, 0, 0, []);
    room.furniture(floorLamp, 15.75, 0, 0, []);
    room.furniture(plinth, BUST, 0, 0, []);
    room.trash([[2.2, 2, 'apple'], [1, 6.9, 'cup'], [7.7, 4.8, 'banana'], [11.2, CASE.h, 'sardines'], [8.3, 9.7, 'pizza'], [19, 7, 'bottle']]);
    room.mind('worm', beside);
    room.furniture(bookworm, WORM[0], 0, 0, [], { up: WORM[1], mind: 'worm', shown: room.knob('bookworm', 'kuvan kesto (s)', [1.5, .6, 4]), waits: room.knob('bookworm', 'kolmen pisteen kesto (s)', [.7, .3, 2]), gap: room.knob('bookworm', 'kuplien väli (s)', [.45, 0, 2]) });
    room.hazard('äkäinen karttapallo', globeAt, globe);
    const HUSH = 'kirjastonhoitaja', own = (name, range) => room.knob(HUSH, name, range), speed = own('vauhti suuttuessa', [2.6, 1, 8]), after = own('jahtaa vielä hiljaisuudessa (s)', [.6, 0, 3]), fly = own('vauhti paikasta toiseen', [3, 1, 8]), way = patrolAt(own('kahdeksikon kesto (s)', [5, 2, 12]), fly, own('kahdeksikon koko', [1, .5, 2]));
    room.mind('librarian', listening({
      patience: own('juoksua ennen suuttumista (s)', [.4, .2, 1.5]), quiet: own('äänetön pudotus (ruutua)', [1.5, .5, 6]), leaps: own('pudotus lasketaan hypyn laelta', true),
      speed, more: own('kiihtyvyys', [.9, 0, 4]), after, way, home: fly + 1.5,
    }));
    room.hazard(HUSH, librarianAt(way, speed, after), librarian, { mind: 'librarian' });
  },
};
