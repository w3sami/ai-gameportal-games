// The pictures of the choice (choice.js): the cards of the difficulties, and the switches of the deadly falls, of the speedrun and of the video.
import { createHero, drawGlasses, drawHead, drawHero } from './hero.js';
import { stopwatch } from './icons.js';
import { line, poly, rect, ring } from './paint.js';

export const W = 200, H = 270; // a card
export const SKY = { noob: '#3a6ea5', easy: '#2f7f7a', mid: '#a8742a', hard: '#8a3a8c', penalty: '#a83244' }; // penalty: a speedrun without a difficulty
const FONT = '900 58px "Arial Black", Impact, system-ui, sans-serif';
const at = (points, x, y) => points.map((v, i) => v + (i % 2 ? y : x));
const star = (g, c, x, y, r, turn) => poly(g, c, ...at(ring(10, r, turn).map((v, i) => v * (Math.floor(i / 2) % 2 ? .45 : 1)), x, y));
const smooth = (k) => k * k * (3 - 2 * k), mix = (a, b, k) => a + (b - a) * k;
const blend = (a, b, k) => `rgb(${[1, 3, 5].map((i) => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), k))).join()})`;

let head = null;
function headOf() { head = document.createElement('canvas'); head.width = head.height = 280; drawHead(head.getContext('2d'), 149, 254, 293); return head; }
const BIG = 150 / 280, NECK = [-75 + 149 * BIG, -141 + 254 * BIG], TALL = 293 * BIG; // the head on a card: its neck and size

// What comes to the head of the chosen card. 0,0 is his neck, `lit` 0..1 how far it has come. `behind`: the part behind the head
const EXTRA = {
  noob(g, t, lit, behind) { // a halo that grows over him
    const k = smooth(lit), rx = 46 * k, ry = 11 * k, y = -124 + Math.sin(t * 2) * 2; if (!k) return;
    if (behind) { const glow = g.createRadialGradient(0, y, 0, 0, y, 80 * k); glow.addColorStop(0, '#fff3a0a0'); glow.addColorStop(1, '#fff3a000'); g.fillStyle = glow; g.fillRect(-80, y - 80, 160, 160); }
    for (const [c, w] of [['#b8780c', 11], ['#ffd84a', 7], ['#fff6c0', 2]]) { g.strokeStyle = c; g.lineWidth = w * k; g.beginPath(); g.ellipse(0, y, rx, ry, 0, behind ? Math.PI : 0, behind ? Math.PI * 2 : Math.PI); g.stroke(); }
  },
  mid(g, t, lit, behind) { if (!behind && lit) drawGlasses(g, NECK[0], NECK[1] - (1 - lit) * 130, TALL); }, // a second pair like his own sinks straight down on it
  hard(g, t, lit, behind) { // stars go round over his head, as in the name (logo.js)
    for (let i = 0; i < 6; i++) {
      const a = t * 1.5 + i / 6 * Math.PI * 2, deep = Math.sin(a); if (deep < 0 !== behind) continue;
      const x = Math.cos(a) * 84 * smooth(lit), y = -118 + deep * 15 + Math.sin(t * 2 + i * 1.9) * 7, r = (12 + deep * 4) * smooth(lit);
      star(g, '#5a2a08', x, y, r * 1.3, t + i); star(g, ['#ffe04a', '#7af0ff', '#ff8ad8'][i % 3], x, y, r, t + i);
    }
  },
  penalty(g, t, lit, behind) { if (behind) return; g.save(); g.translate(64, -112); g.rotate(Math.sin(t * 5) * .12 * lit); g.scale(20 + 5 * smooth(lit), 20 + 5 * smooth(lit)); stopwatch(g, t * .4); g.restore(); },
};
export const COMES = { mid: 1.4 }; // how many seconds it takes to come, where not .7
/** One level, moving with t in seconds: the colour and the name differ, and what comes when it is chosen (`lit` 0..1). `best`: the best time, or ''. */
export function card(g, level, name, t, lit, best = '') {
  rect(g, SKY[level], 0, 0, W, H);
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + t * .15; poly(g, '#ffffff1c', 100, 98, 100 + Math.cos(a) * 260, 98 + Math.sin(a) * 260, 100 + Math.cos(a + .3) * 260, 98 + Math.sin(a + .3) * 260); }
  g.save(); g.translate(100, 160 - Math.abs(Math.sin(t * 2.4)) * 6); g.rotate(Math.sin(t * 2.4) * .05);
  EXTRA[level]?.(g, t, lit, true); g.drawImage(head ?? headOf(), -75, -141, 150, 150); EXTRA[level]?.(g, t, lit, false); g.restore();
  g.font = FONT; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = '#10141f'; g.strokeText(name, W / 2, 242, W - 24); g.fillStyle = '#fff'; g.fillText(name, W / 2, 242, W - 24);
  if (best) { g.font = '900 23px "Arial Black", Impact, system-ui, sans-serif'; g.textAlign = 'left'; g.lineWidth = 6; g.strokeText(best, 10, 28, 112); g.fillStyle = '#ffd24a'; g.fillText(best, 10, 28, 112); }
}

