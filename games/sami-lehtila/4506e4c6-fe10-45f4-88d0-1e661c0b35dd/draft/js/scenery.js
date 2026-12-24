// Everything that stands still: mountains, forest, cottage, tree and lanterns.
// Returns the spots that light up, in canvas pixels.
import { rng, noise, fractal, blob, vertical, farSpruce, spruce } from "./paint.js";

/** Peaks with a moonlit and a shaded face, and rock showing through the snow. */
function mountains(g, w, h, horizon) {
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), step = Math.max(1, Math.round(h / 900));
  const range = (seed, base, height, spacing, lit, dark, rock, mist) => {
    const random = rng(seed), peaks = [];
    for (let x = -spacing * .6; x < w + spacing; x += spacing * (.55 + random() * .6)) { const tall = height * (.5 + random() * .5); peaks.push({ x, tall, half: tall * (1.25 + random() * .6) }); }
    for (let x = 0; x < w; x += step) {
      const wobble = (fractal(x / h * 16 + seed, seed, 4) - .5) * height * .34;
      let best = null, rise = 0;
      for (const p of peaks) { const r = p.tall * (1 - Math.abs(x - p.x) / p.half); if (r > rise) { rise = r; best = p; } }
      const top = base - Math.max(height * .12, rise) - wobble;
      for (let y = top; y < horizon; y += step * 2) {
        const depth = (y - top) / height, down = best ? (y - (base - best.tall)) / height : 0;
        const spine = best ? best.x + (fractal(y / h * 22 + best.x, seed, 3) - .5) * best.half * .9 * Math.min(1, down + .1) : x;
        const shade = Math.min(1, Math.max(0, (x - spine) / (h * .009) + .5));
        const side = x < spine ? 1 : -1, streak = fractal((x + side * y * .7) / h * 34, (y - side * x * .3) / h * 9 + seed, 3);
        const bare = Math.min(1, Math.max(0, (streak + depth * .55 - .62) * 5));
        const c = mix(mix(lit, dark, shade * .85 + (streak - .5) * .3), rock, bare * .8);
        g.fillStyle = `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`; g.fillRect(x, y, step, step * 2 + 1);
      }
    }
    g.fillStyle = vertical(g, base - height * .9, horizon, "rgba(40,64,122,0)", mist); g.fillRect(0, base - height * .9, w, horizon - base + height * .9);
  };
  range(311, horizon, h * .15, h * .2, [112, 134, 188], [52, 70, 122], [38, 52, 98], "rgba(42,64,120,.95)");
  range(907, horizon + h * .01, h * .085, h * .13, [98, 120, 176], [44, 60, 110], [30, 43, 86], "rgba(46,68,124,.8)");
}

/** A snowfield whose edge follows the noise, with soft drifts on it. */
function snowfield(g, w, h, y, wave, seed, top, bottom, random, drifts) {
  const edge = (x) => y + (fractal(x / h * 2.2 + seed, seed, 3) - .5) * wave * 2;
  g.save(); g.beginPath(); g.moveTo(0, h);
  for (let x = 0; x <= w + 4; x += 4) g.lineTo(x, edge(x));
  g.lineTo(w, h); g.closePath(); g.fillStyle = vertical(g, y - wave, h, top, bottom); g.fill(); g.clip();
  for (let x = 0; x <= w; x += h * .03) blob(g, x, edge(x) + h * .004, h * .05, h * .012, "196,212,250", .3);
  for (let i = 0; i < drifts; i++) {
    const near = random(), dy = y + wave + (h - y) * near ** 1.2, dx = random() * w * 1.1, r = h * (.05 + near * .16) * (.7 + random() * .6);
    blob(g, dx + r * .2, dy + r * .16, r * 1.3, r * .24, "38,54,108", .3);
    blob(g, dx, dy, r, r * .17, "190,206,246", .26);
  }
  for (let i = 0; i < drifts * 14; i++) {
    const near = random(); g.fillStyle = `rgba(240,246,255,${.15 + random() * .5})`;
    const r = h * .0006 * (1 + near * 1.6); g.fillRect(random() * w, y + wave + (h - y) * near, r * 1.6, r * 1.6);
  }
  g.restore();
}

