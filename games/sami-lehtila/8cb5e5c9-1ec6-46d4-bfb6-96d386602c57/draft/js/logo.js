// The name of the game as a picture: his head is the O of the HANGOVER, and the letters sway as he sees them. It is there by itself as the game is opened, and he himself runs over it once: along the ground, up on the big letters, on to OVER, which gives way under him, and on to THE, which knocks on the head below it, so that the stars come;
// then down and away. The house behind it has nothing marked on it (map.js, `bare`).
import { createHero, drawHead, drawHero } from './hero.js';
import { poly, ring, rnd } from './paint.js';
import { FRONT, cloud } from './trash.js';

export const FONT = (size) => `900 ${size}px "Arial Black", Impact, system-ui, sans-serif`;
const W = 940, H = 430, INK = '#10141f';
const BIG = [...'HANG', null, ...'VER'], ROOM = 158; // null: his head, ROOM wide
const heads = [], WIDER = 8; // his head, its mouth from as it is to wide open
function headOf(open = 0) { const n = Math.round(open * WIDER); if (!heads[n]) { const c = heads[n] = document.createElement('canvas'); c.width = c.height = 440; drawHead(c.getContext('2d'), 234, 398, 460, .2 + n / WIDER * 1.7); } return heads[n]; }
/** 0..1..: how far a letter that sets off at `from` has come, over the mark and back. */
export const land = (t, from) => { const k = Math.max(0, Math.min(1, (t - from) / .5)); return k === 1 ? 1 : 1 - Math.cos(k * Math.PI * 2.5) * (1 - k) ** 2; };
/** How far above its place it is then. It comes from `high` at least, which is out of the window, and swings `deep` past its place. */
export const above = (t, from, deep, high) => (1 - land(t, from)) * (t - from < .1 ? Math.max(deep, high) : deep);

