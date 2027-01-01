// nursery: what moves there, when and where, and how it looks
import { along } from '../motion.js';
import { eyes, line, place, poly, rect, shade } from '../props.js';
import { BED, BOX, FIGURES, LEDGE, RAILS, TAU, TOWER, TUNNEL, block, disc, slab } from '../rooms/nursery-plan.js';

// ---- the little train. A signal on the tunnel blinks for SIGNAL seconds, the train
// runs over the floor to the right, and after the same warning over the shelf to the left
const CAR = 1, CARS = 3, SIGNAL = 1, TALL = .85;
// what of a car is solid: from, to and how high, ahead being positive; the engine's boiler, cab and chimney, and a wagon with its block
const ENGINE = [[-.5, .5, .76], [-.52, -.05, 1.06], [.17, .39, 1]], WAGON = [[-.45, .45, .61], [-.24, .24, .96]];
export const trainAt = (speed, pause) => (t) => {
  const run = (RAILS.to - RAILS.from + CAR * CARS) / speed, half = pause + SIGNAL + run;
  const round = t % (half * 2), onShelf = round >= half, s = round % half - pause, up = onShelf ? RAILS.shelf : 0, dir = onShelf ? -1 : 1;
  const start = onShelf ? RAILS.to : RAILS.from, front = Math.max(0, s - SIGNAL) * speed;
  const cars = Array.from({ length: CARS }, (_, i) => start + dir * (front - (i + .5) * CAR)); // their middles
  const seen = (a, b) => [Math.max(RAILS.from, a), Math.min(RAILS.to, b)], out = cars.some((x) => { const [a, b] = seen(x - CAR / 2, x + CAR / 2); return b - a > .3; });
  const parts = cars.flatMap((x, i) => (i ? WAGON : ENGINE).map(([p, q, h]) => [...seen(...(dir > 0 ? [x + p, x + q] : [x - q, x - p])), h])).filter(([a, b]) => b - a > .1).map(([a, b, h]) => ({ x: (a + b) / 2, up, w: b - a, h }));
  return { x: 0, up: 0, level: up, dir, start, cars, safe: !out, vx: out ? dir * speed : 0, vy: 0, signal: s > 0 && !out, parts: out ? parts : [{ x: start, up, w: .4, h: TALL }] };
};
const wheel = (g, x, r, turn) => { disc(g, '#2b2f3f', x, -r, r); for (const a of [0, TAU / 4]) line(g, '#ffd24a', .04, x - Math.cos(turn + a) * r * .7, -r - Math.sin(turn + a) * r * .7, x + Math.cos(turn + a) * r * .7, -r + Math.sin(turn + a) * r * .7); };
function engine(g, turn, t) {
  poly(g, '#ffce4a', .4, -.18, .6, -.04, .4, -.04);
  slab(g, '#2467d8', -.45, -.42, .92, .26, .05);
  slab(g, '#e8323f', -.15, -.7, .6, .42, .06); rect(g, '#ffce4a', .12, -.7, .06, .42);
  slab(g, '#e8323f', -.46, -.92, .36, .62, .05); rect(g, '#bfe9ff', -.38, -.82, .2, .2); slab(g, '#2467d8', -.52, -1, .48, .11, .03);
  poly(g, '#2b2f3f', .2, -.7, .16, -.95, .4, -.95, .36, -.7);
  for (let i = 0; i < 3; i++) { const a = (t * 1.8 + i / 3) % 1; disc(g, `#ffffff${Math.round((1 - a) * 190).toString(16).padStart(2, '0')}`, .28 - a * .9, -1.02 - a * .45, .07 + a * .13, 7); }
  for (const x of [-.28, .02, .3]) wheel(g, x, .14, turn);
  place(g, .24, -.46, 1.15, () => eyes(g, [0, 0], 1));
}
function wagon(g, c, figure, turn) {
  line(g, '#2b2f3f', .07, .4, -.2, .6, -.2);
  place(g, 0, -.68, 1, () => block(g, shade(c, .15), .42, figure), .12);
  poly(g, c, -.44, -.55, .44, -.55, .38, -.15, -.38, -.15); poly(g, shade(c, .4), -.44, -.55, .44, -.55, .42, -.47, -.42, -.47); poly(g, shade(c, -.25), .44, -.55, .38, -.15, .26, -.15, .32, -.55);
  for (const x of [-.24, .24]) wheel(g, x, .14, turn);
}
export function train(g, s, t) {
  const y = -s.level;
  if (s.signal) { // the lamp on top of the tunnel that it will come out of
    const lit = Math.floor(t * 7) % 2; rect(g, '#2b2f3f', s.start - .035, y - TUNNEL.high - .35, .07, .35);
    disc(g, lit ? '#ff3b3b' : '#7a2430', s.start, y - TUNNEL.high - .42, .17); if (lit) disc(g, '#ffd0c0', s.start - .04, y - TUNNEL.high - .46, .06);
    return;
  }
  if (s.safe) return;
  g.save(); g.beginPath(); g.rect(RAILS.from, y - 2, RAILS.to - RAILS.from, 2.1); g.clip();
  s.cars.forEach((x, i) => place(g, x, y - .06 - Math.abs(Math.sin(x * 5 + i)) * .025, 1, () => { if (i) wagon(g, ['', '#35b45a', '#ff9a2e'][i], FIGURES[i], x * 6 * s.dir); else engine(g, x * 6 * s.dir, t); }, 0, s.dir));
  g.restore();
}

