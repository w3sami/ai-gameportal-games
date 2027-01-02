// A deed he does with what is in his hand (items.js, `byHand`): he steps before the place, bends down
// to it, and the thing does its work as it touches. Meanwhile he is not steered and nothing hurts him.
// A lock in the floor (doors.js, `byHand`) he opens the same way: down beside it, crouching, once he has its key, and the lid of a manhole or of the roof's hatch without one.
// Any other lock he opens with its key as he touches it (`unlock`): a door standing before it with his arm out, a hatch over
// a ladder reaching up from its rungs. `p.reaching` tells hero.js how: 'down', 'ahead' or 'up'; at a lid he only crouches, his hand on the ground. `world.deed` has the one going on. No DOM.
import { GATES, overLid } from './house.js';
import { HALF } from './player.js';
import { emit } from './events.js';

const STAND = .8, STEP = 5; // tiles: how far from the place he stands; tiles a second on his way there
export const AFTER = .5; // seconds after it during which nothing hurts him yet
const BEND = .45, RISE = .3; // seconds: down to the place, and up again
const CLICK = .22, TURN = .38, UNLOCK = .8; // seconds after he has reached out: the key begins to turn, how long it does, the lock opens
const BEFORE = .95, KEYHOLE = .16; // tiles: how far from a door's lock he stands; how far below the middle of a lock its keyhole is

/** Is he where the deed `it` can be begun: on its floor? */
export const mayBegin = (it, p) => p.ground && !p.ladder && !p.behind && Math.abs(p.y - it.y) < .05;
export function begin(world, p, it) {
  const side = p.x < it.x - .05 ? 1 : p.x > it.x + .05 ? -1 : p.face;
  world.deed = { id: it.id, x: it.x + it.spotAt[0] - side * STAND, side, age: 0, touched: false };
}
/** The lock that down opens where he stands: he has its key, if it asks for one, and is on it or right beside it. */
export const lockAt = (p, world) => (world.deed || !p.ground || p.ladder || p.behind ? undefined : GATES.find((q) => q.byHand && !world.open.has(q.id) && (!q.item || world.items.has(q.item)) && Math.abs(p.y - overLid(q, p.x)) < .05 && p.x + HALF + .15 > q.x && p.x - HALF - .15 < q.x + q.w));
export function unlock(world, p, q) {
  const x = q.x + q.w / 2; begin(world, p, { id: q.id, x, spotAt: [0] });
  const d = world.deed, how = p.ladder ? 'up' : q.w < q.h ? 'ahead' : 'down';
  Object.assign(d, { gate: q, how, hole: { x, y: q.y + q.h / 2 + KEYHOLE } });
  if (how === 'up') d.x = p.x; else if (how === 'ahead') d.x = x - d.side * BEFORE;
}
/** May he use the key of a lock he touches: with his feet on something and his hands free for it? */
export const mayUnlock = (p, world) => !world.deed && !p.behind && !p.rope && (p.ground || !!p.ladder);
/** How far the key in his hand has turned, 0..1, or null when he has none in a lock. */
export const keyTurn = (d) => (d?.gate?.item && !d.touched ? Math.max(0, Math.min(1, (d.age - CLICK) / TURN)) : null);
export function stop(world, p) { world.deed = null; p.reaching = false; }
/** Goes on with the deed. Returns its id at the moment it is done. */
export function goOn(world, p, dt) {
  const d = world.deed, left = d.x - p.x;
  p.crouch = false; p.vy = 0; p.ground = d.how !== 'up';
  if (d.gate?.onRoof && p.ground) p.y = overLid(d.gate, p.x);
  if (Math.abs(left) > .02 && !d.age) { const by = Math.min(Math.abs(left), STEP * dt); p.x += Math.sign(left) * by; if (d.gate?.onRoof && p.ground) p.y = overLid(d.gate, p.x); p.vx = Math.sign(left) * STEP; p.face = Math.sign(left); return null; }
  p.vx = 0; p.face = d.side; d.age += dt; p.reaching = !d.touched && !(d.gate?.lid && d.how === 'down') && (d.how ?? 'down'); p.crouch = d.how === 'down' && !d.touched;
  if (d.gate && !d.clicked && d.age >= CLICK) { d.clicked = true; if (d.gate.item) emit('unlock', { id: d.id, x: d.gate.x, y: d.gate.y }); }
  const done = d.gate ? UNLOCK : BEND;
  if (!d.touched) { if (d.age < done) return null; d.touched = true; return d.id; }
  if (d.age >= done + RISE) stop(world, p);
  return null;
}
