// Behind the scenes: an opening in a room's wall through which he goes behind the wall. Up
// in the opening takes him there: he walks by himself to its edge, where half of him is
// covered, and from there he is the player's again. Further in he is out of sight. In the opening he is still
// behind, up to its other side, whose wall he never goes behind; he comes out by walking that way from its middle on. There he does not jump, and nothing in the room touches him. No DOM.
import { BACKS } from './registry.js';
import { attempt } from './guard.js';

const WALK = 4, HALF = .5; // WALK: tiles a second by himself; HALF: half of his width, the hair and a step included
// may he go in or come out at time t? One without `open`, or asked without a time, is always open
const isOpen = (b, t) => !b.open || t === undefined || !!attempt(b, `${b.file}: behind ${b.name}`, () => b.open(t));
/** The opening he stands in and could go through at time t, if any. */
export const openingAt = (p, t) => (p.behind || p.ladder || !p.ground ? undefined : BACKS.find((b) => p.x > b.x && p.x < b.x + b.w && Math.abs(p.y - b.y) < .1 && isOpen(b, t)));

/** Takes him in with up, and moves him there. Tells whether he is behind, so that nothing else is to move him.
 *  `T` are the speeds of js/player.js. */
export function stepBehind(p, input, T, dt, t) {
  const up = input.y < -.5, pressed = up && !p.upHeld; p.upHeld = up;
  if (pressed) { const b = openingAt(p, t); if (b) Object.assign(p, { behind: b, led: true }); }
  if (!p.behind) return false;
  // the room may have been put together anew
  const b = BACKS.includes(p.behind) ? p.behind : BACKS.find((q) => q.file === p.behind.file && q.name === p.behind.name);
  p.behind = b ?? null; if (!b) return false;
  const way = Math.sign(b.from - b.walk), middle = b.x + b.w / 2, last = way < 0 ? b.x + b.w - HALF : b.x + HALF; // way: the one that leads deeper in; last: as far out as he gets
  Object.assign(p, { y: b.y, vy: 0, ground: true, thin: false, crouch: false, buffer: 0, coyote: 0, against: [] });
  if (p.led) {
    const left = b.walk - p.x; p.vx = Math.sign(left) * WALK; p.face = Math.sign(left) || p.face;
    if (Math.abs(left) <= WALK * dt) { p.x = b.walk; p.vx = 0; p.led = false; } else p.x += p.vx * dt;
    return true;
  }
  if (input.x) p.face = Math.sign(input.x);
  const more = T.accel * dt; p.vx += Math.max(-more, Math.min(more, input.x * T.run - p.vx)); p.x += p.vx * dt;
  if ((p.x - b.from) * way > 0) { p.x = b.from; p.vx = 0; }
  if ((p.x - last) * way < 0) { p.x = last; p.vx = 0; }
  if (input.x * way < 0 && (p.x - middle) * way <= 0 && isOpen(b, t)) p.behind = null;
  return true;
}