export const WIDE = 300, LOW = 150; // the switch
const HIGH = 60, FLOOR = 138, TILE = 18, EDGE = 126; // the ledge he jumps from, the floor, pixels a tile, the ledge's end
const HOME = 88, LADDER = 111, LANDS = 236, RISE = 20; // where he stands, climbs and comes down, and how high he jumps
const STAND = .6, AIR = 1.05, REST = .5, WALK = 1.7, CLIMB = 1.1, STEP = .35, DEAD = 1.9; // seconds
const KNOB = [28, 80, 100, 15]; // its x off and on, its y and radius

/** The knob: a smiling face, k 0, that turns into a skull, k 1. */
function knob(g, x, y, r, k) {
  g.save(); g.translate(x, y); g.scale(r, r); g.lineCap = 'round';
  const skin = blend('#ffd23a', '#f4f1e8', k), dark = blend('#4a2a08', '#2a1420', k), jaw = k * .42;
  for (const [c, o] of [[dark, .12], [skin, 0]]) { g.fillStyle = c; g.beginPath(); g.arc(0, -k * .15, 1 - k * .1 + o, 0, 7); g.fill(); g.beginPath(); g.rect(-.55 - o, .3, 1.1 + o * 2, .35 + jaw + o); if (k > .02) g.fill(); }
  g.fillStyle = dark; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * mix(.34, .4, k), mix(-.25, -.12, k), mix(.12, .27, k), mix(.2, .3, k), d * k * .25, 0, 7); g.fill(); }
  g.globalAlpha = k; g.beginPath(); g.moveTo(0, .16); g.lineTo(.13, .42); g.lineTo(-.13, .42); g.fill(); g.globalAlpha = 1;
  g.strokeStyle = dark; g.lineWidth = .13; g.beginPath(); g.moveTo(mix(-.55, -.4, k), mix(.2, .62, k)); g.quadraticCurveTo(0, mix(.95, .62, k), mix(.55, .4, k), mix(.2, .62, k)); g.stroke(); // the smile goes straight
  g.globalAlpha = k; g.lineWidth = .1; g.beginPath(); for (const q of [-.25, 0, .25]) { g.moveTo(q, .48); g.lineTo(q, .62 + jaw * .7); } g.stroke(); g.restore();
}

