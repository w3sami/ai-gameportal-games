// juice cellar: what moves there, when and where, and how it looks
import { along } from '../motion.js';
import { FRUITS, drum } from '../furniture/juice-cellar.js';
import { DECOR_GREY, THINGS_GREY, ballRow, eyes, greyed, line, place, poly, rect, shade } from '../props.js';
import { BLOCK, HOSE, JUICES, NECK, ORDER, PRESS, SHELF, SHOTS, STEEL, THROWS, blob, clamp, kick, mix, smooth, spin } from '../rooms/juice-cellar-plan.js';

const TAU = Math.PI * 2;
// ---- the bottles: each swells and shivers, then blows its cork on a jet of juice, one
// after another in the order of ORDER. The jet starts over the head of a crouching man
const TELL = .75, JET = .5, HIGH = 1.1;
export const bottleAt = (n, wave, gap) => (t) => {
  const at = (t - ORDER.indexOf(n) * gap + wave * 9) % wave, s = at - TELL, k = s < 0 || s > JET ? 0 : Math.min(1, s / .08, (JET - s) / .16);
  const x = SHELF.bottles[n], up = SHELF.up + NECK - .1, h = Math.max(.1, HIGH * k);
  return { x, up, parts: [{ x, up, w: .3, h: h * .5 }, { x, up: up + h * .4, w: .48, h: h * .6 }, { x, up: up + h, w: .22, h: .16 }], n, k, tell: s < 0 ? clamp(at / .25) : s < JET ? 1 : clamp(1 - (s - JET) / .4), swell: s < 0 ? at / TELL : k, safe: k < .35, vy: k && s < .08 ? -14 : 0 };
};
export function bottle(g, { n, k, tell, swell }, t) {
  const c = JUICES[n - 1], foot = NECK - .1 - BLOCK, shake = tell * (k ? .4 : 1), wide = 1 + .16 * swell;
  if (k > 0) {
    const h = HIGH * k, w = (i) => Math.sin(t * 34 + i * 2.2) * .05;
    poly(g, shade(c, -.15), -.09, .02, -.17 + w(0), -h * .4, -.24 + w(1), -h * .8, -.1, -h, .12, -h, .25 + w(2), -h * .76, .16 + w(3), -h * .4, .09, .02);
    poly(g, c, -.05, .02, -.1 + w(1), -h * .45, -.12 + w(2), -h * .85, .08, -h * .95, .14 + w(4), -h * .6, .06, .02);
    poly(g, shade(c, .6), -.03, 0, -.05 + w(3), -h * .5, .02, -h * .9, .05 + w(5), -h * .5, .03, 0);
    for (let i = 0; i < 6; i++) { const f = (t * 3.1 + i / 6) % 1, d = i % 2 ? 1 : -1; blob(g, i % 3 ? c : '#fff4e0', d * (.14 + f * .3), -h * (1 - f * f * .8), .07 * (1 - f * .5), 6); }
  }
  // the block it stands on
  poly(g, '#5f3a1c', -.34, foot, .34, foot, .38, foot + BLOCK, -.38, foot + BLOCK); poly(g, '#93683f', -.3, foot + .04, .3, foot + .04, .33, foot + BLOCK - .04, -.33, foot + BLOCK - .04); rect(g, '#d9a35e', -.36, foot, .72, .07);
  place(g, Math.sin(t * 75 + n) * .035 * shake, foot, 1, () => {
    greyed(THINGS_GREY * (1 - tell), () => {
      const glass = shade(c, -.5);
      poly(g, glass, -.29 * wide, 0, -.33 * wide, -.3, -.28 * wide, -.56, -.1, -.74, -.1, -.95, .1, -.95, .1, -.74, .28 * wide, -.56, .33 * wide, -.3, .29 * wide, 0);
      poly(g, c, -.24 * wide, -.05, -.27 * wide, -.3, -.22 * wide, -.54, 0, -.64, .22 * wide, -.54, .27 * wide, -.3, .24 * wide, -.05);
      poly(g, shade(c, .4), -.22 * wide, -.08, -.25 * wide, -.3, -.2 * wide, -.52, -.1, -.56, -.15, -.3, -.13, -.08);
      rect(g, shade(glass, .35), -.13, -.86, .26, .06);
      if (tell > .3) for (let i = 0; i < 4; i++) { const f = (t * 2.4 + i / 4) % 1; blob(g, shade(c, .75), Math.sin(i * 5) * .15, -.08 - f * .5, .035, 6); }
    });
    place(g, 0, -.32, 1.45, () => eyes(g, [0, 0], tell));
  });
  // the cork: in the neck, or on top of the jet
  greyed(THINGS_GREY * (1 - tell), () => place(g, 0, k > 0 ? -HIGH * k : -.1 * swell * tell + .06, 1, () => { poly(g, '#8f5f2e', -.09, .06, -.11, -.16, .11, -.16, .09, .06); poly(g, '#e0ad68', -.09, .06, -.11, -.16, .02, -.16, .01, .06); }, k > 0 ? Math.sin(t * 20) * .3 : 0));
}

