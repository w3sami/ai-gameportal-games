// the studio: three tubes of paint shoot in turns at the canvas on the big easel, and
// shot by shot it becomes a cat. Something under the easel moves when nobody looks
import { brush, brushAt, roller, rollerAt, sly, squirt, squirtAt, statue, statueAt, tin, tinAt, tube, tubeAt } from '../enemies/studio.js';
import { cabinet, dropCloth, easel, northLight, plank, scaffold, sketches, stack, wall } from '../furniture/studio.js';
import { EASEL, TEAL, TUBES } from './studio-plan.js';

export default {
  name: 'Ateljee', wall,
  build(room) {
    const gap = room.knob('maaliruiske', 'ruiskeiden väli', [1.5, .8, 3]), arc = room.knob('maaliruiske', 'kaaren korkeus', [2, .6, 3]);
    room.furniture(northLight, 13.95, 3.3, 5.9, [], { up: 4.3 });
    room.furniture(sketches, 1.1, 0, 0, [], { up: 8.7 });
    room.furniture(stack, .35, 0, 0, []);
    room.furniture(cabinet, 2.2, 2.7, 2.4, [2.4]);
    room.furniture(plank, .4, 2.8, 0, [5], { up: 5, things: [['doll', .45], ['jar', 2.15, '#c4593a'], ['jar', 2.55, TEAL]] });
    room.furniture(plank, 3.4, 2.6, 0, [7.5], { up: 7.5, things: [['head', .55], ['rolls', 1.4]] });
    room.furniture(dropCloth, 6.3, 7.4, 0, []);
    room.furniture(easel, EASEL.x, EASEL.w, 9, [EASEL.tray, EASEL.top], { gap });
    room.furniture(scaffold, 13.9, 3.4, 8.6, [5.2, 7.8], { decks: [5.2, 7.8] });
    room.trash([[1.6, 5, 'bottle'], [5.55, 7.5, 'paper'], [11.9, EASEL.tray, 'chips'], [10, EASEL.top, 'banana'], [14.7, 5.2, 'cup'], [16.3, 7.8, 'pizza']]);
    const speed = room.knob('luihu patsas', 'vauhti', [4.2, 2, 8]), wait = room.knob('luihu patsas', 'heräämisaika', [.7, .3, 1.5]);
    room.mind('statue', sly(speed, wait));
    room.hazard('luihu patsas', statueAt(speed, wait), statue, { mind: 'statue' });
    const high = room.knob('pyörivä sivellin', 'heiton korkeus', [4.6, 2.5, 6]);
    for (const n of [0, 1]) room.hazard('pyörivä sivellin', brushAt(n, high), brush);
    room.hazard('maalipurkki', tinAt, tin);
    room.hazard('maalitela', rollerAt(room.knob('maalitela', 'ylitysaika', [1.7, .8, 4])), roller);
    TUBES.forEach((_, n) => room.actor('maaliputkilo', tubeAt(n, gap, arc), tube));
    TUBES.forEach((_, n) => room.hazard('maaliruiske', squirtAt(n, gap, arc), squirt));
  },
};
