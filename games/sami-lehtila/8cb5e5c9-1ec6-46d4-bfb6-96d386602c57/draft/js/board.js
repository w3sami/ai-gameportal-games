// A skateboard he rides (kit.js, `board`). It waits in its place, takes him along when he touches it and rolls one way by itself. On the
// ground the way it goes speeds it up while held, the other way slows it down, and in the air its speed stays. A jump on it is an ollie:
// the board comes along, whatever he steers. A second jump in the same flight is an ordinary one, and the board rolls on under him. He keeps
// its speed and comes down on it again, unless he steers after that jump: then he is off it (Sami 1.1.2027). One that rolls up to him from behind as he stands or walks takes him along too (Sami 1.1.2027). The way it goes, held since the
// ground, is no steering until it is let go. A jump off a ramp is a backward somersault, which is only seen: what hits him does not turn. Down held he crouches on it, on the ground and in the air, and its speed is as before. The board is back in its place with his next life, and when he stands far from it.
// p.board: null while every board is in its place, else { id, way, x, y, vy, v: its speed, on: is he riding it, fly: is he in the air since
// he rode it, after: has it been well behind him since he left it or it passed him, so that it comes after him, over: is he still in the air with its speed, spent: is the second jump used, held: the direction held since the ground, -1, 0
// or 1, low: does he crouch on it, big: does he jump off the ramp ahead, kicked: the one he jumped off in this flight, spin: how far
// the somersault is, 0..1, or null, turns: the seconds it takes, mid: how high over the ground its middle is, stuck, raise: how far up he is on it, 0..1, lift: how many
// tiles a ramp holds it up, rolled: how much of the way to the next squeak of its wheels it has come, 0..1, brake: how hard he
// brakes, 0..1, scrape: seconds to the next breath of that sound, sparks: what flies from it then, tilt, roll, slip: how far the board is seen from its place }. No DOM.
import { BOARDS, EAVE, KICKERS, HOUSE_W, LAWN_W, X_MAX, roofTop } from './level.js';
import { emit } from './events.js';
import { T, onewaysAt, solidsAt } from './player.js';

/** Tiles a second: by itself, slowed down and sped up; and how many tiles high an ollie and a jump off a ramp (kit.js, `kicker`) are. The panel "Säädöt" changes these. */
export const BOARD = { speed: 10, slow: 6, fast: 14, ollie: 1.55, air: 5 };
export const DECK_H = .2; // tiles from the wheels' ground to its upper side
const GAINS = 30, TURNS = 8, AHEAD = 3; // tiles a second, each second: as it sets off, until it is at its slowest, and as he changes its speed; how much faster than the board he goes when he steers the way it goes
const TOUCH = .5, CATCH = 1, LEVEL = .35; // tiles: how near he takes a waiting board, and lands on a rolling one; how much their heights may differ
const NOSE = .6, STEP = .4; // from its middle to its end; what is lower than this it rolls over
const EARLY = .12, LATE = .15, LOW = 2.6; // seconds: how long before a ramp and after its lip a press still counts for it; how many tiles over the lip he may be then
const SPIN = .9, STANDS = .95, CROUCHES = .6; // the share of the time up and down again that a somersault takes; tiles: the middle of him and the board
const SQUEAKS = [2, 6]; // squeaks of its wheels a second, at its slowest and at its fastest (Sami 1.1.2027)
const SCRAPE = .14, SPARKS = 380, FALLS = 26, GLIDES = .4; // seconds from one breath of the scrape to the next (sounds/common.js, `brake`), which overlap; sparks a second, and how they fall; how hard it still is once it goes no slower
const SHINES = ['#ffffff', '#fffbe6', '#fff6c8', '#ffee90', '#ffe45c']; // the sparks: from white to yellow
const BEHIND = .9; // tiles: how far behind him a rolling board has to have been to take him along
const AWAY = 16; // tiles from him, and it is back in its place

