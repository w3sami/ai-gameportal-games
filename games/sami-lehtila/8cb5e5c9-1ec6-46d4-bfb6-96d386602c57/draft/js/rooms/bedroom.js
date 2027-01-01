// the master bedroom: the four-poster is a trampoline that throws him through its own
// canopy, and something lives under it
import { cloth, clothAt, dentureAt, highPillowAt, lurking, paw, pawAt, pillow, swoopAt, teeth } from '../enemies/bedroom.js';
import { armchair, bedside, bowl, chest, clockShelf, fourPoster, gardenWindow, hatShelf, wallShelf, sprung, standingLamp, trembling, tremblingAt } from '../furniture/bedroom.js';
import { BED, CHEST, STAND } from './bedroom-plan.js';
import { poly } from '../props.js';

export default {
  items: { bowl },
  // hearts and little diamonds by turns on the paper
  wall: { paper: ['#6d4a5e', '#765167', '#9c7588'], panel: ['#dccbb0', '#a08a86', '#927c79', '#b39d98', '#5c4a4e'], first: 3.8,
    motif: (g, c) => { poly(g, c, 0, .2, -.2, -.02, -.2, -.14, -.1, -.2, 0, -.11, .1, -.2, .2, -.14, .2, -.02); poly(g, c, 0, .7, .07, .8, 0, .9, -.07, .8); } },
  build(room) {
    room.furniture(gardenWindow, 9.2, 2.4, 3.4, [], { up: 4.1 });
    room.furniture('portrait', 17.8, 0, 0, [], { up: 4.2, who: 'uncle' });
    room.furniture('rug', 11.9, 4.9, 0, []);
    room.mind('springs', sprung);
    room.furniture(fourPoster, BED.x, BED.w, BED.roof, [BED.roof], { mind: 'springs' });
    room.ledge(BED.x + .1, BED.up, BED.w - .2, { bounce: BED.bounce, drop: BED.drop });
    room.furniture(bedside, STAND.x, STAND.w, STAND.up, [STAND.up]);
    room.furniture(chest, CHEST.x, CHEST.w, CHEST.up, [CHEST.up]);
    room.furniture(standingLamp, 16.35, 0, 4, []);
    room.furniture(armchair, 13.1, 2.4, 2.5, [2.5]);
    room.furniture(hatShelf, 8.6, 2.9, 0, [8.7], { up: 8.7 });
    room.furniture(wallShelf, 12.9, 2.8, 0, [5.1], { up: 5.1 });
    room.furniture(clockShelf, 16.5, 2.8, 0, [7.3], { up: 7.3 });
    room.trash([[3.3, BED.roof, 'can'], [10.7, 8.7, 'chips'], [11.3, CHEST.up, 'cup'], [14.9, 5.1, 'pizza'], [17.2, 7.3, 'drumstick'], [14.3, 2.5, 'sock'], [6, BED.up, 'fish'], [4.1, BED.up, 'banana']]);
    const PAW = 'käpälä sängyn alta', CLOTH = 'läimähtävä katosvaate', TEETH = 'hammaslasin tekohampaat', HIGH = 'vihainen tyyny', LOW = 'syöksyvä tyyny';
    const hold = room.knob(PAW, 'käpälä tärisee ylhäällä (s)', [.8, 0, 2]);
    room.mind('under', lurking(room.knob(PAW, 'odotus ennen nostoa (s)', [.45, .1, 1.5]), hold));
    room.hazard('patja', tremblingAt, trembling, { mind: 'springs' }); // harmless; before the cloth, which lands on it
    const gap = room.knob(CLOTH, 'iskujen väli (s)', [2.5, 2.5, 6]);
    for (const side of [-1, 1]) room.hazard(CLOTH, clothAt(side, gap), cloth);
    room.hazard(TEETH, dentureAt(room.knob(TEETH, 'hypyn korkeus', [3.1, 1, 5])), teeth);
    room.hazard(LOW, swoopAt(room.knob(LOW, 'kierros (s)', [4.2, 2, 9])), pillow('#8fc7f2'));
    room.hazard(HIGH, highPillowAt(room.knob(HIGH, 'kierros (s)', [7, 4, 14])), pillow('#ffc9dc'));
    room.hazard(PAW, pawAt(hold), paw, { mind: 'under' });
  },
};
