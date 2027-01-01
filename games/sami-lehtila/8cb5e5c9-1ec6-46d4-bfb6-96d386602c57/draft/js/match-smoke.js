// The thin smoke of the burning match in his hand: a wisp that stays behind him as he goes, and for a moment a little thicker
// from the hand as the match goes out. It is drawn as the wisps of the trash are, but grey and fainter.
import { on } from './events.js';
import { cloud } from './trash.js';
import { place } from './paint.js';

const BURNING = { every: .11, life: 1.2, wide: .075, alpha: .34 }, OUT = { every: .07, life: 2.1, wide: .12, alpha: .5 }, AFTER = .8; // seconds, tiles; AFTER: how long it smokes once out
const RISE = .95, APART = .13; // tiles a second; tiles between two puffs at most, so that the wisp does not break as he runs
let puffs = [], from = null, last = 0, next = 0, n = 0, out = null, wentOut = false;
on('match-out', () => { wentOut = true; });
/** Call once a picture. `tip`: where the smoke comes from, in tiles, and `burning` whether the match does. */
export function drawMatchSmoke(g, X, Y, S, t, tip, burning) {
  if (t < last || t - last > 1) { puffs = []; from = null; } // another game, or he was not seen
  last = t; if (wentOut) { out = t; next = t; wentOut = false; }
  const kind = burning ? BURNING : out !== null && t >= out && t - out < AFTER ? OUT : null;
  const way = from ? Math.hypot(tip[0] - from.x, tip[1] - from.y) : 0;
  if (!kind || way > 3) from = null; // he was taken elsewhere
  if (kind && (!from || t >= next || way >= APART)) {
    const steps = from ? Math.max(1, Math.floor(way / APART)) : 1, old = from ?? { x: tip[0], y: tip[1], at: t };
    for (let i = 1; i <= steps; i++) { const k = i / steps; puffs.push({ kind, x: old.x + (tip[0] - old.x) * k, y: old.y + (tip[1] - old.y) * k, at: old.at + (t - old.at) * k, n: n++ }); }
    from = { x: tip[0], y: tip[1], at: t }; next = t + kind.every;
  }
  puffs = puffs.filter((q) => t - q.at < q.kind.life); if (!puffs.length) return;
  place(g, X(0), Y(0), S, () => {
    for (const kind of [BURNING, OUT]) {
      const all = puffs.filter((q) => q.kind === kind).map((q) => {
        const age = t - q.at, k = age / kind.life, r = (.05 + kind.wide * Math.sin(Math.min(1, k * 1.25) * Math.PI / 2)) * (k > .6 ? 1 - ((k - .6) / .4) ** 2 : 1);
        return [q.x + Math.sin(age * 3 + q.at * 1.7) * .1 * Math.min(1, k * 2), q.y - RISE * age * (1.1 - .3 * k), r, q.n];
      }).filter((q) => q[2] > .004);
      if (all.length) { cloud(g, '120,124,136', kind.alpha * .5, all, 1.15, .14, .12); cloud(g, '214,218,226', kind.alpha, all, 1, 0, 0); }
    }
  });
}
