// Viljo's body after a death: eleven points held together by bones, joints
// that bend only the way his do, and the house to fall against. No DOM.
// The points live in tiles in his own frame, where x is mirrored by `face`,
// so the joints' limits are the same whichever way he looks.
import { HAZARDS, LIFT, roofTop, EAVE, ROOF_T, HOUSE_W, SKYLIGHT, RAILS } from './level.js';
import { hazardAt } from './danger.js';
import { T, solidsAt, onewaysAt, gatesAt } from './player.js';
import { BONES } from './hero.js';
import { TUNE } from './tune.js';

const FALL = TUNE.fall, SUB = 4, ROUNDS = 8, NECK = .25;

// radius, mass
const BODY = { hip: [.19, 6], chest: [.19, 6], head: [.24, 3], elbowF: [.09, 1], handF: [.08, .7], elbowB: [.09, 1], handB: [.08, .7], kneeF: [.09, 2], footF: [.09, 1.2], kneeB: [.09, 2], footB: [.09, 1.2] };
const STICKS = [
  ['hip', 'chest', BONES.torso], ['chest', 'head', NECK],
  ...['F', 'B'].flatMap((s) => [['chest', 'elbow' + s, BONES.arm], ['elbow' + s, 'hand' + s, BONES.fore], ['hip', 'knee' + s, BONES.thigh], ['knee' + s, 'foot' + s, BONES.shin]]),
];
// Limits of the turn from one bone to the next: [from, joint, to, least, most].
// A bone's angle is 0 straight down and grows forward.
const LIMITS = [
  ['hip', 'chest', 'head', -.55, .7],
  ...['F', 'B'].flatMap((s) => [['hip', 'chest', 'elbow' + s, -1.9 - Math.PI, 2.9 - Math.PI], ['chest', 'elbow' + s, 'hand' + s, .05, 2.4], ['chest', 'hip', 'knee' + s, -.45, 2], ['hip', 'knee' + s, 'foot' + s, -2.2, -.05]]),
];
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const angle = (a, b) => Math.atan2(b.x - a.x, b.y - a.y);

/** What hit him, as it is at time t: the nearest hazard of that name. */
function culprit(p, t, label) {
  const far = (h) => Math.hypot(h.x + h.w / 2 - p.x, h.y + h.h / 2 - p.y + .7);
  const h = HAZARDS.filter((q) => q.label === label).map((q) => hazardAt(q, t, p.minds)).sort((a, b) => far(a) - far(b)).find((q) => far(q) < 4) ?? null;
  // a room's own hazard may leave its speed unsaid; a leap is a new round, not speed
  if (h?.place && !h.vx) { const gone = h.px - h.place(t - .02, p.minds).px; if (Math.abs(gone) > .01 && Math.abs(gone) < .8) h.vx = gone / .02; }
  return h;
}

/** Starts from the pose last drawn (`hero.skeleton`) and the player's speed.
 * `cause` is what hit him: a hazard's label, or a box { x, y, w, h }. */
export function createFall(p, skeleton, t, cause, world) {
  const f = { face: p.face, age: 0, still: 0, down: 0, done: false, world, q: {} };
  const at = (a, turn, length) => ({ x: a.x + Math.sin(turn) * length, y: a.y + Math.cos(turn) * length });
  const s = skeleton, hip = { x: p.x * f.face + s.hip[0], y: p.y + s.hip[1] }, chest = at(hip, Math.PI - s.lean, BONES.torso);
  const put = { hip, chest, head: at(chest, Math.PI - s.head, NECK) };
  for (const k of ['F', 'B']) {
    put['elbow' + k] = at(chest, s['arm' + k], BONES.arm); put['hand' + k] = at(put['elbow' + k], s['fore' + k], BONES.fore);
    put['knee' + k] = at(hip, s['thigh' + k], BONES.thigh); put['foot' + k] = at(put['knee' + k], s['shin' + k], BONES.shin);
  }
  // a limb that reached through a wall is pulled back to his side of it
  const mid = { x: p.x * f.face, y: p.y - (p.crouch ? .5 : .75) };
  for (const [name, a] of Object.entries(put)) {
    let free = 0;
    for (let k = 1; k <= 12; k++) { if (inWall(f, mid.x + (a.x - mid.x) * k / 12, mid.y + (a.y - mid.y) * k / 12)) break; free = k / 12; }
    const [r, mass] = BODY[name], x = mid.x + (a.x - mid.x) * free, y = mid.y + (a.y - mid.y) * free;
    f.q[name] = { x, y, px: x, py: y, vx: 0, vy: 0, r, w: 1 / mass };
  }
  for (const a of Object.values(f.q)) a.py = a.y - .2; // still counts as above the floor
  for (let i = 0; i < 40; i++) settle(f);

  // the blow, in his own frame: forward is positive
  const h = cause.w ? cause : culprit(p, t, cause), run = p.vx * f.face, away = h ? Math.sign(h.vx || p.x - h.x - h.w / 2 || -p.face) * f.face : 0;
  const luck = .85 + Math.random() * .3, low = h && !h.legs && !h.bat && h.y > p.y - 1;
  for (const [name, a] of Object.entries(f.q)) {
    const up = (p.y - a.y) / 1.5; // 0 at the feet, 1 at the crown
    if (!h) { a.vx = run * .5 * up; a.vy = Math.min(0, p.vy) * .4; } // smoke: he just folds
    else if (low && run > 3 && away < 0) { a.vx = run * (.1 + (FALL.trip - .1) * up) * luck; a.vy = -FALL.tripLift * (1.2 - .5 * up) * luck; } // the feet stop, the rest goes on
    else { a.vx = run * .25 + away * FALL.push * (.55 + .9 * up) * luck; a.vy = -FALL.lift * luck + Math.min(0, p.vy) * .2; }
    if (name.startsWith('hand')) { a.vy -= 3 * Math.random(); a.vx += 3 * (Math.random() - .5); }
  }
  return f;
}

