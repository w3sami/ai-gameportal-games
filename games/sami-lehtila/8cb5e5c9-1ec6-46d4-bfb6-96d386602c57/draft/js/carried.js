// What he carries: a row of pictures beside the lives. A thing found flies there, and
// from there by itself to the place that needs it, does its work and is gone.
// The first half is the rules and has no DOM, the second half draws.
import { ITEMS } from './items.js';
import { GATES } from './house.js';
import { ITEM_DRAW } from './registry.js';
import { attempt } from './guard.js';
import { place, poly } from './paint.js';
import { atticKey, batteries, burningMatch } from './quest.js';
import { MATCH_TIME } from './danger.js';

const TAKE = .85, FLY = .6, WORK = .55; // seconds: into the row, out of it, and at work
const byId = Object.fromEntries(ITEMS.map((it) => [it.id, it]));
export const isCarried = (id) => !!byId[id]?.carry;

/** Has the thing done its work: is its gate open, or what needed it done? */
const spent = (world, id) => GATES.some((q) => q.item === id && world.open.has(q.id)) || ITEMS.some((it) => it.needs?.includes(id) && world.items.has(it.id));
const outOf = (world, id) => world.flights.some((f) => f.goal && f.id === id);
/** The ids in the row, in the order he found them. */
export const inRow = (world) => [...world.items].filter((id) => isCarried(id) && !spent(world, id) && !outOf(world, id));

/** A thing found at the quest item `it` sets off for the row. */
export function take(world, it, t) { if (it.carry) world.flights.push({ id: it.id, x: it.x, y: it.y, at: t }); }
/** The things `ids` set off from the row to x, y. `goal` is { gate } or { deed }, an id. */
export function bring(world, ids, x, y, goal, t) {
  if (isBringing(world, goal)) return;
  ids.forEach((id, i) => world.flights.push({ id, x: x + (i - (ids.length - 1) / 2) * 1.1, y, at: t, goal, burnt: 1 - world.burn / MATCH_TIME }));
}
const same = (a, b) => !!a && a.gate === b.gate && a.deed === b.deed;
export const isBringing = (world, goal) => world.flights.some((f) => same(f.goal, goal));
/** Drops the flights that are over, and returns the goals reached, each once. */
export function arrived(world, t) {
  const over = world.flights.filter((f) => t - f.at >= (f.goal ? FLY + WORK : TAKE));
  if (over.length) world.flights = world.flights.filter((f) => !over.includes(f));
  return over.map((f) => f.goal).filter((goal, i, all) => goal && all.findIndex((o) => same(o, goal)) === i);
}

// ---- drawing. A room draws its own thing; these are drawn here
const OWN = {
  atticKey: (g, t) => atticKey(g, t), batteries: (g) => batteries(g),
  flame: (g, t, left) => burningMatch(g, t, left),
};
export const ownLook = (id) => OWN[id];
const look = (g, id, t, left) => { const own = OWN[id], room = ITEM_DRAW[id]; if (own) own(g, t, left); else if (room) attempt(room, `${room.file}: ${id}`, () => room.look(g, t, false, { left: 0, of: 0 })); };

// Where a drawing is round its 0,0: { x, y } its middle and { size } its longer side,
// in tiles. Measured from the picture, so a room may draw its thing where it likes.
const boxes = new Map(), PX = 20, R = 5;
function boxOf(id) {
  const drawn = OWN[id] ?? ITEM_DRAW[id]?.look, old = boxes.get(id);
  if (old?.drawn === drawn) return old;
  const c = document.createElement('canvas'), n = c.width = c.height = 2 * R * PX, g = c.getContext('2d', { willReadFrequently: true });
  place(g, n / 2, n * .85, PX, () => look(g, id, 0, 1));
  const d = g.getImageData(0, 0, n, n).data; let x0 = n, x1 = 0, y0 = n, y1 = 0;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (d[(y * n + x) * 4 + 3] > 60) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); }
  const box = x1 > x0 ? { drawn, x: ((x0 + x1) / 2 - n / 2) / PX, y: ((y0 + y1) / 2 - n * .85) / PX, size: Math.max(x1 - x0, y1 - y0) / PX } : { drawn, x: 0, y: 0, size: 1 };
  boxes.set(id, box); return box;
}
/** The thing with its middle at x, y, `size` pixels long, turned by `turn`. */
function icon(g, id, x, y, size, t, left, turn = 0) {
  const b = boxOf(id), S = size / b.size;
  g.save(); g.translate(x, y); g.rotate(turn); place(g, -b.x * S, -b.y * S, S, () => look(g, id, t, left)); g.restore();
}

