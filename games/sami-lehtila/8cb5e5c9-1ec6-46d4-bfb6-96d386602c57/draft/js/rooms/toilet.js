// the guest toilets: three old pots share one pipe, and a rubber duck is lost in it
import { brushAt, drawBrush, drawDuck, drawPlunger, drawRoll, jetHeight, jetParts, plungerAt, rollAt } from '../enemies/toilet.js';
import { ancestor, basins, cabinet, hook, mainPipe, pane, paperShelf, puddle, reel, remote, stall, swimRing, tank, tiles, towelShelf, urinal } from '../furniture/toilet.js';
import { poly } from '../props.js';
import { HOOK, PIPE, POTS, REEL, RIM, TANK, duckAt, pot } from './toilet-plan.js';

export default {
  items: { remote },
  wall: { paper: ['#4b3f63', '#524569', '#71638c'], panel: ['#a98d52', '#5f8078', '#5f8078', '#5f8078', '#2b3d3f'],
    // ducks in a row
    motif: (g, c) => { poly(g, c, -.26, -.02, -.32, -.16, -.12, -.08, .02, -.08, .02, -.22, .12, -.28, .2, -.22, .3, -.16, .18, -.13, .2, .04, .08, .12, -.16, .12); } },
  build(room) {
    room.furniture(tiles, 0, 20, 0, []);
    room.furniture(pane, 17.2, 0, 0, [], { up: 7.15 });
    room.furniture(basins, 2.3, 2.9, 1.7, [1.7]);
    room.furniture(cabinet, 2.4, 2.7, 1.75, [4.4], { up: 2.65 });
    room.furniture(towelShelf, 2.1, 2.5, 0, [9.2], { up: 9.2 });
    room.furniture(ancestor, 3.7, 0, 0, [], { up: 6.75 });
    room.furniture(swimRing, 15, 0, 0, [], { up: 4.45 });
    [6.1, 8.7, 11.3, 13.9].forEach((x, i) => room.furniture(stall, x, 0, 2.5, [], { seed: i === 1 ? 1 : 0 }));
    room.furniture(mainPipe, 6.4, 8.8, 0, [PIPE], { up: PIPE });
    POTS.forEach((x, n) => { room.furniture(tank, x - .85, 1.7, 0, [TANK], { up: TANK, n }); room.furniture(pot, x - .65, 1.3, RIM, [RIM], { n }); });
    room.furniture(puddle, 9.1, 2.4, 0, []);
    [14.75, 16, 17.25].forEach((x, i) => room.furniture(urinal, x, .95, 2.3, [2.3], { hat: i === 2 }));
    room.furniture(paperShelf, 16.3, 2.3, 0, [4.9], { up: 4.9, rolls: 2, at: 1.1 });
    room.furniture(paperShelf, 15.9, 2.5, 0, [9.2], { up: 9.2, rolls: 3, at: .1 });
    room.furniture(reel, REEL.x, 0, 0, [], { up: REEL.top });
    room.furniture(hook, HOOK[0], 0, 0, [], { up: HOOK[1] });
    room.trash([[4.6, 4.4, 'can'], [2.6, 9.2, 'pizza'], [9.4, PIPE, 'banana'], [12.9, TANK, 'cup'], [15.2, 2.3, 'bottle'], [17.9, 9.2, 'chips']]);
    room.hazard('kylpyankka putkissa', (t) => { const d = duckAt(t); const high = Math.max(.3, jetHeight(t, d.k ?? 0)); return d.phase === 'jet' ? { ...d, high, parts: jetParts(d.x, d.up, high), safe: d.k < .25, vy: d.f < .14 ? -14 : 0 } : { ...d, w: .8, h: .8, safe: true }; }, drawDuck);
    room.hazard('vihainen imukuppi', plungerAt, drawPlunger);
    room.hazard('heiluva vessaharja', brushAt, drawBrush);
    room.hazard('jojoava paperirulla', rollAt, drawRoll);
  },
};
