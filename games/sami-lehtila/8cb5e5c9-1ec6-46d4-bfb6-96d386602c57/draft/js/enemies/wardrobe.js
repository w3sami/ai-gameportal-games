// wardrobe: what moves there, when and where, and how it looks
import { along, pendulum } from '../motion.js';
import { ballRow, eyes, greyed, line, place, poly, rect, ring, shade, THINGS_GREY } from '../props.js';
import { AROUND, BASKET, HIGH, RIBBONS, clamp, edgeAt, smooth } from '../rooms/wardrobe-plan.js';

const TAU = Math.PI * 2;
const disc = (g, color, x, y, r, n = 14, from = 0) => poly(g, color, ...ring(n, r, from).map((v, i) => v + (i % 2 ? y : x)));

// ---- the dummies turn to look at him from afar. When he comes close they tremble,
// lean away and swing a shoulder at him. The spring
// in the foot lets them down to the floor, where they lie for a while. The mind: `seen` is
// when he was noticed, `hit` when the trembling began, `side` where it goes
const NOTICE = 4.4, STRIKE = 2.1, LOW = 2.1; // LOW: whoever is higher goes unnoticed
const FALL = .12, RISE = .9, DOWN = 1.24; // seconds, seconds, radians
/** shiver: seconds of trembling; wind: of leaning away; down: of lying on the floor. */
export const jealous = ({ x }, shiver, wind, down) => (mind, him, t) => {
  const d = him.x - x, side = d < 0 ? -1 : 1, low = him.up > -.5 && him.up < LOW;
  if (mind?.hit !== undefined) {
    if (t - mind.hit < shiver + wind) return side === mind.side ? mind : { ...mind, side };
    if (t - mind.hit < shiver + wind + FALL + down + RISE) return mind;
  }
  if (low && Math.abs(d) < STRIKE) return { hit: t, side, seen: mind?.seen ?? t };
  if (!low || Math.abs(d) > NOTICE) return undefined;
  return mind && mind.hit === undefined && mind.side === side ? mind : { seen: mind?.seen ?? t, side };
};
export const dummyAt = (d, shiver, wind, down) => (t, mind) => {
  const side = mind?.side ?? 1, since = mind?.hit === undefined ? 99 : t - mind.hit, s = since - shiver, land = wind + FALL, up = land + down;
  const swing = s > wind && s < land, rise = s - up;
  let lean = along(s, [[0, 0], [wind * .75, -.36], [wind, -.4], [land, DOWN], [land + .1, DOWN - .13], [land + .2, DOWN], [up, DOWN], [up + .3, -.22], [up + .5, .14], [up + .7, -.07], [up + RISE, 0], [100, 0]]) * side;
  // it trembles harder and harder until it swings
  const tremble = s < wind ? .35 + .65 * clamp(since / shiver) : 0;
  lean += Math.sin(t * 52) * .055 * tremble;
  const awake = mind ? clamp((t - mind.seen) * 6) : 0, fat = d.stout ? .43 : .46;
  const at = (u, v) => [d.x + u * Math.cos(lean) + v * Math.sin(lean), .15 + v * Math.cos(lean) - u * Math.sin(lean)], ball = (u, v, r) => { const [x, up] = at(u, v); return { x, up, r }; };
  return {
    ...d, x: d.x, up: 0, lean, side, swing, awake, tremble, wind: s < wind ? clamp(s / wind) : 0, hurt: s - land, lying: s > land && rise < 0, safe: !(s > wind && s < land + .08), look: awake * side,
    vx: swing ? side * 14 : 0, vy: swing ? 9 : 0,
    // the body, the two shoulders, of which the one that strikes is swollen, and the knob of the neck
    parts: [...(d.stout ? [-.2, .2] : [0]).flatMap((u) => ballRow(at(u, .85 + fat), at(u, d.tall + .16 - fat), fat)), ...(d.stout ? [] : [ball(-.27, .98, .28), ball(.27, .98, .28)]), ...[-1, 1].map((k) => ball(k * ((d.stout ? .62 : .5) + .02), d.tall - .1, swing && k === side ? .29 : .21)), ball(0, d.tall + .42, .14)],
  };
};
export function dummy(g, h, t) {
  const { lean, side, tall, stout, look, awake } = h, c = stout ? '#2f8fe0' : '#f0466e', trim = stout ? '#ffd24a' : '#ffe6c4', wood = '#d98a3a';
  if (h.swing) { g.lineWidth = .16; for (const [r, a] of [[2.5, '88'], [2, '55'], [1.5, '33']]) { g.strokeStyle = '#ffffff' + a; const a1 = lean - Math.PI / 2; g.beginPath(); g.arc(0, -.15, r, Math.min(a1, a1 - side * .9), Math.max(a1, a1 - side * .9)); g.stroke(); } }
  greyed(THINGS_GREY * (1 - awake), () => {
    if (h.tremble) { // it rattles on its foot, and the air shakes round its shoulders
      g.translate(Math.sin(t * 67) * .05 * h.tremble, -Math.abs(Math.sin(t * 41)) * .06 * h.tremble);
      for (const d of [-1, 1]) for (const k of [0, 1]) { const x = d * (.95 + k * .16) + Math.sin(lean) * 2, y = -tall + k * .1 + Math.sin(t * 45 + k) * .05; line(g, '#ffffffc0', .05, x, y - .22, x + d * .08, y, x, y + .22); }
    }
    // the foot stays where it is, and the spring in it bends with the pole
    poly(g, '#3b2a33', -.62, 0, -.5, -.16, -.2, -.26, .2, -.26, .5, -.16, .62, 0); poly(g, '#6b5060', -.62, 0, -.5, -.16, -.2, -.26, 0, -.26, -.1, 0);
    for (let i = 0; i < 4; i++) { const a = lean * (i + 1) / 5; line(g, i % 2 ? '#8c97a3' : '#e3ebf2', .07, -.17 + Math.sin(a) * i * .11, -.25 - i * .11, .17 + Math.sin(a) * i * .11, -.31 - i * .11); }
    place(g, 0, -.15, 1, () => {
      rect(g, shade(wood, -.4), -.06, -1.1, .12, .8); rect(g, wood, -.06, -1.1, .05, .8);
      const w = stout ? .62 : .5, waist = stout ? .66 : .3, hip = stout ? .58 : .52, top = -tall - .18, seam = look * .2;
      // hem, hips, waist, chest, shoulders; the lit side is the one towards the window
      poly(g, shade(c, -.2), -hip, -.85, -waist, -1.4, -w, -1.85, -w - .02, -tall, -.2, top, .2, top, w + .02, -tall, w, -1.85, waist, -1.4, hip, -.85);
      poly(g, c, -hip, -.85, -waist, -1.4, -w, -1.85, -w - .02, -tall, -.2, top, seam, top, seam + .1 * look, -1.85, seam, -1.4, seam, -.85);
      poly(g, shade(c, .3), -w, -1.85, -w - .02, -tall, -.2, top, -.1, top, -.34, -1.9);
      line(g, trim, .035, seam, top + .04, seam + .1 * look, -1.85, seam, -1.4, seam, -.85);
      for (const y of [-1.02, -1.26]) for (const k of [-.3, .22]) line(g, shade(c, -.55), .03, seam + k, y, seam + k + .1, y); // stitches
      if (stout) { for (const y of [-1.1, -1.35]) disc(g, trim, seam + .13, y, .055, 8); poly(g, '#ffffff', -.2, top, .2, top, seam * .6, -tall + .16); poly(g, '#e0263a', seam * .6 - .17, -tall - .1, seam * .6 + .17, -tall + .06, seam * .6 + .17, -tall - .1, seam * .6 - .17, -tall + .06); }
      else { rect(g, trim, -waist - .02, -1.46, waist * 2 + .04, .12); poly(g, shade(c, -.12), -hip - .1, -.66, -hip, -.95, hip, -.95, hip + .1, -.66, hip * .5, -.76, 0, -.64, -hip * .5, -.76); }
      // the wooden caps where the arms would be; the one that strikes swells
      for (const d of [-1, 1]) { const k = d === side ? 1 + .35 * h.wind + (h.swing ? .4 : 0) : 1, x = d * (w + .02); disc(g, shade(wood, -.35), x, -tall + .1, .21 * k, 10); disc(g, wood, x - .025, -tall + .075, .17 * k, 10); disc(g, '#ffce8a', x - .05, -tall + .04, .07 * k, 8); }
      // the neck and its knob
      rect(g, shade(c, -.45), -.17, top - .12, .34, .14); poly(g, shade(wood, -.35), -.17, top - .12, .17, top - .12, .06, top - .24, .11, top - .36, 0, top - .46, -.11, top - .36, -.06, top - .24); poly(g, wood, -.17, top - .12, 0, top - .12, 0, top - .46, -.11, top - .36, -.06, top - .24);
      place(g, look * .12, -tall + (stout ? .42 : .36), 2.3, () => { if (awake < .5) for (const d of [-1, 1]) line(g, '#1a1018', .025, d * .1 - .07, -.01, d * .1, .02, d * .1 + .07, -.01); eyes(g, [0, 0], h.lying ? .45 : awake); });
      if (awake > .5) line(g, '#1a1018', .06, look * .12 - .16, -tall + .82, look * .12, -tall + .76 + (h.lying ? .1 : 0), look * .12 + .16, -tall + .82);
    }, lean);
  });
  if (h.hurt > 0 && h.hurt < .45) for (let i = 0; i < 8; i++) { const k = h.hurt / .45, d = (i % 2 ? 1 : -1) * (.3 + k * (.5 + i * .1)); place(g, side * 2.1 + d, -.1 - Math.sin(k * Math.PI) * (.2 + (i % 3) * .2), 1 - k, () => poly(g, '#efe0d0', ...ring(6, .16))); }
}

