// upstairs lobby: sizes, places and the beat that its furniture and its enemies share
export const TAU = Math.PI * 2;
export const BEAT = .8;
export const clamp = (v) => Math.max(0, Math.min(1, v));
export const smooth = (v) => { const k = clamp(v); return k * k * (3 - 2 * k); };

// ---- the grand piano seen from its keyboard: left end, width, height of the closed lid
export const PIANO = { x: 2.3, w: 6, top: 3.4 };
// its keys, each a springy level: a low note throws low and a high one high
export const KEYS = { x: 2.6, up: 1.8, w: .77, n: 7 };
export const THROWS = [2.4, 3, 3.6, 4.2, 4.8, 5.4, 6];
export const LACQUER = '#c22a45';
/** How far key i is raised by the wave that runs along the keyboard, 0..1. */
export const swell = (i, t) => { const q = ((t / (BEAT * 4) - i / 10) % 1 + 1) % 1; return q < .3 ? Math.sin(q / .3 * Math.PI) ** 2 : 0; };

// ---- the metronome hung on the wall: its middle, bottom and top, and its arm, which hangs
// down so far that the weight passes over the head of one who ducks
export const METRONOME = { x: 10.7, low: 6.9, top: 9.4, w: 2.6, pivot: 8.2, long: 6.65, reach: .37, period: BEAT * 4 };

export const BOX = { x: .15, w: 2.6, up: 6 };
export const HORNS = { x: 5.3, w: 2.7, up: 7.3 };
export const CABINET = { x: 15.7, w: 2.3, h: 2.4 };
// the shelf where the cymbals clash, and the middle of it
export const SHELF = { x: 16.3, w: 3.4, up: 5.1 };
export const CLASH = SHELF.x + SHELF.w / 2;
