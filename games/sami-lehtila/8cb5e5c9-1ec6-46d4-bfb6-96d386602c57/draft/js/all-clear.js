// The house is clean and he has danced: ALL CLEAR drops into the middle of the picture letter by letter, as the name of the game does
// (logo.js), and sparkles come round it. They fly to the counters at the top, go round them as those roll down to 0 (sums.js), and take the eye there with them (Sami 1.1.2027).
import { ahead, hear } from './audio.js';
import { sparkle } from './clean.js';
import { FONT, above, land, letter } from './logo.js';
import { GONE, ROLLS } from './sums.js';

const EVERY = .08, LANDED = EVERY * 7 + .5, FADES = [2.35, 2.7]; // seconds: from one letter to the next; when the last of them is in its place; when they go
const LETTERS = [...'ALL CLEAR'].map((c, i) => ({ c, n: i > 3 ? i - 1 : i })), BIG = 150; // n: its turn, the space has none; BIG: the size they are painted in, as in the name
const PLOPS = [1, 2, 3, 3, 4, 5, 6, 7].map((n) => `title/kirjaimet/plop-${n}`), PLOP = .1; // one a letter; how long after it sets off, as in the name
const COUNT = 30, FLY = [2.3, ROLLS], LAG = .25, ENDS = .5; // FLY: when the first of them leaves the text and when the last is there; LAG: how much later the last leaves; ENDS: seconds in which they go out at the end
const clamp = (k) => Math.max(0, Math.min(1, k)), smooth = (k) => k * k * (3 - 2 * k), mix = (a, b, k) => a + (b - a) * k;
const any = (i, n) => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); }; // 0..1, always the same for a sparkle
const BITS = Array.from({ length: COUNT }, (_, i) => ({ turn: (i + any(i, 1) * .7) / COUNT * Math.PI * 2, out: .9 + any(i, 2) * .35, size: .55 + any(i, 3) * .6, blink: 2.2 + any(i, 4) * 2.5, from: any(i, 5), late: any(i, 6) * LAG, pace: 1.7 + any(i, 7) * .9, far: 1.02 + any(i, 8) * .4, bow: any(i, 9) - .3 }));

/** Fetches its sounds, so that the first letter is heard in time. */
export const readyAllClear = () => { for (const name of PLOPS) ahead(name); };
let sheet = null, blank = true, laid = null, was = 0; // was: how far it was in the picture before
/** One picture of it, s seconds after the dance; null when there is nothing to show. goal(): the box of the counters that are left, { x, y, w, h } in pixels of the window. */
export function drawAllClear(s, goal) {
  if (s === null || s < 0 || s >= GONE) { if (!blank) { sheet.hidden = blank = true; } return; }
  if (!sheet) { sheet = document.createElement('canvas'); sheet.id = 'clear'; sheet.setAttribute('aria-hidden', 'true'); document.body.append(sheet); }
  if (blank) was = s < .3 ? -1 : s; sheet.hidden = blank = false;
  const ratio = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight, g = sheet.getContext('2d');
  if (sheet.width !== Math.round(W * ratio) || sheet.height !== Math.round(H * ratio)) { sheet.width = Math.round(W * ratio); sheet.height = Math.round(H * ratio); }
  g.setTransform(ratio, 0, 0, ratio, 0, 0); g.clearRect(0, 0, W, H);

  LETTERS.forEach(({ c, n }) => { const at = n * EVERY + PLOP; if (c !== ' ' && was < at && s >= at && s - at < .3) hear(PLOPS[n]); }); was = s;
  if (!laid) { g.font = FONT(BIG); const wide = LETTERS.map(({ c }) => g.measureText(c).width + 4); laid = { wide, long: wide.reduce((a, b) => a + b, 0) }; }
  const k = Math.min(W * .9 / laid.long, H / 4 / BIG, 130 / BIG), size = BIG * k, wide = laid.long * k / 2, x = W / 2, y = H * .4, foot = y + size * .36, gone = clamp((s - FADES[0]) / (FADES[1] - FADES[0]));
  if (gone < 1) {
    g.save(); g.globalAlpha = 1 - gone; g.translate(x, foot); g.scale(k * (1 + gone * .12), k * (1 + gone * .12)); let at = -laid.long / 2;
    LETTERS.forEach(({ c, n }, i) => { const sway = (v) => Math.sin(s * 1.5 + v * .8), from = n * EVERY; if (c !== ' ' && land(s, from) > 0) letter(g, c, at + laid.wide[i] / 2, sway(n) * 5 - above(s, from, 420, (foot + 60) / k), BIG, sway(n + 2) * .05); at += laid.wide[i]; });
    g.restore();
  }

  const to = goal(), cx = to.x + to.w / 2, cy = to.y + to.h / 2, near = Math.max(13, Math.min(W, H) * .022), out = clamp((GONE - s) / ENDS);
  for (const q of BITS) {
    const born = clamp((s - LANDED - q.from * .4) / .25), k = smooth(clamp((s - FLY[0] - q.late) / (FLY[1] - FLY[0] - LAG))); if (!born) continue;
    const a = q.turn + s * .35, from = [x + Math.cos(a) * wide * 1.06 * q.out, y + Math.sin(a) * size * .95 * q.out];
    const b = q.turn + s * q.pace, there = [cx + Math.cos(b) * (to.w / 2 + 14) * q.far, cy + Math.sin(b) * (to.h / 2 + 9) * q.far];
    const bow = Math.sin(k * Math.PI) * q.bow * Math.min(W, H) * .3, px = mix(from[0], there[0], k) + bow, py = mix(from[1], there[1], k) + bow * .8;
    const glint = .55 + .45 * Math.sin(s * q.blink * 2.4 + q.turn * 5); sparkle(g, px, py, mix(near * 1.7, near, k) * q.size, born * out * (k > 0 && k < 1 ? Math.max(glint, .85) : glint));
  }
}