// ---- the tape measure swings over the mirror. In the middle it passes too low to stand under, and over the head of one who crouches
const HOOK = { x: 10, up: 11.4, long: 4.83 };
export const tapeAt = (period, reach) => (t) => {
  const q = pendulum(t, { ...HOOK, reach, period }), v = Math.cos(t / period * TAU) * reach * TAU / period * HOOK.long;
  // only the case hurts, out to its drawn edge; the tape is soft
  return { ...q, vx: v * Math.cos(q.a), vy: -v * Math.sin(q.a), r: .55 };
};
export function tape(g, { a }, t) {
  place(g, 0, 0, 1, () => {
    const { long } = HOOK;
    rect(g, '#d99a12', -.13, -long, .26, long); rect(g, '#ffd23a', -.13, -long, .18, long);
    for (let i = 1; i * .13 < long - .4; i++) rect(g, '#2a1d14', -.13, -long + i * .13, i % 5 ? .08 : .17, i % 5 ? .022 : .04);
    // the case it winds out of, its end wagging under it
    const wag = Math.sin(t * 7) * .12; line(g, '#ffd23a', .13, .3, .3, .5, .5, .44 + wag, .72); rect(g, '#dfe6ec', .36 + wag, .68, .17, .1);
    disc(g, '#8f1230', 0, 0, .55, 14); disc(g, '#e8294d', -.03, -.03, .5, 14); poly(g, '#ff7d8f', ...ring(14, .5).slice(14, 24).map((v) => v - .03), -.12, -.12);
    disc(g, '#ffd23a', 0, .24, .13, 8); disc(g, '#8f1230', 0, .24, .06, 6);
    place(g, 0, -.08, 2.2, () => eyes(g, [0, 0], 1), a);
  }, -a);
  // the hook in the ceiling stays
}

