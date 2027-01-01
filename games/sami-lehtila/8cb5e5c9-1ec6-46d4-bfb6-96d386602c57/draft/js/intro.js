// The story before a new game, in pictures: Viljo sleeps in a bush, a message from his wife
// wakes him, and the house is a mess. It is played on the lawn at START, where the game
// then goes on. A jump, a touch or the controller's jump button passes it.
import { START, FH, HOUSE_W, LAWN_W, ROOM, EAVE, ROOF_T, roofTop } from './house.js';
import { isShut } from './facade.js';
import { drawHero } from './hero.js';
import { line, place, poly, rect, ring, rnd } from './paint.js';
import { trashPiece } from './trash.js';
import { emit } from './events.js';
import { flower } from './wife.js';

const RINGS = 2.6, UP = 4, PHONE = 5.2, SHOCK = 9.4, HOUSE = 10.2, HOME = 12.8, END = 13.8; // seconds from the start. The sting of SHOCK is in sounds/scenes.json
const POPS = RINGS + .1; // the bubble at his nose bursts as the phone rings. The sounds of both are in sounds/scenes.json
const BUBBLES = [.5, .9, 1.3]; // seconds after PHONE: they come quickly, and all three stay in sight until SHOCK (Sami 31.12.2026). Their plops are in sounds/scenes.json
const clamp = (k) => Math.max(0, Math.min(1, k)), smooth = (k) => { const c = clamp(k); return c * c * (3 - 2 * c); };
const disc = (g, c, x, y, r, n = 9, from = .2) => poly(g, c, ...ring(n, r, from).map((v, i) => v + (i % 2 ? y : x)));

const LEAF = ['#24603a', '#2f7746', '#43945a', '#1b4a2d'], BUSH = .8; // BUSH: its middle, tiles to the right of START
/** The bush by START: `back` is what is behind him, else what is in front. Tiles. */
export function bush(g, back, puff = 0) {
  const blobs = back ? [[-.85, -.6, .62, 3], [0, -1, .8, 3], [.9, -.62, .66, 3], [.1, -.5, .85, 0]] : [[-1.02, -.36, .42, 0], [-.42, -.46, .54, 1], [.35, -.42, .52, 0], [1, -.36, .44, 1], [-.05, -.26, .46, 1]];
  for (const [x, y, r, c] of blobs) { const q = r * (1 + puff * .07); disc(g, LEAF[c], x * (1 + puff * .03), y - puff * .06, q, 9, x); poly(g, LEAF[Math.min(2, c + 1) || 0], x - q * .7, y - q * .3, x - q * .2, y - q * .85, x + q * .35, y - q * .7, x - q * .1, y - q * .2); }
  for (let i = 0; i < 9; i++) { const x = (rnd(i + (back ? 40 : 3)) - .5) * 2.1, y = -.25 - rnd(i + 60) * (back ? 1.1 : .45); poly(g, i % 2 ? LEAF[2] : LEAF[0], x - .1, y, x, y - .07, x + .1, y, x, y + .06); }
}
/** Where the flower i of the bush is, 0 to 8, from the bush's middle. */
const bloom = (i) => { const x = -.95 + i * .235; return [x, -.5 - rnd(i + 3) * .85 + Math.abs(x) * .25]; };
/** The flowers on the bush: all nine from the first picture of the story on, and none falls or grows (Sami 31.12.2026). `gone`: has the flower i been picked? */
function blooms(g, puff = 0, gone = () => false) { for (let i = 0; i < 9; i++) if (!gone(i)) { const [x, y] = bloom(i); flower(g, x * (1 + puff * .03), y - puff * .06, .15, i); } }
/** What is seen of him asleep: the hair at one end of the bush, the feet at the other. */
function asleep(g, breath) {
  poly(g, '#e9a681', -1.42, -.5 - breath * .05, -1.1, -.56 - breath * .05, -1.02, -.14, -1.36, -.12);
  const up = breath * .05;
  for (const [a, l, c] of [[-2.9, .8, '#d8742a'], [-2.5, .95, '#f39a3d'], [-2.1, .85, '#a9521f'], [-3.3, .62, '#f39a3d'], [-1.75, .7, '#d8742a']]) poly(g, c, -1.3 + Math.cos(a - 1.5) * .12, -.36 - up + Math.sin(a - 1.5) * .12, -1.3 + Math.cos(a) * l, -.34 - up + Math.sin(a) * l, -1.3 - Math.cos(a - 1.5) * .12, -.36 - up - Math.sin(a - 1.5) * .12);
  // a bare foot and a slipper, toes up
  g.save(); g.translate(-.28, 0);
  poly(g, '#e9a681', 1.45, -.32, 1.95, -.3, 1.95, -.12, 1.45, -.1); poly(g, '#ffcda6', 1.9, -.12, 2.1, -.12, 2.12, -.5, 2, -.56, 1.9, -.4);
  poly(g, '#ffcda6', 1.4, -.44, 1.85, -.4, 1.85, -.22, 1.4, -.22); poly(g, '#d95f94', 1.82, -.18, 1.92, -.18, 1.98, -.72, 1.88, -.72); poly(g, '#ff93bf', 1.9, -.2, 2.04, -.36, 2.04, -.64, 1.96, -.74, 1.9, -.6); disc(g, '#ffffff', 2.06, -.62, .1, 6); g.restore();
}

