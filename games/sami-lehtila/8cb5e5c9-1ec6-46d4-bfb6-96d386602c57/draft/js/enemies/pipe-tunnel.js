// pipe-tunnel: the slimes, when and where, and how they look. One runs in the pipes and shoots out of
// their mouths, two creep round and round a pipe each, and one parts in two
import { eyes, greyed, place, poly, ring, shade, DECOR_GREY, THINGS_GREY } from '../props.js';
import { mouthDrips } from '../furniture/pipe-tunnel.js';
import { MOUTHS, PARTING, RED, STAND, THICK } from '../rooms/pipe-tunnel-plan.js';

const clamp = (k) => Math.max(0, Math.min(1, k)), ease = (k) => k * k * (3 - 2 * k);
// dark side, own colour, light side, mouth
const LIME = ['#3f6e12', '#a6e02c', '#e2ff86', '#26420c'], PINK = ['#7c1c5c', '#f04fae', '#ffb0dd', '#3f0a2e'], ORANGE = ['#8a3a08', '#ff9226', '#ffd38a', '#471c02'];
const ball = (g, c, x, y, r, n = 8) => poly(g, c, ...ring(n, r, .3).map((v, i) => v + (i % 2 ? y : x)));
/** A slime w wide and h high, sitting at 0,0. look: the size of its eyes, open: how far they are open. */
function goo(g, [dark, own, light, inside], w, h, t, look = 1.5, open = 1) {
  const q = (k) => Math.sin(t * 6 + k) * .03, x = w / 2;
  poly(g, dark, -x * 1.08, 0, -x * 1.04 + q(1), -h * .42, -x * .68, -h * .83 + q(2), 0, -h, x * .68, -h * .83 + q(3), x * 1.04 + q(4), -h * .42, x * 1.08, 0);
  poly(g, own, -x * .94, -.03, -x * .92 + q(1), -h * .41, -x * .6, -h * .76 + q(2), 0, -h * .92, x * .52, -h * .76, x * .68, -h * .38, x * .6, -.03);
  poly(g, light, -x * .76, -h * .48, -x * .52, -h * .72, -x * .08, -h * .83, -x * .32, -h * .58);
  for (const [u, v, r] of [[.72, .24, .07], [-.62, .18, .06], [.3, .1, .05]]) ball(g, dark, x * u, -h * v, r * Math.min(1, h), 6);
  poly(g, inside, -x * .4, -h * .3, x * .4, -h * .3, x * .24, -h * .1, -x * .24, -h * .1); poly(g, '#fff', -x * .26, -h * .3, -x * .06, -h * .3, -x * .16, -h * .2);
  place(g, 0, -h * .53, look, () => eyes(g, [0, 0], open));
}
/** What of a slime w wide and h high hurts, standing at x, up: narrower the higher. */
const body = (x, up, w, h) => [[1.06, .45], [.9, .68], [.66, .9]].map(([k, q]) => ({ x, up, w: w * k, h: h * q }));

