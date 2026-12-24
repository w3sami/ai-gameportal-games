// lift-ground: what moves there, when and where, and how it looks
import { along } from '../motion.js';
import { eyes, line, place, poly, rect, shade } from '../props.js';
import { BRASS, SIDEBOARD, LOCKS, PALM, PILE, WARDROBE, TAU, disc } from '../rooms/lift-ground-plan.js';

// ---- the bags. Each sleeps until he comes near: at `wake` it opens its eyes, at
// `near` it rears up and snaps at the side he is on. Then it has its mouth full, chews
// and shuffles back, and that is the time to get by. The mind: `hit` is when the bite
// began, `side` where it goes.
const REARED = .3, SNAP = .44, SHUT = .5, BACK = .9; // seconds into the bite
const WIDE = 1.5; // the width of a bag of size 1
export const hungry = (bag, chew) => (mind, him, t) => {
  const d = him.x - bag.x, side = d < 0 ? -1 : 1, high = him.up - bag.land, level = high > -.5 && high < 1.8;
  if (mind?.side) {
    if (t - mind.hit < REARED * .6) return side === mind.side ? mind : { ...mind, side };
    if (t - mind.hit < SHUT + chew) return mind;
  }
  if (level && Math.abs(d) < bag.near) return { hit: t, side };
  return high > -bag.below && high < 1.8 && Math.abs(d) < bag.wake ? (mind && !mind.side ? mind : { seen: t }) : undefined;
};
export const biteAt = (bag, chew) => (t, mind) => {
  const side = mind?.side ?? -1, s = mind?.side ? t - mind.hit : 99, done = SHUT + chew, w = WIDE * bag.size, leap = bag.far - w / 2;
  const out = along(s, [[0, 0], [REARED, -.12], [SNAP, 1], [SHUT + chew * .45, 1], [done - .1, 0], [99, 0]]);
  const flying = s > REARED && s < SNAP, f = (s - REARED) / (SNAP - REARED);
  const drop = along(s, [[0, 0], [REARED, 0], [SNAP, 1], [done - .4, 1], [done - .1, 0], [99, 0]]);
  const x = bag.x + side * out * leap, up = bag.up + (bag.land - bag.up) * drop + (flying ? Math.sin(f * Math.PI) * .3 : 0);
  return {
    x, up, x0: x, up0: up, w, h: 1.25 * bag.size,
    side, s, bag, out, asleep: !mind, chewing: s > SHUT && s < done, shuffle: s > SHUT + chew * .45 && s < done,
    gape: along(s, [[0, .08], [REARED * .7, .95], [REARED, 1.05], [SNAP - .03, .9], [SHUT, 0], [99, 0]]),
    rear: along(s, [[0, 0], [REARED, 1], [SNAP, -.4], [SHUT + .1, 0], [99, 0]]),
    awake: mind ? Math.min(1, (t - (mind.seen ?? -9)) * 6) : 0,
    safe: !(s > REARED * .75 && s < SHUT + .08), vx: flying ? side * 12 : 0, vy: flying ? -3 : 0,
  };
};
const tooth = (g, x, y, way, w = .13, h = .2) => { poly(g, '#ffffff', x - w / 2, y, x + w / 2, y, x, y + way * h); poly(g, '#cdd6e4', x, y, x + w / 2, y, x, y + way * h); };
export function bag(g, s, t) {
  const c = s.bag.color, dark = shade(c, -.35), light = shade(c, .3), k = s.bag.size;
  if (s.bag.strap && Math.abs(s.out) > .05) { // tied to the trunks, or it would be long gone
    const [sx, sup] = s.bag.strap, bx = -s.side * .7, by = -.3, ax = sx - s.x0, ay = s.up0 - sup;
    g.lineJoin = 'round'; line(g, '#5a1420', .13, ax, ay, (ax + bx) / 2, Math.max(ay, by) + .12, bx, by); line(g, '#e0263a', .07, ax, ay, (ax + bx) / 2, Math.max(ay, by) + .11, bx, by);
  }
  g.scale(s.side * k, k);
  const nervous = s.awake && s.s > 50 ? Math.sin(t * 45) * .018 : 0, hop = s.shuffle ? Math.abs(Math.sin(s.s * 16)) * .1 : 0;
  g.translate(nervous, -hop); g.rotate(-s.rear * .28 + (s.shuffle ? Math.sin(s.s * 16) * .07 : 0));
  if (s.rear > 0) g.translate(-.12 * s.rear, -.12 * s.rear);
  const munch = s.chewing ? Math.abs(Math.sin(s.s * 13)) * .16 : 0, a = Math.max(s.gape, munch, s.awake && s.s > 50 ? .05 + .05 * Math.sin(t * 9) : 0), H = .5;
  // the inside: lining, a tongue with a luggage tag
  if (a > .02) {
    const tx = -.68 + Math.cos(a) * 1.32, ty = -H - Math.sin(a) * 1.32;
    poly(g, '#5a0f22', -.68, -H, tx, ty, .5, -H + .06); poly(g, '#8c1a34', -.68, -H, -.68 + Math.cos(a * .5) * .8, -H - Math.sin(a * .5) * .8, .3, -H + .06);
    if (a > .4) { const lick = Math.sin(t * 24) * .05; poly(g, '#ff7a92', -.4, -H + .04, -.2, -H - .2, .35, -H - .22 + lick, .82, -H + .02 + lick, .74, -H + .14 + lick, .3, -H - .04, 0, -H + .04); line(g, '#c93a58', .03, -.2, -H - .1, .35, -H - .12 + lick, .7, -H + .05 + lick); }
  }
  // lower half
  const half = (y, up) => {
    rect(g, dark, -.75, y, 1.5, H); poly(g, c, -.75, y, .75, y, .62, y + H - .06, -.66, y + H - .06); poly(g, light, -.75, y, .75, y, .72, y + .07, -.75, y + .07);
    for (const x of [-.45, .3]) { rect(g, '#5a2f1c', x, y, .15, H); rect(g, '#8a4e2c', x, y, .06, H); }
    for (const x of [-.75, .6]) { const e = up ? y : y + H - .16; poly(g, '#f2c14a', x, e, x + .15, e, x + .15, e + .16, x, e + .16); rect(g, '#ffe28a', x, e, .15, .04); }
  };
  half(-H, false);
  // stickers of where it has been
  place(g, -.12, -.23, 1, () => { disc(g, '#fff4d6', 0, 0, .15, 8); poly(g, '#2f9ad0', -.1, .05, 0, -.1, .1, .05); }, -.2);
  if (a > .15) for (let i = 0; i < 6; i++) tooth(g, -.42 + i * .215, -H + .02, -1);
  // the lid, hinged at the back
  g.save(); g.translate(-.72, -H); g.rotate(-a); g.translate(.72, H);
  half(-H * 2, true);
  g.lineJoin = 'round'; line(g, '#5a2f1c', .11, -.2, -1, -.16, -1.14, .16, -1.14, .2, -1); line(g, '#a8683a', .05, -.2, -1, -.16, -1.15, .16, -1.15, .2, -1);
  if (a > .15) for (let i = 0; i < 6; i++) tooth(g, -.42 + i * .215, -H - .02, 1);
  else { rect(g, '#3a1a14', -.75, -H - .025, 1.5, .05); for (const x of [-.42, .33]) { rect(g, '#f2c14a', x, -H - .1, .09, .19); rect(g, '#ffe28a', x, -H - .1, .09, .05); } }
  if (s.awake) place(g, .02, -.74, 1.7, () => eyes(g, [0, 0], s.chewing ? .45 : s.awake));
  else for (const d of [-1, 1]) line(g, '#3a1a14', .035, .02 + d * .17 - .1, -.75, .02 + d * .17, -.71, .02 + d * .17 + .1, -.75);
  g.restore();
  // the snap itself
  if (s.s > SNAP && s.s < SHUT + .16) for (let i = 0; i < 5; i++) { const b = -1.1 + i * .55, q = (s.s - SNAP) * 4; line(g, '#ffffff', .05, .85 + Math.cos(b) * (.1 + q), -H + Math.sin(b) * (.1 + q), .85 + Math.cos(b) * (.3 + q), -H + Math.sin(b) * (.3 + q)); }
}