// ---- what is alive in the juice extractor: its face, the whirling pulp and
// the lamp. It hurts nobody, and is a hazard because those go when the room calms down
export const whirlAt = (round) => (t) => ({ x: PRESS.x + PRESS.w / 2, up: 0, w: PRESS.w, h: PRESS.h, k: spin(t, round), hit: kick(t, round), safe: true });
export function whirl(g, { k }, t) {
  const { w } = PRESS, m = w / 2 + .1, shake = Math.max(0, k - .4) * .05;
  g.translate(-w / 2, 0);
  g.translate(Math.sin(t * 61) * shake, Math.sin(t * 47) * shake * .5);
  greyed(DECOR_GREY, () => drum(g, m));
  greyed(.45 * (1 - k), () => { const turn = t * 2 + (k > .5 ? t * 12 : 0); for (let i = 0; i < 9; i++) { const a = turn + i * .7, r = .28 + (i % 3) * .13; blob(g, FRUITS[i % 5], m + Math.cos(a) * r, -1.42 + Math.sin(a) * r, .15, 6, a); } });
  const o = .35 + k * .65, y = -1.52;
  for (const d of [-1, 1]) { const x = m + d * .28, p = d * .02 - .05; poly(g, '#fff', x - .22, y - (.12 - d * .1) * o, x + .22, y - (.12 + d * .1) * o, x + .16, y + .2 * o, x - .16, y + .2 * o); rect(g, '#c3152b', x + p - .07, y - .04 * o, .15, .17 * o); line(g, '#1a1018', .09, x - .26, y - (.18 - d * .14) * o, x + .26, y - (.18 + d * .14) * o); }
  line(g, '#1a1018', .08, m - .26, -.98, m - .1, -1.06 - k * .04, m + .1, -1.06 - k * .04, m + .26, -.98);
  if (k > .6 && Math.sin(t * 22) > 0) blob(g, '#ff5a3a', w - .42, -.92, .12, 8);
}

