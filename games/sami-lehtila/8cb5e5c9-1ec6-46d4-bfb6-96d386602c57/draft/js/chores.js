// What Viljo does on his way in the race at the end (race.js), so that his wife finds a man as clean as the house: he brushes his teeth, puts on a suit,
// goes to the toilet, sprays his armpits, combs his hair and gets a new goldfish. A room's chore begins by itself once he has called his wife at the door he leaves by and those who
// live there are gone. The clock of the race runs through `eats` seconds meanwhile, which is far more than the chore takes. world.race.done: those that are done, by room or `id`.
import { FLOORS, ROOM, ROOM_LIST } from './house.js';
import { ITEM_DRAW } from './registry.js';
import { drawHero } from './hero.js';
import { sparkle } from './clean.js';
import { heart } from './wife.js';
import { can } from './enemies/upstairs-toilet.js';
import { emit } from './events.js';
import { THINGS_GREY, greyed, line, place, poly, rect, ring, rnd, shade } from './paint.js';

const clamp = (k) => Math.max(0, Math.min(1, k)), smooth = (k) => { const c = clamp(k); return c * c * (3 - 2 * c); }, mix = (a, b, k) => a + (b - a) * k, part = (a, from, to) => clamp((a - from) / (to - from));
const disc = (g, c, x, y, r, n = 9) => poly(g, c, ...ring(n, r, .3).map((v, i) => v + (i % 2 ? y : x)));
const room = (file) => { const r = ROOM_LIST.find((q) => q.file === file); return { x: r.x, y: r.y + r.h }; };
const HOP = .5, PACE = 7.5; // seconds a hop on or off the furniture takes; tiles a second on his way to the place

// ---- the places, in the house's tiles: x, and how far up he stands
const SINK = { x: 194.5, up: 2.7 }, CLOSET = { x: 190, w: 1.5, high: 3.7 }, BIN = { x: 192, up: .8 }, CURTAIN = { x: 170, half: 2.05, top: 7.2, low: .92 }, RIM = { x: 163.25, up: 2.4 }, CAN = { name: 'upstairs-toilet/ilmanraikastin', x: 164.25, up: 4.9 }, STAND = { x: 144.4, up: 2.5 }, CHEST = { x: 130, up: 2.5 };

/** Of each: `at` the place, `long` seconds it takes there, `eats` seconds of the clock, `past`: where it begins in the only room that he goes through eastwards, `id`: its name, the room's own unless the room
 *  has two, which follow each other. */
export const CHORES = [
  { room: 'east-bathroom', at: SINK.x, long: 13, eats: 180, past: 194, make: teeth },
  { room: 'wardrobe', at: CLOSET.x - 1.3, long: 12, eats: 270, make: suit },
  { room: 'upstairs-toilet', at: CURTAIN.x - 4.1, long: 16.6, eats: 300, make: toilet },
  { id: 'armpits', room: 'upstairs-toilet', at: RIM.x, long: 13, eats: 40, make: armpits },
  { room: 'bathroom', at: STAND.x, long: 12, eats: 80, make: hair },
  { room: 'bedroom', at: CHEST.x + 1.15, long: 12.1, eats: 140, make: goldfish },
];
/** Seconds of the clock that all of them take. */
export const EATEN = CHORES.reduce((sum, c) => sum + c.eats, 0);
/** Is he in his suit, is his hair combed, and is there a new fish in the bedroom? All stay for the end of the game (home.js). */
export const isDressed = (world) => world.finale === 'home' || !!world.race?.done.wardrobe;
export const isCombed = (world) => world.finale === 'home' || !!(world.race?.done.bathroom || world.race?.combed);
export const hasFish = (world) => world.finale === 'home' || !!world.race?.done.bedroom;

const nameOf = (c) => c.id ?? c.room;
const AFTER = .4; // seconds from his shout
/** The chore that begins now, or undefined. */
export function choreAt(p, world, t) {
  const q = world.race; if (world.finale !== 'race' || q.fixed || !p.ground || p.ladder || p.behind || p.rope || (q.shout !== null && t - q.shout < AFTER)) return undefined;
  return CHORES.find((c) => { const r = room(c.room); return !q.done[nameOf(c)] && q.said[c.room] && p.y <= r.y + .1 && p.y > r.y - 11 && (c.past ? p.x > c.past && p.x < r.x + ROOM + 5 : p.x > r.x - 8 && p.x < r.x + ROOM); });
}

/** The chore as a scene. `figure`: his looks (render.js, hero) */
export function createChore(c, { player: p, world, figure }) {
  const q = world.race, floor = room(c.room).y, x0 = p.x, y0 = p.y, walk = Math.abs(c.at - x0) / PACE + .15, all = walk + c.long, left = q.left;
  let from = null, last = -1, now = 0, over = false; const its = c.make(p, floor), past = (at) => last < at && now >= at;
  /** Puts him at x, y; his speed tells his legs what to do. */
  const put = (x, y, dt, ground = true, vy = 0) => { const vx = dt > 0 ? (x - p.x) / dt : 0; Object.assign(p, { x, y, vx: Math.abs(vx) > 14 ? 0 : vx, vy, ground }); if (Math.abs(p.vx) > .3) p.face = Math.sign(p.vx); };
  /** A hop from a place to another, at..at + HOP. */
  const hop = (a, at, [xa, ya], [xb, yb], dt) => { const k = part(a, at, at + HOP); if (a < at || k >= 1) return false; put(mix(xa, xb, k), mix(ya, yb, k) - 4 * .7 * k * (1 - k), dt, false, k < .5 ? -6 : 5); return true; };
  const tell = (what, more = {}) => emit(what, { x: p.x, y: p.y, ...more });
  return {
    id: nameOf(c), lead: walk, on: false, paints: true, tune: undefined, // lead: seconds before he is at the place
    step(t) {
      if (over) return true; from ??= t; const b = t - from, dt = Math.max(0, Math.min(.05, b - walk - now)); now = b - walk; q.left = Math.max(0, left - c.eats * smooth(b / (all - .5)));
      p.shouts = false; p.arms = undefined;
      if (now < 0) { const k = clamp(b / Math.max(1e-3, walk - .15)); put(mix(x0, c.at, k), mix(y0, floor, clamp(k * 2.5)), Math.max(1 / 240, Math.min(.05, t - (this.t ?? t - 1 / 60)))); } else its.step({ a: now, dt, put, hop, past, tell, floor });
      if (its.combed?.(now)) q.combed = true;
      this.t = t; last = now; return now >= c.long;
    },
    /** Passed: `end` takes the whole of `eats` from the clock. */
    skip() { return over = true; },
    /** The actor of the room that he has in his hand now, `file/label`, or null. */
    get holds() { return its.holds?.(now) ?? null; },
    end() { its.end?.(); Object.assign(p, { x: c.at, y: floor, vx: 0, vy: 0, ground: true, arms: undefined, sitting: undefined, showing: false, reaching: false, dance: null }); q.done[nameOf(c)] = true; q.left = Math.max(0, left - c.eats); q.x = p.x; },
    /** Nearer to him. */
    near(o, t) { const b = t - (from ?? t), k = smooth(b / .9) * (1 - smooth((b - all + .7) / .7)); return { ...o, x: mix(o.x, c.at + (its.aside ?? 0), k), y: mix(o.y, floor - (its.high ?? 2.6), k), scale: o.scale * mix(1, 1.55, k) }; },
    draw(g, W, H, t, cam) {
      const S = cam.scale, X = (x) => (x - cam.x) * S + W / 2, Y = (y) => (y - cam.y) * S + H / 2, a = now, at = (x, y, fn, turn = 0, size = 1) => place(g, X(x), Y(y), S * size, fn, turn);
      const him = (more) => { const hand = drawHero(g, X(p.x), Y(p.y), S, { ...p, boots: world.items.has('boots'), suit: isDressed(world), combed: isCombed(world), ...more }, t, figure); return [p.x + hand[0], p.y + hand[1]]; };
      its.draw({ g, a, t, X, Y, S, at, him, floor });
    },
  };
}

