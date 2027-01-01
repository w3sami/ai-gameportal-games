// the west corridor: a seadog's gallery. The runner rug is alive, the flames leap off their
// sconces one after another, and the seascapes do not keep what is painted in them
import { anchor, anchorAt, fish, fishAt, rug, spark, sparkAt, waveAt } from '../enemies/west-corridor.js';
import { consoleTable, picture, sconce, seaChest, shipClock, wheel } from '../furniture/west-corridor.js';
import { poly, rect } from '../props.js';
import { ANCHOR, CHEST, CLOCK, CONSOLE, LIGHTHOUSE, OCTOPUS, SCONCES, SHIP, STORM, WHALE, topOf } from './west-corridor-plan.js';

export default {
  // little sailing boats on the paper
  wall: { paper: ['#3d5478', '#465e84', '#6580a4'], panel: ['#b9a98c', '#4e6076', '#425368', '#66798f', '#2f3c4e'],
    motif: (g, c) => { poly(g, c, -.2, .06, .2, .06, .12, .18, -.12, .18); poly(g, c, .02, -.3, .02, .02, .2, .02); poly(g, c, -.03, -.2, -.03, .02, -.16, .02); rect(g, c, -.22, .24, .16, .03); rect(g, c, .04, .24, .18, .03); } },
  build(room) {
    for (const [scene, p] of Object.entries({ lighthouse: LIGHTHOUSE, storm: STORM, ship: SHIP, octopus: OCTOPUS, whale: WHALE })) room.furniture(picture, p.x, p.w, p.h, [topOf(p)], { up: p.up, scene });
    room.furniture(wheel, 18.3, 0, 0, [], { up: 7.4 });
    room.furniture(consoleTable, CONSOLE.x, CONSOLE.w, CONSOLE.h, [CONSOLE.h]);
    room.furniture(shipClock, CLOCK.x, CLOCK.w, CLOCK.h, [CLOCK.h]);
    room.furniture('umbrellas', 12.9, 0, 0, []);
    room.furniture(seaChest, CHEST.x, CHEST.w, CHEST.h, [CHEST.h]);
    for (const [[x, up], [to]] of SCONCES) room.furniture(sconce, x, 0, 0, [], { up, way: Math.sign(to - x) });
    room.trash([[7.2, topOf(OCTOPUS), 'can'], [3.1, topOf(LIGHTHOUSE), 'bottle'], [10.7, CLOCK.h, 'banana'], [10.2, topOf(SHIP), 'pizza'], [16.2, topOf(STORM), 'cup'], [13.7, topOf(WHALE), 'chips'],
      // on the rug: under the anchor, and where two of the flames come down
      [ANCHOR.x, 0, 'apple', { under: true }], [14.4, 0, 'drumstick', { under: true }]]);

    const WRINKLE = 'ryppy matossa', FLAME = 'lampetin liekki', FISH = 'lentokala', IRON = 'laivan ankkuri';
    room.hazard(WRINKLE, waveAt(room.knob(WRINKLE, 'rypyn korkeus', [1.35, .8, 2]), room.knob(WRINKLE, 'rypyn nopeus', [4.6, 2.5, 7])), rug);
    const gap = room.knob(FLAME, 'hyppyjen väli (s)', [1.7, 1.1, 4]), big = room.knob(FLAME, 'liekin koko', [.75, .5, 1.3]);
    SCONCES.forEach((_, i) => room.hazard(FLAME, sparkAt(i, gap, big), spark));
    room.hazard(IRON, anchorAt(room.knob(IRON, 'odotus ylhäällä (s)', [2.2, .5, 6])), anchor);
    room.hazard(FISH, fishAt(room.knob(FISH, 'aika veden alla (s)', [1.4, .3, 6]), room.knob(FISH, 'liidon korkeus', [1, 0, 2.5]), room.knob(FISH, 'paluulennon korkeus', [11, 7.5, 11.2])), fish);
  },
};
