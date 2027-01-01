// What he carries: a row of pictures beside the lives. A thing found flies there, and
// from there by itself to the place that needs it, does its work and is gone.
// The first half is the rules and has no DOM, the second half draws.
import { ITEMS } from './items.js';
import { GATES } from './house.js';
import { ITEM_DRAW, THINGS } from './registry.js';
import { attempt } from './guard.js';
import { place, poly } from './paint.js';
import { batteries, burningMatch } from './quest.js';
import { goldKey, waitingKey } from './keys.js';
import { MATCH_TIME } from './danger.js';
import { bookPicture, control } from './control.js';
import { isShown } from './show.js';
import { L } from './words.js';

const TAKE = .85, FLY = .6, WORK = .55; // seconds: into the row, out of it, and at work
const byId = Object.fromEntries(ITEMS.map((it) => [it.id, it]));
export const isCarried = (id) => !!byId[id]?.carry || THINGS.some((q) => q.id === id);
export const nameOf = (id) => byId[id]?.name ?? id;
/** As nameOf, in the player's language. */
export const calledOf = (id) => L(nameOf(id), byId[id]?.en ?? id);

const isBy = (o, p) => Math.abs(o.x - p.x) < .8 && o.y - p.y < .9 && p.y - o.y < 1.5;
/** Takes the thing of a room that he is at (kit.js, `thing`), if his hand is free, and returns it. */
export function pick(world, p, t) {
  const q = p.holds ? null : THINGS.find((o) => !world.left[o.id] && isBy(o, p) && p.behind?.name === o.behind && (!p.behind || p.behind.file === o.file));
  if (!q) return null;
  p.holds = q.id; world.items.add(q.id); world.flights.push({ id: q.id, x: q.x, y: q.y, at: t }); return q;
}
/** Puts what he holds back in its place. */
export function letGo(world, p) { if (!p.holds) return; const id = p.holds; p.holds = null; world.items.delete(id); world.flights = world.flights.filter((f) => f.id !== id); }
const DROP = .45; // seconds from his hand to where he leaves it
/** Lets what he holds drop to where it is to be left, once he is by it. `world.left` has it until he leaves the room. */
export function leave(world, p, t) {
  const q = p.holds && !p.behind && THINGS.find((o) => o.id === p.holds && o.to && isBy(o.to, p)); if (!q) return;
  letGo(world, p); world.left[q.id] = { at: t, x: p.x + p.face * .5, y: p.y - 1 };
}
/** Things that have come to where they were left: { id, file }. */
export const landed = (world, t) => THINGS.filter((q) => world.left[q.id] && t - world.left[q.id].at >= DROP);
/** Puts back what was left in rooms where he is not. */
export function putBack(world, p) { for (const id of Object.keys(world.left)) if (!THINGS.some((q) => q.id === id && q.file === p.room?.file)) delete world.left[id]; }
/** Draws a thing on its way from his hand. */
export function dropping(g, q, { at, x, y }, X, Y, S, t) { const k = (t - at) / DROP; if (k < 1) inHand(g, q.id, X(x + (q.to.x - x) * k), Y(y + (q.to.y - y) * k * k - Math.sin(k * Math.PI) * .5), S, t, Math.sign(q.to.x - x) || 1); }
/** Is he still in the room of what he holds? */
export const mayHold = (p) => THINGS.some((q) => q.id === p.holds && q.file === p.room?.file);

/** Has the thing done its work: is its gate open, or what needed it done? */
const spent = (world, id) => GATES.some((q) => q.item === id && world.open.has(q.id)) || ITEMS.some((it) => it.needs?.includes(id) && world.items.has(it.id)) || (id === 'code' && world.open.has('passage'));
const outOf = (world, id) => world.deed?.gate?.item === id || isShown(world, id) || (id === 'code' && !!world.told && !world.told.gone) || world.flights.some((f) => f.goal && f.id === id);
/** The ids in the row, in the order he found them. */
export const inRow = (world) => [...world.items].filter((id) => isCarried(id) && !byId[id]?.worn && !spent(world, id) && !outOf(world, id));

/** Where the quest item is that its room keeps out of reach (items: { look, at }, js/rooms/README.md), in the house's
 *  tiles, or null for the others. `free`: he can take it. Once free it stays so: `world.freed` has the moment. */
export function lying(world, id, t, minds) {
  const own = ITEM_DRAW[id]; if (!own?.at) return null;
  const q = attempt(own, `${own.file}: ${id}`, () => own.at(t, minds?.[`${own.file}/${own.mind}`], world.freed?.[id] === undefined ? undefined : t - world.freed[id]));
  return q ? { ...q, x: own.left + q.x, y: own.floor - q.up } : { free: false };
}
/** Notes what has come free. */
export function watchFree(world, t, minds) { for (const { id } of ITEMS) if (ITEM_DRAW[id]?.at && !(id in world.freed) && !world.items.has(id) && lying(world, id, t, minds).free) world.freed[id] = t; }

