// He holds up what he has found (items.js, `show`): the rooms stand still, a burst comes behind it once it is up and fades as he takes it down before him, and he thinks of what is wrong with it.
// The remote control is slimy and its batteries have leaked. He throws them away one at a time, and it goes to the row clean, and he is left
// wondering where to get new ones. A jump or a tap passes it. The time of the rooms does not go on meanwhile (main.js), so it keeps its own.
import { ICON, STEP, rowAt } from './carried.js';
import { control, slimyControl } from './control.js';
import { battery, leaking, leftOf, puddle, stepBatteries, thrown } from './battery.js';
import { batteries } from './quest.js';
import { bubble } from './thought.js';
import { place, poly } from './paint.js';
import { roomOf } from './danger.js';

// seconds from its beginning: the thought comes, turns to the batteries, the first flies, it turns to the clean one, that goes to the row, the question goes, the end
const THINKS = 1.2, SEES = 2.3, THROWS = 3.3, CLEAN = 4.5, GOES = 5.3, ASKS = 5.6, FADES = 7.4, END = 7.7, FLY = .8, HELD = .5, GROW = .25, POP = .22;
// the burst comes when his arm is up, and fades as he takes it down (LOWERS, for LOWER seconds); its middle is his palm, from his own middle in squares
const BURSTS = .3, AHEAD = .2, UP = .62, BURST = .63, LOWERS = 1.1, LOWER = .3;
// [when, vx ahead of him, vy, spin]: the first high over his shoulder, the second low ahead
const TOSSES = [[THROWS, -3.4, -10, -11], [THROWS + .6, 4.7, -5.2, 7]], FLICK = .32, SWING = 1.1;
const HELD_UP = { armF: 2.75, foreF: 3.05, armB: -.75, foreB: .9, head: -.22, lean: -.06 }, BEFORE_HIM = { armF: .2, foreF: 1.05, armB: -.12, foreB: .1, head: .2, lean: .03 }; // his joints (hero.js)
const smooth = (k) => k * k * (3 - 2 * k), clamp = (k) => Math.max(0, Math.min(1, k));

export function beginShow(world, p, id) { world.show = { id, age: 0, face: p.face }; p.vx = 0; p.showing = p.shows = true; }
const letDown = (p) => { p.showing = p.shows = false; p.arms = undefined; };
/** How far down he has taken it, 0..1. */
const lowered = (s) => smooth(clamp((s.age - LOWERS) / LOWER));
/** Is the thing not in the row yet? */
export const isShown = (world, id) => world.show?.id === id && world.show.age < GOES + FLY;
/** Goes on. True as it is over. */
export function stepShow(world, p, dt, passed) {
  const s = world.show, was = s.age; s.age += dt; if (passed && was > HELD) s.age = END;
  for (const [when, vx, vy, spin] of TOSSES) if (was < when && s.age >= when && s.age < END) world.thrown = [...(world.thrown ?? []), thrown(p.x + s.face * .45, p.y - 1.1, vx * s.face, vy, spin * s.face)];
  p.showing = s.age < LOWERS; const k = lowered(s), flick = TOSSES.reduce((sum, [when]) => sum + Math.sin(clamp((s.age - when + FLICK / 2) / FLICK) * Math.PI), 0) * SWING; // the hand jerks up at each throw
  p.arms = k > 0 && s.age < CLEAN ? Object.fromEntries(Object.keys(HELD_UP).map((j) => [j, HELD_UP[j] + (BEFORE_HIM[j] - HELD_UP[j]) * k + (j === 'armF' || j === 'foreF' ? flick : 0)])) : undefined;
  if (s.age < END) return false;
  world.show = null; letDown(p); return true;
}
/** The batteries go on also after the show. His arm comes down also when a new game cut it short. */
export function stepThrown(world, p, dt) { if (p.shows && !world.show) letDown(p); if (world.thrown?.length) world.thrown = stepBatteries(world.thrown, dt, roomOf(p)); }
export function drawThrown(g, world, X, Y, S) {
  for (const b of world.thrown ?? []) { g.save(); g.globalAlpha *= leftOf(b); place(g, X(b.x), Y(b.y), S, () => { puddle(g, b); battery(g, b); }); g.restore(); }
}

