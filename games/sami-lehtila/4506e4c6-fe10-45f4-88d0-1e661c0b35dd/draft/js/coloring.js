import { el } from "./dom.js";
import { bell, fanfare } from "./audio.js";
import { createPicker } from "./picker.js";
import { gnomeSvg, PART_COUNT } from "./gnome.js";

const PALETTE = [["punainen", "#d92f41"], ["oranssi", "#ff8f3a"], ["keltainen", "#ffc83d"], ["vihreä", "#2f9a5b"], ["turkoosi", "#38c3c0"], ["sininen", "#3f7fe0"],
  ["oma", null], ["pinkki", "#ff7fbd"], ["iho", "#ffd3b0"], ["ruskea", "#8a5a3c"], ["harmaa", "#a9b1bf"], ["valkoinen", "#ffffff"]];

// The entry without a colour is the button that opens the picker.
const RAINBOW = `<button class="swatch rainbow" aria-label="Oma väri" aria-pressed="false"><i></i></button>`;

/** Resolves with the chosen colours once every part has one. */
export function playColoring(stage, { colors = {}, onChange }) {
  colors = { ...colors };
  const view = el(`<div class="center book enter"><h2>Väritä joulutonttu</h2><div class="page">${gnomeSvg(colors)}</div>
    <div class="palette">${PALETTE.map(([name, c], i) => !c ? RAINBOW : `<button class="swatch" aria-label="${name}" aria-pressed="${i === 0}" style="background:${c}" data-c="${c}"></button>`).join("")}</div>
    <div class="foot"></div></div>`);
  stage.replaceChildren(view);
  const page = view.querySelector(".page"), foot = view.querySelector(".foot");
  let current = PALETTE[0][1];
  const palette = view.querySelector(".palette"), rainbow = view.querySelector(".rainbow");
  const picker = createPicker({
    onPick: (color) => { current = color; rainbow.firstChild.style.background = color; },
    onClose: () => { picker.close(); palette.hidden = false; },
  });
  palette.after(picker.node);
  palette.onclick = (e) => {
    const s = e.target.closest(".swatch"); if (!s) return;
    if (s === rainbow) { palette.hidden = true; picker.open(); } else current = s.dataset.c;
    for (const other of view.querySelectorAll(".swatch")) other.setAttribute("aria-pressed", other === s);
  };
  return new Promise((resolve) => {
    let finished = false;
    const update = () => {
      const left = PART_COUNT - Object.keys(colors).length;
      if (left) { foot.textContent = left === 1 ? "Vielä yksi kohta" : `Vielä ${left} kohtaa`; return; }
      if (finished) return;
      finished = true; page.classList.add("done"); fanfare();
      const button = el(`<button class="button enter">Valmis!</button>`);
      button.onclick = () => resolve(colors);
      foot.replaceChildren(button);
    };
    page.onpointerdown = (e) => {
      const part = e.target.closest?.("[data-part]"); if (!part) return;
      part.setAttribute("fill", current); colors[part.dataset.part] = current;
      bell(64 + Object.keys(colors).length, 0, .16, .7); onChange?.(colors); update();
    };
    update();
  });
}
