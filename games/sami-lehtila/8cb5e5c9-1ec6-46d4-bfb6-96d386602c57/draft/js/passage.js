// The secret passage: a ladder behind the walls, from the library up to the loft in the attic (house.js,
// PASSAGE). It is seen, and he on it, only in its openings. Up or down in one takes him in, and at
// the next one he is out again. Behind the walls nothing touches him. The bookcase
// before the lowest one is opened by the library's puzzle, or by him as he comes down behind it. No DOM.
import { PASSAGE, SHUTS } from './level.js';
import { roomOf } from './danger.js';
import { attempt } from './guard.js';

const FASTER = 1.5; // than on other ladders: most of it is out of sight
const usable = (d, world) => !d.shut || world.open.has(d.shut);
/** The ways he could go in the opening he stands in: -1 for up, 1 for down. */
export function waysIn(p, world) {
  const d = p.ground && !p.ladder && !p.behind && Math.abs(p.x - PASSAGE.x) < .6 && PASSAGE.doors.find((q) => Math.abs(p.y - q.y) < .1);
  const r = d && SHUTS.length && roomOf(p), q = r && SHUTS.find((o) => o.file === r.file);
  if (q && attempt(q, `${q.file}: shutPassage`, () => q.shut(p.minds[q.mind]))) return [];
  return d && usable(d, world) ? [d.y > PASSAGE.top && -1, d.y < PASSAGE.bottom && 1].filter(Boolean) : [];
}
/** Takes him in and moves him there. Tells whether he is in it, so that nothing else is to move him. */
export function stepPassage(p, input, climb, world, dt) {
  const press = Math.abs(input.y) > .5, fresh = press && !p.pressed; p.pressed = press;
  if (p.behind !== PASSAGE) {
    if (!fresh || !waysIn(p, world).includes(Math.sign(input.y))) return false;
    Object.assign(p, { behind: PASSAGE, ladder: PASSAGE });
  }
  const was = p.y;
  Object.assign(p, { x: PASSAGE.x, vx: 0, vy: 0, ground: false, thin: false, crouch: false, buffer: 0, coyote: 0, against: [] });
  p.y += (Math.abs(input.y) > .3 ? input.y : 0) * climb * FASTER * dt;
  const d = PASSAGE.doors.find((q) => was !== q.y && (was - q.y) * (p.y - q.y) <= 0);
  if (d) {
    Object.assign(p, { y: d.y, behind: null, ladder: null, ground: true });
    if (!usable(d, world)) { world.open.add(d.shut); world.onPassage?.(); }
  }
  return true;
}
