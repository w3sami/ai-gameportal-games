// guest room: what moves there, when and where, and how it looks
import { ballRow, eyes, greyed, line, place, poly, rect, shade, THINGS_GREY } from '../props.js';
import { BED, BRASS, LEATHER, LINEN, LUGGAGE, clamp, disc, slab, smooth } from '../rooms/guest-room-plan.js';

const INK = '#1a1018', QUILT = '#e2563f';
const shut = (g, x, y, r = .09) => { for (const d of [-1, 1]) line(g, INK, .045, x + d * .14 - r, y - .02, x + d * .14, y + .04, x + d * .14 + r, y - .02); };

// ---- the bed is the clock of the room. It lies down for `rest` seconds, creaks for
// CREAK, snaps up against the board in SNAP and comes down slowly. The guest, who is
// thrown out of it, is in the air for `flight` seconds, until the bed is down again
const CREAK = .95, SNAP = .22, LOWER = 1.2;
const bedClock = (t, rest, flight) => { const s = t % (rest + CREAK + flight); return { s, creak: s < rest ? 0 : clamp((s - rest) / CREAK), out: s - rest - CREAK }; };
export const bedAt = (rest, flight) => (t) => {
  const { creak, out } = bedClock(t, rest, flight), fly = out > 0;
  const lift = !fly ? 0 : out < SNAP ? (out / SNAP) ** 1.7 : out < flight - LOWER ? 1 : 1 - smooth((out - flight + LOWER) / LOWER);
  const a = lift * Math.PI / 2, c = Math.cos(a), n = Math.sin(a), snaps = fly && out < SNAP + .05;
  // the mattress on its boards, the pillow and the foot board; d along the bed, over its upper side `high`
  const at = (d, high) => [BED.x + d * c - high * n, BED.up + d * n + high * c], parts = [...ballRow(at(.25, -.22), at(BED.w - .25, -.22), .26), ...ballRow(at(.35, .02), at(.9, .02), .22), ...ballRow(at(BED.w - .1, .2), at(BED.w - .1, 0), .13)];
  return { x: BED.x, up: BED.up, a, creak: fly ? 0 : creak, awake: fly ? clamp((flight - out) * 2) : clamp(creak * 4), since: out - SNAP, parts, safe: !snaps, vx: snaps ? -9 : 0, vy: snaps ? -13 : 0 };
};
export function bed(g, s, t) {
  const w = BED.w, jolt = s.creak * (Math.sin(t * 47) * .022 + Math.max(0, Math.sin(t * 9)) * .03);
  // the big spring at the hinge, wound up while it creaks
  const coil = .1 + s.creak * .05; for (let i = 0; i < 4; i++) line(g, i % 2 ? '#8b98a6' : '#c9d4de', .06, -.2 + i * .1, .42 - coil, -.12 + i * .1, .42 + coil);
  // it rings a little after it has hit the board
  const ring = s.since > 0 && s.since < .5 ? Math.sin(s.since * 45) * .05 * (1 - s.since * 2) : 0;
  g.save(); g.rotate(-s.a - jolt + ring);
  // the boards below, the mattress and the quilt
  slab(g, '#b9793f', 0, .26, w, .24, .05); for (let x = .4; x < w - .2; x += .55) rect(g, '#8c5426', x, .3, .05, .18);
  slab(g, LINEN, .04, 0, w - .2, .28, .06); for (let x = .3; x < 1.7; x += .22) rect(g, '#7fa8d8', x, .06, .06, .2);
  poly(g, '#ffffff', .16, .02, .12, -.2, .45, -.3, .98, -.24, 1.1, .02); poly(g, '#cfdcea', .75, .02, .84, -.26, .98, -.24, 1.1, .02);
  const n = 6, d = (w - 1.75) / n;
  for (let i = 0; i < n; i++) { const x = 1.6 + i * d, c = i % 2 ? '#ffc94a' : QUILT; poly(g, c, x, -.05, x + d, -.05, x + d, .34, x + d / 2, .42, x, .34); poly(g, shade(c, .35), x, -.05, x + d, -.05, x + d, .03, x, .03); }
  rect(g, LINEN, 1.5, -.06, .2, .36);
  // the foot board and its brass knob
  slab(g, '#b9793f', w - .17, -.32, .2, .84, .05); disc(g, BRASS, w - .07, -.4, .11, 8);
  // eyes on the edge, upright whichever way it points
  g.save(); g.translate(2.95, .2); g.rotate(s.a);
  if (s.awake) place(g, 0, 0, 2, () => eyes(g, [0, 0], s.awake)); else place(g, 0, 0, 1.7, () => shut(g, 0, 0));
  g.restore(); g.restore();
  if (s.since > 0 && s.since < .35) { const k = s.since / .35; for (let i = 0; i < 6; i++) disc(g, '#ffffffb0', (i % 2 ? .75 : -.35) * (1 + k * .7), -1 - i * .6 - k * .3, .17 * (1 - k) + .02, 7); }
}

