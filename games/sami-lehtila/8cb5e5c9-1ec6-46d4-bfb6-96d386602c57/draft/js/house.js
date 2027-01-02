// The house itself as data: floors, walls, ladders, gates, the lift, the roof and
// the sewer. Unit: tile. x grows right, y grows down, and the ground floor's
// walking surface is y = 0. Every floor has ten rooms of ROOM x FH tiles; a jump
// rises about three tiles, so a room holds four platform levels above its floor.
// What a room holds is in its own files and comes in later (loading.js).
import { SOLIDS, ONEWAYS, HAZARDS, CHECKPOINTS, register, groundOf } from './registry.js';
import { DOORS } from './doors.js';
import { FILES } from './rooms/index.js';
import { namesOf } from './names.js';

export const ROOM = 20, FH = 12, HOUSE_W = 10 * ROOM, X_MIN = -20, X_MAX = HOUSE_W + 20;
/** Where the lawn begins in the west: it goes on further than the sewer under it, which begins at X_MIN. */
export const LAWN_W = -35;
export const FLOORS = { attic: -3 * FH, second: -2 * FH, first: -FH, ground: 0, cellar: FH, sewer: FH + 6.5 };
export const DEPTH = FLOORS.sewer + 3;
export const MID = HOUSE_W / 2, E = HOUSE_W;
export const inRoom = (i, part) => (i + part) * ROOM;
export const WEST = inRoom(1, .5), MIDDLE = inRoom(4, .4), EAST = inRoom(8, .5);
export const roofTop = (x) => FLOORS.attic - (MID - Math.abs(x - MID)) * 0.24;
export const EAVE = 2, ROOF_T = 0.5;

const C = { hall: '#6b5a48', wet: '#3f7f8c', kitchen: '#8a6a35', fun: '#6a4a8f', bed: '#46608f', book: '#6e4a34', work: '#5c6350', gym: '#8a4048', plant: '#4a7a4a', store: '#5a5560' };
const COLORS = {
  second: [C.plant, C.bed, C.plant, C.hall, C.kitchen, C.hall, C.bed, C.wet, C.wet, C.store],
  first: [C.bed, C.book, C.hall, C.fun, C.hall, C.hall, C.book, C.hall, C.fun, C.wet],
  ground: [C.hall, C.hall, C.kitchen, C.store, C.hall, C.hall, C.gym, C.book, C.wet, C.work],
  cellar: [C.store, C.work, C.store, C.work, C.wet, C.work, C.gym, C.hall, C.hall, C.store],
};

export const GATES = [], LADDERS = [], ROOM_LIST = [], FIREPLACES = [];
const trash = [];
const solid = (x, y, w, h, kind = 'wall') => SOLIDS.push({ x, y, w, h, kind });
const oneway = (x, y, w, h, label, kind) => ONEWAYS.push({ x, y, w, h, label, kind });
// what opens it and how it looks is in doors.js
const gate = (id, x, y, w, h) => GATES.push({ id, x, y, w, h, ...DOORS[id] });

// A ladder leaves a hole in the slab at its top; the hole has a hatch, but for the one in the roof, whose slope is a floor there too.
function ladder(x, top, bottom, id) {
  LADDERS.push({ x, top, bottom });
  if (x !== SKYLIGHT) oneway(x - .6, top, 1.2, .15, '', 'hatch');
  if (id) gate(id, x - .6, top, 1.2, .5);
}
function slab(x1, x2, y, thick, holes = [], kind = 'slab') {
  let x = x1;
  for (const [a, b] of [...holes].sort((p, q) => p[0] - q[0])) { solid(x, y, a - x, thick, kind); x = b; }
  solid(x, y, x2 - x, thick, kind);
}
const hole = (x) => [x - .6, x + .6];
export const { attic, second, first, ground, cellar, sewer } = FLOORS;

/** How high over the floor of the sewer the west ladder ends. */
export const PIER = 1.2;
export const RUNG = .3; // between a ladder's rungs, the first one RUNG below its top