const ICON = 40, STEP = 50, NARROW = 900; // pixels
/** Where the row is: beside the lives, or under them on a narrow screen. */
export const rowAt = (W) => (W < NARROW ? { x: 32, y: 114, bottom: 140 } : { x: 244, y: 46, bottom: 92 });

const smooth = (k) => k * k * (3 - 2 * k), clamp = (k) => Math.max(0, Math.min(1, k)), mix = (a, b, k) => a + (b - a) * k;
// how each does its work, k 0..1: { turn, x, y } in tiles
const WORKS = {
  cellarKey: (k) => ({ turn: smooth(clamp(k * 1.4)) * Math.PI / 2 }), atticKey: (k) => ({ turn: smooth(clamp(k * 1.4)) * Math.PI / 2 }),
  crowbar: (k) => ({ turn: -Math.abs(Math.sin(k * Math.PI * 2)) * .6 }),
  boots: (k) => ({ y: -Math.abs(Math.sin(k * Math.PI * 2)) * .5 }),
  bowl: (k) => ({ turn: smooth(clamp(k * 2.5)) * 1.9 }),
  flame: (k) => ({ y: smooth(k) * .5, turn: -k * .5 }),
  remote: (k) => ({ y: Math.sin(k * Math.PI * 4) * .1 }), batteries: (k) => ({ x: -smooth(k) * 1.1 }),
};
// what pours from the bowl: drops from its lip, in tiles from its middle
function water(g, k) {
  for (let i = 0; i < 16; i++) {
    const age = k * 1.5 - .3 - i * .06; if (age < 0 || age > .75) continue;
    const x = .55 + Math.sin(i * 2.4) * .16 + age * .25, y = .1 + age * age * 3.4, r = .1 + (i % 3) * .035;
    poly(g, i % 2 ? '#3fb4ee' : '#8adcff', x - r, y, x, y - r * 1.9, x + r, y, x, y + r);
  }
}

const seats = new Map(); let seen = 0; // the x of each thing in the row, gliding to its place
/** Draws the row and what flies. `X` and `Y` turn tiles into pixels, `S` is a tile. */
export function drawCarried(g, W, world, t, X, Y, S) {
  const row = rowAt(W), ids = inRow(world), ease = 1 - Math.exp(-9 * Math.max(0, Math.min(.1, t - seen))); seen = t;
  for (const id of seats.keys()) if (!ids.includes(id) && !outOf(world, id)) seats.delete(id);
  ids.forEach((id, i) => { const goal = row.x + i * STEP, x = seats.get(id) ?? goal; seats.set(id, x + (goal - x) * ease); });
  const left = Math.max(.05, world.burn / MATCH_TIME);
  for (const id of ids) if (!world.flights.some((f) => !f.goal && f.id === id)) icon(g, id, seats.get(id), row.y, ICON, t, left);
  for (const f of world.flights) {
    const age = t - f.at, b = boxOf(f.id), seat = seats.get(f.id) ?? row.x, real = Math.max(b.size * S, ICON * .6);
    if (!f.goal) {
      // it swells where it was found, then flies in an arc
      const k = smooth(clamp((age - .2) / (TAKE - .2))), pop = 1 + Math.sin(clamp(age / .35) * Math.PI) * .35;
      icon(g, f.id, mix(X(f.x + b.x), seat, k), mix(Y(f.y + b.y), row.y, k) - Math.sin(k * Math.PI) * 40, mix(real, ICON, k) * pop, t, left);
      continue;
    }
    const k = smooth(clamp(age / FLY)), w = clamp((age - FLY) / WORK), at = WORKS[f.id]?.(w) ?? {}, gone = clamp((w - .85) / .15);
    const size = mix(ICON, Math.min(real, S * 1.5), k), x = mix(seat, X(f.x + (at.x ?? 0)), k), y = mix(row.y, Y(f.y + (at.y ?? 0)), k) + Math.sin(k * Math.PI) * 40;
    if (f.id === 'bowl' && w > 0) place(g, x, y, S, () => water(g, w));
    icon(g, f.id, x, y, size * (1 - gone), t, 1 - f.burnt, at.turn ?? 0);
  }
}
