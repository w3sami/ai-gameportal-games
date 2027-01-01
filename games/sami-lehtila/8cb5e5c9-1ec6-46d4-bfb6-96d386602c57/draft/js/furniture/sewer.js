// What all the parts of the sewer have in common: the wall of raised bricks with slime running down it, and the sludge
// on the floor, with the pits it runs into. The parts have no walls between them, so the bricks, the moss and the waves go on from one to the next.
import { X_MIN } from '../house.js';
import { PITS, PIT_DEEP } from '../registry.js';
import { line, poly, rect, ring, rnd, shade } from '../props.js';

const GOO = '#8fb52c', PART = 30;
const ringAt = (x, y, n, r, from) => ring(n, r, from).map((v, i) => v + (i % 2 ? y : x));
/** Many four-cornered pieces of one colour as one path. */
function quads(g, color, list) {
  rect(g, color, 0, 0, 0, 0); g.beginPath();
  for (const p of list) { g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); }
  g.fill();
}

// ---- the wall. Every brick stands out from the mortar: lit above and to the left, dark
// below and to the right. Some stand out more and throw a shadow, and one course carries figures.
const BW = 1.2, BH = .52, FIGURES = 7, ACROSS = PART / BW, bricks = new Map();
const TONES = ['#7d7a4c', '#70714a', '#8a7f50', '#66704a'];
function laid(part, w, h) {
  const id = `${part} ${w} ${h}`; if (bricks.has(id)) return bricks.get(id);
  const out = { shadow: [], lit: [], left: [], dark: [], face: TONES.map(() => []), boss: [], bossDark: [] };
  for (let r = 0; r * BH < h; r++) {
    const own = r === FIGURES;
    for (let i = -1; i * BW < w; i++) {
      const n = r * 611 + part * ACROSS + i, far = own ? .11 : .07 + (rnd(n) > .84 ? .06 : 0), x = i * BW + r % 2 * BW / 2 + .04, e = x + BW - .08, b = -r * BH - .03, a = b - BH + .07;
      if (far > .1) out.shadow.push([x + .06, a + .1, e + .1, a + .1, e + .1, b + .11, x + .06, b + .11]);
      out.lit.push([x, a, e, a, e - far, a + far, x + far, a + far]); out.left.push([x, a, x + far, a + far, x + far, b - far, x, b]);
      out.dark.push([x, b, x + far, b - far, e - far, b - far, e - far, a + far, e, a, e, b]);
      out.face[Math.floor(rnd(n + 7) * TONES.length)].push([x + far, a + far, e - far, a + far, e - far, b - far, x + far, b - far]);
      if (own) { const m = (x + e) / 2, y = (a + b) / 2; out.boss.push([m - .28, y, m, y - .13, m, y]); out.boss.push([m, y - .13, m + .28, y, m, y]); out.bossDark.push([m - .28, y, m, y, m + .28, y, m, y + .13]); }
    }
  }
  bricks.set(id, out); return out;
}
/** Slime that has run down the wall from x, up: `long` tiles of it, `wide` at its top. */
function run(g, x, up, wide, long, n) {
  const pts = [x - wide / 2, -up], teeth = Math.max(2, Math.round(wide / .3));
  for (let i = 0; i <= teeth; i++) { const u = x - wide / 2 + (i + .1) / (teeth + .2) * wide, deep = long * (.3 + rnd(n + i * 3) * .7); pts.push(u - .02, -up + deep * .6, u + .06, -up + deep, u + .14, -up + deep * .6, u + .17, -up + deep * .25); }
  pts.push(x + wide / 2 + .1, -up); poly(g, '#4f6b22', ...pts.map((v, i) => v + (i % 2 ? .07 : .05))); poly(g, GOO, ...pts);
}
/** A side tunnel into the dark, with a ring of raised stones and a grate. */
function arch(g, x, r, h) {
  const round = (R, n = 14) => Array.from({ length: n + 1 }, (_, i) => [x - Math.cos(i / n * Math.PI) * R, -h - Math.sin(i / n * Math.PI) * R]).flat();
  poly(g, '#23281d', x - r - .5, 0, ...round(r + .5), x + r + .5, 0);
  for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI, b = (i + .88) / 11 * Math.PI, p = (v, R) => [x - Math.cos(v) * R, -h - Math.sin(v) * R]; poly(g, i % 2 ? '#8d8a68' : '#7b7a5c', ...p(a, r + .42), ...p(b, r + .42), ...p(b, r), ...p(a, r)); poly(g, '#b0ab80', ...p(a, r + .42), ...p(b, r + .42), ...p(b, r + .33), ...p(a, r + .33)); }
  for (const d of [-1, 1]) for (let y = 0; y < h - .1; y += .55) { const q = x + d * (r + .21) - .21; rect(g, '#7b7a5c', q, -y - .5, .42, .48); rect(g, '#b0ab80', q, -y - .5, .42, .07); }
  poly(g, '#0e120f', x - r, 0, ...round(r), x + r, 0); poly(g, '#171d17', x - r * .7, 0, ...round(r * .7), x + r * .7, 0); poly(g, '#0a0d0b', x - r * .42, 0, ...round(r * .42), x + r * .42, 0);
  for (let u = -r + .3; u < r; u += .5) line(g, '#48524b', .09, x + u, 0, x + u, -h - Math.sqrt(Math.max(0, r * r - u * u)));
  line(g, '#48524b', .09, x - r, -h * .9, x + r, -h * .9);
}
/** The wall of a part of the sewer, for `wall` in its file. part: its number from the west, 0..7. arches: side tunnels,
 *  each [x, radius, height of its straight sides]; slime: each [x, how high it begins, how wide, how long], or five of
 *  them from the ceiling when it is left out. */
