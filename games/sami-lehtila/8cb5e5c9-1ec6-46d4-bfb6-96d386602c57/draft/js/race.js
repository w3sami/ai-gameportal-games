// The race at the end: on his way down from the den Viljo gets a message that his wife is on her way, and has RACE seconds of running to mend the
// lift and be at the fountain; in the rooms on his way he does his chores (chores.js). The librarian bars the library's west door and kills who comes
// near, so he goes round by the east. A room's dwellers are there until he leaves it: at the door he turns round, stamps his foot and calls his wife,
// and they flee from her shout (createCall), those of that room only. A death takes PENALTY seconds of the clock, and he goes on from the checkpoint
// he passed last, with what he has done. No life is lost. Out of time, he is back at the message and the race begins anew. A press passes each of its
// scenes, and the clock loses what the whole scene takes of it. world.race: { left, fixed, was: the calm rooms before it, said: the rooms he has called her in, x,
// call: the door he is leaving by, shout: when he called, hers: when she did, flee, hush }.
import { FLOORS, FOUNTAIN, LIFT, LOFT, PASSAGE, ROOM, ROOM_LIST } from './house.js';
import { bubble as message, arrow, clockFace, phoneCase, taxi, wife } from './intro.js';
import { drawFountain, drawFountainFront } from './fountain.js';
import { librarian, librarianAt } from './enemies/library.js';
import { carHere, floorAt } from './player.js';
import { drawTools } from './nap.js';
import { emit } from './events.js';
import { CHORES, EATEN } from './chores.js';
import { bodyOf, touches } from './danger.js';
import { PENALTY } from './speedrun.js';
import { wifeFace } from './wife.js';
import { line, place, poly } from './paint.js';

