// Movement and collision, no DOM: the browser and devtools/reach.mjs share it.
// Speeds are tiles per second. x is the player's centre, y the feet.

import { SOLIDS, ONEWAYS, LADDERS, GATES, LIFT, roofTop, EAVE, ROOF_T, HOUSE_W, SKYLIGHT, X_MIN, X_MAX } from './level.js';
import { stepBooks } from './books.js';

export const T = { run: 9, accel: 70, airAccel: 45, jump: 17, gravity: 45, fall: 20, climb: 6, coyote: .1, buffer: .13, cut: .45 };
const LIGHT = 3; // tiles per second: a gentler touch does not set a springy level off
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
export const solidsAt = bucket(SOLIDS), onewaysAt = bucket(ONEWAYS), gatesAt = bucket(GATES);

export const createPlayer = (at) => ({ x: at.x, y: at.y, vx: 0, vy: 0, ground: true, ladder: null, coyote: 0, buffer: 0, drop: 0, face: 1, crouch: false, thin: false, bounced: false, minds: {} });

// what would hit the head on standing up from a crouch
const blocks = (p, s) => p.x + HALF > s.x + .001 && p.x - HALF < s.x + s.w - .001 && p.y - CROUCH >= s.y + s.h - .02 && p.y - HEIGHT < s.y + s.h;

function touchGate(p, g, world) {
  if (g.secret || world.open.has(g.id)) return;
  if (p.x + HALF + .15 < g.x || p.x - HALF - .15 > g.x + g.w || p.y + .15 < g.y || p.y - HEIGHT - .15 > g.y + g.h) return;
  const side = g.w < g.h ? (p.x < g.x + g.w / 2 ? 'l' : 'r') : (p.y <= g.y + .1 ? 't' : 'b');
  if (g.unpowered && world.items.has('power')) { world.onLocked?.(g); return; }
  // the thing that opens it may be still on its way (carried.js)
  if (g.item && world.items.has(g.item) && world.onUse?.(g)) return;
  if (g.item ? world.items.has(g.item) : g.from === side) { world.open.add(g.id); world.onOpen?.(g); } else world.onLocked?.(g);
}

export const overShaft = (p) => p.x > LIFT.x && p.x < LIFT.x + LIFT.w && LIFT.stops.some((y) => Math.abs(p.y - y) < .3);
// `blown` and `sparked`: seconds since the top button's lamp blew and since its wire was
// last set sparking; undefined while the lamp is whole. js/lift.js draws them.
export const createLift = () => ({ y: LIFT.home, target: LIFT.home, riding: false, shelter: 0 });
const SHELTER = .5; // seconds after a ride during which nothing hurts him yet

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
        if (to === 0) { lift.blown ??= 0; lift.sparked = 0; world.onLift?.('broken'); }
        else if (stops[to] !== undefined) { lift.target = stops[to]; lift.riding = true; }
      }
    }
  }
  lift.shelter = lift.riding ? SHELTER : Math.max(0, lift.shelter - dt);
  if (lift.riding && (!inside || p.y < lift.y - .5)) lift.riding = false;
  const d = Math.max(-speed * dt, Math.min(speed * dt, lift.target - lift.y));
  lift.y = Math.abs(lift.target - lift.y - d) < 1e-6 ? lift.target : lift.y + d;
  if (lift.riding) { p.y = lift.y; p.vy = 0; p.ground = true; if (lift.y === lift.target) lift.riding = false; }
}