function shine(g, top, foot) { const q = g.createLinearGradient(0, top, 0, foot); for (const [at, c] of [[0, '#fff6b0'], [.45, '#ffd03a'], [.5, '#ffb01e'], [1, '#ff7a1e']]) q.addColorStop(at, c); return q; }
/** The sign to go on, seen once he is on the ground again: a ball in the colours of the letters, drawn for `size` pixels at most. style.css puts it as far below the big word as OVER THE is above it. */
function goSign(size) {
  const c = document.createElement('canvas'), r = Math.max(2, devicePixelRatio || 1) * 1.25, g = c.getContext('2d'); c.width = c.height = Math.round(size * r); c.setAttribute('aria-hidden', 'true');
  g.scale(size * r / 48, size * r / 48); const disc = (y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(24, y, r, 0, 7); g.fill(); }; disc(23.5, 22.5, INK); disc(25, 22.5, INK); disc(25, 19.4, '#a8321c'); disc(22.8, 19.4, shine(g, 3.4, 42.2));
  g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = INK; g.lineWidth = 3; g.beginPath(); for (const p of [[18.5, 13.5], [34, 22.8], [18.5, 32.1]]) g.lineTo(...p); g.closePath(); g.stroke(); g.fill(); return c;
}
const painted = new Map(), SHARP = Math.min(2, globalThis.devicePixelRatio || 1) * 1.25;
/** A letter, its middle at x and its foot at y. Each is painted once and then used as a picture. */
export function letter(g, c, x, y, size, turn) {
  let q = painted.get(c + size); if (!q) { q = document.createElement('canvas'); q.width = size * 1.7 * SHARP; q.height = size * 1.4 * SHARP; const m = q.getContext('2d'); m.scale(SHARP, SHARP); m.translate(size * .85, size * 1.05); paintLetter(m, c, size); painted.set(c + size, q); }
  g.save(); g.translate(x, y); g.rotate(turn); g.drawImage(q, -size * .85, -size * 1.05, q.width / SHARP, q.height / SHARP); g.restore();
}
/** Beer bubbles that rise once inside a letter and shimmer between white and gold, `age` seconds from the first of them. `n`: which letter, so that each has its own. */
export const FIZZ = 2.7; let glass = null; // seconds from the first bubble to the last
function fizz(g, c, n, x, y, size, turn, age) {
  if (age <= 0 || age >= FIZZ) return;
  const wide = size * 1.2, high = size * .95; glass ??= document.createElement('canvas'); const w = Math.ceil(wide * SHARP), h = Math.ceil(high * SHARP); if (glass.width !== w || glass.height !== h) { glass.width = w; glass.height = h; }
  const m = glass.getContext('2d'); m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, w, h); m.setTransform(SHARP, 0, 0, SHARP, wide / 2 * SHARP, size * .85 * SHARP); m.globalCompositeOperation = 'source-over';
  for (let i = 0, many = 14 + Math.floor(rnd(n * 17 + 3) * 7); i < many; i++) {
    const own = (k) => rnd(n * 71 + i * 13 + k * 7 + 1), k = (age - own(1) * 1.85) / (.5 + own(2) * .35); if (k <= 0 || k >= 1) continue;
    const r = size * (.026 + own(3) * .034) * (.6 + .4 * k), bx = ((i + own(4)) / many - .5) * size * .8 + Math.sin(k * 9 + i) * size * .018, by = size * .04 - k ** 1.25 * size * .84;
    m.globalAlpha = Math.min(1, (1 - k) * 6); const gold = .5 + .5 * Math.sin(age * (7 + own(5) * 5) + own(6) * 6), tint = [255, 253 - 52 * gold, 242 - 170 * gold].map(Math.round); m.fillStyle = `rgba(${tint},.66)`; m.strokeStyle = `rgb(${tint})`; m.lineWidth = size * .011; m.beginPath(); m.arc(bx, by, r, 0, 7); m.fill(); m.stroke(); m.fillStyle = '#fff'; m.beginPath(); m.arc(bx - r * .35, by - r * .35, r * .28, 0, 7); m.fill();
  }
  m.globalAlpha = 1; m.globalCompositeOperation = 'destination-in'; m.font = FONT(size); m.textAlign = 'center'; m.fillStyle = '#000'; m.fillText(c, 0, 0); // only what is inside the letter
  g.save(); g.translate(x, y); g.rotate(turn); g.drawImage(glass, -wide / 2, -size * .85, wide, high); g.restore();
}
// Over the beer he burps: his mouth opens and the smell of the trash comes out. `age`: seconds from the beginning of it
const BURPS = 1, OPENS = .12, SHUTS = .6, SMELL = { puffs: 12, gap: .043, life: 1.1, size: 170 };
const gape = (age) => { const q = (v) => { const k = Math.max(0, Math.min(1, v)); return k * k * (3 - 2 * k); }; return q(age / OPENS) * (1 - q((age - SHUTS) / .2)) * (.9 + .1 * Math.sin(age * 38)); };
/** The smell, 0,0 his mouth: it goes to the east, rises and thins out. */
function smell(g, age) {
  const late = age - OPENS * .6, last = SMELL.life + SMELL.gap * (SMELL.puffs - 1); if (late <= 0 || late >= last) return;
  const puffs = []; for (let i = 0; i < SMELL.puffs; i++) {
    const old = late - i * SMELL.gap, k = old / SMELL.life; if (k <= 0 || k >= 1) continue; const far = 1 - (1 - k) ** 2;
    puffs.push([far * (.95 + rnd(i + 40) * .3), (rnd(i + 60) - .5) * .2 * far - .55 * k * k + Math.sin(old * 3.5 + i) * .03, (.028 + .125 * Math.sin(Math.min(1, k * 1.3) * Math.PI / 2)) * (.8 + rnd(i + 80) * .4) * (k > .65 ? 1 - ((k - .65) / .35) ** 2 : 1), i]);
  }
  if (!puffs.length) return; const [dark, body, light] = FRONT, a = Math.min(1, (last - late) / .55);
  g.save(); g.scale(SMELL.size, SMELL.size); cloud(g, dark, a * .4, puffs, 1.15, .14, .12); cloud(g, body, a * .8, puffs, 1, 0, 0); cloud(g, light, a * .6, puffs, .6, -.26, -.2); g.restore();
}
/** A dark edge, a side under it and a shine from yellow to orange, 0,0 the middle of its foot. */
function paintLetter(g, c, size) {
  g.font = FONT(size); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
  g.strokeStyle = INK; g.lineWidth = size * .2; g.strokeText(c, 0, size * .07); g.strokeText(c, 0, 0);
  g.fillStyle = '#a8321c'; for (let d = Math.ceil(size * .07); d > 0; d--) g.fillText(c, 0, d);
  g.fillStyle = shine(g, -size * .75, 0); g.fillText(c, 0, 0);
}
/** Where the parts are: the letters of OVER THE and their widths, those of the big word and how it is fitted in, and what he runs on. */
let laid = null;
function layout(g) {
  if (laid) return laid;
  g.font = FONT(72); const small = [...'OVER THE'], widths = small.map((c) => g.measureText(c).width), left = W / 2 - widths.reduce((a, b) => a + b, 0) / 2 - 40, sum = (n) => widths.slice(0, n).reduce((a, b) => a + b, left);
  g.font = FONT(150); const wide = BIG.map((c) => (c ? g.measureText(c).width + 4 : ROOM)), long = wide.reduce((a, b) => a + b, 0), fit = Math.min(1, (W - 70) / long), big = (i) => W / 2 + (wide.slice(0, i).reduce((a, b) => a + b, 0) + wide[i] / 2 - long / 2) * fit;
  return laid = { small, widths, left, wide, long, fit, over: (sum(1) + sum(2)) / 2, the: (sum(5) + sum(8)) / 2, top: 118 - 72 * .79, h: big(0), low: FOOT - 150 * .79 * fit, a: [big(1) - wide[1] * fit / 2, big(1) + wide[1] * fit / 2], e: [big(6) - wide[6] * fit / 2, big(6) + wide[6] * fit / 2] };
}
const FOOT = 312; // of the big word
const GROUND = 505, WIDTH = (w, h) => Math.min(w * .94, Math.max(h * 1.11, Math.min(w * .66, h * 1.22))), MIDDLE = .54; // the ground under it; how wide it is in a window and how far down its middle is, as in style.css
/** How large it is in a window w by h: at most about a fifth of the window is empty on each side of it, as far as his leaps have room over it. */
export const nameScale = (w, h) => WIDTH(w, h) / W;
/** Where the ground is behind it, in pixels from the top of a window w by h. */
export const groundOf = (w, h) => h * MIDDLE + (GROUND - H / 2) * nameScale(w, h);

