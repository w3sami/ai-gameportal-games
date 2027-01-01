// tv-room: the programme of the television, and the places and sizes that its
// furniture and its enemies share
export const TAU = Math.PI * 2;

// ---- the television. Its middle is where the picture of the books is shown, 3 by 2
// tiles, so the tube is exactly that big
export const TV = { x: 10, left: 1.75, right: 2.5, top: 2.8 };
export const TUBE = { x: 10, up: 1.6, w: 3, h: 2 };

// ---- the basketball hoop on the wall, clear of the ball that goes straight up from the
// television: the middle of its rim, half its
// width, and how far down its net hangs
export const HOOP = { x: 11.5, up: 5.1, r: .78, net: .95 };

// ---- the sofa and the popcorn maker on its seat: the middle and the rim of the bowl
export const SOFA = { x: 14.2, w: 3.4, top: 2.3 }, BOWL = [15.9, 2.02];
/** The cable from the television over the arm of the sofa to the popcorn maker: [x, up]. */
export const CABLE = [[12.45, .8], [12.7, .3], [13, .1], [13.75, .1], [14, .5], [14.08, 1.55], [14.25, 1.68], [14.7, 1.68], [14.88, 1.5], [15, 1.24], [15.45, 1.24]];

// ---- the programme. There is power for one of them at a time: the television has it for
// one show, then it runs along the cable, the popcorn maker pops, and it runs back.
// A show begins with snow on the screen, then the channel comes on with what is about
// to leave it, and at OUT that comes out into the room
export const TUNED_IN = .5, OUT = 1.4, SURGE = 1, POPPING = 3.9;
export const SHOWS = ['snow', 'football', 'desert'];
/** only: 0 for all the shows in turn, else the number of the one that is always on.
 *  long: how many seconds each show lasts. Gives at(t): the show that is on or was on
 *  last, `s` seconds since it began, `end` when it stops, `next` when the next one
 *  begins; `pop` seconds since the popcorn maker got its power, negative before that;
 *  `surge` -1..1 while power is on its way: 0..1 to the popcorn maker, -1..0 back. */
export function programme(only, long) {
  const shows = SHOWS[Math.round(only) - 1] ? [SHOWS[Math.round(only) - 1]] : SHOWS, rest = SURGE * 2 + POPPING;
  const round = shows.reduce((sum, show) => sum + long[show] + rest, 0);
  return (t) => {
    let s = ((t % round) + round) % round, i = 0;
    while (i < shows.length - 1 && s >= long[shows[i]] + rest) s -= long[shows[i++]] + rest;
    const show = shows[i], end = long[show], pop = s - end - SURGE, back = pop - POPPING;
    return { show, s, end, next: t - s + end + rest, pop, surge: s < end ? null : pop < 0 ? (s - end) / SURGE : back >= 0 ? back / SURGE - 1 : null };
  };
}

// ---- the recliner: its left end, the hinge of its footrest, and its levels, [from x,
// to x, height]: the top of the back and the arm. Landing on the back makes the footrest kick
export const CHAIR = 2.7, HINGE = [5, 1.05], LEVELS = [[2.8, 3.85, 2.6], [3.05, 4.9, 1.55]];
export const KICK = .1, HELD = .6; // seconds from the landing until the footrest is out, and until it goes back in
/** How far out the footrest is, 0..1, `s` seconds after the landing. */
export const kicked = (s) => (s < 0 || s > 1 ? 0 : s < KICK ? s / KICK : s < HELD ? 1 : 1 - (s - HELD) / .4);

// ---- what a kicked ball comes down on, as he does: [from x, to x, height]
export const SHELVES = [[4.6, 7.4, 5.3], [12.9, 15.4, 5.4], [8.5, 11.5, 8], [15.9, 18.1, 8.1]];
export const TOPS = [[0, 20, 0], ...LEVELS, [TV.x - TV.left - .2, TV.x + TV.right + .2, TV.top], [14.6, 17.2, 1.2], ...SHELVES];

/** at(t, mind) with its speed worked out from where it is a moment later, and `mid`, its
 *  x in the room's tiles, which draw does not get as x. */
export const moving = (at) => (t, mind) => {
  const q = at(t, mind), now = { ...q, mid: q.x }, next = at(t + .01, mind), vx = (next.x - now.x) * 100, vy = (now.up - next.up) * 100;
  return Math.hypot(vx, vy) < 40 ? { ...now, vx, vy } : now;
};