// ---- peels out of the juice extractor: one to the floor, one on the plank, one far
// over it on the cask
const LIES = .6;
// what hurts of each: the banana and the orange are round, the melon is half a disc
const RINDS = [() => ({ r: .41 }), () => ({ r: .43 }), (x, up, a) => ({ parts: [[-.24, -.04, .23], [.24, -.04, .23], [0, .06, .33]].map(([u, v, r]) => ({ x: x + u * Math.cos(a) - v * Math.sin(a), up: up - u * Math.sin(a) - v * Math.cos(a), r })) })];
export const peelAt = (n, round) => (t) => {
  const { x, up, high, air, from, aim } = SHOTS[n], s = (t / round % 1 - THROWS[n]) * round, f = s / air;
  if (s < 0 || s > air + LIES) return { x: from.x, up: from.up, r: .3, n, gone: true, safe: true };
  if (f >= 1) return { x, up, r: .34, n, lies: (s - air) / LIES, safe: true, turn: 0 };
  // a parabola through the mouth of the pipe, the top and the landing
  const a = Math.sqrt(high - from.up), b = Math.sqrt(high - up), q = f * (a + b) - a;
  const at = mix(from.x, x, f), out = Math.hypot(at - from.x, high - q * q - from.up);
  return { x: at, up: high - q * q, ...RINDS[n](at, high - q * q, -f * TAU * (n + 1)), n, turn: -f * TAU * (n + 1), aim, out, vx: (x - from.x) / air, vy: 2 * q * (a + b) / air };
};
const PEELS = [
  (g) => { poly(g, '#e0a800', -.44, .06, -.3, -.28, .02, -.42, .32, -.28, .45, .08, .26, .3, .2, .06, -.02, -.02, -.22, .1, -.26, .3); poly(g, '#ffe14a', -.44, .06, -.3, -.28, .02, -.42, .32, -.28, .45, .08, .1, -.12, -.14, -.12); poly(g, '#fff8d0', -.26, .3, -.22, .1, -.02, -.02, .2, .06, .26, .3, .1, .16, -.1, .16); },
  (g) => { for (const [x, y, r, a] of [[.12, .3, .2, 0], [-.05, .12, .32, .2]]) { blob(g, '#c65400', x, y + .04, r, 9, a); blob(g, '#ffd9a0', x, y, r * .75, 9, a); } blob(g, '#c65400', 0, -.06, .42, 10, 0); blob(g, '#ff8a1f', -.02, -.09, .38, 10, 0); poly(g, '#ffb760', -.34, -.16, -.2, -.38, .06, -.45, -.08, -.28); for (const [x, y] of [[.2, -.26], [.26, .08], [-.24, .12]]) rect(g, '#d96a08', x, y, .04, .04); },
  (g) => { poly(g, '#1f7a3a', -.5, -.2, -.36, .2, 0, .4, .36, .2, .5, -.2); poly(g, '#54b845', -.46, -.2, -.33, .13, 0, .31, .33, .13, .46, -.2); poly(g, '#f6ffe0', -.42, -.2, -.3, .08, 0, .23, .3, .08, .42, -.2); poly(g, '#ff4a5c', -.37, -.24, -.26, .02, 0, .15, .26, .02, .37, -.24, .16, -.34, 0, -.22, -.18, -.34); for (const x of [-.22, .2]) rect(g, '#2a1018', x, -.04, .05, .07); },
];
const JUICE_OF = ['#ffe14a', '#ff8a1f', '#ff4a5c'];
export function peel(g, s, t) {
  if (s.gone) return;
  const k = s.lies ?? 0;
  g.save();
  // what is still in the pipe is not seen
  if (s.out < .6) { g.rotate(s.aim); g.beginPath(); g.rect(-9, -9, 9 + s.out, 18); g.clip(); g.rotate(-s.aim); }
  if (!s.lies) for (let i = 1; i < 4; i++) blob(g, JUICE_OF[s.n], -s.vx * .035 * i, -s.vy * .035 * i + Math.sin(t * 20 + i) * .05, .12 - i * .025, 6);
  else for (let i = 0; i < 6; i++) { const d = (i - 2.5) / 2.5; blob(g, JUICE_OF[s.n], d * (.3 + k * .6), .2 - Math.sin(Math.min(1, k * 1.6) * Math.PI) * .45 * (1 - Math.abs(d) * .5), .09 * (1 - k), 6); }
  g.save(); g.globalAlpha *= 1 - smooth((k - .5) * 2);
  g.translate(0, .28 * smooth(k * 5)); g.scale(1 + .2 * smooth(k * 5), 1 - .45 * smooth(k * 5)); g.rotate(s.turn);
  PEELS[s.n](g); g.rotate(-s.turn); place(g, 0, -.1, 1.5, () => eyes(g, [0, 0], 1 - k)); g.restore(); g.restore();
}