// ---- the phone, 5 wide and 9 high with 0,0 in its middle
export function wife(g, x, y, s, angry) {
  g.save(); g.translate(x, y); g.scale(s, s);
  disc(g, '#5c2f4a', 0, -.95, .34, 8); poly(g, '#5c2f4a', -.72, .5, -.8, -.2, -.5, -.75, 0, -.92, .5, -.75, .8, -.2, .72, .5); poly(g, '#7a4163', -.8, -.2, -.5, -.75, 0, -.92, -.1, -.6, -.5, -.1);
  poly(g, '#ffd3b0', -.5, -.35, 0, -.55, .5, -.35, .54, .15, .3, .6, 0, .74, -.3, .6, -.54, .15); poly(g, '#e9a681', .1, -.5, .5, -.35, .54, .15, .3, .6, 0, .74, .2, .2);
  for (const d of [-1, 1]) { rect(g, '#ffffff', d * .25 - .13, -.12, .26, .2); rect(g, '#23253a', d * .25 - .05, -.1, .11, .17); line(g, '#5c2f4a', .08, d * .42, angry ? -.36 : -.26, d * .1, angry ? -.16 : -.28); }
  if (angry) { poly(g, '#8a1f33', -.24, .5, -.16, .32, .16, .32, .24, .5); rect(g, '#ffffff', -.14, .33, .28, .06); } else poly(g, '#d9453c', -.2, .3, .2, .3, .08, .44, -.08, .44);
  for (const d of [-1, 1]) disc(g, '#ffd24a', d * .57, .24, .08, 6);
  g.restore();
}
export function taxi(g, x, y, s, t) { g.save(); g.translate(x, y); g.scale(s, s); poly(g, '#ffc22e', -.9, 0, -.9, -.32, -.5, -.38, -.3, -.7, .35, -.7, .58, -.38, .9, -.3, .9, 0); poly(g, '#9fdcff', -.4, -.4, -.24, -.62, 0, -.62, 0, -.4); poly(g, '#9fdcff', .08, -.4, .08, -.62, .3, -.62, .46, -.4); for (let i = 0; i < 6; i++) rect(g, i % 2 ? '#fff' : '#23253a', -.6 + i * .2, -.24, .2, .1); rect(g, '#23253a', -.14, -.84, .32, .14); for (const d of [-.52, .52]) { disc(g, '#23253a', d, .02, .2, 9, t * 6); disc(g, '#cfd6dd', d, .02, .08, 6, t * 6); } for (let i = 0; i < 3; i++) line(g, '#8a93a0', .04, -1.05 - (t * 2 + i * .3) % .4, -.5 + i * .2, -1.3 - (t * 2 + i * .3) % .4, -.5 + i * .2); g.restore(); }
function house(g, x, y, s, clean, t = 0) { g.save(); g.translate(x, y); g.scale(s, s); rect(g, '#c98f7a', -.6, -.7, 1.2, .7); poly(g, '#a34a4a', -.78, -.66, 0, -1.25, .78, -.66); rect(g, '#5b3140', -.14, -.4, .28, .4); for (const d of [-.4, .4]) rect(g, '#ffe08a', d - .11, -.5, .22, .22); if (clean) [[-.8, -1.1], [.75, -1.2], [.9, -.4]].forEach(([a, b], i) => poly(g, '#ffffff', ...ring(8, .2 * (.7 + .3 * Math.sin(t * 5 + i * 2)), 0).map((v, k) => v * (Math.floor(k / 2) % 2 ? .35 : 1) + (k % 2 ? b : a)))); g.restore(); }
export function clockFace(g, x, y, r, t) { disc(g, '#23253a', x, y, r * 1.14, 14); disc(g, '#ffffff', x, y, r, 14); for (let i = 0; i < 12; i += 3) { const a = i / 12 * Math.PI * 2; line(g, '#23253a', r * .1, x + Math.cos(a) * r * .75, y + Math.sin(a) * r * .75, x + Math.cos(a) * r * .9, y + Math.sin(a) * r * .9); } line(g, '#d9453c', r * .12, x, y, x + Math.sin(t * 4) * r * .7, y - Math.cos(t * 4) * r * .7); line(g, '#23253a', r * .16, x, y, x + Math.sin(t * .33) * r * .45, y - Math.cos(t * .33) * r * .45); }
export const arrow = (g, c, x, y, s) => poly(g, c, x - s, y - s * .25, x, y - s * .25, x, y - s * .7, x + s, y, x, y + s * .7, x, y + s * .25, x - s, y + s * .25);
const heart = (g, x, y, s) => { disc(g, '#ff4f6d', x - s * .42, y - s * .3, s * .52, 9); disc(g, '#ff4f6d', x + s * .42, y - s * .3, s * .52, 9); poly(g, '#ff4f6d', x - s * .9, y - s * .12, x + s * .9, y - s * .12, x, y + s * .95); poly(g, '#ff9aad', x - s * .7, y - s * .45, x - s * .4, y - s * .68, x - s * .25, y - s * .45, x - s * .5, y - s * .2); };
export function bubble(g, y, h, age, fn, color = '#ffffff') {
  if (age < 0) return;
  const k = 1 + .25 * Math.exp(-age * 7) * Math.cos(age * 18) - Math.exp(-age * 16);
  g.save(); g.translate(-2.1, y + h / 2); g.scale(k, k); g.translate(2.1, -h / 2);
  poly(g, color, -1.75, 0, 1.95, 0, 2.1, .15, 2.1, h - .15, 1.95, h, -1.75, h, -2.2, h + .12, -1.95, h - .4, -1.95, .15); fn(h / 2); g.restore();
}
/** The phone with her picture on it and no message yet. */
export function phoneCase(g, angry) {
  poly(g, '#0c0a12', -2.55, -4.2, -2.3, -4.5, 2.3, -4.5, 2.55, -4.2, 2.55, 4.2, 2.3, 4.5, -2.3, 4.5, -2.55, 4.2); rect(g, '#23304a', -2.35, -4.15, 4.7, 8.2); rect(g, '#31456b', -2.35, -4.15, 4.7, 1.95); rect(g, '#0c0a12', -.5, -4.36, 1, .1);
  disc(g, angry ? '#d9453c' : '#f0b8cc', 0, -3.15, .92, 14); wife(g, 0, -3.05, .78, angry);
}
function phone(g, age, t) {
  phoneCase(g, age > BUBBLES[1] && age < BUBBLES[2]);
  bubble(g, -1.95, 1.55, age - BUBBLES[0], (m) => { taxi(g, -1, m + .3, .62, t); arrow(g, '#2f9e5a', -.02, m, .26); house(g, .72, m + .42, .62); clockFace(g, 1.62, m, .32, t); });
  bubble(g, 0, 1.75, age - BUBBLES[1], (m) => { wife(g, -1.1, m, .74, true); [['pizza', .05], ['can', .82], ['banana', 1.52]].forEach(([kind, x], i) => trashPiece(g, x, m + .5, .95, kind, t, i)); }, '#ffd9d4');
  bubble(g, 2.1, 1.65, age - BUBBLES[2], (m) => { house(g, -.85, m + .55, .82, true, t); heart(g, 1.05, m, .52 * (1 + .1 * Math.sin(t * 8))); }, '#dcffe2');
}

