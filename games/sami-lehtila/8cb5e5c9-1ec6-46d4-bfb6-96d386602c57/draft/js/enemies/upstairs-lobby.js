// upstairs lobby: what moves there, when and where, and how it looks
import { along } from '../motion.js';
import { ballRow, eyes, line, place, poly, rect, ring, shade } from '../props.js';
import { BEAT, CLASH, LACQUER, METRONOME, PIANO, SHELF, TAU, clamp, smooth } from '../rooms/upstairs-lobby-plan.js';

const GOLD = '#ffc93a';

// ---- the lid of the piano is a jaw. It stands open until he comes between it and the
// strings, shivers, and slams shut whether he is still there or not. It stays shut for as
// long as he is on it, and for a moment after
const WIDE = .5, SLAM = .15, SHUT = 1.1, RISE = .9;
const inJaw = (him) => him.x > PIANO.x - .3 && him.x < PIANO.x + PIANO.w + .3 && him.up > PIANO.top - .15 && him.up < PIANO.top + .2 + Math.max(.4, (him.x - PIANO.x) * Math.tan(WIDE));
const onLid = (him) => him.x > PIANO.x - .5 && him.x < PIANO.x + PIANO.w + .5 && him.up > PIANO.top - .5 && him.up < PIANO.top + 3.4;
export const jaw = (warn) => (mind, him, t) => {
  if (mind?.seen !== undefined) return t > mind.seen + warn + SLAM + SHUT && !onLid(him) ? { open: t } : mind;
  if (mind) return t > mind.open + RISE ? undefined : mind;
  return inJaw(him) ? { seen: t } : undefined;
};
export const lidAt = (warn) => (t, mind) => {
  let a = WIDE, fear = 0, slam = false, dust = 1;
  if (mind?.seen !== undefined) {
    const s = t - mind.seen, k = clamp((s - warn) / SLAM);
    fear = s < warn ? clamp(s / .15) : 0; slam = s >= warn && s < warn + SLAM;
    a = s < warn ? WIDE + .1 * smooth(s / warn) : (WIDE + .1) * (1 - k * k); dust = s < warn + SLAM ? 1 : clamp((s - warn - SLAM) / .5);
  } else if (mind) a = WIDE * smooth((t - mind.open) / RISE);
  // the board hangs below the line of its hinge, and its teeth below that
  const r = .23 + .12 * clamp(a / .2), at = (d) => [PIANO.x + Math.cos(a) * d + Math.sin(a) * r, PIANO.top + Math.sin(a) * d - Math.cos(a) * r], parts = ballRow(at(.3), at(PIANO.w - .15), r);
  return { x: PIANO.x, up: PIANO.top, a, fear, dust, parts, safe: !slam, vy: slam ? 18 : 0 };
};
export function lid(g, s, t) {
  const w = PIANO.w + .15;
  if (s.dust < 1) for (let i = 0; i < 8; i++) { const x = w * (i + .5) / 8 + (i - 3.5) * s.dust * .2; g.save(); g.globalAlpha *= 1 - s.dust; place(g, x, -.1 - s.dust * (.5 + (i % 3) * .2), 1, () => poly(g, i % 2 ? '#fff3d8' : '#e2cfae', ...ring(6, .1 + s.dust * .16))); g.restore(); }
  g.save(); g.rotate(-s.a + Math.sin(t * 60) * .012 * s.fear);
  // key teeth along its lower edge, bared while it is open
  const bare = clamp(s.a / .2);
  if (bare > 0) for (let i = 0; i < 11; i++) { const x = .75 + i * .47; poly(g, '#fffaf0', x, .4, x + .42, .4, x + .42, .4 + .3 * bare, x, .4 + .3 * bare); rect(g, '#d8cdb8', x + .32, .4, .1, .3 * bare); if (i % 7 !== 2 && i % 7 !== 6) rect(g, '#1a1018', x + .35, .4, .2, .17 * bare); }
  poly(g, shade(LACQUER, -.4), -.1, 0, w, 0, w, .46, .1, .46);
  poly(g, LACQUER, -.1, 0, w, 0, w - .08, .34, 0, .34); poly(g, shade(LACQUER, .28), -.1, 0, w, 0, w - .03, .1, -.07, .1);
  poly(g, shade(LACQUER, .5), 1, .13, 2.6, .13, 2.5, .2, .95, .2); rect(g, GOLD, 0, .34, w - .08, .06);
  for (const x of [.12, .5]) { rect(g, GOLD, x, .02, .16, .3); rect(g, '#fff0b0', x, .02, .05, .3); }
  place(g, w - 1.25, .2, 2.1, () => eyes(g, [0, 0], s.a > .1 ? .85 + .3 * s.fear : .45));
  g.restore();
}

