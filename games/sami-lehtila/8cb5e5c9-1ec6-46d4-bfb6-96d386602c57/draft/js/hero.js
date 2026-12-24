// Ilmari as a jointed low-poly figure. Unit: tile, feet at 0,0, facing right.
// A pose is a set of joint angles (0 = hanging down, positive = forward);
// the figure eases from pose to pose, so a new move is only a new pose.

import { RUNG } from './level.js';

const C = {
  robe: ['#2fc4b2', '#1f9d95', '#14716f'], trim: ['#fff1c4', '#e2cc92'], skin: ['#ffcda6', '#e9a681', '#c47f62'],
  hair: ['#f39a3d', '#d8742a', '#a9521f'], slipper: ['#ff93bf', '#d95f94'], vest: ['#f4f1e8', '#cfcabb'], glass: ['#23253a', '#5b6bb0'],
};
const THIGH = .29, SHIN = .29, ARM = .197, FORE = .273, TORSO = .5;
/** The lengths js/ragdoll.js falls with; the forearm includes half a hand. */
export const BONES = { torso: TORSO, arm: ARM, fore: FORE + .045, thigh: THIGH, shin: SHIN };
const JOINTS = ['lean', 'head', 'armF', 'foreF', 'armB', 'foreB', 'thighF', 'shinF', 'thighB', 'shinB', 'lift', 'footF', 'footB'];
const pose = (...v) => Object.fromEntries(JOINTS.map((k, i) => [k, v[i] ?? 0]));


// Hair: each spike has a root and a tip in head space, and three joints that
// bend on springs, looser towards the tip.
// Slept on: no two spikes share a length, a width or a direction.
const SPIKES = [
  [-.19, -.2, -.37, -.15, .06], [-.2, -.27, -.47, -.31, .095], [-.2, -.34, -.38, -.52, .07], [-.15, -.4, -.31, -.7, .09], [-.1, -.42, -.13, -.62, .06],
  [-.04, -.43, -.02, -.81, .1], [.03, -.44, .2, -.69, .075], [.09, -.43, .07, -.6, .05], [.14, -.41, .36, -.62, .09], [.18, -.38, .41, -.42, .055], [.13, -.41, .3, -.33, .045],
].map(([u, v, a, b, width]) => ({ u, v, width, angle: Math.atan2(a - u, v - b), length: Math.hypot(a - u, b - v) }));
const STIFF = [330, 210, 130], DAMP = [15, 11, 8];

// Seconds from stopping to the idle pose. Until then the step waits where it
// was, no wider than HELD_STRIDE of a full one, and the next tap carries it on.
const IDLE_AFTER = 1, HELD_STRIDE = .5;

// Tiles fallen from the highest point before a fall counts as a long one: 2.2
// times his own height, just over what a jump on level ground comes down.
const LONG_FALL = 2.2 * 1.5;

// Below HELD_STRIDE of the full speed he walks, and it is all run at .9.
// Walking, the foot on the ground goes back exactly as fast as the body goes
// forward; a run has both feet in the air for part of the way.
const running = (k) => Math.max(0, Math.min(1, (k - HELD_STRIDE) / .4));
const reach = (k) => .95 * k + .15 * (1 - running(k)); // how far the thigh swings
const phasePerTile = (k) => { const walk = Math.PI / (2 * (THIGH + SHIN) * Math.sin(reach(k))); return walk + (2.1 - walk) * running(k); };

export const createHero = () => ({ ...pose(0, 0, 0, .2, 0, .2, 0, 0, 0, 0, 0),
  hair: SPIKES.map(() => STIFF.map(() => ({ a: 0, v: 0 }))), lastV: [0, 0], flap: 0, flapV: 0, phase: 0, still: 0, stride: 0, palm: 0, top: 0, tail: 0, tailV: 0, hem: 0, plant: 1, mouth: .2, brow: 0, specs: 0, specsV: 0, flare: 0, flareV: 0, squash: 0, dip: 0, dipV: 0, wasGround: true, fallV: 0 });

