// The lid of the hatch over the ladder from the attic to the roof, level with the tiles while it is shut. The gate 'lid-attic'
// (house.js, doors.js) is what bars the way, and byhand.js opens it. No DOM.
import { SKYLIGHT, roofTop } from './house.js';
import { rect } from './paint.js';

const HALF = .56, LEAN = 1.95; // tiles: half of the lid; radians that it turns, a little past upright
const SLANT = Math.atan(roofTop(SKYLIGHT + .5) - roofTop(SKYLIGHT - .5));

/** The lid, 0,0 on the roof in the middle of the hole. k: how far it is open. side: the way it turns, 1 with its hinge at the upper edge. */
export function hatchLid(g, k, side) {
  const long = HALF * 2, turn = LEAN * k * k * (3 - 2 * k);
  g.save(); g.rotate(SLANT); g.scale(side, 1); g.translate(HALF, .02); g.rotate(turn);
  rect(g, '#4a2c1c', -long, -.05, long, .2); rect(g, '#8a5a38', -long, -.05, long, .13); rect(g, '#b98055', -long, -.05, long, .04);
  for (const at of [.26, .74]) rect(g, '#59636e', -long * at - .05, -.07, .1, .23); // iron straps
  rect(g, '#2b3038', -long + .08, -.12, .16, .07); // the handle
  g.restore();
  g.save(); g.rotate(SLANT); g.scale(side, 1); rect(g, '#2b3038', HALF - .07, -.09, .16, .2); rect(g, '#8d99a5', HALF - .07, -.09, .16, .06); g.restore();
}