// ---- his run over it, in seconds from its beginning and in the pixels of the picture
const TALL = 62, RUNS = 9; // a tile of him, and the pace his legs keep, in tiles a second: slower he would walk
const JUMPS = 1.25, ENTERS = JUMPS + .5, LEAPS = ENTERS + .06, OVER = LEAPS + .44, STAYS = .13, THE = OVER + STAYS + .6, DOWN = THE + STAYS + .61, AWAY = DOWN + .2, LANDS = AWAY + .84; // he jumps from the ground, touches the A and jumps on at once to the V of OVER, is thrown up by it and by THE, lands on the E and runs to its end, is on the ground
/** How far something is down `a` seconds after a blow, at first `deep` at most, and then it swings back. */
const gives = (a, deep) => (a <= 0 ? 0 : deep * 1.45 * Math.exp(-a * 6) * Math.sin(a * 15));
const DEEP = 34, KNOCK = 62, NUDGE = 10, HIT = THE + .07; // how far OVER, THE and a letter of the big word go down, and when THE meets the head
/** A place on the tilted picture, as it is on the window. */
const TILT = -.045, tilted = ([x, y]) => [W / 2 + (x - W / 2) * Math.cos(TILT) - y * Math.sin(TILT), (x - W / 2) * Math.sin(TILT) + y * Math.cos(TILT)];
/** His way, a stop at a time: when, where, his pace there, and on the way from there: how high he rises, 0 for a run, and how deep what is under him gives way.
 *  The pace goes evenly from each stop to the next, so that he never halts in between. */