// The lift: up and down move it one stop. The button for the top floor
// blows when it is tried, so nothing takes it there but a call from the top floor itself.
export const LIFT = { x: inRoom(5, .5) - 1.5, w: 3, stops: [second, first, ground, cellar], home: ground, speed: 10 };
const shaft = [LIFT.x, LIFT.x + LIFT.w];
for (const y of [second, first, ground]) oneway(LIFT.x, y, LIFT.w, .2, '', 'landing');

export const X = { cellarHatch: inRoom(2, .75), hallHatch: inRoom(4, .7), atticHatch: inRoom(5, .85), passage: inRoom(6, .88), manholeW: -10, manholeE: E + 10, skylight: inRoom(3, .1), balcony: -3.5, fire: E + 3.5 };
export const SKYLIGHT = X.skylight;
slab(0, E, attic, .5, [hole(X.atticHatch)]);
slab(0, E, second, .5, [hole(X.hallHatch), shaft]);
slab(0, E, first, .5, [shaft]);
slab(0, E, ground, .5, [hole(X.cellarHatch), shaft]);
slab(LAWN_W, 0, 0, cellar + 1.5, [hole(X.manholeW)], 'earth');
slab(E, X_MAX, 0, cellar + 1.5, [hole(X.manholeE)], 'earth');
slab(0, E, cellar, 1.5, [], 'earth');
groundOf({ x: X_MIN, y: sewer, w: X_MAX - X_MIN, h: 3, kind: 'earth' }); // a room may dig pits in it (kit.js, pit)
for (const x of [LAWN_W - 1, X_MAX]) solid(x, -80, 1, 80 + DEPTH, 'edge');
solid(X_MIN - 1, cellar + 1.5, 1, DEPTH - cellar - 1.5, 'edge');
/** The fountain in the west yard, before the way down (fountain.js). A basin of radius `r`, whose rim is `rim` high and whose bottom is `floor` high, and a
 *  bowl over it that he drops through. Water falls from the bowl's edges: a solid with `sheer` stops him sideways, and nobody stands on it. */
export const FOUNTAIN = { x: -23.25, r: 4.4, rim: 1.2, floor: .9, bowl: { r: 1.9, up: 3.6 } };
{
  const { x, r, rim, floor, bowl } = FOUNTAIN; solid(x - r, -floor, r * 2, floor, 'furniture');
  for (const side of [-1, 1]) { solid(x + side * (r - .15) - .15, -rim, .3, rim, 'furniture'); solid(x + side * bowl.r - .15, -bowl.up, .3, bowl.up - floor, 'furniture'); SOLIDS.at(-1).sheer = true; }
  oneway(x - bowl.r, -bowl.up, bowl.r * 2, .2, '', 'furniture'); ONEWAYS.at(-1).teach = true;
}

// walls: a doorway three tiles high at floor level, in the outer walls too
for (const f of [ground, first, second]) for (const x of [0, E - .4]) solid(x, f - FH, .4, FH - 3);
solid(-.4, .5, .4, cellar); solid(E, .5, .4, cellar);
/** The doorways that are walled up: [the floor, the number of the wall from the west]. */
export const WALLED = [[ground, 9]];
for (const f of [second, first, ground, cellar]) for (let i = 1; i < 10; i++) solid(i * ROOM - .15, f - FH + .5, .3, FH - (WALLED.some(([y, n]) => y === f && n === i) ? .5 : 3.5));

// Balconies on both walls, with a ladder on to the roof, and in the east down to the yard too.
// A rail stops him as high as it looks, `h` tiles (player.js, ragdoll.js): a jump takes him over it. `side`: which way is out, -1 or 1
export const RAILS = [];
for (const [f, balcony] of [[first, 'flowers'], [second, 'laundry']]) for (const side of [-1, 1]) {
  ONEWAYS.push({ x: side < 0 ? -5 : E, y: f, w: 5, h: .3, label: 'parveke', kind: 'outside', hold: true, balcony, side }); RAILS.push({ x: side < 0 ? -4.85 : E + 4.85, y: f, h: 1.05, side });
}
for (const x of [-5, E + 2]) oneway(x, attic + .5, 3, .3, 'palotikkaat', 'outside');
ladder(X.balcony, second, first);
ladder(X.balcony, attic + .5, second, 'roof-west'); // to the west end of the roof, from where the stork is met first and the thick smoke after it
ladder(X.fire, first, ground);
ladder(X.fire, second, first);
ladder(X.fire, attic + .5, second, 'fire-top');