// ---- 1: his teeth, on the washstand by the sink
function teeth(p) {
  const T = { up: .1, brush: 1.2, rinse: 9, spit: 10.4, smile: 11, down: 12.4 }, brushes = (a) => a > T.brush && a < T.rinse;
  const NECK = [.02, -1.17], LIPS = [.185, -.07]; // from his feet as he stands, and from the neck
  /** His lips, in tiles from his feet, by how his head and his back are now. */
  const lips = () => { const { head = 0, lean = 0 } = p.arms ?? {}, k = head + lean * .5; return [NECK[0] + Math.sin(lean) * .5 + LIPS[0] * Math.cos(k) - LIPS[1] * Math.sin(k), NECK[1] + (1 - Math.cos(lean)) * .5 + LIPS[0] * Math.sin(k) + LIPS[1] * Math.cos(k)]; };
  /** The angles that take his front fist to x, y from his feet, the elbow down. */
  const fistAt = (x, y) => { const u = x - NECK[0] - .01, v = y - NECK[1] - .09, d = Math.min(.55, Math.hypot(u, v)), to = Math.atan2(u, v), one = .197, two = .363, armF = to - Math.acos(Math.max(-1, Math.min(1, (d * d + one * one - two * two) / (2 * d * one)))); return { armF, foreF: Math.atan2(u - Math.sin(armF) * one, v - Math.cos(armF) * one) }; };
  return {
    high: 3.6,
    step({ a, dt, put, hop, past, tell, floor }) {
      const top = floor - SINK.up;
      if (!hop(a, T.up, [SINK.x, floor], [SINK.x, top], dt) && !hop(a, T.down, [SINK.x, top], [SINK.x, floor], dt)) put(SINK.x, a < T.up || a > T.down ? floor : top, dt);
      p.face = 1; const rub = Math.sin(a * 24) * (a % 2.6 < 2.1 ? 1 : 0); // now and then he stops to change the side
      if (brushes(a)) { p.arms = { armB: -.55, foreB: .9, head: mix(.06, -.14, smooth(.5 + Math.sin(a / 2.6 * Math.PI) * 3)) }; const [x, y] = lips(); Object.assign(p.arms, fistAt(x + .235 + rub * .045, y + .05)); } else if (a > T.rinse && a < T.spit) p.arms = { armF: -.4, foreF: .8, armB: -.55, foreB: .9, head: -.75 + Math.sin(a * 30) * .04, lean: -.12 };
      else if (a > T.spit && a < T.spit + .45) p.arms = { head: .5, lean: .6, armF: .9, foreF: 1.2 }; else if (a > T.smile && a < T.down) p.arms = { armF: -.6, foreF: .9, armB: -.6, foreB: .9, head: -.12 };
      if (past(T.up) || past(T.down)) tell('jump'); if (past(T.up + HOP) || past(T.down + HOP)) tell('land', { speed: 6 }); if (past(T.brush)) tell('take', { id: 'brush' }); if (past(T.spit + .1)) tell('splash'); if (past(T.smile + .2)) tell('life');
    },
    draw({ g, a, t, X, Y, S, at, him }) {
      const [hx, hy] = him(), [lx, ly] = lips(), mouth = [p.x + lx, p.y + ly];
      // the brush lies in his fist and its head is in his mouth: what is behind the lips is not drawn
      if (brushes(a)) at(hx, hy, () => { const u = mouth[0] - hx, v = mouth[1] - hy, l = Math.min(.3, Math.hypot(u, v)); g.rotate(Math.atan2(-v, -u)); rect(g, '#ff5d8f', -l, -.02, l + .1, .04); rect(g, '#ffffff', -l, -.065, Math.max(0, l - .15), .05); for (let i = 0; i < 4; i++) { const f = -.065 + i * .027; poly(g, i % 2 ? '#ffd0ab' : '#f4b48c', f, -.034, f + .025, -.036, f + .029, .024, f + .004, .03); } }); // his fingers go round it
      const foam = smooth(part(a, T.brush + .3, T.brush + 3)) * (a < T.spit ? 1 : 0);
      if (foam) at(...mouth, () => { for (let i = 0; i < 11; i++) disc(g, i % 3 ? '#ffffff' : '#dff3f8', (rnd(i) - .62) * .19 * foam, (rnd(i + 9) - .25) * .13 * foam + Math.sin(a * 9 + i) * .004, (.022 + rnd(i + 20) * .026) * (.4 + .6 * foam), 7); });
      // the foam that the brush works out of his mouth: flecks fly ahead and fall, drops run down from his chin
      for (let i = 0; i < 14; i++) { const long = .55 + rnd(i + 3) * .35, b = a - T.brush - .4 - rnd(i) * long, k = (b % long) / long; if (b < 0 || a - k * long > T.rinse || a > T.rinse + .6) continue; const drop = i % 3 === 0, s = k * long; disc(g, i % 2 ? '#ffffff' : '#dff3f8', X(mouth[0] + (drop ? -.03 + rnd(i + 40) * .05 : .02 + s * (.25 + rnd(i + 40) * .6))), Y(mouth[1] + (drop ? .06 + s * s * 1.6 : -s * (.5 + rnd(i + 50) * .6) + s * s * 2.2)), S * (.022 + rnd(i + 60) * .024) * (1 - k * .5), 6); }
      const s = part(a, T.spit + .08, T.spit + .5); if (s > 0 && s < 1) for (let i = 0; i < 7; i++) disc(g, '#ffffff', X(mouth[0] + .1 + s * (.75 + rnd(i) * .3)), Y(mouth[1] + .1 - Math.sin(s * Math.PI) * .2 + s * s * (.7 + rnd(i + 5) * .2)), S * .05, 6);
      const w = part(a, T.smile + .2, T.smile + .9); if (w > 0 && w < 1) sparkle(g, X(mouth[0] + .03), Y(mouth[1] + .02), S * .5 * Math.sin(w * Math.PI), 1);
    },
  };
}

