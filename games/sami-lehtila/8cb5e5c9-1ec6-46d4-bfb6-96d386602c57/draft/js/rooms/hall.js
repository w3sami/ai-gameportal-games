// the hall: boxes, shelves and rails full of shoes, coats and hats
import { leaper, leaperAt } from '../enemies/hall.js';

export default {
  wall: 'hall', seed: 0,
  build(room) {
    room.furniture('mirror', 15.1, 0, 0, [], { up: 5.3 });
    room.furniture('rug', 8.9, 4.6, 0, []);
    room.furniture('lamp', 7.7, 0, 0, [], { up: 8.7, cord: 2.1 });
    for (const x of [1.9, 18.1]) room.furniture('hook', x, 0, 0, [], { up: 4.4 });
    room.furniture('shelf', 4.6, 4, 4.8, [2.4, 4.8], { boards: [2.4, 4.8], fill: 'shoes' });
    room.furniture('crate', 2.5, 1.9, 1.3, [1.3], { fill: 'shoes' });
    room.furniture('crate', 10.1, 2.6, 1.8, [1.8], { fill: 'coats' });
    room.furniture('crate', 14.2, 3.4, 2.2, [2.2], { fill: 'shoes' });
    room.furniture('crate', 15.3, 2, 2.2, [4.4], { up: 2.2, fill: 'hats' });
    room.furniture('wallshelf', 9.4, 4, 0, [7], { up: 7, fill: 'hats', coats: 4 });
    room.furniture('wallshelf', 2, 4, 0, [9.3], { up: 9.3, fill: 'hats' });
    room.furniture('wallshelf', 15.4, 3.2, 0, [9.1], { up: 9.1, fill: 'shoes' });
    room.furniture('umbrellas', 13.6, 0, 0, []);
    room.trash([[5.3, 2.4, 'pizza'], [11.4, 7, 'bottle'], [7.7, 8.7, 'paper'], [2.7, 9.3, 'can'], [16.8, 4.4, 'chips'], [17.9, 9.1, 'cup'], [9.5, 0, 'banana'], [18, 0, 'apple']]);
    // the first room of the game: the leaps are slow, and each thing comes down on places of its own
    const { knob } = room, lace = 'lentävä lenkkari', heel = 'lentävä korkokenkä';
    // down from the top shelf in one leap, a nap, and back up in two hops without a sleep between them
    room.hazard(lace, leaperAt('sneaker', { speed: knob(lace, 'vauhti', [1, .4, 2]) }, [
      { from: [5.6, 4.8], rest: knob(lace, 'lepo ylhäällä', [3.8, 1.2, 10]), arc: 2.8, fly: 1.15 },
      { from: [7.2, 0], rest: knob(lace, 'lepo lattialla', [2.8, 1.2, 10]), arc: 1.4, fly: .85 },
      { from: [6.4, 2.4], rest: 0, arc: 1.4, fly: .85 }]), leaper('sneaker', '#d8483e'));
    // down beside the apple, from there high over the edge of the upper box and down on it, and a step down to the start
    const nap = knob(heel, 'lepo', [4.4, 1.2, 10]);
    room.hazard(heel, leaperAt('pump', { speed: knob(heel, 'vauhti', [1, .4, 2]), offset: 1.7 }, [
      { from: [14.7, 2.2], rest: nap, arc: 1.6, fly: .9 },
      { from: [17, 0], rest: nap, arc: knob(heel, 'pitkän hypyn korkeus', [3.2, 1.5, 5]), fly: 1.2 },
      { from: [15.7, 4.4], rest: nap, arc: .9, fly: .7 }]), leaper('pump', '#e07bab'));
    room.flinger('boot', '#8b5a36', 'lentävä saapas', 2.6, 4.2, 4.7, 3.6, [[11.8, 1.8], [8.6, 0]]);
    room.flinger('hat', '#ffd02e', 'lentävä hattu', 5.5, .9, 3.8, .9, [[4.8, 9.3], [9.9, 7], [12.9, 7], [9.9, 7]]);
    room.flinger('coat', '#e3262e', 'lentävä takki', 5.5, -2.6, 5.2, 2.9, [[10.9, 4.64], [18.1, 4.4]]);
  },
};