// ---- the jack-in-the-box. The lid rattles when he is within NOTICE and it springs at
// him when he is within STRIKE; then it lies limp on the floor, and that is the time to get
// by. The mind: `hit` is when it sprang, `side` where it comes down.
const NOTICE = 4.2, STRIKE = 1.9, LOW = 2.3, RAISED = .4, LANDED = .56, BACK = .6, REACH = 1.75, HEAD = .45;
// what of the head hurts, before it turns: the face, the ears and the cap; to the side, up from its middle, radius
const FACE = [[0, 0, .43], [-.45, .13, .18], [.45, .13, .18], [-.02, .42, .24], [.08, .64, .13]];
export const startled = (limp) => (mind, him, t) => {
  const d = him.x - BOX.x, side = d < 0 ? -1 : 1, low = him.up > -.5 && him.up < LOW;
  if (mind?.side) {
    if (t - mind.hit < RAISED) return side === mind.side ? mind : { ...mind, side };
    if (t - mind.hit < LANDED + limp + BACK) return mind;
  }
  if (low && Math.abs(d) < STRIKE) return { hit: t, side };
  return low && Math.abs(d) < NOTICE ? (mind && !mind.side ? mind : { seen: t }) : undefined;
};
export const jackAt = (limp) => (t, mind) => {
  const side = mind?.side ?? 1, s = mind?.side ? t - mind.hit : 99, up = LANDED + limp, done = up + BACK, out = s < done;
  const lean = along(s, [[0, 0], [RAISED * .6, 0], [RAISED, -.12], [LANDED, 1], [up, 1], [done, 0], [99, 0]]);
  const long = along(s, [[0, 0], [.16, 1.1], [RAISED, 1], [LANDED, 1], [up, 1], [done, 0], [99, 0]]);
  const x = BOX.x + side * lean * REACH, top = BOX.high - .35 + long * 1.75, floor = HEAD - .03;
  const head = top + (floor - top) * Math.max(0, lean) ** 2, bounce = s > LANDED ? Math.abs(Math.sin((s - LANDED) * 12)) * .3 * Math.max(0, 1 - (s - LANDED) / .5) * lean : 0;
  const strike = s > RAISED - .05 && s < LANDED + .08, q = { x, up: head + bounce }, turn = side * lean * 1.1;
  return {
    ...q, head: q, side, lean, long, out, limp: s > LANDED && s < up, awake: mind ? Math.min(1, (t - (mind.seen ?? -9)) * 5) : 0, safe: !strike,
    vx: strike ? side * 11 : 0, vy: strike ? 9 : 0,
    parts: [...FACE.map(([u, v, r]) => ({ x: q.x + u * Math.cos(turn) + v * Math.sin(turn), up: q.up + v * Math.cos(turn) - u * Math.sin(turn), r })), ...[.1, .2, .3, .4, .5, .6, .7, .8, .88].map((f) => ({ ...onSpring(q, side * lean, f), r: .25 }))],
  };
};
/** A point of the spring, f of the way from the box to the head; it bends over the edge. */
function onSpring(head, lean, f) {
  const from = [BOX.x, BOX.high - .1], over = [BOX.x + lean * .75, Math.max(from[1], head.up) + Math.abs(lean) * 1], a = (1 - f) ** 2, b = 2 * f * (1 - f), c = f * f;
  return { x: from[0] * a + over[0] * b + head.x * c, up: from[1] * a + over[1] * b + head.up * c };
}
export function jack(g, s, t) {
  const { head } = s; g.translate(-head.x, head.up); // from here on in the room's own tiles
  const rattle = !s.out && s.awake ? s.awake : 0, { x: bx, half, high } = BOX, shake = rattle * Math.sin(t * 55) * .035;
  const lid = s.out ? 1.95 : rattle * (.16 + Math.abs(Math.sin(t * 19)) * .16);
  place(g, bx - half, -high, 1, () => { slab(g, '#e8323f', -.05, -.14, half * 2 + .1, .15, .04); }, -lid);
  if (s.out) {
    const n = 26, pts = []; g.lineJoin = 'round';
    for (let i = 0; i <= n; i++) { const f = i / n, a = onSpring(head, s.side * s.lean, Math.max(0, f - .01)), b = onSpring(head, s.side * s.lean, Math.min(1, f + .01)), l = Math.hypot(b.x - a.x, b.up - a.up) || 1, d = (i % 2 ? .24 : -.24), q = onSpring(head, s.side * s.lean, f); pts.push(q.x + (b.up - a.up) / l * d, -q.up + (b.x - a.x) / l * d); }
    line(g, '#5d6f86', .11, ...pts); line(g, '#dbe8f4', .05, ...pts);
    place(g, head.x, -head.up, 1, () => {
      poly(g, '#8a3fd0', -.5, .3, -.25, .16, 0, .34, .25, .16, .5, .3, .3, .5, 0, .42, -.3, .5); poly(g, '#ffce4a', -.25, .16, 0, .34, .25, .16, .12, .1, -.12, .1);
      disc(g, '#ffe3cc', 0, 0, .43, 12); poly(g, '#f2bfa0', .12, -.4, .4, -.14, .4, .16, .1, .41, .24, 0);
      for (const d of [-1, 1]) { disc(g, '#ff7a1e', d * .43, -.12, .19, 8); disc(g, '#ffa65a', d * .46, -.18, .1, 7); }
      poly(g, '#2467d8', -.38, -.24, .38, -.24, .2, -.62, .34, -.86, -.02, -.66); poly(g, '#6aa0ff', -.38, -.24, -.05, -.24, .06, -.62, -.02, -.66); disc(g, '#ffce4a', .36, -.88, .11, 8);
      poly(g, '#c3152b', -.24, .13, .24, .13, .14, .32, -.14, .32); poly(g, '#ffffff', -.2, .13, .2, .13, .15, .2, -.15, .2);
      if (s.limp) for (const d of [-.15, .15]) { line(g, '#1a1018', .05, d - .08, -.16, d + .08, 0); line(g, '#1a1018', .05, d - .08, 0, d + .08, -.16); } else place(g, 0, -.08, 1.45, () => eyes(g, [0, 0], 1));
      disc(g, '#ff2f45', 0, .07, .11, 8); disc(g, '#ff9aa4', -.03, .04, .04, 6);
    }, s.side * s.lean * 1.1);
  } else if (rattle) { g.save(); g.beginPath(); g.rect(bx - half, -high - .3, half * 2, .34); g.clip(); rect(g, '#1a1018', bx - half + .05, -high - .2, half * 2 - .1, .3); place(g, bx + .1, -high - .05, 1.3, () => eyes(g, [0, 0], rattle)); g.restore(); }
  place(g, bx + shake, 0, 1, () => {
    slab(g, '#ffb52e', -half, -high, half * 2, high, .08); poly(g, '#e8323f', 0, -high + .14, .36, -high / 2, 0, -.14, -.36, -high / 2); FIGURES[0](g, '#fff3c9', 0, -high / 2, .2);
    const a = t * (rattle ? 14 : 0); disc(g, '#5d6f86', half + .06, -.5, .07, 7); line(g, '#5d6f86', .06, half + .06, -.5, half + .1 + Math.sin(a) * .06, -.5 - Math.cos(a) * .24); disc(g, '#e8323f', half + .12 + Math.sin(a) * .06, -.5 - Math.cos(a) * .24, .08, 7);
  });
}

