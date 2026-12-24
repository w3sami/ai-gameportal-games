// the library: a room where one keeps quiet. The bust hears running feet, and a short
// dash and a pause get past it. The nine books and the way to the ladder stay free
import { attentive, bust, globe, globeAt, hushAt, worm, wormAt } from '../enemies/library.js';
import { cardCabinet, carpet, floorLamp, globeStand, greatCase, moonWindow, plinth, wallshelf } from '../furniture/library.js';
import { line, poly } from '../props.js';
import { BUST, CASE } from './library-plan.js';

export default {
  name: 'Kirjasto',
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
    room.trash([[2.2, 2, 'apple'], [1, 6.9, 'cup'], [7, 4.8, 'banana'], [11.2, CASE.h, 'sardines'], [8.3, 9.7, 'pizza'], [19, 7, 'bottle']]);
    room.actor('lukutoukka', wormAt, worm);
    room.hazard('äkäinen karttapallo', globeAt, globe);
    const HUSH = 'hiljaisuuden vartija';
    room.mind('bust', attentive({
      reach: room.knob(HUSH, 'kuulon kantama', [6.5, 3, 9]), patience: room.knob(HUSH, 'juoksua ennen suuttumista (s)', [.4, .2, 1.5]),
      speed: room.knob(HUSH, 'suhinan nopeus', [8, 4, 16]),
    }));
    room.hazard(HUSH, hushAt, bust, { mind: 'bust' });
  },
};
