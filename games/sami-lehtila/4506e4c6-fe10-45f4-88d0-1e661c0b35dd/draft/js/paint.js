// Brushes for the still landscape. All of them draw the same picture for the
// same seed, so that a resize does not rearrange the view.
export const rng = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const hash = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
const ease = (t) => t * t * (3 - 2 * t);

/** Smooth noise, 0..1. */
export function noise(x, y = 0) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = ease(x - ix), fy = ease(y - iy);
  const top = hash(ix, iy) * (1 - fx) + hash(ix + 1, iy) * fx, low = hash(ix, iy + 1) * (1 - fx) + hash(ix + 1, iy + 1) * fx;
  return top * (1 - fy) + low * fy;
}
export const fractal = (x, y = 0, octaves = 4) => {
  let sum = 0, size = .5;
  for (let i = 0; i < octaves; i++) { sum += noise(x * 2 ** i + i * 17, y * 2 ** i + i * 9) * size; size /= 2; }
  return sum / (1 - size * 2);
};

/** A soft-edged ellipse. */
export function blob(g, x, y, rx, ry, rgb, alpha) {
  g.save(); g.translate(x, y); g.scale(1, ry / rx);
  const r = g.createRadialGradient(0, 0, 0, 0, 0, rx);
  r.addColorStop(0, `rgba(${rgb},${alpha})`); r.addColorStop(.5, `rgba(${rgb},${alpha * .5})`); r.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = r; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore();
}

export function vertical(g, y0, y1, ...stops) {
  const l = g.createLinearGradient(0, y0, 0, y1);
  stops.forEach((c, i) => l.addColorStop(i / (stops.length - 1), c));
  return l;
}

/** A distant spruce: a ragged outline with snow on its shoulders. */
export function farSpruce(g, x, y, h, body, snow, random) {
  const rows = 9, half = h * (.17 + random() * .06), left = [], right = [];
  for (let i = 0; i < rows; i++) {
    const t = (i + 1) / rows, w = half * t ** .85 * (.8 + random() * .4), yy = y - h + h * .97 * t;
    left.push([x - w, yy + random() * h * .02], [x - w * .55, yy - h * .015]);
    right.push([x + w * (.85 + random() * .3), yy + random() * h * .02], [x + w * .5, yy - h * .015]);
  }
  g.fillStyle = body; g.beginPath(); g.moveTo(x, y - h);
  for (const p of right) g.lineTo(...p);
  for (const p of left.reverse()) g.lineTo(...p);
  g.closePath(); g.fill();
  if (!snow) return;
  g.strokeStyle = snow; g.lineCap = "round"; g.lineWidth = Math.max(.6, h * .018);
  for (let i = 0; i < right.length; i += 2) {
    if (random() < .3) continue;
    const [px, py] = random() < .5 ? right[i] : left[left.length - 1 - i];
    g.beginPath(); g.moveTo(px, py - h * .012); g.quadraticCurveTo((px + x) / 2, py - h * .035, x + (px - x) * .25, py - h * .045); g.stroke();
  }
}

/** A near spruce, drawn branch by branch with needles and loads of snow. */
export function spruce(g, x, y, h, random) {
  blob(g, x, y, h * .36, h * .05, "18,28,66", .75);
  g.fillStyle = "#2b1d19"; g.fillRect(x - h * .018, y - h * .12, h * .036, h * .125);
  const rows = 21, spread = (t) => h * .285 * (1 - t) ** .88 + h * .006;
  g.lineCap = "round";
  for (let row = 0; row < rows; row++) {
    const t = row / rows, rowY = y - h * .075 - t * h * .9, reach = spread(t), count = Math.round(9 - t * 5);
    blob(g, x, rowY + h * .005, reach * .95, h * .035, "6,20,22", .8);
    for (let k = 0; k < count * 2; k++) {
      const side = k % 2 ? 1 : -1, out = ((k >> 1) + .5 + random() * .5) / count, len = reach * out * (.88 + random() * .2);
      const sx = x + side * len * .12, sy = rowY - h * .03 * (1 - t * .5), ex = x + side * len, ey = rowY + h * .018 * out + random() * h * .008;
      const mx = (sx + ex) / 2, my = sy + (ey - sy) * .35;
      const needles = Math.max(5, Math.round(len / h * 90)), size = h * (.017 + random() * .006) * (1 - t * .45);
      for (let n = 0; n <= needles; n++) {
        const u = n / needles, v = 1 - u, bx = v * v * sx + 2 * v * u * mx + u * u * ex, by = v * v * sy + 2 * v * u * my + u * u * ey;
        const light = 22 + u * 15 + random() * 9;
        g.strokeStyle = `hsl(${158 + random() * 14},${42 - u * 8}%,${light * .82}%)`; g.lineWidth = h * .0032;
        for (const d of [-1, 1]) {
          const a = (side > 0 ? 0 : Math.PI) + d * side * (.55 + random() * .4) + side * .3;
          g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + Math.cos(a) * size, by + Math.sin(a) * size); g.stroke();
        }
      }
      if (out > .4 && random() < .62) {
        const u = .55 + random() * .2, px = sx + (ex - sx) * u, py = my + (ey - my) * u - h * .004, l = len * (.16 + random() * .16);
        g.strokeStyle = "rgba(92,116,176,.75)"; g.lineWidth = h * .011 * (1 - t * .5);
        g.beginPath(); g.moveTo(px - side * l * .5, py - h * .002); g.quadraticCurveTo(px, py - h * .002, px + side * l * .6, py + h * .006); g.stroke();
        g.strokeStyle = "rgba(214,226,250,.92)"; g.lineWidth = h * .0075 * (1 - t * .5);
        g.beginPath(); g.moveTo(px - side * l * .5, py - h * .005); g.quadraticCurveTo(px, py - h * .006, px + side * l * .55, py + h * .002); g.stroke();
      }
    }
  }
}