const way = (q) => [
  [JUMPS, [q.h - 32, GROUND], 558, 374], [ENTERS, tilted([q.a[1] - 58, q.low]), 215, 0, NUDGE], [LEAPS, tilted([q.a[1] - 44, q.low]), 225, 226],
  [OVER, tilted([q.over - 4, q.top]), 255, 0, DEEP], [OVER + STAYS, tilted([q.over + 31, q.top]), 275, 178], [THE, tilted([q.the - 22, q.top]), 290, 0, KNOCK], [THE + STAYS, tilted([q.the + 16, q.top]), 290, 146],
  [DOWN, tilted([q.e[0] + 27, q.low]), 300, 0, NUDGE], [AWAY, tilted([q.e[1], q.low]), 345, 125], [LANDS, [q.e[1] + 325, GROUND], 450, 0]];
/** Where he is at t, or null before he comes and after he has gone. west and east: just out of the window on both sides. */
function runAt(t, q, west, east) {
  const stops = way(q), [first, last] = [stops[0], stops.at(-1)], flat = ([t0, [x, y], pace]) => ({ x: x + (t - t0) * pace, y, vx: pace, vy: 0, ground: true });
  if (t < first[0]) { const at = flat(first); return at.x > west ? at : null; }
  if (t >= last[0]) { const at = flat(last); return at.x < east ? at : null; }
  const i = stops.findIndex((_, n) => t < stops[n + 1][0]), [t0, [x0, y0], v0, rise, deep = 0] = stops[i], [t1, [x1, y1], v1] = stops[i + 1], long = t1 - t0, a = t - t0, k = a / long;
  const x = x0 * (2 * k ** 3 - 3 * k * k + 1) + x1 * (3 * k * k - 2 * k ** 3) + long * (v0 * (k ** 3 - 2 * k * k + k) + v1 * (k ** 3 - k * k)), vx = 6 * (x1 - x0) / long * k * (1 - k) + v0 * (3 * k * k - 4 * k + 1) + v1 * (3 * k * k - 2 * k);
  if (!rise) return { x, y: y0 + (y1 - y0) * (x - x0) / (x1 - x0) + gives(a, deep), vx, vy: 0, ground: true };
  const from = y0 + (stops[i - 1]?.[4] ? gives(t0 - stops[i - 1][0], stops[i - 1][4]) : 0), up = rise + from - y0, pull = ((Math.sqrt(2 * up) + Math.sqrt(2 * (up + y1 - from))) / long) ** 2, leap = Math.sqrt(2 * pull * up); // he is as high as `rise` over the stop and comes down on the next one
  return { x, y: from - leap * a + pull * a * a / 2, vx, vy: pull * a - leap, ground: false };
}

