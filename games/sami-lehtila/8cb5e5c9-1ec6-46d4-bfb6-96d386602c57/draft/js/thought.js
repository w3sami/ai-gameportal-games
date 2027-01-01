// A thought beside his head: what he would need here, as a picture and without words.
import { icon } from './carried.js';
import { FLOORS, MIDDLE, ROOM, roofTop } from './house.js';
import { otherSide } from './doors.js';
import { key } from './hints.js';
import { place } from './paint.js';
import { bookPicture } from './control.js';

const GROW = .25, STAYS = 1; // seconds to come up; how long it stays when he is off the gate
const WHY = 'why', SIDE = 'other side'; // what he thinks of besides the things he finds
/** He is at a shut gate: he thinks of the thing that opens it, of its other side when the bolt is there,
 *  and at the thick smoke of where it comes from. */
export function wonder(world, gate, t) {
  if (world.thought?.gate === gate.id) { world.thought.last = t; return; }
  world.thought = { id: gate.look ? WHY : gate.item ?? SIDE, from: gate.from, gate: gate.id, at: t, last: t };
}
/** On the ladder down to the sludge without wellingtons he thinks of them. Call before stepThought. */
export function dread(world, p, t) {
  if (p.ladder?.bottom !== FLOORS.sewer || p.y < 1 || world.items.has('boots')) return;
  wonder(world, { id: 'sludge', item: 'boots' }, t); world.thought.last = t;
}
const BESIDE = 2.8; // tiles from the middle of the chimney
/** Does he stand on the roof beside the chimney of the thick smoke, or on it? There up shows where the smoke comes from (hearth-scene.js). */
export const asksWhy = (p, items) => p.ground && !items.has('fireOut') && Math.abs(p.x - MIDDLE) < BESIDE && p.y < roofTop(p.x) + .3;
/** He wonders at the smoke there: the up key and a question mark. Call before stepThought. */
export function puzzle(world, p, t) { if (asksWhy(p, world.items)) { wonder(world, { id: WHY, item: WHY }, t); world.thought.last = t; } }
/** Call after every step. */
export function stepThought(world, p, t) {
  const q = world.thought; if (!q) return;
  if (world.open.has(q.gate) || world.items.has(q.id === WHY ? 'fireOut' : q.id)) world.thought = null; else if (p.against?.includes(q.gate)) q.last = t; else if (t - q.last > STAYS) world.thought = null;
}
const PUFFS = [[-.85, .1, .5], [-.45, -.4, .55], [.2, -.5, .6], [.8, -.2, .55], [.75, .3, .5], [.15, .5, .55], [-.5, .45, .5], [0, 0, .8]];
/** The empty bubble, `k` 0..1 of its size and `wide` times as wide as it is for one thing. x, y is the crown of his head and S a tile, in
 *  pixels. Returns the middle of it and its measure, [cx, cy, u]. One that `creeps` comes from his head: the small dot, the larger one, and
 *  from that the cloud, which grows as it goes to its place. What is in it is then to be as large as the fourth, 0..1. */
export function bubble(g, x, y, S, W, t, k, wide = 1, creeps = false) {
  const u = Math.max(S, 26), side = x + u * (2 + 1.4 * wide) > W ? -1 : 1;
  const dots = [[.55, -.05, .1], [.85, -.4, .17]], there = [x + side * u * (.9 + wide), Math.max(u * 1.35, y - u * 1.35) + Math.sin(t * 2) * u * .05];
  const part = (from, to) => { const q = creeps ? Math.max(0, Math.min(1, (k - from) / (to - from))) : 1; return q * q * (3 - 2 * q); }, sizes = creeps ? [part(0, .2), part(.18, .42)] : [1, 1];
  const way = part(.4, 1), cx = x + side * u * .85 + (there[0] - x - side * u * .85) * way, cy = y - u * .4 + (there[1] - y + u * .4) * way; if (creeps) k = way;
  for (const [color, more] of [['#1a1d2c', .07], ['#f7f8ff', 0]]) {
    g.fillStyle = color;
    dots.forEach(([dx, dy, r], i) => { if (creeps ? sizes[i] : k * 3 > i) { g.beginPath(); g.arc(x + side * dx * u, y + dy * u, (r + more) * u * sizes[i], 0, 7); g.fill(); } });
    if (k > 0) for (const [dx, dy, r] of PUFFS) { g.beginPath(); g.ellipse(cx + dx * u * k * wide, cy + dy * u * k, (r + more) * u * k * (wide > 1 ? 1.15 : 1), (r + more) * u * k, 0, 0, 7); g.fill(); }
    if (wide > 1) g.fillRect(cx - u * k * wide, cy - u * k * .75, u * k * wide * 2, u * k * 1.4);
  }
  return [cx, cy, u, k];
}
export function drawThought(g, { id, at, last, from }, x, y, S, W, t) {
  const k = Math.min(1, (t - at) / GROW), gone = Math.max(0, Math.min(1, (t - last - STAYS + GROW) / GROW));
  g.save(); g.globalAlpha = 1 - gone; const [cx, cy, u] = bubble(g, x, y, S, W, t, k);
  if (k === 1 && id === WHY) {
    place(g, cx - u * .5, cy, u * .8, () => key(g, -1, t));
    g.fillStyle = '#1a1d2c'; g.font = `800 ${Math.round(u * 1.25)}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', cx + u * .48, cy + u * .04);
  } else if (k === 1 && id === SIDE) place(g, cx, cy, u * 1.05, () => otherSide(g), from === 't' ? Math.PI / 2 : from === 'b' ? -Math.PI / 2 : 0, from === 'r' ? -1 : 1);
  else if (k === 1) icon(g, id, cx, cy, u * 1.25, t, 1);
  g.restore();
}

// ---- the picture of the books. He thinks of it as the television shows it, and then it goes to the row (carried.js). In the library the
// thought is with him until the passage opens
const TOLD = .9, KEEPS = 4.6, WIDE = 1.45; // seconds: from the picture on the television to the thought, and to the row
/** The television has just shown it. */
export function tell(world, t) { world.told = { at: t }; world.recall = null; }
const inLibrary = (p) => p.x > 6 * ROOM && p.x < 7 * ROOM && p.y <= FLOORS.first && p.y > FLOORS.second;
/** Call after every step. */
export function stepRecall(world, p, t) {
  const q = world.told;
  if (q && !q.gone && t - q.at > KEEPS) { q.gone = true; world.recall = null; world.flights.push({ id: 'code', x: p.x + 1.9 + WIDE / 2, y: p.y - 2.9, at: t }); }
  const on = world.items.has('code') && !world.open.has('passage') && !p.behind && (q && !q.gone ? t - q.at > TOLD : inLibrary(p) && !world.flights.some((f) => f.id === 'code'));
  if (on) world.recall = { at: world.recall?.last === undefined ? world.recall?.at ?? t : t }; else if (world.recall && world.recall.last === undefined) world.recall.last = t; else if (world.recall && t - world.recall.last > GROW) world.recall = null;
}
/** Any other thought comes before it. */
export function drawRecall(g, world, x, y, S, W, t) {
  const q = world.recall; if (!q) return;
  const k = Math.min(1, (t - q.at) / GROW) * (q.last === undefined ? 1 : Math.max(0, 1 - (t - q.last) / GROW)); if (k <= 0) return;
  g.save(); const [cx, cy, u] = bubble(g, x, y, S, W, t, k, WIDE); place(g, cx, cy, u * .82 * k, () => bookPicture(g, world.books.goal)); g.restore();
}