// ---- the scissors go round the shirt in snips: open, and on they go as they shut
const SNIP = .5;
export const scissorsAt = (round) => (t) => {
  const pace = AROUND / round, k = t / SNIP % 1, far = (t - SNIP * k + SNIP * smooth((k - .35) / .5)) * pace, open = k < .35 ? smooth(k / .35) : 1 - smooth((k - .35) / .5);
  const [x, up] = edgeAt(far), [ax, aup] = edgeAt(far + .45), [bx, bup] = edgeAt(far - .45), long = Math.hypot(ax - bx, aup - bup) || 1, cx = (ax - bx) / long, cup = (aup - bup) / long;
  const turn = Math.atan2(-cup, cx), half = (d) => { const a = turn + d * (.06 + open * .5), at = (u, v) => [x + u * Math.cos(a) - v * Math.sin(a), up - u * Math.sin(a) - v * Math.cos(a)], [rx, rup] = at(-.68, .28); return [...ballRow(at(.2, -.05), at(.88, -.03), .09), { x: rx, up: rup, r: .31 }]; };
  return { x, up, open, turn, far, vx: cx * pace, vy: -cup * pace, parts: [{ x, up, r: .3 }, ...half(1), ...half(-1)] };
};
export function scissors(g, { open, turn, far, x, up }) {
  // the cut it has just made gapes behind it
  for (let i = 0; i < 9; i++) { const [ax, au] = edgeAt(far - i * .3), [bx, bu] = edgeAt(far - (i + 1) * .3); line(g, '#1c1218', .13 * (1 - i / 9), ax - x, up - au, bx - x, up - bu); }
  place(g, 0, 0, 1, () => {
    for (const d of [1, -1]) place(g, 0, 0, 1, () => {
      poly(g, d > 0 ? '#8fa6ba' : '#c8d8e6', -.1, .1, -.08, -.12, .5, -.15, 1.0, -.01, .5, .04); poly(g, '#ffffff', 0, 0, .5, -.01, 1.0, -.01, .5, .05);
      line(g, d > 0 ? '#b0182f' : '#f0304a', .16, 0, 0, -.42, .16); const o = ring(12, .24).map((v, i) => (i % 2 ? v * .85 + .28 : v * 1.15 - .68));
      line(g, d > 0 ? '#b0182f' : '#f0304a', .15, ...o, o[0], o[1], o[2], o[3]); line(g, d > 0 ? '#e0405a' : '#ff8a96', .045, ...o.slice(10, 22));
    }, d * (.06 + open * .5), 1, 0, d);
    disc(g, '#ffd24a', 0, 0, .13, 8); disc(g, '#a8701a', 0, 0, .05, 6);
  }, turn);
  place(g, 0, -.02, 1.9, () => eyes(g, [0, 0], 1));
}

