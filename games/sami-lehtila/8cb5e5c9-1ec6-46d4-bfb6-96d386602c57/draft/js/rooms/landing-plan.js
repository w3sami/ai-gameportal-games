// landing: sizes, places and the beat that its furniture and its enemies share
export const TAU = Math.PI * 2;
// The gramophone plays a waltz and the whole room keeps time to it: three beats to a bar.
export const BEAT = .8;
export const BAR = BEAT * 3;
/** 1 on the beat, gone by the next one. */
export const pulse = (t) => (1 - t / BEAT % 1) ** 3;

// ---- the stairs: level stretches [from x, to x, height of the floor], the handrail RAIL above
export const FLIGHTS = [[.15, 4.3, 5.2], [5.5, 7.1, 3.2], [8.3, 9.9, 1.2]];
export const FOOT = 11.1;
export const RAIL = 1.1;

// ---- the gramophone: its left end and the middle of the horn's mouth. It stands on
// the rug and sends waves along it. The foot of the ladder at 14 is a checkpoint, so
// the rug, left end and right end, stops short of it
export const BOX = 2.3;
export const HORN = [4.55, 1.2];
export const RUG = [1.95, 13.3];

// ---- the lantern: its middle, the top of its roof, half its width
export const LANTERN = { x: 11, top: 6.9, half: 1.05 };

// ---- the metronome on its shelf. pivot: how high over the shelf the arm turns, long: how
// long it is, both at full size; reach: how far it swings, in radians
export const TICKER = { x: 16.75, shelf: 4.9, pivot: .4, long: 2, reach: 1 };

// ---- the gap in the lower row of records, from the left end of the cabinet to its middle
export const GAP = 1.36;
