// Lying down: at a place that a room has made for it (kit.js, lie) down lays him on his back, and there he stays
// until he is told to move. No DOM.
import { RESTS } from './registry.js';

const SHIFT = 5; // tiles a second: how fast he settles to the middle of the place
/** The place he stands at where down lays him, if any. A soft level may have given way under him. */
export const restAt = (p) => (p.ground && !p.ladder && !p.behind && !p.lying ? RESTS.find((q) => Math.abs(p.x - q.x) < q.w / 2 && Math.abs(p.y - (p.sunk ?? 0) - q.y) < .1) : undefined);

/** One step of lying down, lying and getting up. True while he lies: then nothing else moves him. `p.lying` is
 *  { name, file, x, head, free }; `free` once the keys he came with are up, so that the next one gets him up. */
export function stepRest(p, input, dt) {
  const down = input.y > .5, pressed = down && !p.downHeld; p.downHeld = down;
  if (!p.lying) {
    const q = pressed && !input.jump && restAt(p); if (!q) return false;
    p.lying = { name: q.name, file: q.file, x: q.x, head: q.head, free: false };
  }
  const moves = Math.abs(input.x) > .05 || input.y < -.5 || input.jump;
  if (!moves) p.lying = p.lying.free ? p.lying : { ...p.lying, free: true };
  else if (p.lying.free) { p.lying = null; p.buffer = 0; p.vx = p.vy = 0; if (input.x) p.face = Math.sign(input.x); return true; }
  Object.assign(p, { face: -p.lying.head, vx: 0, vy: 0, crouch: false, buffer: 0, coyote: 0 });
  p.x += Math.max(-SHIFT * dt, Math.min(SHIFT * dt, p.lying.x - p.x));
  return true;
}
