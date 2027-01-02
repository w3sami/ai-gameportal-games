// A scene is passed by holding jump for a second, or a finger on the picture (Sami 1.1.2027). Meanwhile the lower right corner has the sign of it: a disc with the
// mark of fast forward, a yellow ring that fills round it as he holds, and beside it the key to hold: the space bar, or the button of his controller. Let go, and the ring drains.
import { key } from './hints.js';
import { place, poly, ring } from './paint.js';

const HOLD = 1, DRAINS = 3, FADE = 4, AGAIN = .6; // seconds to hold; how many times as fast the ring drains; how fast the sign comes and goes, a second; seconds from a chapter passed to when the next one can be
const R = 25, EDGE = 26, KEY = 42, BUTTON = 124; // pixels: the disc, from the edges of the window, the key's size, and the room of the button for a jump on a touch screen
const DISC = ring(32, 1);
let scene = null, on = false, k = 0, a = 0, done = 0; // what is on, whether it was pressed for since it began, how full the ring is, how well the sign is seen, seconds since it was passed

/** Once a step. what: the scene that is on and can be passed, or null; pressed: jump or a touch began now; held: it is down. True as the scene is passed. */
export function stepPass(what, pressed, held, dt) {
  if (what !== scene) { scene = what; on = false; done = 0; if (what) k = 0; } // what was held since before is no press
  if (!what) return false;
  if (done) { done += dt; if (!held) on = false; if (!what.chapters || done < AGAIN || on) return false; done = 0; k = 0; }
  if (pressed) on = true; if (!held) on = false;
  k = on ? Math.min(1, k + dt / HOLD) : Math.max(0, k - dt * DRAINS / HOLD);
  if (k < 1) return false;
  done = dt; return true;
}
/** The sign, over the picture, W by H pixels. shows: may it be seen; touch: there are no keys. */
export function drawPass(g, W, H, t, dt, shows, touch) {
  a = Math.max(0, Math.min(1, a + (shows && scene && !done ? dt : -dt) * FADE)); if (!a) return;
  const x = W - EDGE - R - (touch ? BUTTON : 0), y = H - EDGE - R;
  g.save(); g.globalAlpha = a * (k > 0 ? 1 : .8);
  place(g, x, y, R, () => {
    poly(g, '#10141f', ...DISC.map((v) => v * 1.2)); poly(g, '#3a4454', ...DISC.map((v) => v * 1.1)); poly(g, '#1b2130', ...DISC.map((v) => v * .84));
    if (k > 0) { g.strokeStyle = '#ffd24a'; g.lineWidth = .26; g.beginPath(); g.arc(0, 0, .97, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); g.stroke(); }
    for (const at of [-.44, .06]) poly(g, k > 0 ? '#ffd24a' : '#eef3f7', at, -.38, at + .48, 0, at, .38);
  });
  if (!touch) place(g, x - R * 1.2 - 14 - KEY / 2, y, KEY, () => key(g, { k: 'jump', beat: k > 0 ? 0 : 1 - t / 1.2 % 1 }, t));
  g.restore();
}