// ---- the hose: crawls over a spot, a drop swells in its mouth and falls, and the puddle
// is sticky for a moment. The spots take turns
const MOVE = .55, FALL = .42;
export const hoseAt = (step) => (t) => {
  const i = Math.floor(t / step), s = t - i * step, n = HOSE.spots.length, from = HOSE.spots[(i + n - 1) % n], to = HOSE.spots[i % n], k = smooth(s / MOVE);
  const swell = clamp((s - MOVE) / (step - MOVE - .1));
  const at = mix(from, to, k), over = HOSE.head + Math.sin(k * Math.PI) * .5 - swell * .12;
  const drop = .06 + .17 * swell;
  return { x: at, up: over, parts: [{ x: at, up: over - .27, w: .7, h: .59 }, { x: at, up: over - .27 - drop * .7, r: drop }], at, over, swell, lean: (to - from) * k * (1 - k) };
};
export function hose(g, s, t) {
  // drawn from its mouth's middle: up to the tap under the demijohns, with one loop on the way
  const X = HOSE.x - s.at, top = -(HOSE.up - s.over), wob = Math.sin(t * 2.2) * .14;
  const mx = X * .5 + wob, my = top * .52;
  const path = (c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(X, top); g.bezierCurveTo(X, top * .7, mx + 1, top * .72, mx, my); g.bezierCurveTo(mx - 1, my - top * .2, 0, -1, 0, -.25); g.stroke(); };
  path('#0f4f3a', .36); path('#23a06a', .27); g.save(); g.translate(-.05, 0); path('#7fe0a4', .07); g.restore();
  place(g, 0, 0, 1, () => {
    poly(g, '#8a5a18', -.3, -.32, .3, -.32, .36, -.02, .24, .24, -.24, .24, -.36, -.02); poly(g, '#ffc23a', -.3, -.32, .1, -.32, .08, .24, -.24, .24, -.36, -.02); rect(g, '#fff0b0', -.27, -.3, .3, .07);
    poly(g, '#3a1a0a', -.2, .16, .2, .16, .16, .27, -.16, .27);
    place(g, 0, -.08, 1.7, () => eyes(g, [0, 0], 1));
    if (s.swell > 0) { const r = .06 + .17 * s.swell; blob(g, '#c96a00', 0, .27 + r * .7, r, 9); blob(g, '#ffb01f', -.03, .25 + r * .7, r * .7, 9); }
  }, s.lean * .8);
}
export const dripAt = (n, step, stays) => (t) => {
  const loop = step * HOSE.spots.length, s = ((t - (n + 1) * step) % loop + loop) % loop, x = HOSE.spots[n], f = s / FALL;
  if (s < FALL) { const up = mix(HOSE.head - .5, .1, f * f); return { x, up, parts: [{ x, up: up - .02, r: .26 }, { x, up: up + .28, r: .15 }], drop: true, vy: 2 * f * 4 / FALL }; }
  const k = (s - FALL) / stays;
  if (k >= 1) return { x, up: 0, w: 1.3, h: .34, gone: k - 1 > .2 / stays, k: 1, dry: clamp((s - FALL - stays) / .2), safe: true };
  return { x, up: 0, w: Math.max(.11, 1.52 * smooth((s - FALL) / .1)), h: .26, k, since: s - FALL, dry: 0 };
};
export function drip(g, s, t) {
  if (s.gone) return;
  if (s.drop) { poly(g, '#c96a00', 0, -.62, .2, -.1, .25, .08, .12, .26, -.12, .26, -.25, .08, -.2, -.1); poly(g, '#ffb01f', 0, -.5, .06, -.1, .04, .18, -.12, .18, -.18, .06, -.14, -.1); poly(g, '#fff0b8', -.1, -.06, -.03, -.14, -.03, .06, -.1, .08); return; }
  const w = .72 * smooth((s.since ?? 1) / .1) * (1 - s.dry), h = .24 * (1 - s.dry * .8);
  g.save(); g.globalAlpha *= 1 - s.dry;
  poly(g, '#c96a00', -w - .08, 0, -w * .8, -h * .7, -w * .35, -h * .8, 0, -h * 1.15, w * .4, -h * .75, w * .82, -h * .7, w + .08, 0); poly(g, '#ffb01f', -w * .8, -.05, -w * .66, -h * .6, -w * .3, -h * .66, 0, -h, w * .3, -h * .62, w * .5, -.05);
  // it bubbles while it is sticky, and strings of it stretch up
  for (let i = 0; i < 3; i++) { const f = (t * 1.6 + i / 3) % 1, x = (i - 1) * w * .6; blob(g, '#ffe08a', x, -h * .7 - f * .1, .1 * Math.sin(f * Math.PI), 7); }
  if (s.since < .35) for (let i = 0; i < 7; i++) { const d = (i - 3) / 3, f = s.since / .35; blob(g, '#ffb01f', d * (.3 + f * .9), -.1 - Math.sin(f * Math.PI) * .7 * (1 - Math.abs(d) * .5), .09, 6); }
  g.restore();
}

