import { BOOKS, ROOM, first } from '../house.js';
// library: places that its furniture and its enemies share
export const CASE = { x: 3, w: 12, h: 7.3 }; // the great bookcase round the house's own shelves
export const LEVELS = [0, 2.4, 4.8]; // where its big books stand
export const ROW = 1.18; // the upper row of small books over each of them
// the big books on each of LEVELS, from the case's left end; SLOT: half the room each has
export const TURNS = LEVELS.map((h) => BOOKS.filter((b) => Math.abs(first - b.y - h) < .1).map((b) => b.x - 6 * ROOM - CASE.x)), SLOT = .27;
export const BOOK = { w: .42, h: .94, deep: .72 };
export const BUST = 11; // the plinth the librarian has left
export const PLINTH = .72;
export const WORM = [14.3, LEVELS[2] + ROW + .08];