function wanted(h, p, t, burning) {
  const s = Math.sin(h.phase), c = Math.cos(h.phase);
  // heel first when the leg is ahead, up on the ball when it is behind, and
  // the foot dangles while it swings forward
  const ankle = (ahead, swing) => (ahead > 0 ? -.45 : .85) * ahead * ahead + .5 * Math.max(0, swing);
  let to, rate = 14;
  if (p.ladder) {
    to = pose(0, 0, 2.35 + s * .4, 3.05 - s * .15, -2.35 + s * .4, -3.05 - s * .15, .75 + s * .4, -.3 - s * .2, -.75 + s * .4, .3 - s * .2, 0, .25 - s * .25, .25 + s * .25);
  } else if (p.crouch) {
    const step = Math.min(1, Math.abs(p.vx) / 3) * .35;
    to = pose(.85, -.55, .75 - s * step, 1.7, .05 + s * step, .45, 1.6 + s * step, -.2 + s * step * .6, 1.1 - s * step, -1.35 - s * step * .4, 0, 0, .9);
    rate = 20;
  } else if (!p.ground) {
    // the back elbow is high and the fist hangs below it; in a long fall the
    // hand flies up beside the head
    const [armB, foreB] = p.y - h.top > LONG_FALL ? [-1.2, -2.6] : [-1.95, -.1];
    to = p.vy < 0
      ? pose(.08, -.12, 1.5, 2.3, armB, foreB, 1.15, -.35, -.35, -.95, 0, .45, .95)
      : pose(-.06, .12, 1.35, 2.15, armB, foreB, .55, -.1, -.25, -.6, 0, -.3, .5);
  } else if (h.stride > 0) {
    const k = h.stride, run = running(k);
    // on the ground the foot moves evenly, through the air it swings
    const even = (a) => { const u = ((a - Math.PI / 2) / Math.PI % 2 + 2) % 2; return u < 1 ? Math.asin((1 - 2 * u) * Math.sin(reach(k))) / reach(k) : Math.sin(a); };
    const wave = (a) => even(a) + (Math.sin(a) - even(a)) * run;
    const thigh = (a) => .15 + wave(a) * reach(k), bend = (q) => .25 + 1.25 * k * Math.max(0, q);
    // walking is a hungover shuffle: slouched, head down, arms just dangling a
    // little behind the legs; only a full run pumps them
    const sway = Math.sin(t * 1.6) * .03 * (1 - run), late = Math.sin(h.phase - .6 * (1 - run));
    const swing = late * (.2 + .6 * run), elbow = .3 + .95 * run;
    to = pose(.13 + .07 * run + sway, .2 - .3 * run + Math.sin(h.phase * 2) * .05 + (1 - run) * s * .04, -swing, -swing + elbow, swing, swing + elbow,
      thigh(h.phase), thigh(h.phase) - bend(c), thigh(h.phase + Math.PI), thigh(h.phase + Math.PI) - bend(-c), Math.abs(c) * .07 * k * run, ankle(s, c) * k, ankle(-s, -c) * k);
    rate = 60 - 30 * run;
  } else {
    // hungover: a slow sway, and after a while a hand to the aching head
    const sway = Math.sin(t * 1.6), ache = h.still > IDLE_AFTER + 2.5;
    to = pose(.06 + sway * .05, .14 + Math.sin(t * 1.6 - .7) * .08, ache ? 1.5 : .12 + sway * .06, ache ? 3 : .35, -.12 + sway * .06, .1, .1, -.04, -.12, -.16, 0,
      h.still > IDLE_AFTER + 5 ? -.22 * Math.max(0, Math.sin(t * 7)) : 0, 0);
    rate = 7;
  }
  if (burning && !p.ladder) { to.armF = 1.45; to.foreF = 2.1; }
  return [to, rate];
}

function advance(h, p, t, dt, burning) {
  h.phase += p.ladder ? (h.lastY - p.y || 0) * 2.6 : Math.abs(p.vx) * dt * (p.crouch ? 3.4 : phasePerTile(h.stride || HELD_STRIDE));
  h.lastY = p.y;
  h.still = p.ground && Math.abs(p.vx) < .6 ? h.still + dt : 0;
  const pace = Math.min(1, Math.abs(p.vx) / 9), held = h.still < IDLE_AFTER ? Math.min(h.stride, HELD_STRIDE) : 0;
  const before = h.stride;
  h.stride = !p.ground || p.ladder || p.crouch ? 0 : h.still ? held : Math.max(pace, HELD_STRIDE);
  if (!before && h.stride && pace < HELD_STRIDE) h.phase = Math.PI; // the first step starts from under the body
  // a lifted foot comes down only when no new tap follows
  h.plant += ((h.still > (h.stride ? .3 : 0) && !p.ladder ? 1 : 0) - h.plant) * (1 - Math.exp(-(h.stride ? 8 : 16) * dt));
  if (p.ground && !h.wasGround) { h.squash = Math.min(.14, h.fallV * .007); h.dipV += Math.min(13, h.fallV * .75); h.flareV += Math.min(9, h.fallV * .5); }
  h.top = p.ground || p.ladder ? p.y : Math.min(h.top, p.y);
  h.wasGround = p.ground; h.fallV = p.vy;
  h.palm += ((p.crouch && !burning ? 1 : 0) - h.palm) * (1 - Math.exp(-20 * dt));
  h.squash *= Math.exp(-11 * dt);
  // the knees give on landing and spring back a touch too far
  h.dipV += (-h.dip * 190 - h.dipV * 17) * dt; h.dip = Math.max(-.08, Math.min(.8, h.dip + h.dipV * dt));
  const [to, rate] = wanted(h, p, t, burning), k = 1 - Math.exp(-rate * dt);
  for (const j of JOINTS) h[j] += (to[j] - h[j]) * k;
  // the robe's hem trails the movement on a soft spring
  const pull = -Math.min(1, Math.abs(p.vx) / 9) * .85, up = p.ground || p.ladder ? 0 : Math.max(-.3, Math.min(.55, p.vy * .035));
  h.tailV += ((pull - h.tail) * 90 - h.tailV * 11) * dt; h.tail += h.tailV * dt;
  // it opens like a bell on the way down and flops wide on landing
  const open = p.ground || p.ladder ? 0 : Math.max(0, Math.min(.38, p.vy * .025));
  h.flareV += ((open - h.flare) * 150 - h.flareV * 13) * dt; h.flare = Math.max(-.1, Math.min(.6, h.flare + h.flareV * dt));
  // face: panting on the run, a shout in a fall, a wince on landing
  const falling = !p.ground && !p.ladder && p.vy > 6, running = p.ground && Math.abs(p.vx) > 6;
  const mouth = falling ? 1 : h.squash > .05 ? .05 : running ? .45 + Math.sin(h.phase * 2) * .2 : .16 + Math.max(0, Math.sin(t * .8)) * .1;
  h.mouth += (mouth - h.mouth) * (1 - Math.exp(-16 * dt));
  h.brow += ((falling ? 1 : h.squash > .05 ? -1 : h.still > IDLE_AFTER + 2.5 ? -.5 : 0) - h.brow) * (1 - Math.exp(-14 * dt));
  // the sunglasses ride up in a fall and drop back on the nose
  h.specsV += (((falling ? .035 : 0) - h.specs) * 320 - h.specsV * 16) * dt; h.specs = Math.max(-.015, Math.min(.05, h.specs + h.specsV * dt));
  h.hem += (up - h.hem) * (1 - Math.exp(-9 * dt));

  // the slipper hangs from the toes and claps back against the heel
  const loose = Math.max(0, h.footF) * .55;
  h.flapV += ((loose - h.flap) * 260 - h.flapV * 14) * dt; h.flap = Math.max(0, h.flap + h.flapV * dt);

  blow(h, [p.ladder ? 0 : p.vx * p.face, p.ladder ? 0 : p.vy], t, dt);
}

