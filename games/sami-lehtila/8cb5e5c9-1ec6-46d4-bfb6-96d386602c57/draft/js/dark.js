// The dark of the rooms that have `dark: true` in their file: one sees only round Viljo, a little without a lantern and
// far with one, whose light swells and shrinks. A lamp of the room (kit.js, lamp) lights its own place. On a ladder down through the earth of a yard the dark comes little by little. The red of the enemies' eyes is seen in the dark too. It is not drawn on the map nor in the wishes view. How far one sees is in tune.js, `dark`.
import { FLOORS, HOUSE_W, ROOM_LIST, X_MAX, X_MIN } from './house.js';
import { ITEMS } from './items.js';
import { red, rnd } from './paint.js';
import { LAMPS } from './registry.js';
import { TUNE } from './tune.js';

const LANTERNS = ITEMS.filter((it) => it.lamp).map((it) => it.id), SLIDE = 5, SHINE = .095; // tiles in which the dark grows from the side of a lit part; how far the red of an eye shines from its middle, in an enemy's own units
const sheet = typeof document === 'undefined' ? null : document.createElement('canvas');
let far = null, over = 0, seenAt = 0; // how far one sees now and how much of the dark there is, eased; when that was
const LIGHT = [[0, 1], [.45, 1], [.7, .72], [.88, .25], [1, 0]]; // how much light there is at each part of the way to its edge
const lightAt = (k) => { const i = LIGHT.findIndex(([at]) => at >= k); if (i < 1) return i ? 0 : 1; const [a, from] = LIGHT[i - 1], [b, to] = LIGHT[i]; return from + (to - from) * (k - a) / (b - a); };
const DUSK = [1, FLOORS.cellar + .5]; // on a ladder through the earth of a yard: how deep his feet are when the dark begins and when it is whole
/** How swollen the lantern's light is at a moment, 0..1. It swells and shrinks by turns, no two alike: a turn takes .7 to 1.3 times
 *  its half of the beat, swells to between .75 and 1 and shrinks to between 0 and .25. It follows from the time alone, so a moment always looks the same. */