function logs(g, x, y, w, wall, count, random) {
  const lh = wall / count;
  for (let i = 0; i < count; i++) {
    const ly = y - wall + i * lh, tone = random() * 5;
    g.fillStyle = vertical(g, ly, ly + lh, `hsl(8,36%,${31 + tone}%)`, `hsl(6,38%,${23 + tone}%)`, `hsl(350,38%,${11 + tone * .5}%)`); g.fillRect(x, ly, w, lh + .6);
    g.lineWidth = Math.max(.5, lh * .035);
    for (let k = 0; k < 7; k++) {
      const gx = x + random() * w * .9, gy = ly + lh * (.18 + random() * .6), l = w * (.04 + random() * .14);
      g.strokeStyle = random() < .5 ? "rgba(20,6,10,.35)" : "rgba(196,120,96,.16)";
      g.beginPath(); g.moveTo(gx, gy); g.quadraticCurveTo(gx + l / 2, gy + lh * .05, Math.min(gx + l, x + w), gy); g.stroke();
    }
  }
  for (let i = 0; i < count; i++) for (const ex of [x, x + w]) {
    const cy = y - wall + (i + .5) * lh, r = lh * .54, end = g.createRadialGradient(ex - r * .2, cy - r * .3, 0, ex, cy, r);
    end.addColorStop(0, "#9a6248"); end.addColorStop(.75, "#6a3c30"); end.addColorStop(1, "#2a1316");
    g.fillStyle = end; g.beginPath(); g.arc(ex, cy, r, 0, 7); g.fill();
    g.strokeStyle = "rgba(40,16,16,.5)"; g.lineWidth = r * .08; g.beginPath(); g.arc(ex, cy, r * .5, 0, 7); g.stroke();
    blob(g, ex, cy - r * .8, r * .9, r * .28, "214,226,250", .7);
  }
}

function chimney(g, x, y, w, h, random) {
  g.fillStyle = "#231f2e"; g.fillRect(x, y, w, h);
  const rows = Math.round(h / w * 4), rh = h / rows;
  for (let r = 0; r < rows; r++) for (let c = -1; c < 3; c++) {
    const bx = x + (c + (r % 2) * .5) * w / 2.5, left = Math.max(x, bx) + rh * .08, right = Math.min(x + w, bx + w / 2.5) - rh * .08;
    if (right <= left) continue;
    const l = 27 + random() * 12; g.fillStyle = vertical(g, y + r * rh, y + (r + 1) * rh, `hsl(250,9%,${l + 6}%)`, `hsl(245,12%,${l - 7}%)`); g.fillRect(left, y + (r + .08) * rh, right - left, rh * .84);
  }
  g.fillStyle = vertical(g, y - w * .32, y + w * .08, "#eef4ff", "#94a8d6");
  g.beginPath(); g.moveTo(x - w * .12, y + w * .06); g.quadraticCurveTo(x - w * .14, y - w * .26, x + w * .3, y - w * .3); g.quadraticCurveTo(x + w * 1.1, y - w * .34, x + w * 1.12, y + w * .06); g.fill();
}

function wreath(g, x, y, r, random) {
  for (let i = 0; i < 90; i++) {
    const a = random() * 7, d = r * (.76 + random() * .42), b = a + 1 + random();
    g.strokeStyle = `hsl(${140 + random() * 20},40%,${18 + random() * 22}%)`; g.lineWidth = r * .1;
    g.beginPath(); g.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d); g.lineTo(x + Math.cos(a) * d + Math.cos(b) * r * .3, y + Math.sin(a) * d + Math.sin(b) * r * .3); g.stroke();
  }
  g.fillStyle = "#e0394a"; for (let i = 0; i < 6; i++) { const a = i * 1.05 + .4; g.beginPath(); g.arc(x + Math.cos(a) * r * .95, y + Math.sin(a) * r * .95, r * .12, 0, 7); g.fill(); }
  g.fillStyle = "#c9293a"; g.beginPath(); g.moveTo(x, y + r); g.lineTo(x - r * .5, y + r * .7); g.lineTo(x - r * .5, y + r * 1.3); g.lineTo(x + r * .5, y + r * .7); g.lineTo(x + r * .5, y + r * 1.3); g.fill();
}