// ---- the tower of blocks sways more and more, leans back and slams down along its
// shelf, lies dizzy and gathers itself up
const SWAY = 3.2, SLAM = .3, LIE = .9, RISE = .9, DOWN = -1.5;
export const TOWER_ROUND = SWAY + SLAM + LIE + RISE;
export function towerAt(t) {
  const s = t % TOWER_ROUND, sway = along(s, [[0, 0], [.35, -.12], [.8, .12], [1.3, -.26], [1.85, .22], [2.4, -.2], [2.85, .42], [SWAY, .46], [SWAY + SLAM, 0], [99, 0]]);
  const f = along(s, [[0, 0], [SWAY, 0], [SWAY + SLAM * .5, .3], [SWAY + SLAM, 1], [SWAY + SLAM + LIE, 1], [TOWER_ROUND, 0], [99, 0]]), fall = s > SWAY && s < SWAY + SLAM;
  const { size, blocks } = TOWER, cubes = []; let x = TOWER.x, up = LEDGE.up;
  for (let i = 0; i < blocks; i++) {
    const a = sway * (i + 1) / blocks * (1 - f) + DOWN * f, dx = Math.sin(a) * size, dup = Math.cos(a) * size;
    cubes.push({ x: x + dx / 2, up: up + dup / 2 + Math.abs(Math.sin(a)) * size / 2 * f, a }); x += dx; up += dup;
  }
  return { x: TOWER.x, up: LEDGE.up, cubes, dizzy: s > SWAY + SLAM && s < SWAY + SLAM + LIE, since: s - SWAY - SLAM, warn: s > 2.5 && s < SWAY, safe: s > SWAY + SLAM + .1, vx: fall ? -10 : 0, vy: fall ? 6 : 0, parts: cubes.flatMap((q) => {
    const side = size / (Math.abs(Math.cos(q.a)) + Math.abs(Math.sin(q.a))); // of the upright square that fits in the turned one
    return [{ x: q.x, up: q.up, r: size * .52 }, { x: q.x, up: q.up - side / 2, w: side, h: side }];
  }) };
}
export function tower(g, s, t) {
  g.translate(-TOWER.x, LEDGE.up); // the state's own x is the left edge of all its parts
  if (s.since > 0 && s.since < .35) for (let i = 0; i < 6; i++) { const k = s.since / .35; disc(g, '#ffffffa0', TOWER.x - .4 - i * .55 - k * .2, -LEDGE.up - .08 - k * .25, .15 * (1 - k) + .02, 7); }
  s.cubes.forEach((q, i) => place(g, q.x + (s.warn ? Math.sin(t * 60 + i) * .02 : 0), -q.up, 1, () => {
    const last = i === s.cubes.length - 1; block(g, ['#2f8fe8', '#ffb52e', '#35b45a', '#f0452f'][i % 4], TOWER.size, last ? null : FIGURES[i]);
    if (!last) return;
    if (s.dizzy) for (const d of [-.14, .14]) { line(g, '#1a1018', .05, d - .07, -.12, d + .07, .02); line(g, '#1a1018', .05, d - .07, .02, d + .07, -.12); } else place(g, 0, -.05, 1.4, () => eyes(g, [0, 0], 1));
    poly(g, '#1a1018', -.14, .2, 0, .13, .14, .2, .14, .25, 0, .18, -.14, .25);
  }, q.a));
}

