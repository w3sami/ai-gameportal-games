import { el, wait, buzz } from "./dom.js";
import { bell, noise, fanfare } from "./audio.js";

const BOX = `<svg viewBox="0 0 200 190" aria-hidden="true">
  <rect x="18" y="72" width="164" height="112" rx="8" fill="#c9293a"/><rect x="86" y="72" width="28" height="112" fill="#ffd27a"/>
  <rect x="18" y="72" width="164" height="12" fill="#0002"/>
  <g class="lid"><path d="M100 42C70 -4 28 10 44 32C54 46 84 44 100 42C116 44 146 46 156 32C172 10 130 -4 100 42Z" fill="#ffd27a" stroke="#d99a3c" stroke-width="4"/>
  <circle cx="100" cy="40" r="10" fill="#e9b04f"/><rect x="8" y="44" width="184" height="34" rx="8" fill="#de3c4d"/><rect x="84" y="44" width="32" height="34" fill="#ffe09b"/></g></svg>`;
const COLORS = ["#ffd27a", "#de3c4d", "#5fd39a", "#7ec8ff", "#fff6e3"];

function confetti(root) {
  for (let i = 0; i < 46; i++) {
    const bit = el(`<i class="confetti"></i>`);
    bit.style.background = COLORS[i % COLORS.length];
    root.append(bit);
    const a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 240;
    bit.animate([
      { transform: "translate(0,0) rotate(0)", opacity: 1 },
      { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d - 90}px) rotate(${Math.random() * 500}deg)`, opacity: 1, offset: 0.45, easing: "ease-in" },
      { transform: `translate(${Math.cos(a) * d * 1.2}px, ${innerHeight * 0.7}px) rotate(900deg)`, opacity: 0 },
    ], { duration: 2000 + Math.random() * 1400, easing: "ease-out", fill: "forwards" }).onfinish = () => bit.remove();
  }
}

/**
 * Shows one wrapped gift; resolves once it has been opened and dismissed.
 * `extra` labels a second button, and the answer tells whether it was the one pressed.
 */
export async function revealGift(overlay, gift, { onOpen, button = "Jatka", extra } = {}) {
  const view = el(`<div class="center enter"><h2>Sait lahjan!</h2>
    <button class="gift wait" aria-label="Avaa lahja">${BOX}<div class="voucher"><b></b><span></span></div></button>
    <div class="after"><p>Naputa paketti auki</p></div></div>`);
  view.querySelector("b").textContent = gift.big;
  view.querySelector(".voucher span").textContent = gift.small;
  overlay.replaceChildren(view); overlay.hidden = false;
  const box = view.querySelector(".gift"), after = view.querySelector(".after");

  await new Promise((resolve) => {
    let taps = 0;
    box.onclick = () => {
      taps++; buzz(15); noise(0.1, 0.4, 700 + taps * 300); bell(64 + taps * 4, 0, 0.15, 0.5);
      box.classList.remove("wait", "hit"); void box.offsetWidth; box.classList.add("hit");
      if (taps === 3) { box.onclick = null; resolve(); }
    };
  });
  await wait(250);
  box.classList.add("open"); fanfare(); buzz([30, 40, 60]); confetti(view);
  onOpen?.();
  after.replaceChildren();
  await wait(1300);
  if (gift.note) { const p = el(`<p class="enter"></p>`); p.textContent = gift.note; after.append(p); }
  const next = el(`<button class="button enter"></button>`); next.textContent = button; after.append(next);
  const chosen = await new Promise((resolve) => {
    next.onclick = () => resolve(false);
    if (!extra) return;
    const other = el(`<button class="button plain enter"></button>`); other.textContent = extra; next.before(other);
    other.onclick = () => resolve(true);
  });
  overlay.hidden = true; overlay.replaceChildren();
  return chosen;
}