/** A round of hops. stops: [x, up, wait, top], top being how high the hop that leaves the
 *  stop rises above the higher of its two ends. Gives where it is at time t and the stop
 *  it left, `wait` while on it and `f` 0..1 while in the air. */
function round(stops, g) {
  const legs = []; let start = 0;
  stops.forEach(([x, up, wait, top], i) => {
    const [tx, tup] = stops[(i + 1) % stops.length], peak = Math.max(up, tup) + top, v = Math.sqrt(2 * g * (peak - up)), fly = v / g + Math.sqrt(2 * (peak - tup) / g);
    legs.push({ x, up, tx, wait, v, fly, start, i }); start += wait + fly;
  });
  return (t) => {
    const at = t % start, l = legs.findLast((q) => at >= q.start), s = at - l.start, a = s - l.wait;
    if (a < 0) return { x: l.x, up: l.up, i: l.i, s, left: -a, f: 0, vx: 0, vy: 0, flying: false };
    return { x: l.x + (l.tx - l.x) * a / l.fly, up: l.up + l.v * a - g * a * a / 2, i: l.i, s, left: 0, f: a / l.fly, vx: (l.tx - l.x) / l.fly, vy: g * a - l.v, flying: true };
  };
}

// ---- the conch from the beach, which had somebody living in it: a hermit crab. It
// sleeps drawn into its shell among the souvenirs, peeps out, and goes for its walk in
// hops, snapping at every landing: along the sideboard, down on the floor and back
const TOP = SIDEBOARD[1], PAUSE = .1;
export function crabAt(high, rest) {
  const h = [PAUSE, high], at = round([[6.7, TOP, rest, high], [5.75, TOP, ...h], [4.8, TOP, PAUSE, high * .8], [3.6, 0, ...h], [2.75, 0, 1, high], [3.6, 0, PAUSE, .5], [4.8, TOP, ...h], [5.75, TOP, ...h]], 22);
  return (t) => {
    const q = at(t), still = !q.flying && (q.i === 0 || q.i === 4), peep = still ? Math.max(0, 1 - q.left / .7) : 1;
    // it looks where it is going, and turns round while it is in its shell
    return { ...q, w: 1.05, h: .95, still, out: still ? Math.max(peep, 1 - q.s / .2) : 1, warn: still ? peep : 0, way: q.i < 4 && !(q.i === 0 && still && q.s < .25) ? -1 : q.i === 4 && still && q.s < .25 ? -1 : 1, snap: q.flying ? Math.max(0, 1 - q.f * 3) : still ? 0 : 1, safe: still && q.left > .06 };
  };
}
const RED = '#e8432c', DARK = '#a3241c', PALE = '#ff8a5c';
/** A claw, its hinge at 0,0, held open by `a` radians. */
function claw(g, a) {
  g.save(); g.rotate(a * .4); poly(g, DARK, -.08, 0, .04, .13, .26, .12, .44, -.02, .24, .02, .06, -.02); g.restore();
  g.save(); g.rotate(-a * .6); poly(g, RED, -.1, .04, -.1, -.14, .08, -.24, .3, -.18, .45, -.02, .24, -.05, .06, .03); poly(g, PALE, -.1, -.14, .08, -.24, .3, -.18, .06, -.13); g.restore();
}
export function crab(g, s, t) {
  const o = s.out, stretch = s.flying ? 1 + Math.min(.1, Math.abs(s.vy) * .01) : s.still ? 1 : .88;
  g.scale(s.way, 1); g.translate(-.06 + s.warn * Math.sin(t * 55) * .02, 0); g.scale(1 / stretch, stretch);
  g.lineJoin = 'round';
  const open = s.snap > .5 ? 0 : .7 + Math.sin(t * 14) * .3;
  if (o > 0) {
    // legs, then the arm behind and its claw, raised
    for (let k = 0; k < 3; k++) { const x = -.12 + k * .17, w = s.flying ? Math.sin(t * 38 + k * 2) * .08 : 0; line(g, k % 2 ? RED : DARK, .07, x, -.16, x + .16 * o, -.25 * o, x + .2 * o + w, s.flying ? .04 : 0); }
    line(g, DARK, .1, .14, -.4, .14 + .24 * o, -.52, .14 + .3 * o, -.66); place(g, .14 + .3 * o, -.72, .8 * o, () => claw(g, open), -.9);
    // body
    poly(g, DARK, -.1, -.12, -.1, -.5, .12 + .1 * o, -.54, .12 + .26 * o, -.4, .12 + .24 * o, -.2, .12 + .1 * o, -.1); poly(g, RED, -.1, -.2, -.1, -.5, .12 + .1 * o, -.54, .12 + .26 * o, -.4, .12 + .1 * o, -.24);
  }
  // the shell: a spire behind, spikes on its back, a rosy lip
  place(g, -.1, 0, .9, () => {
    poly(g, '#c07a5c', .2, -.02, -.3, -.02, -.5, -.2, -.62, -.52, -.36, -.56, -.2, -.76, .04, -.78, .22, -.6);
    poly(g, '#ffd9b0', -.5, -.2, -.62, -.52, -.36, -.56, -.2, -.76, .04, -.78, .1, -.58, -.12, -.34, -.34, -.16); poly(g, '#fff3dc', -.36, -.56, -.2, -.76, .04, -.78, .06, -.66, -.16, -.6);
    for (const [x, y] of [[-.4, -.55], [-.2, -.75], [.02, -.78]]) poly(g, '#fff3dc', x - .08, y + .05, x - .05, y - .13, x + .09, y);
    line(g, '#d9936c', .035, -.58, -.44, -.36, -.4, -.22, -.52); line(g, '#d9936c', .035, -.46, -.24, -.2, -.24, -.02, -.44, .02, -.62);
    poly(g, '#ff8fa0', .22, -.6, .08, -.5, .02, -.26, .1, -.04, .22, -.02, .16, -.2, .16, -.42);
    if (o <= .3) poly(g, '#7a2f3c', .2, -.52, .12, -.4, .1, -.2, .2, -.08, .18, -.24);
  });
  // the arm in front with the big claw
  if (o > 0) { line(g, RED, .11, .14, -.22, .14 + .2 * o, -.16, .14 + .32 * o, -.22); place(g, .14 + .36 * o, -.23, 1.1 * o, () => claw(g, open), s.flying ? -.3 : -.05); }
  // eyes on stalks
  if (o > .15) { const x = .16, y = -.62 - .2 * o; for (const d of [-1, 1]) line(g, d < 0 ? RED : DARK, .06, x + d * .13, y, x + d * .06, -.46); place(g, x, y, 1.35, () => eyes(g, [0, 0], Math.min(1, o * 1.4))); }
  // the snap
  if (s.snap > .3) for (const a of [-.7, -.1, .5]) line(g, '#ffffff', .045, 1.02 + Math.cos(a) * .06, -.25 + Math.sin(a) * .06, 1.02 + Math.cos(a) * .22, -.25 + Math.sin(a) * .22);
}