// ---- 2: a suit from behind the tailor's mirror, whose middle leaf is a door
function suit(p) {
  const T = { opens: .3, in: 1.1, shuts: 1.7, robe: 4.6, out: 7, steps: 7.6, poses: 8.5, poseEnd: 10.6 }, inside = (a) => a > T.in + .45 && a < T.steps;
  const doorAt = (a) => Math.max(smooth(part(a, T.opens, T.opens + .5)) * (1 - smooth(part(a, T.shuts, T.shuts + .3))), smooth(part(a, T.out, T.out + .25)) * (1 - smooth(part(a, T.poses, T.poses + .4))));
  let dressed = false;
  return {
    aside: 1.4, high: 2.7, end() { dressed = true; },
    step({ a, dt, put, past, tell, floor }) {
      const go = smooth(part(a, T.in, T.in + .5)), back = smooth(part(a, T.steps, T.steps + .6)); put(mix(mix(CLOSET.x - 1.3, CLOSET.x, go), CLOSET.x - 1.3, back), floor - .42 * go * (1 - back), dt); dressed = a > T.robe;
      if (a < T.in || a > T.steps + .6) p.face = 1; p.reaching = a > .1 && a < T.opens + .4 ? 'ahead' : false;
      if (a > T.poses && a < T.poseEnd) p.dance = { move: 'alive', key: a < T.poses + 1 ? 'up' : 'down', at: 0, time: 1, hit: false }; else p.dance = null;
      if (past(T.opens) || past(T.out)) tell('open'); if (past(T.shuts + .25) || past(T.poses + .35)) tell('put', { id: 'suit' }); for (const b of [2.4, 3, 3.5, 4.2, 5.1, 5.6, 6.2]) if (past(b)) tell('thump'); if (past(T.robe)) tell('jump'); if (past(T.poses + .2)) tell('found');
    },
    draw({ g, a, at, him, X, Y, S, floor, t }) {
      const k = doorAt(a), shakes = a > T.shuts + .5 && a < T.out - .3 ? Math.sin(a * 46) * .035 * (.5 + .5 * Math.sin(a * 5)) : 0, w = CLOSET.w, h = CLOSET.high;
      const look = { suit: dressed };
      greyed(THINGS_GREY * .6, () => at(CLOSET.x + shakes, floor - .42, () => {
        if (k > .02) { rect(g, '#1d1620', -w / 2, -h, w, h); rect(g, '#8a6a4a', -w / 2, -h + .35, w, .07); for (const [x, c] of [[-.45, '#6a4a7c'], [.5, '#2f6f6a']]) poly(g, c, x - .16, -h + .6, x, -h + .42, x + .16, -h + .6, x + .2, -h + 2, x - .2, -h + 2); if (a < T.robe) hanger(g, 0, -h + .42); }
      }));
      if (inside(a) && k > .05 && a > T.shuts) him(look); // he is seen inside as the door opens
      if (!inside(a) && a < T.steps) him(look);
      greyed(THINGS_GREY * .6, () => at(CLOSET.x + shakes, floor - .42, () => {
        const wide = w * (1 - k * .82); // the door turns on its right edge
        g.translate(w / 2, 0); poly(g, '#8a5f33', 0, 0, 0, -h, -wide, -h - k * .12, -wide, k * .12); if (wide > .4) { poly(g, '#7fa0ae', -.1, -.12, -.1, -h + .12, -wide + .1, -h + .12, -wide + .1, -.12); poly(g, '#a9c6d0', -wide + .1, -h + .12, -wide * .4, -h + .12, -wide + .1, -h + 1.9); }
        disc(g, '#e0b04a', -wide + .16, -h / 2, .07, 7);
      }));
      if (a >= T.steps) him(look);
      // his robe comes over the top and lands in the basket; a slipper and a sock before it
      const f = (a - 2.7) / .9; if (f > 0 && f < 1) at(mix(CLOSET.x, CLOSET.x - 3, f), floor - CLOSET.high * (1 - f) - 4 * 1.1 * f * (1 - f), slipper, f * 7);
      if (a > 3.6) flungSock(at, (a - 3.6) / .9, floor); if (a > T.robe) flungRobe(at, (a - T.robe) / .9, a, floor);
      const v = a - T.poses; if (v > .1 && v < 1.6) for (let i = 0; i < 4; i++) sparkle(g, X(p.x + (rnd(i) - .5) * 1.5), Y(p.y - .3 - rnd(i + 8) * 1.5), S * .22 * Math.max(0, Math.sin((v - i * .25) * Math.PI)), 1);
    },
  };
}
/** His robe comes over the top of the closet at full length, collar first, with its belt waving behind it, and runs into the basket, where it ends as a bundle. f: 0 as it leaves, 1 as its collar lands. */
function flungRobe(at, f, a, floor) {
  const way = Array.from({ length: 41 }, (_, i) => { const u = i / 40; return [mix(CLOSET.x, BIN.x, u), floor - mix(CLOSET.high, BIN.up, u) - 4 * 1.1 * u * (1 - u)]; }), gone = [0]; // the way, and how long it is up to each point
  for (let i = 1; i < 41; i++) gone.push(gone[i - 1] + Math.hypot(way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1]));
  const end = gone[40], n = Math.min(39, Math.floor(clamp(f) * 40)), head = f < 1 ? mix(gone[n], gone[n + 1], f * 40 - n) : end + (f - 1) * 6.5;
  /** The point `back` tiles behind the collar and `off` to the side of the way, from CLOSET.x and the floor. */
  const spot = (back, off) => {
    const s = Math.max(0, Math.min(end, head - back)), i = Math.max(1, gone.findIndex((v) => v >= s)), [x0, y0] = way[i - 1], [x1, y1] = way[i], l = gone[i] - gone[i - 1], k = (s - gone[i - 1]) / l;
    const o = off * smooth((head - back) / .3) * smooth((end - head + back) / .25 + .3); return [mix(x0, x1, k) - CLOSET.x - (y1 - y0) / l * o, mix(y0, y1, k) - floor + (x1 - x0) / l * o];
  };
  const wave = (back) => Math.sin(a * 17 - back * 4.5) * .11 * back, bundle = smooth((f - .93) / .3);
  at(CLOSET.x, floor, (g) => {
    const fill = (c, ...points) => poly(g, c, ...points.map(([back, off]) => spot(back, off + wave(back))).flat());
    if (head - 1.45 < end) {
      for (const side of [-1, 1]) { const flap = side * (.42 + Math.sin(a * 21 + side) * .07); fill(side < 0 ? '#2fc4b2' : '#1f9d95', [.1, side * .1], [.2, side * .27], [.72, flap + side * .1], [.8, flap - side * .1], [.45, side * .15]); fill('#fff1c4', [.7, flap + side * .11], [.8, flap + side * .09], [.88, flap - side * .11], [.78, flap - side * .11]); } // the sleeves
      const wide = [[0, .1], [.14, .25], [.4, .22], [.65, .2], [.95, .29], [1.2, .34], [1.45, .4]];
      for (let i = 1; i < wide.length; i++) { const [b0, w0] = wide[i - 1], [b1, w1] = wide[i]; fill('#2fc4b2', [b0, -w0], [b0, .03], [b1, .03], [b1, -w1]); fill('#1f9d95', [b0, .02], [b0, w0], [b1, w1], [b1, .02]); }
      fill('#fff1c4', [0, -.11], [0, .11], [.12, .15], [.62, .03], [.62, -.03], [.12, -.15]); fill('#167a75', [.04, -.05], [.04, .05], [.42, 0]);
    }
    if (head - 2.7 < end) {
      const cord = (back) => spot(back, wave(Math.min(back, 1.4)) + Math.sin(a * 15 - back * 6) * .2 * smooth((back - .65) / .7));
      for (let b = .65; b < 2.5; b += .12) line(g, '#fff1c4', .075, ...cord(b), ...cord(b + .13)); if (head > 2.62) disc(g, '#ffd24a', ...cord(2.62), .085, 7); // the belt and its tassel
      if (head - .7 < end) line(g, '#fff1c4', .09, ...spot(.65, -.2 + wave(.65)), ...spot(.65, .2 + wave(.65)));
    }
    if (bundle > 0) { const [x, y] = [BIN.x - CLOSET.x, -BIN.up], b = (c, ...v) => poly(g, c, ...v.map((q, i) => i % 2 ? y + .12 + (q - .12) * bundle : x + q * mix(.6, 1, bundle))); b('#2fc4b2', -.42, 0, -.3, -.34, .02, -.4, .36, -.28, .44, .02, .2, .12, -.2, .12); b('#1f9d95', .02, -.4, .36, -.28, .44, .02, .2, .12, .05, -.05); b('#fff1c4', -.42, 0, -.2, .12, -.05, .12, -.3, -.05); }
  });
}
/** His slipper seen from below its side: the whole sole with its treads, and behind it the toe with its tuft. */
function slipper(g) {
  const sole = [-.38, 0, -.34, -.09, -.2, -.11, -.03, -.06, .14, -.12, .3, -.11, .39, 0, .32, .11, .14, .14, -.03, .08, -.2, .11, -.34, .09];
  poly(g, '#a94673', -.06, -.05, .02, -.24, .12, -.2, .2, -.05); poly(g, '#ff93bf', .02, -.24, .2, -.32, .35, -.23, .4, 0, .1, 0); poly(g, '#ffb8d6', .02, -.24, .2, -.32, .24, -.2, .1, -.1); // the opening, the toe and its light side
  poly(g, '#d95f94', ...sole.map((v) => v * 1.1)); poly(g, '#f0cf9a', ...sole.map((v) => v * .92));
  for (const x of [-.27, -.19, .08, .16, .24]) poly(g, '#b98a55', x - .015, -.065, x + .02, -.065, x + .02, .07, x - .015, .07);
  disc(g, '#ffffff', .11, -.3, .1, 8);
}
/** His sock comes over the top of the closet and stays hanging on the right edge of the basket: its leg inside, its foot outside. f: 0 as it leaves, 1 as it lands. */
function flungSock(at, f, floor) {
  const u = clamp(f), k = smooth((f - .88) / .22), sway = f > 1 ? Math.sin((f - 1) * 11) * .4 * Math.exp((1 - f) * 2.6) : 0;
  at(mix(CLOSET.x, BIN.x + .52, u), floor - mix(CLOSET.high, BIN.up, u) - 4 * 1.1 * u * (1 - u), (g) => sock(g, k, sway + (1 - k) * Math.sin(f * 16) * .3), -Math.PI * 2 * u, 1.3);
}
// The outline of the sock, from the cuff along its back to the heel and the toe, and along its front back to the cuff: in the air, and over an edge whose corner is at 0,0.
const SOCK = [[-.15, -.38, -.06, 0], [-.13, -.2, -.05, -.03], [-.11, -.04, .01, .02], [-.14, .08, -.02, .25], [-.06, .17, .02, .35], [.1, .16, .1, .41], [.26, .2, .19, .53], [.36, .13, .3, .53], [.34, .02, .35, .43], [.2, -.03, .28, .3], [.1, -.09, .21, .15], [.08, -.2, .14, -.1], [.08, -.29, -.12, -.19], [.09, -.4, -.27, 0]];
/** over: 0 in the air, 1 hanging over the edge; sway: how far its foot swings. */
function sock(g, over, sway) {
  const [A, B, C, D, E, F, G, H, I, J, K, L, M, N] = SOCK.map(([x, y, x1, y1]) => { const v = mix(y, y1, over); return [mix(x, x1, over) + sway * Math.max(0, v - .02), v]; });
  const to = (p, q, k) => [mix(p[0], q[0], k), mix(p[1], q[1], k)], fill = (c, ...points) => poly(g, c, ...points.flat()), red = '#d8434f';
  fill('#f4f1e8', A, B, C, D, E, F, G, H, I, J, K, L, M, N); fill('#cfc9bd', A, B, C, D, E, F, G, to(F, J, .3), to(E, K, .35), to(C, K, .3), to(B, L, .3), to(A, N, .3));
  fill(red, to(B, C, .1), to(B, C, .5), to(L, K, .4), to(L, K, .05)); if (over < .9) fill(red, A, to(A, B, .5 * (1 - over)), to(N, M, .8 * (1 - over)), N); // the cuff goes into the basket
  fill(red, to(C, D, .55), D, E, to(E, F, .35), to(D, K, .42)); fill(red, to(F, G, .6), G, H, I, to(I, J, .25)); fill('#a92f42', to(F, G, .6), G, H, to(G, I, .45));
}
function hanger(g, x, y) { line(g, '#c9d2d8', .04, x, y, x, y + .14); poly(g, '#f4efe2', x - .36, y + .34, x, y + .14, x + .36, y + .34, x + .3, y + 1.15, x - .3, y + 1.15); poly(g, '#23253a', x - .1, y + .2, x + .1, y + .2, x, y + .75); rect(g, '#2f3450', x - .22, y + 1.15, .44, 1.1); }

