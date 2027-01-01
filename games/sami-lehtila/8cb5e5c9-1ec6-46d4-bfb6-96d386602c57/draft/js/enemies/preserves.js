// preserves store: what moves there, when and where, and how it looks
import { THINGS_GREY, eyes, greyed, line, place, poly, rect, ring, shade } from '../props.js';
import { BATH, CLOTH, JAR, RED, SEALER, blob, clamp, mix, smooth } from '../rooms/preserves-plan.js';

const TAU = Math.PI * 2, wrap = (t, loop) => ((t % loop) + loop) % loop;

// ---- the jars in the bath: one after another, every other first, boils over. Its lid
// rattles, shoots straight up, rings against the shelf and drops back on its jar
const TELL = .9, UP = .34, HANG = .22, DOWN = .5, RISE = 5, SPURT = 1.5, TURNS = [0, 2, 1, 3];
/** The foot of a lid at rest: its top is flush with the level one walks on. */
const LID = BATH.h - .4;
export const lidAt = (n, round) => (t) => {
  const s = wrap(t - TURNS[n] * round / 4, round) - TELL, f = s / UP, d = (s - UP - HANG) / DOWN;
  const lift = s < 0 || d >= 1 ? 0 : f < 1 ? 1 - (1 - f) ** 2 : d < 0 ? 1 : 1 - d * d;
  const awake = s < 0 ? clamp((s + TELL) / .3) : d < 1 ? 1 : clamp(1 - (d - 1) * 1.5);
  // the lid with its teeth, and the jam that spurts after it
  const x = BATH.jars[n], up = LID + lift * RISE, parts = [{ x, up: up - .2, w: .92, h: .5 }];
  if (lift && d < 0) parts.push({ x, up: LID, w: .42, h: Math.min(lift * RISE, SPURT) });
  return { x, up, parts, n, lift, awake, boil: s < 0 ? (s + TELL) / TELL : 0, ring: d < 0 && f >= 1, land: d >= 1 ? (d - 1) * DOWN : 9,
    vy: !lift ? 0 : f < 1 ? -2 * (1 - f) * RISE / UP : d > 0 ? 2 * d * RISE / DOWN : 0, safe: lift < .02 };
};
export function lid(g, s, t) {
  const c = BATH.jams[s.n], down = s.lift * RISE, shake = s.boil ** 2;
  // the jar it belongs to, standing in the bath
  place(g, Math.sin(t * 66 + s.n) * .035 * shake, down, 1, () => {
    const deep = LID - BATH.rim + .1;
    // never quite asleep: it keeps its colour and squints at him
    greyed(.2 * (1 - s.awake), () => {
      poly(g, '#dcebee', -.46, deep, -.5, .22, -.38, .02, .38, .02, .5, .22, .46, deep); poly(g, shade(c, -.25), -.4, deep, -.43, .26, -.32, .12, .32, .12, .43, .26, .4, deep); poly(g, c, -.4, deep, -.43, .26, -.32, .12, .1, .12, .05, deep);
      poly(g, '#ffffff80', -.38, .8, -.4, .3, -.3, .2, -.31, .8);
      for (let i = 0; i < 4; i++) { const f = (t * (.5 + s.awake * 1.6) + i * .27) % 1; blob(g, shade(c, .5), .28 * Math.sin(i * 4 + s.n), deep - .1 - f * (deep - .28), .045, 6); }
    });
    place(g, 0, .54, 2, () => eyes(g, [0, 0], Math.max(.45, s.awake)));
    // jam thrown after the lid
    if (s.lift && s.vy <= 0) { const h = Math.min(down, SPURT); poly(g, shade(c, -.15), -.26, .05, -.16, -h * .6, -.24, -h * .85, 0, -h, .2, -h * .8, .15, -h * .5, .26, .05); poly(g, shade(c, .3), -.12, .05, -.06, -h * .6, .02, -h * .85, .08, .05); }
    for (let i = 0; i < 3; i++) { const f = (t * 1.4 + i / 3) % 1; if (s.awake > .3) blob(g, '#ffffff70', (i - 1) * .4 + Math.sin(t * 4 + i) * .06, -.1 - f * .7, .13 * (1 - f) * s.awake + .02, 7); }
  });
  if (s.lift) for (const d of [-.28, 0, .28]) line(g, '#ffffff80', .035, d, s.vy < 0 ? .15 : -.38, d, s.vy < 0 ? .5 : -.75);
  if (s.ring) for (const a of [-2.6, -2, -1.15, -.55]) line(g, '#ffd24a', .06, Math.cos(a) * .55, Math.sin(a) * .3 - .2, Math.cos(a) * .85, Math.sin(a) * .5 - .2);
  // the lid: a screw band with a gingham cap
  const turn = s.lift ? Math.sin(t * 24) * .16 : Math.sin(t * 58 + s.n) * .1 * shake;
  greyed(THINGS_GREY * (1 - s.awake), () => place(g, 0, -Math.abs(Math.sin(t * 40)) * .09 * shake, 1, () => {
    if (s.lift) for (let i = 0; i < 5; i++) poly(g, '#f2f8fb', -.42 + i * .17, 0, -.26 + i * .17, 0, -.34 + i * .17, .2);
    poly(g, '#a8791f', -.44, .02, -.46, -.18, .46, -.18, .44, .02); poly(g, '#ffce4a', -.44, .02, -.46, -.18, .1, -.18, .08, .02); for (let x = -.36; x < .4; x += .14) rect(g, '#a8791f', x, -.15, .03, .15);
    poly(g, CLOTH, -.45, -.16, -.36, -.3, .36, -.3, .45, -.16); for (let i = 0; i < 4; i++) poly(g, RED, -.42 + i * .22, -.16, -.34 + i * .19, -.3, -.24 + i * .19, -.3, -.31 + i * .22, -.16);
  }, turn));
}

