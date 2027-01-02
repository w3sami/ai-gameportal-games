// A slanting face that he slides down and cannot climb: `slides` of a hazard (kit.js), such as an open bonnet. It may
// turn, come and go. It stops only who comes from over it; from below he passes through. A slanting bar with `slides`
// (kit.js, `slope`) is slid down the same way, but there he can walk up. No DOM.

const PULL = .6; // the share of gravity that pulls him along the face
const SOFT = .35, START = 4, FASTEST = 10; // the share of his speed that he keeps as he comes down on it, and tiles per second
const DEEP = .6; // tiles: one who is further than this under a face is let through, not lifted onto it
const WIDE = .35; // tiles: half of his width
const LOOSE = .3; // tiles by which the face may drop away in one step before he is off it

/** The height of the face q at x, and beyond an end the height of that end. q: { id, x0, y0, x1, y1 }, x0 < x1. */
export const faceAt = (q, x) => q.y0 + (q.y1 - q.y0) * Math.max(0, Math.min(1, (x - q.x0) / (q.x1 - q.x0)));
// he is stopped by its upper end also when only half of him is over it
const spans = (q, x) => x >= q.x0 - (q.y0 < q.y1 ? WIDE : 0) && x <= q.x1 + (q.y1 < q.y0 ? WIDE : 0);
/** Its way down, -1 or 1, and how steep it is. */
const lie = (q) => ({ dir: q.y1 > q.y0 ? 1 : -1, angle: Math.atan2(Math.abs(q.y1 - q.y0), q.x1 - q.x0) });
const go = (p, { dir, angle, speed }) => { p.vx = dir * Math.cos(angle) * speed; p.vy = Math.sin(angle) * speed; };

/** Gives him his speed down the face he is on. x: where he steers. Returns whether he is on one. */
export function goSliding(p, faces, x, gravity, dt) {
  const q = p.slide && faces.find((o) => o.id === p.slide.id);
  if (!q || (q.bar && x * lie(q).dir < 0)) { p.slide = null; return false; }
  const { dir, angle } = lie(q);
  p.slide = { id: q.id, dir, angle, speed: Math.min(FASTEST, p.slide.speed + gravity * PULL * Math.sin(angle) * dt) };
  p.face = dir; go(p, p.slide); return true;
}

/** Puts him on the face q, his feet at the height y. */
function sit(p, q, y) {
  if (p.slide?.id !== q.id) {
    const { dir, angle } = lie(q), along = p.vx * dir * Math.cos(angle) + p.vy * Math.sin(angle);
    p.slide = { id: q.id, dir, angle, speed: along > 0 ? Math.min(START, along * SOFT) : q.bar ? 0 : along }; go(p, p.slide);
  }
  p.y = y; p.ground = p.thin = false; p.flung = p.drop = 0; p.cut = true;
}

const LEGS = .45; // tiles that his feet are under him: near the lower end he rises off the bar, so that they stay over the level
const NEAR = .05; // tiles: so close to the lower end of a bar he only steps down from it
/** The same for the bar q (kit.js, `slope`) that he does not walk up. was, top: how high it was under him before he moved, and
 *  is now, as he walks it (player.js, `slopeTop`); y: his feet before; stood: whether he stood. Returns whether it was for this to settle. */
export function meetBar(p, q, was, top, y, stood) {
  const low = Math.max(q.from, q.to), on = p.slide?.id === q.face.id;
  if (p.ground || p.vy < 0) return false;
  if (!on && !(stood && Math.abs(y - was) < .03) && (y > was + .02 || p.y < top)) return false;
  if (top - Math.min(q.from, q.to) < .001 || low - top < (on ? .001 : NEAR)) return false;
  sit(p, q.face, top); p.slide.low = Math.min(faceAt(q.face, p.x) - top, Math.max(0, low - top - LEGS)); return true;
}

const SETTLES = 7; // tiles per second
/** `p.low`: how far under his feet he is drawn. Down a bar he sits on its edge, over which his feet are, for one walks it as stairs. */
export function settle(p, dt) { const d = (p.slide?.low ?? 0) - p.low; p.low += Math.max(-SETTLES * dt, Math.min(SETTLES * dt, d)); }

/** After he has moved from x, y: stops him on a face he has come down to. `p.over`: by id, whether he is over the face. */
export function meetFaces(p, x, y, faces) {
  const was = p.over; p.over = {};
  if (p.ground) p.slide = null;
  for (const q of faces) {
    const top = faceAt(q, p.x), under = p.y - top, on = p.slide?.id === q.id, over = was[q.id] ?? y <= faceAt(q, x) + .02;
    p.over[q.id] = under <= .02;
    if (!spans(q, p.x)) { if (on) p.slide = null; continue; }
    if (p.ground) {
      // where the face comes down to the level he stands on, it is a wall to him
      if (!over || under <= .02) continue;
      const foot = q.x0 + (p.y - q.y0) / (q.y1 - q.y0) * (q.x1 - q.x0);
      if (spans(q, foot) && Math.abs(foot - p.x) < DEEP) { p.x = foot; p.vx = 0; p.over[q.id] = true; }
      continue;
    }
    if (p.flung && p.vy < 0) { p.over[q.id] = over; continue; }
    if (on ? under < -LOOSE : !over || under < 0) { if (on) p.slide = null; continue; }
    if (under > DEEP) { if (on) p.slide = null; continue; }
    sit(p, q, top); p.over[q.id] = true;
  }
}
