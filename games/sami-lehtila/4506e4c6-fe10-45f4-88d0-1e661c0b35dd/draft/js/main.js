// The card's order: code, scratch ticket, lights, colouring page, landscape.
// A gift comes after each of the four, and the landscape stays on the screen.
import { el } from "./dom.js";
import { openCard, normalizeCode } from "./crypto.js";
import { unlock, startMusic, isMuted, setMuted } from "./audio.js";
import { startSnow, setSnow } from "./snow.js";
import { revealGift } from "./gift.js";
import { playScratch } from "./scratch.js";
import { playLights } from "./lights.js";
import { playColoring } from "./coloring.js";
import { createScene } from "./scene.js";
import { reportDone } from "./report.js";

const stage = document.getElementById("stage"), overlay = document.getElementById("overlay"), mute = document.getElementById("mute");
const CODE_KEY = "joulukortti.code";
// #testi plays from the start every time and reports nothing.
const TRIAL = location.hash.startsWith("#testi");
// #testi-<name> starts at one stage, with a sample card instead of a code.
const TRIAL_STAGE = ["#testi-arpa", "#testi-valot", "#testi-tonttu", "#testi-revontulet"].indexOf(location.hash);
const SAMPLE = { index: 0, name: "Testaaja", gifts: [1, 2, 3, 4].map((n) => ({ big: `${n}.`, small: "testilahja" })) };
addEventListener("hashchange", () => location.reload());

addEventListener("pointerdown", unlock, true);
addEventListener("click", unlock, true); // iOS unlocks audio on the click, not on the press
document.addEventListener("contextmenu", (e) => e.preventDefault());
mute.classList.toggle("off", isMuted());
mute.onclick = () => { setMuted(!isMuted()); mute.classList.toggle("off", isMuted()); };
startSnow(document.getElementById("snow"));

const read = (key) => { try { return JSON.parse(localStorage.getItem(key)) ?? {}; } catch { return {}; } };

/** Resolves with the card that the typed code opens. */
function askCode() {
  const view = el(`<div class="center enter"><h1>Hyvää joulua!</h1><p>Kirjoita koodisi, niin kortti aukeaa.</p>
    <input class="code" aria-label="Koodi" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="30">
    <button class="button">Avaa kortti</button><p class="error" role="alert"></p></div>`);
  const input = view.querySelector("input"), button = view.querySelector("button"), error = view.querySelector(".error");
  input.value = localStorage.getItem(CODE_KEY) ?? "";
  stage.replaceChildren(view);
  return new Promise((resolve) => {
    const go = async () => {
      if (button.disabled || !normalizeCode(input.value)) return;
      button.disabled = true; error.textContent = "";
      try {
        const card = await openCard(input.value, await (await fetch("config/cards.json")).json());
        if (card) { localStorage.setItem(CODE_KEY, normalizeCode(input.value)); input.blur(); resolve(card); return; }
        error.textContent = "Koodi ei avannut mitään. Tarkista kirjoitusasu.";
      } catch { error.textContent = "Kortti ei latautunut. Tarkista verkkoyhteys ja yritä uudelleen."; }
      button.disabled = false;
      input.classList.remove("shake"); void input.offsetWidth; input.classList.add("shake");
    };
    button.onclick = go;
    input.onkeydown = (e) => { if (e.key === "Enter") go(); };
  });
}

/** Keeps the display awake and hides the buttons while nobody touches it. */
function restUndisturbed() {
  const awake = () => { if (document.visibilityState === "visible") navigator.wakeLock?.request("screen").catch(() => {}); };
  awake(); document.addEventListener("visibilitychange", awake);
  let timer;
  const stir = () => { document.body.classList.remove("idle"); clearTimeout(timer); timer = setTimeout(() => document.body.classList.add("idle"), 5000); };
  for (const type of ["pointermove", "pointerdown", "keydown"]) addEventListener(type, stir);
  stir(); startMusic();
}

function addGiftList(card) {
  const button = el(`<button class="corner left" aria-label="Omat lahjat">🎁</button>`);
  button.onclick = () => {
    const view = el(`<div class="center enter"><h2>Lahjasi</h2><ul class="list"></ul><p></p><button class="button">Takaisin</button></div>`);
    for (const gift of card.gifts) { const li = document.createElement("li"); li.textContent = `${gift.big} ${gift.small}`; view.querySelector("ul").append(li); }
    view.querySelector("p").textContent = card.gifts.at(-1).note ?? "";
    view.querySelector("button").onclick = () => { overlay.hidden = true; };
    overlay.replaceChildren(view); overlay.hidden = false;
  };
  document.body.append(button);
}

async function play(card) {
  const key = `joulukortti.card${card.index + 1}`, saved = { step: 0, colors: {}, sent: false, ...(TRIAL ? { step: Math.max(0, TRIAL_STAGE) } : read(key)) };
  const save = (change) => { Object.assign(saved, change); if (!TRIAL) localStorage.setItem(key, JSON.stringify(saved)); };
  // A gift counts from the moment it opens, so closing the page there loses nothing.
  const gift = (n, labels) => revealGift(overlay, card.gifts[n], { onOpen: () => save({ step: n + 1 }), ...labels });

  if (saved.step < 1) { await playScratch(stage); await gift(0); }
  if (saved.step < 2) {
    const lights = await playLights(stage);
    if (await gift(1, { extra: "Näytä valot" })) await lights.admire();
  }
  if (saved.step < 3) { save({ colors: await playColoring(stage, { colors: saved.colors, onChange: (colors) => save({ colors }) }) }); await gift(2); }

  setSnow(false);
  const finished = saved.step >= 4;
  const scene = createScene(stage, { colors: saved.colors, finished, wish: `Hyvää joulua, ${card.name}!` });
  if (!finished) { await scene.won; await gift(3, { button: "Katso revontulia" }); scene.settle(); }
  if (!TRIAL) reportDone(card.index, () => saved.sent, () => save({ sent: true }));
  addGiftList(card); restUndisturbed();
}

// #tv shows the finished landscape alone, for a screen without a keyboard.
if (location.hash === "#tv") {
  setSnow(false);
  createScene(stage, { finished: true, wish: "Hyvää joulua!" });
  restUndisturbed();
} else play(TRIAL_STAGE >= 0 ? SAMPLE : await askCode());