// ---- cucumbers. They swim dimly in the giant jar, and by turns one comes up under the
// open half, gulps twice and leaps out over the rim, up under the ceiling, so that one
// can walk below it. A higher leap also takes longer: the pull down is always the same
const PULL = 30, GULP = .95, RISING = .6, ARCS = [[10.65, 9.98], [10, 10.68]];
// Where it breaks the surface, going up and coming down, green brine splashes out to both
// sides. The brine is harmless: it is no part of what bites
const WET = 1.15, SPLASH_PULL = 15;
export const cucumberAt = (n, every, high, spray) => (t) => {
  const AIR = Math.sqrt(8 * (high + .7) / PULL), loop = every * 2, s = wrap(t - n * every, loop), [from, to] = ARCS[n], start = RISING + GULP, f = (s - start) / AIR, foot = JAR.water - .7;
  const cross = (1 - Math.sqrt(1 - .7 / (high + .7))) / 2, splashes = [cross, 1 - cross].map((k, i) => ({ x: mix(from, to, k), age: (f - k) * AIR, high: spray * (i ? 1 : .8), seed: n * 2 + i })).filter(({ age }) => age >= 0 && age < WET);
  const put = (x, up, a, more) => { const c = Math.cos(a), d = Math.sin(a); return { x, up, a, n, r: .3, parts: [-.38, 0, .38].map((k) => ({ x: x + c * k, up: up + d * k, r: .31 })), splashes: splashes.map((one) => ({ ...one, dx: one.x - x, down: up - JAR.water })), ...more }; };
  // below the rim it is behind the glass
  if (f >= 0 && f < 1) { const up = foot + (high + .7) * 4 * f * (1 - f), v = (high + .7) * 4 * (1 - 2 * f) / AIR; return put(mix(from, to, f), up, Math.atan2(v, (to - from) * 5), { vy: -v, open: Math.abs(Math.sin(f * 9)), safe: up < JAR.h - .1, wet: up < JAR.water, out: up - JAR.water }); }
  if (s < start && s > RISING) return put(from, foot + Math.sin(s * 12) * .06, Math.PI / 2, { open: Math.abs(Math.sin((s - RISING) / GULP * TAU)), safe: true, wet: true, tell: (s - RISING) / GULP });
  // swimming: leaves its landing place and comes round to the take-off
  const since = f >= 1 ? (f - 1) * AIR : s + loop - start - AIR, whole = loop - AIR - GULP, k = clamp(since / whole), a = k * TAU;
  const x = mix(to, from, smooth(k)) - Math.sin(k * Math.PI) * 1.25, up = foot - Math.sin(k * Math.PI) * 1.9 + Math.sin(a) * .25;
  const turn = k < .5 ? mix(-Math.PI / 2, -Math.PI, smooth(k * 2)) : mix(-Math.PI, -Math.PI * 1.5, smooth(k * 2 - 1));
  return put(x, up, turn, { open: Math.max(0, Math.sin(t * 6)) * .5, safe: true, wet: true });
};
// facing right, 0,0 its middle; open: how far its mouth gapes
function pickle(g, open, awake, t, wet) {
  const j = .3 * open, wag = Math.sin(t * (wet ? 11 : 26)) * .12;
  greyed(THINGS_GREY * (1 - awake), () => {
    poly(g, '#1f6b2c', -.66, 0, -.98, -.24 + wag, -.86, wag * .6, -.98, .24 + wag);
    poly(g, '#8a1f3a', .3, -.2, .66, -.12 - j * .6, .66, .12 + j * .6, .3, .2);
    poly(g, '#2f8f3a', -.72, .02, -.56, .25, -.1, .33, .4, .3, .72, .16 + j, .3, .06, -.2, 0); poly(g, '#58c448', -.72, .02, -.6, -.2, -.15, -.33, .36, -.32, .68, -.18 - j, .3, -.04, -.2, .08);
    poly(g, '#a6ec74', -.55, -.18, -.15, -.29, .3, -.28, .2, -.2, -.2, -.2);
    for (const [x, y] of [[-.45, -.04], [-.22, .16], [.05, .2], [-.05, -.13], [.22, .14]]) poly(g, '#1f6b2c', x - .05, y, x, y - .07, x + .05, y, x, y + .05);
    for (let i = 0; i < 3; i++) { const x = .4 + i * .1, u = -.06 - j * (.3 + i * .25), d = .06 + j * (.3 + i * .25); poly(g, '#fff', x - .04, u - .03, x + .05, u - .05, x + .01, u + .08); poly(g, '#fff', x - .04, d + .03, x + .05, d + .05, x + .01, d - .08); }
  });
  place(g, .12, -.12, 1.35, () => eyes(g, [0, 0], awake));
}
/** What a drop that flies out comes down on: the board, the brine, the sealing machine or the floor. */
const under = (x) => x < JAR.x ? 0 : x < JAR.x + JAR.board ? JAR.h : x < JAR.x + JAR.w ? JAR.water : x < SEALER.x ? 0 : x < SEALER.x + SEALER.w ? SEALER.h : 0;
/** Brine thrown to the left and to the right; 0,0 is where the surface broke. */
function brine(g, { x, age, high, seed }) {
  const chance = (i) => { const v = Math.sin(seed * 37.7 + i * 78.233) * 43758.5; return v - Math.floor(v); };
  for (const d of [-1, 1]) {
    // a low sheet that bends outwards and sinks back
    const k = age / .42;
    if (k < 1) {
      const h = Math.sin(Math.sqrt(k) * Math.PI) * high * .42, out = d * (.35 + k * .7), foot = d * .08;
      poly(g, '#6cc04ad0', foot, .05, d * .2, -h * .5, out - d * .05, -h, out + d * .1, -h * .8, out + d * .16, -h * .95, out + d * .2, -h * .6, d * (.5 + k * .2), -h * .25, d * (.55 + k * .2), .05);
      poly(g, '#c4f28ad0', foot, .05, d * .2, -h * .5, out - d * .05, -h, d * .4, -h * .42, d * .3, .05);
    }
    for (let i = 0; i < 13; i++) {
      const c = (n) => chance(i * 4 + n + (d > 0 ? 90 : 0)), rise = high * (.25 + .75 * c(0)), v = Math.sqrt(2 * SPLASH_PULL * rise), way = d * (.35 + 2.1 * c(1)), size = .05 + .09 * c(2) ** 2;
      const at = way * age + d * .2 * c(3), up = v * age - SPLASH_PULL * age * age / 2;
      if (up < under(x + at) - JAR.water && v < SPLASH_PULL * age) continue;
      // round in front, its tail the longer the faster it goes
      const fall = SPLASH_PULL * age - v, tail = size * (1.1 + Math.hypot(way, fall) * .16);
      place(g, at, -up, 1, () => { poly(g, '#6cc04a', -tail, 0, -size * .3, -size * .9, size * .5, -size * .8, size, 0, size * .5, size * .8, -size * .3, size * .9); blob(g, '#d2f79c', size * .15, -size * .2, size * .5, 6); }, Math.atan2(fall, way));
    }
  }
}
export function cucumber(g, s, t) {
  for (const one of s.splashes) place(g, one.dx, one.down, 1, () => brine(g, one));
  // on its way left it is mirrored, so that its eyes stay on top
  const left = Math.cos(s.a) < -.01;
  place(g, 0, 0, 1, () => pickle(g, s.open, s.wet && !s.tell ? .35 : 1, t, s.wet), left ? Math.PI - s.a : -s.a, left ? -1 : 1);
  if (s.tell) for (let i = 0; i < 5; i++) { const f = (t * 2.2 + i / 5) % 1; blob(g, '#e9ffd0', Math.sin(i * 7) * .45, -.75 - f * .25, .09 * (1 - f) + .02, 6); }
  if (!s.wet) for (let i = 0; i < 6; i++) { const f = (t * 1.9 + i / 6) % 1; blob(g, i % 2 ? '#d9f7a0' : '#ffffff', Math.sin(i * 5) * .4, .4 + f * .8, .07 * (1 - f) + .01, 6); }
}

