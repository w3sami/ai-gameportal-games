// the kitchen: the hob bars the way, so the only way on is over its burners
import { MOVERS, matchbox } from '../props.js';
import { burnerAt, cleaverAt, drawBurner, drawCleaver } from '../enemies/kitchen.js';

export default {
  name: 'Keittiö', wall: 'kitchen', items: { flame: matchbox }, seed: 1378,
  build(room) {
    room.furniture('cupboard', 1, 2, 1.7, [9.4], { up: 7.7 });
    room.furniture('hob', 3.2, 3.6, 2, [], { solid: true, burners: [.5, 1.35, 2.25, 3.1] });
    room.furniture('hood', 3.4, 3.2, 1.5, [7], { up: 5.5 });
    room.furniture('counter', 8.3, 5.2, 1.9, [1.9]);
    room.furniture('dishes', 8.8, 1.5, 2.2, [], { up: 1.9 });
    room.furniture('toaster', 11.55, 1.85, .8, [], { up: 1.9 });
    room.furniture('panrack', 9.2, 4.6, 0, [6.8], { up: 6.8, pans: [.5, 2.5] });
    room.furniture('fridge', 16.2, 1.9, 4.6, [4.6]);
    room.furniture('wallshelf', 14.4, 1.8, 0, [6.8], { up: 6.8, fill: 'jars' });
    room.furniture('wallshelf', 16.9, 2, 0, [9.3], { up: 9.3, fill: 'jars' });
    room.trash([[5, 2, 'bottle'], [9.5, 4.1, 'banana'], [12.9, 6.8, 'cup'], [1.8, 9.4, 'pizza'], [17.2, 4.6, 'can'], [18.2, 9.3, 'chips']]);
    const fire = {
      gap: room.knob('lieden liekki', 'polttimien väli sekunteina', [.5, .2, 1]),
      burn: room.knob('lieden liekki', 'palaa sekuntia', [.8, .4, 2]),
      pause: room.knob('lieden liekki', 'tauko kuvioiden välissä', [1.3, .8, 4]),
      high: room.knob('lieden liekki', 'liekin korkeus', [2.7, 1, 4]),
    };
    [3.7, 4.55, 5.45, 6.3].forEach((x, i, all) => room.hazard('lieden liekki', burnerAt(i, all.length, x, 2, fire), drawBurner));
    room.round('mouse', 'vihainen hiiri', 7.35, MOVERS.mouse.radius, { run: 10.65, period: 8.6 }); // from the matches to the pantry door and back
    for (const [x, offset] of [[12.03, 0], [12.92, .1]]) room.round('toast', 'lentävä paahtoleipä', x, 2.35, { pop: 3.4, air: 1.1, offset });
    // passes over his head when he crouches on the rack, and hits him standing
    const flight = {
      period: room.knob('pyörivä lihakirves', 'edestakaisin sekuntia', [6.6, 3, 14]),
      swift: room.knob('pyörivä lihakirves', 'keskellä nopeampi kuin reunoilla', [2, 1, 5]),
      speed: room.knob('pyörivä lihakirves', 'pyörimisnopeus', [18, 6, 36]),
    };
    room.hazard('pyörivä lihakirves', cleaverAt([7.6, 15.6], 8.78, flight), drawCleaver);
  },
};