// ---- the guest: a ghost in a nightcap, asleep under the quilt. The bed throws him out,
// and he sweeps round the room with his candle and dives back under the quilt
const WAY = [[6.9, 1.75], [10.8, 3.25], [14, 5.75], [17.5, 8.15], [14.5, 9.6], [11.3, 8.3], [6.2, 8], [8.3, 5.2], [6.9, 1.75]];
const bend = (a, b, c, d, f) => b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
const along = (f) => { const k = clamp(f) * (WAY.length - 1), i = Math.min(WAY.length - 2, Math.floor(k)), q = (n) => WAY[Math.max(0, Math.min(WAY.length - 1, n))]; return [0, 1].map((e) => bend(q(i - 1)[e], q(i)[e], q(i + 1)[e], q(i + 2)[e], k - i)); };
/** How he holds himself in flight: the way he faces, his size, how far his shirt streams behind him and his tilt. */
const poseOf = ({ f, vx, vy }) => ({ dir: vx < 0 ? -1 : 1, size: .6 + clamp((1 - f) * 9) * .4, drag: Math.min(.5, Math.abs(vx) * .05), tilt: Math.max(-.3, Math.min(.3, vy * .03)) });
export const guestAt = (rest, flight) => (t) => {
  const { creak, out } = bedClock(t, rest, flight), f = clamp(out / flight), [x, up] = along(f), [nx, nup] = along(f + .01), step = .01 * flight, home = out <= 0;
  const q = { x, up, home, creak: home ? creak : 0, f, safe: home || f > .96, vx: home ? 0 : (nx - x) / step, vy: home ? 0 : (up - nup) / step }, { dir, size, drag, tilt } = poseOf(q);
  // the shirt, its hem, the cap and the hand with the candle, turned as he is drawn
  return { ...q, parts: [[-.02, .02, .53], [-.12 - drag * .5, .4, .27], [-.02, -.62, .36], [.82, -.1, .24]].map(([u, v, r]) => ({ x: x + dir * size * (u * Math.cos(tilt) - v * Math.sin(tilt)), up: up - size * (u * Math.sin(tilt) + v * Math.cos(tilt)), r: r * size })) };
};
const MIST = '#d9ccff', DUSK = '#a493e0', PALE = '#f8f4ff';
function nightcap(g, sway) {
  poly(g, '#3f8fe0', -.42, .06, -.34, -.34, 0, -.56, .3, -.38, .42, .06); poly(g, '#ffffff', -.38, -.14, -.34, -.32, .34, -.28, .38, -.1);
  poly(g, '#3f8fe0', 0, -.56, .3, -.38, -.5 + sway, -.5 + sway * .3, -.82 + sway, -.12 + sway * .4, -.6 + sway, -.62); poly(g, '#2b6cb4', .3, -.38, -.5 + sway, -.5 + sway * .3, -.82 + sway, -.12 + sway * .4, -.42 + sway, -.4);
  slab(g, '#ffffff', -.48, 0, .96, .16, .04); disc(g, '#ffd23a', -.84 + sway, -.06 + sway * .4, .15, 8);
}
export function guest(g, s, t) {
  if (s.home) {
    // a lump that breathes, and the head on the pillow
    const breath = Math.sin(t * 2.2) * .05, shake = s.creak * Math.sin(t * 50) * .03, b = -.03;
    g.translate(shake, BED.up - 1.75 + .5);
    poly(g, shade(QUILT, -.12), -.8, b, -.55, b - .3 - breath, 0, b - .48 - breath, .6, b - .36 - breath, 1.15, b); poly(g, shade(QUILT, .15), -.8, b, -.55, b - .3 - breath, 0, b - .48 - breath, -.05, b);
    place(g, -1.55, -.5, .8, () => {
      poly(g, DUSK, -.38, .52, -.46, 0, .44, 0, .48, .34, .36, .54); poly(g, MIST, -.38, .52, -.46, 0, .2, 0, .24, .53);
      if (s.creak > .25) place(g, .04, .34, 1.5, () => eyes(g, [0, 0], clamp(s.creak * 2 - .5))); else { shut(g, .04, .3); line(g, INK, .04, -.02, .43, .1, .43); }
      nightcap(g, breath);
    }, -.14);
    // snores
    if (!s.creak) for (let i = 0; i < 3; i++) { const a = (t * .35 + i / 3) % 1; disc(g, '#ffffff70', -1.2 + Math.sin(a * 6) * .12 + a * .3, -.95 - a * 1.1, .05 + a * .08, 7); }
    return;
  }
  const { dir, size, drag, tilt } = poseOf(s), w = (i) => Math.sin(t * 8 + i * 1.8) * .08;
  for (const i of [2, 1]) { g.save(); g.globalAlpha *= .16; g.translate(-s.vx * .06 * i, -s.vy * .06 * i); disc(g, MIST, 0, 0, .56 - i * .06, 9); g.restore(); }
  g.scale(dir * size, size); g.rotate(tilt);
  // the nightshirt streams behind him
  poly(g, DUSK, -.5, -.4, .3, -.5, .52, 0, .46, .5, .2 - drag * .4, .42 + w(0), -.02 - drag, .78 + w(1), -.24 - drag, .5 + w(2), -.52 - drag * 1.3, .74 + w(3), -.56, .2);
  poly(g, MIST, -.5, -.4, .1, -.5, .3, 0, .2, .4, -.02 - drag, .7 + w(1), -.24 - drag, .44 + w(2), -.5 - drag * 1.3, .68 + w(3), -.56, .2); poly(g, PALE, -.5, -.4, .1, -.5, -.06, -.14, -.42, .02);
  // buttons, a howl, and the arm with the candle held out in front
  for (const y of [.28, .46]) disc(g, '#6d57b8', .24, y, .045, 6);
  poly(g, '#3a2a70', -.02, .06, .3, .04, .26, .24 + w(4), .04, .24 + w(4));
  line(g, DUSK, .19, .36, .2, .74, .1); disc(g, PALE, .78, .08, .13, 8);
  poly(g, BRASS, .6, -.02, 1.06, -.02, .96, .08, .7, .08); rect(g, '#fff6e0', .77, -.32, .13, .3);
  const lean = -Math.min(.2, Math.abs(s.vx) * .02); poly(g, '#ff8a1e', .73, -.36, .83 + lean, -.72 + w(5), .94, -.36); poly(g, '#ffe37a', .78, -.36, .83 + lean * .6, -.56, .89, -.36);
  place(g, .13, -.14, 1.7, () => eyes(g, [0, 0], 1));
  place(g, -.06, -.42, 1, () => nightcap(g, -drag * .6 + w(1)), -.12);
}