// ---- in the pipes: a lump runs down one standing pipe, along the joining one and up the next in a single move. As it comes
// to the rim it goes over into the slime that rises there, eyes first; that one waits a moment and shoots up
const ROUTE = [0, 1, 2, 1], WAYS = .9, PEEK = .4, OUT = 1.05, SHOWN = .68, LUMP = .75, EDGE = .12; // EDGE: how deep the pale edge of a level is, which stays in sight
const girth = (tall) => .98 - clamp((tall - .6) / 2) * .16;
/** run: seconds along the joining pipe, WAYS more going down and up; high: how high over the rim it gets. */
export const shooterAt = (run, high) => (t) => {
  const move = run + WAYS, one = move + PEEK + OUT, n = Math.floor(t / one), s = t - n * one, [x, up] = MOUTHS[ROUTE[n % 4]], [from, start] = MOUTHS[ROUTE[(n + 3) % 4]];
  const at = { x, up, w: .8, h: .2, safe: true, rim: up };
  if (s < move) {
    const down = start - STAND.low, rise = up - STAND.low, long = down + Math.abs(x - from) + rise, gone = ease(s / move) * long, left = long - gone;
    const first = gone < left, near = first ? gone : left, shown = ease(clamp(1 - near / .6)), mid = first ? from : x, rim = first ? start : up;
    // the lump: `along` tiles from this standing pipe on the joining one, or `high` up in it
    const own = first ? down : rise, along = Math.max(0, near - own), side = first ? Math.sign(x - from) : Math.sign(from - x);
    return { ...at, x: mid, up: rim, rim, phase: 'move', tall: SHOWN * shown, along, side, lump: Math.max(0, own - near), big: 1 - shown * .85 };
  }
  if (s < move + PEEK) return { ...at, phase: 'peek', tall: SHOWN };
  const f = (s - move - PEEK) / OUT, tall = SHOWN + Math.sin(f * Math.PI) * Math.max(0, high - SHOWN), neck = Math.max(0, tall - .95), wide = girth(tall);
  const parts = tall < .95 ? body(x, up, wide, tall) : [...body(x, up + neck, wide, .95), ...(neck > .15 ? [{ x, up, w: .66, h: neck + .1 }] : [])];
  return { ...at, phase: 'out', tall, parts, safe: false, vy: f < .5 ? -5 : 5 };
};
/** The pipes where the lump is, wider round it by a smooth bow; 0,0 is the middle of the rim. */
function swollen(g, h, t) {
  const low = h.rim - STAND.low, n = 12, bow = (d) => (Math.abs(d) < LUMP ? Math.cos(d / LUMP * Math.PI / 2) ** 2 * h.big : 0), r = STAND.w / 2;
  if (h.along > 0) greyed(DECOR_GREY, () => {
    const q = Array.from({ length: n + 1 }, (_, i) => { const u = h.along - LUMP + i / n * LUMP * 2; return [u, .24 + bow(u - h.along) * .22]; }).filter(([u]) => u > r - .15);
    const band = (c, a, b) => poly(g, c, ...q.flatMap(([u, e]) => [h.side * u, low - e * a]), ...[...q].reverse().flatMap(([u, e]) => [h.side * u, low + e * b]));
    band(shade(RED, -.45), 1, 1); band(RED, 1, .4); band(shade(RED, .3), .64, -.32);
  });
  if (h.along >= LUMP) return;
  greyed(THINGS_GREY, () => {
    // up the standing pipe as far as under its rim, and then the rim itself
    const from = Math.max(-STAND.low, h.lump - LUMP), to = Math.min(h.rim - STAND.low - .42, h.lump + LUMP), wide = (u) => 1 + bow(Math.hypot(u - h.lump, h.along)) * .42;
    if (to > from) {
      const q = Array.from({ length: n + 1 }, (_, i) => { const u = from + (to - from) * i / n; return [low - u, r * wide(u)]; });
      const band = (c, a, b) => poly(g, c, ...q.flatMap(([y, e]) => [e * a, y]), ...[...q].reverse().flatMap(([y, e]) => [e * b, y]));
      band(shade(RED, -.45), -1, 1); band(RED, -1, .45); band(shade(RED, .3), -.71, -.4);
    }
    const k = STAND.rim / 2 * (1 + bow(low - .21 - h.lump) * .16);
    if (k > STAND.rim / 2 + .002) { poly(g, shade(RED, -.55), -k, EDGE, k, EDGE, k, .42, -k, .42); poly(g, shade(RED, .05), -k, EDGE, k * .48, EDGE, k * .48, .36, -k, .36); poly(g, shade(RED, .35), -k * .81, EDGE, -k * .55, EDGE, -k * .55, .36, -k * .81, .36); }
    mouthDrips(g, 0, h.rim, .42, t);
  });
}
export function shooter(g, h, t) {
  if (h.phase === 'move') swollen(g, h, t);
  const { tall } = h; if (tall < .02) return;
  g.save(); g.beginPath(); g.rect(-2, -4, 4, 4); g.clip();
  if (tall > .95) { // its long neck, down into the pipe
    const b = (k) => Math.sin(t * 14 + k) * .04, top = -tall + .6; poly(g, LIME[0], -.36, top, -.27 + b(0), top / 2, -.44, 0, .44, 0, .27 + b(1), top / 2, .36, top); poly(g, LIME[1], -.3, top, -.21 + b(0), top / 2, -.36, 0, .14, 0, .05 + b(1), top / 2, .14, top);
  }
  // its head, what is not yet out being cut off by the rim
  g.translate(h.phase === 'peek' ? Math.sin(t * 40) * .02 : 0, .95 - tall); goo(g, LIME, girth(tall), .95, t, 1.6, clamp((tall - .48) / .18)); g.restore();
  // its rim runs over
  const k = clamp(tall / SHOWN); for (const [x, r] of [[-.42, .13], [.05, .1], [.4, .15]]) ball(g, LIME[1], x, .02, r * k, 7);
}