/** Returns draw(g, on, t, dt). He jumps off a high ledge: when it is `on` he dies of it, and otherwise he walks to the ladder and climbs up again. */
export function createSwitch(on0) {
  const him = createHero(); let slide = on0 ? 1 : 0, was = on0, began = null;
  return (g, on, t, dt) => {
    if (began === null || on !== was) began = t; was = on; // the story begins again when the switch is turned
    slide = Math.max(0, Math.min(1, slide + (on ? dt : -dt) / .45)); const k = smooth(slide);
    rect(g, blend('#2c3850', '#6b2f3c', k), 0, 0, WIDE, LOW); rect(g, '#f3dfae', 0, FLOOR, WIDE, LOW - FLOOR); rect(g, '#f3dfae', 0, HIGH, EDGE, 6);
    for (const d of [-6, 6]) line(g, '#c98a3e', 3, LADDER + d, HIGH, LADDER + d, FLOOR); for (let y = HIGH + 8; y < FLOOR; y += 9) line(g, '#c98a3e', 2.5, LADDER - 6, y, LADDER + 6, y);

    let left = (t - began) % (STAND + AIR + (on ? DEAD : REST + WALK + CLIMB + STEP)), x = HOME, y = HIGH, face = 1, vx = 0, vy = 0, ladder = null, ground = true, since = -1;
    const part = (time) => { if (left < 0) return -1; const f = Math.min(1, left / time); left -= time; return f; }; // how far this part of the story is, -1 before it
    part(STAND); const air = part(AIR);
    if (air >= 0) {
      const f = .36; x = mix(HOME, LANDS, air); y = air < f ? HIGH - RISE * (1 - (1 - air / f) ** 2) : HIGH - RISE + (FLOOR - HIGH + RISE) * ((air - f) / (1 - f)) ** 2;
      if (air < 1) { ground = false; vx = 5; vy = air < f ? -9 : 14; } else since = left;
    }
    if (!on && since >= 0) {
      part(REST); const walk = part(WALK), climb = part(CLIMB), step = part(STEP);
      if (walk >= 0) { x = mix(LANDS, LADDER, walk); face = -1; if (walk < 1) vx = -(LANDS - LADDER) / TILE / WALK; }
      if (climb >= 0 && climb < 1) { y = mix(FLOOR, HIGH, climb); ladder = {}; ground = false; vx = 0; }
      if (step >= 0) { x = mix(LADDER, HOME, step); y = HIGH; vx = step < 1 ? -3.6 : 0; }
    }
    g.save(); g.translate(x, y); if (on && since >= 0) { g.translate(-12, -4); g.rotate(Math.PI / 2 * Math.min(1, since / .12)); }
    drawHero(g, 0, 0, TILE, { x: x / TILE, y: y / TILE, vx, vy, ground, ladder, face }, t, him); g.restore();
    if (since >= 0 && since < .35) for (const d of [-1, 1]) line(g, '#ffffffb0', 3, x + d * (16 + since * 40), FLOOR - 4, x + d * (24 + since * 60), FLOOR - 12);
    if (on && since > .25) { const r = Math.min(1, (since - .25) / 1.2); g.save(); g.globalAlpha = .75 * (1 - r * .8); g.drawImage(head ?? headOf(), x - 13, FLOOR - 42 - r * 50, 28, 28); g.restore(); } // his ghost leaves him

    const [off, full, ky, r] = KNOB; slot(g, blend('#4f9a5a', '#e2574c', k)); knob(g, mix(off, full, k), ky, r, k);
  };
}
/** What the knob slides in. */
function slot(g, c) { const [off, full, y] = KNOB; g.lineCap = 'round'; line(g, '#0d1220', 32, off, y, full, y); line(g, c, 26, off, y, full, y); g.lineCap = 'butt'; }