// ---- what is seen in the windows of the house: heaps of trash, and the stench that comes out
const KINDS = ['pizza', 'can', 'bottle', 'chips', 'banana', 'noodles', 'cup', 'fish'];
function mess(g, X, Y, S, t) {
  for (const f of [0, -FH, -2 * FH]) for (let i = 0; i < 20; i++) {
    const x = (i + .5) * ROOM / 2, sill = f - 3.8, n = i * 7 - f; if (x > HOUSE_W || rnd(n) < .3 || isShut(i, f)) continue;
    g.save(); g.beginPath(); g.rect(X(x - 1.5), Y(sill - 4.2), S * 3, S * 4.2); g.clip();
    for (let k = 0; k < 3; k++) trashPiece(g, X(x - .85 + k * .85), Y(sill), S * 1.35, KINDS[(n + k * 3) % KINDS.length], t, n + k);
    g.restore();
    for (let k = 0; k < 5; k++) { const a = (t * .28 + k / 5 + rnd(n + 5)) % 1, alpha = g.globalAlpha; g.globalAlpha = alpha * .4 * Math.sin(a * Math.PI); g.fillStyle = k % 2 ? '#a6cf3c' : '#7fae2c'; g.beginPath(); g.arc(X(x + Math.sin(a * 6 + n) * .5), Y(sill - 1.5 - a * 5), S * (.35 + a * .7), 0, 7); g.fill(); g.globalAlpha = alpha; }
  }
}