// Air drags the hair against the movement; sudden stops throw it onwards.
// v is the head's speed in the body's own frame.
function blow(h, v, t, dt) {
  const kick = v.map((q, i) => Math.max(-14, Math.min(14, h.lastV[i] - q)));
  h.lastV = v;
  const steps = Math.ceil(dt * 120), d = dt / (steps || 1);
  h.hair.forEach((joints, i) => {
    let angle = SPIKES[i].angle + h.head + h.lean * .5;
    joints.forEach((q, j) => {
      angle += q.a;
      const across = (x, y) => x * Math.cos(angle) + y * Math.sin(angle);
      q.v += across(kick[0], kick[1]) * (.35 + j * .25);
      const wind = across(-v[0], -v[1]) * (3.2 + j * 1.2) + Math.sin(t * (17 + i * 2.3) + i * 2 + j) * Math.hypot(v[0], v[1]) * .7;
      for (let n = 0; n < steps; n++) { q.v += (wind - q.a * STIFF[j] - q.v * DAMP[j]) * d; q.a += q.v * d; }
      if (Math.abs(q.a) > .75) { q.a = Math.sign(q.a) * .75; q.v *= -.2; }
    });
  });
}

// A dead body has no pose to ease towards: js/ragdoll.js gives the joints, all of
// them measured from the torso, which `roll` turns as a whole.
function flop(h, q, t, dt) {
  const ease = (rate) => 1 - Math.exp(-rate * dt), sin = Math.sin(q.roll), cos = Math.cos(q.roll);
  for (const j of ['head', 'armF', 'foreF', 'armB', 'foreB', 'thighF', 'shinF', 'thighB', 'shinB']) h[j] = q[j];
  Object.assign(h, { lean: 0, lift: 0, holds: null, palm: 0, squash: 0, dip: 0, stride: 0 });
  // the feet hang loose and give way to the floor
  for (const [foot, thigh, shin] of [['footF', 'thighF', 'shinF'], ['footB', 'thighB', 'shinB']]) {
    const y = [[thigh, THIGH], [shin, SHIN]].reduce((sum, [j, length]) => sum + Math.cos(h[j] - q.roll) * length, 0);
    let give = .5;
    while (give < 1.4 && y + Math.sin(give - h[shin] + q.roll) * .22 + .05 > q.floor) give += .1;
    h[foot] += Math.atan2(Math.sin(give - h[shin] - h[foot]), Math.cos(give - h[shin] - h[foot])) * ease(25);
  }
  const v = [q.velocity[0] * cos + q.velocity[1] * sin, q.velocity[1] * cos - q.velocity[0] * sin];
  h.tail += (Math.max(-.6, Math.min(.6, -v[0] * .06)) - h.tail) * ease(9);
  h.flare += (Math.max(0, Math.min(.35, v[1] * .025)) - h.flare) * ease(9); h.hem += (0 - h.hem) * ease(9);
  h.flap += ((q.still ? .1 : .5) - h.flap) * ease(9);
  h.mouth += ((q.still ? .55 : 1) - h.mouth) * ease(12); h.brow += ((q.still ? -.6 : 1) - h.brow) * ease(12); h.specs += ((q.still ? .02 : .05) - h.specs) * ease(12);
  blow(h, v, t, dt);
}