// ---- the travelling alarm clock. It winds itself up at one end of the floor, rings, and
// runs to the other, fast at first and slower as the spring gives out
const PAUSE = 1.9, RINGS = .95, ENDS = [2.9, 17.2], hopOf = (go) => Math.abs(Math.sin(go * 46)) * .1;
export const alarmAt = (run) => (t) => {
  const half = PAUSE + run, s = t % (half * 2), back = s >= half, u = s % half, from = ENDS[back ? 1 : 0], to = ENDS[back ? 0 : 1], f = clamp((u - PAUSE) / run);
  const go = 1 - (1 - f) ** 1.7, runs = u >= PAUSE, speed = runs ? (to - from) * 1.7 * (1 - f) ** .7 / run : 0;
  const x = from + (to - from) * go, mid = .58 + hopOf(go), parts = [{ x, up: mid, r: .46 }, ...[-1, 1].map((d) => ({ x: x + d * .24, up: mid + .44, r: .17 }))];
  return { x, up: .52, parts, dir: back ? -1 : 1, safe: !runs, runs, ring: runs ? 1 : clamp((u - PAUSE + RINGS) / RINGS), wind: runs ? 0 : clamp(u / (PAUSE - RINGS)), go, vx: speed, vy: 0 };
};
export function alarm(g, s, t) {
  const ringing = !s.runs && s.ring > 0, pace = s.go * 46, hop = s.runs ? hopOf(s.go) : ringing ? Math.abs(Math.sin(t * 30)) * .09 * s.ring : 0;
  g.scale(s.dir, 1);
  // two thin legs in boots
  for (const d of [0, 1]) { const k = s.runs ? Math.sin(pace + d * Math.PI) : 0, x = -.12 + d * .24, fx = x + k * .28, fy = .5 - (s.runs ? Math.max(0, Math.cos(pace + d * Math.PI)) * .16 : 0); line(g, INK, .06, x, .3 - hop, fx, fy - .06); poly(g, '#d8323f', fx - .09, fy - .1, fx + .04, fy - .1, fx + .17, fy, fx - .09, fy + .02); }
  g.translate(0, -hop - .06);
  g.rotate(s.runs ? .1 : ringing ? Math.sin(t * 60) * .09 * s.ring : 0);
  // the key in its back turns while it winds itself, and unwinds as it runs
  const key = s.runs ? -s.go * 22 : Math.floor(s.wind * 6) * 1.05; place(g, -.5, .02, 1, () => { rect(g, BRASS, -.06, -.04, .16, .08); poly(g, '#ffd97a', -.08, 0, -.17, -.17 * Math.cos(key), -.06, -.1 * Math.cos(key), -.06, .1 * Math.cos(key), -.17, .17 * Math.cos(key)); });
  // bells and the hammer between them
  for (const d of [-1, 1]) place(g, d * .22, -.4, 1, () => { poly(g, BRASS, -.19, .04, -.14, -.12, 0, -.18, .14, -.12, .19, .04); poly(g, '#ffe39a', -.19, .04, -.14, -.12, 0, -.18, -.03, .04); }, d * .35);
  const hit = s.ring > 0 ? Math.sin(t * 55) * .13 : 0; line(g, '#5a6672', .05, 0, -.34, hit, -.54); disc(g, '#5a6672', hit, -.56, .065, 6);
  // the case of red leather and the face
  disc(g, '#8f1f33', 0, 0, .46, 12); disc(g, '#e0394f', -.03, -.03, .42, 12); disc(g, '#fffaf0', 0, 0, .33, 12);
  for (let i = 0; i < 12; i += 3) { const a = i / 6 * Math.PI; rect(g, INK, Math.cos(a) * .28 - .02, Math.sin(a) * .28 - .02, .04, .04); }
  if (s.ring > 0) { place(g, .04, -.05, 1.45, () => eyes(g, [0, 0], Math.min(1, s.ring * 3))); poly(g, INK, -.1, .13, .18, .13, .13, .24, -.05, .24); for (const x of [-.03, .07]) rect(g, '#ffffff', x, .13, .06, .045); }
  else { shut(g, .04, -.04); line(g, INK, .035, -.04, .17, .1, .17); }
  if (ringing) for (const d of [-1, 1]) for (const i of [0, 1]) line(g, '#ffffffb0', .04, d * (.5 + i * .14), -.62 - i * .1, d * (.62 + i * .14), -.46 - i * .02, d * (.64 + i * .14), -.28);
}

