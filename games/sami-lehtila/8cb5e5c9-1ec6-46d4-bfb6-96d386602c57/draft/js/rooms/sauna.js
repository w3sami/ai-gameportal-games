// the sauna: the stove keeps the time. The ladle throws water on it, the stove
// loses its temper, steam comes hopping up the benches and hot stones fly out
import { STEAM, draws, ladleAt, soapAt, steamAt, stoneAt, whiskAt } from '../enemies/sauna.js';
import { END, STEPS, STOVE, TAR, benches, boards, gauge, hook, lamp, shelf, slate, stool, stove, towels, tub, window_, woodpile } from '../furniture/sauna.js';
import { HUB, PAIL } from './sauna-plan.js';

export default {
  name: 'Sauna', items: {}, seed: 611,
  wall: { paper: [TAR, TAR, TAR], panel: [TAR, TAR, TAR, TAR, TAR], motif: () => {}, first: 99 },
  build(room) {
    room.furniture(boards, 0, 20, 11.5, []);
    room.furniture(slate, 5.35, 3.5, 4.3, []);
    room.furniture(window_, 2.5, 1.7, 2, [], { up: 6.2 });
    room.furniture(hook, HUB[0], 0, 0, [], { up: HUB[1] });
    room.furniture(lamp, 17.2, 0, 0, [], { up: 9.6 });
    room.furniture(gauge, 14.7, 0, 0, [], { up: 8.1 });
    room.furniture(woodpile, 2.2, 2.4, 1.9, [1.9]);
    room.furniture(stove, STOVE.x, STOVE.w, STOVE.h, []);
    room.furniture(() => {}, STOVE.x, 2.2, 0, [6.6], { up: 6.6 }); // the lid of the tank
    room.furniture(benches, STEPS[0][0], END - STEPS[0][0], 4.8, []);
    room.furniture(tub, 14.95, 1.7, .9, []);
    STEPS.forEach(([x, up], i) => room.furniture(() => {}, x, (STEPS[i + 1]?.[0] ?? END) - x, 0, [up], { up }));
    room.furniture(stool, PAIL[0], 0, 0, []);
    room.furniture(shelf, 1.9, 2.8, 0, [4.7], { up: 4.7, things: [['pail', 1.5], ['brush', 2.2]] });
    room.furniture(shelf, 2, 2.6, 0, [9.2], { up: 9.2, things: [['rolls', 1.9, '#d8604e']] });
    room.furniture(towels, 9.7, 3.6, 0, [7.1], { up: 7.1 });
    room.furniture(shelf, 15.6, 2.9, 0, [7], { up: 7, things: [['felt', .55, '#b9a894'], ['flask', 1.25, '#4f9a78'], ['flask', 1.6, '#c98a2e']] });
    room.trash([[2.5, 4.7, 'bottle'], [2.6, 9.2, 'pizza'], [7.75, 6.6, 'can'], [11.5, 7.1, 'cup'], [15.3, 4.8, 'banana'], [17.8, 7, 'chips'], [11.2, 1.6, 'bottle'], [13, 3.2, 'pizza']]);
    room.hazard('kiuas', () => ({ x: 7.1, up: 1.15, w: 2.2, h: 1, safe: true }), draws.face);
    [[[6.4, 2.75], [5, 0], 2.5], [[7.8, 2.75], [10.6, 1.6], 2.2]].forEach(([a, b, arc], n) => room.hazard('kuuma kiuaskivi', stoneAt(n, a, b, arc), draws.stone));
    room.hazard('löylykauha', ladleAt, draws.ladle);
    const clear = room.knob('kuuma löyly', 'läpinäkyvyys', [.3, 0, .8]), amount = room.knob('kuuma löyly', 'höyryn määrä', [1, 0, 2]);
    STEAM.forEach((_, n) => room.hazard('kuuma löyly', steamAt(n, clear, amount), draws.steam));
    const bubbles = (name, range) => room.knob('liukas saippua', name, range);
    room.hazard('liukas saippua', soapAt(bubbles('kuplien määrä', [1, 0, 3]), bubbles('kuplien nousu', [1.1, .2, 5]), bubbles('kuplien koko', [.25, .1, 1])), draws.soap);
    const whisk = (name, range) => room.knob('viuhtova vihta', name, range);
    room.hazard('viuhtova vihta', whiskAt(whisk('narun löysyys', [.32, 0, 1.2]), whisk('pysähdys ylhäällä (s)', [0, 0, 3]), whisk('heilahdus (s)', [1.27, .4, 3])), draws.whisk);
  },
};
