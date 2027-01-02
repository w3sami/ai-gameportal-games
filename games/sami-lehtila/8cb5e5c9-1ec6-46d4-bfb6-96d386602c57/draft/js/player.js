// Movement and collision, no DOM: the browser and devtools/reach.mjs share it.
// Speeds are tiles per second. x is the player's centre, y the feet.

import { SOLIDS, ONEWAYS, LADDERS, GATES, SLOPES, LIFT, roofTop, EAVE, ROOF_T, HOUSE_W, SKYLIGHT, LAWN_W, X_MAX, RAILS } from './level.js';
import { afterBoard, rideBoard } from './board.js';
import { stepBooks } from './books.js';
import { stepBehind } from './behind.js';
import { stepRest } from './rest.js';
import { stepRope } from './rope.js';
import { stepDance } from './dance.js';
import { stepPassage } from './passage.js';
import { goSliding, meetBar, meetFaces, settle } from './slide.js';

export const T = { run: 9, accel: 70, airAccel: 45, jump: 17, gravity: 45, fall: 20, climb: 6, coyote: .1, buffer: .13, cut: .45 };
const LIGHT = 3; // tiles per second: a gentler touch does not set a springy level off
const SHED = 6; // tiles per second: falling water (`sheer`, house.js) pushes him out to the side he is on
const ROCK = .62; // the share of his speed that a springy level gives back when he has not fallen its `drop`
export const HALF = .35, HEIGHT = 1.5, CROUCH = 1, CREEP = 3.5;

// what a list holds near x; the list may grow, as rooms come in
const bucket = (list) => {
  const map = new Map(), near = new Map(); let swaps;
  let taken = 0;
  return (x) => {
    if (swaps !== list.swaps) { swaps = list.swaps; taken = 0; map.clear(); near.clear(); }
    if (taken < list.length) near.clear();
    for (; taken < list.length; taken++) { const r = list[taken]; for (let c = Math.floor(r.x); c <= Math.floor(r.x + r.w); c++) (map.get(c) ?? map.set(c, []).get(c)).push(r); }
    const c = Math.floor(x);
    if (!near.has(c)) near.set(c, [...new Set([-1, 0, 1].flatMap((d) => map.get(c + d) ?? []))]);
    return near.get(c);
  };
};
export const solidsAt = bucket(SOLIDS), onewaysAt = bucket(ONEWAYS), gatesAt = bucket(GATES), slopesAt = bucket(SLOPES);
/** How high the slanting bar q is under him at x: where his uphill side is, as on stairs, and beyond an end the height of that end. */
export const slopeTop = (q, x) => q.from + (q.to - q.from) * Math.max(0, Math.min(1, (x + (q.to < q.from ? HALF : -HALF) - q.x) / q.w));

// The levels that go down a little under him (`sink` tiles) and come up when he is off them. He goes along.
const SINKS = .1, pressed = new Set(); // SINKS: seconds all the way down, and up again
function sinkLevels(p, dt) {
  // on one whose room has just been put together anew he is where it was: it takes its height from his feet
  const under = p.ground && !p.ladder ? onewaysAt(p.x).find((o) => o.sink && p.x + HALF > o.x && p.x - HALF < o.x + o.w && p.y > o.rest - .01 && p.y < o.rest + o.sink + .01) : null;
  p.sunk = 0;
  if (under) { pressed.add(under); under.sunk = Math.min(under.sink, Math.max(0, p.y - under.rest) + under.sink / SINKS * dt); p.y = under.y = under.rest + under.sunk; p.sunk = under.sunk; }
  for (const o of pressed) if (o !== under) { o.sunk = Math.max(0, o.sunk - (o.sink || 1) / SINKS * dt); o.y = o.rest + o.sunk; if (!o.sunk) pressed.delete(o); }
}

export const createPlayer = (at) => ({ flung: 0, slide: null, low: 0, over: {}, x: at.x, y: at.y, top: at.y, rose: 0, vx: 0, vy: 0, ground: true, ladder: null, coyote: 0, buffer: 0, drop: 0, face: 1, crouch: false, thin: false, bounced: false, minds: {}, behind: null, led: false, upHeld: false, pressed: false, holds: null, lying: null, downHeld: false, rope: null, dance: null, tune: null, board: null, nojump: false });