const wayOf = (x) => (Math.abs(x) > .3 ? Math.sign(x) : 0);
/** The speed he asks for: x is how far he leans the way it goes, -1..1. */
const wantedAt = (x) => { const { speed, slow, fast } = BOARD; return speed + (x > 0 ? Math.max(0, fast - speed) : Math.max(0, speed - slow)) * Math.max(-1, Math.min(1, x)); };
const under = (q, x) => x > q.x && x < q.x + q.w;
/** Does he stand on a level where no jump works? */
const noJumpAt = (p) => [...onewaysAt(p.x), ...solidsAt(p.x)].some((q) => q.nojump && Math.abs(q.y - p.y) < .03 && p.x + .35 > q.x && p.x - .35 < q.x + q.w);
/** How far it is to the lip of a ramp in the way it goes, less than 0 after it. */
const toLip = (b, q, x) => (q.x - x) * b.way;
/** The ramp for which a press counts here, if any. */
const rampAt = (b, p) => KICKERS.find((q) => { const d = toLip(b, q, p.x); return q.way === b.way && d < q.w + EARLY * b.v && d > -LATE * b.v && p.y < q.y + 1 && p.y > q.y - LOW; });
/** `flips`: with a somersault, which is over by the time he is back at the height of the lip. */
function kick(p, b, q, high, flips) {
  b.v = Math.max(b.v, q.least); p.vy = -Math.sqrt(2 * T.gravity * high);
  if (flips) { b.spin ??= 0; b.turns = -2 * p.vy / T.gravity * SPIN; }
  b.big = false; p.ground = false; p.cut = true; p.vx = p.flung = b.way * b.v;
}
function letOff(p, b) { b.on = false; b.brake = 0; b.vy = Math.max(0, p.vy); }

/** Its wheels squeak with the sound of those of the suitcase, the faster the oftener, but not in the air (Sami 1.1.2027). by: how far it has come in dt. */
function squeak(b, by, dt) {
  if (b.air || b.stuck || !(dt > 0)) return;
  const { slow, fast } = BOARD, [least, most] = SQUEAKS, v = Math.abs(by) / dt, k = Math.min(1, (v - slow) / Math.max(.1, fast - slow));
  const often = k < 0 ? least * v / slow : least + (most - least) * k;
  b.rolled += dt * often; if (b.rolled >= 1) { b.rolled %= 1; emit('suitcase', { x: b.x, y: b.y, often }); }
}

