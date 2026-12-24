// the preserves store: the jars boil in their bath and shoot their lids at the shelf above,
// the cucumbers in the giant jar leap out for a bite, and a lid, a slice of beetroot and a
// pickle fork whirl to and fro on straight paths
import { beet, beetAt, cucumber, cucumberAt, lid, lidAt, looseLid, pickleFork, rubber, rubberAt } from '../enemies/preserves.js';
import { bath, beetJar, board, cabinet, giantJar, lamp, openJars, sealer, wall } from '../furniture/preserves.js';
import { BATH, CABINET, HIGH, JAR, MID, MOUTHS, NOOK, PATHS, RIGHT, SEALER } from './preserves-plan.js';

export default {
  name: 'Säilykevarasto', wall,
  build(room) {
    const round = room.knob('lentävä kansi', 'kansien kierros (s)', [5.2, 3.5, 12]);
    const leap = room.knob('haukkova kurkku', 'hyppyjen väli (s)', [2.6, 1.8, 6]), high = room.knob('haukkova kurkku', 'hypyn korkeus', [3.5, 1.5, 5]);
    const rest = room.knob('singahtava kumirengas', 'lepo purkin suulla (s)', [2.4, 1.2, 6]), fly = room.knob('singahtava kumirengas', 'lennon kesto (s)', [1.3, .7, 3]);
    const sway = room.knob('pyörivä punajuuriviipale', 'nousun ja laskun kierros (s)', [4.4, 2.5, 10]), spin = room.knob('pyörivä punajuuriviipale', 'pyörimisnopeus', [4, 1, 12]);
    room.furniture(lamp, 7.1, 0, 0, [], { up: 9.7 });
    room.furniture(lamp, 17.9, 0, 0, [], { up: 9.7 });
    room.furniture(openJars, MOUTHS.a, 0, 0, [], { up: MOUTHS.up });
    room.furniture(board, NOOK.x, NOOK.w, 0, [NOOK.up], { up: NOOK.up });
    room.furniture(board, HIGH.x, HIGH.w, 0, [HIGH.up], { up: HIGH.up });
    room.furniture(board, MID.x, MID.w, 0, [MID.up], { up: MID.up });
    room.furniture(bath, BATH.x, BATH.w, BATH.h, [BATH.h]);
    room.furniture(beetJar, 6.55, 0, 0, []);
    room.furniture(giantJar, JAR.x, JAR.w, JAR.h, []);
    room.ledge(JAR.x, JAR.h, JAR.board);
    room.furniture(sealer, SEALER.x, SEALER.w, SEALER.h, [SEALER.h]);
    room.furniture(cabinet, CABINET.x, CABINET.w, CABINET.h, [CABINET.h]);
    room.furniture(board, RIGHT.x, RIGHT.w, 0, [RIGHT.up], { up: RIGHT.up });
    room.trash([[1.55, NOOK.up, 'bottle'], [3.6, HIGH.up, 'sardines'], [8.9, MID.up, 'noodles'], [12.7, SEALER.h, 'drumstick'], [18.9, CABINET.h, 'chips'], [17.2, RIGHT.up, 'fish']]);
    BATH.jars.forEach((_, n) => room.hazard('lentävä kansi', lidAt(n, round), lid));
    for (const n of [0, 1]) room.hazard('haukkova kurkku', cucumberAt(n, leap, high), cucumber);
    room.hazard('singahtava kumirengas', rubberAt(rest, fly), rubber);
    room.spinner(looseLid, 'pyörivä purkinkansi', 4.4, 0, ...PATHS.lid);
    room.hazard('pyörivä punajuuriviipale', beetAt(sway, spin), beet);
    room.spinner(pickleFork, 'pyörivä kurkkuhaarukka', 4.4, 2.2, ...PATHS.fork);
  },
};
