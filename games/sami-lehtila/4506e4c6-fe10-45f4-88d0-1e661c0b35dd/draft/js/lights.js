import { el, wait, shuffle, buzz } from "./dom.js";
import { bell, noise, pop, fanfare } from "./audio.js";

const COLORS = ["#ff4d5e", "#ffc83d", "#4fd97f", "#4fb4ff", "#ff8ad1"];
const SPACING = 74, INSET = 30, FAULTY = 4, TAPS_TO_CHANGE = 4, MAX_TILT = 20;
const BULB = `<svg viewBox="0 0 50 50" aria-hidden="true"><circle class="glow" cx="25" cy="28" r="26"/><rect x="18" y="3" width="14" height="12" rx="2" fill="#1d5637"/>
  <path class="glass" d="M18 14H32C40 24 36 40 25 47C14 40 10 24 18 14Z"/><path d="M20 20Q16 28 20 35" stroke="#fff9" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path class="crack" d="M24 16L28 24L21 29L27 36L24 43"/></svg>`;

/** Evenly spaced points along the screen's edge, clockwise from the top left. */
function layout(count) {
  const w = innerWidth - INSET * 2, h = innerHeight - INSET * 2, all = 2 * (w + h);
  return Array.from({ length: count }, (_, i) => {
    let d = (i + .5) / count * all;
    if (d < w) return { x: INSET + d, y: INSET, turn: 0 };
    if ((d -= w) < h) return { x: INSET + w, y: INSET + d, turn: 90 };
    if ((d -= h) < w) return { x: INSET + w - d, y: INSET + h, turn: 180 };
    return { x: INSET, y: INSET + h - (d - w), turn: 270 };
  });
}

function sparks(view, x, y) {
  for (let i = 0; i < 14; i++) {
    const s = el(`<i class="spark"></i>`); s.style.left = x + "px"; s.style.top = y + "px"; view.append(s);
    const a = Math.random() * 7, d = 30 + Math.random() * 60;
    s.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 30}px) scale(.2)`, opacity: 0 }],
      { duration: 500 + Math.random() * 300, easing: "ease-out", fill: "forwards" }).onfinish = () => s.remove();
  }
}

const tilt = (node) => node.style.setProperty("--tilt", (Math.random() * 2 - 1) * MAX_TILT + "deg");

/**
 * Every bulb has to stay lit. A few burn out and need tapping until replaced.
 * Resolves with admire(), which leaves the lights alone on the screen until the
 * player goes on.
 */
export function playLights(stage) {
  const count = Math.max(14, Math.min(44, Math.round(2 * (innerWidth + innerHeight - INSET * 4) / SPACING)));
  const view = el(`<div class="enter" style="position:absolute;inset:0"><svg class="wire"><rect rx="14"/></svg>
    <div class="center lights-text"><h2>Sytytä jouluvalot</h2><p class="tip">Naputa lamppuja ruudun reunoilla</p><p class="count"></p></div></div>`);
  const tip = view.querySelector(".tip"), counter = view.querySelector(".count"), wire = view.querySelector("rect");
  // The first few taps always work, so that the burnt one comes as a surprise.
  const faultyTaps = new Set(shuffle(Array.from({ length: count - 7 }, (_, i) => i + 3)).slice(0, FAULTY));
  let tapped = 0, lit = 0;

  const bulbs = Array.from({ length: count }, (_, i) => {
    const node = el(`<button class="bulb" aria-label="Lamppu ${i + 1}">${BULB}</button>`);
    node.style.setProperty("--c", COLORS[i % COLORS.length]);
    node.style.setProperty("--delay", (i % 4) * -.3 + "s");
    tilt(node); view.append(node);
    return { node, state: "off", taps: 0, x: 0, y: 0 };
  });
  const place = () => {
    if (view.parentNode !== stage) { removeEventListener("resize", place); return; }
    layout(count).forEach((p, i) => {
      Object.assign(bulbs[i], { x: p.x, y: p.y });
      bulbs[i].node.style.left = p.x + "px"; bulbs[i].node.style.top = p.y + "px";
      bulbs[i].node.style.setProperty("--turn", p.turn + "deg");
    });
    for (const [k, v] of Object.entries({ x: INSET - 20, y: INSET - 20, width: innerWidth - INSET * 2 + 40, height: innerHeight - INSET * 2 + 40 })) wire.setAttribute(k, v);
  };
  document.getElementById("mute").hidden = true; // it would cover the corner bulb
  stage.replaceChildren(view);
  place(); addEventListener("resize", place);
  const show = () => { counter.textContent = `${lit} / ${count}`; };
  show();

  const admire = () => new Promise((resolve) => {
    const mute = document.getElementById("mute"), next = el(`<button class="button enter">Jatka</button>`);
    mute.hidden = true;
    view.querySelector(".lights-text").replaceChildren(next);
    next.onclick = () => { mute.hidden = false; resolve(); };
  });

  return new Promise((resolve) => {
    const light = async (b) => {
      b.state = "on"; b.node.classList.add("on"); lit++; show();
      bell(60 + [0, 2, 4, 7, 9][lit % 5] + 12 * (1 + Math.floor(lit / count * 1.99)), 0, .2, 1);
      if (lit < count) return;
      tip.textContent = "Kaikki palaa!"; view.classList.add("party"); fanfare();
      await wait(2600);
      document.getElementById("mute").hidden = false;
      resolve({ admire });
    };
    const burn = async (b) => {
      b.state = "busy"; b.node.classList.add("on", "flicker"); noise(.4, .12, 5000);
      await wait(650);
      b.node.classList.remove("on", "flicker"); b.node.classList.add("dead"); b.state = "dead";
      pop(); buzz(60); sparks(view, b.x, b.y);
      tip.textContent = "Poks! Naputa palanutta, niin lamppu vaihtuu";
    };
    const unscrew = async (b) => {
      b.taps++; noise(.06, .4, 1500 + b.taps * 250); buzz(10);
      b.node.style.setProperty("--unscrew", b.taps * 70 + "deg");
      if (b.taps < TAPS_TO_CHANGE) return;
      b.state = "busy";
      b.node.style.setProperty("--out", "60px"); b.node.firstChild.style.opacity = 0;
      await wait(300);
      b.node.classList.remove("dead"); b.node.firstChild.style.opacity = 1;
      light(b);
    };
    for (const b of bulbs) b.node.onclick = () => {
      tilt(b.node); // a touch leaves it hanging another way
      if (b.state === "dead") unscrew(b);
      else if (b.state === "off") faultyTaps.has(tapped++) ? burn(b) : light(b);
    };
  });
}