// ---- the button tin shakes, throws its lid open and lets its buttons go. They roll off
// the high shelf, along the ribbons and into the basket
const SHAKE = 1, GAP = .27, R = .36, PACE = 4.2;
const COLORS = ['#ff4f5e', '#ffc928', '#2fc48d', '#3f8cff', '#c25cf0', '#ff8a2e', '#ff6fb5'];
const fallTime = (h) => Math.sqrt(h / 13);
const WAY = (() => {
  const { up, mouth, x: edge } = HIGH, low = RIBBONS.up, end = RIBBONS.x - .25, drop = fallTime(up - low), last = fallTime(low - BASKET.up + .4);
  const a = (mouth - edge + .1) / PACE, b = a + drop, touch = edge - .1 - drop * 1.6, c = b + (touch - end) / PACE;
  return { a, b, c, last, touch, end, all: c + last };
})();
/** Where a button is s seconds after it left the tin. */
function rollAt(s) {
  const { a, b, c, touch, end } = WAY;
  if (s < a) return { x: HIGH.mouth - PACE * s, up: HIGH.up + R, vx: -PACE, vy: 0 };
  if (s < b) { const f = s - a; return { x: HIGH.x - .1 - 1.6 * f, up: HIGH.up + R - 13 * f * f, vx: -1.6, vy: 26 * f }; }
  if (s < c) { const f = s - b; return { x: touch - PACE * f, up: RIBBONS.up + R + Math.abs(Math.sin(f * 9)) * .3 * Math.max(0, 1 - f / .5), vx: -PACE, vy: 0 }; }
  const f = s - c; return { x: end - .35 * smooth(f / .3), up: RIBBONS.up + R - 13 * f * f, vx: -1, vy: 26 * f };
}
export const buttonsAt = (round, count) => (t) => {
  const s = t % round - SHAKE, list = [];
  for (let i = 0; i < count; i++) { const own = s - i * GAP; if (own > 0 && own < WAY.all) list.push({ ...rollAt(own), i, r: R }); }
  return list.length ? { x: 0, up: 0, list, vx: list[0].vx, vy: list[0].vy, parts: list.map(({ x, up, r }) => ({ x, up, r })) } : { x: 0, up: 0, list, safe: true, parts: [{ x: HIGH.tin, up: HIGH.up + R, r: R }] };
};
export function button(g, { list }) {
  for (const { x, up, i } of list) {
    const c = COLORS[i % COLORS.length];
    place(g, x, -up, 1, () => {
      place(g, 0, 0, 1, () => {
        disc(g, shade(c, -.4), 0, 0, R + .02, 14); disc(g, c, 0, 0, R - .03, 14); disc(g, shade(c, -.2), 0, 0, R - .1, 14);
        for (const [u, v] of [[-.1, -.1], [.1, -.1], [-.1, .1], [.1, .1]]) disc(g, shade(c, -.7), u * 1.25, v * 1.25, .045, 6);
      }, x / R);
      poly(g, shade(c, .45), -.3, -.08, -.2, -.25, -.02, -.33, -.02, -.28, -.17, -.2, -.25, -.06);
      eyes(g, [0, 0], 1);
    });
  }
}
export const tinAt = (round, count) => (t) => {
  const s = t % round, shut = SHAKE + count * GAP + .3;
  return { x: HIGH.tin, up: HIGH.up, shake: s < SHAKE ? smooth(s / SHAKE) : 0, open: s < SHAKE - .1 ? 0 : s < shut ? smooth((s - SHAKE + .1) / .12) : 1 - smooth((s - shut) / .3) };
};
export function tin(g, { shake, open }, t) {
  g.translate(Math.sin(t * 58) * .04 * shake, -Math.abs(Math.sin(t * 33)) * .07 * shake); g.rotate(-.16 * open);
  if (open > .05) { poly(g, '#0c3f3c', -.6, -.95, .6, -.95, .5, -1.12, -.5, -1.12); COLORS.slice(0, 5).forEach((c, i) => disc(g, c, -.42 + i * .21, -.98 - (i % 2) * .07, .15, 8)); }
  poly(g, '#0f7a70', -.6, 0, -.64, -.95, .64, -.95, .6, 0); poly(g, '#19b8a4', -.6, 0, -.64, -.95, .1, -.95, 0, 0); poly(g, '#8ff2dd', -.6, 0, -.64, -.95, -.52, -.95, -.49, 0);
  rect(g, '#ffd24a', -.62, -.17, 1.23, .1); for (let i = 0; i < 5; i++) disc(g, i % 2 ? '#ff4f5e' : '#fff1d0', -.48 + i * .24, -.27, .06, 8);
  // the lid is hinged on its right edge
  place(g, .66, -.95, 1, () => { poly(g, '#d99a12', -1.34, 0, -1.3, -.2, -.04, -.2, 0, 0); poly(g, '#ffd24a', -1.34, 0, -1.3, -.2, -.6, -.2, -.64, 0); disc(g, '#ff4f5e', -.67, -.25, .1, 8); }, open * 1.15 + Math.max(0, Math.sin(t * 40)) * .06 * shake);
  place(g, -.03, -.62, 2.3, () => eyes(g, [0, 0], .35 + .65 * Math.max(shake, open)));
}
