// the wardrobe: a tailor's corner. The scissors cut round the shirt pattern on the wall,
// and its dashed line shows where they go next
import { button, buttonsAt, dummy, dummyAt, jealous, scissors, scissorsAt, tape, tapeAt, tin, tinAt } from '../enemies/wardrobe.js';
import { basket, bolts, boots, cuttingTable, mirror, pattern, plank, ribbons, sewingMachine, spools } from '../furniture/wardrobe.js';
import { BASKET, BOLTS, DUMMIES, HIGH, MIRROR, RIBBONS, SEWING, SPOOLS, TABLE } from './wardrobe-plan.js';
import { line, rect } from '../props.js';

export default {
  name: 'Vaatehuone', items: { boots },
  // a needle and its thread on the paper
  wall: { paper: ['#6a5568', '#725c70', '#957d90'], panel: ['#c9ab7c', '#5f4a4c', '#513e41', '#74595a', '#33262a'], first: 3.8,
    motif: (g, c) => { line(g, c, .05, -.14, .24, .14, -.24); line(g, c, .03, .14, -.24, .02, -.32, -.12, -.2, -.2, -.02); rect(g, c, -.03, .72, .06, .06); } },
  build(room) {
    room.furniture(pattern, 0, 0, 0, []);
    room.furniture('lamp', 13.9, 0, 0, [], { up: 9.7, cord: 1.1 });
    room.furniture('rug', 10, 4.2, 0, []);
    room.furniture(mirror, MIRROR.x, MIRROR.w, MIRROR.up, [MIRROR.up]);
    room.furniture(cuttingTable, TABLE.x, TABLE.w, TABLE.up, [TABLE.up]);
    room.furniture(spools, SPOOLS.x, SPOOLS.w, 0, [SPOOLS.up], { up: SPOOLS.up });
    room.furniture(bolts, BOLTS.x, BOLTS.w, 0, [BOLTS.up], { up: BOLTS.up });
    room.furniture(ribbons, RIBBONS.x, RIBBONS.w, 0, [RIBBONS.up], { up: RIBBONS.up });
    room.furniture(sewingMachine, SEWING.x, SEWING.w, SEWING.up, [SEWING.up]);
    room.furniture(plank, HIGH.x, HIGH.w, 0, [HIGH.up], { up: HIGH.up });
    room.furniture(basket, BASKET.x, BASKET.w, BASKET.up, []);
    room.trash([[2.75, SPOOLS.up, 'drumstick'], [7.3, BOLTS.up, 'bottle'], [10, MIRROR.up, 'pizza'], [13, RIBBONS.up, 'chips'], [16.3, HIGH.up, 'sardines'], [17.8, SEWING.up, 'apple']]);
    const BUTTONS = 'vyöryvä nappi', round = room.knob(BUTTONS, 'nappirasian kierros (s)', [6.4, 4.5, 12]), count = Math.round(room.knob(BUTTONS, 'nappien määrä', [4, 1, 7]));
    room.actor('nappirasia', tinAt(round, count), tin);
    room.hazard(BUTTONS, buttonsAt(round, count), button);
    const DUMMY = 'sovitusnukke', shiver = room.knob(DUMMY, 'tärinä ennen iskua (s)', [.6, .1, 2]), wind = room.knob(DUMMY, 'taakse nojaus (s)', [.36, .2, 1]), down = room.knob(DUMMY, 'aika lattiassa (s)', [1.2, .4, 3]);
    DUMMIES.forEach((d, i) => {
      room.mind(`nukke ${i + 1}`, jealous(d, shiver, wind, down));
      room.hazard(DUMMY, dummyAt(d, shiver, wind, down), dummy, { mind: `nukke ${i + 1}` });
    });
    const TAPE = 'heiluva mittanauha';
    room.hazard(TAPE, tapeAt(room.knob(TAPE, 'heilahdus (s)', [3.6, 2, 7]), room.knob(TAPE, 'heilahduksen laajuus', [.45, .2, .7])), tape);
    room.hazard('leikkaavat sakset', scissorsAt(room.knob('leikkaavat sakset', 'kierros (s)', [10, 6, 20])), scissors);
  },
};
