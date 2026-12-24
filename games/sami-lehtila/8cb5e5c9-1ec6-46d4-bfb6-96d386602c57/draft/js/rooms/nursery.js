// the nursery: the toys play by themselves. The only one that sits still is a friend: the
// robot gives its batteries when the room is clean
import { jack, jackAt, startled, teeth, teethAt, tower, towerAt, train, trainAt } from '../enemies/nursery.js';
import { bearShelf, bookShelf, bunkBed, kite, moonLamp, nightWindow, railway, robot, steps, towerShelf, trainShelf } from '../furniture/nursery.js';
import { BED, LEDGE, RAILS, STEP, disc, starPoints } from './nursery-plan.js';
import { poly } from '../props.js';

export default {
  name: 'Lastenhuone', items: { batteries: robot },
  // stars and moons by turns on the paper
  wall: { paper: ['#40598c', '#486296', '#8fa3c8'], panel: ['#e2d3b4', '#7f97b8', '#728aac', '#93a9c6', '#4c5f80'], first: 3.8,
    motif: (g, c) => { poly(g, c, ...starPoints(0, 0, .2)); disc(g, c, .03, .5, .05, 6); } },
  build(room) {
    room.furniture(moonLamp, 9.55, 0, 0, [], { up: 10.4 });
    room.furniture(nightWindow, 7.85, 3.4, 3.1, [], { up: 3.4 });
    room.furniture('portrait', 5, 0, 0, [], { up: 7, who: 'cat' });
    room.furniture(kite, 18.3, 0, 0, [], { up: 9.6 });
    room.furniture(bunkBed, BED.x, BED.w, BED.high + .9, [BED.low, BED.high]);
    room.furniture(railway, RAILS.from, RAILS.to - RAILS.from, 0, []);
    room.furniture(steps, STEP.x, STEP.size * 2, STEP.size * 2, [STEP.size]);
    room.ledge(STEP.x + STEP.size, STEP.size * 2, STEP.size);
    room.furniture(trainShelf, RAILS.from - .6, RAILS.to - RAILS.from + 1.2, 0, [RAILS.shelf], { up: RAILS.shelf });
    room.furniture(bearShelf, .8, 2.7, 0, [7.1], { up: 7.1 });
    room.furniture(towerShelf, LEDGE.x, LEDGE.w, 0, [LEDGE.up], { up: LEDGE.up });
    room.furniture(bookShelf, 14.1, 3, 0, [9.4], { up: 9.4 });
    room.trash([[5.2, BED.low, 'cup'], [3.6, BED.high, 'banana'], [1.4, 7.1, 'bottle'], [9.6, RAILS.shelf, 'pizza'], [15.6, 9.4, 'chips'], [16.4, LEDGE.up, 'can']]);
    const TRAIN = 'vihainen pikkujuna', JACK = 'vieteriukko', TEETH = 'kalisevat tekohampaat';
    room.hazard(TRAIN, trainAt(room.knob(TRAIN, 'nopeus', [4.4, 2, 8]), room.knob(TRAIN, 'tauko (s)', [.7, .2, 4])), train);
    room.hazard(TEETH, teethAt(room.knob(TEETH, 'nopeus', [2.6, 1, 6])), teeth);
    room.hazard('huojuva palikkatorni', towerAt, tower);
    const limp = room.knob(JACK, 'makaa veltostuneena (s)', [1.7, .8, 4]);
    room.mind('jack', startled(limp));
    room.hazard(JACK, jackAt(limp), jack, { mind: 'jack' });
  },
};