const star = (n, r, inner, turn) => Array.from({ length: n * 2 }, (_, i) => { const a = i / n * Math.PI + turn, q = (i % 2 ? inner : r) * (1 + (i % 4 ? 0 : .12)); return [Math.cos(a) * q * 1.12, Math.sin(a) * q]; }).flat();
/** Behind what he holds up: a burst as in a comic, x, y his own middle in pixels. */
export function drawBurst(g, world, x, y, S, now) {
  const s = world.show; if (!s) return;
  const k = clamp((s.age - BURSTS) / POP), out = clamp((s.age - LOWERS) / LOWER), size = S * BURST * (k + Math.sin(k * Math.PI) * .25) * (1 + Math.sin(now * 5) * .02); if (size <= 0 || out >= 1) return;
  g.save(); g.globalAlpha *= 1 - out;
  place(g, x + S * AHEAD * s.face, y - S * UP, size, () => {
    poly(g, '#15171f', ...star(13, 3.05, 2.05, .1)); poly(g, '#ff5a3c', ...star(13, 2.85, 1.95, .1)); poly(g, '#ffd24a', ...star(13, 2.4, 1.6, .22)); poly(g, '#fff6cf', ...star(13, 1.75, 1.2, .1));
  });
  g.restore();
}
/** What he holds up, in his hand at hx, hy. */
export function drawHeldUp(g, world, hx, hy, S, now) {
  const s = world.show; if (!s || s.age >= CLEAN) return;
  const size = 1.15 - .4 * lowered(s); // he takes it down smaller, so that it does not hide him
  place(g, hx, hy - S * size * .43, S * size, () => { if (s.age < TOSSES[1][0]) slimyControl(g, now); else control(g); }, Math.sin(now * 7) * .06);
}
/** What he thinks of; x, y is the crown of his head. `seat` is how many things are in the row already. */
export function drawShow(g, world, x, y, S, W, now, seat) {
  const s = world.show; if (!s || s.age < THINKS || s.age >= END) return;
  const t = s.age, k = clamp((t - THINKS) / GROW) * (1 - clamp((t - FADES) / GROW)); if (k <= 0) return;
  g.save(); const [cx, cy, u] = bubble(g, x, y, S, W, now, k);
  const swap = (from, to = Infinity) => clamp((t - from) / GROW) * (1 - clamp((t - to + GROW) / GROW)) * k; // it grows in and shrinks away
  const put = (size, look, dx = 0, turn = 0) => { if (size > 0) place(g, cx + dx * u, cy, u * size, look, turn); };
  put(swap(THINKS, SEES) * 1.15, () => slimyControl(g, now), 0, .15);
  for (const way of [-1, 1]) put(swap(SEES, CLEAN) * 1.05, () => leaking(g, now, way * .2 + .3, { turn: -Math.PI / 2 + way * .16, yaw: .5 + Math.sin(now * 1.6) * .25, roll: now * 1.2 * way }), way * .36);
  if (t < GOES) put(swap(CLEAN) * 1.15, () => control(g), 0, .15);
  const asks = swap(ASKS);
  if (asks) {
    put(asks * 1.25, () => { g.translate(0, .6); batteries(g); }, -.42);
    g.fillStyle = '#1a1d2c'; g.font = `800 ${Math.round(u * 1.2 * asks)}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', cx + u * .52, cy + u * .04);
  }
  g.restore();
  if (t >= GOES && t < GOES + FLY) {
    const f = smooth((t - GOES) / FLY), row = rowAt(W), to = row.x + seat * STEP;
    place(g, cx + (to - cx) * f, cy + (row.y - cy) * f - Math.sin(f * Math.PI) * 30, u * 1.15 + (ICON - u * 1.15) * f, () => control(g), .15 * (1 - f));
  }
}