// ---- the gate of heaven that he steps out of as the choir sings: an arch of light that opens on his way, beams that turn slowly round it, and some of the light on his back
const GATE = { wide: 46, tall: 152, opens: .32, shuts: .85, goes: .6, beams: 30, comes: .48 }, soft = (v) => { const k = Math.max(0, Math.min(1, v)); return k * k * (3 - 2 * k); };
/** Where it is, when he is in it, how bright it is and how much of its width is left as it goes, 0..1. */
function gateAt(t, q, west) {
  const x = Math.max(west + 34, q.h - 32 - (JUMPS - GATE.comes) * 558), comes = JUMPS - (q.h - 32 - x) / 558; // 558: his pace there (`way`). It stands where he is at GATE.comes, and in a narrow window at its west edge
  const left = 1 - soft((t - Math.max(GATE.shuts, comes + .16)) / GATE.goes);
  return { x, comes, left, open: soft(t / GATE.opens), light: soft(t / .22) * left };
}
function glow(g, x, y, r, a, flat = 1) { if (a <= .004) return; g.save(); g.translate(x, y); g.scale(1, flat); const q = g.createRadialGradient(0, 0, 0, 0, 0, r); for (const [at, c, k] of [[0, '255,255,246', 1], [.25, '255,247,208', .72], [.6, '255,226,140', .24], [1, '255,214,110', 0]]) q.addColorStop(at, `rgba(${c},${k * a})`); g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); }
/** Behind him. he: where he is, or null. */
function heaven(g, t, { x, open, light, left }, he) {
  if (light <= 0) return; const { wide, tall, beams } = GATE, w = wide * (.08 + .92 * open), mid = GROUND - tall * .56;
  g.save(); g.beginPath(); g.rect(-9999, -9999, 19998, 9999 + GROUND); g.clip(); // nothing of it goes into the ground
  glow(g, x, mid, 480, light * .8);
  for (let i = 0; i < beams; i++) {
    const a = i / beams * Math.PI * 2 + t * .22 + rnd(i + 5) * .12, long = (250 + rnd(i + 21) * 210) * (.45 + .55 * open), half = .022 + rnd(i + 33) * .034, q = g.createRadialGradient(x, mid, 20, x, mid, long), k = light * (.72 + .2 * Math.sin(t * 5 + i * 2.1));
    q.addColorStop(0, `rgba(255,250,220,${k})`); q.addColorStop(1, 'rgba(255,232,150,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(x, mid); g.lineTo(x + Math.cos(a - half) * long, mid + Math.sin(a - half) * long); g.lineTo(x + Math.cos(a + half) * long, mid + Math.sin(a + half) * long); g.fill();
  }
  const arch = (d) => { const r = w + d, top = GROUND - tall - d + r; g.beginPath(); g.moveTo(x - r, GROUND); g.lineTo(x - r, top); g.arc(x, top, r, Math.PI, 0); g.lineTo(x + r, GROUND); g.closePath(); };
  g.save(); g.translate(x, 0); g.scale(left, 1); g.translate(-x, 0); // it closes to a line in its middle, and is bright enough to be seen doing so
  for (const [d, a, c] of [[16, .22, '255,236,160'], [8, .4, '255,243,190'], [0, 1, '255,255,248']]) { arch(d); g.fillStyle = `rgba(${c},${a * light ** .4})`; g.fill(); }
  g.restore();
  for (let i = 0; i < 16; i++) { const k = (t * (.5 + rnd(i + 70) * .5) + rnd(i + 90)) % 1, px = x + (rnd(i + 50) - .4) * 250, py = GROUND - 10 - k * 230, r = 1.5 + rnd(i + 60) * 2.4; g.fillStyle = `rgba(255,252,224,${light * Math.sin(k * Math.PI) * .9})`; g.beginPath(); g.arc(px, py, r, 0, 7); g.fill(); } // motes that rise in it
  g.restore();
  glow(g, x + 60, GROUND + 2, 230, light * .75, .07); // on the ground before it
  if (he) glow(g, he.x - 8, he.y - TALL * .75, TALL * 1.25, light * .85);
}

const tilt = (g) => { g.translate(W / 2, 0); g.rotate(TILT); g.translate(-W / 2, 0); };
/** Draws it, `t` seconds from its beginning. `top`: where the window begins, in the pixels of the picture. `beer`: seconds from the first bubble in the large letters. */
function paint(g, t, top = 0, beer = t - LANDS) {
  const { small, widths, left, wide, long, fit } = layout(g), blow = (at, deep) => gives(t - at, deep), dips = [blow(OVER, DEEP), blow(THE, KNOCK)], hurt = blow(HIT, 15);
  g.save(); tilt(g);
  const sway = (i) => Math.sin(t * 1.5 + i * .8);
  let x = left;
  small.forEach((c, i) => { const k = land(t, i < 4 ? .75 : 1.1); if (c !== ' ' && k > 0) letter(g, c, x + widths[i] / 2, 118 - above(t, i < 4 ? .75 : 1.1, 260, 160 - top) + sway(i) * 2.5 + dips[i < 4 ? 0 : 1], 72, sway(i + 1) * .03); x += widths[i]; });
  g.translate(W / 2, FOOT); g.scale(fit, fit); x = -long / 2; let at = 0;
  BIG.forEach((c, i) => { const k = land(t, i * .08); if (!c) at = x + wide[i] / 2; else if (k > 0) { const y = -above(t, i * .08, 420, (FOOT + 60 - top) / fit) + sway(i) * 5 + (i < 4 ? blow(ENTERS, NUDGE) * .6 ** Math.abs(i - 1) : blow(DOWN, NUDGE) * .6 ** Math.abs(i - 6)), turn = sway(i + 2) * .05; letter(g, c, x + wide[i] / 2, y, 150, turn); fizz(g, c, i, x + wide[i] / 2, y, 150, turn, beer); } x += wide[i]; });
  const grown = land(t, 1.42), k = grown > 1 ? 1 + (grown - 1) * .4 : grown, nod = Math.sin(t * 1.1) * .13 + hurt * .012, born = HIT; // his head grows in its place once THE has fallen and swung back up, and stars go round it once it is hit
  const stars = (behind) => { if (t > born) for (let i = 0; i < 6; i++) { const a = t * 1.9 + i / 6 * Math.PI * 2; if (Math.sin(a) < 0 !== behind) continue; const r = (15 + Math.sin(a) * 4) * Math.min(1, (t - born) * 3), sx = at + Math.cos(a) * 118, sy = -168 + Math.sin(a) * 24; for (const [q, s] of [[INK, 1.5], [['#ffe04a', '#7af0ff', '#ff8ad8'][i % 3], 1]]) poly(g, q, ...ring(10, r * s, t * 2 + i).map((v, n) => v * (Math.floor(n / 2) % 2 ? .45 : 1) + (n % 2 ? sy : sx))); } };
  stars(true);
  if (k > 0) { g.save(); g.translate(at, 22 + hurt); g.rotate(nod); g.translate(0, -86); g.scale(k, k); g.translate(0, 86); g.scale(1 + hurt * .006, 1 - hurt * .009); g.drawImage(headOf(gape(t - LANDS - BURPS)), -112, -196, 220, 220); g.restore(); }
  stars(false); g.translate(at + 52, 25); smell(g, t - LANDS - BURPS); g.restore();
}

/** The size of the name as `drawSign` draws it. What is painted in it is from 42 to 926 across and from 48 to 356 down. */
export const SIGN = { w: W, h: H };
const SETTLED = 60; // seconds: every letter has landed, and the burp and the bubbles are over
/** The name as it stands once everything has landed: the letters sway and the stars go round his head, t seconds. 0,0 is the upper left corner of SIGN, and the scale of g is the caller's, 1 at most for it to be sharp. `beer`: seconds since the bubbles began to rise in the large letters; they are over in FIZZ, and there are none without it. */
export const drawSign = (g, t, beer = -1) => paint(g, SETTLED + t, 0, beer);

/** When a star falls behind the house, last of all, in seconds from the beginning (map.js). */
export const WISH = LANDS + 2.9;
/** When it begins again, for its makers. */
export const AGAIN = WISH + 1.9;
let ears = null, afresh = false; // ears: what tells whether there is sound (scene-sounds.js, audio.js), once it is here; afresh: the name is to begin again, now with its sounds
/** Is there no sound yet, though he wants it? A browser may let there be none before the first press. */
const unheard = () => !!ears && !ears.isAwake() && !ears.isMuted();
/** Returns { large(loops), hide(), draw(t) }. draw says whether it began again. */
export function createLogo() {
  const c = document.body.appendChild(Object.assign(document.createElement('canvas'), { id: 'logo', width: W, height: H, hidden: true })), go = c.insertAdjacentElement('afterend', Object.assign(document.createElement('div'), { id: 'go', hidden: true })); let from = null, again = false; // the first only keeps the place of the name in the window
  const stage = c.insertAdjacentElement('afterend', Object.assign(document.createElement('canvas'), { id: 'runner', hidden: true })), s = stage.getContext('2d'); let he = null; // as large as the window, for the large name and him: the letters swing far out of the picture as they land
  stage.setAttribute('aria-hidden', 'true');
  /** The large name and him on his way over it, wherever the picture is in the window. */
  function plays(t) {
    const w = Math.round(innerWidth * ratio), h = Math.round(innerHeight * ratio); if (stage.width !== w || stage.height !== h) { stage.width = w; stage.height = h; }
    s.setTransform(1, 0, 0, 1, 0, 0); s.clearRect(0, 0, w, h);
    const box = c.getBoundingClientRect(), k = box.width / W; if (!k) return;
    s.setTransform(k * ratio, 0, 0, k * ratio, box.left * ratio, box.top * ratio); const west = -box.left / k, gate = gateAt(t, layout(s), west), found = runAt(t, layout(s), west - 70, (innerWidth - box.left) / k + 70), q = t < gate.comes ? null : found; // he is not seen before he steps out of the light
    heaven(s, t, gate, q); paint(s, t, -box.top / k);
    if (q) drawHero(s, q.x, q.y, TALL, { x: q.x / TALL, y: q.y / TALL, vx: Math.max(RUNS, q.vx / TALL), vy: q.vy / TALL, ground: q.ground, ladder: null, face: 1 }, t, he);
    if (q && t < gate.comes + .16) glow(s, gate.x, GROUND - TALL * .7, TALL * 1.1, gate.light * (1 - soft((t - gate.comes) / .16))); // and it still dazzles as he does
  }
  c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Over the Hangover'); go.append(goSign(113));
  const ratio = Math.min(2, devicePixelRatio || 1);
  return {
    large(loops = false) { afresh = false; Promise.all([import('./scene-sounds.js'), import('./audio.js')]).then(([{ wake, isAwake }, { isMuted }]) => { ears = { isAwake, isMuted }; wake(); }).catch(() => {}); /* its sounds are heard before any press where the browser lets them */ again = loops; from = null; he = createHero(); stage.hidden = false; c.hidden = false; go.hidden = true; document.body.classList.add('titled'); },
    hide() { c.hidden = stage.hidden = true; go.hidden = true; document.body.classList.remove('titled'); },
    draw(t) { if (c.hidden) return; const anew = afresh || (again && from !== null && t - from > AGAIN); afresh = false; if (from === null || anew) from = t; const age = t - from; plays(age); go.hidden = age < LANDS; return anew; },
  };
}
/** The name alone, until any key, a button or a touch: then `done()`. The first press while there is no sound wakes it instead, and the name begins again. Returns step(keys), as the choice does. */
export function createTitle(done) {
  const OWN = /^(Tab|F\d+|(Shift|Control|Alt|Meta).*|CapsLock|Audio.*|Media.*|Print.*)$/; let asked = false, silent = false, woke = false; /* silent: as the last picture was drawn, for the press itself brings the sound */ // what a key did is done in the next step, so that the choice does not hear the same press
  const go = (e) => { if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || OWN.test(e.key) || e.target?.closest?.('button, #panel, #log, input, textarea')) return; if (e.type === 'keydown') e.preventDefault(); if (silent && !woke && e.isTrusted) { woke = afresh = true; return; } asked = true; };
  addEventListener('keydown', go, true); addEventListener('pointerup', go);
  let still = false; // the press that woke it is not heard as a jump too
  return (keys) => { silent = unheard(); const woken = woke && !still; still = woke; if (woken || (!keys.jump && !asked)) return; removeEventListener('keydown', go, true); removeEventListener('pointerup', go); done(); };
}
