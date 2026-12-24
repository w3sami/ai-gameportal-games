// the workshop: the tools do the joinery by themselves. The saw runs in its table,
// the hammer drives a row of nails, the plane shoots its bench and two drills
// float in the air and dive in turns. A shaving as big as a chair is the spring up to the beam.
import { drill, drillAt, hammer, hammerAt, plane, planeAt, saw, sawAt, visited } from '../enemies/workshop.js';
import { beam, bench, bored, drawing, lamp, lumber, paintShelf, rack, sawTable, shaving, toolWall, wall } from '../furniture/workshop.js';
import { BEAM, BENCH, CURL, DRILL, PAINTS, PILE, RACK, TABLE, TOOLS } from './workshop-plan.js';

export default {
  name: 'Verstas', wall,
  build(room) {
    room.furniture(lamp, 2.2, 2.4, 0, [], { up: 10.5 });
    room.furniture(drawing, 7.6, 1.9, 1.9, [], { up: 3.9 });
    for (const x of DRILL.xs) room.furniture(bored, x, 0, 0, []);
    room.furniture(toolWall, TOOLS.x, TOOLS.w, 0, [TOOLS.up], { up: TOOLS.up });
    room.furniture(lumber, PILE.x, PILE.w, PILE.up, [PILE.up]);
    room.furniture(shaving, CURL.x, CURL.w, CURL.up, [CURL.up], { bounce: CURL.bounce });
    room.furniture(sawTable, TABLE.x, TABLE.w, TABLE.up, [TABLE.up]);
    room.furniture(beam, BEAM.x, BEAM.w, 0, [BEAM.up], { up: BEAM.up });
    room.furniture(paintShelf, PAINTS.x, PAINTS.w, 0, [PAINTS.up], { up: PAINTS.up });
    room.furniture(rack, RACK.x, RACK.w, 0, [RACK.up], { up: RACK.up });
    room.furniture(bench, BENCH.x, BENCH.w, BENCH.up, [BENCH.up]);
    room.trash([[4.1, TOOLS.up, 'bottle'], [8.8, TABLE.up, 'sardines'], [8.9, BEAM.up, 'apple'], [15.6, BENCH.up, 'drumstick'], [17.1, PAINTS.up, 'sock'], [15.2, RACK.up, 'chips']]);
    const knob = (label) => (name, range) => room.knob(label, name, range);
    const s = knob('kiukkuinen sirkkeli'), h = knob('ahkera vasara'), p = knob('sylkevä höylä'), d = knob('hurja pora');
    room.hazard('kiukkuinen sirkkeli', sawAt(s('odotus pöydässä (s)', [1.4, .8, 5]), s('matkan kesto (s)', [1.5, .6, 4])), saw);
    room.hazard('ahkera vasara', hammerAt(h('odotus naulan yllä (s)', [.8, .3, 3]), h('korkeus palkista', [2, 1.6, 2.6])), hammer);
    room.hazard('sylkevä höylä', planeAt(p('odotus päissä (s)', [1.3, .7, 5]), p('työnnön kesto (s)', [.9, .4, 3])), plane);
    room.mind('porat', visited);
    const dig = [d('uni ennen heräämistä (s)', [5, .5, 12]), d('huippuvauhti alas, kertaa lähtövauhti', [2, 1, 3]), d('nousun kesto (s)', [1.25, .6, 3])];
    for (const n of [0, 1]) room.hazard('hurja pora', drillAt(n, ...dig), drill, { mind: 'porat' });
  },
};