// ---- the weight of the metronome, there and back in four beats. One ducks it in the
// middle and walks past it at either end
export const weightAt = (t) => {
  const { x, pivot, long, reach, period } = METRONOME, k = t / period * TAU, a = Math.sin(k) * reach;
  const part = (far, r, side = 0) => ({ x: x + Math.sin(a) * far + Math.cos(a) * side, up: pivot - Math.cos(a) * far + Math.sin(a) * side, r }), rod = (far) => { const q = part(far); return [q.x, q.up]; };
  return { x, up: pivot, a, speed: Math.cos(k), edge: Math.abs(Math.sin(k)), parts: [part(long - .05, .5), part(long + .24, .32, -.29), part(long + .24, .32, .29), ...ballRow(rod(long - .6), rod(long - 1.8), .1)] };
};
export function weight(g, s) {
  const { long, period } = METRONOME, way = Math.sign(s.speed);
  if (Math.abs(s.speed) > .35) for (const [r, o] of [[long + .3, '60'], [long, '48'], [long - .3, '30']]) { g.strokeStyle = '#ffffff' + o; g.lineWidth = .07; const a = TAU / 4 - s.a + way * .09, b = a + way * Math.abs(s.speed) * .17; g.beginPath(); g.arc(0, 0, r, Math.min(a, b), Math.max(a, b)); g.stroke(); }
  if (s.edge > .97) for (const d of [-.05, 0, .05]) { const b = s.a + Math.sign(s.a) * .13 + d, r = long + d * 4 * Math.sign(s.a); line(g, '#ffe37a', .07, Math.sin(b) * r, Math.cos(b) * r, Math.sin(b + Math.sign(s.a) * .045) * (r + d * 3), Math.cos(b + Math.sign(s.a) * .045) * (r + d * 3)); }
  g.rotate(-s.a);
  rect(g, '#7d8b98', -.07, -.6, .14, long + .6); rect(g, '#f2f7fb', -.07, -.6, .055, long + .6);
  poly(g, GOLD, ...ring(8, .2)); poly(g, '#fff0b0', ...ring(6, .09));
  g.translate(0, long); g.scale(1.25, 1.25);
  poly(g, '#0f6f7d', -.34, -.42, .34, -.42, .5, .34, .38, .46, -.38, .46, -.5, .34); poly(g, '#19b3bd', -.34, -.42, .16, -.42, .22, .46, -.38, .46, -.5, .34); poly(g, '#7df0ea', -.34, -.42, .34, -.42, .36, -.32, -.36, -.32);
  rect(g, GOLD, -.12, -.52, .24, .12); poly(g, GOLD, -.48, .26, .48, .26, .5, .34, -.5, .34);
  place(g, 0, .02, 2, () => eyes(g, [0, 0], 1));
}

