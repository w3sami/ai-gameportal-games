// the cellar hall: a watchdog on a chain that reaches the iron gate. It chases him all the
// way there and is knocked out by its chain at the threshold, so the way to be rid of it
// is through the gate. On the left it stops by itself.
// It takes notice of whoever steps between the two signs. One piece of trash is in its
// kennel, over its back: lure the dog out first, or leap for it past the teeth.
// Up in the gate's opening leads behind the wall, in and out only while the gate is over his head. There, past the sign, lies a bone, and to
// whoever comes out with it the dog is a friend. By the bowl it drops from his hand into it, and the dog
// gnaws it there until he leaves the room.
import { clears, dog, dogAt, flea, fleaAt, gate, gateAt, lantern, lanternAt, watchdog } from '../enemies/cellar-hall.js';
import { arch, bowl, cask, corbel, crate, kennel, pipe, range, shelf, wall, window } from '../furniture/cellar-hall.js';
import { place } from '../props.js';
import { ARCH, BONE, BOWL, CASK, CORBEL, CRATE, KENNEL, LEFT, NOSE, PIPES, SHELF, bone } from './cellar-hall-plan.js';

export default {
  wall,
  items: { luu: (g, t) => place(g, 0, -.3, 1.5, () => bone(g, '#fff4dc'), -.35) },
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
    room.mind('kuppi', (was, him) => (him.left ? was ?? { full: true } : undefined));
    room.furniture(bowl, BOWL.x, 0, 0, [], { mind: 'kuppi' });
    room.furniture(arch, ARCH.x, ARCH.w, ARCH.h, [ARCH.h]);
    room.furniture(crate, CRATE.x, CRATE.w, CRATE.h, [CRATE.h]);
    room.trash([[2.1, SHELF.up, 'chips'], [4.4, PIPES[0].up, 'sock'], [8.45, 1.1, 'noodles'], [8.5, KENNEL.h, 'drumstick'], [13.4, PIPES[1].up, 'banana'], [15.6, ARCH.h, 'pizza'], [18.7, CRATE.h, 'bottle']]);
    const lies = KENNEL.mid + near - BONE.past;
    const falls = gateAt(room.knob('rautaportti', 'aika auki (s)', [2.3, 1, 5]));
    room.behind('seinän takana', { x: ARCH.mid - ARCH.open / 2, w: ARCH.open, h: ARCH.high, from: lies - BONE.more, open: clears(falls) });
    room.thing('luu', lies, 0, { behind: 'seinän takana', to: [BOWL.x, BOWL.up] });
    room.mind('koira', watchdog({ long, near, speed, daze }));
    room.hazard('vahtikoira', dogAt({ long, speed, daze }), dog, { mind: 'koira' });
    room.hazard('rautaportti', falls, gate);
    room.hazard('heiluva lyhty', lanternAt, lantern);
    const jump = (name, bounds) => room.knob('koiran kirppu', name, bounds);
    const leaps = { speed: jump('vauhti', [8, 4, 12]), arc: jump('hypyn kaari', [1.7, .5, 4]), rest: jump('lepo (s)', [.567, .3, 3]), dip: jump('niiaus', [.15, 0, .3]) };
    room.hazard('koiran kirppu', fleaAt(leaps, [[7, KENNEL.h], [12.1, CORBEL.up], [16.9, ARCH.h], [9.9, KENNEL.h]]), flea);
  },
};
