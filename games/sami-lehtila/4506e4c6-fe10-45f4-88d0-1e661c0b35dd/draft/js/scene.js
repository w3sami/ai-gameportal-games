import { el, wait, buzz } from "./dom.js";
import { bell, fanfare } from "./audio.js";
import { createAurora } from "./aurora.js";
import { drawScenery, drawGnome } from "./scenery.js";
import { gnomeSvg, DEFAULT_COLORS } from "./gnome.js";

const WARM = "255,190,95", COVERAGE = .7;

function glowSprite(rgb) {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d"), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, `rgba(${rgb},.85)`); r.addColorStop(.25, `rgba(${rgb},.36)`); r.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return c;
}
const hexRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(",");

function starPath(g, x, y, r) {
  g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); }
  g.closePath();
}

/**
 * The winter landscape. `finished` starts it already lit and moving by itself.
 * `won` resolves when the sky is painted and every light is on; settle() then
 * hands the sky over to the automatic aurora.
 */
export function createScene(stage, { colors, finished, wish }) {
  const view = el(`<div style="position:absolute;inset:0"><canvas class="scene"></canvas><div class="wish"><h1></h1></div>
    <p class="hint">Maalaa revontulet taivaalle ja naputa valot palamaan</p><button class="redo" aria-label="Tyhjennä taivas" hidden></button></div>`);
  view.querySelector("h1").textContent = wish;
  stage.replaceChildren(view);
  const canvas = view.querySelector("canvas"), g = canvas.getContext("2d"), hint = view.querySelector(".hint"), redo = view.querySelector(".redo"), wishBox = view.querySelector(".wish");
  const still = document.createElement("canvas"), aurora = createAurora(), glows = {};
  const glow = (rgb) => glows[rgb] ??= glowSprite(rgb);
  const gnome = new Image();
  gnome.src = "data:image/svg+xml," + encodeURIComponent(gnomeSvg({ ...DEFAULT_COLORS, ...colors }));
  gnome.onload = () => { if (scenery) resize(); };

  let W, H, scale, scenery, skyFill, state = finished ? "auto" : "play", falling = null, meteor = null, nextMeteor = 15, last = 0;
  const lit = []; // brightness target per light, kept over a resize
  const level = [];
  const stars = Array.from({ length: 170 }, () => ({ x: Math.random(), y: Math.random() ** 1.3, r: .4 + Math.random() * 1.1, p: Math.random() * 7 }));
  const flakes = Array.from({ length: 130 }, () => ({ x: Math.random(), y: Math.random(), r: .8 + Math.random() * 2.2, p: Math.random() * 7 }));
  const smoke = [];
  if (finished) { aurora.setAuto(true, true); hint.style.opacity = 0; }

  function resize() {
    // A television's 4K canvas would cost frames without looking sharper.
    scale = Math.min(devicePixelRatio || 1, 2, 2200 / Math.max(innerWidth, innerHeight));
    W = canvas.width = still.width = Math.round(innerWidth * scale);
    H = canvas.height = still.height = Math.round(innerHeight * scale);
    const s = still.getContext("2d");
    scenery = drawScenery(s, W, H);
    const { gnome: b } = scenery;
    if (gnome.complete && gnome.naturalWidth) drawGnome(s, gnome, b);
    scenery.lights.push({ kind: "bulb", x: b.x + b.w * 270 / 320, y: b.y + b.h * 410 / 480, r: b.h * .4, size: b.h * .026, color: "#ffc266", pool: { y: b.y + b.h, r: b.h * .55 } });
    scenery.lights.forEach((_, i) => { lit[i] ??= finished ? 1 : 0; level[i] ??= lit[i]; });
    skyFill = g.createLinearGradient(0, 0, 0, scenery.horizon);
    skyFill.addColorStop(0, "#050a1e"); skyFill.addColorStop(.6, "#0f1d45"); skyFill.addColorStop(1, "#28407a");
  }

  function drawWindow(l, k) {
    const { w, h } = l, x = l.x - w / 2, y = l.y - h / 2;
    const dark = g.createLinearGradient(x, y, x + w, y + h); dark.addColorStop(0, "#2a3a68"); dark.addColorStop(.45, "#131c3a"); dark.addColorStop(1, "#1b2750");
    g.fillStyle = dark; g.fillRect(x, y, w, h);
    if (k > .01) {
      const lit = g.createRadialGradient(l.x, y + h * .62, 0, l.x, y + h * .6, w * .85); lit.addColorStop(0, "#fff0b6"); lit.addColorStop(.5, "#ffc765"); lit.addColorStop(1, "#d97b2c");
      g.globalAlpha = k; g.fillStyle = lit; g.fillRect(x, y, w, h);
    }
    g.globalAlpha = .35 + k * .45; g.fillStyle = k > .4 ? "#c4503c" : "#4a3a56";
    for (const side of [-1, 1]) { g.beginPath(); g.moveTo(l.x + side * w / 2, y); g.lineTo(l.x + side * w * .1, y); g.quadraticCurveTo(l.x + side * w * .24, y + h * .55, l.x + side * w / 2, y + h * .72); g.fill(); }
    g.globalAlpha = 1; g.strokeStyle = "#cdb890"; g.lineWidth = Math.max(1, w * .035);
    g.beginPath(); g.moveTo(l.x, y); g.lineTo(l.x, y + h); g.moveTo(x, y + h * .42); g.lineTo(x + w, y + h * .42); g.stroke();
    g.lineWidth = Math.max(1, w * .085); g.strokeRect(x, y, w, h);
    g.strokeStyle = "rgba(60,34,30,.55)"; g.lineWidth = Math.max(.5, w * .018); g.strokeRect(x - w * .045, y - h * .045, w * 1.09, h * 1.09);
    g.fillStyle = "#e6eefe"; g.beginPath(); g.moveTo(x - w * .1, y + h * 1.07); g.quadraticCurveTo(x, y + h * .93, x + w * .4, y + h * .97); g.quadraticCurveTo(x + w, y + h * .91, x + w * 1.1, y + h * 1.07); g.fill();
  }

  /** Light runs down the strings like melting water, each in its own time. */
  function drawIcicles(l, k, t) {
    g.fillStyle = "#7f8fbd";
    for (const p of l.leds) g.fillRect(p.x - p.size * .6, p.y - p.size * .6, p.size * 1.2, p.size * 1.2);
    if (k < .01) return;
    g.globalCompositeOperation = "lighter";
    const halo = glow("176,212,255"), core = glow("240,248,255");
    for (const p of l.leds) {
      const run = ((t * .45 + p.beat * .37) % 1.5) - p.drop, shine = k * (.5 + .5 * Math.max(0, 1 - Math.abs(run) * 4)), r = p.size * 5.5, c = p.size * 2.1;
      g.globalAlpha = shine * .5; g.drawImage(halo, p.x - r, p.y - r, r * 2, r * 2);
      g.globalAlpha = Math.min(1, shine * 1.2); g.drawImage(core, p.x - c, p.y - c, c * 2, c * 2);
    }
    g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
  }

  /** An invitation to touch: the lamp breathes faintly and glints in its turn. */
  function drawInvitation(light, i, t, alpha) {
    const cycle = t * .42 + i * .37, phase = cycle % 1, flash = phase < .32 ? Math.sin(phase / .32 * Math.PI) : 0;
    // A long string of lamps glints at a new place every time.
    const l = light.points?.[Math.floor(cycle) * 5 % light.points.length] ?? light;
    const breath = light.points ? flash : (Math.sin(t * 1.7 + i * 1.3) + 1) / 2, r = (17 + breath * 9) * scale;
    g.globalCompositeOperation = "lighter"; g.globalAlpha = alpha * (.22 + breath * .3);
    g.drawImage(glow("255,206,130"), l.x - r, l.y - r, r * 2, r * 2);
    if (flash > 0) {
      const d = 21 * scale * flash, thin = 2.1 * scale * flash;
      g.globalAlpha = alpha * flash; g.fillStyle = "#fff4d6"; g.beginPath();
      for (let q = 0; q < 8; q++) { const a = q * Math.PI / 4 + phase * .8, e = q % 2 ? thin : d; g.lineTo(l.x + Math.cos(a) * e, l.y + Math.sin(a) * e); }
      g.fill();
    }
    g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
  }

  function drawLight(l, i, t) {
    const k = level[i];
    const flick = l.kind === "candle" ? .88 + .12 * Math.sin(t * 9 + i) * Math.sin(t * 5.3 + i * 2) : .94 + .06 * Math.sin(t * 1.3 + i * 2);
    if (l.pool && k > .01) {
      g.globalCompositeOperation = "lighter"; g.globalAlpha = k * flick * .6;
      g.drawImage(glow(WARM), l.x - l.pool.r, l.pool.y - l.pool.r * .26, l.pool.r * 2, l.pool.r * .52);
      g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
    }
    if (l.kind === "icicles") {
      drawIcicles(l, k, t);
      if (k < .99 && state === "play") drawInvitation(l, i, t, 1 - k);
      return;
    }
    if (l.kind === "window") drawWindow(l, k * flick);
    else if (l.kind === "candle") {
      const wax = g.createLinearGradient(l.x - l.size * .13, 0, l.x + l.size * .13, 0); wax.addColorStop(0, "#fff4dc"); wax.addColorStop(1, "#b9a78c");
      g.fillStyle = wax; g.fillRect(l.x - l.size * .13, l.y, l.size * .26, l.size * .47);
      g.globalAlpha = k; const top = l.y - l.size * .42 * flick, sway = Math.sin(t * 3 + i) * l.size * .02;
      for (const [part, color] of [[1, "#ff9d38"], [.6, "#fff6cf"]]) {
        const half = l.size * .1 * part, tip = l.y - (l.y - top) * part;
        g.fillStyle = color; g.beginPath(); g.moveTo(l.x + sway, tip); g.quadraticCurveTo(l.x + half * 1.9, l.y - l.size * .06, l.x, l.y); g.quadraticCurveTo(l.x - half * 1.9, l.y - l.size * .06, l.x + sway, tip); g.fill();
      }
      g.globalAlpha = 1;
    } else {
      const color = l.kind === "star" ? "#ffe07a" : l.color ?? "#ffd890";
      const shape = () => l.kind === "star" ? starPath(g, l.x, l.y, l.size) : (g.beginPath(), g.arc(l.x, l.y, l.size, 0, 7));
      shape(); g.fillStyle = l.kind === "star" ? "#8d8468" : "#465077"; g.fill();
      if (l.kind !== "star") { g.globalAlpha = .4; g.fillStyle = color; g.fill(); }
      g.globalAlpha = k; g.fillStyle = color; shape(); g.fill(); g.globalAlpha = .3 + k * .6;
      g.fillStyle = "#fff"; g.beginPath(); g.arc(l.x - l.size * .3, l.y - l.size * .32, l.size * .24, 0, 7); g.fill(); g.globalAlpha = 1;
    }
    if (k > .01) {
      const r = l.r * (1.5 + .1 * flick);
      g.globalCompositeOperation = "lighter"; g.globalAlpha = k * flick * (l.kind === "window" ? .5 : .75);
      g.drawImage(glow(l.color ? hexRgb(l.color) : WARM), l.x - r, l.y - r, r * 2, r * 2);
      g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
    }
    if (k < .99 && state === "play") drawInvitation(l, i, t, 1 - k);
  }

  function drawSmoke(dt) {
    const { x, y, s } = scenery.chimney;
    if (Math.random() < dt * 4) smoke.push({ a: 0, d: Math.random() * 7 });
    for (const p of smoke) {
      p.a += dt / 7;
      const r = s * (.05 + p.a * .17), px = x + Math.sin(p.a * 4 + p.d) * s * .03 + p.a * p.a * s * .2, py = y - p.a * s * .7;
      g.globalAlpha = Math.max(0, .2 * Math.sin(Math.min(1, p.a) * Math.PI)); g.drawImage(glow("188,202,236"), px - r, py - r, r * 2, r * 2);
    }
    while (smoke[0]?.a >= 1) smoke.shift();
    g.globalAlpha = 1;
  }

  function streak(x, y, dx, dy, alpha) {
    const line = g.createLinearGradient(x, y, x - dx, y - dy);
    line.addColorStop(0, `rgba(255,250,225,${alpha})`); line.addColorStop(1, "rgba(255,250,225,0)");
    g.strokeStyle = line; g.lineWidth = 2.4 * scale; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.lineTo(x - dx, y - dy); g.stroke();
  }

  function frame(now) {
    if (!view.isConnected) return;
    requestAnimationFrame(frame);
    const t = now / 1000, dt = Math.min(.1, t - last || 0); last = t;
    g.fillStyle = skyFill; g.fillRect(0, 0, W, H);
    g.fillStyle = "#fff";
    for (const s of stars) { g.globalAlpha = .35 + .5 * Math.abs(Math.sin(t * .5 + s.p)); g.beginPath(); g.arc(s.x * W, s.y * scenery.horizon, s.r * scale, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    aurora.draw(t, dt);
    g.globalCompositeOperation = "lighter"; g.imageSmoothingQuality = "high";
    g.drawImage(aurora.canvas, 0, 0, W, scenery.horizon);
    g.globalCompositeOperation = "source-over";
    if (state === "auto" && (nextMeteor -= dt) < 0) { nextMeteor = 20 + Math.random() * 40; meteor = { x: .2 + Math.random() * .7, y: .05 + Math.random() * .25, a: 0 }; }
    if (meteor) {
      meteor.a += dt / .9;
      streak((meteor.x - meteor.a * .22) * W, meteor.y * H + meteor.a * W * .09, -W * .09, W * .037, Math.max(0, Math.sin(meteor.a * Math.PI)));
      if (meteor.a >= 1) meteor = null;
    }
    g.drawImage(still, 0, 0);
    // The sky's light on the snow, mirrored and faint.
    g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = .13; g.translate(0, H); g.scale(1, -1);
    g.beginPath(); g.rect(0, 0, W, H - scenery.horizon - H * .07); g.clip(); g.drawImage(aurora.canvas, 0, 0, W, H - scenery.horizon); g.restore();
    drawSmoke(dt);
    scenery.lights.forEach((l, i) => { level[i] += (lit[i] - level[i]) * Math.min(1, dt * 5); drawLight(l, i, t); });
    g.fillStyle = "#fff";
    for (const f of flakes) {
      f.y += dt * f.r * .022; if (f.y > 1.02) { f.y = -.02; f.x = Math.random(); }
      g.globalAlpha = .3 + f.r * .18; g.beginPath(); g.arc(f.x * W + Math.sin(t * .7 + f.p) * 14 * scale, f.y * H, f.r * scale, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
    if (falling) {
      falling.a = Math.min(1, falling.a + dt / 1.5);
      const a = falling.a ** 1.6, x = W * (.95 - .5 * a), y = H * (.02 + .84 * a), r = 90 * scale;
      streak(x, y, -W * .16, H * .27, .9);
      g.globalCompositeOperation = "lighter"; g.drawImage(glow("255,240,180"), x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = "source-over";
      g.fillStyle = "#fffbe0"; starPath(g, x, y, 13 * scale); g.fill();
    }
  }

  let win; const won = new Promise((r) => { win = r; });
  const check = async () => {
    if (state !== "play") return;
    const dark = lit.filter((v) => !v).length, sky = aurora.coverage();
    if (dark) { hint.textContent = sky < COVERAGE ? "Maalaa revontulet taivaalle ja naputa valot palamaan" : dark === 1 ? "Vielä yksi valo" : `Vielä ${dark} valoa`; return; }
    if (sky < COVERAGE) { hint.textContent = "Maalaa vielä lisää revontulia"; return; }
    state = "won"; redo.hidden = true; aurora.end(); hint.style.opacity = 0; fanfare();
    await wait(1300);
    falling = { a: 0 };
    for (let i = 0; i < 9; i++) bell(96 - i * 3, i * .15, .1, .8);
    await wait(1900); win();
  };

  // The first press asks and the second clears, so that a stray touch costs nothing.
  let asking = null;
  const calm = () => { clearTimeout(asking); asking = null; redo.textContent = "↺"; redo.classList.remove("ask"); hint.style.visibility = ""; };
  calm();
  redo.onclick = () => {
    if (!asking) { redo.textContent = "Tyhjennä taivas?"; redo.classList.add("ask"); hint.style.visibility = "hidden"; asking = setTimeout(calm, 3500); return; }
    calm(); redo.hidden = true; aurora.clear(); bell(67, 0, .14, 1); bell(60, .12, .14, 1.4); check();
  };

  let painting = false, tone = 0;
  const point = (e) => { const b = canvas.getBoundingClientRect(); return { x: (e.clientX - b.left) * scale, y: (e.clientY - b.top) * scale }; };
  const paint = (p) => {
    aurora.paint(p.x / W, Math.min(1, p.y / scenery.horizon));
    if (performance.now() - tone > 170) { tone = performance.now(); bell([72, 74, 76, 79, 81, 84, 86][Math.floor(p.x / W * 6.99)], 0, .07, 1.8); }
  };
  canvas.onpointerdown = (e) => {
    if (state === "won") return;
    const p = point(e);
    let best = -1, reach = 34 * scale;
    scenery.lights.forEach((l, i) => { const d = Math.min(...(l.points ?? [l]).map((q) => Math.hypot(q.x - p.x, q.y - p.y))); if (!lit[i] && d < reach) { reach = d; best = i; } });
    if (best >= 0) { lit[best] = 1; bell(72 + [0, 4, 7, 12][best % 4], 0, .22); buzz(12); check(); return; }
    if (p.y < scenery.horizon) { painting = true; canvas.setPointerCapture(e.pointerId); aurora.begin(); paint(p); redo.hidden = false; }
  };
  canvas.onpointermove = (e) => { if (painting && state !== "won") paint(point(e)); };
  canvas.onpointerup = canvas.onpointercancel = () => { if (painting) { painting = false; aurora.end(); check(); } };

  // The wish comes and goes, so a television left on does not burn it in.
  const greet = async () => {
    while (view.isConnected) { await wait(1500); wishBox.classList.add("show"); await wait(16000); wishBox.classList.remove("show"); await wait(120000); }
  };
  resize();
  // Repainting is slow, and a phone's address bar resizes the page step by step.
  let settling;
  addEventListener("resize", () => { clearTimeout(settling); settling = setTimeout(() => { if (view.isConnected) resize(); }, 180); });
  requestAnimationFrame(frame);
  if (finished) greet();
  return { won, settle() { falling = null; state = "auto"; aurora.setAuto(true); greet(); } };
}