// On a ladder the hands and feet hold rungs. A held rung stays put in the world
// while the body passes it; then the limb lets go and swings to a rung STRIDE
// higher. All of it follows from the height alone, so any climbing speed, and
// climbing down, keeps the grip. As the climb stops, the body settles to the
// nearest rung and stands on it. Heights are relative to the player.
const HIP_UP = .56, STRIDE = 4;
// rung taken first, how high above the player it is grabbed, how long it is held (in
// rungs); a hand lets go once it is down at the shoulder
const HOLDS = [[0, 1.3, 1.33], [2, 1.3, 1.33], [2, 4.85, 1.5], [0, 4.85, 1.5]];
function climb(h, p, dt) {
  const top = p.ladder.top ?? 0, speed = dt ? Math.abs(p.y - (h.climbY ?? p.y)) / dt : 0, up = (top - p.y) / RUNG;
  if (!h.holds) { h.grip = 0; h.rung = null; }
  h.climbY = p.y;
  const rest = speed < .5;
  if (rest || h.rung === null) h.rung = top + Math.round((p.y - top) / RUNG) * RUNG;
  h.grip += ((rest ? 1 : 0) - h.grip) * (1 - Math.exp(-18 * dt));
  // the rung stood on stays within reach even when a slow frame moves the body far
  const stand = Math.max(-RUNG, Math.min(RUNG, h.rung - p.y));
  h.hang = stand * h.grip;
  // the weight moves over whichever foot is holding: +1 the front one, -1 the back
  h.sway = Math.cos((up + HOLDS[0][1] - HOLDS[0][2] / 2) * Math.PI * 2 / STRIDE) * .06 * (1 - h.grip);
  h.holds = HOLDS.map(([first, reach, held], i) => {
    const c = (up - first + reach) / STRIDE, n = Math.floor(c), q = Math.max(0, ((c - n) * STRIDE - held) / (STRIDE - held));
    const y = -((n + q * q * (3 - 2 * q)) * STRIDE + first - up) * RUNG;
    return y + ((i < 2 ? stand : stand - 4 * RUNG) - y) * h.grip;
  });
  return h.holds;
}

/** The direction midway between two, the short way round. */
export const halfway = (a, b) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) / 2;

/** Two bones from a to b: the angles of both, bending towards `side`. */
function reachFor(a, b, one, two, side) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.max(Math.abs(one - two) + .001, Math.min(one + two - .001, Math.hypot(dx, dy)));
  const first = Math.atan2(dx, dy) + side * Math.acos((one * one + d * d - two * two) / (2 * one * d));
  return [first, Math.atan2(dx - Math.sin(first) * one, dy - Math.cos(first) * one)];
}

/** Only his head, for the life counter; x, y is the neck. */
export const drawHead = (g, x, y, S) => drawHero(g, x, y, S, { x: 0, y: 0, vx: 0, vy: 0, ground: true, ladder: null, face: 1 }, 0, createHero(), false, true);

