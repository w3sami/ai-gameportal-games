// The splashes of the sewer's sludge and of the fountain's water: a few drops at each step he takes in it, more when he lands or falls in it. It hears of
// them as events (events.js) and draws them over him.
import { on } from './events.js';
import { inSludge, overPit } from './danger.js';
import { bowlWater, fountainWater } from './fountain.js';
import { FLOORS } from './house.js';
import { DEEP } from './furniture/sewer.js';
import { poly, ring } from './paint.js';

const COLORS = ['#c3cf5a', '#8ea332', '#dbe58a'], G = 22, RING = .45; // how fast the drops fall; how long the ring on the surface spreads, seconds
const SLUDGE = { top: FLOORS.sewer - DEEP, colors: COLORS }, wetAt = (e) => (inSludge(e) ? SLUDGE : fountainWater(e)); // the surface of what he is in, and its colours
let drops = [], rings = [];
const between = (a, b) => a + Math.random() * (b - a);
/** `n` drops from x on the surface `of`, up at most `high` tiles; ahead: the speed at which his foot throws them on, tiles a second. */
function splash(of, x, n, high, ahead = 0) {
  if (drops.length > 120 || (of === SLUDGE && overPit(x))) return;
  for (let i = 0; i < n; i++) { const vy = Math.sqrt(2 * G * high * between(.25, 1)); drops.push({ x: x + between(-.2, .2), vx: ahead * between(-.1, 1) + between(-1.5, 1.5), vy, r: between(.035, .085), color: of.colors[i % 3], top: of.top, from: null }); }
  rings.push({ x, top: of.top, color: of.colors[2], wide: .35 + high * .5, from: null });
}
on('step', (e) => { const w = wetAt(e); if (w) splash(w, e.x + e.way * .25, 4 + Math.round(e.speed * .6), .3 + e.speed * .06, e.way * e.speed); });
on('splash', (e) => { const w = wetAt(e); if (w) splash(w, e.x, 14, .5 + Math.min(.9, e.speed * .05)); });
on('jump', (e) => { const w = wetAt(e); if (w) splash(w, e.x, 7, .6); });
on('gush', (e) => { splash(bowlWater(e), e.x, 26, 1.3); });
on('die', (e) => { const w = wetAt(e); if (w) splash(w, e.x, 18, 1.2); });

export function drawSplashes(g, X, Y, S, t) {
  const age = (q) => t - (q.from ??= t);
  rings = rings.filter((q) => age(q) >= 0 && age(q) < RING);
  for (const q of rings) { const k = age(q) / RING, w = q.wide * (.4 + k); g.globalAlpha = 1 - k; g.strokeStyle = q.color; g.lineWidth = S * .035; g.beginPath(); g.ellipse(X(q.x), Y(q.top), w * S, w * S * .12, 0, 0, 7); g.stroke(); }
  g.globalAlpha = 1;
  drops = drops.filter((q) => { const a = age(q); return a >= 0 && q.vy * a - G * a * a / 2 > -.05; });
  for (const q of drops) {
    const a = age(q), x = X(q.x + q.vx * a), y = Y(q.top - q.vy * a + G * a * a / 2), long = 1 + Math.min(.8, Math.abs(q.vy - G * a) * .09);
    poly(g, q.color, ...ring(6, q.r * S, .3).map((v, i) => (i % 2 ? v * long + y : v + x)));
  }
}