// ---- the wasp, drunk on it all: hangs in the air at one end of the room, aims, and
// staggers over the top shelves to the other. Crouching there it passes overhead
const HOVER = .22; // share of the round at either end
const PATH = [[0, 4.6, 10.05], [.16, 5.9, 9.78], [.39, 10.1, 9.78], [.5, 11.6, 8.1], [.62, 13.1, 9.68], [.88, 17.4, 9.68], [1, 18.8, 9.9]];
const flight = (k) => ({ x: along(k, PATH.map(([a, x]) => [a, x])), up: along(k, PATH.map(([a, , u]) => [a, u])) });
/** How far its nose points down, in radians. */
const leaning = (t, on, aim) => (on ? Math.sin(t * 7) * .16 : Math.sin(t * 2.3) * .22 + (.22 + Math.sin(t * 60) * .04) * aim);
export const waspAt = (trip) => (t) => {
  const f = t / trip % 1, back = f >= .5, q = (f % .5) / .5, k = clamp((q - HOVER * 2) / (1 - HOVER * 2)), side = back ? -1 : 1, on = q >= HOVER * 2, z = back ? 1 - k : k;
  const now = flight(z), next = flight(clamp(z + side * .01)), still = on ? 0 : 1, lie = still * clamp(q * 8) * clamp((HOVER * 2 - q) * 8);
  const speed = on ? 1 / (trip * .5 * (1 - HOVER * 2)) / .01 : 0;
  const x = now.x + Math.sin(t * 2.3) * .3 * lie, up = now.up + Math.sin(t * 3.7) * .22 * lie, aim = on ? 1 : clamp((q - HOVER * 1.3) / (HOVER * .5)), lean = leaning(t, on, aim), at = (u, v) => [x + (u * Math.cos(lean) - v * Math.sin(lean)) * 1.12 * side, up - (u * Math.sin(lean) + v * Math.cos(lean)) * 1.12];
  const [hx, hup] = at(.35, -.03);
  return { x, up, parts: [{ x: hx, up: hup, r: .3 }, ...ballRow(at(.06, .01), at(-.36, .05), .26), ...ballRow(at(-.36, .06), at(-.56, .14), .16)], side, aim, lean, on, vx: Math.abs(next.x - now.x) * side * speed, vy: (now.up - next.up) * speed };
};
export function wasp(g, s, t) {
  const buzz = Math.sin(t * 95);
  if (s.on) for (let i = 1; i < 5; i++) blob(g, '#ffffff66', -s.side * (.5 + i * .22), Math.sin(t * 9 - i) * .12, .07 - i * .01, 6);
  g.scale(s.side, 1); g.rotate(s.lean); g.scale(1.12, 1.12);
  for (const [d, c] of [[.12, '#bfe6f5a0'], [-.05, '#e8f8ffc8']]) place(g, d - .02, -.2, 1, () => poly(g, c, 0, 0, -.38, -.34, -.32, -.6, -.08, -.58, .08, -.2), buzz * .35 - .1);
  // the striped tail and its sting
  poly(g, '#1d1420', -.62, .16, -.98, .3 + s.aim * .02, -.58, .28); poly(g, STEEL, -.7, .19, -.98, .3, -.68, .24);
  poly(g, '#d99000', -.02, -.2, -.36, -.2, -.62, .02, -.68, .24, -.44, .28, -.1, .22); poly(g, '#ffd21f', -.02, -.2, -.36, -.2, -.6, .02, -.4, .1, -.05, .06);
  poly(g, '#1d1420', -.16, -.21, -.27, -.21, -.28, .25, -.17, .23); poly(g, '#1d1420', -.4, -.17, -.5, -.08, -.52, .27, -.42, .28);
  for (const x of [-.02, .1, .2]) line(g, '#1d1420', .035, x, .14, x + .06, .3, x - .04, .4);
  blob(g, '#1d1420', .06, 0, .24, 8); blob(g, '#4a3040', .04, -.05, .15, 7);
  blob(g, '#d99000', .34, -.02, .27, 9); blob(g, '#ffd21f', .33, -.06, .23, 9);
  line(g, '#1d1420', .035, .32, -.26, .4, -.48, .54, -.5); line(g, '#1d1420', .035, .42, -.24, .54, -.4, .66, -.38);
  poly(g, '#8f1d3a', .36, .1, .54, .08, .48, .17); blob(g, '#ff7a8a', .22, .06, .05, 6);
  place(g, .38, -.07, 1.35, () => eyes(g, [0, 0], 1));
}