ladder(X.hallHatch, second, first, 'hatch-hall');
ladder(X.cellarHatch, ground, cellar, 'cellar');
ladder(X.atticHatch, attic, second, 'hatch-attic');
ladder(X.manholeE, ground, sewer, 'lid-east');
ladder(X.manholeW, ground, sewer - PIER, 'lid-west'); // it ends on a pier over the sludge: he comes here before he has the wellingtons
ladder(X.skylight, roofTop(X.skylight), attic, 'lid-attic');
{ const lid = GATES.at(-1); Object.assign(lid, { y: lid.y + .25, h: .25, onRoof: true }); } // under the slope, so that who walks over it does not meet its side

// the library's shelves, its nine turnable books (js/books.js) and the passage
for (const h of [2.4, 4.8]) oneway(inRoom(6, .15), first - h, .6 * ROOM, .3, '', 'shelf');
// The books stand here and there; js/rooms/library-plan.js, TURNS, leaves their places in the rows free
export const BOOKS = [[4.8, [4, 6, 12.4]], [2.4, [8.2, 10.1, 13.8]], [0, [4.9, 9.3, 13.1]]].flatMap(([h, xs]) => xs.map((x) => ({ x: inRoom(6, 0) + x, y: first - h })));

// The loft: a closed room on the attic's floor, too high to jump to, and the passage behind the walls is the only way
// there (passage.js). `doors`: the openings where the passage is seen, y their floor; `shut`: the gate before one.
export const LOFT = { x: 131, w: 13, y: attic - 5 };
solid(LOFT.x, LOFT.y, LOFT.w, .5, 'slab');
for (const x of [LOFT.x, LOFT.x + LOFT.w - .3]) solid(x, roofTop(x) + .1, .3, LOFT.y + .5 - roofTop(x) - .1);
const opening = (y, w, h, shut) => ({ x: X.passage - w / 2, y, w, h, shut });
export const PASSAGE = { name: 'salakäytävä', x: X.passage, top: LOFT.y, bottom: first, doors: [opening(first, 2.4, 4.5, 'passage'), opening(LOFT.y, 1.7, 3.2)] };
gate('passage', PASSAGE.doors[0].x, first - 4.5, 2.4, 4.5);

// as thick as the wall over it: any wider and its top is a ledge
const door = 6 * ROOM - .15;
gate('door-ground', door, ground - 3, .3, 3);
gate('door-first', door, first - 3, .3, 3);
gate('front-door', 0, ground - 3, .4, 3);
gate('door-balcony', 0, first - 3, .4, 3);
gate('door-east', 8 * ROOM - .15, first - 3, .3, 3);
gate('window-second', E - .4, second - 3, .4, 3);

// chimneys and the fireplaces under them
export const CHIMNEYS = [{ id: 'west', x: WEST, smokes: (done) => done.has('fireWest') }, { id: 'middle', x: MIDDLE, thick: true, smokes: (done) => !done.has('fireOut') }, { id: 'east', x: EAST, smokes: () => true }];
for (const c of CHIMNEYS) solid(c.x - 1, roofTop(c.x) - 2.4, 2, 2.9, 'chimney');
gate('smoke', MIDDLE - 1.2, roofTop(MIDDLE) - 11, 2.4, 8.6); // from the mouth of the chimney up: the only smoke of a `thick` one
FIREPLACES.push({ x: WEST, y: first, lit: CHIMNEYS[0].smokes }, { x: MIDDLE, y: ground, lit: CHIMNEYS[1].smokes }, { x: EAST, y: first, lit: CHIMNEYS[2].smokes });

export const START = { x: LAWN_W + 1.5, y: 0 };