const PALE = .75; // how much of the house's colour is gone while the trash is shown
/** Takes colour from the house and its roof, 0 to 1. What stands on the roof, the balconies and the lawn keeps its own. */
function pale(g, X, Y, k) {
  if (k <= 0) return;
  g.save(); g.globalCompositeOperation = 'saturation'; g.globalAlpha = k; g.fillStyle = '#808080'; g.beginPath();
  for (const [x, y] of [[0, 0], [0, roofTop(0) + ROOF_T], [-EAVE, roofTop(-EAVE) + ROOF_T], [-EAVE, roofTop(-EAVE)], [HOUSE_W / 2, roofTop(HOUSE_W / 2)], [HOUSE_W + EAVE, roofTop(HOUSE_W + EAVE)], [HOUSE_W + EAVE, roofTop(HOUSE_W + EAVE) + ROOF_T], [HOUSE_W, roofTop(HOUSE_W) + ROOF_T], [HOUSE_W, 0]]) g.lineTo(X(x), Y(y));
  g.fill(); g.restore();
}

/** The bush as it stands there in the game. `gone(i)`: has the last scene picked its flower i? */
export const drawBush = (g, X, Y, S, gone) => place(g, X(START.x + BUSH), Y(START.y), S, () => { bush(g, true); bush(g, false); blooms(g, 0, gone); });
/** Begins the story at the game's time t. `hero` is the figure the game draws. */
export function createIntro(t0, hero) {
  let last = -1;
  const he = { x: START.x, y: START.y, vx: 0, vy: 0, ground: true, ladder: null, face: 1, crouch: false };
  return {
    id: 'intro',
    /** Seconds from its beginning, for its sounds: the story stands until the map is in the pocket, and they wait with it. */
    get at() { return Math.max(0, last); },
    /** Told every step; true when the story is over. */
    step(t) {
      const a = t - t0, past = (at) => last < at && a >= at; if (past(UP)) emit('jump', START); if (past(UP + .5)) emit('land', { ...START, speed: 9 });
      last = a; return a >= END;
    },
    /** Where the picture is at; `own` is what the game's camera would show. */
    camera(W, H, own, t) {
      const a = t - t0, near = { x: START.x + BUSH, y: -1.9, scale: Math.min(H / 7, W / 7.5) }, far = { x: 17, y: -16.5, scale: Math.min(H / 42, W / 34) };
      const mix = (p, q, k) => ({ x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k, scale: p.scale * (q.scale / p.scale) ** k });
      const at = a < SHOCK ? near : a < HOME ? mix(near, far, smooth((a - HOUSE) / 1.3)) : mix(far, own, smooth((a - HOME) / (END - HOME)));
      // the picture ends where the lawn does
      const half = W / 2 / at.scale; return { ...at, x: Math.max(LAWN_W + half, at.x) };
    },
    draw(g, W, H, X, Y, S, t) {
      const a = t - t0, at = (fn, x = BUSH) => place(g, X(START.x + x), Y(START.y), S, fn);
      pale(g, X, Y, PALE * smooth((a - HOUSE) / 1.3) * (1 - smooth((a - HOME) / (END - HOME))));
      if (a > SHOCK) mess(g, X, Y, S, t);
      const breath = a < UP ? Math.sin(a * 2.6) : 0, ringing = a > RINGS && a < UP, shake = ringing && (a - RINGS) % .7 < .42 ? Math.sin(a * 90) * .035 : 0;
      at(() => { g.translate(shake, 0); bush(g, true, breath); });
      if (a < UP) at(() => { g.translate(shake, 0); asleep(g, breath); });
      const front = () => at(() => { g.translate(shake, 0); bush(g, false, breath); blooms(g, breath); });
      if (a >= UP + .5 || a < UP) front();
      if (a >= UP) {
        // up out of the bush, and a start when he has read it all
        const rise = clamp((a - UP) / .5), hop = Math.sin(rise * Math.PI) * .9, start = Math.sin(clamp((a - SHOCK) / .4) * Math.PI) * .55, air = (rise < 1 && rise > 0) || (start > 0 && a < SHOCK + .4);
        Object.assign(he, { ground: !air, vy: air ? (rise < .5 || (a > SHOCK && a < SHOCK + .2) ? -8 : 6) : 0 });
        g.save(); g.beginPath(); g.rect(0, 0, W, Y(START.y)); g.clip(); drawHero(g, X(he.x), Y(START.y + (1 - rise) * 1.2 - hop - start), S, he, t, hero); g.restore();
        if (a < HOME) at(() => { for (const [x, y, c, r] of [[-.2, -1.55, 2, .4], [.1, -1.72, 1, -.5], [.32, -1.42, 2, .9]]) { g.save(); g.translate(x, y + (1 - rise) * 1.2 - hop - start); g.rotate(r); poly(g, LEAF[c], -.13, 0, 0, -.06, .13, 0, 0, .06); g.restore(); } }, 0);
        if (a < UP + .5) front();
      }
      at(() => {
        // the bubble at his nose, at its largest as the phone rings and bursts it
        if (a < POPS) { const k = (Math.cos((a - RINGS) * 2.6) + 1) / 2, x = -1.5 + (a > RINGS ? Math.sin(a * 110) * .04 : 0); g.globalAlpha = .75; disc(g, '#cfe9ff', x, -1.25 - k * .1, .08 + k * .28, 12); g.globalAlpha = 1; disc(g, '#ffffff', x - .06, -1.34 - k * .18, .03 + k * .05, 6); }
        else if (a < POPS + .45) {
          const u = (a - POPS) / .45, r = .36 + .34 * (1 - (1 - u) ** 3), y = -1.35; g.globalAlpha = 1 - u * u; g.lineCap = 'round';
          if (u < .5) for (let i = 0; i < 9; i++) { const b = (i + .3) / 9 * Math.PI * 2; line(g, '#ffffff', .06 * (1 - u), -1.5 + Math.cos(b) * r, y + Math.sin(b) * r, -1.5 + Math.cos(b) * (r + .2), y + Math.sin(b) * (r + .2)); }
          for (let i = 0; i < 10; i++) { const b = i / 10 * Math.PI * 2 + .2, q = r * (.8 + rnd(i + 4) * .5); disc(g, i % 3 ? '#cfe9ff' : '#ffffff', -1.5 + Math.cos(b) * q, y + Math.sin(b) * q + u * u * .7, .035 + rnd(i + 9) * .04, 6); }
          g.globalAlpha = 1;
        }
        // the phone lights up under the leaves
        if (ringing) {
          const on = (a - RINGS) % .7 < .42; g.globalAlpha = on ? .55 : .2; for (let i = 0; i < 9; i++) { const b = -Math.PI * (i + .5) / 9; poly(g, '#a8ecff', .1, -.5, .1 + Math.cos(b - .07) * 3, -.5 + Math.sin(b - .07) * 3, .1 + Math.cos(b + .07) * 3, -.5 + Math.sin(b + .07) * 3); }
          g.globalAlpha = 1; g.save(); g.translate(.1, -.55); g.rotate(-.25); rect(g, '#0c0a12', -.2, -.34, .4, .68); rect(g, on ? '#d6f7ff' : '#5b86a0', -.16, -.28, .32, .56); g.restore();
          if (on) for (const d of [-1, 1]) for (const r of [.55, .8]) line(g, '#ffffff', .05, .1 + d * r, -.95, .1 + d * (r + .12), -.6, .1 + d * r, -.25);
        }
        if (a > UP && a < UP + 1.1) for (let i = 0; i < 14; i++) { const k = a - UP, b = -Math.PI * rnd(i + 2), v = 3 + rnd(i + 30) * 3; if (-.8 + Math.sin(b) * v * k + 5 * k * k > -.05) continue; g.save(); g.translate(Math.cos(b) * v * k, -.8 + Math.sin(b) * v * k + 5 * k * k); g.rotate(k * 9 + i); g.globalAlpha = 1 - k / 1.1; poly(g, LEAF[i % 3], -.13, 0, 0, -.07, .13, 0, 0, .07); g.restore(); }
        if (a > SHOCK && a < SHOCK + .8) for (let i = 0; i < 7; i++) { const b = -Math.PI * (i + .5) / 7, r = .95 + (a - SHOCK) * .5; g.lineCap = 'round'; line(g, '#ffe37a', .08, -BUSH + Math.cos(b) * r, -1.2 + Math.sin(b) * r, -BUSH + Math.cos(b) * (r + .35), -1.2 + Math.sin(b) * (r + .35)); }
      });
      // the phone in his hand, as big as the picture
      const k = smooth((a - PHONE) / .35) * (1 - smooth((a - SHOCK + .25) / .3));
      if (k > 0) { g.fillStyle = `rgba(7, 11, 32, ${.6 * k})`; g.fillRect(0, 0, W, H); place(g, W / 2, H / 2 + (1 - k) * H, Math.min(H / 10, W / 6), () => phone(g, a - PHONE, t), (1 - k) * .3); }
    },
  };
}