// ---- wind-up teeth chatter along the upper bunk. At each end they run down, and the key
// winds itself up again
const WIND = 1.1, ENDS = [BED.x + .75, BED.x + BED.w - .75];
export const teethAt = (pace) => (t) => {
  const run = (ENDS[1] - ENDS[0]) / pace, half = run + WIND, r = t % (half * 2), dir = r < half ? 1 : -1, s = r % half, f = Math.max(0, s - WIND) / run, wind = s < WIND ? s / WIND : 0, hop = wind ? 0 : Math.abs(Math.sin(f * Math.PI * 5));
  const x = ENDS[0] + (ENDS[1] - ENDS[0]) * (dir > 0 ? f : 1 - f), up = BED.high + .42 + hop * .32, gape = wind ? .05 : .06 + Math.abs(Math.sin(t * 17)) * .2;
  return { x, up, parts: [{ x: x + dir * .02, up: up - .34, w: .84, h: .68 + gape }, { x: x + dir * .08, up: up + .3 + gape, w: .5, h: .3 }], dir, wind, vx: wind ? 0 : dir * pace };
};
export function teeth(g, s, t) {
  const gape = s.wind ? .05 + (s.wind > .7 ? Math.abs(Math.sin(t * 40)) * .06 : 0) : .06 + Math.abs(Math.sin(t * 17)) * .2;
  g.scale(s.dir, 1); if (s.wind) g.translate(Math.sin(t * 60) * .02 * s.wind, 0);
  // the key at the back
  place(g, -.42, .08, 1, () => { const w = Math.cos(t * (s.wind ? 16 : 5)); rect(g, '#b98a1e', -.12, -.035, .2, .07); poly(g, '#ffce4a', -.12, 0, -.2, -.2 * w, -.34, -.2 * w, -.34, .2 * w, -.2, .2 * w); });
  for (const [d, x] of [[0, -.12], [1, .16]]) { const k = s.wind ? 0 : Math.sin(t * 20 + d * 3) * .08; poly(g, '#ff9a2e', x - .1, .28, x + .06, .28, x + .2 + k, .42, x - .08 + k, .42); }
  const row = (dir) => {
    poly(g, '#d92c50', -.4, 0, -.34, -.28, -.08, -.36, .24, -.34, .42, -.2, .44, 0); poly(g, '#ff6d8a', -.4, 0, -.34, -.28, -.08, -.36, .24, -.34, .1, -.24, -.2, -.18);
    for (let i = 0; i < 5; i++) { rect(g, i % 2 ? '#ffffff' : '#e8eef6', -.32 + i * .15, -.1, .14, .16); } if (dir > 0) rect(g, '#d92c50', -.4, -.13, .84, .04);
  };
  place(g, 0, .06, 1, () => { g.scale(1, -.75); row(-1); });
  place(g, -.02, -.02 - gape, 1, () => row(1), -gape * .6);
  place(g, .08, -.42 - gape, 1.35, () => eyes(g, [0, 0], 1));
}
