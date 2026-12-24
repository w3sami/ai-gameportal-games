// Everything that stands still: hills, forest, cottage, tree and lanterns.
// Returns the spots that light up, in canvas pixels.
const rng = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function spruce(g, x, y, h, body, snow) {
  const w = h * .56;
  g.fillStyle = "#3a2820"; g.fillRect(x - h * .03, y - h * .1, h * .06, h * .1);
  for (let i = 0; i < 4; i++) {
    const top = y - h + i * h * .19, bottom = y - h * .07 - (3 - i) * h * .19, half = w * (.2 + i * .1);
    g.fillStyle = body; g.beginPath(); g.moveTo(x, top); g.quadraticCurveTo(x + half * .3, bottom - h * .1, x + half, bottom);
    g.quadraticCurveTo(x, bottom + h * .045, x - half, bottom); g.quadraticCurveTo(x - half * .3, bottom - h * .1, x, top); g.fill();
    if (!snow) continue;
    g.strokeStyle = snow; g.lineWidth = h * .016; g.lineCap = "round"; g.beginPath();
    g.moveTo(x - half * .9, bottom - h * .012); g.quadraticCurveTo(x, bottom + h * .03, x + half * .55, bottom + h * .004); g.stroke();
  }
}

function hill(g, w, h, y, wave, phase, color) {
  g.fillStyle = color; g.beginPath(); g.moveTo(0, h);
  for (let x = 0; x <= w + 8; x += 8) g.lineTo(x, y + Math.sin(x / w * 4 + phase) * wave + Math.sin(x / w * 9 + phase * 2) * wave * .35);
  g.lineTo(w, h); g.fill();
}

function cottage(g, x, y, s) {
  const w = s, wall = s * .44, roof = s * .42;
  g.fillStyle = "#3c3440"; g.fillRect(x + w * .68, y - wall - roof * .98, w * .11, roof * .75);
  g.fillStyle = "#dfe8fb"; g.fillRect(x + w * .665, y - wall - roof * 1.02, w * .14, s * .035);
  g.fillStyle = "#4e2326"; g.fillRect(x + w * .06, y - wall, w * .88, wall);
  g.strokeStyle = "#351719"; g.lineWidth = s * .008;
  for (let i = 1; i < 7; i++) { g.beginPath(); g.moveTo(x + w * .06, y - wall * i / 7); g.lineTo(x + w * .94, y - wall * i / 7); g.stroke(); }
  g.fillStyle = "#c3d0ec"; g.beginPath(); g.moveTo(x - w * .05, y - wall + s * .03); g.lineTo(x + w * .5, y - wall - roof - s * .02); g.lineTo(x + w * 1.05, y - wall + s * .03);
  g.quadraticCurveTo(x + w * 1.02, y - wall + s * .08, x + w * .95, y - wall + s * .035); g.lineTo(x + w * .5, y - wall - roof * .72); g.lineTo(x + w * .05, y - wall + s * .035);
  g.quadraticCurveTo(x - w * .02, y - wall + s * .08, x - w * .05, y - wall + s * .03); g.fill();
  g.fillStyle = "#4e2326"; g.beginPath(); g.moveTo(x + w * .09, y - wall + 1); g.lineTo(x + w * .5, y - wall - roof * .7); g.lineTo(x + w * .91, y - wall + 1); g.fill();
  g.fillStyle = "#2b4a3c"; g.fillRect(x + w * .42, y - wall * .72, w * .16, wall * .72);
  g.strokeStyle = "#d9c7a5"; g.lineWidth = s * .012; g.strokeRect(x + w * .42, y - wall * .72, w * .16, wall * .72);
  g.strokeStyle = "#3f8a5a"; g.lineWidth = s * .02; g.beginPath(); g.arc(x + w * .5, y - wall * .47, s * .035, 0, 7); g.stroke();
  const windows = [[.15, .62, .18, .36], [.67, .62, .18, .36], [.43, 1.28, .14, .3]];
  return windows.map(([wx, wy, ww, wh]) => ({ kind: "window", x: x + w * (wx + ww / 2), y: y - wall * (wy - wh / 2), w: w * ww, h: wall * wh, r: s * .3 }))
    .concat({ kind: "lamp", x: x + w * .625, y: y - wall * .68, r: s * .16, size: s * .02 });
}

