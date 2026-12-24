// The house itself as data: floors, walls, ladders, gates, the lift, the roof and
// the sewer. Unit: tile. x grows right, y grows down, and the ground floor's
// walking surface is y = 0. Every floor has ten rooms of ROOM x FH tiles; a jump
// rises about three tiles, so a room holds four platform levels above its floor.
// What a room holds is in its own files and comes in later (loading.js).
import { SOLIDS, ONEWAYS, HAZARDS, register } from './registry.js';
import { DOORS } from './doors.js';
import { FILES } from './rooms/index.js';

export const ROOM = 20, FH = 12, HOUSE_W = 10 * ROOM, X_MIN = -20, X_MAX = HOUSE_W + 20;
export const FLOORS = { attic: -3 * FH, second: -2 * FH, first: -FH, ground: 0, cellar: FH, sewer: 2 * FH + 1 };
export const DEPTH = FLOORS.sewer + 3;
export const MID = HOUSE_W / 2, E = HOUSE_W;
export const inRoom = (i, part) => (i + part) * ROOM;
export const WEST = inRoom(1, .5), MIDDLE = inRoom(4, .4), EAST = inRoom(8, .5);
export const roofTop = (x) => FLOORS.attic - (MID - Math.abs(x - MID)) * 0.24;
export const EAVE = 2, ROOF_T = 0.5;

const C = { hall: '#6b5a48', wet: '#3f7f8c', kitchen: '#8a6a35', fun: '#6a4a8f', bed: '#46608f', book: '#6e4a34', work: '#5c6350', gym: '#8a4048', plant: '#4a7a4a', store: '#5a5560' };
export const ROOMS = {
  second: [['Parvekehuone', C.plant], ['Vierashuone', C.bed], ['Yläkerran WC', C.wet], ['Yläkäytävä', C.hall], ['Yläaula', C.hall], ['Hissi 3. krs', C.hall], ['Päämakuuhuone', C.bed], ['Vaatehuone', C.store], ['Kylpyhuone', C.wet], ['Ateljee', C.plant]],
  first: [['Lastenhuone', C.bed], ['Lukusali', C.book], ['Käytävä länsi', C.hall], ['TV-huone', C.fun], ['Välitasanne', C.hall], ['Hissi 2. krs', C.hall], ['Kirjasto', C.book], ['Itäkylpyhuone', C.wet], ['Pelihuone', C.fun], ['Käytävä itä', C.hall]],
  ground: [['Eteinen', C.hall], ['Ruokasali', C.kitchen], ['Keittiö', C.kitchen], ['Ruokakomero', C.store], ['Aula', C.hall], ['Hissi 1. krs', C.hall], ['Sauna', C.book], ['Kuntosali', C.gym], ['Alakerran WC', C.wet], ['Autotalli', C.work]],
  cellar: [['Mehukellari', C.store], ['Perunakellari', C.work], ['Säilykevarasto', C.store], ['Kellarin eteinen', C.hall], ['Kellarikäytävä', C.hall], ['Sulakehuone', C.work], ['Pannuhuone', C.gym], ['Verstas', C.work], ['Pesuhuone', C.wet], ['Romuvarasto', C.store]],
};

export const GATES = [], LADDERS = [], ROOM_LIST = [], FIREPLACES = [];
const trash = [];
const solid = (x, y, w, h, kind = 'wall') => SOLIDS.push({ x, y, w, h, kind });
const oneway = (x, y, w, h, label, kind) => ONEWAYS.push({ x, y, w, h, label, kind });
// what opens it and how it looks is in doors.js
const gate = (id, x, y, w, h) => GATES.push({ id, x, y, w, h, ...DOORS[id] });

