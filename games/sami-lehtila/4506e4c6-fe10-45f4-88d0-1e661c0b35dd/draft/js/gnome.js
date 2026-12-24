// The gnome is one drawing: the colouring page fills its parts, and the
// landscape shows it in the colours the player chose.
const PARTS = [
  ["trousers", `<path d="M84 368H236V440H84Z"/>`],
  ["bootL", `<path d="M92 432H154V464Q112 472 74 464Q72 440 92 432Z"/>`],
  ["bootR", `<path d="M166 432H228Q248 440 246 464Q208 472 166 464Z"/>`],
  ["coat", `<path d="M94 246C62 282 58 332 56 380Q160 396 264 380C262 332 258 282 226 246Z"/>`],
  ["belt", `<path d="M58 338Q160 354 262 338L264 362Q160 378 56 362Z"/>`],
  ["buckle", `<rect x="142" y="338" width="36" height="36" rx="5"/>`],
  ["sleeveL", `<path d="M92 252C56 268 38 302 34 334L68 342C74 316 84 300 98 288Z"/>`],
  ["sleeveR", `<path d="M228 252C264 268 282 302 286 334L252 342C246 316 236 300 222 288Z"/>`],
  ["mittenL", `<circle cx="50" cy="352" r="20"/>`],
  ["lantern", `<path d="M250 388H290V432H250Z"/>`],
  ["mittenR", `<circle cx="270" cy="352" r="20"/>`],
  ["face", `<path d="M92 200Q160 172 228 200L226 252Q160 276 94 252Z"/>`],
  ["beard", `<path d="M88 226C108 252 140 250 160 262C180 250 212 252 232 226C246 286 204 322 160 334C116 322 74 286 88 226Z"/>`],
  ["nose", `<ellipse cx="160" cy="238" rx="19" ry="15"/>`],
  ["hat", `<path d="M70 186C80 118 118 46 192 28C178 62 238 122 250 186Q160 156 70 186Z"/>`],
  ["star", `<path d="M156 88L163 107L183 108L167 120L173 140L156 128L139 140L145 120L129 108L149 107Z"/>`],
  ["band", `<path d="M62 184Q160 150 258 184V212Q160 178 62 212Z"/>`],
  ["pompom", `<circle cx="198" cy="28" r="18"/>`],
];
const DETAILS = `<g pointer-events="none"><circle cx="128" cy="214" r="5.5" fill="#2a2030" stroke="none"/><circle cx="192" cy="214" r="5.5" fill="#2a2030" stroke="none"/>
  <path d="M246 388H294M250 432H290M270 372V388M270 388V432" fill="none"/><path d="M152 356H168" fill="none"/>
  <path d="M130 270Q136 292 150 306M190 270Q184 292 170 306" fill="none" opacity=".4"/><path d="M160 396V432" fill="none"/></g>`;

export const PART_COUNT = PARTS.length;
export const DEFAULT_COLORS = {
  trousers: "#3d5a8a", bootL: "#6b4028", bootR: "#6b4028", coat: "#2c7a4b", belt: "#4a2c1c", buckle: "#ffc83d", sleeveL: "#2c7a4b", sleeveR: "#2c7a4b",
  mittenL: "#d92f41", mittenR: "#d92f41", lantern: "#ffc83d", face: "#ffd3b0", beard: "#ffffff", nose: "#ff9f86", hat: "#d92f41", star: "#ffc83d", band: "#ffffff", pompom: "#ffffff",
};
export const gnomeSvg = (colors) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 480" width="320" height="480" stroke="#2a2030" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
  ${PARTS.map(([name, shape]) => shape.replace(/^<(\w+)/, `<$1 data-part="${name}" fill="${colors[name] ?? "#fffdf6"}"`)).join("")}${DETAILS}</svg>`;
