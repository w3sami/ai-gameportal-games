// The taxi of the ending (home.js), which brings his wife: a whole car seen from its side, facing right. In tiles from the
// middle of the car on the ground, up is minus. What is behind the car is drawn before it, and is seen through its windows.
import { line, place, poly, rnd } from './paint.js';

const WHEELS = [-1.36, 1.34], R = .4, SILL = -1.2; // where the wheels are and how big; the lower edge of the windows
export const FRONT = 2.2, SEAT = -.62; // the nose, and where one sits on the back seat
const REAR = [-1.16, SILL, -.8, -1.8, -.2, -1.84, -.2, SILL], FORE = [-.08, SILL, -.08, -1.84, .38, -1.84, .86, SILL]; // the windows
const round = (g, color, x, y, r, n = 14, turn = 0) => poly(g, color, ...Array.from({ length: n * 2 }, (_, i) => (i % 2 ? y + Math.sin(turn + (i - 1) / n * Math.PI) * r : x + Math.cos(turn + i / n * Math.PI) * r)));
/** The upper half of a round, down to the sill of the car. */
const arch = (g, color, x, r) => poly(g, color, x - r, -.36, ...Array.from({ length: 22 }, (_, i) => { const b = Math.PI * (1 + (i >> 1) / 10); return i % 2 ? -R - .02 + Math.sin(b) * r : x + Math.cos(b) * r; }), x + r, -.36);

function wheel(g, x, turn) {
  round(g, '#15161f', x, -R, R, 18, turn); round(g, '#2b2d3a', x, -R, R * .86, 18, turn); round(g, '#7f8894', x, -R, R * .62, 14, turn); round(g, '#d9e0e6', x, -R, R * .56, 14, turn);
  for (let i = 0; i < 5; i++) { const b = turn + i / 5 * Math.PI * 2, at = (r, d) => [x + Math.cos(b + d) * r, -R + Math.sin(b + d) * r]; poly(g, '#5b6472', ...at(R * .2, -.5), ...at(R * .47, -.22), ...at(R * .47, .22), ...at(R * .2, .5)); }
  round(g, '#ffc22e', x, -R, R * .18, 8, turn); poly(g, '#ffffff', x - R * .4, -R * 1.34, x - R * .16, -R * 1.5, x - R * .1, -R * 1.42, x - R * .34, -R * 1.26);
}

/** The light of its lamps on the way ahead. Behind everybody. */
export function beam(g, x, Y, X) {
  for (const [far, top, a] of [[9, -2.3, '66'], [6, -1.5, '80']]) { const l = g.createLinearGradient(X(x + FRONT), 0, X(x + FRONT + far), 0); l.addColorStop(0, `#fff3b0${a}`); l.addColorStop(1, '#fff3b000'); poly(g, l, X(x + FRONT - .05), Y(-.98), X(x + FRONT + far), Y(top), X(x + FRONT + far), Y(.05), X(x + FRONT - .05), Y(-.72)); }
}