/** A thing found at the quest item `it` sets off for the row. */
export function take(world, it, t) { if (it.carry && !it.worn) world.flights.push({ id: it.id, x: it.x, y: it.y, at: t }); }
/** The things `ids` set off from the row to x, y. `goal` is { deed }, an id. */
export function bring(world, ids, x, y, goal, t) {
  if (isBringing(world, goal)) return;
  ids.forEach((id, i) => world.flights.push({ id, x: x + (i - (ids.length - 1) / 2) * 1.1, y, at: t, goal, burnt: 1 - world.burn / MATCH_TIME }));
}
const same = (a, b) => !!a && a.deed === b.deed;
export const isBringing = (world, goal) => world.flights.some((f) => same(f.goal, goal));
/** The key he turns in a lock: its bow in his hand at x, y, its bit towards the keyhole at hx, hy, all in pixels, and `turn` 0..1 of its half turn. */
export function turningKey(g, id, x, y, hx, hy, S, turn) {
  const k = Math.cos(smooth(turn) * Math.PI), wide = Math.sign(k || 1) * Math.max(.16, Math.abs(k));
  place(g, x, y, S * IN_LOCK, () => { g.scale(wide, 1); g.translate(0, 1.2); goldKey(g, id); }, Math.atan2(hy - y, hx - x) - Math.PI / 2);
}
/** Drops the flights that are over, and returns the goals reached, each once. */
export function arrived(world, t) {
  const over = world.flights.filter((f) => t - f.at >= (f.goal ? FLY + WORK : TAKE));
  if (over.length) world.flights = world.flights.filter((f) => !over.includes(f));
  return over.map((f) => f.goal).filter((goal, i, all) => goal && all.findIndex((o) => same(o, goal)) === i);
}

// ---- drawing. A room draws its own thing; these are drawn here
const OWN = {
  atticKey: waitingKey('atticKey'), eastKey: waitingKey('eastKey'), orangeKey: waitingKey('orangeKey'), whiteKey: waitingKey('whiteKey'), batteries: (g) => batteries(g),
  flame: (g, t, left) => burningMatch(g, t, left), remote: (g) => control(g),
  // a thought with the picture of the books in it
  code: (g) => { g.fillStyle = '#f7f8ff'; for (const [x, y, r] of [[-1.3, 0, .9], [1.3, 0, .9], [-.6, -.75, .85], [.6, -.75, .85], [-.6, .75, .85], [.6, .75, .85], [0, 0, 1.3], [1.6, 1.35, .3], [2.05, 1.75, .17]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } place(g, 0, 0, .95, () => bookPicture(g, right)); },
};
let right = new Set(); // the books to turn, as this game has drawn them
export const ownLook = (id) => OWN[id];
const look = (g, id, t, left) => { const own = OWN[id], room = ITEM_DRAW[id]; if (own) own(g, t, left); else if (room) attempt(room, `${room.file}: ${id}`, () => room.look(g, t, false, { left: 0, of: 0 })); };

// Where a drawing is round its 0,0: { x, y } its middle and { size } its longer side,
// in tiles. Measured from the picture, so a room may draw its thing where it likes.
const boxes = new Map(), PX = 20, R = 5;
function boxOf(id) {
  const drawn = OWN[id] ?? ITEM_DRAW[id]?.look, old = boxes.get(id);
  if (old && old.drawn === drawn) return old; // no drawing yet: its room is not in
  const c = document.createElement('canvas'), n = c.width = c.height = 2 * R * PX, g = c.getContext('2d', { willReadFrequently: true });
  place(g, n / 2, n * .85, PX, () => look(g, id, 0, 1));
  const d = g.getImageData(0, 0, n, n).data; let x0 = n, x1 = 0, y0 = n, y1 = 0;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (d[(y * n + x) * 4 + 3] > 60) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); }
  const box = x1 > x0 ? { drawn, x: ((x0 + x1) / 2 - n / 2) / PX, y: ((y0 + y1) / 2 - n * .85) / PX, size: Math.max(x1 - x0, y1 - y0) / PX } : { drawn, x: 0, y: 0, size: 1 };
  boxes.set(id, box); return box;
}
/** The thing with its middle at x, y, `size` pixels long, turned by `turn`. */
export function icon(g, id, x, y, size, t, left, turn = 0) {
  const b = boxOf(id), S = size / b.size;
  g.save(); g.translate(x, y); g.rotate(turn); place(g, -b.x * S, -b.y * S, S, () => look(g, id, t, left)); g.restore();
}

/** What he holds, in his hand at x, y in pixels. */
export const inHand = (g, id, x, y, S, t, face) => icon(g, id, x, y, Math.min(1, boxOf(id).size) * S, t, 1, face * .35);

export const ICON = 40, STEP = 50; // pixels: a thing in the row, and from one to the next
const NARROW = 900; // pixels
/** Where the row is: beside the lives and the player's two buttons, or under them on a narrow screen. */
export const rowAt = (W) => (W < NARROW ? { x: 32, y: 114, bottom: 140 } : { x: 296, y: 46, bottom: 92 });

const IN_LOCK = .42; // the size of a key in his hand, a part of what goldKey draws
const smooth = (k) => k * k * (3 - 2 * k), clamp = (k) => Math.max(0, Math.min(1, k)), mix = (a, b, k) => a + (b - a) * k;
// how each does its work, k 0..1: { turn, x, y } in tiles
const WORKS = {
  bowl: (k) => ({ turn: smooth(clamp(k * 2.5)) * 1.9 }),
  flame: (k) => ({ y: smooth(k) * .5, turn: -k * .5 }),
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
  right = world.books.goal; const row = rowAt(W), ids = inRow(world), ease = 1 - Math.exp(-9 * Math.max(0, Math.min(.1, t - seen))); seen = t;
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