// ---- round the pipe: along the top, over the end and back hanging from under it. It gathers itself and stretches
const CREEP = { w: .8, h: .62 };
/** pipe: [x, height of its upper side, width]; round: seconds once round it. */
export const creeperAt = ([left, top, wide], round) => (t) => {
  const R = THICK / 2, long = wide - THICK, bend = Math.PI * R, all = 2 * (long + bend), step = all / Math.round(all / .7), raw = t / round * all / step, n = Math.floor(raw), f = raw - n;
  const s = (n + ease(f)) * step % all, x0 = left + R, mid = top - R, off = R + CREEP.h / 2 - .01;
  const [x, a] = s < long ? [x0 + s, 0] : s < long + bend ? [x0 + long, (s - long) / R] : s < 2 * long + bend ? [x0 + long - (s - long - bend), Math.PI] : [x0, Math.PI + (s - 2 * long - bend) / R];
  const reach = Math.sin(f * Math.PI), sin = Math.sin(a), cos = Math.cos(a), cx = x + sin * off, cup = mid + cos * off, half = CREEP.w * (1 + reach * .22) / 2;
  // its middle and its two feet: along the pipe, away from it, radius
  const parts = [[0, 0, .31], [-half * .52, -.06, .23], [half * .52, -.06, .23], [-half + .1, -.18, .13], [half - .1, -.18, .13]].map(([u, v, r]) => ({ x: cx + u * cos + v * sin, up: cup + v * cos - u * sin, r }));
  return { x: cx, up: cup, parts, a, long: reach, vx: Math.cos(a) * all / round };
};
export function creeper(g, h, t) {
  g.save(); g.rotate(h.a); g.translate(0, CREEP.h / 2); goo(g, ORANGE, CREEP.w * (1 + h.long * .22), CREEP.h * (1.06 - h.long * .16), t, 1.25); g.restore();
}

// ---- the one that parts: it shivers, pulls itself in two, and the halves hop away, wait, hop back and are one again
const PART = { hops: 2, wait: .55, shiver: .9, whole: .8, far: 1.75 };
/** hop: seconds in one hop; high: how high the halves hop. */
export const parterAt = (hop, high) => (t) => {
  const { hops, wait, shiver, whole, far } = PART, away = hops * hop, all = whole + shiver + away * 2 + wait, s = t % all, x = PARTING;
  if (s < whole + shiver) { const k = Math.max(0, (s - whole) / shiver), land = Math.max(0, 1 - s / .3); return { x, up: 0, k, land, parts: k > .35 ? [-1, 1].flatMap((q) => body(x + q * (k - .35) / .65 * .4, 0, 1.05, 1.15)) : body(x, 0, 1.4 * (1 + land * .25), 1.25 * (1 - land * .25)) }; }
  const u = s - whole - shiver, back = u > away + wait, v = u < away ? u / hop : back ? (u - away - wait) / hop : hops, n = Math.min(hops - 1, Math.floor(v)), f = u >= away && !back ? 0 : v - n;
  const gone = u >= away && !back ? 1 : (n + f) / hops, d = .42 + (far - .42) * (back ? 1 - gone : gone), up = 4 * high * f * (1 - f);
  return { x, up: 0, two: true, d, lift: up, f, parts: [-1, 1].flatMap((q) => body(x + q * d, up, .82, .85)) };
};
export function parter(g, h, t) {
  if (!h.two) {
    const x = h.k ? Math.sin(t * 46) * .035 * h.k : 0, flat = h.land * .25; g.save(); g.translate(x, 0);
    // two heads swell out of it as it is about to part
    if (h.k > .35) { const e = (h.k - .35) / .65 * .4; for (const q of [-1, 1]) { g.save(); g.translate(q * e, 0); goo(g, PINK, 1.05, 1.15, t + q, 1.6); g.restore(); } }
    else goo(g, PINK, 1.4 * (1 + flat), 1.25 * (1 - flat), t, 2.1);
    g.restore(); return;
  }
  for (const q of [-1, 1]) {
    const tall = h.lift > .02 ? Math.sin(h.f * Math.PI) * .14 : -.1 * Math.abs(Math.sin(t * 5));
    g.save(); g.translate(q * h.d, -h.lift); goo(g, PINK, .82 * (1 - tall * .6), .85 * (1 + tall), t + q, 1.4); g.restore();
  }
  if (h.d < .9) for (let i = -2; i <= 2; i++) ball(g, PINK[1], i * h.d * .3, -h.lift - .4 + Math.abs(i) * .03, .1, 7);
}
