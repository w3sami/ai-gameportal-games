// the upstairs corridor: the broom cupboard has come open and the cleaning does itself. When
// the vacuum cleaner draws breath, everything in the room leans towards it
import { duster, dusterAt, mop, mopAt, notice, poodle, poodleAt, vacuum, vacuumMoves } from '../enemies/upstairs-corridor.js';
import { broomCupboard, curtainCord, gallery, lampBell, linenCupboard, longRug, tallWindow } from '../furniture/upstairs-corridor.js';
import { line, poly } from '../props.js';
import { CLOSET, CORD, GALLERY, LAMP, LINEN, PELMET, SILL, WINDOWS } from './upstairs-corridor-plan.js';

const VACUUM = 'ahnas imuri', MOP = 'harppova moppi', DUSTER = 'heiluva pölyhuiska', POODLE = 'pölyinen villakoira';

export default {
  // tulips on sand-coloured paper over blue-green panels
  wall: { paper: ['#8a7048', '#947a50', '#b39a68'], panel: ['#c2a878', '#35565a', '#2c494d', '#4a7074', '#223a3e'],
    motif: (g, c) => { poly(g, c, -.15, -.3, -.07, -.18, 0, -.34, .07, -.18, .15, -.3, .13, -.04, 0, .06, -.13, -.04); line(g, c, .04, 0, .04, 0, .36); for (const d of [-1, 1]) poly(g, c, 0, .32, d * .18, .06, d * .13, .26); } },
  build(room) {
    const air = [room.knob(VACUUM, 'ajonopeus', [2.8, 1.2, 6]), room.knob(VACUUM, 'imaisun varoitus (s)', [1.1, .6, 2.5])];
    room.furniture(longRug, 2.2, 15.6, 0, []);
    for (const { x, w, up } of WINDOWS) room.furniture(tallWindow, x, w, PELMET - SILL, [SILL + up, PELMET + up], { up: SILL + up, air, left: x });
    room.furniture(linenCupboard, LINEN.x, LINEN.w, LINEN.h, [LINEN.h], { air, left: LINEN.x });
    room.furniture(broomCupboard, CLOSET.x, CLOSET.w, CLOSET.h, []);
    room.furniture(gallery, GALLERY.x, GALLERY.w, GALLERY.rail - GALLERY.slab, [GALLERY.rail], { up: GALLERY.slab });
    room.furniture(lampBell, LAMP.x, 0, 0, [], { up: LAMP.up });
    // the wall is near, so it swings only a little
    const swing = (name, range) => room.knob('verhoköysi', name, range);
    room.swing('verhoköysi', CORD.x, { up: CORD.up, long: CORD.long, look: curtainCord, most: swing('kuinka pitkälle köysi heilahtaa (astetta)', [9.5, 3, 30]) * Math.PI / 180, climb: swing('kuinka nopeasti kiipeää', [3.6, 1.5, 8]) });
    room.trash([[3.2, SILL + WINDOWS[0].up, 'can'], [2.9, PELMET + WINDOWS[0].up, 'sock'], [8.2, LINEN.h, 'pizza'], [11.2, GALLERY.rail, 'apple'], [15.5, SILL, 'noodles'], [16.45, PELMET, 'bottle']]);

    room.hazard(POODLE, poodleAt(room.knob(POODLE, 'loikan korkeus', [1, .3, 2.5])), (g, s, t) => poodle(g, s, t, air));
    room.hazard(DUSTER, dusterAt(room.knob(DUSTER, 'heilahdus (s)', [3.6, 2, 7]), room.knob(DUSTER, 'heilahduksen laajuus', [.78, .3, 1])), (g, s, t) => duster(g, s, t, air));
    room.hazard(MOP, mopAt(room.knob(MOP, 'tauko askelten välissä (s)', [.55, .2, 2]), room.knob(MOP, 'askeleen kesto (s)', [.8, .5, 1.6]), room.knob(MOP, 'roiskeen leveys', [.6, .2, 2])), mop);
    room.mind('imuri', notice(...air));
    room.hazard(VACUUM, vacuumMoves(...air, room.knob(VACUUM, 'letkun pituus', [3.1, 1.6, 3.6])), vacuum, { mind: 'imuri' });
  },
};