// ---- 3: the throne, behind a curtain. He walks up to it, draws each half before himself by hand and stays standing there; nothing of what he does behind it is seen (Sami 29.12.2026: no hop onto the pot)
function toilet(p) {
  const { x: MID, half: HALF } = CURTAIN, REACH = .56, POST = HALF - REACH, T = { flush: 12.4 }, BUSY = [4.8, 6.6, 7.3, 9.8];
  // where he is: from, to, x at the end, which way he looks, and the half that he has in his hand: -1 the left one, 1 the right one
  const WAY = [[.05, .8, MID - POST, 1], [.8, 1.1, MID - POST, -1, -1], [1.1, 1.95, MID + REACH, -1, -1], [1.95, 2.1, MID + REACH, 1], [2.1, 2.4, MID + POST, 1], [2.4, 2.65, MID + POST, 1, 1], [2.65, 3.5, MID - REACH, 1, 1], [3.5, 13.5, MID - REACH, 1],
    [13.5, 13.75, MID - REACH, 1, 1], [13.75, 14.45, MID + POST, 1, 1], [14.45, 14.75, MID + REACH, -1], [14.75, 14.95, MID + REACH, -1, -1], [14.95, 15.65, MID - POST, -1, -1], [15.65, 16.45, MID - 4.1, -1]];
  const xAt = (a) => { let x = MID - 4.1; for (const [from, to, end] of WAY) { if (a < from) break; x = mix(x, end, smooth(part(a, from, to))); } return x; };
  const doing = (a) => WAY.findLast((w) => a >= w[0]) ?? WAY[0], up = (x) => .45 * (smooth((x - MID + 3.85) / .3) + smooth((x - MID + 2.95) / .3)); // the two steps
  /** How far a half is drawn, 0..1: its edge is where his hand takes it. */
  const drawn = (a, side) => { const [shuts, opens] = side < 0 ? [WAY[2], WAY[12]] : [WAY[6], WAY[9]]; return smooth(part(a, shuts[0], shuts[1])) * (1 - smooth(part(a, opens[0], opens[1]))); };
  return {
    aside: 4, high: 3.8,
    step({ a, dt, put, past, tell, floor }) {
      const x = xAt(a), [, , , face, holds] = doing(a), pulls = holds && a < 4; put(x, floor - up(x), dt); p.face = face;
      p.arms = holds ? { armF: 1.4, foreF: 1.75, armB: -.35, foreB: .25, lean: pulls ? -.16 : .16, head: .05 } : undefined;
      if (past(9.8)) tell('splash'); // the curtain, the rest of BUSY and the flush are heard from sounds/scenes.json
    },
    draw({ g, a, t, X, Y, S, at, him, floor }) {
      const holds = doing(a)[4], busy = Math.max(0, ...BUSY.map((b) => 1 - Math.abs(a - b - .1) / .3)), flush = a > T.flush && a < T.flush + 1.2 ? 1 : 0, tall = CURTAIN.top - CURTAIN.low, FOLDS = 6, ROWS = 8;
      const hem = tall - 1.05, lag = holds ? Math.abs(xAt(a + .03) - xAt(a - .03)) / .06 * .07 * (a < 4 ? 1 : -1) : 0; // hem: how far down his hand is; the cloth above and below it comes after it
      const half = (side) => { const k = drawn(a, side); if (k <= 0 && holds !== side) return; greyed(THINGS_GREY * .45, () => at(MID + side * HALF, floor - CURTAIN.top, () => {
        const wide = HALF * k + .06, held = holds === side ? 1 : 0, edge = (q, i) => { const far = clamp(Math.abs(q - hem) / 1.6); return -side * Math.max(0, wide + held * (.1 * (1 - far) - lag * far)) * i / FOLDS + (i ? Math.sin(q * 2.2 + t * 2 + i) * .05 * clamp(k * 5) * (held ? far : 1) + (busy * .16 + flush * .07) * Math.sin(t * 38 + i * 1.7 + q * 3) * clamp(q / 2) : 0); };
        const rows = Array.from({ length: ROWS + 1 }, (_, n) => tall * n / ROWS), strip = (c, i, j, qs) => poly(g, c, ...qs.flatMap((q) => [edge(q, i), q]), ...[...qs].reverse().flatMap((q) => [edge(q, j), q]));
        strip('#7a2443', 0, FOLDS, rows); for (let i = 0; i < FOLDS; i++) strip(['#8f2c4e', '#b03a62', '#7a2443'][i % 3], i, i + 1, rows);
        strip('#d9a93c', 0, FOLDS, [tall - .16, tall - .06]);
      })); };
      // the half in his hand is behind his fingers, the other hides him
      if (holds) half(holds); him(); for (const side of [-1, 1]) if (side !== holds) half(side);
      if (drawn(a, -1) <= 0) return;
      // what is heard behind it is seen over it as puffs
      for (const b of BUSY) for (let i = 0; i < 4; i++) { const f = (a - b - i * .1) / 1.6; if (f > 0 && f < 1) { g.save(); g.globalAlpha = (1 - f) * .75; disc(g, i % 2 ? '#9ac24a' : '#b9d873', X(CURTAIN.x + (rnd(i + b) - .5) * 1.6 + Math.sin(f * 5 + i) * .2), Y(floor - 5 - f * 3), S * (.16 + f * .3), 8); g.restore(); } }
      // the paper rolls out under it, and back in as he pulls
      const roll = smooth(part(a, 8, 9.2)) * (1 - smooth(part(a, 10.8, 11.8))) * 3.4;
      if (roll > .02) { const y = floor - .03, x = CURTAIN.x + CURTAIN.half - .3; rect(g, '#f4f1ea', X(x), Y(y - .06), S * roll, S * .06); at(x + roll, y - .24, () => { disc(g, '#ffffff', 0, 0, .24, 12); disc(g, '#d9d3c6', 0, 0, .09, 8); line(g, '#d9d3c6', .03, 0, -.24, .05, -.1); }, roll * 4); }
      if (flush) for (let i = 0; i < 16; i++) { const f = ((a - T.flush) * 1.5 + rnd(i)) % 1; disc(g, i % 2 ? '#8adcff' : '#e6f8ff', X(CURTAIN.x + (rnd(i + 3) - .5) * 3.4 * (.4 + f)), Y(floor - 5.2 - Math.sin(f * Math.PI) * 2.6), S * .08, 6); }
    },
  };
}

