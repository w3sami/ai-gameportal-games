// lift-ground: what moves there, when and where, and how it looks
import { along } from '../motion.js';
import { eyes, line, place, poly, rect, ballRow, shade } from '../props.js';
import { BRASS, SIDEBOARD, DRIFT, PALM, PILE, WARDROBE, TAU, disc } from '../rooms/lift-ground-plan.js';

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
/** What of a bag bites: the lower half, the lid at its angle and the mouth between them. */
function jaws({ x, up, side, rear, gape, size }) {
  const R = -rear * .28, at = (u, v) => { const p = u - .12 * rear, q = v - .12 * rear; return [x + side * size * (p * Math.cos(R) - q * Math.sin(R)), up - size * (p * Math.sin(R) + q * Math.cos(R))]; };
  const lid = (u, v, a) => { const p = u + .72, q = v + .5; return at(-.72 + p * Math.cos(a) + q * Math.sin(a), -.5 - p * Math.sin(a) + q * Math.cos(a)); }, r = .25 * size;
  return [...ballRow(at(-.5, -.25), at(.5, -.25), r), ...ballRow(lid(-.5, -.75, gape), lid(.5, -.75, gape), r), ...(gape > .4 ? ballRow(at(-.4, -.6), lid(.15, -.5, gape / 2), r) : [])];
}
export const biteAt = (bag, chew) => (t, mind) => {
  const side = mind?.side ?? -1, s = mind?.side ? t - mind.hit : 99, done = SHUT + chew, w = WIDE * bag.size, leap = bag.far - w / 2;
  const out = along(s, [[0, 0], [REARED, -.12], [SNAP, 1], [SHUT + chew * .45, 1], [done - .1, 0], [99, 0]]);
  const flying = s > REARED && s < SNAP, f = (s - REARED) / (SNAP - REARED);
  const drop = along(s, [[0, 0], [REARED, 0], [SNAP, 1], [done - .4, 1], [done - .1, 0], [99, 0]]);
  const x = bag.x + side * out * leap, up = bag.up + (bag.land - bag.up) * drop + (flying ? Math.sin(f * Math.PI) * .3 : 0);
  const gape = along(s, [[0, .08], [REARED * .7, .95], [REARED, 1.05], [SNAP - .03, .9], [SHUT, 0], [99, 0]]), rear = along(s, [[0, 0], [REARED, 1], [SNAP, -.4], [SHUT + .1, 0], [99, 0]]);
  return {
    x, up, x0: x, up0: up, parts: jaws({ x, up, side, rear, gape, size: bag.size }), gape, rear,
    side, s, bag, out, asleep: !mind, chewing: s > SHUT && s < done, shuffle: s > SHUT + chew * .45 && s < done,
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
 *  it left, `wait` while on it and `f` 0..1 while in the air, `land` seconds before it lands. */
function round(stops, g) {
  const legs = []; let start = 0;
  stops.forEach(([x, up, wait, top], i) => {
    const [tx, tup] = stops[(i + 1) % stops.length], peak = Math.max(up, tup) + top, v = Math.sqrt(2 * g * (peak - up)), fly = v / g + Math.sqrt(2 * (peak - tup) / g);
    legs.push({ x, up, tx, wait, v, fly, start, i }); start += wait + fly;
  });
  return (t) => {
    const at = t % start, l = legs.findLast((q) => at >= q.start), s = at - l.start, a = s - l.wait;
    if (a < 0) return { x: l.x, up: l.up, i: l.i, s, left: -a, f: 0, vx: 0, vy: 0, flying: false };
    return { x: l.x + (l.tx - l.x) * a / l.fly, up: l.up + l.v * a - g * a * a / 2, i: l.i, s, left: 0, f: a / l.fly, vx: (l.tx - l.x) / l.fly, vy: g * a - l.v, flying: true, land: l.fly - a };
  };
}

// ---- the conch from the beach, which had somebody living in it: a hermit crab. It
// sleeps drawn into its shell among the souvenirs, peeps out, and goes for its walk in
// hops, snapping at every landing: along the sideboard, down on the floor and back
const TOP = SIDEBOARD[1], PAUSE = .1;
const CALM = 1.1; // seconds from the fire being gone to the crab going on
const crabWay = (high, rest) => { const h = [PAUSE, high]; return round([[6.7, TOP, rest, high], [5.75, TOP, ...h], [4.8, TOP, PAUSE, high * .8], [3.6, 0, ...h], [2.75, 0, 1, high], [3.6, 0, PAUSE, .5], [4.8, TOP, ...h], [5.75, TOP, ...h]], 22); };
/** The crab's own time, which stands still while it hides. Its mind is undefined until it is
 *  first scared, then { lost, hold, since } while it hides and { lost, hold, back } after:
 *  `hold` is the time it stops at, the end of the hop it was on. */
const crabTime = (m, t) => !m ? t : m.since !== undefined ? Math.min(t - m.lost, m.hold) : t < m.back + CALM ? m.hold : t - m.lost;
/** It fears a burning match that is nearer than `fear` tiles, and comes out when it has gone. */
export function crabFears(high, rest, fear) {
  const at = crabWay(high, rest);
  return (was, him, t) => {
    const c = crabTime(was, t), q = at(c), hiding = was?.since !== undefined;
    const near = him.done.has('flame') && Math.hypot(him.x - q.x, him.up - q.up) < fear + (hiding ? 1 : 0);
    if (near && !hiding) return { lost: t - c, hold: c + (q.flying ? q.land + .001 : 0), since: t };
    if (!near && hiding && c >= was.hold) return { lost: t + CALM - was.hold, hold: was.hold, back: t };
    return was;
  };
}
/** What of the crab hurts: the shell, the big claw, the eyes and the raised claw. */
const shell = ({ x, up, way, tall }) => {
  const at = (u, v) => ({ x: x + way * (u - .06) / tall, up: up + v * tall });
  return [{ ...at(-.17, 0), w: .92 / tall, h: .74 * tall }, { ...at(.64, .02), w: .7 / tall, h: .46 * tall }, { ...at(.16, .82), r: .2 }, { ...at(.5, .78), r: .18 }];
};
export function crabAt(high, rest) {
  const at = crabWay(high, rest);
  return (t, m) => {
    const q = at(crabTime(m, t)), still = !q.flying && (q.i === 0 || q.i === 4), peep = still ? Math.max(0, 1 - q.left / .7) : 1;
    // how far it is in its shell for fear: in at once, out slowly
    const hid = !m ? 0 : m.since !== undefined ? Math.min(1, (t - m.since) / .15) : Math.max(0, Math.min(1, 1.4 - (t - m.back) / CALM * 1.4));
    const afraid = m?.since !== undefined, calming = !!m && !afraid && t < m.back + CALM;
    // it looks where it is going, and turns round while it is in its shell
    const way = q.i < 4 && !(q.i === 0 && still && q.s < .25) ? -1 : q.i === 4 && still && q.s < .25 ? -1 : 1, tall = q.flying ? 1 + Math.min(.1, Math.abs(q.vy) * .01) : still || hid > 0 ? 1 : .88;
    return { ...q, parts: shell({ ...q, way, tall }), tall, still: still || hid > 0, hid, out: (still ? Math.max(peep, 1 - q.s / .2) : 1) * (1 - hid), warn: hid ? .8 : still ? peep : 0, way, snap: hid ? 0 : q.flying ? Math.max(0, 1 - q.f * 3) : still ? 0 : 1, safe: afraid || calming || (still && q.left > .06) };
  };
}
const RED = '#e8432c', DARK = '#a3241c', PALE = '#ff8a5c';
/** A claw, its hinge at 0,0, held open by `a` radians. */
function claw(g, a) {
  g.save(); g.rotate(a * .4); poly(g, DARK, -.08, 0, .04, .13, .26, .12, .44, -.02, .24, .02, .06, -.02); g.restore();
  g.save(); g.rotate(-a * .6); poly(g, RED, -.1, .04, -.1, -.14, .08, -.24, .3, -.18, .45, -.02, .24, -.05, .06, .03); poly(g, PALE, -.1, -.14, .08, -.24, .3, -.18, .06, -.13); g.restore();
}
export function crab(g, s, t) {
  const o = s.out, stretch = s.tall;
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
    // one frightened eye in the dark of a wide open shell
    if (s.hid > .8) { poly(g, '#4a1a28', .24, -.56, .06, -.46, 0, -.28, .08, -.1, .22, -.06); disc(g, '#ffffff', .12, -.32, .115, 8); disc(g, '#2a1a14', .15, -.31, .045, 6); }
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
  return (t) => { const q = at(t), still = !q.flying && q.i === 0; return { ...q, foot: q.up, up: q.up + NUT, r: NUT + .02, still, warn: still ? Math.max(0, 1 - q.left / .8) : 0, safe: still && q.left > .06, turn: q.flying ? q.f * TAU * (q.vx < 0 ? -1 : 1) * (q.i ? 1 : 2) : 0 }; };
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

// ---- the mask: the third face of the carved pole, off on its own. It drifts from side to
// side as a sine and bobs as it goes, a whole number of times a round, so that every round is
// the same. It goes over whoever crouches on what is under it
const CHIN = .45, BOBS = 5; // CHIN: from its middle down to its teeth
export const maskAt = (round, bob) => (t) => {
  const w = t * TAU / round, [a, b, up] = DRIFT, run = Math.sin(w);
  const x = (a + b) / 2 - (b - a) / 2 * Math.cos(w), mid = up + bob * Math.sin(w * BOBS), rock = Math.cos(w * BOBS), lean = Math.sin(run * .2 + rock * .06);
  return { x, up: mid - CHIN, parts: [{ x: x + lean * .19, up: mid - .2, w: .98, h: .78 }, { x: x - lean * .4, up: mid - .66, w: .66, h: .5 }], run, rock, vx: (b - a) / 2 * run * TAU / round };
};
const TEAL = '#1fb5a0', DEEP = '#0d6f68', LIGHT = '#6fe6cf', BONE = '#fff3d6';
export function mask(g, s, t) {
  g.translate(0, -CHIN);
  const fast = Math.abs(s.run), back = -Math.sign(s.run);
  if (fast > .5) for (const [y, l] of [[-.35, .5], [0, .8], [.35, .5]]) line(g, '#ffffff70', .05, back * .8, y, back * (.8 + l * fast), y);
  g.rotate(s.run * .2 + s.rock * .06);
  // raffia at its cheeks, blown back as it goes
  for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const y = -.12 + i * .2, w = Math.sin(t * 14 + i * 2) * .04; poly(g, i % 2 ? '#e0542e' : '#ff8a3c', d * .4, y - .08, d * .4, y + .1, d * .62 - s.run * .3, y + .2 + w); }
  // the jaw snaps all the way
  const open = .06 + Math.abs(Math.sin(t * 9)) * .15;
  poly(g, '#3a0f1c', -.32, .1, .32, .1, .27, .36 + open, -.27, .36 + open);
  poly(g, DEEP, -.36, .3 + open, -.26, .24 + open, .26, .24 + open, .36, .3 + open, .2, .56 + open, -.2, .56 + open); poly(g, TEAL, -.36, .3 + open, -.26, .24 + open, .08, .24 + open, .02, .56 + open, -.2, .56 + open);
  for (let i = -1; i <= 1; i++) poly(g, BONE, i * .17 - .07, .27 + open, i * .17, .15 + open, i * .17 + .07, .27 + open);
  // the face: a brow like a crest, a long nose and a row of teeth
  poly(g, DEEP, -.5, -.42, -.24, -.58, .24, -.58, .5, -.42, .44, .12, .34, .2, -.34, .2, -.44, .12); poly(g, TEAL, -.5, -.42, -.24, -.58, .1, -.58, .06, .2, -.34, .2, -.44, .12); poly(g, LIGHT, -.5, -.42, -.24, -.58, -.17, -.54, -.4, -.38, -.36, .1, -.44, .12);
  for (const [x, c] of [[-.2, '#e0542e'], [0, BONE], [.2, '#e0542e']]) poly(g, c, x - .09, -.54, x, -.72, x + .09, -.54, x, -.42);
  for (const d of [-1, 1]) poly(g, '#e0542e', d * .22, .02, d * .4, -.06, d * .37, .08, d * .22, .12);
  poly(g, LIGHT, -.05, -.3, .03, -.3, .02, .1, -.13, .1); poly(g, DEEP, .03, -.3, .07, -.3, .13, .1, .02, .1);
  for (let i = -1.5; i <= 1.5; i++) poly(g, BONE, i * .15 - .07, .16, i * .15 + .07, .16, i * .15 + .04, .28, i * .15 - .04, .28);
  place(g, 0, -.17, 1.45, () => eyes(g, [0, 0], 1));
}
