// sewer-east: what lurks in the sludge and the steam over it, when and where, and how they look.
// The lurkers are of the same kind as the one under the bed in the bedroom, but green
import { along } from '../motion.js';
import { eyes, line, place, poly, rect, ring, ballRow, shade } from '../props.js';
import { PIPE, REACH } from '../rooms/sewer-east-plan.js';

const TAU = Math.PI * 2, clamp = (k) => Math.max(0, Math.min(1, k)), smooth = (f) => { const k = clamp(f); return k * k * (3 - 2 * k); };
const disc = (g, c, x, y, r, n = 10, flat = 1) => poly(g, c, ...ring(n, r, .3).map((v, i) => (i % 2 ? y + v * flat : x + v)));

// ---- a lurker with its middle at `m`. It opens its eyes when he comes near and `wait` seconds later lifts a paw over
// the spot where he is. The paw trembles there for `hold` seconds, its spot already chosen, and slaps down; whoever keeps
// moving is gone by then. Then it lies spent. The mind: `seen` is when it noticed him, `hit` when the paw set
// off and `to` where it lands.
const RAISED = .45, LANDED = .6, SPENT = 1.9, AWAY = 2.4, LIFT = 1.95, // seconds into the blow, the hold left out
  HAND = .52, ARM = .27, EDGE = 1.3, REST = .28; // REST: how high the paw lies in the sludge
export const lurking = (m, wait, hold) => (mind, him, t) => {
  if (mind?.hit !== undefined && t - mind.hit < AWAY + hold) return mind;
  const far = Math.abs(him.x - m); if (far > REACH + EDGE) return undefined;
  if (mind?.seen === undefined) return { seen: t };
  if (t - mind.seen < wait || far > REACH + .4) return mind;
  return { hit: t, to: Math.max(m - REACH + .3, Math.min(m + REACH - .3, him.x)) };
};
export const pawAt = (m, hold) => (t, mind) => {
  const gone = mind?.hit === undefined ? 99 : t - mind.hit, s = gone < RAISED ? gone : Math.max(RAISED, gone - hold), shake = s <= RAISED ? smooth((gone - RAISED * .7) / .25) : 0, to = mind?.to ?? m, side = to < m ? 1 : -1;
  const root = { x: to + side * 1.25, up: .6 }, out = along(s, [[0, 0], [RAISED, .8], [LANDED, 1], [SPENT, 1], [AWAY, 0], [99, 0]]);
  const hop = along(s, [[0, 0], [RAISED * .7, LIFT * .9], [RAISED, LIFT], [LANDED, 0], [99, 0]]), strike = s > RAISED && s < LANDED + .1;
  const hand = { x: root.x + (to - root.x) * out, up: REST + .2 + hop };
  const elbow = { x: (root.x + hand.x) / 2 + side * .1, up: Math.max(root.up, hand.up) + .22 }, at = (q) => [q.x, q.up];
  return { x: 0, up: 0, m, root, elbow, hand, to, side, s, shake, out, awake: mind ? (mind.seen === undefined ? 1 : Math.min(1, (t - mind.seen) * 5)) : 0, safe: !strike, vx: strike ? -side * 6 : 0, vy: strike ? 12 : 0,
    parts: [{ ...hand, r: HAND }, ...ballRow(at(root), at(elbow), ARM), ...ballRow(at(elbow), at(hand), ARM)] };
};
const FUR = '#4fc22f', SPLASH = '#c3cf5a';
export function paw(g, s, t) {
  const { m } = s, pace = s.awake ? 5 : 1.9, breath = Math.sin(t * pace + m), swell = breath * .06;
  // a shaggy back that stands out of the sludge, heaving
  const body = (k, c) => poly(g, c, ...Array.from({ length: 17 }, (_, i) => { const a = Math.PI + i / 16 * Math.PI, r = (i % 2 ? 1 : .88) * k; return [m + Math.cos(a) * 2.05 * r, Math.sin(a) * (1.42 + swell) * r]; }).flat());
  body(1.05, '#0d2a17'); body(1, '#17512a'); body(.84, '#237a38');
  for (const [x, y] of [[-1.15, -.72], [1.1, -.78], [-.62, -1.08], [.7, -1.06]]) poly(g, '#3b9c41', m + x - .14, y, m + x, y - .17 - swell, m + x + .14, y, m + x, y + .06);
  // asleep it squints, so that its eyes are seen in the dark before it wakes
  place(g, m, -.86 - swell * .5, 2.3, () => eyes(g, [0, 0], Math.max(.28, s.awake)));
  const gape = s.awake ? .15 : .04 + Math.max(0, breath) * .05; poly(g, '#07140b', m - .42, -.55, m + .42, -.55, m + .3, -.55 + gape, m - .3, -.55 + gape);
  if (s.awake) for (const x of [-.3, -.1, .1, .3]) poly(g, '#ffffff', m + x - .08, -.55, m + x + .08, -.55, m + x, -.41);
  if (s.out <= 0) return;
  // the shadow shows where it comes down
  if (s.s < LANDED) disc(g, '#0a1f0c90', s.to, -.46, .35 + .3 * s.out, 12, .16);
  g.translate(Math.sin(t * 61) * .05 * s.shake, Math.sin(t * 47) * .03 * s.shake);
  const { root, hand, side } = s, mx = s.elbow.x, my = -s.elbow.up;
  g.lineJoin = 'round'; g.lineCap = 'round';
  line(g, shade(FUR, -.55), .56, root.x, -root.up, mx, my, hand.x, -hand.up); line(g, FUR, .36, root.x, -root.up - .05, mx, my - .05, hand.x, -hand.up - .05);
  g.lineJoin = 'miter'; g.lineCap = 'butt';
  const spent = s.s > LANDED && s.s < SPENT, tap = spent ? Math.max(0, Math.sin(t * 9)) * .06 : 0;
  place(g, hand.x, -hand.up, 1, () => {
    // seen from above the knuckles: a shaggy palm, four toes and their claws
    poly(g, shade(FUR, -.5), -.5, .1, -.56, -.2, -.38, -.28, -.34, -.5, -.1, -.44, .1, -.56, .2, -.4, .46, -.36, .44, -.14, .6, 0, .46, .24, -.4, .28); poly(g, FUR, -.46, .06, -.48, -.2, -.3, -.26, -.28, -.42, -.08, -.38, .08, -.48, .16, -.32, .34, -.28, .3, .1, -.3, .18);
    for (let i = 0; i < 4; i++) { const x = -.42 + i * .28, y = .22 - (i % 2 ? tap : 0); poly(g, '#fff4d8', x - .08, y + .1, x + .08, y + .1, x - .02, y + .28); disc(g, shade(FUR, -.15), x, y, .17, 8); disc(g, shade(FUR, .35), x - .04, y - .05, .08, 7); }
  }, s.s < LANDED ? side * (hand.up - REST) * .25 - side * .12 : 0, side);
  // the sludge splashes to both sides
  if (s.s > LANDED && s.s < LANDED + .4) { const k = (s.s - LANDED) / .4; for (const d of [-1, 1]) for (const i of [0, 1, 2, 3]) disc(g, i % 2 ? SPLASH : '#8ea332', hand.x + d * (.45 + k * (.4 + i * .25)), -.4 - Math.sin(k * Math.PI) * (1.1 - i * .22), .15 * (1 - k) + .03, 7); }
}

