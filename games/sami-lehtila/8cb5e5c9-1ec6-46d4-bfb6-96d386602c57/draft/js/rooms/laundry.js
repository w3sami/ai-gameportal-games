// the laundry: the machines wash by themselves. Their doors are the stairs up to the
// clothes lines, and the two piles take turns to open theirs
import { door, doorAt, sheet, sheetAt, sock, sockAt, spinner, spinnerAt } from '../enemies/laundry.js';
import { bank, clothesLine, hamper, lamp, mangle, soaps, table, towels, wall } from '../furniture/laundry.js';
import { BANK, DOORS, LINES, MANGLE, SOAPS, TABLE, TOWELS } from './laundry-plan.js';

export default {
  name: 'Pesuhuone', wall,
  build(room) {
    room.furniture(lamp, 10.1, 0, 0, [], { up: 10 });
    LINES.ends.forEach(([a, b], n) => room.furniture(clothesLine, a, b - a, 0, [LINES.up], { up: LINES.up, n }));
    room.furniture(hamper, 2.5, 1.9, 1.6, [1.6]);
    room.furniture(towels, TOWELS.x, TOWELS.w, 0, [TOWELS.up], { up: TOWELS.up });
    room.furniture(bank, BANK.x, BANK.w * 2, BANK.top, [BANK.top]);
    room.furniture(soaps, SOAPS.x, SOAPS.w, 0, [SOAPS.up], { up: SOAPS.up });
    room.furniture(table, TABLE.x, TABLE.w, TABLE.h, [TABLE.h]);
    room.furniture(mangle, MANGLE.x, MANGLE.w, MANGLE.h, [MANGLE.h]);
    for (const { x, up } of DOORS) room.ledge(x - .85, up, 1.7);
    room.trash([[2.7, TOWELS.up, 'fish'], [3, LINES.up, 'banana'], [10.7, BANK.top, 'pizza'], [12.95, TABLE.h, 'cup'], [12.85, SOAPS.up, 'noodles'], [17.2, LINES.up, 'paper']]);
    const round = room.knob('sylkevä pesukone', 'luukkujen kierros (s)', [7, 5, 14]);
    for (const d of DOORS) room.hazard('sylkevä pesukone', doorAt(d, round), door);
    room.hazard('mankelin lakana', sheetAt(room.knob('mankelin lakana', 'lakanan pituus', [3.4, 1.5, 4.5])), sheet);
    room.hazard('kävelevä linko', spinnerAt, spinner);
    const high = room.knob('pariton sukka', 'hypyn korkeus', [1.9, .8, 2.6]);
    for (const n of [0, 1]) room.hazard('pariton sukka', sockAt(n, high), sock);
  },
};
