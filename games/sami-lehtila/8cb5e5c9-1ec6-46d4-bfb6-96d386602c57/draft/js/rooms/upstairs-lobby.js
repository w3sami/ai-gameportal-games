// the upstairs lobby: a grand piano whose keys throw one up, the higher the note the
// higher, and whose lid bites. The hatch down is at 14, and the floor around it is clear
import { cymbals, cymbalsAt, jaw, lid, lidAt, note, noteAt, weight, weightAt } from '../enemies/upstairs-lobby.js';
import { WALL, cabinet, harp, horns, keys, metronome, operabox, pane, piano, played, prop, shelf } from '../furniture/upstairs-lobby.js';
import { BOX, CABINET, CLASH, HORNS, KEYS, METRONOME, PIANO, SHELF, THROWS } from './upstairs-lobby-plan.js';

export default {
  name: 'Yläaula', wall: WALL,
  build(room) {
    room.furniture(pane, 14, 0, 0, [], { up: 4 });
    room.furniture('rug', 2.4, 10, 0, []);
    room.furniture('portrait', 4, 0, 0, [], { up: 7.6, who: 'uncle' });
    room.furniture(operabox, BOX.x, BOX.w, 0, [BOX.up], { up: BOX.up });
    room.furniture(harp, 10.9, 0, 0, []);
    const warn = room.knob('flyygelin kansi', 'varoitus ennen iskua (s)', [.75, .4, 1.6]);
    room.furniture(prop, PIANO.x, 0, 0, [], { up: PIANO.top, mind: 'jaw', warn });
    room.furniture(piano, PIANO.x, PIANO.w, PIANO.top, [PIANO.top]);
    room.furniture(keys, KEYS.x, KEYS.w * KEYS.n, 0, [], { up: KEYS.up, mind: 'keys' });
    THROWS.forEach((bounce, i) => room.ledge(KEYS.x + i * KEYS.w, KEYS.up, KEYS.w, { bounce }));
    room.furniture(horns, HORNS.x, HORNS.w, 0, [HORNS.up], { up: HORNS.up });
    room.furniture(metronome, METRONOME.x - METRONOME.w / 2, METRONOME.w, METRONOME.top - METRONOME.low, [METRONOME.top], { up: METRONOME.low });
    room.furniture(cabinet, CABINET.x, CABINET.w, CABINET.h, [CABINET.h]);
    room.furniture(shelf, SHELF.x, SHELF.w, 0, [SHELF.up], { up: SHELF.up });
    room.trash([[1.7, BOX.up, 'bottle'], [5.3, PIANO.top, 'pizza'], [7.3, HORNS.up, 'cup'], [METRONOME.x, METRONOME.top, 'noodles'], [CLASH, SHELF.up, 'banana'], [16.4, CABINET.h, 'can']]);
    room.mind('keys', played);
    room.mind('jaw', jaw(warn));
    room.hazard('flyygelin kansi', lidAt(warn), lid, { mind: 'jaw' });
    room.hazard('metronomin paino', weightAt, weight);
    room.hazard('hyppivä nuotti', noteAt(room.knob('hyppivä nuotti', 'korkean hypyn korkeus', [1.9, 1.5, 2.1])), note);
    room.hazard('lautaset', cymbalsAt, cymbals);
  },
};