/** While he brakes on the ground it scrapes, and sparks fly back and up from its hind wheels (Sami 1.1.2027). */
function scrape(b, dt) {
  const r = Math.random, hard = b.air || b.stuck ? 0 : b.brake;
  for (const q of b.sparks) { q.age += dt; q.vy += FALLS * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
  if (b.sparks.length) b.sparks = b.sparks.filter((q) => q.age < q.life && q.y < q.low - (q.x - q.from) * q.slope + .05);
  b.scrape = hard ? b.scrape - dt : 0; if (!hard) return;
  if (b.scrape <= 0) { b.scrape += SCRAPE; emit('brake', { x: b.x, y: b.y, hard }); }
  const x = b.x - b.way * .42, slope = Math.abs(b.y - roofTop(b.x)) < .1 ? (roofTop(x - .5) - roofTop(x + .5)) : 0;
  for (let n = SPARKS * hard * dt + r(); n >= 1; n--) b.sparks.push({ x, y: b.y - .05, from: b.x, low: b.y, slope, vx: -b.way * (1 + r() * 6 * hard), vy: -(1.5 + r() * 6.5 * hard), age: 0, life: .2 + r() * .36, wide: .024 + r() * .02, color: SHINES[Math.floor(r() * SHINES.length)] });
}

/** Before his step: what he presses, as the rest of the step is to take it. */
export function rideBoard(p, input, dt) {
  if (p.nojump) { p.buffer = p.coyote = 0; input = { ...input, jump: false }; }
  const b = p.board; if (b) b.brake = 0; if (!b || p.ladder || p.rope) return input;
  b.low = b.on && input.y > .5;
  if (b.on && p.ground) {
    const goal = wantedAt(input.x * b.way), most = (b.v < Math.min(goal, BOARD.slow) ? GAINS : TURNS) * dt;
    b.v += Math.max(-most, Math.min(most, goal - b.v)); b.spent = false; b.held = wayOf(input.x);
    if (b.held === -b.way) b.brake = b.v > BOARD.slow + .3 ? 1 : GLIDES;
    const q = rampAt(b, p), d = q && toLip(b, q, p.x), press = input.jump || p.buffer > 0; b.kicked = null; b.big = !!q && (b.big || press);
    if (q && d < b.v * dt && (b.big || d > -.05)) { b.kicked = b.big ? q : null; kick(p, b, q, b.big ? q.air ?? BOARD.air : q.roll, b.big); } // a press before the lip waits for it
    else if (press && !q) { p.vy = -Math.sqrt(2 * T.gravity * BOARD.ollie); p.ground = false; p.cut = true; }
    p.vx = p.flung = b.way * b.v; p.face = b.way; p.buffer = p.coyote = 0;
    return { ...input, x: 0, y: 0, jump: false };
  }
  if (!b.on && !b.fly) return input;
  const way = wayOf(input.x); if (way !== b.held) b.held = 0;
  if (!b.on && b.over && way && (!b.held || way !== b.way)) { b.over = false; p.flung = way === b.way ? b.way * (b.v + AHEAD) : 0; } // he steers off it
  const near = input.jump && b.on && rampAt(b, p);
  if (near && near !== b.kicked) { kick(p, b, near, near.air ?? BOARD.air, true); b.kicked = near; input = { ...input, jump: false }; } // in the air by it: just thrown up, or in an ollie
  if (input.jump && !b.spent) { if (b.on) letOff(p, b); b.spent = true; p.vy = -T.jump; p.cut = false; p.buffer = p.coyote = 0; input = { ...input, jump: false }; }
  if (b.on) p.buffer = p.coyote = 0;
  return b.over ? { ...input, x: 0, y: 0 } : input;
}

/** The board by itself: it rolls, falls from an edge and stops at what is in its way. */
export function rollBoard(p, dt) {
  const b = p.board; if (!b) return;
  if (b.on) letOff(p, b);
  scrape(b, dt);
  const was = b.y, x = b.x + (b.stuck ? 0 : b.way * b.v * dt), nose = x + b.way * NOSE;
  if (!b.stuck && (nose < LAWN_W || nose > X_MAX || solidsAt(nose).some((q) => under(q, nose) && q.y < was - STEP && q.y + q.h > was - DECK_H))) { b.stuck = true; return; }
  b.x = x; b.roll += b.stuck ? 0 : b.way * b.v * dt; b.vy = Math.min(T.fall, b.vy + T.gravity * dt); b.y += b.vy * dt;
  const tops = [...solidsAt(x), ...onewaysAt(x)].filter((q) => under(q, x)).map((q) => q.y); if (x > -EAVE && x < HOUSE_W + EAVE) tops.push(roofTop(x));
  const down = b.air ? 0 : STEP, floor = Math.min(...tops.filter((y) => y >= was - STEP && y <= b.y + down));
  b.air = floor === Infinity; if (!b.air) { b.y = floor; b.vy = 0; } squeak(b, b.v * dt, dt);
}

/** After his step: the board goes with him or by itself, and he may have come to one. */
export function afterBoard(p, dt) {
  p.nojump = p.ground ? noJumpAt(p) : false;
  let b = p.board; const k = 1 - Math.exp(-18 * dt);
  if (b) {
    if (b.on) {
      const wall = !p.vx, by = p.x - b.x; b.roll += by; b.x = p.x; b.y = p.y; b.air = !p.ground; squeak(b, by, dt); scrape(b, dt);
      if (wall) { b.stuck = p.ground; letOff(p, b); b.fly = b.over = !p.ground; }
      else b.fly = b.over = true;
    } else rollBoard(p, dt);
    const lead = (p.x - b.x) * b.way; if (b.on || lead < -TOUCH) b.after = false; else if (lead > BEHIND) b.after = true; // how far he is ahead of it
    if (!b.on && p.ground) {
      const comes = b.after && !b.air && lead < TOUCH && !p.ladder && !p.rope;
      if ((b.fly ? Math.abs(lead) < CATCH : comes) && !b.stuck && Math.abs(b.y - p.y) < LEVEL) { Object.assign(b, { on: true, fly: true, over: true, after: false, slip: b.x - p.x, x: p.x, y: p.y, air: false }); p.vx = b.way * b.v; } else b.fly = b.over = false;
    }
    b.mid += ((p.crouch ? CROUCHES : STANDS) - b.mid) * k;
    if (b.spin !== null) { b.spin += dt / (p.ground ? Math.min(b.turns, .2) : b.turns); if (b.spin >= 1 || p.ladder || p.rope) b.spin = null; }
    b.slip *= 1 - k; b.raise += ((b.on ? 1 : 0) - b.raise) * k;
    const up = b.on && !b.air && KICKERS.find((q) => q.way === b.way && toLip(b, q, b.x) >= 0 && toLip(b, q, b.x) < q.w && Math.abs(b.y - q.y) < 1);
    b.lift = up ? up.h * (1 - toLip(b, up, b.x) / up.w) : b.lift * (1 - k);
    const [ahead, behind] = [b.x + .3, b.x - .3].map(roofTop), slope = Math.abs(b.y - roofTop(b.x)) < .1 ? Math.atan2(ahead - behind - (up ? up.h / up.w * .6 * b.way : 0), .6) : 0;
    b.tilt += ((b.air ? (b.on && p.vy < 0 ? -.5 * b.way : slope) : slope) - b.tilt) * k;
    if (!b.on && (p.ladder || p.rope)) b.fly = b.over = false;
    if (!b.on && !b.fly && Math.hypot(b.x - p.x, b.y - p.y) > AWAY) b = p.board = null;
  }
  if (b?.on || !p.ground) return;
  const q = BOARDS.find((o) => o.id !== b?.id && Math.abs(o.x - p.x) < TOUCH && Math.abs(o.y - p.y) < LEVEL); if (!q) return;
  p.board = { id: q.id, way: q.way, x: p.x, y: p.y, vy: 0, v: Math.max(4, p.vx * q.way), on: true, fly: true, over: true, after: false, spent: false, held: 0, stuck: false, air: false, raise: 0, lift: 0, rolled: .7, brake: 0, scrape: 0, sparks: [], kicked: null, spin: null, turns: 1, mid: STANDS, big: false, tilt: 0, roll: 0, slip: q.x - p.x };
}

/** How far a somersault has turned him and the board, in radians. */
export const spinOf = (b) => (b && b.spin !== null ? -b.way * 2 * Math.PI * (b.spin * .5 + b.spin * b.spin * (3 - 2 * b.spin) * .5) : 0);
/** Every board as it is now, to be drawn: { x, y, tilt, roll, way, turned, mid: how high the middle of its turn is }. */
export const boardsNow = (p) => BOARDS.map((q) => (p.board?.id === q.id ? { ...p.board, x: p.board.x + p.board.slip, y: p.board.y - p.board.lift, turned: spinOf(p.board), mid: p.board.mid * p.board.raise } : { ...q, tilt: 0, roll: 0 }));
/** The sparks of a brake, each a thin streak the way it flies, in its own colour and width. */
export function drawSparks(g, X, Y, S, sparks) {
  const long = .025; g.save(); g.lineCap = 'round';
  for (const q of sparks) { const k = q.age / q.life; g.globalAlpha = 1 - k ** 4; g.strokeStyle = q.color; g.lineWidth = Math.max(.8, S * q.wide); g.beginPath(); g.moveTo(X(q.x), Y(q.y)); g.lineTo(X(q.x - q.vx * long), Y(q.y - q.vy * long)); g.stroke(); }
  g.restore();
}
/** A skateboard, 0,0 on the ground under its middle; way: where its nose is, roll: how far it has rolled. */
export function drawBoard(g, { way = 1, tilt = 0, roll = 0, turned = 0, mid = 0 }) {
  const shape = (color, ...p) => { g.fillStyle = color; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
  g.save(); g.translate(0, -mid); g.rotate(turned); g.translate(0, mid); g.rotate(tilt); g.scale(way, 1);
  for (const x of [-.36, .36]) {
    shape('#8d97a6', x - .05, -.14, x + .05, -.14, x + .03, -.07, x - .03, -.07);
    g.save(); g.translate(x, -.075); g.rotate(roll / .075 * way); shape('#ffd24a', ...Array.from({ length: 8 }, (_, i) => [Math.cos(i * Math.PI / 4) * .08, Math.sin(i * Math.PI / 4) * .08]).flat()); shape('#a8641e', -.035, -.035, .035, -.035, .035, .035, -.035, .035); g.restore();
  }
  shape('#e8337f', -.74, -.27, -.52, -.17, .52, -.17, .76, -.29, .74, -.22, .54, -.11, -.54, -.11, -.72, -.2);
  shape('#2b2440', -.74, -.27, -.52, -.17, .52, -.17, .76, -.29, .75, -.25, .53, -.145, -.53, -.145, -.73, -.235);
  g.restore();
}