// what would hit the head on standing up from a crouch
const blocks = (p, s) => p.x + HALF > s.x + .001 && p.x - HALF < s.x + s.w - .001 && p.y - CROUCH >= s.y + s.h - .02 && p.y - HEIGHT < s.y + s.h;

// a locked gate is told as he comes up to it, and again only when he has been off it. `against`: the ids he touches
function locked(p, g, world, against) { against.push(g.id); if (!p.against?.includes(g.id)) world.onLocked?.(g); }
function touchGate(p, g, world, against) {
  if (world.open.has(g.id)) return;
  if (p.x + HALF + .15 < g.x || p.x - HALF - .15 > g.x + g.w || p.y + .15 < g.y || p.y - HEIGHT - .15 > g.y + g.h) return;
  const side = g.w < g.h ? (p.x < g.x + g.w / 2 ? 'l' : 'r') : (p.y <= g.y + .1 ? 't' : 'b');
  if (g.lid && side === 't') return; // it lies there and waits for him to open it (byhand.js)
  if (g.push && world.onPush?.(g)) return;
  // the thing that opens it may be still on its way (carried.js)
  if (g.item && world.items.has(g.item) && world.onUse?.(g)) return;
  if (g.item ? world.items.has(g.item) : g.from === side) { world.open.add(g.id); world.onOpen?.(g); } else locked(p, g, world, against);
}

export const overShaft = (p) => p.x > LIFT.x && p.x < LIFT.x + LIFT.w && LIFT.stops.some((y) => Math.abs(p.y - y) < .3);
// `blown` and `sparked`: seconds since the top button's lamp blew and since its wire was
// last set sparking; undefined while the lamp is whole. js/lift.js draws them.
export const createLift = () => ({ y: LIFT.home, target: LIFT.home, riding: false, shelter: 0, shut: 0, holds: false }); // shut: how far its gates are closed; holds: they shut him in, from the press that sends the car until they are open again
const SHELTER = .5; // seconds after a ride during which nothing hurts him yet
const GATES_TAKE = .2; // seconds to close or to open

const POST = .14, PUSHES = 4; // tiles: the posts at the sides of the car; how fast its closing gates push him in, a second
const CALL = 1; // tiles from the shaft: where the call buttons on its right side are reached
/** The stop he is at, its height, or undefined between the floors. */
export const floorAt = (p) => LIFT.stops.find((y) => Math.abs(p.y - y) < .3);
/** In the shaft or at its call buttons. */
export const atLift = (p) => p.x > LIFT.x && p.x < LIFT.x + LIFT.w + CALL;
export const carHere = (floor, lift) => lift.y === lift.target && lift.y === floor;
/** In the car, on its way or at a stop, also in the middle of a jump. */
export const inCar = (p, lift) => p.x > LIFT.x && p.x < LIFT.x + LIFT.w && (lift.riding || (lift.y === lift.target && p.y < lift.y + .3 && p.y > lift.y - 3));

// Up calls the car to his floor, in the empty doorway and at the call buttons. On the
// car up and down move it one stop. `world.items` must hold the power first; a car
// already on its way gets there without it.
function moveLift(p, input, lift, world, dt) {
  const { stops, x, w, speed } = LIFT, inside = p.x > x && p.x < x + w, floor = floorAt(p);
  const press = Math.abs(input.y) > .5 && !lift.pressed ? Math.sign(input.y) : 0;
  lift.pressed = Math.abs(input.y) > .5;
  if (lift.blown !== undefined) { lift.blown += dt; lift.sparked += dt; }
  if (press && p.ground && !lift.riding && floor !== undefined && atLift(p)) {
    const here = carHere(floor, lift);
    if (here ? inside : press < 0) {
      if (!world.items.has('power')) world.onLift?.('power');
      else if (!here) lift.target = floor;
      else {
        const to = stops.indexOf(floor) + press;
        if (to === 0 && !lift.fixed) { lift.blown ??= 0; lift.sparked = 0; world.onLift?.('broken'); }
        else if (stops[to] !== undefined) { lift.target = stops[to]; lift.riding = lift.holds = true; }
      }
    }
  }
  lift.shelter = lift.riding ? SHELTER : Math.max(0, lift.shelter - dt);
  if (lift.riding && (!inside || p.y < lift.y - .5)) lift.riding = false;
  const d = Math.max(-speed * dt, Math.min(speed * dt, lift.target - lift.y));
  lift.y = Math.abs(lift.target - lift.y - d) < 1e-6 ? lift.target : lift.y + d;
  lift.shut = Math.max(0, Math.min(1, (lift.shut || 0) + (lift.y === lift.target ? -dt : dt) / GATES_TAKE));
  if (lift.riding) { p.y = lift.y; p.vy = 0; p.ground = true; if (lift.y === lift.target) lift.riding = false; }
  if (lift.holds && !lift.riding && (!lift.shut || !inCar(p, lift))) lift.holds = false;
}