/** `rolled`: how far it has come, `tilt`: how much its nose dives, `lit`: a light inside, as a door is open, `brakes`, `backs`: their lamps are on. */
export function homeTaxi(g, X, Y, S, t, { x, rolled, tilt = 0, lit = 0, brakes = false, backs = false }) {
  const all = (fn, turn = 0) => place(g, X(x), Y(0), S, fn, turn, 1, 0);
  all(() => { poly(g, '#0a0c1a66', -2.3, .02, -1.9, -.06, 1.9, -.06, 2.3, .02, 1.9, .1, -1.9, .1); poly(g, '#12131c', -1.95, -.3, -1.95, -.62, 1.95, -.62, 1.95, -.3); });
  all(() => {
    // the glass, over whoever sits inside
    const inside = lit > 0 ? `rgba(255,222,140,${.1 + .3 * lit})` : 'rgba(96,150,190,.22)';
    for (const w of [REAR, FORE]) poly(g, inside, ...w);
    // the driver, his cap and moustache, and the wheel he holds
    poly(g, '#3b4a6b', .02, SILL, .06, -1.36, .2, -1.42, .36, -1.36, .44, SILL); poly(g, '#e0a07a', .13, -1.38, .1, -1.62, .34, -1.64, .37, -1.54, .42, -1.5, .36, -1.46, .33, -1.38); poly(g, '#c58462', .13, -1.38, .1, -1.62, .19, -1.62, .22, -1.38);
    poly(g, '#4a2f25', .27, -1.44, .3, -1.5, .4, -1.49, .43, -1.43); poly(g, '#23253a', .07, -1.6, .08, -1.72, .3, -1.75, .36, -1.65, .48, -1.62, .34, -1.6); poly(g, '#3f4466', .08, -1.72, .3, -1.75, .33, -1.7, .08, -1.67);
    line(g, '#1b1d2b', .05, .56, SILL, .66, -1.4); poly(g, '#23253a', -1.06, SILL, -1.02, -1.42, -.92, -1.42, -.88, SILL); poly(g, '#23253a', -.12, SILL, -.1, -1.44, .02, -1.44, .04, SILL);
    for (const [a, b] of [[-.98, -.72], [.3, .02]]) poly(g, '#ffffff2e', a + .08, SILL, a + .36, -1.82, a + .48, -1.82, a + .2, SILL);
    // roof and pillars round the windows
    g.beginPath(); for (const p of [[-1.42, SILL + .02, -.95, -1.93, -.6, -2, .3, -2, .5, -1.93, 1.08, SILL + .02], REAR, FORE]) { for (let i = 0; i < p.length; i += 2) g[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]); g.closePath(); } g.fillStyle = '#f3ae1f'; g.fill('evenodd');
    poly(g, '#ffd95e', -.95, -1.93, -.6, -2, .3, -2, .5, -1.93, .3, -1.9, -.72, -1.9); line(g, '#c9d2da', .022, ...REAR, REAR[0], REAR[1]); line(g, '#c9d2da', .022, ...FORE, FORE[0], FORE[1]);
    // the body: lit from above, darker towards the ground
    poly(g, '#f7b321', -2.16, -.42, -2.24, -.86, -2.12, -1.14, -1.42, -1.22, 1.08, -1.22, 1.86, -1.1, 2.14, -.94, 2.2, -.42);
    poly(g, '#ffd04a', -2.2, -.98, -2.12, -1.14, -1.42, -1.22, 1.08, -1.22, 1.86, -1.1, 2.14, -.94, 1.7, -1, -1.5, -1.04); poly(g, '#ffe58a', -1.42, -1.22, 1.08, -1.22, 1.86, -1.1, 1.1, -1.16, -1.4, -1.16);
    poly(g, '#dc9216', -2.17, -.5, -2.16, -.36, 2.2, -.36, 2.2, -.54, 1.6, -.58, -1.6, -.58); poly(g, '#b8740f', -.9, -.36, -.9, -.46, .9, -.46, .9, -.36);
    // the checks along its side, and its doors
    poly(g, '#ffffff', -2.08, -.94, -2.08, -.72, 2.02, -.72, 2.02, -.94); for (let i = 0; i < 37; i++) poly(g, '#23253a', -2.08 + i * .11, i % 2 ? -.94 : -.83, -1.97 + i * .11, i % 2 ? -.94 : -.83, -1.97 + i * .11, i % 2 ? -.83 : -.72, -2.08 + i * .11, i % 2 ? -.83 : -.72);
    for (const d of [[-1.2, -1.2, -1.2, -.98, -.98, -.46], [-.14, -1.2, -.14, -.46], [.92, -1.2, .92, -.46]]) line(g, '#a9690c', .02, ...d); for (const d of [-.42, .64]) { poly(g, '#8a939f', d, -1.06, d, -1.11, d + .2, -1.11, d + .2, -1.06); poly(g, '#eef3f6', d, -1.09, d, -1.11, d + .2, -1.11, d + .2, -1.09); }
    // wings over the wheels
    for (const w of WHEELS) { arch(g, '#ffd04a', w, R + .15); arch(g, '#12131c', w, R + .07); } poly(g, '#12131c', -1.84, -.3, -1.84, -.38, 1.84, -.38, 1.84, -.3);
    // bumpers, lamps, mirror
    for (const [a, b] of [[-2.32, -1.86], [1.84, 2.3]]) { poly(g, '#7f8894', a, -.34, a, -.54, b, -.54, b, -.34); poly(g, '#e6ecf0', a, -.46, a, -.54, b, -.54, b, -.46); }
    poly(g, '#7f8894', 1.98, -.68, 1.98, -1.02, 2.14, -1, 2.22, -.94, 2.22, -.68); poly(g, '#fffbe0', 2.03, -.71, 2.03, -.98, 2.14, -.97, 2.2, -.91, 2.2, -.71); poly(g, '#ffffff', 2.12, -.76, 2.12, -.94, 2.19, -.9, 2.19, -.76);
    poly(g, brakes ? '#ff5a4a' : '#a32a2a', -2.24, -.68, -2.25, -.88, -2.18, -1.02, -2.06, -1.02, -2.06, -.68); if (backs) poly(g, '#ffffff', -2.24, -.68, -2.25, -.78, -2.06, -.78, -2.06, -.68); if (brakes) round(g, '#ff5a4a40', -2.2, -.84, .34, 12);
    poly(g, '#c98a15', .84, -1.22, .86, -1.36, 1.02, -1.38, 1.06, -1.24); poly(g, '#ffd04a', .84, -1.3, .86, -1.36, 1.02, -1.38, 1.03, -1.32); line(g, '#1b1d2b', .025, 1.0, -1.24, .74, -1.5);
    // the lamp on its roof, and an aerial that sways
    { const l = g.createRadialGradient(-.14, -2.18, .1, -.14, -2.18, .75); l.addColorStop(0, '#ffe58a70'); l.addColorStop(1, '#ffe58a00'); round(g, l, -.14, -2.18, .75, 20); } poly(g, '#4a4f63', -.52, -1.98, -.48, -2.05, .2, -2.05, .24, -1.98); poly(g, '#fff0b0', -.46, -2.05, -.38, -2.34, .1, -2.34, .18, -2.05); poly(g, '#fffbe6', -.4, -2.27, -.38, -2.34, .1, -2.34, .12, -2.27);
    for (let i = 0; i < 8; i++) poly(g, '#23253a', -.36 + i * .055, i % 2 ? -2.2 : -2.14, -.305 + i * .055, i % 2 ? -2.2 : -2.14, -.305 + i * .055, i % 2 ? -2.14 : -2.08, -.36 + i * .055, i % 2 ? -2.14 : -2.08); line(g, '#8a939f', .018, -1.7, -1.18, -1.86 - tilt * 3, -1.95 + Math.sin(t * 9) * .01);
  }, tilt);
  for (const w of WHEELS) all(() => wheel(g, w, rolled / R));
}

/** The smoke of its tyres `age` seconds after they locked at x, where the car then slid on. */
export function skid(g, X, Y, S, age, xAt) {
  if (age <= 0 || age > 1.5) return;
  for (let i = 0; i < 16; i++) { const born = Math.floor(i / 2) * .07, k = (age - born) / .75; if (k <= 0 || k >= 1) continue; const r = (.1 + .2 * k) * (.7 + rnd(i) * .6); round(g, `rgba(214,220,235,${(.42 * (1 - k)).toFixed(3)})`, X(xAt(born) + WHEELS[i % 2] - .25 - k * (.3 + rnd(i + 9) * .5)), Y(-.08 - k * (.1 + rnd(i + 4) * .25)), r * S, 9, i); }
}
