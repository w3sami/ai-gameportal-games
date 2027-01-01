// Ropes that hang loose until he takes hold of one, as Tarzan does (kit.js, swing). He gets hold of one by touching it with
// his hands in the air, climbs along it with up and down, swings himself with left and right, and a jump lets go with the speed he has. No DOM.
import { ROPES } from './registry.js';
import { TUNE } from './tune.js';

const HANG = 1.5; // tiles from his hands down to his feet
const GRIP = .5; // how near the rope his hands have to come
const FEET = 1.35, LOSE = 1.2, TOUCH = .45, FIRST = .15; // his feet clasp the rope so far below his hands, and lose it as less of it is left; how near them it has to hang; seconds that the hands are ahead
const TOP = 1.2; // the nearest to its upper end that he gets
const CLIMB = 3.6, AWAY = .4; // tiles a second along a rope that has no `climb` of its own; seconds before he can take the same one again
const WITH_FEET = .7, BY_HANDS = .5; // how much of that he does upwards, his feet clasping the rope or not
const PUSH = 4, SPRING = .72, FASTEST = 13; // what he adds sideways as he jumps, how much of a jump it is, and the most speed he gets
const MOST = 1.15; // radians to either side: no swing of a rope that has no `most` of its own goes higher
const SEG = .5, ROUNDS = 12; // tiles between the points of a rope; how many times a step puts their distances right
const clamp = (v, most) => Math.max(-most, Math.min(most, v));

// ---- him on a rope. `p.rope` is { q, d, a, w, face, feet }: the rope, how far down it his hands are, the angle from his hands up to where
// it hangs from, positive to the right, how fast that turns, the way he looks, and whether
// his feet clasp it too, which makes him climb faster and changes nothing of the swing. It is never changed, only replaced.
/** Does rope q touch his hands? */
function touches(p, q) {
  const x = p.x, y = p.y - HANG;
  if (!q.chain) return y - q.y > TOP && y - q.y < q.long + GRIP / 2 && Math.abs(x - q.x) < GRIP;
  for (let d = TOP; d <= q.long + .01; d += .2) { const o = ropeAt(q, 0, Math.min(d, q.long)); if (Math.hypot(o.x - x, o.y - y) < GRIP) return true; }
  return false;
}
/** Do his feet clasp rope q, his hands being d down it at angle a? They take it as it comes to them, and hold it as long as it reaches them. */
export function clasps(q, d, a, was) {
  const left = q.long - d; if (was) return left > LOSE;
  if (left < FEET || !(q.chain?.since > FIRST)) return false;
  const o = ropeAt(q, 0, d + FEET); return Math.hypot(o.x - q.x - Math.sin(a) * (d + FEET), o.y - q.y - Math.cos(a) * (d + FEET)) < TOUCH;
}
/** The most he may turn at angle a, for the swing to end at `most`. */
const limit = (a, d, pull, most) => Math.sqrt(Math.max(0, 2 * pull * (Math.cos(a) - Math.cos(most)) / d));
function take(p, q) {
  const dx = p.x - q.x, dy = p.y - HANG - q.y, most = q.most ?? MOST, a = clamp(Math.atan2(dx, dy), most), d = Math.max(TOP, Math.min(q.long, Math.hypot(dx, dy)));
  p.rope = { q, d, a, w: clamp((p.vx * Math.cos(a) - p.vy * Math.sin(a)) / d, limit(a, d, TUNE.rope.pull, most)), face: p.face, feet: false };
}
/** One step of taking hold, swinging and letting go. True while the rope moves him. */
export function stepRope(p, input, jump, dt) {
  if (p.away > 0) p.away -= dt; else if (p.left) p.left = null;
  if (!(p.rope || ROPES.length)) return false;
  if (!p.rope) {
    if (p.ground || p.ladder || p.behind || input.y > .5) return false;
    const q = ROPES.find((o) => o !== p.left && Math.abs(o.x - p.x) < o.long + 1 && touches(p, o));
    if (!q) return false;
    take(p, q); p.buffer = 0;
  }
  const { q, face } = p.rope, { pull, calm } = TUNE.rope, { push = TUNE.rope.push, most = MOST, climb = CLIMB } = q, was = p.rope.d, d = Math.max(TOP, Math.min(q.long, was + (Math.abs(input.y) > .3 ? input.y : 0) * climb * (input.y > 0 ? 1 : p.rope.feet ? WITH_FEET : BY_HANDS) * dt));
  let { a, w } = p.rope; w *= was / d;
  w += ((-pull * Math.sin(a) + push * (Math.abs(input.x) > .3 ? input.x : 0) * Math.cos(a)) / d - calm * w) * dt; a = clamp(a + w * dt, most); w = clamp(w, limit(a, d, pull, most)); // the limit of where he gets to: at `most` itself it is 0
  const vx = Math.cos(a) * w * d, vy = -Math.sin(a) * w * d;
  Object.assign(p, { x: q.x + Math.sin(a) * d, y: q.y + Math.cos(a) * d + HANG, vx, vy, face, ground: false, thin: false, crouch: false, coyote: 0, rope: { q, d, a, w, face, feet: clasps(q, d, a, p.rope.feet) } });
  if (input.jump) {
    const drops = input.y > .5; // down and jump: he only lets go
    Object.assign(p, { rope: null, left: q, away: AWAY, buffer: 0, cut: drops, vx: clamp(vx + (drops ? 0 : input.x * PUSH), FASTEST), vy: drops ? vy : Math.min(0, vy) * .5 - jump * SPRING });
  }
  return true;
}