// ---- the coconut: jumps off the palm and has to bounce its way home the same way
// that he climbs: floor, the pile of trunks, the wardrobe trunk, the palm
export const NUT = .44;
export function nutAt(rest) {
  const at = round([[12.55, PALM[1], rest, 1.1], [13.95, 0, .08, 1.1], [15.35, PILE[1], .08, 1.2], [15.65, WARDROBE[1], .08, 1], [13.6, PALM[1], .08, .6]], 24);
  return (t) => { const q = at(t), still = !q.flying && q.i === 0; return { ...q, foot: q.up, up: q.up + NUT, r: NUT, still, warn: still ? Math.max(0, 1 - q.left / .8) : 0, safe: still && q.left > .06, turn: q.flying ? q.f * TAU * (q.vx < 0 ? -1 : 1) * (q.i ? 1 : 2) : 0 }; };
}
export function nut(g, s, t) {
  const squash = s.still ? 1 - s.warn * .12 * (1 + Math.sin(t * 40) * .4) : s.flying ? 1 : .74;
  if (s.flying) for (const [k, o] of [[.05, '66'], [.09, '38']]) disc(g, '#e8c08a' + o, -s.vx * k, -s.vy * k * .6, NUT * (1 - k * 3), 9);
  if (!s.flying && !s.still) for (const d of [-1, 1]) poly(g, '#ffffffaa', d * .4, NUT, d * .8, NUT - .2, d * .7, NUT);
  g.translate(s.warn * Math.sin(t * 55) * .03, NUT * (1 - squash)); g.scale(2 - squash, squash);
  place(g, 0, 0, 1, () => {
    disc(g, '#4a2410', 0, 0, NUT + .02, 9, .3); poly(g, '#8f4a20', -.42, .05, -.34, -.27, -.05, -.43, .26, -.34, .12, .1, -.18, .3); poly(g, '#c4733a', -.34, -.2, -.05, -.4, .14, -.33, -.06, -.1, -.28, 0);
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + .4; line(g, '#e0a060', .03, Math.cos(a) * .3, Math.sin(a) * .3, Math.cos(a + .25) * .5, Math.sin(a + .25) * .5); }
    poly(g, '#7ee04a', -.05, -.38, -.22, -.62, .02, -.52, .2, -.66, .12, -.38);
  }, s.turn);
  const open = s.still ? s.warn : 1;
  if (open > 0) place(g, 0, -.02, 1.5, () => eyes(g, [0, 0], Math.min(1, open * 1.6)));
}