// ---- a pair of notes that hops up and down the floor before the piano, a hop to a beat.
// Every other hop is high enough to run under
const HOPS = 4, FROM = 3, TO = 7.4, LAP = BEAT * HOPS * 2;
export const noteAt = (high) => (t) => {
  const s = t % LAP, n = Math.floor(s / BEAT), f = s / BEAT - n, back = n >= HOPS, at = (i) => FROM + (TO - FROM) * (i <= HOPS ? i : HOPS * 2 - i) / HOPS;
  const j = clamp((f - .16) / .84), top = n % 2 ? high : .7, x = at(n) + (at(n + 1) - at(n)) * j, up = 4 * j * (1 - j) * top;
  const q = f < .16 ? Math.sin(f / .16 * Math.PI) : 0;
  const tilt = (back ? -1 : 1) * (j - .5) * .5 * (j > 0 ? 1 : 0), turn = (u, v) => [x + u * Math.cos(tilt) + (v - .5) * Math.sin(tilt), up + .5 + (v - .5) * Math.cos(tilt) - u * Math.sin(tilt)], head = (u) => { const [hx, hup] = turn(u, .26); return { x: hx, up: hup, r: .29 }; };
  return { x, up, squash: q, face: back ? -1 : 1, tilt, vx: (back ? -1 : 1) * 1.6, vy: -4 * (1 - 2 * j) * top, parts: [head(-.32), head(.36), ...ballRow(turn(.04, 1.07), turn(.38, 1.15), .27)] };
};
export function note(g, s) {
  g.scale(1 + s.squash * .22, 1 - s.squash * .28); g.translate(0, -.5); g.rotate(s.tilt); g.translate(0, .5);
  const c = '#7a3bff', l = '#b58aff', d = '#4a1aa8';
  for (const x of [-.32, .36]) { rect(g, d, x + .13, -1.2, .12, 1); place(g, x, -.25, 1, () => { poly(g, d, ...ring(9, .31).map((v, i) => (i % 2 ? v * .82 : v))); poly(g, c, ...ring(9, .26).map((v, i) => (i % 2 ? v * .8 - .03 : v - .03))); poly(g, l, -.18, -.08, -.06, -.17, .08, -.16, -.04, -.06); }, -.3); }
  poly(g, d, -.21, -1.3, .63, -1.42, .63, -.92, -.21, -.8); poly(g, c, -.21, -1.3, .63, -1.42, .58, -1.02, -.21, -.9); poly(g, l, -.21, -1.3, .63, -1.42, .63, -1.34, -.21, -1.22);
  place(g, .2, -1.08, 1.8, () => eyes(g, [0, 0], 1));
}

// ---- the cymbals on the shelf: they stand apart, tremble, clash and creep apart again
const ROUND = BEAT * 6, READY = BEAT * 3, HIT = BEAT * 4, APART = 1.32, TOGETHER = .2;
export const cymbalsAt = (t) => {
  const s = (t + BEAT) % ROUND, gap = along(s, [[0, APART], [READY, APART], [HIT - .2, APART + .1], [HIT, TOGETHER], [HIT + .45, TOGETHER], [ROUND, APART], [ROUND + 1, APART]]);
  const live = s > HIT - .2 && s < HIT + .12, part = (d) => { const x = CLASH + d * (gap - .04); return ballRow([x, SHELF.up + .4], [x, SHELF.up + 1.4], .33); };
  return { x: CLASH, up: SHELF.up, gap, warn: s > READY && s < HIT - .2 ? clamp((s - READY) / .3) : 0, ring: s >= HIT ? clamp((s - HIT) / .5) : 1, safe: !live, vx: 0, parts: [...part(-1), ...part(1)] };
};
export function cymbals(g, s, t) {
  if (s.ring < 1) for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .2, r = .95 + s.ring * .5; g.save(); g.globalAlpha *= 1 - s.ring; line(g, '#fff0a0', .08, Math.cos(a) * r, -.9 + Math.sin(a) * r, Math.cos(a) * (r + .3), -.9 + Math.sin(a) * (r + .3)); g.restore(); }
  for (const d of [-1, 1]) {
    const buzz = s.warn * Math.sin(t * 62 + d) * .04 + (1 - s.ring) * Math.sin(t * 80) * .03;
    place(g, d * s.gap + buzz, -.9, 1, () => {
      const oval = (k) => ring(12, .82 * k).map((v, i) => (i % 2 ? v : v * .42));
      line(g, '#c3203c', .1, .12, -.2, .5, -.12, .5, .16, .12, .2); 
      poly(g, '#a86a10', ...oval(1)); g.translate(-.06, 0); poly(g, '#ffbe2e', ...oval(.97)); poly(g, '#ffe27a', -.33, 0, -.28, -.42, -.13, -.7, .06, -.76, -.06, 0); poly(g, '#e0951c', ...oval(.62)); poly(g, '#ffd254', ...oval(.56));
      place(g, 0, .02, 1.5, () => eyes(g, [0, 0], s.safe && !s.warn ? .7 : 1));
    }, d * .06, d);
    // little feet, as it walks by itself
    for (const k of [-.12, .14]) rect(g, '#c3203c', d * s.gap + buzz + k - .08, -.13 - (s.ring === 1 && !s.warn ? 0 : Math.abs(Math.sin(t * 14 + k * 12)) * .07), .18, .13);
  }
}