/** Draws the figure and returns its front hand, in tiles from the feet. */
export function drawHero(g, x, y, S, p, t, h, burning = false, headOnly = false) {
  let hidden = headOnly;
  const dt = Math.max(0, Math.min(.05, t - (h.t ?? t))); h.t = t;
  const limp = p.limp ?? null;
  if (h.limp && !limp) Object.assign(h, createHero(), { t }); // back on his feet, from a clean start
  h.limp = !!limp;
  if (limp) flop(h, limp, t, dt); else advance(h, p, t, dt, burning);
  const back = !!p.ladder, end = (a, angle, len) => [a[0] + Math.sin(angle) * len, a[1] + Math.cos(angle) * len];
  const poly = (color, ...pts) => { if (hidden) return; g.fillStyle = g.strokeStyle = color; g.lineWidth = .012; g.beginPath(); for (const q of pts) g.lineTo(q[0], q[1]); g.closePath(); g.fill(); g.stroke(); };
  // a limb is two facets, the lit one in front
  const limb = (a, b, wa, wb, [lit, dark]) => {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [(b[1] - a[1]) / d, -(b[0] - a[0]) / d];
    const at = (q, w) => [q[0] + n[0] * w, q[1] + n[1] * w];
    poly(dark, at(a, -wa), at(b, -wb), b, a); poly(lit, a, b, at(b, wb), at(a, wa));
  };
  // the piece behind an elbow or a knee: it fills the wedge the bend opens. It
  // points halfway between the two bones, the short way round, and its lit side
  // is the same as theirs
  const joint = (b, one, two, size, [lit, dark]) => {
    const half = halfway(one, two), at = (k) => [b[0] + Math.cos(half + k * Math.PI / 4) * size, b[1] - Math.sin(half + k * Math.PI / 4) * size];
    poly(dark, at(2), at(3), at(4), at(5), at(6)); poly(lit, at(-2), at(-1), at(0), at(1), at(2));
  };

  // hips sit where the lower foot touches the ground
  const knee = (th) => end([0, 0], th, THIGH), foot = (th, sh) => end(knee(th), sh, SHIN);
  const sole = (k) => Math.max(-.1 * Math.sin(k) + .05 * Math.cos(k), .13 * Math.sin(k) + .05 * Math.cos(k));
  // standing still, the longer leg bends its knee until both soles touch the
  // ground; the slipper makes the front leg the longer one
  const give = p.ground && !p.crouch ? Math.max(0, h.dip) : 0;
  const legs = [{ thigh: h.thighF + give, shin: h.shinF - give * 1.25, sole: sole(h.footF) + .04 }, { thigh: h.thighB + give, shin: h.shinB - give * 1.25, sole: sole(h.footB) }];
  const drop = (q, bend = 0) => foot(q.thigh + bend, q.shin - bend)[1] + q.sole;
  const [short, long] = [...legs].sort((a, b) => drop(a) - drop(b));
  let bend = 0;
  for (let step = .4; step > .0005; step /= 2) if (drop(long, bend + step) > drop(short)) bend += step;
  bend *= limp ? 0 : h.plant; long.thigh += bend; long.shin -= bend;
  const low = Math.max(...legs.map((q) => drop(q)));
  h.gap = low - Math.min(...legs.map((q) => drop(q)));
  const holds = back ? climb(h, p, dt) : (h.holds = null);
  const hip = limp ? [0, 0] : [back ? h.sway : 0, back ? h.hang - HIP_UP : -low - h.lift];
  const lean = back ? -h.sway * .9 : h.lean + give * .45;
  const chest = [hip[0] + Math.sin(lean) * TORSO, hip[1] - Math.cos(lean) * TORSO * (1 - h.squash)];
  const neck = [chest[0] + .02, chest[1] - .02];
  const bones = { armF: [ARM, FORE], armB: [ARM, FORE] };
  if (back) {
    // the solved angles become the pose, so leaving the ladder starts from them
    [[h, 'thighF', 'shinF', 1, 0], [h, 'thighB', 'shinB', -1, 1]].forEach(([, thigh, shin, side, i]) => {
      [h[thigh], h[shin]] = reachFor([hip[0] + side * .09, hip[1]], [side * .13, holds[i] - .05], THIGH, SHIN, side);
      legs[i].thigh = h[thigh]; legs[i].shin = h[shin];
    });
    [['armF', 'foreF', 1, 2], ['armB', 'foreB', -1, 3]].forEach(([arm, fore, side, i]) => {
      // the forearm and palm stay upright within a few degrees and slide up and
      // down; the upper arm stretches to meet them, which the body hides
      const a = [chest[0] + side * .17, chest[1] + .07], wrist = [side * .29, holds[i] + .05];
      const tilt = .03 + .07 * Math.max(0, Math.min(1, 1 - (a[1] - wrist[1]) / .4));
      const b = [wrist[0] + side * Math.sin(tilt) * FORE, wrist[1] + Math.cos(tilt) * FORE];
      h[arm] = Math.atan2(b[0] - a[0], b[1] - a[1]); h[fore] = Math.PI + side * tilt;
      bones[arm] = [Math.hypot(b[0] - a[0], b[1] - a[1]), FORE];
    });
  }

  // crouching, the front hand leans on the ground under the shoulder; creeping
  // out from a low place it is lifted and set down again
  let upperF = h.armF, lowerF = h.foreF;
  if (!back && h.palm > .01) {
    const creep = Math.min(1, Math.abs(p.vx) / 3), a = [chest[0] + .03, chest[1] + .07];
    const wrist = [a[0] + .13 + Math.sin(h.phase) * .1 * creep, -.085 - Math.max(0, Math.cos(h.phase)) * .06 * creep];
    // the sleeve hides the little the upper arm stretches to get there
    const long = Math.max(ARM, Math.hypot(wrist[0] - a[0], wrist[1] - a[1]) - FORE + .012);
    bones.armF = [ARM + (long - ARM) * h.palm, FORE];
    const [upper, fore] = reachFor(a, wrist, long, FORE, -1);
    upperF += (upper - upperF) * h.palm; lowerF += (fore - lowerF) * h.palm;
  }

  // every angle here is from the world's down; the fall starts from these
  if (!limp) h.skeleton = { hip, lean, head: h.head + h.lean * .5, armF: upperF, foreF: lowerF, armB: h.armB, foreB: h.foreB, thighF: legs[0].thigh, shinF: legs[0].shin, thighB: legs[1].thigh, shinB: legs[1].shin };

  g.save(); g.translate(x, y); g.scale(S * p.face, S); g.lineJoin = 'round';
  if (limp) { g.translate(0, limp.hip); g.rotate(limp.roll); }
  // lying down, cloth and hair stay on top of the floor
  const height = (q) => q[0] * Math.sin(limp.roll) + q[1] * Math.cos(limp.roll);
  const rest = (q) => { const over = height(q) - limp.floor + .02; if (over > 0) { q[0] -= Math.sin(limp.roll) * over; q[1] -= Math.cos(limp.roll) * over; } };

  // ankle: 0 = flat, positive = toes down. The toes bend back at the ball of
  // the foot, so a pushing foot keeps them on the ground.
  const leg = (thigh, shin, ankle, shift, tone, slipper, side = 1) => {
    const a = [hip[0] + shift, hip[1]], b = end(a, thigh, THIGH), c = end(b, shin, SHIN);
    joint(b, thigh, shin, .076, tone); limb(a, b, .1, .075, tone); limb(b, c, .07, .045, tone);
    if (back) { // toes on the rung and away from us: the heel and the sole's edge
      const q = (u, v) => [c[0] + u, c[1] + v];
      if (slipper) { poly(C.slipper[1], q(-.085, .015), q(.085, .015), q(.095, .055), q(-.095, .055)); poly(C.slipper[0], q(-.08, .0), q(.08, .0), q(.085, .02), q(-.085, .02)); }
      poly(tone[1], q(-.05, -.04), q(.0, -.05), q(.0, slipper ? .015 : .05), q(-.062, slipper ? .015 : .05)); poly(tone[0], q(.0, -.05), q(.05, -.04), q(.062, slipper ? .015 : .05), q(.0, slipper ? .015 : .05));
      return;
    }
    const turn = (k, o) => (u, v) => [o[0] + (Math.cos(k) * u - Math.sin(k) * v) * side, o[1] + Math.sin(k) * u + Math.cos(k) * v];
    const f = turn(ankle, c), ball = f(.13, .05), toe = turn(ankle - Math.max(0, ankle) * .85, ball);
    poly(tone[1], f(-.075, .05), ball, f(.12, .005), f(.0, -.03), f(-.065, .0)); poly(tone[0], f(-.03, -.03), f(.045, -.045), f(.125, .0), ball, f(.0, .03));
    poly(tone[0], ball, toe(0, -.05), toe(.055, -.035), toe(.085, -.005), toe(.08, 0));
    if (!slipper) { for (const u of [.03, .055]) poly(tone[1], toe(u, -.035), toe(u + .008, -.035), toe(u + .012, 0)); return; }
    const flat = turn(ankle + h.flap, ball); // the sole swings from the ball of the foot
    poly(C.slipper[1], flat(-.24, .0), flat(0, -.005), flat(0, .04), flat(-.23, .04)); poly(C.slipper[1], ball, toe(.12, -.005), toe(.11, .035), toe(0, .04));
    poly(C.slipper[0], f(.03, -.06), f(.13, -.045), toe(.085, -.05), toe(.125, 0), ball); poly(C.slipper[1], f(.03, -.06), ball, f(.05, .04));
    poly('#ffffff', f(.035, -.085), f(.085, -.13), f(.13, -.09), f(.12, -.035), f(.06, -.035)); poly('#e6dbe4', f(.085, -.13), f(.13, -.09), f(.12, -.035));
  };
  const arm = (upper, fore, shift, tone, [one, two]) => {
    const a = [chest[0] + shift, chest[1] + .07], b = end(a, upper, one), c = end(b, fore, two);
    const cuff = end(b, fore, two * .72);
    joint(b, upper, fore, .094, tone);
    limb(b, c, .045, .04, C.skin); limb(a, b, .085, .092, tone); limb(b, cuff, .092, .115, tone);
    limb(end(b, fore, two * .6), cuff, .118, .122, C.trim);
    const n = [Math.cos(fore), -Math.sin(fore)], tip = end(c, fore, .09);
    poly(C.skin[0], [c[0] - n[0] * .055, c[1] - n[1] * .055], [c[0] + n[0] * .06, c[1] + n[1] * .06], [tip[0] + n[0] * .04, tip[1] + n[1] * .04], [tip[0] - n[0] * .03, tip[1] - n[1] * .03]);
    return tip;
  };

  // seen from behind both arms are on the ladder's side, so the body covers them
  arm(h.armB, h.foreB, back ? -.17 : -.09, [C.robe[1], C.robe[2]], bones.armB);
  const armF = () => arm(upperF, lowerF, back ? .17 : .03, [C.robe[0], C.robe[1]], bones.armF);
  let hand = back ? armF() : null;
  leg(legs[1].thigh, legs[1].shin, h.footB, back ? -.09 : -.05, [C.skin[1], C.skin[2]], false, back ? -1 : 1);
  leg(legs[0].thigh, legs[0].shin, h.footF, back ? .09 : .05, [C.skin[0], C.skin[1]], true);

  // robe skirt: the front follows the front thigh, the back trails
  const reach = (th, len) => end(hip, th, len), hemY = h.hem * .35;
  const front = reach(Math.max(legs[0].thigh, legs[1].thigh) * .75 + .32 + h.flare * .8, .36), rear = reach(Math.min(legs[0].thigh, legs[1].thigh) * .55 - .38 + h.tail * .6 - h.flare, .42), mid = reach(h.tail * .25 - .02, .4);
  for (const q of [front, rear, mid]) q[1] = Math.min(q[1] - hemY, p.ground ? -.03 : 9);
  if (limp) [front, rear, mid].forEach(rest);
  poly(C.robe[2], [hip[0] - .19, hip[1] - .05], rear, mid, hip);
  poly(C.robe[1], [hip[0] - .19, hip[1] - .05], [hip[0] + .06, hip[1] - .06], mid);
  poly(C.robe[0], [hip[0] - .02, hip[1] - .06], [hip[0] + .19, hip[1] - .05], front, mid);
  poly(C.trim[1], rear, mid, [mid[0], mid[1] - .05], [rear[0] + .01, rear[1] - .055]);
  poly(C.trim[0], mid, front, [front[0], front[1] - .055], [mid[0], mid[1] - .05]);

  // torso in four facets, open at the chest
  const up = (u, v) => [hip[0] + (chest[0] - hip[0]) * v + u, hip[1] + (chest[1] - hip[1]) * v];
  poly(C.robe[2], up(-.2, -.04), up(-.24, .55), up(-.17, 1.03), up(-.04, .5));
  poly(C.robe[1], up(-.2, -.04), up(-.04, .5), up(.05, -.04)); poly(C.robe[1], up(-.17, 1.03), up(.04, 1.06), up(-.04, .5));
  poly(C.robe[0], up(.05, -.04), up(-.04, .5), up(.04, 1.06), up(.18, 1), up(.24, .5), up(.2, -.04));
  if (back) { poly(C.trim[1], up(-.12, 1.05), up(0, 1.08), up(0, .93), up(-.1, .97)); poly(C.trim[0], up(0, 1.08), up(.13, 1.04), up(.11, .96), up(0, .93)); }
  if (!back) {
    poly(C.vest[0], up(.05, 1.04), up(.17, 1), up(.215, .62), up(.14, .32)); poly(C.skin[1], up(.07, 1.04), up(.16, 1), up(.17, .8));
    poly(C.trim[0], up(.02, 1.06), up(.07, 1.05), up(.17, .28), up(.11, .26));
  }
  poly(C.trim[1], up(-.215, .1), up(-.215, .24), up(.03, .22), up(.03, .08)); poly(C.trim[0], up(.03, .08), up(.03, .22), up(.225, .24), up(.225, .1));
  // the belt is tied in front, so from behind only the band shows
  const knot = up(.14, .15);
  if (!back) for (const [a, l] of [[h.tail * .9 + .12, .26], [h.tail * .7 - .2, .2]]) { const tip = end(knot, a, l); if (limp) rest(tip); limb(knot, tip, .022, .032, C.trim); }

  // head
  const tilt = h.head + h.lean * .5;
  hidden = false;
  g.save(); if (!headOnly) g.translate(neck[0], neck[1]); g.rotate(tilt);
  poly(C.skin[2], [-.07, .06], [.08, .06], [.08, -.08], [-.07, -.08]);
  if (back) {
    poly(C.hair[1], [-.21, -.12], [-.24, -.34], [0, -.5], [.02, -.06]); poly(C.hair[0], [.02, -.06], [0, -.5], [.24, -.34], [.21, -.12]);
  } else {
    poly(C.skin[1], [-.19, -.2], [-.12, -.04], [.08, .01], [.04, -.24]); poly(C.skin[0], [.04, -.24], [.08, .01], [.2, -.04], [.25, -.24], [.2, -.42], [-.1, -.44]);
    poly(C.skin[1], [-.19, -.2], [.04, -.24], [-.1, -.44], [-.2, -.36]);
    poly(C.skin[1], [.04, -.24], [.045, -.13], [.13, -.12]); poly('#f0a184', [.07, -.19], [.15, -.19], [.13, -.125], [.08, -.13]); // cheek
    const m = h.mouth, jaw = m * .035;
    poly('#b98a74', [-.05, -.1], [-.03, -.03], [.08, .012 + jaw], [.19, -.035 + jaw], [.215, -.13], [.12, -.125], [.04, -.09]); // stubble
    poly('#a67a66', [-.05, -.1], [-.03, -.03], [.08, .012 + jaw], [.06, -.05]);
    for (const [u, v] of [[.0, -.055], [.04, -.025], [.075, -.05], [.1, -.015], [.14, -.02], [.035, -.07], [.165, -.115], [.12, -.105]]) poly('#7f5847', [u, v + jaw * .6], [u + .011, v + jaw * .6], [u + .006, v + .012 + jaw * .6]);
    // mouth: the corner stays, the lower lip drops
    poly('#5c2528', [.1, -.07], [.155, -.092], [.207, -.09], [.203, -.066 + m * .055], [.15, -.052 + m * .07]);
    if (m > .12) poly('#e6d3ae', [.162, -.087], [.204, -.088], [.203, -.079], [.165, -.077]);
    if (m > .5) poly('#d9616b', [.13, -.05 + m * .035], [.185, -.05 + m * .035], [.18, -.055 + m * .06], [.15, -.055 + m * .065]);
    poly('#c98068', [.12, -.05 + m * .06], [.15, -.052 + m * .07], [.203, -.066 + m * .055], [.196, -.046 + m * .055], [.15, -.034 + m * .068]);
    // nose, a little red this morning
    poly('#ffb793', [.2, -.27], [.265, -.225], [.325, -.17], [.22, -.145]); poly('#f08a74', [.27, -.21], [.325, -.17], [.265, -.155]); poly(C.skin[2], [.215, -.145], [.265, -.155], [.325, -.17], [.25, -.128]);
    poly(C.skin[2], [-.135, -.275], [-.05, -.295], [-.045, -.18], [-.1, -.155]); poly('#9d5f4a', [-.11, -.255], [-.07, -.265], [-.068, -.2], [-.09, -.19]); // ear
    poly(C.skin[1], [.05, -.372], [.2, -.38], [.2, -.374], [.05, -.364]); // forehead crease
    // bags under the eyes, and what the glasses hide until they ride up
    poly(C.skin[1], [.05, -.2], [.16, -.205], [.14, -.17], [.07, -.168]); poly('#a8656a', [.065, -.188], [.15, -.192], [.135, -.178], [.075, -.177]);
    poly('#fff6e6', [.08, -.255], [.15, -.26], [.15, -.205], [.085, -.205]); poly('#23253a', [.115, -.24], [.14, -.24], [.14, -.212], [.115, -.212]);
    g.save(); g.translate(.1, -.26 - h.specs); g.rotate(.045 - h.specs * 2); g.translate(-.1, .26);
    poly(C.glass[0], [-.08, -.285], [.05, -.31], [.05, -.285], [-.075, -.262]); poly(C.glass[0], [.03, -.318], [.285, -.325], [.283, -.297], [.03, -.29]);
    poly(C.glass[0], [.032, -.315], [.172, -.32], [.162, -.212], [.135, -.19], [.07, -.188], [.042, -.215]); poly(C.glass[0], [.198, -.32], [.287, -.324], [.28, -.22], [.262, -.202], [.212, -.205]);
    poly('#39406e', [.05, -.3], [.158, -.304], [.15, -.262], [.054, -.255]); poly(C.glass[1], [.062, -.3], [.105, -.302], [.078, -.21], [.06, -.225]); poly('#a9b9f2', [.118, -.302], [.132, -.303], [.105, -.212], [.096, -.212]);
    poly(C.glass[1], [.214, -.31], [.238, -.312], [.222, -.225], [.214, -.23]); g.restore();
    const lift = h.brow * .022; // brows: up in fright, down in pain
    poly(C.hair[2], [.03, -.345 - lift * 1.4], [.1, -.372 - lift], [.175, -.352 - lift * .4], [.17, -.33 - lift * .4], [.1, -.345 - lift], [.035, -.322 - lift * 1.4]);
    poly(C.hair[2], [.21, -.352 - lift * .4], [.262, -.366 - lift], [.262, -.342 - lift], [.21, -.33 - lift * .4]);
  }
  // hair on end: the crown, then each spike along its joints
  poly(C.hair[2], [-.2, -.16], [-.24, -.36], [-.08, -.48], [-.1, -.3]);
  poly(C.hair[1], [-.24, -.34], [-.19, -.44], [-.02, -.5], [.17, -.46], [.22, -.36], [-.1, -.34]);
  const spike = ({ u, v, angle, length, width }, joints, tones) => {
    let a = angle, at = [u, v]; const left = [], right = [], middle = [at];
    joints.forEach((q, j) => {
      const w = width * [1, .8, .46][j]; a += q.a;
      left.push([at[0] - Math.cos(a) * w, at[1] - Math.sin(a) * w]); right.push([at[0] + Math.cos(a) * w, at[1] + Math.sin(a) * w]);
      if (limp) {
        // turned flat along the floor when it would go through
        const turn = tilt + limp.roll, y = height(neck) + at[0] * Math.sin(turn) + at[1] * Math.cos(turn), room = Math.max(-1, Math.min(1, (y - limp.floor + .02) / (length * [.36, .34, .3][j])));
        const up = Math.atan2(Math.sin(a + turn), Math.cos(a + turn));
        if (Math.cos(up) < room) a = (up < 0 ? -1 : 1) * Math.acos(room) - turn;
      }
      at = [at[0] + Math.sin(a) * length * [.36, .34, .3][j], at[1] - Math.cos(a) * length * [.36, .34, .3][j]]; middle.push(at);
    });
    poly(tones[1], ...left, at, ...middle.slice(0, 3).reverse()); poly(tones[0], ...right, at, ...middle.slice(0, 3).reverse());
  };
  SPIKES.forEach((q, i) => spike(q, h.hair[i], i % 2 ? [C.hair[0], C.hair[1]] : [C.hair[1], C.hair[2]]));
  const b = h.hair[1].reduce((sum, q) => sum + q.a, 0) * .16;
  // a paper streamer left over from the party
  g.strokeStyle = '#ff5d8f'; g.lineWidth = .03; g.beginPath();
  for (let i = 0; i <= 14; i++) g.lineTo(-.16 - i * .012 + b * i * .12 + Math.sin(i * 1.3 + t * 2) * .035, -.46 + i * .034 - h.hem * i * .03);
  g.stroke(); g.restore(); hidden = headOnly;

  hand ??= armF();
  g.restore();
  return [hand[0] * p.face, hand[1]];
}