/** Throws him off the level he stands on, whatever he does: `high` tiles up, `angle` degrees from the level, towards `way`, -1 or 1.
 *  Takes the place of a step (danger.js, `flingAt`), so a jump pressed at that moment is lost. `flung` is the sideways speed that he keeps in the air. */
export function fling(p, { high, angle, way }, dt) {
  const g = T.gravity * dt / 2, up = Math.sqrt(g * g + 2 * T.gravity * high);
  p.vy = -g - up; p.vx = p.flung = way * Math.sqrt(2 * T.gravity * high) / Math.tan(Math.max(20, Math.min(90, angle)) * Math.PI / 180);
  p.ground = p.thin = p.crouch = false; p.coyote = p.buffer = p.drop = 0; p.cut = p.bounced = true; p.slide = null;
}

// input: { x: -1..1, y: -1..1 (up negative), jump: pressed now, held }. t: the hazards' time, for the openings that are shut at times (behind.js)
export function step(p, input, world, dt, t) {
  input = stepDance(p, input, t); if (!input) return;
  move(p, rideBoard(p, input, dt), world, dt, t); afterBoard(p, dt);
}
function move(p, input, world, dt, t) {
  const near = gatesAt(p.x).filter((g) => !g.secret); // a secret one stands before an opening in the wall, not in his way
  const against = []; for (const g of near) touchGate(p, g, world, against); p.against = against;
  const gates = near.filter((g) => !world.open.has(g.id));
  if (input.x) p.face = Math.sign(input.x);
  p.buffer = input.jump ? T.buffer : p.buffer - dt;
  p.drop -= dt; p.bounced = false;
  if ((p.ground && !p.board?.on) || p.ladder || p.rope || p.behind || p.lying || !p.vx) p.flung = 0;
  if (p.ladder || p.rope || p.behind || p.lying) { p.slide = null; p.low = 0; p.over = {}; }
  sinkLevels(p, dt);
  if (stepPassage(p, input, T.climb, world, dt)) return;
  if (stepBehind(p, input, T, dt, t)) return;
  if (stepRest(p, input, dt)) return;
  if (stepRope(p, input, T.jump, dt)) return;

  if (!p.ladder && Math.abs(input.y) > .5) {
    p.ladder = LADDERS.find((l) => Math.abs(p.x - l.x) < .6 && (input.y < 0 ? p.y > l.top + .05 && p.y < l.bottom + .1 : p.y > l.top - .1 && p.y < l.bottom - .1 && !gates.some((g) => g.onRoof && Math.abs(l.x - g.x - g.w / 2) < .1 && p.y <= g.y))) ?? null;
    if (p.ladder) p.vx = 0;
  }
  if (world.books) stepBooks(p, input, world);
  if (world.lift) moveLift(p, input, world.lift, world, dt);
  if (p.ladder) {
    const l = p.ladder;
    if (p.buffer > 0 && input.y >= 0) {
      p.ladder = null; p.buffer = 0; p.vy = input.x ? -T.jump * .6 : 0; p.vx = input.x * T.run; p.drop = .15;
    } else {
      const before = p.y;
      p.x = l.x; p.vy = 0; p.ground = p.crouch = false;
      p.y += (Math.abs(input.y) > .3 ? input.y : 0) * T.climb * dt;
      for (const g of gates) if (p.x > g.x && p.x < g.x + g.w) {
        if (before - HEIGHT >= g.y + g.h - .01 && p.y - HEIGHT < g.y + g.h) p.y = g.y + g.h + HEIGHT;
        if (before <= g.y + .01 && p.y > g.y) { p.y = g.y; p.ladder = null; p.ground = true; }
      }
      if (p.y <= l.top) { p.y = l.top; p.ladder = null; p.ground = true; }
      if (p.y >= l.bottom) { p.y = l.bottom; p.ladder = null; p.ground = true; }
      return;
    }
  }

  // crouch: down on the ground, staying put, or on a skateboard (board.js). Standing up waits for room
  // overhead, and only there does the player creep, to get back out
  const cramped = p.crouch && (near.some((g) => !world.open.has(g.id) && blocks(p, g)) || solidsAt(p.x).some((s) => blocks(p, s))
    || (p.x > -EAVE && p.x < HOUSE_W + EAVE && p.y > roofTop(p.x) + ROOF_T && p.y - HEIGHT < roofTop(p.x) + ROOF_T));
  p.crouch = cramped || (p.board?.on ? !!p.board.low : p.ground && input.y > .5 && !overShaft(p));
  const height = p.crouch ? CROUCH : HEIGHT;
  // down and jump on something thin drops through it instead of jumping, unless it holds him (`hold`)
  if (input.jump && input.y > .5 && p.ground && p.thin && !overShaft(p)) { p.drop = .2; p.buffer = 0; }

  const faces = world.slides ?? [], bars = slopesAt(p.x).filter((q) => q.face); // danger.js, `slidesAt`; kit.js, `slope`
  const sliding = goSliding(p, bars.length ? [...faces, ...bars.map((q) => q.face)] : faces, input.x, T.gravity, dt);
  const along = p.flung && input.x * p.flung >= 0; // thrown, he keeps his speed until he steers against it
  const accel = (p.ground ? T.accel : T.airAccel) * dt, want = along ? p.flung : input.x * (p.crouch && p.ground ? (cramped ? CREEP : 0) : T.run);
  if (!sliding) p.vx += Math.max(-accel, Math.min(accel, want - p.vx));
  if (p.flung && !along) p.flung = p.vx * p.flung > 0 ? p.vx : 0;
  p.coyote = p.ground || sliding ? T.coyote : p.coyote - dt;
  let jumped = false;
  if (p.buffer > 0 && p.coyote > 0 && !world.lift?.holds) {
    p.buffer = p.coyote = 0; p.vy = -T.jump; p.ground = false; p.cut = false; jumped = true; p.slide = null;
  }
  if (!p.slide) {
    if (p.vy < 0 && !input.held && !p.cut) { p.vy *= T.cut; p.cut = true; }
    p.vy = Math.min(T.fall, p.vy + T.gravity * dt);
  }

  const prevX = p.x, prevY = p.y, wasGround = p.ground;
  p.x += p.vx * dt;
  p.x = Math.max(LAWN_W + HALF, Math.min(X_MAX - HALF, p.x));
  const solids = [...solidsAt(p.x), ...gates];
  for (const s of solids) {
    if (p.x + HALF <= s.x || p.x - HALF >= s.x + s.w || p.y <= s.y + .001 || p.y - height >= s.y + s.h - .001) continue;
    if (wasGround && !s.sheer && p.y - s.y < .4) { p.y = s.y; continue; }
    if (prevX + HALF <= s.x + .02) p.x = s.x - HALF; else if (prevX - HALF >= s.x + s.w - .02) p.x = s.x + s.w + HALF;
    else if (s.sheer) p.x = prevX + Math.sign(prevX - s.x - s.w / 2 || 1) * SHED * dt; // he came into it from above
    else continue;
    p.vx = 0;
  }

  // the gates of the car shut him in; one who stood in the doorway is pushed in
  if (world.lift?.holds) {
    const west = LIFT.x + POST + HALF, east = LIFT.x + LIFT.w - POST - HALF;
    if (p.x < west) { p.x = Math.min(west, Math.max(p.x, prevX) + PUSHES * dt); p.vx = 0; } else if (p.x > east) { p.x = Math.max(east, Math.min(p.x, prevX) - PUSHES * dt); p.vx = 0; }
  }

  for (const r of RAILS) if (Math.abs(p.x - r.x) < 5 && (p.x - r.x) * r.side > -HALF && p.y > r.y - r.h && p.y < r.y + .1) {
    const was = (prevX - r.x) * r.side; // how far outside of it
    if (was <= -HALF + .001) { p.x = r.x - r.side * HALF; p.vx = 0; }
    else if (was < HALF + .15) { p.x = r.x + r.side * Math.max(-HALF, was - 6 * dt); p.vx = 0; } // come down on the rail: he slides in over it
  }

  const feet = p.y, speed = p.vy;
  p.y += p.vy * dt;
  p.ground = false;
  const land = (y) => { p.y = y; p.vy = 0; p.ground = true; };
  for (const s of solids) {
    if (s.sheer || p.x + HALF <= s.x + .001 || p.x - HALF >= s.x + s.w - .001) continue;
    if (p.vy >= 0 && feet <= s.y + .02 && p.y >= s.y) land(s.y);
    else if (speed < 0 && feet - height >= s.y + s.h - .02 && p.y - height < s.y + s.h) { p.y = s.y + s.h + height; p.vy = 0; }
  }
  if (p.ground) p.thin = false;
  // one that holds him does so also as he drops from the level beside it
  let on = null, held = false;
  if (p.vy >= 0) for (const o of onewaysAt(p.x)) {
    if (p.drop > 0 && !o.hold) continue;
    if (p.x + HALF <= o.x || p.x - HALF >= o.x + o.w || (o.kind === 'landing' && world.lift?.riding)) continue;
    if (feet <= o.y + (o.sink ? .05 : .02) && p.y >= o.y) { land(o.y); p.thin = true; on = o; held ||= !!o.hold; }
  }
  // a slanting bar like a thin level: it holds who was above it and has come below it. One who runs uphill as he
  // jumps is lifted along until the jump takes him off it
  for (const q of slopesAt(p.x)) {
    if (!q.through || (p.drop > 0 && !q.hold) || p.x + HALF <= q.x || p.x - HALF >= q.x + q.w) continue;
    const top = slopeTop(q, p.x), under = feet - top;
    if (q.face && !jumped && input.x * (q.from - q.to) <= 0 && meetBar(p, q, slopeTop(q, prevX), top, feet, wasGround)) { on = null; held = true; continue; }
    // he stood within its low end, as after a jump up beside it, and sets off uphill: he steps up on it
    if (wasGround && !jumped && under > 0 && p.vx * (q.from - q.to) > 0 && feet <= Math.max(q.from, q.to) + .02 && under < Math.abs(q.to - q.from) / q.w * (HALF * 2 + .3)) { land(Math.max(top, feet - .4)); p.thin = true; held ||= q.hold; continue; }
    if (feet > slopeTop(q, prevX) + .02 || p.y < top) continue;
    if (p.vy < 0) p.y = top; else { land(top); p.thin = true; on = null; held ||= q.hold; }
  }
  if (held) p.thin = false;
  // a springy level throws him up, his feet `bounce` tiles above it, unless down is held.
  // One with a `drop` does it only to who has fallen that many tiles, or as fast as one falls,
  // and rocks who comes from lower: a few small hops, during which he can jump at any moment
  if (on?.bounce && speed > LIGHT && input.y <= .5) {
    const full = on.drop ? Math.min(T.fall - 1, Math.sqrt(2 * T.gravity * on.drop)) : LIGHT;
    if (speed > full) {
      const g = T.gravity * dt / 2;
      p.vy = -g - Math.sqrt(g * g + 2 * T.gravity * on.bounce); p.ground = p.thin = false; p.coyote = 0; p.cut = p.bounced = true; p.flung = 0;
    } else { p.vy = -speed * ROCK; p.ground = p.thin = false; p.coyote = 2 * speed * ROCK / T.gravity; p.cut = true; }
  }

  const lift = world.lift;
  if (lift && p.vy >= 0 && p.x + HALF > LIFT.x && p.x - HALF < LIFT.x + LIFT.w && (lift.riding || (feet <= lift.y + .02 && p.y >= lift.y))) land(lift.y);

  // roof: a floor from above, also over the skylight, whose ladder takes him down; a ceiling from below, with the skylight's hole
  if (p.x > -EAVE && p.x < HOUSE_W + EAVE) {
    const top = roofTop(p.x), before = roofTop(prevX);
    const inHole = Math.abs(p.x - SKYLIGHT) < .6;
    if (prevY <= before + .05) {
      if (!jumped && p.vy >= 0 && (p.y >= top || (wasGround && top - p.y < .4 && !p.ground))) land(top);
    } else if (!inHole && prevY - height >= before + ROOF_T - .3 && p.y - height < top + ROOF_T) {
      p.y = top + ROOF_T + height; p.vy = Math.max(0, p.vy);
      if (p.y > feet + .001 && wasGround) { p.x = prevX; p.y = prevY; p.vx = 0; land(prevY); }
    }
  }
  meetFaces(p, prevX, prevY, faces); settle(p, dt);
}
