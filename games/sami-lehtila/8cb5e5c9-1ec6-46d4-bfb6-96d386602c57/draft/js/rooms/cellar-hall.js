// the cellar hall: a watchdog on a chain that reaches the iron gate. It chases him all the
// way there and is knocked out by its chain at the threshold, so the way to be rid of it
// is through the gate. On the left it stops by itself.
// It takes notice of whoever steps between the two signs. One piece of trash is in its
// kennel, over its back: lure the dog out first, or leap for it past the teeth.
// Whoever turns left inside the gate finds a bone behind the wall, and a bone tames the dog
import { FLEA, dog, dogAt, gate, gateAt, keeper, lantern, lanternAt } from '../enemies/cellar-hall.js';
import { arch, bowl, cask, corbel, crate, kennel, nook, pipe, range, shelf, wall, window } from '../furniture/cellar-hall.js';
import { ARCH, CASK, CORBEL, CRATE, KENNEL, LEFT, NOSE, PIPES, SHELF } from './cellar-hall-plan.js';

export default {
  name: 'Kellarin eteinen', wall,
  build(room) {
    const own = (name, bounds) => room.knob('vahtikoira', name, bounds);
    const long = own('ketjun pituus', [6, 3, 7]), near = own('kyltin etäisyys kopista', [4.8, 3, 6.5]), speed = own('vauhti', [8, 4, 12]), daze = own('pökerryksen kesto (s)', [1.8, .8, 4]);
    room.furniture(range, KENNEL.mid, 0, 0, [], { left: KENNEL.mid - LEFT + NOSE, right: long + NOSE, near });
    room.furniture(window, 16.3, 0, 0, [], { up: 7.7 });
    room.furniture('portrait', 9.7, 0, 0, [], { up: 4.4, who: 'dog' });
    for (const p of PIPES) room.furniture(pipe, p.x, p.w, 0, [p.up], { up: p.up });
    room.furniture(shelf, SHELF.x, SHELF.w, 0, [SHELF.up], { up: SHELF.up });
    room.furniture(corbel, CORBEL.x, CORBEL.w, 0, [CORBEL.up], { up: CORBEL.up });
    room.furniture(cask, CASK.x, CASK.w, CASK.h, [CASK.h]);
    room.furniture(kennel, KENNEL.x, KENNEL.w, KENNEL.h, [KENNEL.h]);
    room.furniture(bowl, 11.9, 0, 0, []);
    room.furniture(arch, ARCH.x, ARCH.w, ARCH.h, [ARCH.h]);
    room.furniture(nook, 0, 0, 0, [], { mind: 'koira' });
    room.furniture(crate, CRATE.x, CRATE.w, CRATE.h, [CRATE.h]);
    room.trash([[2.1, SHELF.up, 'chips'], [4.4, PIPES[0].up, 'sock'], [8.45, 1.1, 'noodles'], [8.5, KENNEL.h, 'drumstick'], [13.4, PIPES[1].up, 'banana'], [16.9, ARCH.h, 'pizza'], [18.7, CRATE.h, 'bottle']]);
    room.mind('koira', keeper({ long, near, speed, daze }));
    room.hazard('vahtikoira', dogAt({ long, speed, daze }), dog, { mind: 'koira' });
    room.hazard('rautaportti', gateAt(room.knob('rautaportti', 'aika auki (s)', [2.3, 1, 5])), gate);
    room.hazard('heiluva lyhty', lanternAt, lantern);
    room.flinger(FLEA, '#d8402f', 'koiran kirppu', 8, 1.7, 1.7, 0, [[7, KENNEL.h], [12.1, CORBEL.up], [15.6, ARCH.h], [9.9, KENNEL.h]]);
  },
};