// ---- 4: under both arms, on the rim of the basin beside the throne, with the air freshener off the shelf over it
function armpits(p) {
  const T = { up: .1, leaps: 1, takes: 1.35, one: 2, turns: 4.4, two: 4.8, sniffs: 7.4, tosses: 9.2, lands: 9.75, poses: 9.9, down: 12.2 }, LEAP = .7, HIGH = 1.6, ASIDE = .55, sprays = (a) => (a > T.one && a < T.turns - .3) || (a > T.two && a < T.sniffs - .3);
  // he leaps HIGH and ASIDE towards the can, so that his hand is on it at the top of the leap (Sami 29.12.2026)
  let seen = null; // where the can is seen: x, y, turn, size, side
  return {
    high: 3.6, holds: (a) => (a > T.takes && a < T.lands ? CAN.name : null),
    step({ a, dt, put, hop, past, tell, floor }) {
      const top = floor - RIM.up, k = part(a, T.leaps, T.leaps + LEAP);
      if (k > 0 && k < 1) put(RIM.x + ASIDE * Math.sin(k * Math.PI), top - 4 * HIGH * k * (1 - k), dt, false, k < .5 ? -6 : 5); else if (!hop(a, T.up, [RIM.x, floor], [RIM.x, top], dt) && !hop(a, T.down, [RIM.x, top], [RIM.x, floor], dt)) put(RIM.x, a < T.up || a > T.down ? floor : top, dt);
      p.face = a > T.turns && a < T.tosses - .2 ? -1 : 1; p.dance = null;
      if (a > T.leaps - .2 && a < T.leaps + LEAP) p.arms = { armF: 2.45, foreF: 2.6, armB: -.7, foreB: .2, head: -.35 }; else if (sprays(a)) p.arms = { armB: -2.7, foreB: -2.95, armF: .55, foreF: 2.35 + Math.sin(a * 7) * .2, head: .1 };
      else if (a > T.sniffs && a < T.tosses - .2) p.arms = { armB: -2.7, foreB: -2.95, armF: -.4, foreF: .8, head: a > T.sniffs + 1.1 ? -.35 : .62 + Math.sin(a * 16) * .07, lean: a > T.sniffs + 1.1 ? -.15 : 0 };
      else if (a > T.tosses - .2 && a < T.lands) p.arms = a < T.tosses ? { armF: .3, foreF: .9, lean: .15 } : { armF: 2.5, foreF: 2.6, head: -.35, lean: -.05 }; else if (a > T.poses && a < T.down - .4) p.dance = { move: 'alive', key: 'up', at: 0, time: 1, hit: false };
      if (past(T.up) || past(T.leaps) || past(T.tosses) || past(T.down)) tell('jump'); if (past(T.up + HOP) || past(T.leaps + LEAP) || past(T.down + HOP)) tell('land', { speed: 6 }); if (past(T.takes)) tell('take', { id: 'can' }); if (past(T.lands)) tell('put', { id: 'can' });
      for (const b of [T.one, T.one + .8, T.one + 1.6, T.two, T.two + .8, T.two + 1.6]) if (past(b)) tell('smoke-puff'); if (past(T.poses + .2)) tell('found');
    },
    draw({ g, a, t, X, Y, S, at, him, floor }) {
      const top = floor - RIM.up, [hx, hy] = him(), pit = [p.x - p.face * .1, p.y - .98], shelf = [CAN.x, floor - CAN.up];
      if (a > T.takes && a < T.lands) {
        const size = .6, inHand = [hx, hy + .45 * size], up = smooth((a - T.takes) / .14), back = part(a, T.tosses, T.lands); if (!back) seen = inHand;
        const [x, y] = back ? [mix(seen[0], shelf[0], back), mix(seen[1], shelf[1], back) - 4 * .75 * back * (1 - back)] : [mix(shelf[0], inHand[0], up), mix(shelf[1], inHand[1], up)], big = back ? mix(size, 1, back) : mix(1, size, up), side = sprays(a) ? -p.face : p.face;
        at(x, y, () => { g.scale(big * side, big); can(g, { shake: sprays(a) ? .25 : 0, press: sprays(a) }, t); }, back * Math.PI * 2);
      }
      for (let i = 0; i < 34; i++) { const born = i < 17 ? T.one + i * .12 : T.two + (i - 17) * .13, f = (a - born) / 2.6; if (f <= 0 || f >= 1) continue; const side = i < 17 ? 1 : -1; g.save(); g.globalAlpha = (1 - f) * .7; disc(g, ['#ee7cc6', '#ffffff', '#ffc4e6'][i % 3], X(RIM.x - side * (.15 + f * (1 + rnd(i) * 1.3))), Y(top - .95 - f * (rnd(i + 40) * 1.6 - .3)), S * (.08 + f * .34), 9); g.restore(); }
      // a fly that lived there leaves, and drops
      const f = (a - T.sniffs - .2) / 1.5; if (f > 0 && f < 1.2) { const u = clamp(f), x = pit[0] + .9 + u * 1.1 + Math.sin(u * 20) * .1 * (1 - u), y = u < .5 ? pit[1] - u * 1.2 : mix(pit[1] - .6, floor - .05, ((u - .5) * 2) ** 2); at(x, y, () => { disc(g, '#1a1d2c', 0, 0, .06, 7); for (const s of [-1, 1]) poly(g, '#dfe6eac0', 0, 0, s * .13, -.1 * (u < .5 ? Math.sin(a * 60) : 1), s * .1, .02); }, u < .5 ? 0 : Math.PI); }
      const v = part(a, T.poses + .1, T.poses + 1.2); if (v > 0 && v < 1) for (let i = 0; i < 3; i++) sparkle(g, X(p.x + (i - 1) * .7), Y(p.y - 1 - i % 2 * .6), S * .24 * Math.sin(v * Math.PI), 1);
    },
  };
}