// A ladder leaves a hole in the slab at its top; the hole has a hatch.
function ladder(x, top, bottom, id) {
  LADDERS.push({ x, top, bottom, secret: DOORS[id]?.secret && id });
  oneway(x - .6, top, 1.2, .15, '', 'hatch');
  if (id) gate(id, x - .6, top, 1.2, .5);
}
function slab(x1, x2, y, thick, holes = [], kind = 'slab') {
  let x = x1;
  for (const [a, b] of [...holes].sort((p, q) => p[0] - q[0])) { solid(x, y, a - x, thick, kind); x = b; }
  solid(x, y, x2 - x, thick, kind);
}
const hole = (x) => [x - .6, x + .6];
export const { attic, second, first, ground, cellar, sewer } = FLOORS;

export const RUNG = .3; // between a ladder's rungs, the first one RUNG below its top

// The lift: up and down move it one stop. The button for the top floor
// blows when it is tried, so nothing takes it there but a call from the top floor itself.
export const LIFT = { x: inRoom(5, .5) - 1.5, w: 3, stops: [second, first, ground, cellar], home: ground, speed: 10 };
const shaft = [LIFT.x, LIFT.x + LIFT.w];
for (const y of [second, first, ground]) oneway(LIFT.x, y, LIFT.w, .2, '', 'landing');

export const X = { cellarHatch: inRoom(2, .75), hallHatch: inRoom(4, .7), atticHatch: inRoom(5, .85), sewerHatch: inRoom(4, .2), passage: inRoom(6, .88), manholeW: -10, manholeE: E + 10, skylight: inRoom(3, .1), balcony: -3.5, fire: E + 3.5 };
export const SKYLIGHT = X.skylight;
slab(0, E, attic, .5, [hole(X.atticHatch)]);
slab(0, E, second, .5, [hole(X.hallHatch), shaft, hole(X.passage)]);
slab(0, E, first, .5, [shaft]);
slab(0, E, ground, .5, [hole(X.cellarHatch), shaft]);
slab(X_MIN, 0, 0, cellar + 1.5, [hole(X.manholeW)], 'earth');
slab(E, X_MAX, 0, cellar + 1.5, [hole(X.manholeE)], 'earth');
slab(0, E, cellar, 1.5, [hole(X.sewerHatch)], 'earth');
solid(X_MIN, sewer, X_MAX - X_MIN, 3, 'earth');
for (const x of [X_MIN - 1, X_MAX]) solid(x, -80, 1, 80 + DEPTH, 'edge');

// walls: a doorway three tiles high at floor level, in the outer walls too
for (const f of [ground, first, second]) for (const x of [0, E - .4]) solid(x, f - FH, .4, FH - 3);
solid(-.4, .5, .4, cellar); solid(E, .5, .4, cellar);
for (const f of [second, first, ground, cellar]) for (let i = 1; i < 10; i++) solid(i * ROOM - .15, f - FH + .5, .3, FH - 3.5);

// west: balconies. east: fire escape
for (const f of [first, second]) { oneway(-5, f, 5, .3, 'parveke', 'outside'); oneway(E, f, 5, .3, 'palotikkaat', 'outside'); }
oneway(E + 2, attic + .5, 3, .3, 'palotikkaat', 'outside');
ladder(X.balcony, second, first);
ladder(X.fire, first, ground, 'fire-low');
ladder(X.fire, second, first);
ladder(X.fire, attic + .5, second, 'fire-top');

ladder(X.hallHatch, second, first, 'hatch-hall');
ladder(X.cellarHatch, ground, cellar, 'cellar');
ladder(X.atticHatch, attic, second, 'attic');
ladder(X.manholeE, ground, sewer, 'manhole-e');
ladder(X.manholeW, ground, sewer, 'manhole-w');
ladder(X.sewerHatch, cellar, sewer, 'sewer-cellar');
ladder(X.skylight, roofTop(X.skylight), attic);

// the library's shelves, its nine turnable books (js/books.js) and the passage
for (const h of [2.4, 4.8]) oneway(inRoom(6, .15), first - h, .6 * ROOM, .3, '', 'shelf');
export const BOOKS = [4.8, 2.4, 0].flatMap((h) => [.25, .45, .65].map((part) => ({ x: inRoom(6, part), y: first - h })));
ladder(X.passage, second, first, 'passage');