/** The switch of the speedrun, draw(g, on, t, dt): he strolls along, and when it is `on` he runs with the clock over him. */
export function createRunSwitch(on0) {
  const him = createHero(); let slide = on0 ? 1 : 0, way = 0, hand = 0;
  return (g, on, t, dt) => {
    slide = Math.max(0, Math.min(1, slide + (on ? dt : -dt) / .45)); const k = smooth(slide), speed = mix(2.2, 9, k), x = 196; way += speed * dt; hand += dt * k;
    rect(g, blend('#2c3850', '#2f6f8f', k), 0, 0, WIDE, LOW);
    for (let i = 0; i < 4; i++) { const wx = ((i * 100 - way * TILE * .4) % 400 + 400) % 400 - 60; rect(g, '#ffffff14', wx, 26, 44, 62); rect(g, '#ffd98a50', wx + 5, 31, 34, 52); } // windows go by
    rect(g, '#f3dfae', 0, FLOOR, WIDE, LOW - FLOOR); for (let i = 0; i < 9; i++) rect(g, '#c98a3e', ((i * 40 - way * TILE) % 360 + 360) % 360 - 30, FLOOR + 4, 16, 3);
    for (let i = 0; i < 5; i++) { const y = 92 + i * 9, long = (26 + (i * 17) % 23) * k; line(g, `rgba(255,255,255,${.7 * k})`, 3, x - 26 - ((way * 40 + i * 31) % 34) - long, y, x - 26 - ((way * 40 + i * 31) % 34), y); }
    drawHero(g, x, FLOOR, TILE * 1.7, { x: way, y: 0, vx: speed, vy: 0, ground: true, ladder: null, face: 1 }, t, him);
    g.save(); g.translate(258, 48); g.scale(24, 24); stopwatch(g, hand, on); g.restore();
    const [off, full, ky, r] = KNOB; slot(g, blend('#5a6478', '#ff9a2e', k)); g.save(); g.translate(mix(off, full, k), ky); g.scale(r * .8, r * .8); stopwatch(g, hand, on); g.restore();
  };
}

/** The switch of the video, draw(g, on, t, dt): he bobs in the finder of a camera, and when it is `on` its lamp blinks and the reels go round. */
export function createRecSwitch(on0) {
  let slide = on0 ? 1 : 0, turned = 0;
  return (g, on, t, dt) => {
    slide = Math.max(0, Math.min(1, slide + (on ? dt : -dt) / .45)); const k = smooth(slide), disc = (c, x, y, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }; turned += dt * k * 3;
    rect(g, blend('#2c3850', '#4a3a7a', k), 0, 0, WIDE, LOW); rect(g, '#f3dfae', 0, FLOOR, WIDE, LOW - FLOOR);
    g.save(); g.translate(158, FLOOR - 2 - Math.abs(Math.sin(t * 5)) * 7 * k); g.rotate(Math.sin(t * 5) * .1 * k); g.drawImage(head ?? headOf(), -42, -84, 86, 86); g.restore();
    const [l, r, top, low] = [100, 216, 14, FLOOR + 8], c = blend('#8d97ad', '#ffffff', k); // the corners of the finder
    for (const [x, d] of [[l, 1], [r, -1]]) for (const [y, e] of [[top, 1], [low, -1]]) { line(g, c, 4, x, y + e * 20, x, y); line(g, c, 4, x - d * 2, y, x + d * 20, y); }
    if (k && t % 1 < .6) { g.save(); g.globalAlpha = k; disc('#10141f', r - 16, top + 16, 9.5); disc('#ff3b3b', r - 16, top + 16, 7); g.restore(); }
    for (const [x, y, size] of [[246, 48, 17], [278, 42, 13]]) { disc('#10141f', x, y, size + 3); disc(blend('#7c869c', '#ffd24a', k), x, y, size); for (let i = 0; i < 3; i++) { const a = turned + i * Math.PI * 2 / 3; disc('#10141f', x + Math.cos(a) * size * .55, y + Math.sin(a) * size * .55, size * .24); } }
    rect(g, '#10141f', 233, 66, 54, 36); rect(g, blend('#5a6478', '#e2574c', k), 236, 69, 48, 30); poly(g, '#10141f', 234, 78, 220, 70, 220, 98, 234, 90); // the camera under them
    const [off, full, ky, size] = KNOB; slot(g, blend('#5a6478', '#e5283c', k)); const x = mix(off, full, k); disc('#10141f', x, ky, size); disc('#f4f6fb', x, ky, size - 3); disc(blend('#8d97ad', '#e5283c', k), x, ky, size * .55);
  };
}
