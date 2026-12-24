import { el, wait, shuffle, buzz } from "./dom.js";
import { noise, bell, fanfare } from "./audio.js";
import { SYMBOLS } from "./symbols.js";

const GRID = 8; // sub-squares per cell side; a cell is open when most of them are
const COLS = 3, ROWS = 4;
const GIFT_ROWS = [0, 1, 3]; // the last one waits on the bottom row

/** One gift on each of the gift rows, and no more than two of anything else. */
function deal() {
  const others = shuffle(Object.keys(SYMBOLS).filter((s) => s !== "gift"));
  const pairs = COLS * ROWS - 3 - others.length + 2;
  const rest = [...others.slice(0, pairs), ...others].slice(0, COLS * ROWS - 3);
  const cells = shuffle(rest);
  // Top row first, so that each insertion lands on the row it is meant for.
  for (const row of GIFT_ROWS) cells.splice(row * COLS + Math.floor(Math.random() * COLS), 0, "gift");
  return cells;
}

/** Three alike win, and every ticket wins. */
export function playScratch(stage) {
  const symbols = deal();
  const view = el(`<div class="center enter"><h2>Jouluarpa</h2><div class="ticket"><strong>Kolme samanlaista voittaa</strong>
    <div class="scratch"><div class="cells">${symbols.map((s) => `<div class="cell">${SYMBOLS[s]}</div>`).join("")}</div><canvas></canvas></div>
    <p>Raaputa sormella</p></div></div>`);
  stage.replaceChildren(view);
  const canvas = view.querySelector("canvas"), cells = [...view.querySelectorAll(".cell")];
  const W = canvas.width = 900, H = canvas.height = 1110, g = canvas.getContext("2d");
  const silver = g.createLinearGradient(0, 0, W, H);
  silver.addColorStop(0, "#aab4c4"); silver.addColorStop(.5, "#e3e8f0"); silver.addColorStop(1, "#98a3b6");
  g.fillStyle = silver; g.fillRect(0, 0, W, H);
  g.fillStyle = "#7f8ba066"; g.font = "bold 54px Georgia"; g.textAlign = "center";
  for (let y = 0; y * 122 < H; y++) for (let x = 0; x < 9; x++) g.fillText("✻", x * 112 + (y % 2) * 56, y * 122 + 60);
  g.globalCompositeOperation = "destination-out"; g.lineCap = "round"; g.lineWidth = 112;

  const cols = GRID * COLS, rows = GRID * ROWS, open = new Uint8Array(cols * rows), found = new Set();
  let last = null, sounded = 0;

  return new Promise((resolve) => {
    const mark = (x, y) => {
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        if (Math.hypot((c + .5) * W / cols - x, (r + .5) * H / rows - y) < 58) open[r * cols + c] = 1;
      }
      cells.forEach((cell, i) => {
        if (found.has(i)) return;
        let n = 0;
        for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) n += open[(Math.floor(i / COLS) * GRID + r) * cols + (i % COLS) * GRID + c];
        if (n < GRID * GRID * .55) return;
        found.add(i);
        bell(76, 0, .12, .6); // the same for every picture: only the third gift tells
      });
      if ([...found].filter((k) => symbols[k] === "gift").length === 3) finish();
    };
    const stroke = (e) => {
      const box = canvas.getBoundingClientRect();
      const x = (e.clientX - box.left) / box.width * W, y = (e.clientY - box.top) / box.height * H;
      const from = last ?? { x, y }, steps = Math.ceil(Math.hypot(x - from.x, y - from.y) / 40) || 1;
      g.beginPath(); g.moveTo(from.x, from.y); g.lineTo(x + .1, y); g.stroke();
      last = { x, y };
      if (performance.now() - sounded > 60) { sounded = performance.now(); noise(.07, .22, 2500 + Math.random() * 1500); }
      for (let i = 1; i <= steps; i++) mark(from.x + (x - from.x) * i / steps, from.y + (y - from.y) * i / steps);
    };
    let done = false;
    const finish = async () => {
      if (done) return;
      done = true; buzz([30, 40, 60]);
      cells.forEach((cell, i) => cell.classList.toggle("win", symbols[i] === "gift"));
      canvas.style.opacity = 0; canvas.style.pointerEvents = "none";
      view.querySelector("p").textContent = "Kolme lahjaa. Voitit!"; fanfare();
      await wait(2000); resolve();
    };
    canvas.onpointerdown = (e) => { canvas.setPointerCapture(e.pointerId); last = null; stroke(e); };
    canvas.onpointermove = (e) => { if (last && !done) stroke(e); };
    canvas.onpointerup = canvas.onpointercancel = () => { last = null; };
  });
}
