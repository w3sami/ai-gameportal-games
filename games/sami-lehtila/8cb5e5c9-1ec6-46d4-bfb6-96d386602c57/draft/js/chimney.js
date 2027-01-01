// The chimneys and their smoke. Unit: tile.
import { line, poly, rect, rnd, ring, shade } from './paint.js';

const BRICK = ['#a4553f', '#96493a', '#b0644a', '#8a4237'], MORTAR = '#6d3a34', STONE = '#b9ad9c', LEAD = '#76808f';
const WIDE = 1, HIGH = 2.9, COURSE = .3; // half its width, and how deep it goes, a little under the roof
/** A chimney, 0,0 in the middle of its top. slope: how much the roof goes down in a tile to the right; warm: whether a fire burns under it. */
export function chimney(g, n, slope, warm, t) {
  const roof = (x) => 2.4 + x * slope;
  rect(g, MORTAR, -WIDE, 0, WIDE * 2, HIGH);
  for (let y = .42, row = 0; y < HIGH; y += COURSE, row++) for (let x = -WIDE - (row % 2 ? .3 : 0), i = 0; x < WIDE; x += .6, i++) {
    const a = Math.max(-WIDE, x) + .02, b = Math.min(WIDE, x + .6) - .02; if (b - a < .06) continue;
    const c = BRICK[Math.floor(rnd(n * 31 + row * 7 + i) * BRICK.length)]; rect(g, c, a, y, b - a, COURSE - .05); rect(g, shade(c, .16), a, y, b - a, .05);
  }
  poly(g, '#1a102855', .35, .4, WIDE, .4, WIDE, HIGH, .55, HIGH); // its side away from the moon
  // soot runs down from the mouth of one that has long been in use
  for (const [x, w, long] of [[-.6, .22, .7], [-.1, .3, 1.15], [.45, .24, .85]]) poly(g, '#1c141a50', x - w, .38, x + w, .38, x + w * .3, .38 + long, x - w * .35, .38 + long * .8);
  // an iron band, and the lead that keeps the rain out where it meets the roof
  rect(g, '#3a3e4a', -WIDE - .03, 1.05, WIDE * 2 + .06, .13); rect(g, '#6b7282', -WIDE - .03, 1.05, WIDE * 2 + .06, .04);
  poly(g, LEAD, -WIDE - .08, roof(-WIDE) - .26, WIDE + .08, roof(WIDE) - .26, WIDE + .08, roof(WIDE) + .1, -WIDE - .08, roof(-WIDE) + .1); line(g, shade(LEAD, .3), .05, -WIDE - .08, roof(-WIDE) - .25, WIDE + .08, roof(WIDE) - .25);
  // the crown: two rows that stick out, and a slab to stand on with the mouth in it
  rect(g, BRICK[1], -WIDE - .06, .24, WIDE * 2 + .12, .2); rect(g, shade(BRICK[1], -.3), -WIDE - .06, .4, WIDE * 2 + .12, .05);
  rect(g, STONE, -WIDE - .14, 0, WIDE * 2 + .28, .26); rect(g, shade(STONE, .35), -WIDE - .14, 0, WIDE * 2 + .28, .07); rect(g, shade(STONE, -.35), -WIDE - .14, .21, WIDE * 2 + .28, .05); poly(g, shade(STONE, -.18), .5, .07, WIDE + .14, .07, WIDE + .14, .21, .66, .21);
  poly(g, '#17121a', -.55, .015, .55, .015, .45, .085, -.45, .085);
  if (warm) { g.globalAlpha = .55 + .2 * Math.sin(t * 7 + n) * Math.sin(t * 3.1); poly(g, '#ff8a3c', -.4, .05, .4, .05, .34, .085, -.34, .085); g.globalAlpha = 1; }
}

/** One cloud of smoke of radius r, 0,0 in its middle. young: 1 as it comes out .. 0 as it is gone. */
function cloud(g, r, seed, turn, tones) {
  const lump = (c, x, y, k, a) => { const pts = ring(9, 1, a); for (let i = 0; i < pts.length; i += 2) { const d = r * k * (.88 + rnd(seed * 3.7 + i + k * 10) * .24); pts[i] = x * r + pts[i] * d; pts[i + 1] = y * r + pts[i + 1] * d; } poly(g, c, ...pts); };
  lump(tones[0], .12, .14, .92, turn); lump(tones[0], -.5, .3, .5, -turn); lump(tones[1], -.02, -.04, .84, turn + .3); lump(tones[1], .48, -.28, .48, turn); lump(tones[2], -.24, -.3, .5, -turn);
}
const PALE = ['#7f86a3', '#b7bccd', '#e6e5ea'], THICK = ['#585c70', '#878b9c', '#b4b6c0'];
/** Puffs of smoke (danger.js, smokeAt), the oldest first: they rise, turn, swell and thin out. */
export function smoke(g, X, Y, S, puffs) {
  for (const f of puffs) {
    g.save(); g.translate(X(f.x), Y(f.y)); g.scale(S, S); g.globalAlpha = Math.min(1, f.a * 1.25) * .8;
    cloud(g, f.r, f.seed, f.age * (f.seed % 2 ? .5 : -.4) + f.seed, PALE); g.restore();
  }
}
/** Smoke so thick that nobody gets through, in the box q: it comes out of a chimney's mouth in the middle of the box's lower edge and widens to fill the box. */
export function thickSmoke(g, X, Y, S, q, t) {
  for (let i = 0; i < 34; i++) {
    const a = (i * .618 + t * .12) % 1, edge = Math.min(1, .3 + a * 14, (1 - a) * 5), wide = .22 + .78 * Math.min(1, a * 3.2);
    g.save(); g.translate(X(q.x + q.w * (.5 + (rnd(i * 5 + 1) - .5 + .14 * Math.sin(i * 2.4 + t * .8)) * wide)), Y(q.y + q.h * (1 - a) - .1)); g.scale(S, S); g.globalAlpha = .82 * edge;
    cloud(g, .34 + .36 * Math.min(1, a * 4) + a * .7, i, t * (i % 2 ? .4 : -.3) + i, THICK); g.restore();
  }
}