/**
 * Icicle lights: strings of uneven length along both eaves. One touch anywhere
 * on them lights them all, so they are a single light with many `points`.
 */
function icicles(g, x, y, s, random) {
  const peak = { x: x + s * .5, y: y - s * .795 }, leds = [], points = [], lengths = [.045, .085, .06, .11, .05, .095, .07];
  g.strokeStyle = "rgba(16,22,48,.8)"; g.lineWidth = Math.max(.6, s * .0028);
  for (const side of [-1, 1]) {
    const ex = peak.x + side * s * .52, ey = y - s * .372, count = 15;
    g.beginPath(); g.moveTo(peak.x, peak.y); g.lineTo(ex, ey); g.stroke();
    for (let n = side < 0 ? 0 : 1; n <= count; n++) {
      const u = n / count, px = peak.x + (ex - peak.x) * u, py = peak.y + (ey - peak.y) * u, long = s * lengths[(n * 3 + (side > 0 ? 2 : 0)) % lengths.length];
      g.beginPath(); g.moveTo(px, py); g.lineTo(px, py + long); g.stroke();
      const lamps = Math.max(2, Math.round(long / (s * .02)));
      for (let k = 0; k <= lamps; k++) leds.push({ x: px, y: py + long * k / lamps, size: s * .0056 * (1 - k / lamps * .35), beat: n * 1.7 + side + random(), drop: k / lamps });
      if (n % 2) points.push({ x: px, y: py + long * .4 });
    }
  }
  return { kind: "icicles", x: peak.x, y: peak.y, r: s * .5, leds, points };
}

