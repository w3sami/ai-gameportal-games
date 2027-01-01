// the pantry: tins roll down the tall rack into the brine barrel, a ham swings
// over the cellar key, and whatever has been kept too long goes off
import { STINKERS, TIN, bottleAt, corkAt, drawBottle, drawCork, drawHam, drawStink, drawTin, drawTrap, hamAt, springTrap, stinkAt, tinAt, trapAt } from '../enemies/pantry.js';
import { PYRAMID, RACK, barrel, cheese, herbs, meatrail, nothing, pyramid, rack, rich, sacks, shelf, winerack } from '../furniture/pantry.js';
import { poly, rect } from '../props.js';
import { waitingKey } from '../keys.js';
import { CHEESE } from './pantry-plan.js';

export default {
  items: { cellarKey: waitingKey('cellarKey') }, seed: 311,
  wall: {
    paper: ['#b06000', '#be6c00', '#dc8e10'], panel: ['#c86a14', '#7e3200', '#642600', '#9c4a08', '#441a00'],
    // an ear of wheat
    motif(g, c) { rect(g, c, -.015, -.1, .03, .42); for (let i = 0; i < 3; i++) for (const d of [-1, 1]) poly(g, c, 0, .08 - i * .13, d * .11, -i * .13, d * .09, -.12 - i * .13, 0, -.04 - i * .13); poly(g, c, -.05, -.3, 0, -.46, .05, -.3); },
  },
  build(room) {
    const stand = (look, ...where) => room.furniture(rich(look), ...where);
    const ledge = (x, w, up) => room.furniture(nothing, x, w, 0, [up]);
    stand(herbs, 6.45, 0, 0, [], { up: 10.4, tint: '#6b8a4a' });
    stand(herbs, 14.6, 0, 0, [], { up: 10.6, tint: '#8a6f9a' });
    stand(rack, RACK.x, RACK.w, 7.9, []);
    for (const [x, w, up] of RACK.boards) ledge(RACK.x + x, w, up);
    stand(barrel, 5.3, 1.36, 1.4, []);
    stand(meatrail, 7.7, 4.7, 0, [7.2], { up: 7.2 });
    // on a block that brings it up to the way of the cork
    stand((g) => { rect(g, '#6e4a26', -.6, -.47, 1.2, .47); rect(g, '#8a6231', -.6, -.47, 1.2, .1); rect(g, '#7d5529', -.6, -.24, 1.2, .05); }, CHEESE.x, 0, 0, [], { up: 7.2 });
    stand(cheese, CHEESE.x, 0, 0, [], { up: 7.67 });
    stand(shelf, 13.4, 3.6, 0, [6.2], { up: 6.2 });
    stand(winerack, 16.95, 2.3, 1.95, [9.1], { up: 7.15 });
    stand(sacks, 12.2, 1.8, 1.1, []);
    stand(pyramid, PYRAMID.x, 0, 0, []);
    PYRAMID.rows.forEach((n, r) => ledge(PYRAMID.x + r * PYRAMID.w / 2, n * PYRAMID.w, (r + 1) * PYRAMID.h));
    room.trash([[2.3, 2.6, 'banana'], [4.5, 7.9, 'pizza'], [11.7, 7.2, 'bottle'], [13.75, 6.2, 'paper'], [15.6, 3.8, 'cup'], [18.5, 9.1, 'chips']]);
    for (let i = 0; i < TIN.count; i++) room.hazard('vierivä säilykepurkki', (t) => tinAt(t + i * TIN.every), drawTin);
    room.hazard('heiluva kinkku', hamAt, drawHam);
    room.hazard('poksahtava pullo', bottleAt, drawBottle);
    room.hazard('lentävä korkki', corkAt, drawCork);
    for (const [where, late] of STINKERS) room.hazard('hapansilakan löyhkä', stinkAt(where, late), drawStink);
    // on the way in from the kitchen, clear of the checkpoint at the door
    const trapX = room.knob('viritetty hiirenloukku', 'paikka lattialla', [3.2, 2.6, 17.4]);
    room.mind('trap', springTrap(trapX));
    room.hazard('viritetty hiirenloukku', trapAt(trapX), drawTrap, { mind: 'trap' });
  },
};