// ---- the rope itself, points on it that hang from one another. `q.chain` is there from when he takes hold until the rope is still again:
// { at: its points, d: how far down he holds it straight, to his hands or to his feet, hand: that point, bow: how far the part over his hands bends aside, bowV,
// off: how far each point he holds still is from its place, held: how many he holds, foot: how far `hand` is from its place, feet: whether they clasp it, since: seconds since he took hold }
const start = (q) => { const n = Math.ceil(q.long / SEG); return { at: Array.from({ length: n + 1 }, (_, i) => { const y = q.y + q.long * i / n; return { x: q.x, y, px: q.x, py: y }; }), d: null, bow: 0, bowV: 0, off: [], held: 0, foot: [0, 0], feet: false, since: 0 }; };
function sway(q, hold, dt) {
  const c = q.chain ??= start(q), { at } = c, n = at.length - 1, gap = q.long / n; let from = 0;
  if (hold) {
    const { a, w, d, feet } = hold, end = d + (feet ? Math.min(FEET, q.long - d) : 0), sin = Math.sin(a), cos = Math.cos(a), fresh = c.d === null;
    c.bowV += ((-w * .055 - c.bow) * 70 - c.bowV * 5) * dt; c.bow = clamp(c.bow + c.bowV * dt, .1); c.since = fresh ? 0 : c.since + dt;
    const goal = (s) => { const b = s < d ? c.bow * d * Math.sin(s / d * Math.PI) : 0; return [q.x + sin * s + cos * b, q.y + cos * s - sin * b]; };
    const ease = Math.exp(-14 * dt), [ex, ey] = goal(end); if (fresh) { c.held = 0; c.feet = false; }
    if (!!feet !== c.feet) { const o = ropeAt(q, 0, end); c.foot = feet ? [o.x - ex, o.y - ey] : [0, 0]; c.feet = !!feet; } else c.foot = fresh ? [0, 0] : c.foot.map((v) => v * ease);
    // what he has just got hold of comes to its place softly
    for (; from <= n && from * gap <= end; from++) { const o = at[from], [x, y] = goal(from * gap), off = c.off[from] = from < c.held ? c.off[from].map((v) => v * ease) : [o.x - x, o.y - y]; o.px = o.x; o.py = o.y; o.x = x + off[0]; o.y = y + off[1]; }
    c.held = from; c.d = end; c.hand = { x: ex + c.foot[0], y: ey + c.foot[1] };
  } else { c.d = null; at[0].x = q.x; at[0].y = q.y; from = 1; }
  // the rest falls freely, each point as far from the one before as the rope is long there
  const keep = Math.exp(-(hold ? 1.6 : .9) * dt);
  for (let i = from; i <= n; i++) { const o = at[i], vx = (o.x - o.px) * keep, vy = (o.y - o.py) * keep; o.px = o.x; o.py = o.y; o.x += vx; o.y += vy + TUNE.rope.pull * dt * dt; }
  const first = hold ? Math.max(.02, from * gap - c.d) : gap, root = hold ? c.hand : at[0];
  for (let k = 0; k <= ROUNDS; k++) for (let i = from; i <= n; i++) {
    const o = at[i], b = i === from ? root : at[i - 1], long = i === from ? first : gap, dx = o.x - b.x, dy = o.y - b.y, far = Math.hypot(dx, dy) || 1e-6, share = i === from || k === ROUNDS ? 1 : .5, by = (far - long) / far;
    if (k === ROUNDS && by <= 0) continue; // the last round only shortens what is too long
    o.x -= dx * by * share; o.y -= dy * by * share; if (share < 1) { b.x += dx * by * .5; b.y += dy * by * .5; }
  }
  if (!hold && at.every((o) => Math.abs(o.x - q.x) < .03 && Math.hypot(o.x - o.px, o.y - o.py) < .0012)) q.chain = null;
}
/** One step of all the ropes, the one he holds and those that still swing after him. Call after every step of his, also as he falls. */
export function swayRopes(p, dt) { for (const q of ROPES) { const hold = p.rope?.q === q ? p.rope : null; if (hold || q.chain) sway(q, hold, dt); } }
/** Where the point `d` tiles down rope q is now: { x, y, a }, a being the rope's angle there, positive to the right. */
export function ropeAt(q, t, d = q.long) {
  const c = q.chain; if (!c) return { x: q.x, y: q.y + d, a: 0 };
  const n = c.at.length - 1, gap = q.long / n, i = Math.min(n - 1, Math.floor(d / gap)); let s0 = i * gap, s1 = s0 + gap, a = c.at[i], b = c.at[i + 1];
  if (c.d !== null && c.d > s0 && c.d < s1) { if (d <= c.d) { b = c.hand; s1 = c.d; } else { a = c.hand; s0 = c.d; } }
  const k = (d - s0) / (s1 - s0 || 1); return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, a: Math.atan2(b.x - a.x, b.y - a.y) };
}
/** The rope as a room draws it unless it has a look of its own: 0,0 where it hangs from. */
export function hangRope(g, f, t) {
  const { long } = f.rope, at = (d) => { const q = ropeAt(f.rope, t, d); return [q.x - f.rope.x, q.y - f.rope.y]; }, n = Math.ceil(long * 3);
  g.lineJoin = g.lineCap = 'round';
  for (const [color, width, aside] of [['#7a5a34', .17, 0], ['#c79a5b', .09, -.03]]) {
    g.strokeStyle = color; g.lineWidth = width; g.beginPath();
    for (let i = 0; i <= n; i++) { const [x, y] = at(long * i / n); g.lineTo(x + aside, y); } g.stroke();
  }
  g.strokeStyle = '#8f6b3e'; g.lineWidth = .035; g.beginPath(); // its strands
  for (let d = .25; d < long; d += .3) { const [x, y] = at(d); g.moveTo(x - .07, y - .05); g.lineTo(x + .07, y + .06); } g.stroke();
  const [x, y] = at(long); g.fillStyle = '#7a5a34'; g.beginPath(); g.arc(x, y, .17, 0, 7); g.fill(); g.fillStyle = '#c79a5b'; g.beginPath(); g.arc(x - .04, y - .04, .1, 0, 7); g.fill();
  g.fillStyle = '#4a4038'; g.fillRect(-.22, -.12, .44, .2);
}
