// The end of a game, in pictures: the dark closes round Viljo where he lies, his head drops
// into the middle of it and fades to black and white, his ten lives tumble away one after another, and he after them the other way round. Then the game begins anew.
// Jump or a finger, held, passes it (pass.js).
import { drawHead } from './hero.js';
import { place, poly, ring } from './paint.js';
import { LIVES } from './danger.js';

export const FALLING = 1.2; // seconds he falls at most before the scene begins
const CLOSE = .5, DROP = .3, OUT = .8, EACH = .09, LAST = OUT + LIVES * EACH, END = LAST + 1.3; // seconds from its start: the dark is closed, the head comes, the lives go, one so long after another, he goes, and after a moment of dark all is over
const PALES = .97, PALING = .45, PALE = PALES + PALING; // his colours begin to go when the first lives are on their way, and are gone before he goes (Sami 29.12.2026)
const TURN = 6.25, SPIN = 8.3, FALL = 15.6; // radians a second, his and the small ones', and how their fall gathers speed: they all drop out of the picture over its lower edge, and fade on the way so that the last of them goes there (Sami 29.12.2026)
const EARLY = .3; // the small ones lose their colours as slowly as he does, and begin so long before they drop (Sami 29.12.2026)
const WHOLE = .5; // his head fades only when it is well on its way down: this part of the time of its fall it is seen whole (Sami 29.12.2026)
const clamp = (k) => Math.max(0, Math.min(1, k)), PX = 256;

let grey = null, plain = null;
function head(dead) {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = PX; drawHead(g, PX * .53, PX * .9, PX * 1.04);
  if (dead) { // its colours go; the grey left round it is cut off with the head itself
    g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(0, 0, PX, PX);
    g.globalCompositeOperation = 'destination-in'; g.drawImage(plain, 0, 0);
  }
  return c;
}
/** Begins at the game's time t0. */
export function createGameOver(t0) {
  plain ??= head(false); grey ??= head(true);
  return {
    since: t0,
    /** Told every step; true when it is over. */
    step: (t) => t - t0 >= END,
    /** x, y: where he lies in the picture. */
    draw(g, W, H, x, y, t) {
      const a = t - t0, k = clamp(a / CLOSE), S = Math.min(W / 9, H / 7), cx = W / 2, cy = H / 2 - S * .4;
      g.save(); g.fillStyle = '#070b20'; g.beginPath(); g.rect(0, 0, W, H); if (k < 1) g.arc(x, y, Math.hypot(W, H) * (1 - k) ** 2, 0, Math.PI * 2, true); g.fill();
      const f = clamp((a - DROP) / .35), after = Math.max(0, a - DROP - .35);
      const falls = Math.max(0, a - LAST), Y = cy + falls * falls * S * FALL;
      const left = (age, from, r) => clamp(1 - age / Math.sqrt(((H - from) / S + r) / FALL)); // how much is seen of what has fallen so long from there; nothing when it is past the edge
      if (a > DROP && Y < H + S * 2.5) {
        const up = (1 - f * f) * (H / S / 2 + 2) + Math.abs(Math.sin(after * 9)) * Math.exp(-after * 5); // it falls in, and bounces
        g.save(); g.globalAlpha = 1 - clamp(1 - left(falls, cy, 2.2) / (1 - WHOLE)) ** 2; // slowly at first and then faster and faster (Sami 29.12.2026)
        g.translate(cx, Y); g.rotate(-falls * TURN);
        place(g, 0, 0, S, () => {
          poly(g, '#ffffff14', ...ring(14, 2.1, a * .3));
          g.save(); g.translate(0, -up); g.rotate(-.5 * f - .25 * (1 - Math.exp(-after * 5))); if (a < PALE) g.drawImage(plain, -1.6, -1.6, 3.2, 3.2); if (a > PALES) { g.globalAlpha *= clamp((a - PALES) / (PALE - PALES)); g.drawImage(grey, -1.6, -1.6, 3.2, 3.2); } g.restore();
        });
        g.restore();
      }
      // stars go round his head; when he falls they are spun out of their orbit, each the way it was going and outwards, and drop too (Sami 29.12.2026)
      if (f === 1) place(g, cx, cy, S, () => {
        g.globalAlpha = left(falls, cy, 5); // they are thrown up first, and take longer
        for (let i = 0; i < 5; i++) {
          const b = (after - falls) * 5 + i / 5 * Math.PI * 2, c = Math.cos(b), n = Math.sin(b), size = .2 + .06 * n;
          const x = c * 1.7 + (c * 4 - n * 8.5) * falls, y = -1.55 + n * .35 + (c * 1.75 - 4) * falls + falls * falls * FALL;
          poly(g, '#ffe37a', ...ring(10, size, b * .5 + falls * 9).map((v, q) => v * (Math.floor(q / 2) % 2 ? .42 : 1) + (q % 2 ? y : x)));
        }
      });
      for (let i = 0; i < LIVES; i++) { // the last one first
        const age = a - OUT - (LIVES - 1 - i) * EACH, gone = Math.max(0, age), s = S * .62, y = cy + S * 2.7 + gone * gone * S * FALL; if (k < 1 || y > H + s) continue;
        const seen = left(gone, cy + S * 2.7, .4), pale = clamp((age + EARLY) / PALING), over = seen * pale; // the grey one over the coloured one, together as much seen as one alone
        g.save(); g.translate(cx + (i - (LIVES - 1) / 2) * s, y); g.rotate(gone * SPIN);
        if (pale < 1) { g.globalAlpha = (seen - over) / (1 - over); g.drawImage(plain, -s / 2, -s / 2, s, s); }
        if (pale > 0) { g.globalAlpha = over; g.drawImage(grey, -s / 2, -s / 2, s, s); }
        g.restore();
      }
      g.restore();
    },
  };
}
