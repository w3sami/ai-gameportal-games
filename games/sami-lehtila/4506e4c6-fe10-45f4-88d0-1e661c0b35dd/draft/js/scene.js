import { el, wait, buzz } from "./dom.js";
import { bell, fanfare } from "./audio.js";
import { createAurora } from "./aurora.js";
import { drawScenery } from "./scenery.js";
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
    <p class="hint">Maalaa revontulet taivaalle ja naputa valot palamaan</p></div>`);
  view.querySelector("h1").textContent = wish;
  stage.replaceChildren(view);
  const canvas = view.querySelector("canvas"), g = canvas.getContext("2d"), hint = view.querySelector(".hint"), wishBox = view.querySelector(".wish");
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
    s.fillStyle = "#3a4c80"; s.beginPath(); s.ellipse(b.x + b.w / 2, b.y + b.h * .97, b.w * .5, b.h * .035, 0, 0, 7); s.fill();
    if (gnome.complete && gnome.naturalWidth) s.drawImage(gnome, b.x, b.y, b.w, b.h);
    scenery.lights.push({ kind: "bulb", x: b.x + b.w * 270 / 320, y: b.y + b.h * 410 / 480, r: b.h * .4, size: b.h * .035, color: "#ffc266" });
    scenery.lights.forEach((_, i) => { lit[i] ??= finished ? 1 : 0; level[i] ??= lit[i]; });
    skyFill = g.createLinearGradient(0, 0, 0, scenery.horizon);
    skyFill.addColorStop(0, "#050a1e"); skyFill.addColorStop(.6, "#0f1d45"); skyFill.addColorStop(1, "#28407a");
  }

  function drawLight(l, i, t) {
    const k = level[i];
    const flick = l.kind === "candle" ? .88 + .12 * Math.sin(t * 9 + i) * Math.sin(t * 5.3 + i * 2) : .94 + .06 * Math.sin(t * 1.3 + i * 2);
    if (l.kind === "window") {
      const x = l.x - l.w / 2, y = l.y - l.h / 2;
      g.fillStyle = "#141d3a"; g.fillRect(x, y, l.w, l.h);
      g.globalAlpha = k * flick; g.fillStyle = "#ffcf7a"; g.fillRect(x, y, l.w, l.h); g.globalAlpha = 1;
      g.strokeStyle = "#d9c7a5"; g.lineWidth = Math.max(1, l.w * .07); g.strokeRect(x, y, l.w, l.h);
      g.beginPath(); g.moveTo(l.x, y); g.lineTo(l.x, y + l.h); g.moveTo(x, l.y); g.lineTo(x + l.w, l.y); g.stroke();
    } else if (l.kind === "candle") {
      g.fillStyle = "#e8dcc4"; g.fillRect(l.x - l.size * .1, l.y, l.size * .2, l.size * .45);
      g.globalAlpha = k; g.fillStyle = "#fff0b8"; g.beginPath(); g.ellipse(l.x, l.y - l.size * .14, l.size * .09, l.size * .2 * flick, 0, 0, 7); g.fill(); g.globalAlpha = 1;
    } else {
      const color = l.kind === "star" ? "#ffe07a" : l.color ?? "#ffd890";
      l.kind === "star" ? starPath(g, l.x, l.y, l.size) : (g.beginPath(), g.arc(l.x, l.y, l.size, 0, 7));
      g.fillStyle = "#5a6484"; g.fill(); g.globalAlpha = k; g.fillStyle = color; g.fill(); g.globalAlpha = 1;
    }
    if (k > .01) {
      const r = l.r * (1.5 + .1 * flick);
      g.globalCompositeOperation = "lighter"; g.globalAlpha = k * flick * .75;
      g.drawImage(glow(l.color ? hexRgb(l.color) : WARM), l.x - r, l.y - r, r * 2, r * 2);
      g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
    }
    if (k < .99 && state === "play") {
      const pulse = (Math.sin(t * 2.6 + i) + 1) / 2;
      g.globalAlpha = (1 - k) * (.25 + pulse * .5); g.strokeStyle = "#ffe9b8"; g.lineWidth = 1.6 * scale;
      g.beginPath(); g.arc(l.x, l.y, (9 + pulse * 5) * scale, 0, 7); g.stroke(); g.globalAlpha = 1;
    }
  }

  function drawSmoke(dt) {
    const { x, y, s } = scenery.chimney;
    if (Math.random() < dt * 2.2) smoke.push({ a: 0, d: Math.random() * 7 });
    for (const p of smoke) {
      p.a += dt / 7;
      g.globalAlpha = Math.max(0, .16 * Math.sin(Math.min(1, p.a) * Math.PI)); g.fillStyle = "#cdd8f2";
      g.beginPath(); g.arc(x + Math.sin(p.a * 4 + p.d) * s * .03 + p.a * p.a * s * .2, y - p.a * s * .7, s * (.02 + p.a * .07), 0, 7); g.fill();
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
    state = "won"; aurora.end(); hint.style.opacity = 0; fanfare();
    await wait(1300);
    falling = { a: 0 };
    for (let i = 0; i < 9; i++) bell(96 - i * 3, i * .15, .1, .8);
    await wait(1900); win();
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
    scenery.lights.forEach((l, i) => { const d = Math.hypot(l.x - p.x, l.y - p.y); if (!lit[i] && d < reach) { reach = d; best = i; } });
    if (best >= 0) { lit[best] = 1; bell(72 + [0, 4, 7, 12][best % 4], 0, .22); buzz(12); check(); return; }
    if (p.y < scenery.horizon) { painting = true; canvas.setPointerCapture(e.pointerId); aurora.begin(); paint(p); }
  };
  canvas.onpointermove = (e) => { if (painting && state !== "won") paint(point(e)); };
  canvas.onpointerup = canvas.onpointercancel = () => { if (painting) { painting = false; aurora.end(); check(); } };

  // The wish comes and goes, so a television left on does not burn it in.
  const greet = async () => {
    while (view.isConnected) { await wait(1500); wishBox.classList.add("show"); await wait(16000); wishBox.classList.remove("show"); await wait(120000); }
  };
  resize(); addEventListener("resize", resize);
  requestAnimationFrame(frame);
  if (finished) greet();
  return { won, settle() { falling = null; state = "auto"; aurora.setAuto(true); greet(); } };
}
