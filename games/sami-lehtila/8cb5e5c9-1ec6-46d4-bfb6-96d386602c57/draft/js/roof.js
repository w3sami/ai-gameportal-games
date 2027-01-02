// What lives on the roof, built with the tools of the rooms (kit.js). Its x is counted from LEFT and its heights from the roof there.
import { CHIMNEYS, HOUSE_W, ROOM, roofTop } from './house.js';
import { createKit } from './kit.js';
import { register } from './registry.js';
import { BARRELS, barrel, barrelAt, bat, batAt, bed, chasing, deck, mattressAt, noBoards, pressing, rack, raccoon, raccoonAt, ramp, stork, storkAt, watching } from './enemies/roof.js';

const { x: WEST } = CHIMNEYS[0], LEFT = WEST - 12, floor = roofTop(LEFT), { room, parts } = createKit({ x: LEFT, floor, seed: 7, file: 'roof', w: ROOM + 4, h: 20 });
// the west chimney's keeper; the smoke of the hearth under it (items.js, fireWest) drives it off for good
const x = WEST - LEFT, up = floor - roofTop(WEST) + 2.4;
export const STORK = 'roof/haikara'; // its mind in p.minds
room.mind('haikara', watching(x, up, (floor - roofTop(WEST)) / x), { stays: true });
room.hazard('haikara', storkAt(x, up), stork, { mind: 'haikara' });
// the bats. `bat`: how far each goes to either side. None between the ridge and the east chimney: on the skateboard a bat and a barrel at once leave no way through
const eaves = roofTop(0), wide = createKit({ x: 0, floor: eaves, seed: 8, file: 'roof', w: HOUSE_W, h: 60 });
// the one in the east flies so high that it never touches who crouches on the skateboard, but may hit who stands on it (Sami 1.1.2027)
for (const at of [16, 54, 76, 184]) wide.room.hazard('lepakko', batAt(at + .5, at === 184 ? 2.7 : 2.6, 4, at, (x) => eaves - roofTop(x)), bat);
for (const h of wide.parts.hazards) h.bat = 4;
// a raccoon at the middle chimney or under the deck on the ridge, and its barrels down to the next chimney. The ramps take them over the skylight and the checkpoints
const [, { x: MIDDLE }, { x: EAST }] = CHIMNEYS, height = (v) => eaves - roofTop(v), SLOPE = height(WEST) / WEST, RACCOON = 'pesukarhu';
const PLACE = { [-1]: 83.2, 1: 105.6 }, RAMPS = { [-1]: [[66.9]], 1: [[122.1], [161.9, 6.3, 1.75]] }, ENDS = { [-1]: WEST + 1, 1: EAST - 1 }, on = (v, more = 0) => [v, height(v) + more];
const DECK = { x: 103.3, up: 26.1, w: 3.05, thick: .4 }; // over the raccoon of the ridge
wide.room.mind(RACCOON, chasing(MIDDLE - 1, MIDDLE + 1, height, DECK.x + DECK.w), { stays: true });
for (const side of [-1, 1]) for (const [lip] of RAMPS[side]) wide.room.hazard('hyppyri', () => ({ x: lip, up: height(lip), w: .1, h: .1, slope: SLOPE, side, safe: true }), ramp);
for (let n = 0; n < BARRELS; n++) wide.room.hazard('tynnyri', barrelAt(n, PLACE, RAMPS, ENDS, height), barrel, { mind: RACCOON });
wide.room.hazard(RACCOON, raccoonAt([on(PLACE[-1]), on(MIDDLE, 2.4), on(98.2), on(PLACE[1])]), raccoon, { mind: RACCOON });
// The way over the raccoon of the ridge: a deck that he jumps up to. A rack of barrels fills the way under it, so nobody runs past down there, also
// while the raccoon is on its way. The deck is too long to be jumped over and so short that a long jump ends on the skateboard at its edge (Sami 29.12.2026)
const RACK = { x: 103.4, w: 1.3 }, under = DECK.up - DECK.thick, low = height(RACK.x + RACK.w) - .1, leg = DECK.w - .1;
wide.room.furniture(rack, RACK.x, RACK.w, under - low, [], { up: low });
wide.parts.solids.push({ x: RACK.x, y: eaves - DECK.up, w: RACK.w, h: DECK.up - low, kind: 'furniture' });
wide.room.furniture(deck, DECK.x, DECK.w, DECK.thick, [DECK.up], { up: under, hold: true, legs: [[leg, under - height(DECK.x + leg)]] });
// east he goes on the skateboard, which takes him along at a touch, or on foot by a jump over it (Sami 1.1.2027); west he walks off the deck's end.
// The checkpoint is at the back, and its area so high that he takes it also in a jump that ends on the board.
// A life that begins there has all the trash of the east roof before it again (Sami 1.1.2027)
wide.room.checkpoint(103.8, DECK.up, [DECK.x, DECK.up - .05, 1.7, 5.2], [HOUSE_W / 2, HOUSE_W]);
wide.room.board('skeittilauta', 105.8, DECK.up);
// the ramps throw the skateboard up too. From the last one, the only one before the east chimney, a jump goes over it and lands at x 174..176, however
// fast he comes: so that no speed lands nearer the bat, its jump is lower and its least speed higher than those of the others (Sami 1.1.2027).
// Its `air` is its own, not that of the panel
const [[FIRST], [LAST]] = RAMPS[1];
wide.room.kicker(FIRST, height(FIRST)); wide.room.kicker(LAST, height(LAST), { air: 3.7, least: 13 });
wide.room.trash([[146, height(146) + 2.4, 'drumstick'], [112.95, height(112.95), 'banana'], [175.75, height(175.75), 'pizza'], [192.24, 4.67, 'bottle']]); // between the ramps: a small jump on the skateboard, or on foot; two that lie in the way, the last where the board lands; and one on top of the sign, for a full jump
// Mattresses along the roof, which throw who walks down the slope, over half as far again aside as straight off the roof (Sami 1.1.2027). Their level is made of small steps, a little
// under its line, for no level that throws can slant. They end short of the checkpoints x 126 and 22
const BED = { w: 2.2, thick: .42, high: 5.6, aside: 1.58, steps: 11 }, bedTop = (v) => height(v) + BED.thick, tread = BED.w / BED.steps;
const layBed = (name, x, side) => { // x: its left end, side: of the ridge, -1 west, 1 east
  wide.room.mind(name, pressing(x, BED.w, bedTop));
  for (let i = 0; i < BED.steps; i++) wide.room.ledge(x + i * tread, Math.min(bedTop(x + i * tread), bedTop(x + (i + 1) * tread)), tread, { flungBy: name });
  wide.room.hazard(name, mattressAt(x, BED.w, bedTop, SLOPE * side, BED.high, BED.aside), bed, { mind: name }); // drawn over the straight edges of its steps
};
// this one throws him to the balloon that the skateboard takes from the first ramp, also without steering; the barrels fly over who stands on it, but for its west edge
layBed('patja', 123.35, 1);
layBed('länsipatja', 19.4, -1);
wide.room.furniture(noBoards, 191.575, 1.15, 2.8, [], { up: height(192.15), slope: SLOPE }); // before the eaves, where the board rolls over the edge (Sami 1.1.2027)
wide.room.trash([[86.15, height(86.15), 'chips'], [32.15, height(32.15), 'cup'], [14.05, 8.7, 'fish'], [137.65, 17.6, 'sardines']]); // west of the middle chimney, behind the raccoon; behind the stork's chimney; where the west mattress throws him; and for an ollie after the first ramp
for (const q of wide.parts.trash) q.file = undefined; // outdoors, in no room: taking it neither gives a life nor calms the roof (difficulty.js)
for (const list of ['hazards', 'minds', 'trash', 'assets', 'solids', 'slopes', 'oneways', 'furniture', 'boards', 'kickers', 'checkpoints']) parts[list].push(...wide.parts[list]);
register('roof', parts);
