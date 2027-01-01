// The house is clean, and Viljo sleeps in his den. He lights the moon, jumps on the waterbed and falls asleep; the dark closes round his
// head, he dreams of the lift's lamp that blew, wakes with a start and digs out his tools. He is moved by the game's own keys (`act`),
// so that he walks, jumps and lies down as he always does. The times are counted from the moment he lies down. No DOM.
import { PASSAGE, LOFT } from './house.js';
import { BED, MOODS } from './rooms/loft-plan.js';
import { bedFrame, mattress } from './furniture/loft.js';
import { bubble } from './thought.js';
import { liftCar } from './lift.js';
import { restAt } from './rest.js';
import { emit } from './events.js';
import { fountainThought } from './race.js';
import { line, place, poly, rect, ring, rnd } from './paint.js';

/** Seconds from when he lies down. */
const ZS = 5, EVEN = 15, SLOWS = 13.4, BLACK = SLOWS + (EVEN - SLOWS) * 3, DREAMS = BLACK, BLOWS = DREAMS + 2.5, BURSTS = BLOWS + .9, WAKES = BURSTS + .5, SHAKES = WAKES + .8, HOPS = SHAKES + 1.2, KNEELS = HOPS + 1.1, SHOWS = KNEELS + 1.3, END = SHOWS + 1.7;
// The dark closes evenly until SLOWS, at a pace that would have it shut at EVEN. The rest takes three times as long, ever slower, and as it stands the dream begins. The dream bursts first, and half a second later he starts up (Sami 29.12.2026)
const CREEP = 1.9, EACH = .22, TIMES = 4, SHAKE = EACH * TIMES, LOST = 14, GROW = .6, GOES = .25; // seconds the dream takes from his ear to its place; one shake of his head to both sides, how many; seconds after which he is put to bed however he got stuck; seconds a bubble comes, and goes
const PACE = .5, WAITS = .5, SEES = .9; // how fast he walks, of a run; seconds he stands as he has come up and before the switch, and looks at the light
const HEAD = .62, WIDE = 2.6; // tiles: what is seen of him in the dark, and after the start
const MOON = LOFT.x + MOODS.find(([name]) => name === 'chill')[1], MIDDLE = LOFT.x + BED.x + 1.75, LEAP = LOFT.x + BED.x - 1.35, UNDER = LOFT.x + BED.x - .5; // UNDER: where he reaches under the bed
const BESIDE = PASSAGE.x + .42, LEAVES = 3; // where he stops, beside the ladder and near enough to take it, away from the switch by the bed; seconds the walk there lasts at most
const clamp = (k) => Math.max(0, Math.min(1, k)), smooth = (k) => { const c = clamp(k); return c * c * (3 - 2 * c); }, mix = (a, b, k) => a + (b - a) * k;
/** How far the dark has closed, 0..1. */
const closed = (a) => { const at = (SLOWS - ZS) / (EVEN - ZS); return a < SLOWS ? clamp((a - ZS) / (EVEN - ZS)) : at + (1 - at) * (1 - (1 - clamp((a - SLOWS) / (BLACK - SLOWS))) ** 3); };
const DT = 1 / 60, STILL = { x: 0, y: 0, jump: false, held: false };

// ---- the last piece is taken: he dances where he stands. [the move and its key (hero.js), seconds]
const MOVES = [['alive', 'up', .36], ['alive', 'down', .36], ['alive', 'up', .36], ['alive', 'down', .36], ['hat', 'up', .65], ['split', 'jump', .9]];
/** Has he taken the last piece, and his feet on something? */
export const isGlad = (p, world) => world.finale === 'clean' && p.ground && !p.behind && !p.ladder && !p.rope && !p.board?.on && !p.slide && !p.lying && !p.dance;
export function createCheer(p) {
  let began = null, n = -1, next = 0, over = false;
  return {
    id: 'cheer', on: false, still: true,
    step(t) {
      if (over) return true; began ??= t; p.vx = 0; if (t < next) return false;
      if (++n >= MOVES.length) return true;
      const [move, key, time] = MOVES[n], hit = n === MOVES.length - 1; next = t + time;
      p.dance = { move, key, at: t, time, hit, done: n + 1, of: MOVES.length }; emit('dance', { x: p.x, y: p.y, key, hit }); return false;
    },
    skip() { return over = true; },
    end() { p.dance = null; },
    draw() {},
  };
}