// ---- 5: his hair, on the washstand before the mirror, where his twin does the same. It springs up again after the first strokes, lies flat after the last, and is on end once more as he lands. He turns once, to the way he goes on, and poses and hops down that way (Sami 29.12.2026)
function hair(p) {
  const T = { up: .1, strokes: [1.2, 2.5, 3.8, 5.1], admires: 6.5, turns: 7.7, poses: 8.9, down: 10.9 }, STROKE = 1, LAST = 2; // the stroke after which it stays
  /** How far the comb has gone from the brow to the neck, or null between the strokes. */
  const strokeAt = (a) => { const b = T.strokes.find((q) => a >= q && a < q + STROKE); return b === undefined ? null : smooth((a - b) / STROKE); };
  const slickAt = (a) => { const n = T.strokes.findLastIndex((q) => a >= q); if (n < 0 || a > T.down + HOP) return 0; const k = strokeAt(a); return n > LAST ? 1 : k ?? (n === LAST ? 1 : 0); };
  const combs = (a) => a > T.up + HOP + .15 && a < T.admires - .15;
  const LOOSE = T.strokes[0] + STROKE * .5, FALL = 2, LIES = .7, FADE = .6; // the first stroke takes the streamer along; seconds it falls, lies on the floor and fades there
  /** The paper streamer from his hair (hero.js, streamer) down to the floor on his left, swaying as it falls. */
  const falling = (g, a, X, Y, S, floor) => {
    const b = a - LOOSE; if (b <= 0 || b >= FALL + LIES + FADE) return;
    const k = clamp(b / FALL), y0 = floor - STAND.up - 1.68, y = mix(y0, floor - .06, k * (.45 + .55 * k)), x = STAND.x - .11 - 1.82 * smooth(k) + Math.sin(k * Math.PI * 4) * .3 * Math.sin(k * Math.PI);
    const flat = smooth(part(k, .82, 1)), turn = Math.sin(k * Math.PI * 4 + .6) * .7 * Math.sin(k * Math.PI);
    g.save(); g.globalAlpha *= 1 - smooth((b - FALL - LIES) / FADE); g.strokeStyle = '#ff5d8f'; g.lineWidth = S * mix(.03, .055, smooth(k * 2)); g.beginPath();
    for (let i = 0; i <= 14; i++) {
      const wave = Math.sin(i * 1.3 + Math.min(b, FALL) * 5) * mix(.035, .06, smooth(k * 4)), u = -i * .012 + wave, v = i * .034, c = Math.cos(turn), s = Math.sin(turn);
      g.lineTo(X(x + mix(u * c - v * s, (i - 7) * .055, flat)), Y(Math.min(floor - .02, y + mix(u * s + v * c, wave * .7, flat))));
    }
    g.stroke(); g.restore();
  };
  return {
    high: 3.9,
    step({ a, dt, put, hop, past, tell, floor }) {
      const top = floor - STAND.up; if (!hop(a, T.up, [STAND.x, floor], [STAND.x, top], dt) && !hop(a, T.down, [STAND.x, top], [STAND.x, floor], dt)) put(STAND.x, a < T.up || a > T.down ? floor : top, dt);
      p.face = a > T.turns ? -1 : 1; p.dance = null; p.slick = slickAt(a); p.comb = combs(a);
      const k = strokeAt(a); if (k !== null) p.arms = { armF: mix(2.2, 2.75, k), foreF: mix(2.95, 4.35, k), armB: -.55, foreB: .9, head: mix(.12, -.16, k), lean: mix(.06, -.05, k) }; else if (combs(a)) p.arms = { armF: 1.4, foreF: 2.7, armB: -.55, foreB: .9, head: .05 };
      else if (a > T.admires && a < T.poses) p.arms = { armF: -.6, foreF: .9, armB: -.6, foreB: .9, head: -.14 + Math.sin(a * 5) * .06, lean: .08 }; else if (a > T.poses && a < T.down - .4) p.dance = { move: 'eyes', key: 'up', at: this.poses ??= this.t, time: .7, hit: false };
      this.t = (this.t ?? 0) + dt;
      if (past(T.up) || past(T.down)) tell('jump'); if (past(T.up + HOP) || past(T.down + HOP)) tell('land', { speed: 6 }); if (past(T.up + HOP + .15)) tell('take', { id: 'comb' }); for (const b of T.strokes) if (past(b)) tell('rope-swing'); if (past(T.poses + .2)) tell('found');
    },
    combed: (a) => a > LOOSE,
    end() { p.slick = 0; p.comb = false; },
    draw({ g, a, X, Y, S, at, him, floor }) {
      const [hx, hy] = him(); falling(g, a, X, Y, S, floor); if (p.comb) at(hx, hy, () => { g.scale(p.face * .8, .8); comb(g); }, p.face * mix(.5, -1.1, strokeAt(a) ?? 0));
      for (const at0 of [T.admires + .2, T.poses + .3]) { const v = part(a, at0, at0 + 1); if (v > 0 && v < 1) for (let i = 0; i < 2; i++) sparkle(g, X(p.x + (i ? .35 : -.25) * p.face), Y(p.y - 1.75 - i * .12), S * (.34 - i * .1) * Math.sin(v * Math.PI), 1); }
    },
  };
}
/** The comb in his hand (`p.comb`), 0,0 where he holds it, its teeth down. */
export function comb(g) { rect(g, '#ff5d8f', -.42, -.09, .84, .1); rect(g, '#ff9cbb', -.42, -.09, .84, .035); for (let i = 0; i < 9; i++) rect(g, '#ff5d8f', -.4 + i * .094, 0, .045, .15); }