function cottage(g, x, y, s, random) {
  const w = s, wall = s * .44, roof = s * .42, left = x + w * .06, inner = w * .88;
  blob(g, x + w * .5, y + s * .02, s * .8, s * .1, "20,30,72", .7);
  chimney(g, x + w * .68, y - wall - roof * .98, w * .11, roof * .75, random);
  // Gable boards, then the log wall below them
  const peak = y - wall - roof * .8;
  g.save(); g.beginPath(); g.moveTo(left, y - wall + 1); g.lineTo(x + w * .5, peak); g.lineTo(left + inner, y - wall + 1); g.clip();
  const boards = 17;
  for (let i = 0; i < boards; i++) {
    const bx = left + inner * i / boards, tone = random() * 5, shade = g.createLinearGradient(bx, 0, bx + inner / boards, 0);
    shade.addColorStop(0, `hsl(6,36%,${13 + tone * .4}%)`); shade.addColorStop(.2, `hsl(8,36%,${25 + tone}%)`); shade.addColorStop(1, `hsl(6,38%,${20 + tone}%)`);
    g.fillStyle = shade; g.fillRect(bx, peak, inner / boards + .6, roof);
  }
  g.restore();
  logs(g, left, y, inner, wall, 9, random);
  g.fillStyle = vertical(g, y - wall, y - wall * .7, "rgba(10,6,24,.6)", "rgba(10,6,24,0)"); g.fillRect(left, y - wall, inner, wall * .3);
  g.fillStyle = "#6d3f31"; g.fillRect(left - w * .015, y - wall - s * .008, inner + w * .03, s * .02);

  // The snow lies thick on both slopes and hangs over the eaves
  const slope = (side) => {
    const e = x + w * (.5 + side * .55), mid = x + w * .5, eave = y - wall + s * .03, top = y - wall - roof;
    g.fillStyle = "#4a2a26"; g.beginPath(); g.moveTo(mid, top + s * .045); g.lineTo(e - side * w * .025, eave + s * .012); g.lineTo(e - side * w * .07, eave + s * .03); g.lineTo(mid, top + s * .125); g.fill();
    const fill = g.createLinearGradient(mid, top, mid - side * s * .055, top + s * .1); fill.addColorStop(0, side < 0 ? "#f3f7ff" : "#dbe5fb"); fill.addColorStop(.55, side < 0 ? "#cfdcf8" : "#b3c3ea"); fill.addColorStop(1, "#8297cb");
    g.fillStyle = fill; g.beginPath(); g.moveTo(mid, top - s * .035);
    const bumps = 7;
    for (let i = 1; i <= bumps; i++) {
      const u = i / bumps, v = (i - .5) / bumps, bx = (k) => mid + (e - mid) * k, by = (k) => top - s * .03 + (eave - top) * k;
      g.quadraticCurveTo(bx(v) + side * s * .006, by(v) - s * (.004 + random() * .012), bx(u), by(u));
    }
    g.quadraticCurveTo(e + side * w * .03, eave + s * .035, e - side * w * .035, eave + s * .04);
    for (let i = bumps; i >= 0; i--) { const u = i / bumps * .94; g.lineTo(mid + (e - mid) * u, top + s * (.062 + random() * .016) + (eave - top) * u); }
    g.fill();
  };
  slope(1); slope(-1);
  const roofLights = icicles(g, x, y, s, random);

  // Door with planks, frame, wreath and a snowy step
  const dx = x + w * .42, dy = y - wall * .72, dw = w * .16, dh = wall * .72;
  g.fillStyle = "#20342c"; g.fillRect(dx, dy, dw, dh);
  for (let i = 0; i < 5; i++) { const px = dx + dw * i / 5, c = g.createLinearGradient(px, 0, px + dw / 5, 0); c.addColorStop(0, "#182821"); c.addColorStop(.25, "#35604c"); c.addColorStop(1, "#284a3b"); g.fillStyle = c; g.fillRect(px, dy, dw / 5, dh); }
  g.strokeStyle = "#cdb890"; g.lineWidth = s * .014; g.strokeRect(dx, dy, dw, dh);
  g.fillStyle = "#e0b45c"; g.beginPath(); g.arc(dx + dw * .84, dy + dh * .58, s * .007, 0, 7); g.fill();
  wreath(g, x + w * .5, y - wall * .47, s * .036, random);
  g.fillStyle = "#4a3733"; g.fillRect(dx - dw * .2, y - s * .012, dw * 1.4, s * .025);
  blob(g, x + w * .5, y - s * .008, dw * .8, s * .012, "226,235,255", .9);
  // Drifts against the wall
  for (let i = 0; i < 16; i++) {
    const u = i / 15; if (u > .36 && u < .64) continue;
    const bx = x + w * (-.02 + u * 1.04), r = s * (.07 + random() * .06);
    blob(g, bx, y + s * .02, r * 1.5, r * .5, "148,168,216", .8); blob(g, bx, y + s * .008, r * 1.2, r * .3, "216,227,252", .75);
  }

  const windows = [[.15, .62, .18, .36], [.67, .62, .18, .36], [.43, 1.28, .14, .3]];
  return windows.map(([wx, wy, ww, wh], i) => ({ kind: "window", x: x + w * (wx + ww / 2), y: y - wall * (wy - wh / 2), w: w * ww, h: wall * wh, r: s * .3, pool: i < 2 ? { y: y + s * .13, r: s * .3 } : null }))
    .concat(roofLights);
}

function path(g, cx, cy, s, h, random) {
  const at = (u) => { const v = 1 - u; return [v * v * (cx + s * .5) + 2 * v * u * (cx + s * .43) + u * u * (cx + s * .75), v * v * cy + 2 * v * u * h * .88 + u * u * h * 1.03, s * (.05 + u * .2)]; };
  for (let i = 0; i <= 60; i++) { const [px, py, r] = at(i / 60); blob(g, px, py, r * 1.25, r * .34, "44,60,116", .16); }
  for (const side of [-1, 1]) for (let i = 0; i <= 150; i++) { const [px, py, r] = at(i / 150); blob(g, px + side * r * (.98 + noise(i * .11, side + 5) * .22), py, r * .42, r * .15, "202,216,250", .085); }
  for (let i = 1; i < 17; i++) {
    const [px, py, r] = at((i / 17) ** 1.15), side = i % 2 ? 1 : -1;
    blob(g, px + side * r * .26, py, r * .17, r * .1, "22,32,78", .75); blob(g, px + side * r * .26, py + r * .08, r * .15, r * .04, "196,210,248", .45);
  }
}

