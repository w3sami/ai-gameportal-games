import { el, wait, shuffle, buzz } from "./dom.js";
import { noise, bell, fanfare } from "./audio.js";

const SYMBOLS = {
  gift: `<svg viewBox="0 0 60 60"><path d="M30 18C20 2 8 8 14 16C18 20 26 19 30 18C34 19 42 20 46 16C52 8 40 2 30 18Z" fill="#e9b04f"/><rect x="8" y="26" width="44" height="28" rx="3" fill="#c9293a"/><rect x="5" y="17" width="50" height="11" rx="3" fill="#de3c4d"/><rect x="25" y="17" width="10" height="37" fill="#ffd27a"/></svg>`,
  tree: `<svg viewBox="0 0 60 60"><path d="M30 4L46 24H39L52 42H34V56H26V42H8L21 24H14Z" fill="#2c7a4b"/></svg>`,
  star: `<svg viewBox="0 0 60 60"><path d="M30 5L37 23L56 24L41 36L46 55L30 44L14 55L19 36L4 24L23 23Z" fill="#e9b04f"/></svg>`,
  flake: `<svg viewBox="0 0 60 60" stroke="#5a8fd0" stroke-width="5" stroke-linecap="round"><path d="M30 6V54M9 18L51 42M51 18L9 42"/></svg>`,
};
const GRID = 8; // sub-squares per cell side; a cell is open when most of them are

/** Three alike win, and every ticket holds three gifts. */
export function playScratch(stage) {
  const symbols = shuffle(["gift", "gift", "gift", "tree", "star", "flake"]);
  const view = el(`<div class="center enter"><h2>Jouluarpa</h2><div class="ticket"><strong>Kolme samanlaista voittaa</strong>
    <div class="scratch"><div class="cells">${symbols.map((s) => `<div class="cell">${SYMBOLS[s]}</div>`).join("")}</div><canvas></canvas></div>
    <p>Raaputa sormella</p></div></div>`);
  stage.replaceChildren(view);
  const canvas = view.querySelector("canvas"), cells = [...view.querySelectorAll(".cell")];
  const W = canvas.width = 900, H = canvas.height = 690, g = canvas.getContext("2d");
  const silver = g.createLinearGradient(0, 0, W, H);
  silver.addColorStop(0, "#aab4c4"); silver.addColorStop(.5, "#e3e8f0"); silver.addColorStop(1, "#98a3b6");
  g.fillStyle = silver; g.fillRect(0, 0, W, H);
  g.fillStyle = "#7f8ba066"; g.font = "bold 54px Georgia"; g.textAlign = "center";
  for (let y = 0; y < 6; y++) for (let x = 0; x < 9; x++) g.fillText("✻", x * 112 + (y % 2) * 56, y * 122 + 60);
  g.globalCompositeOperation = "destination-out"; g.lineCap = "round"; g.lineWidth = 96;

  const cols = GRID * 3, rows = GRID * 2, open = new Uint8Array(cols * rows), found = new Set();
  let last = null, sounded = 0;

  return new Promise((resolve) => {
    const mark = (x, y) => {
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        if (Math.hypot((c + .5) * W / cols - x, (r + .5) * H / rows - y) < 50) open[r * cols + c] = 1;
      }
      cells.forEach((cell, i) => {
        if (found.has(i)) return;
        let n = 0;
        for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) n += open[(Math.floor(i / 3) * GRID + r) * cols + (i % 3) * GRID + c];
        if (n < GRID * GRID * .55) return;
        found.add(i);
        if (symbols[i] === "gift") { cell.classList.add("win"); bell(72 + 4 * [...found].filter((k) => symbols[k] === "gift").length); buzz(20); }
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
      done = true;
      canvas.style.opacity = 0; canvas.style.pointerEvents = "none";
      view.querySelector("p").textContent = "Kolme lahjaa. Voitit!"; fanfare();
      await wait(2000); resolve();
    };
    canvas.onpointerdown = (e) => { canvas.setPointerCapture(e.pointerId); last = null; stroke(e); };
    canvas.onpointermove = (e) => { if (last && !done) stroke(e); };
    canvas.onpointerup = canvas.onpointercancel = () => { last = null; };
  });
}