/** Has he come up to his den with the house clean? */
export const isBedtime = (p, world) => world.finale === 'bed' && p.ground && !p.behind && !p.ladder && p.x > LOFT.x && p.x < LOFT.x + LOFT.w && p.y > LOFT.y - 6 && p.y < LOFT.y + .1;

/** `act(keys, press)`: one step of the game with these keys, `press` whether up works the switch he is at. `mood()`: the light of the den. */
export function createNap(p, { act, mood }) {
  let began = null, slept = null, told = 0, stood = WAITS, lit = false, over = false;
  const since = (t) => (slept === null ? -1 : t - slept);
  const TELLS = [[BLOWS, 'lamp-pop'], [BURSTS, 'smoke-puff'], [WAKES, 'bounce'], [SHOWS, 'found']];
  /** Keys that walk him to x; null as he stands there. */
  const walk = (x) => { const d = x - p.x; return Math.abs(d) < .12 ? (Math.abs(p.vx) < .3 ? null : STILL) : { ...STILL, x: Math.sign(d) * Math.min(PACE, .2 + Math.abs(d) * .3) }; };
  function toBed(t) {
    if (stood > 0) { stood -= DT; act(STILL); return; }
    if (mood() !== 'chill') { const keys = walk(MOON); if (keys) act(keys); else if (!lit) { lit = true; stood = WAITS; act(STILL); } else { act(STILL, true); stood = SEES; lit = false; } return; }
    if (t - began > LOST) Object.assign(p, { x: MIDDLE, y: LOFT.y - BED.feet, vx: 0, vy: 0, ground: true });
    const up = p.y < LOFT.y - BED.feet + .3 && p.x > LOFT.x + BED.x - .2;
    if (up && p.ground) { const keys = walk(MIDDLE); act(keys ?? { ...STILL, y: restAt(p) && !p.downHeld ? 1 : 0 }); return; }
    const leaps = p.ground && p.x > LEAP - .1 && p.x < LEAP + .6;
    act({ ...STILL, x: up || !p.ground ? Math.max(-1, Math.min(1, (MIDDLE - p.x) * .6)) : p.x > LEAP + .6 ? -PACE : PACE, jump: leaps, held: !p.ground || leaps });
  }
  const head = { x: 0, y: 0 };
  return {
    id: 'nap', on: false,
    /** Seconds from its beginning to when he lies down, null before that. */
    get lead() { return slept === null ? null : slept - began; },
    /** Goes on. True as it is over. */
    step(t) {
      if (over) return true; began ??= t;
      if (slept === null) { toBed(t); if (p.lying) { slept = t; p.lying = { ...p.lying, asleep: true }; } return false; }
      const a = since(t); while (told < TELLS.length && a >= TELLS[told][0]) emit(TELLS[told++][1], { x: p.x, y: p.y });
      if (a < WAKES) { act(STILL); if (p.lying) p.lying.asleep = true; } else if (a < HOPS) { p.lying = null; p.sitting = a >= SHAKES && a < SHAKES + SHAKE ? 'shakes' : 'sits'; p.shake = Math.sin((a - SHAKES) / EACH * Math.PI * 2); } else if (a >= END) { p.showing = false; const keys = walk(BESIDE); if (!keys || a > END + LEAVES) return true; act(keys); } else {
        p.sitting = undefined; const kneels = a >= KNEELS && a < SHOWS;
        act(a < KNEELS ? { ...(p.ground && a > HOPS + .1 ? walk(UNDER) ?? STILL : { ...STILL, x: Math.max(-1, (UNDER - p.x) * .6) }), jump: a < HOPS + .05, held: a < HOPS + .1 } : { ...STILL, y: kneels ? 1 : 0 });
        if (a >= KNEELS) p.face = 1; p.reaching = a > KNEELS + .2 && a < SHOWS - .1 ? 'down' : false; p.showing = a >= SHOWS && a < END - .2;
      }
      return false;
    },
    /** Passed: he is at once where he would stop. */
    skip() { Object.assign(p, { x: BESIDE, y: LOFT.y, vx: 0, vy: 0, ground: true, ladder: null, face: 1 }); return over = true; },
    end() { Object.assign(p, { lying: null, sitting: undefined, showing: false, reaching: false }); },
    /** The picture goes nearer to his head as he sleeps, and back as he wakes. */
    near(c, t) {
      const a = since(t), k = smooth((a - 1) / (EVEN - 1)) * (1 - smooth((a - WAKES) / 1)); if (k <= 0) return c;
      return { ...c, x: mix(c.x, MIDDLE + .7, k), y: mix(c.y, LOFT.y - 2.1, k), scale: c.scale * (1 + .8 * k) };
    },
    draw(g, W, H, t, { x: cx, y: cy, scale: S }) {
      const a = since(t); if (a < 0) return;
      const up = smooth((a - WAKES) / .3); Object.assign(head, { x: p.x + mix(.78, a < HOPS ? .12 : 0, up), y: p.y - mix(.3, a < HOPS ? .85 : 1.2, up) });
      const hx = (head.x - cx) * S + W / 2, hy = (head.y - cy) * S + H / 2, far = Math.hypot(W, H);
      const tall = (n) => S * n;
      if (a > ZS && a < SHAKES + SHAKE + 1) sleepy(g, hx, hy, S, Math.min(a, WAKES) - ZS, up, a - SHAKES, p.face, t);
      // the dark: it closes to his head, jumps wider with a bounce, and goes away as he shakes it off
      const shut = closed(a), start = clamp((a - WAKES) / .28), gone = smooth((a - SHAKES) / SHAKE);
      if (shut > 0 && gone < 1) {
        const r = mix(mix(far * (tall(HEAD) / far) ** shut, tall(WIDE), start) + Math.sin(start * Math.PI) * tall(.7), far, gone);
        const shade = g.createRadialGradient(hx, hy, r * .82, hx, hy, r * 1.5), black = clamp(shut * 4) * (1 - gone);
        shade.addColorStop(0, '#05060f00'); shade.addColorStop(.45, `rgba(5,6,15,${black * .8})`); shade.addColorStop(1, `rgba(5,6,15,${black})`); g.fillStyle = shade; g.fillRect(0, 0, W, H);
      }
      if (a > DREAMS && a < BURSTS) dream(g, hx, hy, S, W, t, a);
      if (a >= BURSTS && a < BURSTS + .45) burst(g, hx, hy, S, W, (a - BURSTS) / .45);
      if (p.showing) drawTools(g, (p.x - cx) * S + W / 2, (p.y - 2.75 - cy) * S + H / 2, S * 1.7, clamp((a - SHOWS) / .22), t);
    },
  };
}