// ---- the clothes that fly out of the drawer, each about its middle. `w`, -1..1, is how the cloth flaps
const oddSock = (c, stripe) => (g, w) => {
  const d = w * .035, dark = shade(c, -.28);
  poly(g, c, -.13 + d, -.36, .11 + d, -.36, .11, .02, .3, .1, .36, .2, .3, .3, -.04, .3, -.14, .2, -.13, .02); poly(g, dark, -.13 + d, -.36, -.05 + d, -.36, -.05, .06, 0, .3, -.04, .3, -.14, .2, -.13, .02);
  for (const [y, k] of [[-.2, .6], [-.08, .3]]) poly(g, stripe, -.13 + d * k, y, .11 + d * k, y, .11 + d * k, y + .055, -.13 + d * k, y + .055);
  poly(g, stripe, -.14, .12, -.03, .17, -.02, .3, -.04, .3, -.14, .2); poly(g, stripe, .24, .075, .3, .1, .36, .2, .3, .3, .2, .3); // the heel and the toe
  rect(g, shade(c, .2), -.15 + d, -.42, .28, .1); for (let i = 0; i < 5; i++) line(g, dark, .012, -.105 + d + i * .047, -.41, -.105 + d + i * .047, -.33);
};
/** Boxer shorts with hearts on them. */
const boxers = (g, w) => {
  const d = w * .04, c = '#fffaf0', dark = '#d5cdc4';
  poly(g, dark, .02, -.2, .32, -.2, .42 + d, .24, .08 + d, .28, 0, .04); poly(g, c, -.32, -.2, .3, -.2, .35 + d * .8, .1, .37 + d, .22, .1 + d, .26, .02, .02, -.06 - d, .28, -.42 - d, .23);
  poly(g, dark, -.32, -.2, -.24, -.2, -.31 - d, .245, -.42 - d, .23); line(g, dark, .016, .02, -.18, .02, .02); line(g, dark, .014, -.41 - d, .19, -.06 - d, .235); line(g, dark, .014, .1 + d, .215, .37 + d, .18);
  for (const [x, y, r] of [[-.17, -.03, .06], [.17, -.04, .06], [-.26, .12, .05], [-.1, .13, .05], [.25, .11, .05]]) heart(g, x, y, r);
  rect(g, '#ff5d8f', -.33, -.28, .66, .09); rect(g, '#ff9cbb', -.33, -.28, .66, .03); disc(g, c, .02, -.12, .022, 6);
};
/** A tie with its knot still in it: the loop, the wide end and the narrow one behind it. */
const tie = (g, w) => {
  const d = w * .09, c = '#4f8fc4', dark = shade(c, -.32), gold = '#ffd24a';
  line(g, dark, .05, -.03, -.24, -.15, -.42, -.05, -.52, .09, -.5, .15, -.4, .03, -.24); poly(g, dark, -.02, -.2, .05, -.2, .13 - d, .22, .07 - d, .3, .01 - d, .22);
  poly(g, c, -.05, -.18, .05, -.18, .13 + d, .32, .02 + d * 1.2, .46, -.11 + d, .32); poly(g, shade(c, .18), -.05, -.18, -.01, -.18, -.03 + d, .38, -.11 + d, .32);
  for (const k of [.16, .42, .68]) { const y = mix(-.18, .32, k), l = mix(-.05, -.11 + d, k), r = mix(.05, .13 + d, k); poly(g, gold, l, y + .06, r, y, r + .005, y + .05, l - .005, y + .11); }
  poly(g, c, -.075, -.29, .075, -.29, .05, -.17, -.05, -.17); poly(g, shade(c, .25), -.075, -.29, -.01, -.29, -.02, -.17, -.05, -.17);
};
/** A vest of ribbed cotton, with a patch. */
const vest = (g, w) => {
  const d = w * .05, c = '#efe5d2', dark = '#cbbfa8';
  poly(g, dark, -.2, -.36, .2, -.36, .24, -.08, -.24, -.08); // its back, seen in the neck
  poly(g, c, -.24, -.4, -.14, -.4, -.11, -.22, 0, -.15, .11, -.22, .14, -.4, .24, -.4, .23, -.18, .31, -.06, .3 + d, .38, .1 + d, .41, -.1 + d, .37, -.3 + d, .4, -.31, -.06, -.23, -.18);
  for (let i = 0; i < 6; i++) { const x = -.22 + i * .09; line(g, dark, .012, x, -.04, x + d, .35); } line(g, '#d8604e', .025, -.145, -.39, -.115, -.225, 0, -.155, .115, -.225, .145, -.39);
  poly(g, '#7fa9c4', .06, .1, .21, .08, .23, .23, .08, .25); for (const [x, y] of [[.06, .13], [.075, .2], [.2, .12], [.215, .19]]) line(g, '#3b2a3f', .014, x - .025, y, x + .025, y);
};
/** Long johns with buttons, one knee darned. Their legs kick. */
const johns = (g, w) => {
  const d = w * .1, c = '#d9778a', dark = shade(c, -.25), pale = '#f3c9c4';
  poly(g, dark, 0, -.34, .22, -.34, .24, -.06, .27 - d, .42, .13 - d, .43, .03, -.02); poly(g, c, -.22, -.34, .16, -.34, .14, -.08, 0, -.02, -.1 + d, .43, -.25 + d, .42, -.25, -.06);
  rect(g, pale, -.23, -.4, .46, .08); poly(g, pale, -.255 + d, .4, -.095 + d, .41, -.105 + d, .48, -.245 + d, .47); poly(g, pale, .125 - d, .41, .275 - d, .4, .265 - d, .47, .135 - d, .48);
  for (const y of [-.27, -.18, -.09]) disc(g, '#fffaf0', -.01, y, .02, 6); const x = -.17 + d * .4; poly(g, '#7b4a78', x - .055, .1, x + .055, .09, x + .06, .2, x - .05, .21); line(g, pale, .012, x - .03, .12, x + .03, .18); line(g, pale, .012, x + .03, .12, x - .03, .18);
};
const FLUNG = [oddSock('#d8604e', '#ffd9a0'), boxers, tie, vest, oddSock('#4f9a78', '#fffaf0'), johns];

