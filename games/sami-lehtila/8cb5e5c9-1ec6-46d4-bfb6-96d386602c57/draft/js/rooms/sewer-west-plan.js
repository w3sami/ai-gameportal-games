// sewer-west: sizes and places that its furniture and its enemies share, all in the room's tiles
import { PIER } from '../house.js';

// what one climbs on: [x, up, w]
export const BARRELS = [12.2, 1.9, 1.9], PIPE = [15, 3, 4.4], CATWALK = [21.2, 3.2, 2.5];
export const FATBERG = [23.6, 1.25, 3.3], PILLAR = [27.3, 3.2, 2.4];
// The west end, where he comes for a key before he has the wellingtons or the lantern: from the pier under the ladder it is
// two jumps over the sludge to the ledge of the key, and as many back. A red lamp shows them
/** The pier that the ladder at x 10 ends on, and the one between it and the ledge. */
export const LANDING = [9.3, PIER, 2.4], STUMP = [5.1, 1.5, 1.5];
/** The ledge; `key`: where the key is on it. */
export const KEY_LEDGE = { x: .3, up: 1.9, w: 2, key: 1.15 };
/** The lamp and how many tiles round it are seen. */
export const LAMP = { x: 5.8, up: 4.2, reach: 8.5 };
/** The pipe that empties itself through the wall into the sludge: [left end, height of the middle of its mouth, width]. */
export const SPOUT = [7.1, 3.4, 1.6];
/** Between which places the harmless crocodile swims there. */
export const LURKER = [3.6, 7.9];