// ---- the letters of sleep
const zed = (g, x, y, size, turn, alpha) => { if (alpha <= 0) return; g.save(); g.globalAlpha *= alpha; g.translate(x, y); g.rotate(turn); g.lineJoin = g.lineCap = 'round'; line(g, '#cfe0ff', size * .2, -size * .45, -size * .5, size * .45, -size * .5, -size * .45, size * .5, size * .45, size * .5); g.restore(); };
const EVERY = .85, FLOAT = EVERY * TIMES; // seconds: TIMES of them are in the air at once
/** They rise from his head, small at first, and sway. `a`: seconds since the first. As he has woken (`up` 0..1) those in the air stay about his
 *  head, and each shake throws one off, the nearest first; `shaken`: seconds since the first shake. */
function sleepy(g, x, y, S, a, up, shaken, face, t) {
  const last = Math.floor(a / EVERY);
  for (let i = Math.max(0, last - TIMES + 1); i <= last; i++) {
    const n = last - i, k = mix((a - i * EVERY) / FLOAT, .2 + n * .17, up), size = S * (.08 + k * .13), age = shaken - (n + .5) * EACH, sway = Math.sin(k * 7 + i + up * t * 2) * .12;
    const zx = x + S * (.12 + k * .65 + sway), zy = y - S * (.3 + k * 1.7), turn = Math.sin(k * 5 + i * 2) * .3;
    if (age <= 0) { zed(g, zx, zy, size, turn, mix(Math.min(1, k * 6) * (1 - k ** 3), 1, up)); continue; }
    const way = (n % 2 ? 1 : -1) * face; zed(g, zx + way * (3.4 + rnd(n)) * age * S, zy + (-1.6 * age + 4.8 * age * age) * S, size, turn + way * age * 8, 1 - (age / .9) ** 2);
  }
}