export function drawScenery(g, w, h) {
  const random = rng(77), horizon = h * .62, s = Math.min(w * .5, h * .36), lights = [];
  hill(g, w, h, horizon - h * .035, h * .03, 1.2, "#1b2a50");
  for (let x = -10; x < w + 20; x += h * .017 + random() * h * .018) spruce(g, x, horizon + h * .012 + random() * h * .012, h * (.05 + random() * .06), "#101c3a");
  hill(g, w, h, horizon, h * .012, 2, "#5d74aa");

  const far = Math.min(w * .13, h * .08), fx = w * .635 - far / 2, fy = horizon + h * .04;
  g.fillStyle = "#33202c"; g.fillRect(fx, fy - far * .4, far, far * .42);
  g.fillStyle = "#b4c3e6"; g.beginPath(); g.moveTo(fx - far * .1, fy - far * .38); g.lineTo(fx + far / 2, fy - far * .85); g.lineTo(fx + far * 1.1, fy - far * .38); g.fill();
  lights.push({ kind: "window", x: fx + far * .5, y: fy - far * .18, w: far * .26, h: far * .2, r: far * .7 });

  const snow = g.createLinearGradient(0, horizon, 0, h); snow.addColorStop(0, "#7189c0"); snow.addColorStop(1, "#46598e");
  hill(g, w, h, horizon + h * .07, h * .014, 4.4, snow);

  const cx = Math.max(w * .04, w * .29 - s / 2), cy = h * .77;
  lights.push(...cottage(g, cx, cy, s));
  g.fillStyle = "#8298ca"; g.beginPath(); g.ellipse(cx + s * .5, cy + s * .02, s * .62, s * .05, 0, 0, 7); g.fill();
  // The path from the door
  g.fillStyle = "#3d4f83"; g.beginPath(); g.moveTo(cx + s * .44, cy + s * .01); g.quadraticCurveTo(cx + s * .3, h * .88, cx + s * .5, h + 2); g.lineTo(cx + s * 1.0, h + 2);
  g.quadraticCurveTo(cx + s * .56, h * .88, cx + s * .56, cy + s * .01); g.fill();

  const th = Math.min(h * .37, w * .72), tx = w * .8, ty = h * .84;
  g.fillStyle = "#3a4c80"; g.beginPath(); g.ellipse(tx, ty, th * .3, th * .035, 0, 0, 7); g.fill();
  spruce(g, tx, ty, th, "#1c4a3a", "#c3d0ec");
  lights.push({ kind: "star", x: tx, y: ty - th * 1.01, r: th * .25, size: th * .055 });
  [[-.02, .77, 0], [.07, .56, 1], [-.12, .45, 2], [.15, .29, 3], [-.05, .22, 4], [-.22, .13, 1]].forEach(([dx, dy, c]) =>
    lights.push({ kind: "bulb", x: tx + dx * th, y: ty - dy * th, r: th * .13, size: th * .021, color: ["#ff5a68", "#ffc83d", "#62e390", "#5cbcff", "#ff93d6"][c] }));

  for (const [lx, ly, k] of [[cx + s * .24, h * .855, .8], [cx + s * .1, h * .955, 1]]) {
    const u = s * .1 * k;
    g.fillStyle = "#1c2238"; g.fillRect(lx - u * .5, ly - u * 1.35, u, u * .16); g.fillRect(lx - u * .5, ly - u * .12, u, u * .14);
    g.beginPath(); g.moveTo(lx - u * .5, ly - u * 1.33); g.lineTo(lx, ly - u * 1.8); g.lineTo(lx + u * .5, ly - u * 1.33); g.fill();
    g.strokeStyle = "#1c2238"; g.lineWidth = u * .09; g.strokeRect(lx - u * .4, ly - u * 1.22, u * .8, u * 1.12);
    lights.push({ kind: "candle", x: lx, y: ly - u * .6, r: s * .32 * k, size: u });
  }
  const gh = Math.min(h * .19, w * .36), gx = w * .56, gy = h * .945;
  return { lights, horizon, gnome: { x: gx - gh * .36, y: gy - gh, w: gh * .72, h: gh }, chimney: { x: cx + s * .735, y: cy - s * .87, s } };
}