// `ready` once what the room holds is in
for (const [key, list] of Object.entries(COLORS)) list.forEach((color, i) => ROOM_LIST.push({ ...namesOf(FILES[key][i]), color, file: FILES[key][i], ready: false, x: i * ROOM, y: FLOORS[key] - FH + .5, w: ROOM, h: FH - .5 }));
// The loft is a room as low as its slanting ceiling is at its lower end, so that who is on the roof over it is not in it; `tall` is
// how high it is seen, up to the higher end
ROOM_LIST.push({ ...namesOf(FILES.loft[0]), file: FILES.loft[0], ready: false, x: LOFT.x, y: LOFT.y - 8.3, w: LOFT.w, h: 8.3, tall: FH - .5 });
// The attic and the sewer are `open`: one long space each, the sewer's in parts that have a file and wishes of their own but no walls between.
// The camera follows him there, and his checkpoint is the last one he has passed. `slant`: the roof is the ceiling, and h its height at its highest
ROOM_LIST.push({ ...namesOf(FILES.attic[0]), file: FILES.attic[0], ready: false, open: true, slant: true, x: 0, y: roofTop(MID) + ROOF_T, w: E, h: attic - roofTop(MID) - ROOF_T });
FILES.sewer.forEach((file, i) => {
  ROOM_LIST.push({ ...namesOf(file), color: '#3b4a35', file, ready: false, open: true, x: X_MIN + i * 30, y: cellar + 1.5, w: 30, h: sewer - cellar - 1.5 });
});
// The attic comes into sight on the map and is cleaned a piece at a time, each about as wide as a room and with trash of its own. A piece is as a room, but its file is `attic/0`..
const ATTIC = ROOM_LIST.find((r) => r.slant), ENDS = [0, 20, 40, 60, 80, 100, 120, 140, 155, 180, E],
  PIECES = ENDS.slice(1).map((end, i) => ({ ...ATTIC, file: `${ATTIC.file}/${i}`, whole: ATTIC.file, x: ENDS[i], w: end - ENDS[i] }));
/** The file of room r, or that of its piece at x if it has them. */
export const pieceOf = (r, x) => (r.file === ATTIC.file ? (PIECES.find((q) => x < q.x + q.w) ?? PIECES.at(-1)).file : r.file);
/** The rooms as they are cleaned: the attic's pieces in its place. */
export const CLEANED = ROOM_LIST.flatMap((r) => (r === ATTIC ? PIECES : [r]));
/** Is a place in room r: over its floor, or at most `under` below it? On the roof nobody is in the attic, nor in the loft. */
export const isIn = (r, q, under = .1) => q.x > r.x && q.x <= r.x + r.w && q.y > r.y && q.y <= r.y + r.h + under
  && !(r.slant && (q.y <= roofTop(q.x) + .3 || (q.x > LOFT.x && q.x <= LOFT.x + LOFT.w && q.y <= LOFT.y + .1)));
for (const x of [8, 48, 72, 100]) trash.push({ x, y: roofTop(x) });
// east of the ridge the first hangs at the top of the skateboard's jump from the first ramp (roof.js, FIRST), where it passes at any speed, the second as high as a small
// jump on the board or on foot, and the third in the jump from the last ramp (LAST), before the east chimney
for (const [x, over, kind] of [[128.6, 6.4, 'balloon'], [154, 2.4, 'noodles']]) trash.push({ x, y: roofTop(x) - over, kind });
trash.push({ x: 195, y: roofTop(195), kind: 'apple' }); // clear of the arrow over the attic's switch, which shows on the roof
for (const c of CHIMNEYS) trash.push(c.thick ? { x: c.x + 3.5, y: roofTop(c.x + 3.5) - 3.6, kind: 'sock' } : c.id === 'east' ? { x: c.x - 2, y: roofTop(c.x - 2) - 5, kind: 'can' } : { x: c.x, y: roofTop(c.x) - 2.4 }); // beside the thick smoke it is in the air, to be jumped for
trash.push({ x: -29.3, y: 0, kind: 'fish' }); for (const x of [-6, E + 6, E + 17]) trash.push({ x, y: 0 });
for (const f of [first, second]) trash.push({ x: -2, y: f }, { x: E + 1.5, y: f });
trash.push({ x: E + 2.6, y: attic + .5 });
trash.push({ x: FOUNTAIN.x, y: -FOUNTAIN.rim + .12, kind: 'goldfish', size: 1.25 }, { x: -16.8, y: 0, kind: 'noodles' }); // the fish floats between the fountain's streams

