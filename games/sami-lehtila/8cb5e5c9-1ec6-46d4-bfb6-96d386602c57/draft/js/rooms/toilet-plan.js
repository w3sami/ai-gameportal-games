// toilet: sizes, places and small helpers that its furniture and its enemies share
import { poly, rect, shade } from '../props.js';

export const TAU = Math.PI * 2;
export const CHINA = '#dfe6e4';
export const WOOD = '#8f5230';

// ---- the pots and the pipe. The duck goes round them in ORDER: it swells the
// pipe on its way, peeks from under the lid and shoots up on a jet of water.
export const POTS = [7.4, 10, 12.6];
const ORDER = [0, 2, 1];
export const RIM = 1.15;
export const TANK = 3.9;
export const PIPE = 6.7;
const SWIM = 1.5;
const PEEK = .65;
const JET = 1.05;
const TURN = SWIM + PEEK + JET;
export function duckAt(t) {
  const n = Math.floor(t / TURN), at = t - n * TURN, pot = ORDER[n % 3], from = POTS[ORDER[(n + 2) % 3]], to = POTS[pot];
  if (at >= SWIM) {
    const f = at - SWIM - PEEK;
    return f < 0 ? { phase: 'peek', pot, x: to, up: RIM, k: 1 + f / PEEK } : { phase: 'jet', pot, x: to, up: RIM, k: Math.min(1, f / .14, (JET - f) / .22), f };
  }
  const rise = PIPE - .2 - RIM, across = Math.abs(to - from), d = at / SWIM * (rise * 2 + across);
  if (d < rise) return { phase: 'swim', pot, x: from, up: RIM + d };
  if (d < rise + across) return { phase: 'swim', pot, x: from + Math.sign(to - from) * (d - rise), up: PIPE - .2, flat: true };
  return { phase: 'swim', pot, x: to, up: PIPE - .2 - (d - rise - across) };
}
export function lid(g, lift, tilt) {
  g.save(); g.translate(-.5, -lift); g.rotate(-tilt);
  poly(g, shade(WOOD, -.25), 0, 0, .04, -.12, .96, -.12, 1, 0); poly(g, shade(WOOD, .25), .02, -.07, .06, -.13, .94, -.13, .98, -.07);
  g.restore();
}
// faces us; the seat and the lid are what one stands on
export function pot(g, { n }, t) {
  g.translate(.65, 0);
  poly(g, shade(CHINA, -.38), -.4, 0, -.34, -.1, .34, -.1, .4, 0);
  poly(g, shade(CHINA, -.24), -.32, -.08, -.22, -.44, -.5, -.72, -.54, -1, .54, -1, .5, -.72, .22, -.44, .32, -.08);
  poly(g, CHINA, -.32, -.08, -.22, -.44, -.5, -.72, -.54, -1, .12, -1, .06, -.7, -.04, -.44, -.04, -.08);
  poly(g, shade(CHINA, .55), -.46, -.92, -.42, -.72, -.3, -.6, -.34, -.92);
  for (const x of [-.2, 0, .2]) { poly(g, '#6f8fb5', x, -.88, x + .07, -.8, x, -.72, x - .07, -.8); }
  rect(g, shade(WOOD, -.1), -.56, -1.04, 1.12, .09); rect(g, shade(WOOD, .3), -.56, -1.04, 1.12, .03);
  const d = duckAt(t);
  if (d.pot !== n || d.phase === 'swim') lid(g, 1.04, 0);
}

// ---- the brush: hangs by its handle from the ceiling and swings over the pipe
export const HOOK = [10, 11.2];

// ---- the paper: a roll that drops like a yo-yo and winds itself up again
export const REEL = { x: 5.75, top: 10, low: .55 };