// ---- 6: a new goldfish out of the chest of drawers. He pulls out the middle drawer, which he reaches, leaps into it and dives in head first to rummage. He hops down as the first heart rises, and then stands with his arms down (Sami 29.12.2026)
function goldfish(p) {
  const T = { opens: .4, leaps: 1.1, digs: 1.75, dives: 2.7, rises: 4.7, lifts: 4.85, up: 6, puts: 7.1, stands: 7.8, feeds: 8.6, love: 10.4, down: 10.6 }, SIDE = CHEST.x + 1.15;
  const BOX = { x: CHEST.x + .4, up: .78, edge: 1.2 }, LEAP = .55; // the drawer: its middle, how far up he stands in it and where the edge of its front is
  const drawer = (a) => smooth(part(a, T.opens, T.opens + .4)) * (1 - smooth(part(a, T.up + .35, T.up + .75)));
  const dive = (a) => smooth(part(a, T.dives, T.dives + .35)) * (1 - smooth(part(a, T.rises - .3, T.rises))); // 1: he is on his head in it
  const inside = (a) => a > T.leaps + LEAP * .5 && a < T.up + HOP * .5;
  const raised = (a) => smooth(part(a, T.lifts, T.lifts + .5)), lowered = (a) => smooth(part(a, T.puts, T.stands - .1)); // the bowl over his head, and down on the chest: his arms go by these, and the bowl by his hand
  return {
    aside: -.5, high: 3.5,
    step({ a, dt, put, hop, past, tell, floor }) {
      const top = floor - CHEST.up, box = floor - BOX.up, k = part(a, T.leaps, T.leaps + LEAP);
      if (k > 0 && k < 1) put(mix(SIDE, BOX.x, k), mix(floor, box, k) - 4 * 1.15 * k * (1 - k), dt, false, k < .5 ? -6 : 5);
      else if (!hop(a, T.up, [BOX.x, box], [SIDE, top], dt) && !hop(a, T.down, [SIDE, top], [SIDE, floor], dt)) { if (a > T.leaps && a < T.up) put(BOX.x, box, dt); else put(SIDE, a < T.up || a > T.down ? floor : top, dt); }
      p.face = -1; p.showing = a > T.lifts && a < T.puts;
      const dig = Math.sin(a * 17), pull = smooth(part(a, T.opens, T.opens + .4));
      if (a > T.opens - .3 && a < T.leaps - .1) p.arms = { armF: mix(1.35, .75, pull), foreF: mix(1.45, 1.75, pull), armB: mix(1.2, .6, pull), foreB: mix(1.35, 1.65, pull), lean: mix(.3, -.12, pull), head: .15 };
      else if (a > T.digs && a < T.dives) p.arms = { armF: .8 + dig * .5, foreF: 1.1 + dig * .5, armB: .8 - dig * .5, foreB: 1.1 - dig * .5, lean: .6, head: .4 };
      else if (a >= T.dives && a < T.rises) p.arms = { armF: 2.6, foreF: 2.8, armB: 2.4, foreB: 2.6, thighF: .45 + dig * .5, shinF: -.35 + dig * .5, thighB: .1 - dig * .5, shinB: -.7 - dig * .5 };
      else if (a >= T.rises && a < T.stands + .1) {
        const u = raised(a), d = lowered(a), to = (low, high, end) => mix(mix(low, high, u), end, d);
        p.arms = { armF: to(.5, 2.75, .3), foreF: to(.8, 3.05, .75), armB: to(.35, 2.6, .2), foreB: to(.65, 2.95, .7), lean: to(.35, -.06, .42), head: to(.35, -.22, .2) };
      }
      else if (a > T.feeds && a < T.down) p.arms = { armF: 1.75, foreF: 1.9 + Math.sin(a * 22) * .16, head: .1 };
      if (past(T.opens)) tell('open'); for (const b of [T.digs + .3, T.dives + .4, T.dives + 1, T.dives + 1.5]) if (past(b)) tell('trash'); if (past(T.lifts)) tell('found'); if (past(T.leaps) || past(T.up) || past(T.down)) tell('jump'); if (past(T.leaps + LEAP) || past(T.up + HOP) || past(T.down + HOP)) tell('land', { speed: 6 }); if (past(T.stands - .1)) tell('drop'); if (past(T.love)) tell('life');
    },
    draw({ g, a, t, X, Y, S, at, him, floor }) {
      const k = drawer(a), top = floor - CHEST.up, fish = (x, y, turn = 0, size = 1) => at(x, y, () => { g.translate(0, CHEST.up); ITEM_DRAW.bowl?.look(g, t, false); }, turn, size);
      const shakes = a > T.digs && a < T.rises ? Math.sin(a * 34) * .018 : 0, w = 1.24 + k * .12, edge = .94 + k * .36; // the front comes towards us, so it grows and sinks
      const box = (fn) => { if (k > .02) greyed(THINGS_GREY * .6, () => at(BOX.x + shakes, top, fn)); };
      const front = () => box(() => {
        rect(g, '#2a1c1c', -1.24, edge + .54, 2.48, .3 * k); rect(g, '#915f42', -w, edge, w * 2, .6); rect(g, '#b98a6b', -w, edge, w * 2, .06); rect(g, '#a97a5e', -w + .06, edge + .1, w * .9, .42);
        for (const x of [-.78, .78]) { disc(g, '#e0b04a', x, edge + .24, .08, 7); line(g, '#e0b04a', .045, x - .13, edge + .27, x - .09, edge + .4, x + .09, edge + .4, x + .13, edge + .27); }
        poly(g, '#c9808c', .2, edge, .45, edge, .42, edge + .55, .66, edge + .7, .6, edge + .84, .2, edge + .66); rect(g, '#efe5d2', .2, edge + .14, .24, .08); // the stocking that hangs out of it
      });
      box(() => { poly(g, '#1c1418', -1.24, .94, 1.24, .94, w, edge + .02, -w, edge + .02); if (k > .5) for (let i = 0; i < 7; i++) disc(g, ['#4f8fc4', '#d8604e', '#efe5d2', '#7b4a78'][i % 4], -1 + i * .33, edge + .03, .17 + rnd(i) * .08, 7); });
      const over = inside(a) && floor - p.y < BOX.edge + .1; // the front hides his legs
      if (!over) front();
      if (a > T.stands - .05) fish(CHEST.x, top);
      const d = dive(a); let hand = null;
      if (d > 0) { // over on his head, and what is under the edge is in the drawer
        g.save(); g.beginPath(); g.rect(X(BOX.x - 4), Y(top - 4), S * 8, S * (4 + edge + .3)); g.clip();
        g.translate(X(p.x), Y(p.y - .62 - .1 * d)); g.rotate(-d * (Math.PI - .25 + Math.sin(a * 11) * .1)); g.translate(-X(p.x), -Y(p.y - .62)); him(); g.restore();
      } else hand = him();
      if (hand && a > T.lifts && a <= T.stands - .05) { // it sits on his palms and turns against them on the way down, and stands where the old one was
        const u = raised(a), down = lowered(a), rests = smooth(part(a, T.stands - .3, T.stands - .1));
        fish(mix(hand[0] - .61 * down, CHEST.x, rests), mix(hand[1] + mix(.65 * (1 - u), .51, down), top, rests), Math.sin(a * 6) * .05 * (1 - down), .85 + .15 * down);
      }
      if (over) front();
      for (let i = 0; i < 8; i++) { // what else was in it
        const f = (a - T.digs - .2 - i * .34) / .95; if (f < 0 || f > 1) continue; const side = i % 2 ? 1 : -1;
g.save(); g.globalAlpha = Math.min(1, (1 - f) * 8);
        at(BOX.x + side * (.3 + f * 2.3), top + edge - Math.sin(f * Math.PI) * 2.4 + f * f * 1.1, () => FLUNG[i % FLUNG.length](g, Math.sin(a * 15 + i * 2)), f * 6 * side); g.restore();
      }
      if (a > T.feeds + .1 && a < T.down) for (let i = 0; i < 12; i++) { const f = ((a - T.feeds) * 1.1 + rnd(i)) % 1; if (a - T.feeds > f) disc(g, i % 2 ? '#ffb52e' : '#d8604e', X(CHEST.x + .1 + (rnd(i + 4) - .5) * .5), Y(top - 1.7 + f * 1), S * .035, 5); }
      for (let i = 0; i < 6; i++) { const f = (a - T.love - i * .1) / 1.2; if (f > 0 && f < 1) { g.save(); g.globalAlpha = 1 - f * f; heart(g, X(CHEST.x + (rnd(i) - .5) * .7 + Math.sin(f * 6 + i) * .12), Y(top - 1.1 - f * 1.7), S * (.09 + rnd(i + 6) * .07)); g.restore(); } }
    },
  };
}