// ---- the dream: the lift's own car, and its lamp as it blows
const BIG = 1.5; // times as large as a thought is
const EAR = [-.22, .02], STOPS = [[.27, .1], [.486, .17]], BUD = .2; // tiles from the middle of the light; where on the way the two dots stay, in radians of the oval, and their size: the first is on the edge of the light, more in it than out (Sami 29.12.2026); the size of the cloud as it leaves the second
const PUFFS = [[-.85, .1, .5], [-.45, -.4, .55], [.2, -.5, .6], [.8, -.2, .55], [.75, .3, .5], [.15, .5, .55], [-.5, .45, .5], [0, 0, .8]]; // the cloud of thought.js
/** Three balls leave his ear together, along one quarter of an oval, and grow as they go. The first stops soon and small, the second farther
 *  and a little larger, and the third goes on and becomes the cloud (Sami 29.12.2026). */
function dream(g, x, y, S, W, t, a) {
  const k = smooth((a - DREAMS) / CREEP), blown = a >= BLOWS ? a - BLOWS : undefined, u = Math.max(S * BIG, 26), side = x + u * 3.4 > W ? -1 : 1;
  const ex = x + EAR[0] * S, ey = y + EAR[1] * S, wide = x + side * u * 1.9 - ex, high = ey - Math.max(u * 1.35, y - u * 1.35), on = k * Math.PI / 2, [[near, small], [far, large]] = STOPS;
  const spot = (q) => [ex + wide * Math.sin(q), ey - high * (1 - Math.cos(q))], sizeAt = (q) => (q < near ? small * q / near : mix(small, large, clamp((q - near) / (far - near))));
  const past = clamp((on - far) / (Math.PI / 2 - far)), size = mix(BUD, 1, past), cloudy = smooth(past * 2), [cx, cy] = spot(on), bob = Math.sin(t * 2) * u * .05 * cloudy;
  const balls = STOPS.map(([stop]) => { const q = Math.min(on, stop); return [...spot(q), sizeAt(q)]; });
  if (on <= far) balls.push([cx, cy, sizeAt(on)]); else for (const [dx, dy, r] of PUFFS) balls.push([cx + dx * u * size * cloudy, cy + bob + dy * u * size * cloudy, size * mix(large / BUD, r, cloudy)]);
  for (const [color, more] of [['#1a1d2c', .07], ['#f7f8ff', 0]]) { g.fillStyle = color; for (const [bx, by, r] of balls) { g.beginPath(); g.arc(bx, by, (r + more * Math.min(1, r / small)) * u, 0, 7); g.fill(); } }
  if (cloudy > .05) inBubble(g, cx, cy + bob, u * size * cloudy, () => liftPicture(g, t, blown));
}
function burst(g, x, y, S, W, k) {
  const u = Math.max(S * BIG, 26), side = x + u * 3.4 > W ? -1 : 1, cx = x + side * u * 1.9, cy = Math.max(u * 1.35, y - u * 1.35); // where bubble puts it
  g.save(); g.globalAlpha *= 1 - k;
  for (let i = 0; i < 11; i++) { const b = i / 11 * Math.PI * 2 + rnd(i), r = u * (.7 + k * (1.1 + rnd(i + 9) * .8)); poly(g, '#f7f8ff', ...ring(9, u * .34 * (1 - k * .75)).map((v, n) => v + (n % 2 ? cy + Math.sin(b) * r : cx + Math.cos(b) * r))); }
  g.restore();
}
const inBubble = (g, cx, cy, u, fn) => { g.save(); g.translate(cx, cy); g.scale(u, u); fn(); g.restore(); };
/** The lift in the middle of a bubble, as large as the bubble holds. */
function liftPicture(g, t, blown) { g.scale(.36, .36); g.translate(-1.5, 2.15); liftCar(g, t, blown); }
/** His waterbed under the moon. */
function bedPicture(g, t) {
  poly(g, '#ffc53a', ...Array.from({ length: 22 }, (_, i) => { const out = i < 11, b = .5 + (out ? i : 21 - i) / 10 * 3.6, r = .3; return out ? [-.3 + Math.cos(b) * r, -.42 + Math.sin(b) * r] : [-.2 + Math.cos(b) * r * .8, -.48 + Math.sin(b) * r * .8]; }).flat());
  g.translate(-.77, .66); g.scale(.42, .42); bedFrame(g, BED); mattress(g, { down: 0, press: 0, at: BED.soft / 2, gone: 99, flat: 0 }, t);
}
/** The wrench and the screwdriver crossed over his head. */
export function drawTools(g, x, y, S, k, t, work = 0) {
  const size = S * (k + Math.sin(k * Math.PI) * .3); if (size <= 0) return;
  place(g, x, y, size, () => {
    g.save(); g.rotate(.62 + work); // the wrench: its jaws up
    poly(g, '#1a1d2c', -.13, .62, .13, .62, .12, -.2, .27, -.32, .27, -.66, .03, -.66, .03, -.42, -.05, -.42, -.05, -.66, -.27, -.62, -.27, -.3, -.12, -.2);
    poly(g, '#8b97a3', -.08, .57, .08, .57, .07, -.23, .22, -.35, .22, -.61, .08, -.61, .08, -.37, -.1, -.37, -.1, -.6, -.22, -.57, -.22, -.33, -.07, -.23); poly(g, '#d3dbe2', -.08, .57, -.01, .57, -.01, -.25, -.22, -.4, -.22, -.33, -.07, -.23); rect(g, '#59626a', -.03, .1, .06, .34); g.restore();
    g.save(); g.rotate(-.62 + work * .5); // the screwdriver
    poly(g, '#1a1d2c', -.15, .66, .15, .66, .15, .06, .07, .0, .07, -.68, -.07, -.68, -.07, .0, -.15, .06); rect(g, '#c8d0d8', -.03, -.64, .06, .7); poly(g, '#e2502c', -.1, .61, .1, .61, .1, .09, -.1, .09); poly(g, '#ff8a5c', -.1, .61, -.02, .61, -.02, .09, -.1, .09); g.restore();
  }, Math.sin(t * 7) * .06);
}