function lantern(g, x, y, u) {
  blob(g, x, y, u * 1.1, u * .2, "16,24,60", .8);
  const metal = g.createLinearGradient(x - u * .5, 0, x + u * .5, 0); metal.addColorStop(0, "#12172a"); metal.addColorStop(.3, "#59627f"); metal.addColorStop(.55, "#2a314a"); metal.addColorStop(1, "#0f1324");
  g.fillStyle = "rgba(120,140,190,.14)"; g.fillRect(x - u * .4, y - u * 1.22, u * .8, u * 1.12);
  g.fillStyle = metal; g.fillRect(x - u * .52, y - u * .13, u * 1.04, u * .15); g.fillRect(x - u * .5, y - u * 1.33, u, u * .12);
  for (const k of [-.43, .37]) g.fillRect(x + u * k, y - u * 1.25, u * .06, u * 1.15);
  g.beginPath(); g.moveTo(x - u * .54, y - u * 1.31); g.quadraticCurveTo(x - u * .2, y - u * 1.5, x - u * .12, y - u * 1.76); g.lineTo(x + u * .12, y - u * 1.76); g.quadraticCurveTo(x + u * .2, y - u * 1.5, x + u * .54, y - u * 1.31); g.fill();
  g.strokeStyle = "#4b5470"; g.lineWidth = u * .05; g.beginPath(); g.arc(x, y - u * 1.9, u * .15, 0, 7); g.stroke();
  g.fillStyle = "#e3ebfd"; g.beginPath(); g.moveTo(x - u * .46, y - u * 1.36); g.quadraticCurveTo(x - u * .2, y - u * 1.62, x, y - u * 1.6); g.quadraticCurveTo(x + u * .3, y - u * 1.6, x + u * .4, y - u * 1.38); g.quadraticCurveTo(x, y - u * 1.46, x - u * .46, y - u * 1.36); g.fill();
}