export const sewerWall = ({ part, arches = [], slime }) => function wall(g, w, h) {
  g.save(); g.beginPath(); g.rect(0, -h, w, h); g.clip();
  const b = laid(part, w, h), n = part * 39;
  rect(g, '#2a2d1f', 0, -h, w, h); quads(g, '#191b13', b.shadow); quads(g, '#c0b983', b.lit); quads(g, '#a09b6a', b.left); quads(g, '#3d3f2a', b.dark);
  b.face.forEach((list, i) => quads(g, TONES[i], list)); quads(g, '#d0c890', b.boss); quads(g, '#45462e', b.bossDark);
  for (const a of arches) arch(g, ...a);
  for (const [x, up, wide, long] of slime ?? Array.from({ length: 5 }, (_, i) => [2.5 + i * 6 + rnd(n + i) * 2.4, h, 1.2 + rnd(n + i * 3) * 1.4, .9 + rnd(n + i * 7) * 1.3])) run(g, x, up, wide, long, part * 50 + x * 7);
  for (const [color, low, more, from] of [['#4c6127', .55, .7, 3], ['#35471d', .4, .4, 2100]]) poly(g, color, 0, 0, ...Array.from({ length: 40 }, (_, i) => [i / 39 * w, -low - rnd(n + i + from) * more]).flat(), w, 0);
  rect(g, '#23271c', 0, -h, w, .22);
  g.restore();
};

// ---- the sludge, painted over him and over what swims in it
/** How deep it is. */
export const DEEP = .42;
const LIP = 1.4, THIN = .4; // from how far the sludge gets thinner towards a pit, and how much of it is left at the edge
/** How high the sludge stands at x of the house: waves, and thinner towards the pits. */
function surfaceAt(x, t) {
  const u = x - X_MIN, far = Math.min(LIP, ...PITS.map((q) => Math.max(0, q.x - x, x - q.x - q.w))) / LIP;
  return (DEEP + Math.sin(u * 1.3 + t * 1.1) * .035 + Math.sin(u * 2.9 - t * 1.7) * .02) * (THIN + (1 - THIN) * far * (2 - far));
}
/** The sludge of a part, for room.light: up to his shins, over the whole floor but the pits. ends: it comes to an end on the right, [full until, dry from]. */
export const sludge = ({ part, ends }) => function sludge(g, { w }, t) {
  const from = part * PART, left = X_MIN + from, last = ends ? ends[1] : w, all = g.globalAlpha, wet = ends ? ends[0] : w;
  const surface = (x) => surfaceAt(x + left, t) * (ends ? Math.max(0, Math.min(1, (ends[1] - x) / (ends[1] - ends[0]))) : 1);
  const pits = PITS.map((q) => [q.x - left, q.x + q.w - left]).filter(([a, b]) => b > 0 && a < last).sort((p, q) => p[0] - q[0]), off = (x, r) => !pits.some(([a, b]) => x + r > a && x - r < b);
  let at = 0;
  for (const [a, b] of [...pits, [last, last]]) {
    const start = at, wide = a - at, n = Math.ceil(wide * 2.5), top = []; at = Math.max(at, b); if (wide <= 0) continue;
    for (let i = 0; i <= n; i++) top.push(start + i / n * wide, -surface(start + i / n * wide));
    const under = (d) => top.map((v, i) => (i % 2 ? Math.min(0, v + d) : v)).reduceRight((out, v, i, list) => (i % 2 ? out : [...out, v, list[i + 1]]), []);
    g.globalAlpha = all * .84; poly(g, '#53661c', start, 0, ...top, a, 0);
    g.globalAlpha = all * .95; poly(g, '#8ea332', ...top, ...under(.09)); poly(g, '#c3cf5a', ...top, ...under(.03));
  }
  g.globalAlpha = all * .95;
  // rafts of scum that drift to and fro
  for (let i = 0; i < 6; i++) { const r = .6 + rnd(from + i) * .4, home = 2 + (i + rnd(from + i * 3) * .6) * (wet - 3) / 6, x = home + Math.sin(t * .23 + i * 2) * .5, y = -surface(x); if (!off(home, r + .8)) continue; poly(g, '#a59a52', x - r, y + .03, x - r * .6, y - .06, x + r * .2, y - .08, x + r, y + .02, x + r * .4, y + .1, x - r * .5, y + .1); poly(g, '#d3c97c', x - r * .6, y - .06, x + r * .2, y - .08, x + r * .1, y - .01, x - r * .5, y); }
  // bubbles swell and burst
  for (let i = 0; i < 9; i++) { const life = t * .55 + i * .37, f = life % 1, x = .8 + rnd(from + Math.floor(life) * 13 + i * 5) * (wet - 1.6), y = -surface(x), r = .05 + .11 * Math.min(1, f * 1.4); if (!off(x, .5)) continue; if (f < .8) { poly(g, '#7f9430', ...ringAt(x, y, 8, r, .2)); poly(g, '#dbe58a', x - r * .6, y - r * .2, x - r * .1, y - r * .75, x, y - r * .3); } else for (const d of [-1, 1]) line(g, '#c3cf5a', .03, x + d * .1, y - .04, x + d * (.1 + (f - .8) * .6), y - .14); }
  g.globalAlpha = all;
};