/** Eyes that stay level while what they belong to turns. */
const level = (g, open = 1.9) => { const m = g.getTransform(); g.save(); g.rotate(-Math.atan2(m.b, m.a)); place(g, 0, 0, open, () => eyes(g, [0, 0], 1)); g.restore(); };

// ---- what room.spinner whirls back and forth on a straight path; 0,0 is its middle
/** A lid seen from above: the gingham cap in its brass band. It hurts to its very rim, .52. */
export const looseLid = { w: 1.06, h: 1.06, keen: .16, cuts: [[0, 0], ...Array.from({ length: 16 }, (_, i) => [Math.cos(i * TAU / 16) * .36, Math.sin(i * TAU / 16) * .36])], draw(g) {
  g.save(); g.scale(.82, .82);
  blob(g, '#a8791f', 0, 0, .64, 18, 0); blob(g, '#ffce4a', 0, 0, .59, 18, 0);
  for (let i = 0; i < 18; i++) { const a = i * TAU / 18; line(g, '#a8791f', .035, Math.cos(a) * .5, Math.sin(a) * .5, Math.cos(a) * .62, Math.sin(a) * .62); }
  blob(g, CLOTH, 0, 0, .5, 18, 0);
  g.save(); g.beginPath(); const rim = ring(18, .5); for (let i = 0; i < rim.length; i += 2) g.lineTo(rim[i], rim[i + 1]); g.closePath(); g.clip();
  const checks = [-.42, -.14, .14, .42];
  for (const k of checks) { rect(g, '#f3a9a4', k - .07, -.5, .14, 1); rect(g, '#f3a9a4', -.5, k - .07, 1, .14); }
  for (const x of checks) for (const y of checks) rect(g, RED, x - .07, y - .07, .14, .14);
  g.restore(); level(g); g.restore();
} };