// He falls past furniture and shelves, which would leave him hanging by a limb;
// of the thin levels only those that are the floor itself hold him.
const FLOOR = new Set(['hatch', 'landing', 'outside']);
const floorsAt = (x) => onewaysAt(x).filter((o) => FLOOR.has(o.kind));
const closed = (f, x) => gatesAt(x).filter((g) => !g.secret && !f.world.open.has(g.id)); // a secret one stands before an opening in the wall, not in his way (player.js)
const inWall = (f, x, y) => [...solidsAt(x * f.face), ...closed(f, x * f.face)].some((s) => x * f.face > s.x && x * f.face < s.x + s.w && y > s.y && y < s.y + s.h);
const inRoof = (x) => x > -EAVE && x < HOUSE_W + EAVE, inHole = (x) => Math.abs(x - SKYLIGHT) <= .6; // the hole holds from above

/** Moves one point out of the house; notes how hard and which way it was pushed. */
function collide(f, a) {
  const push = (nx, ny, d) => { if (d <= 0) return; a.x += nx * f.face * d; a.y += ny * d; a.push += d; a.nx = nx * f.face; a.ny = ny; };
  const wx = a.x * f.face, was = a.px * f.face, r = a.r;
  for (const s of [...solidsAt(wx), ...closed(f, wx)]) {
    const x = a.x * f.face, right = s.x + s.w, low = s.y + s.h;
    if (x + r <= s.x || x - r >= right || a.y + r <= s.y || a.y - r >= low) continue;
    const cx = Math.max(s.x, Math.min(right, x)), cy = Math.max(s.y, Math.min(low, a.y)), d = Math.hypot(x - cx, a.y - cy);
    if (d > 1e-6) { push((x - cx) / d, (a.y - cy) / d, r - d); continue; }
    // the centre is inside: back out the way it came in
    if (a.py <= s.y) push(0, -1, a.y + r - s.y); else if (a.py >= low) push(0, 1, low - a.y + r);
    else if (was <= s.x) push(-1, 0, x + r - s.x); else if (was >= right) push(1, 0, right - x + r);
    else { const out = [[-1, 0, x + r - s.x], [1, 0, right - x + r], [0, -1, a.y + r - s.y], [0, 1, low - a.y + r]].sort((m, n) => m[2] - n[2])[0]; push(...out); }
  }
  for (const q of RAILS) if ((was - q.x) * q.side <= 0 && (a.x * f.face - q.x) * q.side + r > 0 && a.y > q.y - q.h && a.y < q.y + .3) push(-q.side, 0, (a.x * f.face - q.x) * q.side + r);
  const x = a.x * f.face, floor = (y) => { if (a.py + r <= y + .03 && a.y + r > y) push(0, -1, a.y + r - y); };
  for (const o of floorsAt(x)) if (x > o.x && x < o.x + o.w) floor(o.y);
  if (f.world.lift && x > LIFT.x && x < LIFT.x + LIFT.w) floor(f.world.lift.y);
  if (inRoof(x)) {
    const top = roofTop(x);
    if (a.py <= roofTop(was) + ROOF_T / 2) push(0, -1, a.y + r - top); else if (!inHole(x)) push(0, 1, top + ROOF_T - a.y + r);
  }
}

