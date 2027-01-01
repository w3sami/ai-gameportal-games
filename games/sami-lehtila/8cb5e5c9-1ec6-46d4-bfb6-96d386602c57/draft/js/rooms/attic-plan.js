// attic: measures that the room and its furniture share
import { FLOORS } from '../house.js';
import { TRASH } from '../registry.js';
/** The height of the slanting roof's underside at x: the house is 200 wide and the ridge is in the middle. */
export const roofAt = (x) => Math.min(x, 200 - x) * .24 - .5;
/** How many lianas there are. */
export const LIANAS = 5;
/** The low mattresses in a row after the high one, which is under the first liana: how many, how far east of a liana each is, and how high one throws him over the level his feet press it to: three times his own height.
 *  They are there to save him from a deadly fall and not to take him up, so they do not reach the shelves (Sami 28.12.2026). */
export const LOW_BEDS = { count: 4, aside: 3.55, bounce: 4.5 };
/** The shelves with a mattress each, over the snapping plants and right under the middle lianas: how high one is, and how high its mattress throws him, which is to the end of the liana
 *  and under the parrots. */
export const HIGH_BEDS = { up: 6.8, bounce: 3.6 };
/** The maze between the loft and the east end, an S: along the floor to the east, back west over the lower floor, and east again over the upper one,
 *  which ends at the roof. Heights are those of what one stands on; `thick` is how thick the two floors are drawn. He jumps up through
 *  both but does not reach the top of either from the one below: that takes more than the 3.1 tiles that he rises.
 *  At the west end he climbs a chest and a shelf; the nook is a small shelf over that one, whose trash he only gets with his head in a jump. The plate is
 *  the piece of the upper floor that he does not jump through: the trash on it is not to be had from below. */
export const MAZE = { x: 143.7, thick: .4, lower: { w: 23.1, up: 3.6 }, upper: { x: 151.7, w: 14.3, up: 7.6 }, step: { x: 168.2, w: 2.4, up: 1.7 }, shelf: { w: 1.683, up: 7.55 },
  chest: { w: 1.7, h: 2 }, nook: { w: 1.1, up: 11.2 }, plate: { x: 156.5, w: 1.7 } };

// ---- the dark at the east end: it begins before the maze's packing case, which stands half in it
export const DARK = { from: 167, soft: 7 }; // where it begins, and in how many tiles it is whole
export const SWITCH = { name: 'ullakon valot', x: 189.6 };
/** The relatives on the wall: x the middle of the frame, up its lower edge, size 1 is 1.9 by 2.4 tiles, lean in radians. */
export const PORTRAITS = [
  { who: 'captain', x: 174.4, up: 2.1, size: 1.2 }, { who: 'granny', x: 177.7, up: .12, size: 1.15, lean: -.07 }, { who: 'strongman', x: 180.9, up: 1.15, size: 1 },
  { who: 'twins', x: 183.8, up: .1, size: 1.1, lean: .05 }, { who: 'baby', x: 186.6, up: .3, size: .85 },
];
export const BULBS = [[172.4, 1], [179.3, .7], [185.3, .45]]; // [x, how long its cord is]
const FLICKER = [[.08, 1], [.16, .2], [.3, 1], [.38, .5]]; // the light as it comes on: [until this many seconds, how much of it]
/** The piece of trash that lies in the dark. */
export const trashInDark = () => TRASH.find((q) => q.file === 'attic' && q.x > DARK.from + DARK.soft && q.y > FLOORS.attic - 3);
/** Notices the switch, where he is, for the dark to leave him seen, and whether he has `got` the trash there. `at`: when the light was last turned on or off.
 *  face: the way he looks, 1 east, -1 west, which is the way he last moved, since `turned`. */
export const lights = (was = { lit: false, at: -9, face: 1, turned: -9 }, him, t) => {
  const q = trashInDark(), got = was.got || (!!q && Math.abs(q.x - him.x) < .8 && him.up < FLOORS.attic - q.y + .9); // as main.js picks it up
  const moved = him.x - (was.x ?? him.x), face = Math.abs(moved) > .001 ? Math.sign(moved) : was.face, turned = face === was.face ? was.turned : t, now = { x: him.x, up: him.up, got, face, turned };
  if (him.press === SWITCH.name) return { lit: !was.lit, at: t, ...now };
  return was.x === him.x && was.up === him.up && was.got === got ? was : { ...was, ...now };
};
const part = (v) => Math.max(0, Math.min(1, v));
/** How much the eyes of the portrait at x follow him, 0..1. They steal after him once his back is to it, and are back in their place at once when he looks towards it. */
export const followOf = (state, x, t) => {
  if (state?.x === undefined) return 0; const off = x - state.x, since = t - state.turned, away = off * state.face < 0;
  return part((Math.abs(off) - .4) / .8) * (away ? part((since - .25) / .4) : 1 - part(since / .1));
};
/** How much light there is in the east end, 0..1. */
export const lightOf = (state, t) => { if (!state?.lit) return 0; const s = t - state.at; return FLICKER.find(([until]) => s < until)?.[1] ?? 1; };

