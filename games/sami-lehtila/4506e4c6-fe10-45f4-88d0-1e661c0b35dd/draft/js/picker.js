import { el } from "./dom.js";

const clamp = (v) => Math.min(1, Math.max(0, v));

/** h, s and v run 0..1. */
export function hsvToHex(h, s, v) {
  const channel = (n) => {
    const k = (n + h * 6) % 6;
    return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255).toString(16).padStart(2, "0");
  };
  return `#${channel(5)}${channel(3)}${channel(1)}`;
}

/** A field for shade and a bar for hue. onPick gets every colour passed over. */
export function createPicker({ onPick, onClose }) {
  const node = el(`<div class="picker" hidden><div class="field"><i class="knob"></i></div><button class="picked" aria-label="Takaisin paletin väreihin">✓</button><div class="hue"><i class="knob"></i></div></div>`);
  const field = node.querySelector(".field"), hue = node.querySelector(".hue"), picked = node.querySelector(".picked");
  let h = .83, s = .65, v = .95;
  const update = () => {
    const color = hsvToHex(h, s, v), pure = hsvToHex(h, 1, 1);
    field.style.setProperty("--hue", pure); picked.style.background = color; picked.style.color = v > .6 && s < .6 ? "#2a2030" : "#fff";
    Object.assign(field.firstChild.style, { left: s * 100 + "%", top: (1 - v) * 100 + "%", background: color });
    Object.assign(hue.firstChild.style, { left: h * 100 + "%", top: "50%", background: pure });
    onPick(color);
  };
  const drag = (area, set) => {
    const move = (e) => {
      const b = area.getBoundingClientRect();
      set(clamp((e.clientX - b.left) / b.width), clamp((e.clientY - b.top) / b.height)); update();
    };
    area.onpointerdown = (e) => { area.setPointerCapture(e.pointerId); move(e); };
    area.onpointermove = (e) => { if (area.hasPointerCapture(e.pointerId)) move(e); };
  };
  drag(field, (x, y) => { s = x; v = 1 - y; });
  drag(hue, (x) => { h = Math.min(x, .999); });
  picked.onclick = onClose;
  return { node, open() { node.hidden = false; update(); }, close() { node.hidden = true; } };
}