/** One round of putting bones, joints and the house right. */
function settle(f) {
  const q = f.q;
  for (const [i, j, length] of STICKS) {
    const a = q[i], b = q[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6, k = (d - length) / d / (a.w + b.w);
    a.x += dx * k * a.w; a.y += dy * k * a.w; b.x -= dx * k * b.w; b.y -= dy * k * b.w;
  }
  for (const [i, j, k, least, most] of LIMITS) {
    const a = q[i], b = q[j], c = q[k], middle = (least + most) / 2;
    const off = wrap(angle(b, c) - angle(a, b) - middle), over = off - Math.max(least - middle, Math.min(most - middle, off));
    if (!over) continue;
    // how the turn changes as each end moves; the joint takes the rest, so
    // the correction neither pushes nor spins the body as a whole
    const u = [c.x - b.x, c.y - b.y], v = [b.x - a.x, b.y - a.y], uu = u[0] ** 2 + u[1] ** 2 || 1e-6, vv = v[0] ** 2 + v[1] ** 2 || 1e-6;
    const gc = [u[1] / uu, -u[0] / uu], ga = [v[1] / vv, -v[0] / vv], gb = [-gc[0] - ga[0], -gc[1] - ga[1]];
    const sum = a.w * (ga[0] ** 2 + ga[1] ** 2) + b.w * (gb[0] ** 2 + gb[1] ** 2) + c.w * (gc[0] ** 2 + gc[1] ** 2), m = sum ? over * .4 / sum : 0; // 0 when the three points are in one place
    for (const [z, g] of [[a, ga], [b, gb], [c, gc]]) { z.x -= g[0] * m * z.w; z.y -= g[1] * m * z.w; }
  }
  for (const a of Object.values(q)) collide(f, a);
}

export function stepFall(f, dt) {
  const h = dt / SUB, points = Object.values(f.q); f.hard = 0; // the hardest knock of this step, tiles a second
  // Where he lies bent over an edge his limbs would twitch on. After FALL.min they lose their
  // speed, the more the longer something has held him up; in the air nothing slows him.
  const drag = .998 * Math.exp(-h * 2 * Math.max(0, Math.min(f.age - FALL.min, f.down)));
  for (let n = 0; n < SUB; n++) {
    for (const a of points) {
      a.vy = Math.min(T.fall * 1.2, a.vy + T.gravity * FALL.gravity * h); a.hitY = a.vy; a.hitX = a.vx;
      a.px = a.x; a.py = a.y; a.x += a.vx * h; a.y += a.vy * h; a.push = 0;
    }
    for (let i = 0; i < ROUNDS; i++) settle(f);
    for (const a of points) {
      a.vx = (a.x - a.px) / h * drag; a.vy = (a.y - a.py) / h * drag;
      if (!a.push) continue;
      // along the surface it drags, against it a hard knock bounces a little
      const tx = -a.ny, ty = a.nx, along = a.vx * tx + a.vy * ty, into = a.hitX * a.nx + a.hitY * a.ny; f.hard = Math.max(f.hard, -into);
      const slide = Math.sign(along) * Math.max(0, Math.abs(along) - FALL.friction * a.push / h), out = into < -5 ? -into * FALL.bounce : Math.max(0, Math.min(1, a.vx * a.nx + a.vy * a.ny));
      a.vx = tx * slide + a.nx * out; a.vy = ty * slide + a.ny * out;
    }
  }
  f.age += dt;
  f.down = points.some((a) => a.push) ? f.down + dt : 0;
  f.still = points.every((a) => Math.hypot(a.vx, a.vy) < 1.2) ? f.still + dt : 0;
  f.done = f.age > FALL.max || (f.age > FALL.min && f.still > FALL.rest);
}

/** The first surface under a point, in the house's own coordinates. */
function floorUnder(f, a) {
  const x = a.x * f.face, tops = [...solidsAt(x), ...closed(f, x), ...floorsAt(x)].filter((s) => x > s.x && x < s.x + s.w).map((s) => s.y);
  if (f.world.lift && x > LIFT.x && x < LIFT.x + LIFT.w) tops.push(f.world.lift.y);
  if (inRoof(x)) tops.push(roofTop(x));
  return Math.min(...tops.filter((y) => y > a.y));
}

/** Moves the player along and hands drawHero the pose: `player.limp`. */
export function carry(f, p) {
  const { hip, chest, head } = f.q, roll = -wrap(angle(chest, hip));
  p.x = hip.x * f.face; p.y = hip.y + hip.r; p.vx = hip.vx * f.face; p.vy = hip.vy; p.ground = false; p.ladder = null; p.crouch = false;
  const limp = { roll, hip: -hip.r, head: wrap(Math.PI - angle(chest, head) - roll), velocity: [head.vx, head.vy], floor: Math.min(floorUnder(f, hip), floorUnder(f, head)) - hip.y, still: f.still > 0 };
  for (const s of ['F', 'B']) {
    limp['arm' + s] = wrap(angle(chest, f.q['elbow' + s]) + roll); limp['fore' + s] = wrap(angle(f.q['elbow' + s], f.q['hand' + s]) + roll);
    limp['thigh' + s] = wrap(angle(hip, f.q['knee' + s]) + roll); limp['shin' + s] = wrap(angle(f.q['knee' + s], f.q['foot' + s]) + roll);
  }
  p.limp = limp;
}