// as thick as the wall over it: any wider and its top is a ledge
const door = 6 * ROOM - .15;
gate('door-ground', door, ground - 3, .3, 3);
gate('door-first', door, first - 3, .3, 3);
gate('door-second', door, second - 3, .3, 3);
gate('window-second', E - .4, second - 3, .4, 3);
gate('bats', inRoom(4, 0), attic - 18, 4, 18);

// chimneys and the fireplaces under them
export const CHIMNEYS = [{ id: 'west', x: WEST, smokes: (done) => done.has('fireWest') }, { id: 'middle', x: MIDDLE, smokes: (done) => !done.has('fireOut') }, { id: 'east', x: EAST, smokes: () => true }];
for (const c of CHIMNEYS) solid(c.x - 1, roofTop(c.x) - 2.4, 2, 2.9, 'chimney');
gate('smoke', MIDDLE - 1.2, roofTop(MIDDLE) - 11, 2.4, 11.4);
FIREPLACES.push({ x: WEST, y: first, lit: CHIMNEYS[0].smokes }, { x: MIDDLE, y: ground, lit: CHIMNEYS[1].smokes }, { x: EAST, y: first, lit: CHIMNEYS[2].smokes });

export const START = { x: -16, y: 0 };

// `ready` once what the room holds is in; the sewer has nothing to wait for
for (const [key, list] of Object.entries(ROOMS)) list.forEach(([name, color], i) => ROOM_LIST.push({ name, color, file: FILES[key][i], ready: false, x: i * ROOM, y: FLOORS[key] - FH + .5, w: ROOM, h: FH - .5 }));
['Länsiviemäri', 'Rottatunneli', 'Lietekäytävä', 'Päähaara', 'Altaat', 'Putkitunneli', 'Itäviemäri', 'Purkuputki'].forEach((name, i) => {
  ROOM_LIST.push({ name, color: '#3b4a35', ready: true, x: X_MIN + i * 30, y: cellar + 1.5, w: 30, h: sewer - cellar - 1.5 });
  trash.push({ x: X_MIN + i * 30 + 22, y: sewer });
});
for (const x of [24, 45, 68, 95, 130, 155, 176]) trash.push({ x, y: attic });
for (const x of [8, 48, 72, 100, 125, 150, 190]) trash.push({ x, y: roofTop(x) });
for (const c of CHIMNEYS) trash.push({ x: c.x, y: roofTop(c.x) - 2.4 });
for (const x of [-18, -6, E + 6, E + 17]) trash.push({ x, y: 0 });
for (const f of [first, second]) trash.push({ x: -2, y: f }, { x: E + 1.5, y: f });
trash.push({ x: E + 2.6, y: attic + .5 });
for (const x of [16, 54, 76, 112, 138, 184]) HAZARDS.push({ x, y: roofTop(x) - 2.8, w: 1, h: .6, label: 'lepakko', bat: 4 });

register('house', { trash });

// Where a dead player returns: both doors of every room, both ends of every
// ladder, the lift's doorways, and steps along the long open stretches.
export const CHECKPOINTS = [];
const checkpoint = (x, y) => CHECKPOINTS.push({ x, y });
for (const key of Object.keys(ROOMS)) for (let i = 0; i < 10; i++) { checkpoint(i * ROOM + 1.2, FLOORS[key]); checkpoint((i + 1) * ROOM - 1.2, FLOORS[key]); }
// the kitchen mouse runs over the cellar hatch, so the kitchen has only its doors
for (const l of LADDERS) if (!l.secret) { if (l.x !== X.cellarHatch) checkpoint(l.x, l.top); checkpoint(l.x, l.bottom); }
for (const y of LIFT.stops) checkpoint(LIFT.x + LIFT.w / 2, y);
for (const x of [14, 46, 66, 98, 126, 156, 186]) checkpoint(x, sewer);
for (const x of [18, 50, 90, 128, 154, 180]) checkpoint(x, attic);
for (const x of [6, 28, 64, 92, 126, 158, 196]) checkpoint(x, roofTop(x));
for (const x of [START.x, -3, E + 1.5, E + 16]) checkpoint(x, 0);