// ---- the dark maze at the west end. Three floors, each more than a jump over the one below. The way goes west along the floor under a rat to the first wall, up through a hole,
// east round the second wall by way of the top floor, back down to the middle one, west to the next hole, and along the floor to the corner under the roof
export const WEST = { from: 58, soft: 3, thick: .4, middle: 3.5, top: 7, crate: { w: 1.6, h: 1.6 }, wall: .4 }; // from, soft: where the dark begins, and in how many tiles to the west of that it is whole
/** The floors over the lowest one: [from x, to x, height, its posts]. */
export const WEST_FLOORS = [[24.4, 27, WEST.middle, [.4]], [30, 43.4, WEST.middle, [.3, 7, 13]], [46.6, 55, WEST.middle, [.3, 8.1]], [41, 51, WEST.top, [.3, 5.4, 9.7]]];
export const WEST_WALLS = [[37, 0], [43, WEST.middle]]; // [x, height of its foot]: each reaches the floor over it
export const WEST_CRATES = [[44, 0], [51.8, WEST.middle], [39.2, WEST.middle], [27.2, 0]]; // to get up by, each beside a hole or the end of a floor
/** The switches [x, height], and the lamp that each lights: [x, height, how far it shines]. */
export const TIMERS = [{ at: [55.4, 0], lamp: [48.4, 2.4, 9.5] }, { at: [48.6, WEST.middle], lamp: [47.8, 9.6, 8.5] }, { at: [37.6, WEST.middle], lamp: [33.2, 6, 8.5] }, { at: [25.6, 0], lamp: [18.6, 2.9, 9.5] }];
const NEVER = -99;
export const westTrash = () => TRASH.filter((q) => q.file === 'attic' && q.x < WEST.from);
/** Notices the switches, where he is and which of the trash in the dark he has `got`. at: when each lamp was last lit. */
export const timers = (was = { at: TIMERS.map(() => NEVER), got: [] }, him, t) => {
  const i = TIMERS.findIndex((_, n) => him.press === timerName(n)), near = (q) => Math.abs(q.x - him.x) < .8 && FLOORS.attic - q.y < him.up + 1.5 && FLOORS.attic - q.y > him.up - .9;
  const fresh = westTrash().filter((q) => !was.got.includes(q.id) && near(q)).map((q) => q.id);
  if (i < 0 && !fresh.length && was.x === him.x && was.up === him.up && was.calm === him.calm) return was;
  return { x: him.x, up: him.up, calm: him.calm, got: fresh.length ? [...was.got, ...fresh] : was.got, at: i < 0 ? was.at : was.at.map((v, n) => (n === i ? t : v)) };
};
export const timerName = (n) => `ajastinvalo ${n + 1}`;
/** How much lamp n shines, 0..1: it flickers as it comes on, and blinks for its last two seconds. */
export const lampOf = (n, last) => (state, t) => {
  const s = t - (state?.at[n] ?? NEVER), left = last - s; if (s < 0 || left <= 0) return 0;
  return left < 2 ? (Math.sin(left * left * 9) > -.3 ? .85 : .25) : FLICKER.find(([until]) => s < until)?.[1] ?? 1;
};

// ---- the storeroom between the skylight's ladder and the lianas. It stands on posts, over the heads of those who walk under it. Its floors let nobody through, and each is more than a jump
// over the one below: he gets in from the first liana or the high mattress to the top floor, whose east end is open, and goes down in an S, west, east and west again, and drops out through the hole at the west end of the lowest
export const STORE = { x: 63.3, w: 14.3, thick: .4, wall: .3, floors: [[2.7, 14.3, 3.5], [0, 11.6, 7.4], [2.7, 14.3, 11.1]] }; // floors, the lowest first: [from, to, height], x from its west end
