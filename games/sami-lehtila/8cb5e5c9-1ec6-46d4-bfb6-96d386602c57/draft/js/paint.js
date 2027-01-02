// Drawing tools. Every look works in tiles with 0,0 at the bottom centre, y up
// negative, facing right; `place` moves and scales the canvas there. Shapes are
// low-poly: flat angular faces, a light side and a dark one.

const shades = new Map();
/** The colour k steps lighter (k > 0) or darker (k < 0), k in -1..1. */
export function shade(hex, k) {
  const id = hex + k;
  if (!shades.has(id)) {
    const to = k > 0 ? 255 : 0, a = Math.abs(k);
    shades.set(id, '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - a) + to * a).toString(16).padStart(2, '0')).join(''));
  }
  return shades.get(id);
}
// The eye has to find the trash and the way to it at a glance, so the room steps back:
// what is greyed loses colour and also light and contrast, down towards HAZE. Trash and
// whatever is awake keep all of theirs. 0 = as painted, 1 = grey and as far back as it goes.
// DECOR_GREY is for what one cannot stand on.
export const WALL_GREY = .48, THINGS_GREY = .48, DECOR_GREY = .66;
const HAZE = [46, 49, 60], DEPTH = .85;
let grey = 0;
const tones = new Map();
function tone(hex) {
  if (!grey || hex[0] !== '#') return hex;
  if (hex.length < 7) hex = hex.replace(/[0-9a-f]/gi, '$&$&');
  const id = hex + grey;
  if (!tones.has(id)) {
    const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), l = c[0] * .3 + c[1] * .59 + c[2] * .11;
    tones.set(id, '#' + c.map((v, i) => { const dull = v + (l - v) * grey; return Math.round(dull + (HAZE[i] - dull) * grey * DEPTH); }).map((v) => v.toString(16).padStart(2, '0')).join('') + hex.slice(7));
  }
  return tones.get(id);
}
export function greyed(amount, fn) { const before = grey; grey = Math.round(amount * 20) / 20; try { fn(); } finally { grey = before; } }
export const poly = (g, color, ...pts) => { g.fillStyle = typeof color === 'string' ? tone(color) : color; g.beginPath(); for (let i = 0; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); g.fill(); };
export const rect = (g, color, x, y, w, h) => { g.fillStyle = tone(color); g.fillRect(x, y, w, h); };
export const line = (g, color, width, ...pts) => { g.strokeStyle = tone(color); g.lineWidth = width; g.beginPath(); for (let i = 0; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.stroke(); };
export const rnd = (n) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
export const pick = (list, n) => list[Math.floor(rnd(n) * list.length)];

export function place(g, x, y, S, fn, turn = 0, flip = 1, pivot = 0) {
  g.save(); g.translate(x, y - pivot * S); g.rotate(turn); g.scale(S * flip, S); g.translate(0, pivot);
  try { fn(g); } finally { g.restore(); }
}
export const ring = (n, r, from = 0) => Array.from({ length: n }, (_, i) => [Math.cos(from + i / n * Math.PI * 2) * r, Math.sin(from + i / n * Math.PI * 2) * r]).flat();
// The eyes drawn while spyEyes runs, for dark.js to make them glow: { m: where, reds, open, alpha }.
let spied = null;
/** Notes in `list` the eyes that `fn` draws; k: how much of them is seen, 0..1; dark: they are in a dark room, where the brow does not cover the red. */
export function spyEyes(list, k, fn, dark = false) { spied = { list, k, dark }; try { fn(); } finally { spied = null; } }
// Where he is on the canvas, for the eyes to follow.
let him = null;
export function lookAt(g, x, y) { const m = g.getTransform(); him = [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]; }
/** The direction from x, y towards him, 1 long, in the units being drawn in. */
export function gaze(g, x, y) {
  if (!him) return [1, 0];
  const m = g.getTransform(), det = m.a * m.d - m.b * m.c, px = him[0] - m.e, py = him[1] - m.f;
  const dx = (m.d * px - m.c * py) / det - x, dy = (m.a * py - m.b * px) / det - y, far = Math.hypot(dx, dy);
  return far > .01 ? [dx / far, dy / far] : [1, 0];
}
/** The red of an eye, its middle at ix, iy. */
export const red = (g, [ix, iy], open) => poly(g, '#c3152b', ix - .038, iy - .045 * open, ix + .038, iy - .045 * open, ix + .038, iy + .045 * open, ix - .038, iy + .045 * open);
// Angry eyes, `open` 0..1: the sign that this one is alive. They follow him.
export function eyes(g, [x, y], open) {
  if (open <= 0) return;
  const [lx, ly] = gaze(g, x, y), reds = [-1, 1].map((d) => [x + d * .1 + lx * .042, y + (.012 + ly * .034) * open]);
  if (spied) spied.list.push({ m: g.getTransform(), reds, open, alpha: g.globalAlpha * spied.k });
  for (const d of [-1, 1]) {
    const ex = x + d * .1, r = .095, b = d * .05;
    poly(g, '#fff', ex - r, y - (.05 - b) * open, ex, y - .1 * open - .01, ex + r, y - (.05 + b) * open, ex + r * .7, y + r * open, ex - r * .7, y + r * open);
    if (!spied?.dark) red(g, reds[(d + 1) / 2], open);
    line(g, '#1a1018', .04, ex - r, y - (.09 - b * 1.4) * open - .02, ex + r, y - (.09 + b * 1.4) * open - .02);
    if (spied?.dark) red(g, reds[(d + 1) / 2], open);
  }
}
