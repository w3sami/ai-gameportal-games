// Northern lights as curtains: each holds a height and a strength for every
// column of a small canvas, which is then stretched over the sky. The
// stretching is also what blurs them.
export const COLS = 200, ROWS = 120;
const HUES = [[90, 255, 170], [70, 235, 215], [150, 120, 255], [255, 110, 200]];

function sprite([r, g, b]) {
  const c = document.createElement("canvas"); c.width = 1; c.height = 64;
  const x = c.getContext("2d"), grad = x.createLinearGradient(0, 0, 0, 64);
  grad.addColorStop(0, `rgba(${r},${g},${b},0)`);
  grad.addColorStop(.45, `rgba(${r},${g},${b},.18)`);
  grad.addColorStop(.86, `rgba(${r},${g},${b},.75)`);
  grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
  x.fillStyle = grad; x.fillRect(0, 0, 1, 64);
  return c;
}

export function createAurora() {
  const canvas = document.createElement("canvas"); canvas.width = COLS; canvas.height = ROWS;
  const g = canvas.getContext("2d"), sprites = HUES.map(sprite), strokes = [], painted = new Uint8Array(COLS);
  let begun = 0, hush = 0; // seconds the automatic curtains still stay away
  let auto = 0, autoTarget = 0, current = null;

  const column = (hue, x, base, height, alpha) => {
    if (alpha < .01) return;
    g.globalAlpha = Math.min(1, alpha);
    g.drawImage(sprites[hue], x, base - height, 1.6, height * 1.15);
  };

  return {
    canvas,
    setAuto(on, instantly) { autoTarget = on ? 1 : 0; if (instantly) auto = autoTarget; },
    begin() {
      current = { y: new Float32Array(COLS), power: new Float32Array(COLS), hue: begun++ % HUES.length, last: null, held: true };
      // The faintest stroke gives way, so that dabs never wipe out a long curtain.
      if (strokes.length >= 9) {
        const sum = (s) => s.power.reduce((a, b) => a + b, 0);
        strokes.splice(strokes.indexOf(strokes.reduce((a, b) => (sum(b) < sum(a) ? b : a))), 1);
      }
      strokes.push(current);
    },
    /** x and y run 0..1 across the sky. */
    paint(x, y) {
      if (!current) return;
      const to = { x: x * COLS, y: Math.max(.16, y) * ROWS }, from = current.last ?? to;
      const steps = Math.max(1, Math.ceil(Math.abs(to.x - from.x)));
      for (let s = 0; s <= steps; s++) {
        const cx = from.x + (to.x - from.x) * s / steps, cy = from.y + (to.y - from.y) * s / steps;
        for (let k = -7; k <= 7; k++) {
          const i = Math.round(cx + k); if (i < 0 || i >= COLS) continue;
          const w = 1 - Math.abs(k) / 8;
          current.y[i] = current.power[i] ? current.y[i] + (cy - current.y[i]) * w * .5 : cy;
          current.power[i] = Math.min(1, current.power[i] + w * .3);
          if (current.power[i] > .2) painted[i] = 1;
        }
      }
      current.last = to;
    },
    /** Lets everything painted fade away, ready for a new sky. */
    clear() {
      for (const s of strokes) { s.gone = true; s.held = false; }
      painted.fill(0); current = null; begun = 0; hush = 6;
    },
    end() { if (current) current.held = false; current = null; },
    /** Share of the sky's width that has been painted. */
    coverage() {
      return painted.reduce((a, b) => a + b, 0) / COLS;
    },
    draw(t, dt) {
      hush = Math.max(0, hush - dt);
      auto += ((hush ? 0 : autoTarget) - auto) * Math.min(1, dt * (hush ? 3 : .4));
      g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, COLS, ROWS);
      g.globalCompositeOperation = "lighter";
      for (const s of strokes) {
        for (let i = 0; i < COLS; i++) {
          // Painted light stays until the sky moves by itself, then fades away.
          if (autoTarget && !s.held) s.power[i] *= 1 - dt * .035;
          if (s.gone) s.power[i] *= Math.max(0, 1 - dt * 6);
          if (s.power[i] < .02) continue;
          const wave = Math.sin(i * .07 + t * .7 + s.hue) * 3 + Math.sin(i * .19 - t * .5) * 1.5;
          const ray = .62 + .38 * Math.sin(i * .55 + Math.sin(i * .13 + t * .6) * 3 + t * .8);
          column(s.hue, i, s.y[i] + wave, 34 + ray * 16, s.power[i] * ray * .8);
        }
      }
      if (auto > .01) for (let c = 0; c < 4; c++) {
        const drift = t * (.05 + c * .013) * (c % 2 ? -1 : 1), breath = .5 + .5 * Math.sin(t * .11 + c * 1.9);
        const hue = (c + Math.floor(t / 47)) % HUES.length, next = (hue + 1) % HUES.length, mix = Math.max(0, (t / 47 % 1 - .7) / .3);
        for (let i = 0; i < COLS; i++) {
          const u = i / COLS;
          const base = ROWS * (.44 + c * .13) + Math.sin(u * 4.2 + drift * 6 + c * 2) * 13 + Math.sin(u * 9 - drift * 9 + c) * 5;
          const patch = Math.max(0, .5 + .7 * Math.sin(u * 5 + drift * 11 + c * 1.7));
          const ray = .6 + .4 * Math.sin(i * .5 + Math.sin(i * .11 + t * .35 + c) * 3.5 + t * .5);
          const alpha = auto * patch * ray * (.18 + breath * .5), height = 38 + ray * 20 + c * 3;
          column(hue, i, base, height, alpha * (1 - mix)); if (mix) column(next, i, base, height, alpha * mix);
        }
      }
    },
  };
}