/** Seconds he has for running, and on noob, where nobody is in the way. The shortest way takes about 45 when nothing goes wrong. */
export const RACE = { time: 90, noob: 85 };
/** Seconds more for calling his wife at the doors (createCall), during which the clock runs as usual: 5 for each of 13 rooms. */
export const CALLING = 13 * 5;
/** What the message and the clock say as it begins. It looks like plenty, but the chores (chores.js) and the lift eat all but RACE and CALLING of it. */
export const SHOWN = 20 * 60;
const mendTime = (level) => SHOWN - EATEN - CALLING - (RACE[level] ?? RACE.time);
const spend = (q, dt) => { q.ran += dt; q.left = q.free ? 99 : Math.max(0, q.left - dt); }; // `ran`: seconds he has run. `free`: they are only measured (devtools/runs.js)
export const TEXT = { x: PASSAGE.x, y: LOFT.y, own: true }; // the checkpoint: the top of the passage
const clamp = (k) => Math.max(0, Math.min(1, k)), smooth = (k) => { const c = clamp(k); return c * c * (3 - 2 * c); };
const STILL = { x: 0, y: 0, jump: false, held: false }, DOOR = 6 * ROOM, BARS = 1.7, WARNS = 5; // the library's west door, how near it he gets, and from where on the librarian is cross
/** 1:00, and the last ten seconds with tenths. */
export const raceText = (left) => { const s = Math.ceil(left - 1e-6); return left < 10 ? Math.max(0, Math.floor(left * 10) / 10).toFixed(1) : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

/** He is behind the wall under the den, only his head still in the opening. */
export const isTold = (p, world) => world.finale === 'lift' && p.behind === PASSAGE && p.y > LOFT.y + .9 && p.y < LOFT.y + 3;
/** The race begins, or begins anew. */
export function startRace(world, t, level) {
  const was = world.race?.was ?? { ...world.calm }, lift = world.lift; world.finale = 'race'; world.urge = { what: 'lift', room: 'library', at: -99 }; // he has just thought of it
  world.race = { ran: 0, free: !!world.timing, left: SHOWN, mends: mendTime(level), done: {}, fixed: false, was, said: {}, x: null, call: null, shout: null, hers: null, flee: null, hush: null }; world.calm = { ...was };
  Object.assign(lift, { y: LIFT.home, target: LIFT.home, riding: false, fixed: false, blown: lift.blown ?? 99, sparked: 99 });
}
/** He died: the clock loses PENALTY. */
export function dieInRace({ race: q }) { spend(q, PENALTY); Object.assign(q, { x: null, call: null, shout: null, hers: null, flee: null, hush: null }); }
/** Is the checkpoint c where the librarian bars the way? */
export const isBarred = (c, world) => world.finale === 'race' && !world.race.fixed && Math.abs(c.x - DOOR) < BARS + .3 && Math.abs(c.y - FLOORS.first) < .1;
export const isLate = (world) => world.finale === 'race' && world.race.left <= 0;
/** One step of it, after his own. Returns 'late' or 'there' as it ends, else undefined. */
export function stepRace(world, p, dt, t) {
  const q = world.race; spend(q, dt);
  if (!q.fixed && q.x !== null && q.x >= DOOR + BARS && p.x < DOOR + BARS && p.y <= FLOORS.first + .1 && p.y > FLOORS.second + .5) Object.assign(p, { x: DOOR + BARS, vx: 0 });
  q.hush = !q.fixed && p.x > DOOR && p.x < DOOR + WARNS && p.y <= FLOORS.first + .1 && p.y > FLOORS.second + .5 ? t : null;
  q.x = p.x;
  comeIn(p, q); if (!p.behind && !p.ladder && !p.rope) q.call = leaving(p, q);
  if (q.fixed && Math.abs(p.x - FOUNTAIN.x) < FOUNTAIN.r + 1 && p.y > -8) return 'there';
  return q.left <= 0 ? 'late' : undefined;
}

// ---- at the door he calls his wife, and she clears the room
const NEAR = 1.4, WAITS = .4, CALL = { strikes: .2, stamps: .28, calls: .3, hers: .75, clears: .85, lowers: 1.6, bends: 2.6, leaps: 2.74, lands: 3.25, long: 3.42 }, LEAP = 1.25; // tiles from the door; seconds from when he turns round. WAITS: how long he first stands with his back to the room (Sami 29.12.2026). LEAP: how high he leaps, in tiles; he stands still a second before it (Sami 29.12.2026). From `strikes` on his foot comes down, and at `stamps` it hits the floor
const EAST = CHORES.filter((c) => c.past).map((c) => c.room); // the rooms with a chore that he goes through eastwards; the others with one he goes through westwards
const roomAt = (p) => ROOM_LIST.find((o) => !o.open && !o.slant && p.x > o.x && p.x < o.x + o.w && p.y > o.y && p.y <= o.y + o.h + .1);
/** Keeps how he came into the room he is in: q.came: { file, door: x of the door he came by, or null, far: how far from it he has been }. A death does not change it. */
function comeIn(p, q) {
  const r = roomAt(p); if (!r) return;
  if (q.came?.file !== r.file) q.came = { file: r.file, door: q.came ? [r.x, r.x + r.w].find((x) => Math.abs(p.x - x) < NEAR) ?? null : null, far: 0 };
  if (q.came.door !== null) q.came.far = Math.max(q.came.far, Math.abs(p.x - q.came.door));
}
/** The door by which he is leaving a room where he has not called her yet, and not the one he came by unless he has been half the room away from it: { file, x, way: from the door into the room }, or null. */
function leaving(p, q) {
  const r = roomAt(p), side = Math.sign(p.vx); if (!r || !side || q.said[r.file]) return null;
  if (CHORES.some((c) => c.room === r.file) && side !== (EAST.includes(r.file) ? 1 : -1)) return null;
  const x = side > 0 ? r.x + r.w : r.x; if (q.came?.door === x && q.came.far < r.w / 2) return null; // only on its threshold
  return Math.abs(p.x - x) < NEAR ? { file: r.file, x, way: -side } : null;
}
export const isCalling = (world) => world.finale === 'race' && !!world.race.call;
const SPLITS = .76; // how far on the leap is, 0..1, as he gathers his legs again
/** The scene. The world goes on meanwhile, and so does the clock. */
export function createCall(p, world, act) {
  const q = world.race, { file, x, way } = q.call; let from = null, last = -WAITS, y0, over = false; q.call = null; q.said[file] = true; p.vx = 0; p.flung = 0;
  return {
    id: 'call', on: false,
    step(t) {
      if (over) return true; from ??= t; const a = t - from - WAITS, past = (at) => last <= at && a > at, k = (a - CALL.leaps) / (CALL.lands - CALL.leaps);
      if (past(CALL.leaps) && p.ground) { y0 = p.y; emit('jump', { x: p.x, y: p.y }); }
      const leaps = y0 !== undefined && k < 1; p.dance = null; p.face = a < 0 ? -way : way; spend(q, a - last);
      if (leaps) Object.assign(p, { y: y0 - 4 * LEAP * k * (1 - k), vy: -4 * LEAP * (1 - 2 * k) / (CALL.lands - CALL.leaps), vx: 0, ground: false }); // an arc of its own: he lands where he was, and not on a shelf over the door
      else { if (y0 !== undefined && past(CALL.lands)) { Object.assign(p, { y: y0, vy: 0, ground: true }); emit('land', { x: p.x, y: p.y, speed: 6 }); } act(STILL); }
      const lifted = smooth(a / .1); p.shouts = a > CALL.calls && a < CALL.lowers;
      p.arms = a < 0 ? {} : a > CALL.strikes && a < CALL.stamps ? { thighF: -.25, shinF: 0, lean: .12, armF: .9, foreF: 2.4, armB: -1, foreB: 0 } : a < CALL.stamps ? { thighF: 1.5 * lifted, shinF: -.1 * lifted, lean: -.1, armF: .9, foreF: 2.2, armB: -.9, foreB: .5 } : a < CALL.lowers ? { lean: .22, head: -.3, armF: 1.1, foreF: 2.75, armB: -1, foreB: -.6 } : a > CALL.bends && a < CALL.leaps ? { lean: .5, head: -.2, armF: -.7, foreF: -.3, armB: -1, foreB: -.7, thighF: 1.1, shinF: -.5, thighB: .5, shinB: -1 } : {}; // he shouts until her bubble goes, and then his hand comes down, quickly, to how he stands (Sami 29.12.2026)
      if (leaps && k < SPLITS) { p.dance = { move: 'split', key: 'jump', at: t, time: 1, hit: false }; p.arms = { lift: .4 }; } // a leap for joy, his legs straight out to both sides in the air
      if (past(CALL.stamps)) emit('thump', { x: p.x, y: p.y, speed: 12 });
      if (past(CALL.calls)) q.shout = t;
      if (past(CALL.hers)) q.hers = { at: t, way, room: ROOM_LIST.find((r) => r.file === file) };
      if (past(CALL.clears)) { q.flee = { file, x, way, at: t }; world.calm[file] ??= t - 1 / 60; }
      last = a; return a >= CALL.long || (y0 === undefined && a > CALL.leaps); // in the air already, he does not leap
    },
    skip() { over = true; spend(q, Math.max(0, CALL.long - last)); return true; },
    draw() {},
    end() { p.shouts = false; p.arms = undefined; p.dance = null; if (y0 !== undefined) p.y = y0; q.shout = null; q.x = p.x; world.calm[file] ??= 0; },
  };
}
/** How far a hazard at x has fled from her shout by now, in tiles: the wave gets to the nearest first. */
export function fledAt(world, file, x, t) {
  const f = world.race?.flee; if (!f || f.file !== file) return 0;
  const a = t - f.at - Math.min(.5, Math.abs((x ?? f.x) - f.x) / 36); return a > 0 ? f.way * (4 * a + 14 * a * a) : 0;
}
/** Does the librarian in the west door touch him? */
export function guardHits(p, world, t) {
  if (world.finale !== 'race' || world.race.fixed) return null; const m = bodyOf(p), cx = DOOR + .72, cy = FLOORS.first - 1.15;
  return still(t).parts.some((b) => touches(m, b.r ? { cx, cy: cy - b.up * BIG, r: b.r * BIG } : { x: cx - b.w * BIG / 2, y: cy - (b.up + b.h) * BIG, w: b.w * BIG, h: b.h * BIG })) ? 'kirjastonhoitaja' : null;
}

// ---- the message, on the phone of the story (intro.js)
const BUBBLES = [.5, .9], READ = 3.5, FLASH = .5, FLASHES = 1.5; // seconds. FLASH: from one blink of the time she gives him to the next; FLASHES: when it first blinks, steady until then (Sami 31.12.2026). The bubbles come as on the phone of the story, and both stay in sight until READ (Sami 31.12.2026). Their plops are in sounds/scenes.json
export function createMessage(level) {
  let from = null, over = false;
  return {
    id: 'message', on: false,
    step(t) { from ??= t; return over || t - from >= READ; },
    skip() { return over = true; },
    end() {},
    draw(g, W, H, t) {
      const a = t - (from ?? t), k = smooth(a / .35) * (1 - smooth((a - READ + .3) / .3)); if (k <= 0) return;
      g.fillStyle = `rgba(7, 11, 32, ${.6 * k})`; g.fillRect(0, 0, W, H);
      place(g, W / 2, H / 2 + (1 - k) * H, Math.min(H / 10, W / 6), () => {
        phoneCase(g, true);
        message(g, -1.9, 2.1, a - BUBBLES[0], (m) => { taxi(g, -.95, m + .45, .8, t); arrow(g, '#2f9e5a', .32, m, .3); fountainPicture(g, 1.2, m + .68, .165, t); });
        message(g, .5, 2.3, a - BUBBLES[1], (m) => {
          clockFace(g, -1, m, .68, t); g.fillStyle = '#d9453c'; g.font = '900 1.1px "Arial Black", Impact, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; if (a < FLASHES || (a - FLASHES) % FLASH >= FLASH * .4) g.fillText(raceText(SHOWN), .88, m + .05, 1.9);
        }, '#ffd9d4');
      }, (1 - k) * .3);
    },
  };
}
const fountainPicture = (g, x, y, s, t) => { g.save(); g.translate(x, y); g.scale(s, s); const at = (v) => v - FOUNTAIN.x, same = (v) => v; drawFountain(g, at, same, 1, t); drawFountainFront(g, at, same, 1, t); g.restore(); };

// ---- the lift is mended as he steps in it: he hops onto the rail under its mirror, where he reaches the top button; the tools rise over him once and
// are gone, and his hands fumble at the lamp for 1.5 s more (Sami 29.12.2026)
const MEND = { up: .1, on: .55, tools: .65, gone: 1.55, mended: 3.05, down: 3.4, off: 3.82, done: 4 }, RAIL = { x: 1.7, up: 1.6 }, STROLL = 4.5; // seconds after he has walked to the rail; the place on the rail in the car, where Sami drew it; tiles a second
export const isMending = (p, world) => world.finale === 'race' && !world.race.fixed && world.items.has('power') && p.ground && floorAt(p) !== undefined && carHere(floorAt(p), world.lift) && p.x > LIFT.x + .3 && p.x < LIFT.x + LIFT.w - .3;
export function createMending(p, world) {
  const { lift } = world, q = world.race, { left } = q, x0 = p.x, x1 = LIFT.x + RAIL.x, walk = Math.abs(x1 - x0) / STROLL, T = MEND;
  let from = null, last = -1, now = -1, was = null, over = false; const mended = (t) => { Object.assign(lift, { blown: undefined, sparked: undefined, fixed: true, woke: t }); emit('power-on', { x: p.x, y: p.y }); }; const spent = (k) => { q.left = Math.max(0, left - q.mends * smooth(k)); }; // the clock runs through it as through a chore
  return {
    id: 'mending', lead: walk, on: false,
    step(t) {
      if (over) { if (last < T.mended) mended(t); return true; } from ??= t; const dt = t - (was ?? t), a = now = t - from - walk, past = (b) => last < b && a >= b; was = t; spent((a + walk) / (T.mended + walk));
      if (lift.blown !== undefined) { lift.blown += dt; lift.sparked += dt; } lift.shut = Math.max(0, (lift.shut || 0) - dt / .2); // his own step does not run here, so neither does the lift's (player.js)
      const k = clamp((a - T.up) / (T.on - T.up)), d = clamp((a - T.down) / (T.off - T.down)), leaps = k > 0 && k < 1, drops = d > 0 && d < 1;
      const high = d > 0 ? RAIL.up * (1 - d * d) : RAIL.up * k + 2.2 * k * (1 - k); // hardly over the rail: the roof is near
      Object.assign(p, { x: a < 0 ? x0 + (x1 - x0) * clamp((a + walk) / walk) : x1, y: lift.y - high, vx: a < 0 ? Math.sign(x1 - x0) * STROLL : 0, vy: leaps ? (k < .7 ? -6 : 2) : drops ? 5 : 0, ground: !leaps && !drops, face: a < 0 && x1 < x0 ? -1 : 1 });
      const f = Math.sin(a * 23), h = Math.sin(a * 17 + 1);
      p.arms = a > T.on && a < T.mended + .1 ? { armF: 2.15 + f * .14, foreF: 2.3 + f * .26, armB: 2.05 + h * .14, foreB: 2.25 - h * .28, head: -.3 + h * .04, lean: .32 } : undefined;
      if (past(T.up) || past(T.down)) emit('jump', { x: p.x, y: p.y }); if (past(T.on) || past(T.off)) emit('land', { x: p.x, y: p.y, speed: 6 });
      for (const b of [.9, 1.65, 2.35]) if (past(b)) { lift.sparked = 0; emit('lamp-spark', { x: p.x, y: p.y, since: 1 }); }
      if (past(T.mended)) mended(t);
      last = a; return a >= T.done;
    },
    skip() { return over = true; },
    end() { Object.assign(p, { x: x1, y: lift.y, vx: 0, vy: 0, ground: true, arms: undefined }); spent(1); Object.assign(lift, { blown: undefined, sparked: undefined, fixed: true }); if (world.race) world.race.fixed = true; },
    draw(g, W, H, t, c) {
      const k = (now - T.tools) / (T.gone - T.tools); if (k <= 0 || k >= 1) return;
      g.save(); g.globalAlpha *= 1 - smooth((k - .6) / .4);
      drawTools(g, (x1 - c.x) * c.scale + W / 2, (lift.y - 3.75 - 1.4 * smooth(k) - c.y) * c.scale + H / 2, c.scale * 1.05, clamp(k / .2), t); g.restore();
    },
  };
}

/** Too late: it goes dark, `back()` puts him at the message, and it is light again. */
export function createLate(back) {
  const DARK = .55, LIGHT = .5; let from = null, put = false;
  return {
    on: false,
    step(t) { from ??= t; if (!put && t - from >= DARK) { put = true; back(); } return t - from >= DARK + LIGHT; },
    end() { if (!put) back(); },
    draw(g, W, H, t) { const a = t - (from ?? t); g.fillStyle = `rgba(5, 6, 15, ${a < DARK ? smooth(a / (DARK - .1)) : 1 - smooth((a - DARK) / LIGHT)})`; g.fillRect(0, 0, W, H); },
  };
}

// ---- what is seen of it in the rooms
const HERS = 1, GROWS = 1.25, MORPHS = .06, BIG = 1.75; // seconds she shouts, how much larger the bubble gets, and from when on it changes; how much larger the librarian is in the doorway
const still = librarianAt(() => [0, 0], 1, 1);
/** The librarian in the west door of the library, a finger on the lips. */
export function drawGuard(g, X, Y, S, world, t) {
  const q = world.race; if (world.finale !== 'race' || q.fixed) return;
  const cross = q.hush !== null; place(g, X(DOOR + .72), Y(FLOORS.first - 1.15), S * BIG, () => librarian(g, { ...still(t), hushing: 1, angry: cross, full: cross ? 1 : .4 }, t));
}
/** The bubble at his head: { u: its scale, side: to which side of him it is, tipX, tipY: the end of its tail, cx, cy: its middle }, in pixels. x, y is the crown of his head. */
function bubbleAt(x, y, S, W, face) {
  const u = Math.max(S, 26) * 1.15, side = x + face * u * 3 > W || x + face * u * 3 < 0 ? -face : face, tipX = x + side * u * .35, tipY = y + u * .3;
  return { u, side, tipX, tipY, cx: tipX + side * 1.75 * u, cy: tipY - 1.35 * u };
}
/** The jagged bubble with his wife's face. It grows out of his mouth, `k` 0..1, and becomes her own shout where it is, `m` 0..1 and a little over: a little larger, with a red edge and
 *  without the tail and the mark (Sami 29.12.2026). `open` 0..1: her mouth; `out` 1..0: it goes away. */
function shoutBubble(g, { u, side, tipX, tipY, ...full }, face, t, k, m = 0, open = 0, out = 1) {
  const c = clamp(m), mix = (a, b, v = m) => a + (b - a) * v, cx = mix(tipX, full.cx, k), cy = mix(tipY, full.cy, k), s = mix(u, u * GROWS * 1.42 / 2.62) * k * out; if (s <= 0) return; // 1.42 and 2.62: its radius before and after
  const burst = (r, inner, wide) => Array.from({ length: 26 }, (_, i) => { const b = i / 26 * Math.PI * 2, d = i % 2 ? inner : r; return [Math.cos(b) * d * wide, Math.sin(b) * d]; }).flat(), wide = mix(1.12, 1.08);
  const back = clamp(c * 1.8), tail = (color, dx, dy, x1, y1, x2, y2) => poly(g, color, mix((tipX - cx) / s + side * dx, side * (x1 + x2) / 2, back), mix((tipY - cy) / s + dy, (y1 + y2) / 2, back), side * x1, y1, side * x2, y2);
  place(g, cx, cy, s, () => {
    if (back < 1) tail('#1a1d2c', 0, .08, -1, .3, -.45, .9);
    poly(g, '#1a1d2c', ...burst(mix(1.42, 2.62), mix(1.12, 1.98), wide)); if (m > 0) poly(g, '#d9453c', ...burst(mix(1.31, 2.46), mix(1.05, 1.86), wide)); poly(g, '#fff6cf', ...burst(mix(1.31, 2.1), mix(1.05, 1.7), wide));
    if (back < 1) tail('#fff6cf', .14, -.08, -.9, .37, -.55, .79);
    if (back < 1) { g.save(); g.translate(mix(.7, 1.1, back), 0); g.scale(1 - back, 1 - back); line(g, '#d9453c', .17, .02, -.5, -.02, .12); line(g, '#d9453c', .17, -.03, .36, -.03, .46); g.restore(); }
    place(g, mix(-.22, 0) + Math.sin(t * 61) * .05 * c, mix(.08, .12) + Math.cos(t * 53) * .04 * c, mix(.78, 1.55), () => {
      if (open > 0) wifeFace(g, t, { look: face * .5 * c, shouts: open }); else wife(g, 0, 0, 1, true); // the phone's face has no mouth that opens
    }, Math.sin(t * 30) * .04 * (1 - c));
  }, Math.sin(t * 34) * .03 * c);
}
/** What he shouts, until she does (drawHers). x, y is the crown of his head. */
export function drawShout(g, q, x, y, S, W, t, face) {
  if (!q || q.shout === null || q.hers?.at >= q.shout) return; const a = t - q.shout; if (a < 0) return;
  shoutBubble(g, bubbleAt(x, y, S, W, face), face, t, 1 + .3 * Math.exp(-a * 8) * Math.cos(a * 20) - 1.3 * Math.exp(-a * 18));
}
/** The fountain in a bubble of his thoughts, 0,0 its middle. */
export const fountainThought = (g, t) => fountainPicture(g, 0, .55, .155, t);
/** Her own shout: the bubble of his (p) becomes hers where it is, and the waves of it go from her mouth through the room. */
export function drawHers(g, q, X, Y, S, t, W, p) {
  if (!q?.hers) return; const { at, way, room } = q.hers, a = t - at; if (a < 0 || a > HERS) return;
  const out = clamp((HERS - a) / .3), b0 = bubbleAt(X(p.x), Y(p.y - 1.5), S, W, way), mx = b0.cx, my = b0.cy + b0.u * .55; // her mouth
  g.save(); g.save(); g.lineJoin = 'round'; g.beginPath(); g.rect(X(room.x), Y(room.y), room.w * S, room.h * S); g.clip(); // the waves stay in the room
  for (let i = 0; i < 5; i++) {
    const r = 1 + (a - MORPHS - i * .11) * 21; if (r < 1) continue; const n = 14; g.globalAlpha = out * Math.max(0, 1 - r / 21) * .8; g.strokeStyle = i % 2 ? '#ffd24a' : '#fff6cf'; g.lineWidth = S * .16; g.beginPath();
    for (let j = 0; j <= n; j++) { const b = (j / n - .5) * 1.5, d = r + (j % 2 ? .28 : -.28); g.lineTo(mx + way * Math.cos(b) * d * S, my + Math.sin(b) * d * S); } g.stroke();
  }
  g.restore();
  const b = Math.max(0, a - MORPHS); // her mouth opens first, and the bubble springs after it
  shoutBubble(g, b0, way, t, 1, 1 - Math.exp(-b * 14) * Math.cos(b * 18), smooth(a / .16), clamp((HERS - a) / .15));
  g.restore();
}