// ---- the key: turns in one lock, shoots across the room into the other. It goes
// over whoever crouches on what is under it
const LONG = .62, FLY = .85, WARN = .8; // from its middle to its teeth
export const keyAt = (rest) => (t) => {
  const half = rest + FLY, n = Math.floor(t / half), s = t - n * half, way = n % 2 ? 1 : -1, [a, b] = way < 0 ? [LOCKS[1], LOCKS[0]] : LOCKS;
  const from = a[0] + way * LONG, to = b[0] - way * LONG, f = Math.max(0, (s - rest) / FLY), go = f * f * (1.7 - .7 * f);
  // it came with its teeth first, so it has to turn round before it leaves
  const face = along(s, [[0, -way], [rest - WARN - .3, -way], [rest - WARN, way], [99, way]]), out = Math.sin(Math.min(1, Math.max(0, (s - (rest - WARN - .3)) / .3)) * Math.PI) * .2;
  return { x: s < rest ? from + way * out : from + (to - from) * go, up: a[1], w: 1.2, h: .28, way, face, f, s, warn: s > rest - WARN && f === 0 ? (s - rest + WARN) / WARN : 0, twist: s < rest - WARN - .3 ? Math.cos(s * 9) : 1, safe: f === 0, vx: f > 0 ? way * 8 : 0, n };
};
export function key(g, s, t) {
  if (s.f > 0) for (const [y, l] of [[-.2, .8], [0, 1.3], [.2, .8]]) line(g, '#ffffff80', .045, -s.way * .7, y, -s.way * (.7 + l), y);
  g.translate(-s.way * s.warn * .1, s.warn * Math.sin(t * 60) * .035);
  g.scale(Math.abs(s.face) < .12 ? .12 : s.face, 1);
  // drawn with its teeth to the right
  poly(g, '#a86a0a', -.05, -.09, .62, -.09, .62, .09, -.05, .09); rect(g, '#ffd24a', -.05, -.09, .67, .1);
  g.save(); g.scale(1, Math.abs(s.twist) < .15 ? .15 : s.twist); for (const [x, h] of [[.3, .22], [.46, .3]]) { rect(g, '#c98a14', x, .05, .12, h); rect(g, '#ffe28a', x, .05, .04, h); } g.restore();
  rect(g, BRASS, .02, -.13, .08, .26);
  disc(g, '#a86a0a', -.33, 0, .36, 8, .4); disc(g, '#ffc62e', -.35, -.02, .31, 8, .4); disc(g, '#ffe9a0', -.38, -.06, .2, 8, .4);
  // its tassel trails behind
  const wave = Math.sin(t * 20) * .06; line(g, '#e0263a', .05, -.64, 0, -.78, .1 + wave); poly(g, '#e0263a', -.78, .02 + wave, -1.02, .04 + wave * 2, -1.04, .26 + wave * 2, -.76, .16 + wave); poly(g, '#ff6a78', -.78, .02 + wave, -1.02, .04 + wave * 2, -1.02, .12 + wave * 2);
  const open = s.f > 0 ? 1 : s.warn; if (open > 0) place(g, -.35, .01, 1.3, () => eyes(g, [0, 0], Math.min(1, open * 1.6)));
}