// ---- a pit in the floor (kit.js, pit), 0,0 at the middle of its opening
const DOWN = 3.4; // tiles under the floor at which all is black
/** The shaft: its far wall of bricks, which goes dark on the way down, and the cut edges of its lining. */
export function pitBehind(g, { w }) {
  const h = w / 2, row = .42;
  rect(g, '#07080a', -h, 0, w, PIT_DEEP);
  g.save(); g.beginPath(); g.rect(-h, 0, w, DOWN); g.clip();
  for (let r = 0; r * row < DOWN; r++) for (let i = -1; i * .8 < w; i++) { const x = -h + i * .8 + r % 2 * .4 + .03, y = r * row + .03, dim = -.35 - Math.min(.6, r * row / DOWN * .75); rect(g, shade(TONES[(r * 3 + i + 4) % 4], dim), x, y, .74, row - .06); }
  g.restore();
  for (const d of [-1, 1]) for (let r = 0; r * row < DOWN; r++) { const wide = r % 2 ? .3 : .44, x = d < 0 ? -h - wide : h, dim = -Math.min(.92, r * row / DOWN); rect(g, shade('#23271c', dim), x - .03, r * row, wide + .06, row); rect(g, shade(r % 2 ? '#8d8a68' : '#7b7a5c', dim), x, r * row + .03, wide, row - .06); rect(g, shade('#b0ab80', dim), x, r * row + .03, wide, .06); }
}
/** Over him: the sludge that runs over both edges and down, and the dark that takes him. */
export function pitBefore(g, { x, w }, t) {
  const h = w / 2, all = g.globalAlpha;
  for (const d of [-1, 1]) {
    const lip = surfaceAt(d < 0 ? x : x + w, t), n = 12, out = [];
    // how far from the wall its face is, bulges running down along it
    const thick = (y) => (.13 + .2 * Math.min(1, y / .5)) * Math.min(1, w / 2.2) + Math.sin(y * 3.4 - t * 6.5 + d) * .045 + Math.sin(y * 7.3 - t * 9 + d * 2) * .02;
    const at = (u, y) => [d * (h - u), y];
    out.push(...at(0, -lip), ...at(.09, -lip * .8)); for (let i = 0; i <= n; i++) { const y = i / n * DOWN; out.push(...at(thick(y), y)); }
    const band = (k) => { const back = []; for (let i = out.length - 2; i >= 0; i -= 2) back.push(out[i] + d * k, out[i + 1] + (i ? 0 : k)); return back; };
    g.globalAlpha = all * .95; poly(g, '#53661c', ...at(0, 0), ...out, ...at(0, DOWN)); poly(g, '#8ea332', ...out, ...band(.11)); poly(g, '#c3cf5a', ...out, ...band(.035));
    // lumps that go down with it, and streaks on the floor that hurry to the edge
    for (let i = 0; i < 4; i++) { const y = ((t * 1.7 + i / 4 + d * .13) % 1) ** 1.5 * DOWN, r = .07 + rnd(i + d) * .05, [a, b] = at(.16, y); poly(g, i % 2 ? '#a59a52' : '#7f9430', a - r, b, a, b - r * 2, a + r, b, a, b + r * 1.4); }
    for (let i = 0; i < 3; i++) { const f = (t * .8 + i / 3) % 1, u = (1 - f * f) * LIP, y = -surfaceAt((d < 0 ? x : x + w) + d * u, t) + .05, [a] = at(-u, 0); g.globalAlpha = all * Math.min(1, f * 4); poly(g, '#dbe58a', a - .16 - f * .12, y, a, y - .025, a + .16 + f * .12, y, a, y + .025); }
    // drops that part from it
    g.globalAlpha = all; for (let i = 0; i < 3; i++) { const f = (t * 1.3 + i / 3 + d * .2) % 1, [a, b] = at(.34 + f * .3 * rnd(i + 5), f * f * DOWN); poly(g, '#8ea332', a - .04, b, a, b - .12, a + .04, b, a, b + .05); }
  }
  const dark = g.createLinearGradient(0, .5, 0, DOWN * .85); dark.addColorStop(0, '#07080a00'); dark.addColorStop(1, '#07080a');
  g.globalAlpha = all; g.fillStyle = dark; g.fillRect(-h - .5, .5, w + 1, PIT_DEEP);
}