// ---- the nozzles of the pipe. Each trembles and dribbles for WARN seconds, then blows steam straight down to the
// sludge. n: which one from the left; cycle: seconds from blow to blow; blow: how long it lasts.
const WARN = .8, MOUTH = PIPE.up - PIPE.thick - .75, LOW = .35, CONE = [.5, .8, 1.06];
export const steamAt = (x, n, cycle, blow) => (t) => {
  const since = (t + n % 2 * cycle / 2) % cycle, left = cycle - since, on = since < blow;
  const power = on ? Math.min(clamp(since / .16), clamp((blow - since) / .22)) : 0, tall = Math.max(.1, (MOUTH - LOW) * power);
  return { x, up: MOUTH, power, warn: left < WARN ? 1 - left / WARN : 0, safe: power < .5, vx: 0, vy: on ? 9 : 0, // wider and wider down to the sludge, and the hot nozzle itself
    parts: [...CONE.map((w, i) => ({ x, up: MOUTH - tall * (i + 1) / 3, w, h: tall / 3 })), { x, up: MOUTH - tall - .25, w: CONE[2], h: .3 }, { x, up: MOUTH + .36, r: .41 }] };
};
const puff = (g, x, y, r, a, turn) => { g.globalAlpha = clamp(a); disc(g, '#a9c6d6', x, y, r, 8); disc(g, '#ffffff', x - r * .12 + Math.sin(turn) * r * .05, y - r * .16, r * .76, 8); };
export function nozzle(g, h, t) {
  const { warn, power } = h, all = g.globalAlpha, long = (MOUTH - LOW) * power;
  if (power > 0) {
    g.globalAlpha = all * .8 * power; poly(g, '#e4f3fb', -.12, 0, .12, 0, .4, long, -.4, long);
    for (let i = 0; i < 14; i++) { const f = (t * 2.2 + i / 14) % 1; puff(g, Math.sin(i * 2.4 + t * 3) * .24 * f, f * long, .13 + f * .3, all * (.95 - f * f * .5) * power, i + t * 2); }
    // it spreads where it meets the sludge
    if (power > .8) for (let i = 0; i < 6; i++) { const f = (t * 1.7 + i / 6) % 1, d = i % 2 ? 1 : -1; puff(g, d * (.2 + f * .6), long - f * .25, .2 * (1 - f) + .05, all * (.7 - f * .7), i); }
  }
  if (warn > 0) for (let i = 0; i < 4; i++) { const f = (t * 2.6 + i / 4) % 1; puff(g, Math.sin(i * 4) * .1, f * .6, .07 + f * .1, all * (.9 - f * .8) * Math.min(1, warn * 3), i); }
  g.globalAlpha = all;
  const brass = '#e9a92f', dark = shade(brass, -.45), lit = shade(brass, .45), hot = Math.max(warn, power);
  g.translate(Math.sin(t * 64) * .035 * hot, 0);
  // a neck, a round belly with the face and a mouth that opens downwards
  rect(g, dark, -.15, -.85, .3, .3); rect(g, dark, -.26, -.8, .52, .13); rect(g, lit, -.26, -.8, .34, .05);
  const swell = 1 + warn * .14 + power * .06; g.save(); g.translate(0, -.36); g.scale(swell, swell);
  disc(g, dark, 0, 0, .39, 8); disc(g, brass, -.03, -.03, .33, 8); poly(g, lit, -.26, -.14, -.1, -.31, .06, -.31, -.12, -.12);
  place(g, 0, 0, 1.25, () => eyes(g, [0, 0], .45 + .55 * hot)); g.restore();
  poly(g, dark, -.15, -.08, .15, -.08, .24, .08, -.24, .08); poly(g, brass, -.15, -.08, .02, -.08, .04, .03, -.2, .03);
}