export function swellAt(t, beat) {
  const at = (n) => n + (rnd(n) - .5) * .3, to = (n) => (n % 2 ? .75 : 0) + rnd(n + .5) * .25; // when turn n begins, in turns, and from where
  const now = t / beat * 2, n = now < at(Math.floor(now)) ? Math.floor(now) - 1 : now >= at(Math.floor(now) + 1) ? Math.floor(now) + 1 : Math.floor(now);
  const k = (now - at(n)) / (at(n + 1) - at(n)); return to(n) + (to(n + 1) - to(n)) * (.5 - .5 * Math.cos(k * Math.PI));
}
/** Paints it over the picture. X and Y turn tiles into pixels, S is a tile. `spied`: the eyes in the picture (spyEyes, paint.js). `cover`: how much of what is at a height is covered (storey.js), so that a lamp comes into sight with its room. */
export function drawDark(g, X, Y, S, W, H, p, items, t, spied = [], cover = () => 0) {
  const earth = p.y > DUSK[0] && (p.x < 0 || p.x > HOUSE_W);
  const rooms = ROOM_LIST.filter((r) => r.dark && X(r.x + r.w) > 0 && X(r.x) < W && ((earth && r.y > FLOORS.cellar) || (Y(r.y + r.h) > -S * 4 && Y(r.y) < H + S * 2))); if (!rooms.length || !sheet) { far = null; return; }
  const { own, lantern, times, beat, black, through } = TUNE.dark, lamp = LANTERNS.some((id) => items.has(id)), dt = far === null ? 0 : Math.max(0, Math.min(.1, t - seenAt));
  const k = far === null ? 1 : 1 - Math.exp(-6 * dt), below = earth ? Math.min(1, (p.y - DUSK[0]) / (DUSK[1] - DUSK[0])) : p.y - .75 > FLOORS.cellar + .5 || !rooms.some((r) => r.y > FLOORS.cellar) ? 1 : 0; // the sewer is dark once he is in it, as the picture goes down to it (floorSeen)
  const want = lamp ? lantern : own, swell = lamp ? Math.sqrt(1 + (times - 1) * swellAt(t, beat)) : 1; // the eye measures the lit area, not how far it reaches
  far = (far ?? want) + (want - (far ?? want)) * k; over += (below - over) * k; seenAt = t;
  const now = g.getTransform(), { width, height } = g.canvas; if (sheet.width !== width || sheet.height !== height) { sheet.width = width; sheet.height = height; }
  const d = sheet.getContext('2d'); d.setTransform(1, 0, 0, 1, 0, 0); d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, width, height); d.setTransform(now);
  for (const r of rooms) {
    // the parts of the sewer are one space, and the earth over and under them is as dark
    const deep = r.y > FLOORS.cellar, top = deep ? FLOORS.cellar - 60 : r.y, bottom = r.y + r.h + (deep ? 60 : 0), lit = (x) => ROOM_LIST.some((o) => !o.dark && o.y === r.y && Math.abs(x - o.x - o.w / 2) < o.w / 2);
    const from = r.x <= X_MIN ? -S * 9 : X(r.x), to = r.x + r.w >= X_MAX ? W + S * 9 : X(r.x + r.w), color = '#04060a';
    d.fillStyle = color;
    if (r.open && (lit(r.x - .1) || lit(r.x + r.w + .1))) {
      const wide = (to - from) / S, shade = d.createLinearGradient(from, 0, to, 0); shade.addColorStop(0, lit(r.x - .1) ? `${color}00` : color); shade.addColorStop(SLIDE / wide, color); shade.addColorStop(1 - SLIDE / wide, color); shade.addColorStop(1, lit(r.x + r.w + .1) ? `${color}00` : color); d.fillStyle = shade;
    }
    const left = Math.floor(from), wide = Math.ceil(to) - left; d.fillRect(left, Y(top), wide, (bottom - top) * S);
  }
  // what he lights, swelling and shrinking, with a little flicker
  const R = far * S * swell * (1 + (lamp ? Math.sin(t * 8.3) * .01 + Math.sin(t * 13.7 + 1) * .008 + Math.sin(t * 24.1 + 2) * .006 : 0)), x = X(p.x), y = Y(p.y - .8), hole = d.createRadialGradient(x, y, 0, x, y, R);
  for (const [k, a] of LIGHT) hole.addColorStop(k, `rgba(0,0,0,${a})`);
  d.globalCompositeOperation = 'destination-out'; d.fillStyle = hole; d.fillRect(x - R, y - R, R * 2, R * 2);
  // the lamps on the walls, each flickering a little to a beat of its own
  const lamps = LAMPS.map((q) => ({ ...q, x: X(q.x), y: Y(q.y), room: ROOM_LIST.find((r) => r.file === q.file), R: q.reach * S * (1 + Math.sin(t * 2.1 + q.x) * .015 + Math.sin(t * 17 + q.x) * .008) })).filter((q) => q.x > -q.R && q.x < W + q.R && q.y > -q.R && q.y < H + q.R);
  // its light stays between the ceiling and the floor of its room
  const round = (c, q, stops) => { c.save(); c.globalAlpha *= 1 - cover(q.room.y + q.room.h / 2); c.beginPath(); c.rect(q.x - q.R, Y(q.room.y), q.R * 2, (q.room.h + .5) * S); c.clip(); const light = c.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.R); for (const [k, color] of stops) light.addColorStop(k, color); c.fillStyle = light; c.fillRect(q.x - q.R, q.y - q.R, q.R * 2, q.R * 2); c.restore(); };
  for (const q of lamps) round(d, q, LIGHT.map(([k, a]) => [k, `rgba(0,0,0,${a})`]));
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = black * over; g.drawImage(sheet, 0, 0); g.restore();
  if (lamp && over > .01) { g.globalAlpha = over; const glow = g.createRadialGradient(x, y, 0, x, y, R * .8); glow.addColorStop(0, '#ffc85a26'); glow.addColorStop(1, '#ffc85a00'); g.fillStyle = glow; g.fillRect(x - R, y - R, R * 2, R * 2); g.globalAlpha = 1; }
  if (over > .01) { g.globalAlpha = over; for (const q of lamps) { round(g, q, [[0, `${q.color}66`], [.5, `${q.color}30`], [1, `${q.color}00`]]); round(g, { ...q, R: S * 1.1 }, [[0, '#fff0e0'], [.12, '#ffd0c0'], [.25, `${q.color}d0`], [.5, `${q.color}50`], [1, `${q.color}00`]]); } g.globalAlpha = 1; }
  // the red of the eyes in a dark room is seen through the dark, `through` of it, and shines a little over its edge
  for (const { m, reds, open, alpha } of spied) {
    const ex = (reds[0][0] + reds[1][0]) / 2, ey = reds[0][1];
    const ux = (m.a * ex + m.c * ey + m.e - now.e) / now.a, uy = (m.b * ex + m.d * ey + m.f - now.f) / now.d, r = rooms.find((q) => ux >= X(q.x) && ux < X(q.x + q.w) && uy >= Y(q.y) && uy < Y(q.y + q.h));
    const hid = r ? black * over * (1 - Math.max(lightAt(Math.hypot(ux - x, uy - y) / R), ...lamps.map((q) => lightAt(Math.hypot(ux - q.x, uy - q.y) / q.R)))) : 0, k = Math.min(1, hid * 4) * alpha * through * (r ? 1 - cover(r.y + r.h / 2) : 1); if (k < .01) continue; // all of that already where the dark only begins
    g.save(); g.beginPath(); g.rect(X(r.x) - S, Y(r.y), (r.w + 2) * S, r.h * S); g.clip(); g.setTransform(m);
    for (const [ix, iy] of reds) {
      g.save(); g.translate(ix, iy); g.scale(1, Math.min(1, open)); g.globalAlpha = k * TUNE.dark.eyes;
      const halo = g.createRadialGradient(0, 0, .03, 0, 0, SHINE); halo.addColorStop(0, '#ff3a2a'); halo.addColorStop(.45, '#ff3a2a66'); halo.addColorStop(1, '#ff3a2a00'); g.fillStyle = halo; g.fillRect(-SHINE, -SHINE, SHINE * 2, SHINE * 2); g.restore();
    }
    g.globalAlpha = k; for (const at of reds) red(g, at, open);
    g.restore();
  }
}