// ---- the suitcase floats, shut for `rest` seconds, mutters with its lid for MUTTER
// and snaps at the air three times
const MUTTER = .85, BITES = 1.35, WIDE = .8, HINGE = LUGGAGE.w / 2 - .06, SEAM = .5;
export const suitcaseAt = (rest) => (t) => {
  const s = t % (rest + MUTTER + BITES), warn = clamp((s - rest) / MUTTER), b = (s - rest - MUTTER) / BITES, bites = b > 0;
  const open = bites ? Math.abs(Math.sin(b * Math.PI * 3)) ** .8 * WIDE : warn * (.05 + Math.abs(Math.sin(t * 19)) * .07), x = LUGGAGE.x + LUGGAGE.w / 2;
  // the lid that snaps; d along it from the hinge
  const at = (d) => [x + HINGE - d * Math.cos(open) + .18 * Math.sin(open), LUGGAGE.low + SEAM + d * Math.sin(open) + .18 * Math.cos(open)];
  return { x, up: LUGGAGE.low, open, warn, bites, holds: bites, safe: !bites, vx: 0, vy: bites ? -8 : 0, parts: ballRow(at(.15), at(LUGGAGE.w - .28), .23) };
};
export function suitcase(g, s, t) {
  const w = LUGGAGE.w, c = '#2fa58c', awake = s.bites ? 1 : clamp(s.warn * 4);
  g.translate(Math.sin(t * 52) * .03 * s.warn * (s.bites ? 0 : 1), 0);
  greyed(THINGS_GREY * (1 - awake), () => {
    // the dark inside with a shirt for a tongue
    if (s.open > .02) {
      const x = HINGE - (w - .12) * Math.cos(s.open), y = -SEAM - (w - .12) * Math.sin(s.open);
      poly(g, '#4a1030', HINGE, -SEAM, x, y, -w / 2 + .08, -SEAM);
      if (s.bites) { const k = s.open / WIDE, e = -w / 2 - .32 * k; poly(g, '#ff7f9c', .5, -SEAM, -.2, -SEAM - .2 * k, e + .1, -SEAM - .16 * k, e, -SEAM + .22 * k, e + .26, -SEAM + .26 * k, -.3, -SEAM); for (const d of [.2, .5, .8]) line(g, '#ffffff', .05, -d - .05, -SEAM - .16 * k, -d, -SEAM); }
    }
    slab(g, c, -w / 2, -SEAM, w, SEAM, .07);
    // straps, corners and a sticker from every journey
    for (const x of [-.62, .5]) rect(g, LEATHER, x, -SEAM, .14, SEAM);
    for (const x of [-w / 2, w / 2 - .18]) rect(g, BRASS, x, -.17, .18, .17);
    disc(g, '#ffd23a', -.18, -.24, .14, 8); poly(g, '#e2563f', .12, -.36, .4, -.32, .36, -.12, .08, -.16);
    if (s.open > .02) for (let i = 0; i < 8; i++) poly(g, '#ffffff', -w / 2 + .06 + i * .2, -SEAM, -w / 2 + .22 + i * .2, -SEAM, -w / 2 + .14 + i * .2, -SEAM - .15);
    place(g, HINGE, -SEAM, 1, () => {
      const l = w - .06; if (s.open > .02) for (let i = 0; i < 8; i++) poly(g, '#ffffff', -l + .1 + i * .2, 0, -l + .26 + i * .2, 0, -l + .18 + i * .2, .15);
      slab(g, shade(c, .12), -l, -.4, w, .4, .07); greyed(0, () => rect(g, '#fff6dc', -l, -.4, w, .09)); for (const x of [-l + .38, -l + 1.5]) rect(g, LEATHER, x, -.4, .14, .4);
      rect(g, BRASS, -l, -.4, .18, .15); rect(g, BRASS, w - l - .18, -.4, .18, .15);
      if (awake) place(g, -l / 2 - .02, -.2, 1.9, () => eyes(g, [0, 0], awake)); else place(g, -l / 2 - .02, -.2, 1.5, () => shut(g, 0, 0));
    }, s.open);
  });
}