/** The long fork for fishing pickles out, with a terrified gherkin on its prongs. It hurts from
 *  end to end. */
export const pickleFork = { w: 1.6, h: 1.6, keen: .13, cuts: [[-.67, 0], [-.48, 0], [-.29, 0], [-.1, 0], [.09, 0], [.25, 0], [.5, 0], ...[.43, .59].flatMap((x) => [[x, -.23], [x, .23]]), [.7, -.14], [.7, .14]], draw(g) {
  rect(g, '#8d9ba6', -.2, -.06, .5, .13); rect(g, '#eef5fa', -.2, -.06, .5, .06);
  poly(g, '#8d9ba6', .22, -.1, .36, -.25, .74, -.24, .84, -.17, .74, -.11, .44, -.11, .44, .11, .74, .11, .84, .17, .74, .24, .36, .25, .22, .1); poly(g, '#eef5fa', .22, -.1, .36, -.25, .74, -.24, .84, -.17, .42, -.17, .36, 0, .22, 0);
  poly(g, '#1f4f8f', -.2, -.11, -.72, -.15, -.82, 0, -.72, .15, -.2, .11); poly(g, '#4aa0ff', -.2, -.11, -.72, -.15, -.8, -.02, -.2, 0); rect(g, '#ffce4a', -.24, -.13, .08, .26); for (const x of [-.4, -.62]) rect(g, '#ffe9b8', x, -.03, .06, .06);
  // the gherkin sits across the prongs, their points come out on the far side; its face stays upright
  poly(g, '#1f6b2c', .3, -.2, .38, -.34, .52, -.38, .66, -.32, .72, -.16, .72, .16, .66, .32, .52, .38, .38, .34, .3, .2); poly(g, '#7ed957', .34, -.18, .41, -.3, .52, -.34, .62, -.28, .67, -.14, .67, .14, .62, .28, .52, .34, .41, .3, .34, .18);
  for (const [x, y] of [[.4, -.24], [.62, -.2], [.4, .24], [.62, .22]]) blob(g, '#2f8f3a', x, y, .035, 6);
  const m = g.getTransform(); g.save(); g.translate(.51, 0); g.rotate(-Math.atan2(m.b, m.a));
  for (const x of [-.09, .09]) { blob(g, '#143d1a', x, -.07, .1, 9); blob(g, '#ffffff', x, -.07, .085, 9); blob(g, '#1a1018', x, -.06, .03, 6); line(g, '#143d1a', .03, x * .5, -.23, x * 1.8, -.18); }
  poly(g, '#5a1020', -.07, .06, .07, .06, .09, .15, .05, .22, -.05, .22, -.09, .15); g.restore();
} };
