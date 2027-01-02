// The map comes out of his pocket: he takes it folded in his hand, and it unfolds over the whole picture. When he is not in sight it comes from the middle. As it is put away the same
// goes backwards. The picture of the game stays where it is meanwhile, and nothing in the game moves him.
import { place, poly, rect, line } from './paint.js';

const TAKE = .4, UNFOLD = .6, POCKET = .4, FASTER = 1.3; // seconds: out of the pocket and open; a part of TAKE, the hand in the pocket; how much faster it goes away
const COLS = 6, WIDE = .42, HIGH = .56; // the folds side by side; the folded map in tiles
const PAPER = '#f3dfae', INK = '#10141f';
const clamp = (k) => Math.max(0, Math.min(1, k)), smooth = (k) => k * k * (3 - 2 * k), part = (k, a, b) => smooth(clamp((k - a) / (b - a))), mix = (a, b, k) => a + (b - a) * k;

export function createPaper() {
  let at = 0, to = 0, sheet = null; const ALL = TAKE + UNFOLD;
  return {
    /** Is it on its way, neither in the pocket nor wholly open? */
    get moving() { return at !== (to ? ALL : 0); },
    get opening() { return !!to; },
    /** Opens it or puts it away, `atOnce` without his hands. */
    turn(open, atOnce = false) { to = open ? 1 : 0; if (atOnce) at = to * ALL; },
    step(dt) { at = Math.max(0, Math.min(ALL, at + (to ? dt : -dt * FASTER))); },
    /** What his hands do, for hero.js. */
    get hands() { return !this.moving ? undefined : at < TAKE * POCKET ? 'pocket' : 'show'; },
    /** Over the picture of the game: x, y is his hand or the middle of the picture in pixels, S a tile, and `map(g)` paints the open map, W by H. */
    draw(g, W, H, ratio, x, y, S, map) {
      if (at <= TAKE) { const k = part(at, TAKE * POCKET, TAKE * .8); if (k) place(g, x, y - HIGH * .3 * S * k, S * mix(.4, 1, k), folded); return; }
      const u = (at - TAKE) / UNFOLD, w = Math.round(W * ratio), h = Math.round(H * ratio);
      sheet ??= document.createElement('canvas'); if (sheet.width !== w || sheet.height !== h) { sheet.width = w; sheet.height = h; }
      const m = sheet.getContext('2d'); m.setTransform(ratio, 0, 0, ratio, 0, 0); map(m);
      g.fillStyle = `rgba(7,11,32,${.6 * u})`; g.fillRect(0, 0, W, H);
      // it grows towards the eye, the lower half turns down, and the folds straighten
      const zoom = mix(2 * HIGH * S / H, 1, part(u, 0, 1)), down = part(u, .05, .55), flat = part(u, .2, 1), narrow = mix(Math.min(1, WIDE * S / (W * 2 * HIGH * S / H)), 1, flat);
      const one = W / COLS, half = H / 2, go = part(u, 0, .85), cx = mix(x, W / 2, go), cy = mix(y - HIGH * .3 * S, H / 2, go), rim = 12 * (1 - u) / zoom, cover = 1 - part(u, .1, .5);
      const left = cx - W * zoom * narrow / 2, top = cy - half * zoom * (1 + down) / 2, lean = one * zoom * .22 * (1 - narrow);
      for (const low of [1, 0]) {
        const tall = low ? down : 1; if (tall < .01) continue;
        for (let i = 0; i < COLS; i++) {
          const up = i % 2 ? -1 : 1; g.save();
          g.transform(zoom * narrow, up * lean / one, 0, zoom * tall, left + i * one * zoom * narrow, top + low * half * zoom - (up - 1) * lean / 2);
          g.fillStyle = PAPER; const l = i ? 0 : rim, r = i === COLS - 1 ? rim : 0; g.fillRect(-l, low ? 0 : -rim, one + l + r + .6, half + rim);
          g.drawImage(sheet, i * w / COLS, low * h / 2, w / COLS, h / 2, 0, 0, one + .6, half + (low ? 0 : .6));
          if (cover) { g.globalAlpha = cover; g.fillRect(0, 0, one + .6, half); }
          g.globalAlpha = (1 - flat) * (i % 2 ? .34 : .06) + (low ? (1 - down) * .4 : 0); g.fillStyle = INK; g.fillRect(-l, low ? 0 : -rim, one + l + r + .6, half + rim);
          g.restore();
        }
      }
    },
  };
}
/** The folded map, its middle at 0,0: the way in dashes, and a cross. */
function folded(g) {
  const w = WIDE / 2, h = HIGH / 2;
  rect(g, INK, -w - .035, -h - .035, WIDE + .07, HIGH + .07); rect(g, PAPER, -w, -h, WIDE, HIGH); rect(g, '#fff3cf', -w, -h, .05, HIGH); poly(g, '#d9bd84', w - .08, -h, w, -h, w, h, w - .08, h);
  g.setLineDash([.06, .045]); line(g, '#a34a2a', .035, -.13, -.18, -.02, -.06, -.1, .05, .02, .14); g.setLineDash([]);
  for (const d of [-1, 1]) line(g, '#d8283a', .045, .02, .13 - d * .055, .12, .13 + d * .055);
}