register('house', { trash });

// Where a dead player returns: both doors of every room, both ends of every
// ladder, the lift's doorways, and steps along the long open stretches.
export { CHECKPOINTS };
// area: where it is taken, { x, y, w, h }; without one it is taken near it (danger.js, `checkpointAt`)
const ROOF_REACH = 8; // tiles over the roof: a double jump from the top of a chimney
/** The checkpoints up on the roof, also those on what stands on it. */
export const roofStops = () => CHECKPOINTS.filter((q) => q.x > 0 && q.x < HOUSE_W && q.y < roofTop(q.x) + .1);
const checkpoint = (x, y, area) => CHECKPOINTS.push({ x, y, area });
for (const key of Object.keys(COLORS)) for (let i = 0; i < 10; i++) { checkpoint(i * ROOM + 1.2, FLOORS[key]); checkpoint((i + 1) * ROOM - 1.2, FLOORS[key]); }
// the kitchen mouse runs over the cellar hatch, so the kitchen has only its doors
for (const l of LADDERS) { if (l.x !== X.cellarHatch) checkpoint(l.x, l.top); checkpoint(l.x, l.bottom); }
for (const y of LIFT.stops) checkpoint(LIFT.x + LIFT.w / 2, y);
for (const x of [14, 46, 66, 84, 98, 126, 156, 186]) checkpoint(x, sewer);
// the attic has few: it is the last area, and a hard one (Sami 25.12.2026). Those of its two ladders, one where the
// dark maze begins and one at the east end of the storeroom's top level, not taken from the vines beside it (Sami 27.12.2026)
checkpoint(54.4, attic, { x: 53.3, y: attic - 2.7, w: 1.5, h: 2.7 }); // at its east end, for the rat of the dark comes to the west one
checkpoint(76.95, attic - 11.1, { x: 76.1, y: attic - 16.9, w: 1.7, h: 5.8 }); // on STORE of rooms/attic-plan.js
checkpoint(169.4, attic - 1.7, { x: 168.1, y: attic - 4.5, w: 2.6, h: 2.8 }); // on the crate under the east chimney (Sami 29.12.2026)
checkpoint(LOFT.x + 4, LOFT.y);
// not where the stork of the west chimney reaches (roof.js). The middle chimney has one on both sides, so that a death leaves him on the side he was on
// each has an area so high that no jump goes over it
for (const x of [6, 22, 86, 92, 126, 165, 196]) checkpoint(x, roofTop(x), { x: x - .8, y: roofTop(x) - ROOF_REACH, w: 1.6, h: ROOF_REACH + .3 });
for (const x of [START.x, -3, E + 1.5, E + 16]) checkpoint(x, 0);

/** The height of the floor over a lid at x. */
export const overLid = (q, x) => (q.onRoof ? roofTop(x) : q.y);

/** The room beside r (dx -1 or 1), or over or under it (dy -1 or 1) at x; undefined where there is none. */
export const nextRoom = (r, dx, dy, x = r.x + r.w / 2) => {
  const at = dx ? { x: dx < 0 ? r.x - 1 : r.x + r.w + 1, y: r.y + r.h - 1 } : { x, y: dy < 0 ? r.y - 2 : r.y + r.h + 2 };
  return ROOM_LIST.find((q) => at.x > q.x && at.x <= q.x + q.w && at.y > q.y && at.y <= q.y + q.h);
};
/** The corners of a room in its own tiles, 0,0 at the left end of its floor; under the roof its ceiling follows it, over the ridge too. */
export const outlineOf = (r) => {
  const under = (x) => [x, roofTop(r.x + x) + ROOF_T - r.y - r.h], ridge = E / 2 - r.x, h = -r.h;
  if (!r.tall && !r.slant) return [[0, 0], [0, h], [r.w, h], [r.w, 0]];
  return [[0, 0], under(0), ...(ridge > 0 && ridge < r.w ? [under(ridge)] : []), under(r.w), [r.w, 0]];
};