// ---- what he has in mind once the house is clean: his bed, after the dream the lift, and once that is mended the fountain. It comes to him
// in every room he enters, except on the shortest way there
const WAYS = { lift: ['library', 'east-corridor', 'games-room', 'east-bathroom', 'east', 'wardrobe', 'upstairs-toilet', 'bathroom', 'bedroom', 'lift-second'], fountain: ['lift-second', 'lift-first', 'lift-ground', 'lobby', 'pantry', 'kitchen', 'upstairs-corridor', 'hall', 'west'] };
const STAYS = 3; // seconds
/** `room`: the file of the place he is in, y his height: the yard in the east is not on the way, though the balconies over it are. Call after every step. */
export function stepUrge(world, at, t, y = 0) {
  const room = at === 'east' && y > -6 ? 'east yard' : at;
  const what = { bed: 'bed', lift: 'lift', race: world.race?.fixed ? 'fountain' : 'lift' }[world.finale]; if (!what) { world.urge = undefined; return; }
  if (world.urge?.what !== what) world.urge = { what, room, at: t }; else if (world.urge.room !== room) world.urge = { what, room, at: WAYS[what]?.includes(room) ? world.urge.at : t };
}
export function drawUrge(g, q, x, y, S, W, t) {
  const a = t - q.at, k = clamp(a / GROW) * clamp((STAYS - a) / GOES); if (k <= 0) return;
  g.save(); const [cx, cy, u, size] = bubble(g, x, y, S, W, t, k, 1, true); if (size > .05) inBubble(g, cx, cy, u * size, () => (q.what === 'bed' ? bedPicture(g, t) : q.what === 'fountain' ? fountainThought(g, t) : liftPicture(g, t, 99))); g.restore();
}
/** The way up to the den, for its makers' look at the end. */
export const FOOT = { x: PASSAGE.x, y: PASSAGE.bottom };