export function drawScenery(g, w, h) {
  const random = rng(77), horizon = h * .62, s = Math.min(w * .5, h * .36), lights = [];
  mountains(g, w, h, horizon);
  for (let x = -10; x < w + 20; x += h * (.007 + random() * .009)) farSpruce(g, x, horizon + h * .008, h * (.035 + noise(x / h * 9) * .05), "#1a2850", "rgba(128,150,205,.35)", random);
  g.fillStyle = vertical(g, horizon - h * .07, horizon + h * .02, "rgba(74,100,164,0)", "rgba(92,118,182,.5)"); g.fillRect(0, horizon - h * .07, w, h * .09);
  for (let x = -10; x < w + 20; x += h * (.012 + random() * .02)) farSpruce(g, x, horizon + h * (.012 + random() * .012), h * (.045 + noise(x / h * 7 + 40) * .075), "#0e1a37", "rgba(168,188,234,.55)", random);
  snowfield(g, w, h, horizon + h * .008, h * .012, 2.3, "#6c84bf", "#5a70ab", random, 22);

  const far = Math.min(w * .13, h * .08), fx = w * .635 - far / 2, fy = horizon + h * .04;
  blob(g, fx + far / 2, fy, far * .9, far * .13, "30,42,90", .7);
  logs(g, fx, fy, far, far * .42, 6, random);
  g.fillStyle = "#2e171b"; g.beginPath(); g.moveTo(fx, fy - far * .4); g.lineTo(fx + far / 2, fy - far * .78); g.lineTo(fx + far, fy - far * .4); g.fill();
  g.fillStyle = vertical(g, fy - far * .88, fy - far * .36, "#eef3ff", "#9db0dc");
  g.beginPath(); g.moveTo(fx - far * .1, fy - far * .37); g.quadraticCurveTo(fx + far * .2, fy - far * .66, fx + far / 2, fy - far * .88); g.quadraticCurveTo(fx + far * .8, fy - far * .66, fx + far * 1.1, fy - far * .37);
  g.lineTo(fx + far * .98, fy - far * .35); g.lineTo(fx + far / 2, fy - far * .7); g.lineTo(fx + far * .02, fy - far * .35); g.fill();
  lights.push({ kind: "window", x: fx + far * .5, y: fy - far * .18, w: far * .26, h: far * .2, r: far * .7, pool: { y: fy + far * .12, r: far * .4 } });

  snowfield(g, w, h, horizon + h * .07, h * .014, 6.1, "#7c93cb", "#42558c", random, 46);

  const cx = Math.max(w * .04, w * .29 - s / 2), cy = h * .77;
  path(g, cx, cy, s, h, random);
  lights.push(...cottage(g, cx, cy, s, random));

  const th = Math.min(h * .37, w * .72), tx = w * .8, ty = h * .84;
  spruce(g, tx, ty, th, rng(4242));
  blob(g, tx, ty + th * .012, th * .1, th * .018, "206,220,250", .8);
  lights.push({ kind: "star", x: tx, y: ty - th * 1.01, r: th * .25, size: th * .055 });
  [[-.02, .77, 0], [.07, .56, 1], [-.12, .45, 2], [.15, .29, 3], [-.05, .22, 4], [-.22, .13, 1]].forEach(([dx, dy, c]) =>
    lights.push({ kind: "bulb", x: tx + dx * th, y: ty - dy * th, r: th * .13, size: th * .019, color: ["#ff5a68", "#ffc83d", "#62e390", "#5cbcff", "#ff93d6"][c] }));

  for (const [lx, ly, k] of [[cx + s * .24, h * .855, .8], [cx + s * .1, h * .955, 1]]) {
    const u = s * .1 * k;
    lantern(g, lx, ly, u);
    lights.push({ kind: "candle", x: lx, y: ly - u * .6, r: s * .3 * k, size: u, pool: { y: ly + u * .08, r: s * .34 * k } });
  }
  // The corners fall into the dark, which draws the eye to the lights
  const edge = g.createLinearGradient(0, h * .8, 0, h); edge.addColorStop(0, "rgba(14,22,58,0)"); edge.addColorStop(1, "rgba(14,22,58,.45)");
  g.globalCompositeOperation = "source-atop"; g.fillStyle = edge; g.fillRect(0, h * .8, w, h * .2); g.globalCompositeOperation = "source-over";
  const gh = Math.min(h * .2, w * .38), gx = w * .56, gy = h * .945;
  return { lights, horizon, gnome: { x: gx - gh / 3, y: gy - gh, w: gh * 2 / 3, h: gh }, chimney: { x: cx + s * .735, y: cy - s * .87, s } };
}

/** The player's gnome in night light: cool from the sky, warm by the lantern. */
export function drawGnome(g, image, b) {
  blob(g, b.x + b.w * .5, b.y + b.h * .965, b.w * .62, b.h * .05, "14,22,58", .85);
  const c = document.createElement("canvas"); c.width = Math.ceil(b.w); c.height = Math.ceil(b.h);
  const t = c.getContext("2d"); t.drawImage(image, 0, 0, c.width, c.height);
  t.globalCompositeOperation = "source-atop";
  const cool = t.createLinearGradient(0, 0, b.w, b.h * .3); cool.addColorStop(0, "rgba(20,30,84,.5)"); cool.addColorStop(.45, "rgba(30,44,104,.12)"); cool.addColorStop(1, "rgba(16,24,72,.42)");
  t.fillStyle = cool; t.fillRect(0, 0, c.width, c.height);
  t.fillStyle = vertical(t, b.h * .5, b.h, "rgba(14,20,60,0)", "rgba(14,20,60,.4)"); t.fillRect(0, 0, c.width, c.height);
  blob(t, b.w * .4, b.h * .2, b.w * .3, b.h * .16, "255,255,255", .22);
  g.drawImage(c, b.x, b.y, b.w, b.h);
  blob(g, b.x + b.w * .5, b.y + b.h * .985, b.w * .5, b.h * .022, "196,212,248", .8);
}