// input: { x: -1..1, y: -1..1 (up negative), jump: pressed now, held }
export function step(p, input, world, dt) {
  const near = gatesAt(p.x);
  for (const g of near) touchGate(p, g, world);
  const gates = near.filter((g) => !world.open.has(g.id));
  if (input.x) p.face = Math.sign(input.x);
  p.buffer = input.jump ? T.buffer : p.buffer - dt;
  p.drop -= dt; p.bounced = false;

  if (!p.ladder && Math.abs(input.y) > .5) {
    p.ladder = LADDERS.find((l) => (!l.secret || world.open.has(l.secret)) && Math.abs(p.x - l.x) < .6 && (input.y < 0 ? p.y > l.top + .05 && p.y < l.bottom + .1 : p.y > l.top - .1 && p.y < l.bottom - .1)) ?? null;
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

  // crouch: down on the ground, staying put. Standing up waits for room
  // overhead, and only there does the player creep, to get back out
  const cramped = p.crouch && (near.some((g) => !world.open.has(g.id) && blocks(p, g)) || solidsAt(p.x).some((s) => blocks(p, s))
    || (p.x > -EAVE && p.x < HOUSE_W + EAVE && p.y > roofTop(p.x) + ROOF_T && p.y - HEIGHT < roofTop(p.x) + ROOF_T));
  p.crouch = cramped || (p.ground && input.y > .5 && !overShaft(p));
  const height = p.crouch ? CROUCH : HEIGHT;
  // down and jump on something thin drops through it instead of jumping
  if (input.jump && input.y > .5 && p.ground && p.thin && !overShaft(p)) { p.drop = .2; p.buffer = 0; }

  const accel = (p.ground ? T.accel : T.airAccel) * dt, want = input.x * (p.crouch && p.ground ? (cramped ? CREEP : 0) : T.run);
  p.vx += Math.max(-accel, Math.min(accel, want - p.vx));
  p.coyote = p.ground ? T.coyote : p.coyote - dt;
  let jumped = false;
  if (p.buffer > 0 && p.coyote > 0) {
    p.buffer = p.coyote = 0; p.vy = -T.jump; p.ground = false; p.cut = false; jumped = true;
  }
  if (p.vy < 0 && !input.held && !p.cut) { p.vy *= T.cut; p.cut = true; }
  p.vy = Math.min(T.fall, p.vy + T.gravity * dt);

  const prevX = p.x, prevY = p.y, wasGround = p.ground;
  p.x += p.vx * dt;
  p.x = Math.max(X_MIN + HALF, Math.min(X_MAX - HALF, p.x));
  const solids = [...solidsAt(p.x), ...gates];
  for (const s of solids) {
    if (p.x + HALF <= s.x || p.x - HALF >= s.x + s.w || p.y <= s.y + .001 || p.y - height >= s.y + s.h - .001) continue;
    if (wasGround && p.y - s.y < .4) { p.y = s.y; continue; }
    if (prevX + HALF <= s.x + .02) p.x = s.x - HALF; else if (prevX - HALF >= s.x + s.w - .02) p.x = s.x + s.w + HALF; else continue;
    p.vx = 0;
  }

  const feet = p.y, speed = p.vy;
  p.y += p.vy * dt;
  p.ground = false;
  const land = (y) => { p.y = y; p.vy = 0; p.ground = true; };
  for (const s of solids) {
    if (p.x + HALF <= s.x + .001 || p.x - HALF >= s.x + s.w - .001) continue;
    if (p.vy >= 0 && feet <= s.y + .02 && p.y >= s.y) land(s.y);
    else if (p.vy < 0 && feet - height >= s.y + s.h - .02 && p.y - height < s.y + s.h) { p.y = s.y + s.h + height; p.vy = 0; }
  }
  if (p.ground) p.thin = false;
  let on = null;
  if (p.vy >= 0 && p.drop <= 0) for (const o of onewaysAt(p.x)) {
    if (p.x + HALF <= o.x || p.x - HALF >= o.x + o.w || (o.kind === 'landing' && world.lift?.riding)) continue;
    if (feet <= o.y + .02 && p.y >= o.y) { land(o.y); p.thin = true; on = o; }
  }
  // a springy level throws him up, his feet `bounce` tiles above it, unless down is held
  if (on?.bounce && speed > LIGHT && input.y <= .5) {
    const g = T.gravity * dt / 2;
    p.vy = -g - Math.sqrt(g * g + 2 * T.gravity * on.bounce); p.ground = p.thin = false; p.coyote = 0; p.cut = p.bounced = true;
  }

  const lift = world.lift;
  if (lift && p.vy >= 0 && p.x + HALF > LIFT.x && p.x - HALF < LIFT.x + LIFT.w && (lift.riding || (feet <= lift.y + .02 && p.y >= lift.y))) land(lift.y);

  // roof: a floor from above, a ceiling from below, with the skylight's hole
  if (p.x > -EAVE && p.x < HOUSE_W + EAVE) {
    const top = roofTop(p.x), before = roofTop(prevX);
    const inHole = Math.abs(p.x - SKYLIGHT) < .6;
    if (prevY <= before + .05) {
      if (!inHole && !jumped && p.vy >= 0 && (p.y >= top || (wasGround && top - p.y < .4 && !p.ground))) land(top);
    } else if (!inHole && prevY - height >= before + ROOF_T - .3 && p.y - height < top + ROOF_T) {
      p.y = top + ROOF_T + height; p.vy = Math.max(0, p.vy);
      if (p.y > feet + .001 && wasGround) { p.x = prevX; p.y = prevY; p.vx = 0; land(prevY); }
    }
  }
}
