// The end of the game: his wife comes home. It begins at the fountain, once he is there in time (race.js), and goes by itself in chapters:
// the yard, where he picks her flowers from the bush he slept in and the taxi brings her; the walk from there through the front door and six clean rooms to the
// lift, she more taken with each; the lift, whose way up is left full of hearts; the bedroom; and the names, which begin with his time and his deaths.
// A press passes to the next chapter. He and she are both drawn here, over the picture of the house. No DOM but the pictures of the icons.
import { drawGates } from './lift.js';
import { FLOORS, FOUNTAIN, LAWN_W, LIFT, ROOM, ROOM_LIST, START } from './house.js';
import { underfoot } from './moments.js';
import { BED } from './rooms/bedroom-plan.js';
import { softTop } from './furniture/bedroom.js';
import { DOG, NAMES, SHUT, createCredits, pop } from './credits.js';
import { drawHero } from './hero.js';
import { sparkle } from './clean.js';
import { SEAT, beam, homeTaxi, skid } from './home-taxi.js';
import { BEAT, TO_FANFARE } from './sounds/home-music.js';
import TUNES from './sounds/music.js';
import { HANDS, LENSES, between, bouquet, drawWife, heart, suitcase } from './wife.js';
import { wifeClose } from './wife-close.js';
import { matchbox } from './props.js';
import { emit as send } from './events.js';
import { line, place, poly, rnd } from './paint.js';

const clamp = (k) => Math.max(0, Math.min(1, k)), smooth = (k) => { const c = clamp(k); return c * c * (3 - 2 * c); }, mix = (a, b, k) => a + (b - a) * k, part = (a, from, to) => clamp((a - from) / (to - from));
const BLACK = '#05060f';

// ---- when things happen, in seconds from the beginning of their chapter
const YARD = { leaps: 1.15, stops: 1.8, kneels: 2, picked: 3.1, stands: 3.4, lights: 4.3, brakes: 4.8, starts: 4.45, back: 5.3, parks: 5.5, out: 5.7, slams: 6.25, there: 7.2, cross: 7.35, leaves: 7.9, offers: 9, takes: 9.7, shoves: 10.45, rolled: 11.05, goes: 11.2 };
const PLUCKS = [2.36, 2.58, 2.8, YARD.picked]; // when each flower leaves the bush: an even beat, and a little longer to the last, as the bouquet is ready. The pops of the first three are in sounds/scenes.json
const BUSH = START.x + .8, LANDS = -28.6, PICKS = BUSH + 1.35, WAITS = -28.9, PARKS = -33.7, STANDS = -30.05, HIGH = 6; // places in the yard, and how high he leaps over the fountain
const ROOMS = 6, PACE = 5.5, SOFT = .6, WAVES = 5.5; // the walk: tiles a second, seconds to get to that, and how far in a room he is as it shines
const JOYS = [.34, .5, .66, .86, 1, 1], DOUBTS = .2; // her mood after each of the rooms, and before the first
const HIS = LIFT.x + 1.95, HERS = LIFT.x + 1.32, BEHIND = WAITS - STANDS; // where they stand in the lift; how far she walks behind him
const AHEAD = .3, PUSHED = .72; // her suitcase, which he pushes before him: how far its wheels are ahead of his hand, and of him
const RESTS = { armF: .1, foreF: .222, armB: .2, foreB: .322 }; // his arms as he sits on the bed: straight down but for 7 degrees at the elbow, the far one behind his body
const REACHES = { armF: 1.5, foreF: 1.62, armB: 1.3, foreB: 1.44 }; // and straight ahead, as he goes after her: they shoot up and come to rest slowly
const PUSHES = { armF: .72, foreF: 1.4, armB: .55, foreB: 1.45, lean: .17, head: .02 };
const DOOR = -5; // from here on her face has its own part of the picture. A look at the rooms begins here
const CUT = { goes: .28, comes: .34, pans: .85, bare: WAVES / PACE, doubts: .4 }; // as her mood changes, her picture goes out on its side and comes in on the other: seconds before the change, seconds after it, how long before and after it the walkers make room, how long there is only the walk between two pictures: from the wall between two rooms until the new one shines; and how long after the first, of her doubts
const wentAt = (a) => WAITS + PACE * (a < SOFT ? a * a / SOFT / 2 : a - SOFT / 2), whenAt = (x) => (x - WAITS) / PACE + SOFT / 2; // where he is on the walk, and when
const LASTS = ROOM / PACE - CUT.bare; // seconds that each picture of a new mood is there, the last one too
const LAST = whenAt(LIFT.x + 1 + BEHIND) + .2; // seconds until both are in the lift
// the matchbox by the hob: he leaps ahead of her and over it with the suitcase, heels it in behind the hob as he comes down, while she looks up elsewhere,
// and lets her catch up. The walk itself keeps its pace. `edge`: the hob's side; `leaps`, `kick`, `lands`: times on the walk; `high`: of the leap; `ahead`: tiles he gains by it; `waits`: seconds until she is as near as before
const BOX = { x: 47.3, edge: 46.8, to: 45.9, leaps: 13.5, kick: 13.94, lands: 14.05, slides: .4, high: .8, ahead: 1.6, waits: 1.6 };
const gained = (a) => BOX.ahead * smooth(part(a, BOX.leaps, BOX.lands)) * (1 - smooth(part(a, BOX.lands + .1, BOX.lands + BOX.waits))); // how far ahead of his place in the walk he is
const RIDE = { kiss: .9, goes: 2.3, there: 9.3, fades: 11.25, end: 12.35, gates: .3 }; // `gates`: seconds the lift's gates take to close as it goes, and to open as it is there. They stand on the upper floor for a while, and the hearts left behind come up past them
const HEARTS = { every: .085, size: (i) => .1 + rnd(i + 90) * .17, told: 4 }; // the hearts of the ride: seconds from one to the next, how big number i is, and how many of them each sound tells of
const SMACKS = [.8, 1.25, 2.3, 2.7, 3.6, 4.5, 4.85, 5.9, 6.8, 7.3]; // when they are heard kissing on the ride, in seconds from its kiss. One long one comes as they part
const CHILL = TUNES.chill.length / 8; // seconds of a bar of the tune of the night, which has eight of them
const NIGHT = { leaps: .55, lands: 1.2, sits: 1.75, near: 3.2, kiss: 3.6, kissed: 4.8, grabs: 5, falls: 5.35, gone: 6.05, dreams: 6.5, brows: 7, looks: 8.1, winks: 8.4, opens: 8.9, reaches: 9.18, after: 9.25, tips: 9.6, down: 10.3, shuts: CHILL * 3.875, black: CHILL * 4.25, end: CHILL * 4.25 + 1.5 }; // the dark shuts in a beat and a half, until the second beat of the tune's fifth bar. Before that the wall is seen. `black`: from here on nothing is seen
const BROWS = { times: 2, every: .42, rest: -1.6, high: -.25 }; // he raises his brows after her: how many times, seconds from one to the next, and where they are at rest and up. From the side his hair hides them above 0
const HERE = { x: ROOM * 6 + BED.x + 2.05, y: FLOORS.second - BED.up }, THERE_OFF = .72, THERE = HERE.x + THERE_OFF, NECK_AT = [-.09, -.64]; // where he and she sit on the bed
// she takes his glasses with both hands: how much nearer she comes, how she leans, and where her hands are then, from her feet in her own leaning frame
const GRABS = { near: .03, lean: .06 }; GRABS.hands = LENSES.map(([x, y]) => { const u = THERE_OFF - GRABS.near - NECK_AT[0] - x, v = NECK_AT[1] + y, c = Math.cos(GRABS.lean), s = Math.sin(GRABS.lean); return [u * c + v * s, v * c - u * s - .3]; });
/** The bed has a firm spring mattress: how far down it is at x of the house, `a` seconds into the night. It gives way only under each of the two, a little deeper for a moment as one lands, and is still soon after. */
const GIVES = .09, THUMPS = .07, WEIGHS = [[HERE.x, 0, NIGHT.tips], [THERE, .12, NIGHT.falls]]; // how deep under one who sits, how much more as one lands; [where, how much later than he, when gone]
function bedAt(x, a) {
  const q = NIGHT, spring = (v) => (v <= 0 ? 0 : 1 - Math.exp(-11 * v) * Math.cos(20 * v)), hit = (v) => (v <= 0 ? 0 : Math.exp(-9 * v) * Math.sin(Math.min(1, v * 14) * Math.PI / 2) * Math.cos(v * 16));
  return Math.max(0, ...WEIGHS.map(([at, late, leaves]) => smooth(1 - (Math.abs(x - at) - .2) / .6) * (GIVES * (spring(a - q.sits - late) - spring(a - leaves)) + THUMPS * (hit(a - q.lands - late) + hit(a - q.sits - late)))));
}
/** How far up his brows are, 0..1, `s` seconds after they begin: up fast, a moment there, and down. */
const raised = (s) => { const v = s / BROWS.every, k = v % 1; return v <= 0 || v >= BROWS.times ? 0 : smooth(k / .3) * (1 - smooth((k - .55) / .4)); };
const FLASH = .3; // seconds the stripes take to cover her picture, and to leave it

const CHAPTERS = [['yard', YARD.goes], ['walk', LAST], ['lift', RIDE.end], ['night', NIGHT.end], ['names', NAMES]];
const BEGINS = CHAPTERS.map((_, i) => CHAPTERS.slice(0, i).reduce((sum, q) => sum + q[1], 0)), NOTHING = new Proxy({}, { get: () => () => {}, set: () => true });
/** The music that goes with it: [name, from, to, fade] in seconds of the whole. The tune of the night begins to fade as the dark begins to shut,
 *  and takes FADES times as long: it is still heard in the black. null: silence, until QUIET seconds into the names. The tune of the names fades for LEAVES seconds, until the dark has shut round him. */
const QUIET = 1.5, LEAVES = 4, FADES = 2, FADE = FADES * (NIGHT.black - NIGHT.shuts);
const SWELLS = .24; // seconds from a room's coming clean to the long chord of its fanfare, which the first beat of a bar of the tune meets
const MUSIC = [['stroll', BEGINS[1] + whenAt(WAVES) + SWELLS - TO_FANFARE * BEAT, BEGINS[3]], ['chill', BEGINS[3], BEGINS[3] + NIGHT.shuts + FADE], [null, BEGINS[3] + NIGHT.shuts, BEGINS[4] + QUIET, FADE], ['lift', BEGINS[4] + QUIET, BEGINS[4] + SHUT], [null, BEGINS[4] + SHUT - LEAVES, BEGINS[4] + NAMES, LEAVES]];
const LOUD = 3; // how much louder than in the game his steps are, to be heard with the music
const SQUEAKS = 3.1; // tiles the suitcase rolls from one squeak of its wheels to the next
const ASKED = new URLSearchParams(globalThis.location?.search ?? '');
/** The chapters that a look at the end can begin from: localhost:8795/?finale=home, rooms, lift, night, names. With &friend the watchdog is a friend in the names. */
export const LOOKS = { home: 0, rooms: 1, lift: 2, night: 3, names: 4 };

/** Begins it. `p`: Viljo; `figure`: his looks (render.js, hero); `cam`: where the picture is; `game`: { time, deaths } or null, `best`: the best time before it or null, `run`: was it a speedrun, `plate`: { name, color } of the
 *  difficulty; `from`: the chapter it begins with. */
export function createHome({ player: p, world, figure, cam, t0, game, best = null, run = false, plate, from = 0 }) {
  const names = createCredits({ game, best, run, plate, friend: !!world.met?.has(DOG) || ASKED.has('finale') && ASKED.has('friend') });
  let n = from, began = t0 - (from === 1 ? whenAt(DOOR) : 0), last = -1, now = 0; const start = { ...cam }, at0 = { x: p.x, y: p.y, vx: p.vx }, trail = [], her = {};
  const spot = { x: p.x, y: p.y }, name = () => CHAPTERS[n][0];
  Object.assign(p, { ladder: null, rope: null, lying: null, crouch: false, behind: null, slide: null, dance: null, shouts: false, minds: { ...p.minds } });
  let quiet = false, moved = false; const emit = (...what) => { if (!quiet) send(...what); };
  /** Once, as the chapter gets to `at`. */
  const past = (at) => last < at && now >= at;
  const tell = (what, more = {}) => emit(what, { x: p.x, y: p.y, ...more });
  /** Puts him at x, y; his speed is worked out from where he was. */
  const put = (x, y, ground, dt, vy = 0) => { p.vx = dt > 0 ? (x - p.x) / dt : 0; if (Math.abs(p.vx) > 14) p.vx = 0; Object.assign(p, { x, y, ground, vy }); if (Math.abs(p.vx) > .3) p.face = Math.sign(p.vx); };
  const herAt = (x, y, dt, more) => { const vx = dt > 0 && her.x !== undefined && Math.abs(x - her.x) < 1 ? (x - her.x) / dt : 0; her.stride = mix(her.stride ?? 0, clamp(Math.abs(vx) / 3.4), 1 - Math.exp(-14 * dt)); her.phase = (her.phase ?? 0) + Math.abs(vx) * dt * 2.5; Object.assign(her, { x, y, hands: HANDS.down, tap: 0, kick: 0, kneels: false, lean: 0, closed: false, lips: false, look: .75, nod: 0 }, more); };

  // the steps of the two, as their feet come down, and the wheels of the suitcase
  let foot = null, hers = null, high = 0, lifts = false, bag = null, rolled = 0;
  function sounds(a) {
    const f = Math.floor(figure.phase / Math.PI), h = Math.floor((her.phase ?? 0) / Math.PI);
    if (foot !== null && f !== foot && p.ground && !(name() === 'walk' && p.y < 0) && !p.sitting && Math.abs(p.vx) > .5) tell('step', { speed: Math.abs(p.vx), way: Math.sign(p.vx), on: underfoot(p), loud: LOUD });
    if (hers !== null && h !== hers && her.on && her.stride > .3 && !her.kneels) emit('her-step', { x: her.x, y: her.y, on: underfoot(her) });
    foot = f; hers = h;
    const up = name() === 'walk' || (name() === 'night' && a < NIGHT.lands) ? -her.y : null, rose = up !== null && up > high + .005; if (rose && !lifts) emit('her-jump', { x: her.x, y: her.y }); lifts = rose; high = up ?? 1e9;
    const x = name() === 'walk' ? p.x + PUSHED : name() === 'yard' && a > YARD.out + .3 ? bagAt(a) : null, by = x === null || bag === null ? 0 : Math.abs(x - bag); bag = x;
    if (by < 1) rolled += by; if (rolled >= SQUEAKS) { rolled %= SQUEAKS; emit('suitcase', { x, y: p.y }); }
  }
  /** Where the suitcase is in the yard: behind her, until she shoves it to him. */
  const bagAt = (a) => { const rolls = part(a, YARD.shoves, YARD.rolled); return mix(her.x - .62 - .12 * her.stride, WAITS + PUSHED, rolls * (2 - rolls)); };

  const steps = {
    yard(a, dt) {
      p.arms = undefined; const q = YARD, leapt = clamp(a / q.leaps);
      if (a <= q.leaps) {
        const run = (LANDS - at0.x) / q.leaps, up = at0.x < FOUNTAIN.x - FOUNTAIN.r ? 0 : HIGH; put(mix(at0.x, LANDS, leapt), mix(at0.y, 0, leapt) - 4 * up * leapt * (1 - leapt), !up, dt, up ? -4 * up * (1 - 2 * leapt) / q.leaps : 0); p.vx = run;
        if (past(0) && up) tell('jump'); if (past(q.leaps * .5) && up) emit('gush', { x: FOUNTAIN.x, y: -FOUNTAIN.bowl.up });
      } else if (a < q.lights) { const k = part(a, q.leaps, q.stops); put(mix(LANDS, PICKS, k * (2 - k)), 0, true, dt); if (past(q.leaps + .001) || (last <= q.leaps && a > q.leaps)) tell('land', { speed: 14 }); if (k === 1) p.face = -1; } else {
        const hop = Math.sin(part(a, q.starts, q.starts + .38) * Math.PI) * .75, k = smooth(part(a, q.starts + .3, q.back)); put(mix(PICKS, WAITS, k), -hop, hop < .02, dt, hop ? (a < q.starts + .19 ? -7 : 5) : 0); if (k === 1 || k === 0) p.face = -1;
      }
      p.reaching = a > q.kneels && a < q.stands ? 'down' : a > q.offers && a < q.takes + .3 ? 'ahead' : false; p.showing = a > q.stands && a < q.lights; p.shouts = a > q.starts && a < q.starts + .6;
      if (past(q.kneels + .3) || past(q.kneels + .7)) tell('bush'); if (past(q.picked)) tell('item'); if (past(q.starts)) tell('jump'); if (past(q.starts + .38)) tell('land', { speed: 6 }); if (past(q.cross)) tell('locked'); if (past(q.takes)) tell('life');
      const walked = smooth(part(a, q.out, q.there)), came = a < q.out ? cabAt(a) + SEAT : mix(PARKS + SEAT, STANDS, walked), has = a > q.takes;
      if (a > q.lights) herAt(came, 0, dt, { face: 1, joy: a < q.takes ? 0 : mix(.0, .25, part(a, q.takes, q.takes + .3)), holds: has, nod: a > q.cross && a < q.offers ? Math.sin(a * 5) * .05 : 0,
        tap: a > q.there && a < q.offers ? Math.max(0, Math.sin(a * 13)) : 0, hands: a < q.there ? HANDS.down : a < q.offers ? HANDS.hips : a < q.shoves - .3 ? between(HANDS.hips, HANDS.takes, smooth(part(a, q.offers + .3, q.takes))) : a < q.shoves ? between(HANDS.takes, HANDS.grips, smooth(part(a, q.shoves - .3, q.shoves - .1))) : between(between(HANDS.grips, HANDS.shoves, smooth(part(a, q.shoves, q.shoves + .15))), HANDS.takes, smooth(part(a, q.shoves + .3, q.goes))) });
      if (a > q.rolled - .2) p.face = 1;
      her.on = a > q.lights;
    },
    walk(a, dt) {
      const x = wentAt(a), i = Math.floor(x / ROOM), his = Math.min(x, LIFT.x + 1.95), hers = Math.min(x - BEHIND, LIFT.x + 1); if (last < 0) { Object.assign(p, { x: his }); her.x = hers; }
      const up = part(a, BOX.leaps, BOX.lands), swings = smooth(part(a, BOX.kick - .1, BOX.kick));
      // on the ground for his joints, so that he goes on walking in the air. Below 0 the heel is the leg drawn forward for the kick
      put(his + gained(a), -4 * up * (1 - up) * BOX.high, true, dt); p.face = 1; p.reaching = p.showing = p.shouts = false; p.arms = PUSHES; p.heels = mix(-.4 * smooth(part(a, BOX.leaps, BOX.leaps + .15)), 1, swings) * (1 - smooth(part(a, BOX.kick + .1, BOX.kick + .28)));
      if (past(BOX.leaps)) tell('jump'); if (past(BOX.lands)) tell('land', { speed: 7 });
      const joy = moodAt(a), wild = joy === 1 && a < LAST - 1.2, hop = wild ? Math.abs(Math.sin((a - whenAt((ROOMS - 2) * ROOM + WAVES)) / .42 * Math.PI)) * .5 : joy > .55 && i >= 0 && i < ROOMS ? Math.sin(part(a, whenAt(i * ROOM + WAVES), whenAt(i * ROOM + WAVES) + .4) * Math.PI) * .35 : 0; // she jumps for joy, and in the last room before the lift's again and again
      herAt(hers, -hop, dt, { face: 1, joy, holds: true, hands: HANDS.takes, look: glance(a, 0), nod: glance(a, 1) }); her.on = true;
      for (let k = 0; k < ROOMS; k++) if (past(whenAt(k * ROOM + WAVES))) { world.shine = { file: ROOM_LIST.find((q) => q.y === -q.h && q.x === k * ROOM && !q.slant).file, x: his, y: -1.4, at: began + now }; tell('room-clean', { wait: 0 }); }
    },
    lift(a, dt) {
      const q = RIDE, k = smooth(part(a, q.goes, q.there)), y = mix(FLOORS.ground, FLOORS.second, k), s = smooth(part(a, 0, .7)), kiss = smooth(part(a, q.kiss, q.kiss + .5)) * (1 - smooth(part(a, q.there + .1, q.there + .6)));
      // he looks back at her at once, and she takes a step to him
      const shut = part(a, q.goes, q.goes + q.gates) * (1 - part(a, q.there, q.there + q.gates)); // his own step, which moves the gates in the game, does not run here
      Object.assign(world.lift, { y, target: a > q.goes && a < q.there ? FLOORS.second : y, shut, riding: shut > 0 }); put(HIS, y, true, dt); p.vy = p.vx = 0; p.face = a > .35 ? -1 : 1; p.arms = a > .35 ? undefined : PUSHES;
      p.reaching = a > q.kiss - .2 && a < q.there + .3 ? 'ahead' : false;
      herAt(mix(LIFT.x + 1, HERS, s) + kiss * .07, y, dt, { face: 1, joy: 1, holds: a < q.kiss - .3, hands: between(HANDS.takes, HANDS.hugs, smooth(part(a, .5, q.kiss))), closed: kiss > .5, lips: kiss > .5, kick: smooth(part(a, q.kiss + .3, q.kiss + .7)) * (kiss > .5 ? 1 : kiss * 2), aside: kiss > .5, lean: kiss * .1 + Math.sin(a * 2.2) * .015 * kiss, nod: -kiss * .1, fingers: a < q.kiss - .3 ? undefined : { turns: [-.9, -.7], pinch: 0 } }); her.on = true;
      if (past(q.goes)) tell('lift-start'); if (past(q.there)) tell('lift-stop');
      if (past(q.kiss + .35)) tell('life');
      for (const s of SMACKS) if (past(q.kiss + s)) tell('kiss', { long: false }); if (past(q.there + .5)) tell('kiss', { long: true });
      const EVERY = HEARTS.every, i = Math.floor(a / EVERY), n = HEARTS.told, few = Math.floor(i / n), comes = a > q.kiss + .35 && a < q.there + .3; if (comes && few !== Math.floor(last / EVERY / n)) tell('hearts', { sizes: Array.from({ length: n }, (_, k) => HEARTS.size(few * n + k)), every: EVERY });
      if (comes && i !== Math.floor(last / EVERY)) trail.push({ x: (HIS + HERS) / 2 + (rnd(i) - .5) * 1.5, y: y - 1.3 - rnd(i + 50) * .8, at: a, size: HEARTS.size(i), n: i });
    },
    night(a, dt) {
      p.arms = undefined; const q = NIGHT, wall = ROOM * 6, floor = FLOORS.second, go = part(a, 0, q.leaps), up = part(a, q.leaps, q.lands), again = part(a, q.lands, q.sits), fly = (from, to, late) => {
        const u = clamp((a - q.leaps - late) / (q.lands - q.leaps)), v = clamp((a - q.lands - late) / (q.sits - q.lands)), g = clamp((a - late * .5) / (q.leaps + late * .5));
        return [g < 1 ? mix(from - 3.6, from, g) : mix(from, to, u), g < 1 ? floor : u < 1 ? mix(floor, HERE.y, u) - 4 * 1.7 * u * (1 - u) : HERE.y - 4 * .7 * v * (1 - v) + (v < 1 ? 0 : bedAt(to, a) + .055 * part(a, q.sits + late, q.sits + late + .1)), g < 1 || v >= 1, u < 1 ? (u < .5 ? -7 : 5) : v < .5 ? -4 : 4];
      };
      if (last < 0) { Object.assign(p, { x: wall - 2.6 }); figure.bare = null; her.x = undefined; Object.assign(world.lift, { y: floor, target: floor, shut: 0, riding: false }); trail.length = 0; }
      const [x, y, on, vy] = fly(wall + 1.1, HERE.x, 0); put(x, y, on, dt, vy); p.face = 1; const sat = a > q.sits; p.sitting = a > q.sits - .2 ? 'sits' : undefined; if (sat) { p.vx = 0; } if (p.sitting) { const k = 1 - (1 - part(a, q.reaches, q.reaches + .4)) ** 3; p.arms = Object.fromEntries(Object.keys(RESTS).map((j) => [j, mix(RESTS[j], REACHES[j], k)])); }
      const [hx, hy, hon] = fly(wall + .3, THERE, .12), kiss = smooth(part(a, q.kiss, q.kiss + .35)) * (1 - smooth(part(a, q.kissed, q.kissed + .3))), falls = part(a, q.falls, q.gone), grabs = smooth(part(a, q.kissed + .1, q.falls - .08)), near = smooth(part(a, q.sits, q.near));
      herAt(hx - Math.max(kiss * .13, grabs * GRABS.near) + falls * .5, hy + falls * falls * 1.5, dt, { face: a > q.lands ? -1 : 1, joy: 1, kneels: a > q.sits - .1, hands: !hon ? HANDS.cheers : a > q.sits ? between(between(HANDS.down, HANDS.hugs, near), GRABS.hands, grabs) : HANDS.leads, glasses: a > q.falls, aside: kiss > .5, closed: kiss > .5, lips: kiss > .5, lean: Math.max(kiss * .09, grabs * GRABS.lean) - falls * 1.45, fingers: a > q.sits ? { turns: [mix(mix(1.4, -.9, near), -1, grabs), mix(mix(1.4, -.7, near), -.75, grabs)], pinch: grabs } : undefined }); her.on = a < q.gone;
      if (past(q.leaps)) tell('jump'); if (past(q.lands) || past(q.lands + .15)) tell('bounce'); if (past(q.kiss + .3)) tell('life'); if (past(q.falls + .3)) tell('bounce'); if (past(q.winks)) tell('menu-pick');
      figure.smirk = kiss > .3 ? 0 : 1; // he grins with all his teeth from the door on, the glasses on or off, but not into the kiss
      // she has his glasses: he looks after her, raises his brows twice, winks at us and falls after her as she did
      if (a > q.falls) figure.bare = { aside: a > q.looks && a < q.after, lid: .42 * smooth(part(a, q.dreams, q.dreams + .3)) * (1 - .75 * raised(a - q.brows)), wink: part(a, q.winks, q.winks + .1) * (1 - part(a, q.opens, q.opens + .12)), brow: a > q.looks && a < q.after ? 1 : mix(BROWS.rest * smooth(part(a, q.dreams, q.dreams + .3)), BROWS.high, raised(a - q.brows)), smirk: a > q.dreams + .15 ? 1 : 0 };
      if (past(q.down - .4)) tell('bounce');
    },
    names(a, dt) { p.arms = undefined; if (last < 0) { Object.assign(p, { x: ROOM * 6 + 8.2, y: FLOORS.second, vx: 0, vy: 0, ground: true, sitting: undefined, dance: null, reaching: false }); figure.bare = null; figure.smirk = 0; Object.assign(world.lift, { y: FLOORS.second, target: FLOORS.second, shut: 0, riding: false }); } her.on = false; herAt(her.x ?? 0, 0, dt, {}); },
  };
  /** The side of the picture that her face is on, on the walk: 1 on the right, -1 on the left. It changes with her mood. */
  const sideAt = (i) => { let d = 1; for (let k = 0; k <= i; k++) if (JOYS[k] !== (JOYS[k - 1] ?? DOUBTS)) d = -d; return d; };
  /** The same as a number that glides from one to the other, for the camera. */
  const leansAt = (at) => { const a = at + CUT.bare / 2, i = roomAt(a), since = i < 0 ? 99 : a - whenAt(i * ROOM + WAVES), till = i < ROOMS - 1 ? whenAt((i + 1) * ROOM + WAVES) - a : 99, here = sideAt(i), alone = smooth(.5 + (at - goneAt(ROOMS - 1)) / CUT.pans / 2); return (1 - alone) * (since < till ? mix(sideAt(i - 1), here, smooth(.5 + since / CUT.pans / 2)) : mix(here, sideAt(i + 1), smooth(.5 - till / CUT.pans / 2))); };
  /** Her mood on the walk, and when it last changed: the time of the room that he is in. */
  const roomAt = (a) => { let i = -1; while (i < ROOMS - 1 && a >= whenAt((i + 1) * ROOM + WAVES)) i++; return i; }, moodAt = (a) => JOYS[roomAt(a)] ?? DOUBTS;
  /** The room in which the mood she has in room i began: only there is her picture changed. */
  const beganIn = (i) => { while (i > 0 && JOYS[i - 1] === JOYS[i]) i--; return i; };
  /** When the picture of the mood in room i is out of sight. The first one, of her doubts, begins at the door and is shorter. */
  const goneAt = (i) => (i < 0 ? whenAt(WAVES) - CUT.doubts : whenAt(beganIn(i) * ROOM + WAVES) + LASTS);
  /** She looks about her: ahead, back, up at the shelves. `which`: 0 the turn of her face, 1 how far up. */
  const LOOKED = [[.9, 0], [-.7, -.1], [.6, -.22], [-.9, .02], [.2, -.24], [1, -.05], [-.5, -.2]], glance = (a, which) => { const away = smooth(part(a, BOX.kick - .7, BOX.kick - .4)) * (1 - smooth(part(a, BOX.kick + .6, BOX.kick + .9))); return mix(looksAt(a, which), which ? -.3 : .9, away); }, looksAt = (a, which) => { const v = a / .85, i = Math.floor(v), k = smooth((v - i) / .3); return mix(LOOKED[(i + LOOKED.length - 1) % LOOKED.length][which], LOOKED[i % LOOKED.length][which], k); };
  let passed = false;
  const next = (t) => { n++; began = t; last = -1; now = 0; };

  return {
    id: 'finale', treads: true, on: true, since: t0 - 99, spot, hides: true, cut: false,
    /** The music that goes with it now. */
    /** The same for the player of music: { name, at, fade }: how far the tune is, and the seconds in which it comes and the one before it goes, if not the usual. */
    get music() { const q = MUSIC.findLast(([, from]) => from <= this.at); return q ? { name: q[0], at: this.at - q[1], fade: q[3] } : null; },
    get tune() { return MUSIC.findLast(([, from]) => from <= this.at)?.[0] ?? null; }, tunes: MUSIC.filter(([tune]) => tune),
    get dark() { return name() === 'names'; },
    /** A press: on to the next chapter, and past the last. */
    skip(t) { if (n === CHAPTERS.length - 1) passed = true; else this.seek(BEGINS[n + 1], t); return true; },
    /** Goes on. True as it is over. `cut` tells that the picture is somewhere else at once. */
    step(t) {
      if (passed) return true; const dt = Math.max(0, Math.min(.05, t - began - now)); this.cut = last < 0 && (n > 1 || now > 0 && n === 1); now = t - began; if (last < 0 && name() === 'walk' && now > 1) this.cut = true;
      if (moved) this.cut = !(moved = false);
      steps[name()](now, dt); sounds(now); last = now;
      Object.assign(spot, { x: name() === 'yard' ? -20 : p.x, y: Math.min(0, p.y) }); if (now < CHAPTERS[n][1]) return false;
      if (n === CHAPTERS.length - 1) return true; next(t); return false;
    },
    /** Seconds of the whole, how far in it he is, and [name, when it begins] of each chapter. For devtools/ending.html. */
    length: BEGINS.at(-1) + NAMES, chapters: CHAPTERS.map(([what], i) => [what, BEGINS[i]]),
    get at() { return BEGINS[n] + Math.max(0, now); },
    /** To `at` seconds of the whole, back or on: it is played there from the beginning, or from where it is, without a sound, unless `aloud`. */
    seek(at, t, aloud = false) {
      at = clamp(at / this.length) * this.length;
      if (at < this.at) { n = 0; last = -1; now = 0; trail.length = 0; for (const k in her) delete her[k]; world.shine = undefined; figure.bare = null; figure.smirk = 0; Object.assign(p, at0, { vy: 0, ground: true, face: -1, sitting: undefined, dance: null, reaching: false, showing: false, shouts: false, heels: 0, arms: undefined }); Object.assign(world.lift, { y: FLOORS.ground, target: FLOORS.ground, shut: 0, riding: false }); }
      quiet = !aloud; const EACH = 1 / 60, SETTLES = 1.5; figure.t = t - Math.min(SETTLES, at - this.at); // his springs and joints come along for the last of it
      for (;;) {
        const want = at - BEGINS[n], to = Math.min(want, CHAPTERS[n][1]); began = t - want;
        for (let a = Math.max(0, now); ; a = Math.min(to, a + EACH)) { const dt = Math.max(0, a - now); now = a; steps[name()](a, dt); sounds(a); last = a; if (want - a < SETTLES) drawHero(NOTHING, 0, 0, 1, p, t - (want - a), figure); if (a >= to) break; }
        if (want < CHAPTERS[n][1] || n === CHAPTERS.length - 1) break; n++; last = -1; now = 0;
      }
      quiet = false; moved = true;
    },
    end() { Object.assign(p, { x: ROOM * 6 + 8.2, y: FLOORS.second, vx: 0, vy: 0, ground: true, face: 1, sitting: undefined, reaching: false, showing: false, shouts: false, heels: 0, dance: null, arms: undefined }); figure.bare = null; figure.smirk = 0; Object.assign(world.lift, { y: FLOORS.second, target: FLOORS.second, shut: 0, riding: false }); },
    camera(W, H) {
      const a = now, upright = W < H * .9, yard = () => { const scale = Math.min(H / 7.4, W / 8.4), half = W / 2 / scale; return { x: Math.max(LAWN_W + half, -29.9), y: -2.75, scale }; };
      if (name() === 'yard') {
        const near = yard(), k = smooth(part(a, .7, 2)), wide = Math.max(LAWN_W + W / 2 / start.scale, mix(start.x, near.x, smooth(part(a, 0, 1.4))));
        return { x: mix(wide, near.x, k), y: mix(start.y, near.y, k), scale: start.scale * (near.scale / start.scale) ** k };
      }
      const inRoom = { scale: upright ? Math.min(W / 7, H / 12) : Math.min(H / 8.2, W / 9) }; // her face takes its own part of the picture
      if (name() === 'walk') {
        const near = yard(), k = smooth(a / 2.2), aside = shows(a), x = p.x - gained(a) - BEHIND / 2 + (upright ? 0 : mix(1.5, W * .17 / inRoom.scale * leansAt(a), aside)), y = mix(-3.1, upright ? -4.6 : -3.3, aside);
        return { x: mix(near.x, Math.max(LAWN_W + W / 2 / inRoom.scale, x), k), y: mix(near.y, y, k), scale: mix(near.scale, inRoom.scale, k) };
      }
      if (name() === 'lift') { const k = smooth(a / 1.1), scale = Math.min(H / 6.6, W / 6), was = { x: LIFT.x + 1.95 - BEHIND / 2 + (upright ? 0 : W * .17 / inRoom.scale * leansAt(LAST)), y: upright ? -4.6 : -3.3 }, back = smooth(part(a, RIDE.there - 1.2, RIDE.there + .6)), close = smooth(part(a, .5, 1.5)) * (1 - smooth(part(a, RIDE.goes + .2, RIDE.goes + 2))); return { x: mix(was.x, LIFT.x + LIFT.w / 2, k), y: mix(was.y, p.y - 2.1 + .75 * close + 1.9 * smooth(part(a, RIDE.goes + .4, RIDE.goes + 2.4)) * (1 - back * .6), k), scale: mix(inRoom.scale, scale, k) * (1 - .24 * smooth(part(a, RIDE.goes + .4, RIDE.goes + 2.4))) * (1 + .75 * close) }; }
      const wide = { x: ROOM * 6 + 4.6, y: FLOORS.second - 3.4, scale: Math.min(H / 8, W / 8) }, k = smooth(part(a, 1.5, NIGHT.near)), alone = smooth(part(a, NIGHT.falls, NIGHT.dreams)), small = Math.min(W, H);
      const both = { x: HERE.x + .4, y: HERE.y - .6, scale: small / 2.5 }, his = { x: HERE.x + .02, y: HERE.y - .66, scale: small / 1.75 }, close = { x: mix(both.x, his.x, alone), y: mix(both.y, his.y, alone), scale: mix(both.scale, his.scale, alone) };
      return { x: mix(wide.x, close.x, k), y: mix(wide.y, close.y, k), scale: wide.scale * (close.scale / wide.scale) ** k };
    },
    /** Has he picked the flower i of the bush (intro.js, drawBush)? */
    picked: (i) => i % 2 === 1 && (name() !== 'yard' || now > PLUCKS[(i - 1) / 2]),
    draw(g, W, H, t, c) {
      const S = c.scale, X = (x) => (x - c.x) * S + W / 2, Y = (y) => (y - c.y) * S + H / 2, a = now;
      if (name() === 'names') { names(g, W, H, t, a); return; }
      if (name() === 'walk' && X(BUSH + 2) > 0) { thanks(g, X, Y, S, YARD.goes + a); } // what is left in the yard as they go
      if (name() === 'yard') { if (a > YARD.lights && isNear(X, a)) beam(g, cabAt(a), Y, X); }
      const wife = () => { if (her.on) drawWife(g, X(her.x), Y(her.y), S, t, her); }, him = () => { const hand = drawHero(g, X(p.x), Y(p.y), S, { ...p, boots: name() !== 'night' && world.items.has('boots'), suit: true, combed: true }, t, figure, name() === 'yard' && a > YARD.picked && a < YARD.takes && !p.showing && !p.reaching && a < YARD.starts); return hand; };
      if (name() === 'lift') { for (const q of trail) loose(g, X, Y, S, q, a); }
      if (name() === 'yard') {
        // she sits in the car, gets out on its other side and walks round its nose: all of that is behind the car
        g.save(); if (a < YARD.out + .15) { g.beginPath(); g.rect(0, 0, W, Y(-.6)); g.clip(); } wife(); g.restore();
        if (a > YARD.out + .15) place(g, X(bagAt(a)), Y(0), S, () => suitcase(g), -.16 * her.stride);
        if (a > YARD.lights && isNear(X, a)) cab(g, X, Y, S, t, a);
        const hidden = a > YARD.starts && a < YARD.offers, hand = hidden ? null : him(); if (hidden) { place(g, X(p.x - p.face * .24), Y(p.y - .62), S, () => bouquet(g), -p.face * .7); him(); } else if (a > YARD.picked && a < YARD.takes) place(g, X(p.x + hand[0]), Y(p.y + hand[1]), S, () => bouquet(g), p.face * .12);
        thanks(g, X, Y, S, a);
        if (a > YARD.starts && a < YARD.starts + .6) for (let k = 0; k < 6; k++) { const b = -Math.PI * (k + .5) / 6, r = 1 + (a - YARD.starts) * .7; g.lineCap = 'round'; line(g, '#ffe37a', S * .07, X(p.x) + Math.cos(b) * r * S, Y(p.y - .95) + Math.sin(b) * r * S, X(p.x) + Math.cos(b) * (r + .3) * S, Y(p.y - .95) + Math.sin(b) * (r + .3) * S); g.lineCap = 'butt'; }
        const cross = part(a, YARD.cross, YARD.cross + .2) * (1 - part(a, YARD.offers, YARD.offers + .2)), melts = part(a, YARD.takes + .1, YARD.takes + .3) * (1 - part(a, YARD.goes - .3, YARD.goes)); if (cross) portrait(g, W, H, t, cross, 0, a - YARD.cross, { small: true }); if (melts) portrait(g, W, H, t, melts, .2, a - YARD.takes, { small: true, side: -1 });
        return;
      }
      if (name() === 'walk') {
        const i = roomAt(a), changed = i < 0 ? 0 : whenAt(beganIn(i) * ROOM + WAVES), soon = goneAt(i) - a; box(g, W, H, X, Y, S, t, a); pushed(g, X, Y, S, him(), smooth(a / .25), a); wife();
        if (her.joy === 1) for (let k = 0; k < 14; k++) { const age = (a * .9 + k / 14) % 1; if (a - changed > age || i > ROOMS - 2) rises(g, X(her.x - .3 - age * 1.6 + (rnd(k) - .5)), Y(-1.5), S, age * 1.2, k, .13 + rnd(k + 30) * .14); }
        else if (her.joy > .5) for (let k = 0; k < 8; k++) { if (k < her.joy * 9 - 2) rises(g, X(her.x + .2 - Math.max(0, a - changed - k * .19) * .9), Y(-1.7), S, a - changed - k * .19, k, .1 + her.joy * .09); }
        // as it changes, her picture goes and comes back on the other side, stripes going over it
        const since = a - changed, came = i >= 0 ? part(since, 0, CUT.comes) : 1, stays = 1 - part(soon, CUT.goes, 0) ** 2;
        portrait(g, W, H, t, Math.min(shows(a), came, stays), her.joy, i < 0 ? 9 : since - CUT.comes * .5, { side: sideAt(i), flash: came < 1 || since < FLASH + .1 ? Math.min(1, since / (FLASH + .1)) : 1, look: glance(a, 0) }); return;
      }
      if (name() === 'lift') {
        const hand = him(); pushed(g, X, Y, S, hand, 1 - smooth(part(a, .1, .35)), a); wife(); drawGates(g, X, Y, S, world.lift, true, p); const kissed = a - RIDE.kiss - .35; if (kissed > 0 && kissed < .6) for (let k = 0; k < 9; k++) { const b = k / 9 * Math.PI * 2, r = .3 + kissed * 2.2; g.save(); g.globalAlpha = 1 - kissed / .6; heart(g, X((HIS + HERS) / 2 + Math.cos(b) * r), Y(p.y - 1.25 + Math.sin(b) * r), S * .12); g.restore(); }
        fade(g, W, H, smooth(part(a, RIDE.fades, RIDE.end - .1))); return;
      }
      const q = NIGHT, tips = part(a, q.tips, q.down); if (a > q.lands) place(g, X(ROOM * 6 + BED.x), Y(FLOORS.second), S, () => softTop(g, (x) => bedAt(ROOM * 6 + BED.x + x, a), .1 * Math.sin(part(a, q.lands, q.lands + .3) * Math.PI))); if (tips < 1) { g.save(); g.translate(X(p.x + tips * .5), Y(p.y + tips * tips * 1.5)); g.rotate(tips * 1.3); g.translate(-X(p.x), -Y(p.y)); him(); g.restore(); } wife(); for (let k = 0; k < 7; k++) rises(g, X(HERE.x + .3 + (rnd(k + 3) - .5) * .6), Y(HERE.y), S, a - q.down - k * .07, k, .08 + rnd(k + 11) * .07);
       for (let k = 0; k < 12; k++) rises(g, X(HERE.x + .4 + (rnd(k) - .5) * 1.3), Y(HERE.y - 1 - rnd(k + 20) * .3), S, (a - q.kiss - .3 - k * .13) * .8, k, .07 + rnd(k + 7) * .06);
      dim(g, W, H, X, Y, S, a); fade(g, W, H, 1 - part(a, 0, .3));
    },
  };

  /** How much of her own picture is in sight on the walk. */
  function shows(a) { return smooth(part(a, whenAt(DOOR), whenAt(DOOR) + .8)); }
  function fade(g, W, H, k) { if (k > 0) { g.fillStyle = `rgba(5, 6, 15, ${k})`; g.fillRect(0, 0, W, H); } }

  /** Her suitcase before him: its handle is in his `hand` when `k` is 1, and it stands by itself when it is 0. It is lifted along as he hops. */
  function pushed(g, X, Y, S, hand, k, a) {
    const wheels = p.x + mix(name() === 'lift' ? .56 : PUSHED, hand[0] + AHEAD, k), up = -hand[1];
    place(g, X(wheels), Y(p.y), S, () => suitcase(g, mix(.88, Math.hypot(AHEAD, up), k)), -k * Math.atan2(AHEAD, up) + k * Math.sin(a * 31) * .012);
  }

  /** The matchbox on the kitchen's floor, and its way in behind the hob: it is seen only beside it. */
  function box(g, W, H, X, Y, S, t, a) {
    const k = part(a, BOX.kick, BOX.kick + BOX.slides), x = mix(BOX.x, BOX.to, k * (2 - k)); if (k >= 1 || X(x) < -S || X(x) > W + S) return;
    g.save(); g.beginPath(); g.rect(X(BOX.edge), 0, W, H); g.clip(); place(g, X(x), Y(-Math.sin(k * Math.PI) * .12), S, () => matchbox(g, k ? 0 : t), -k * .9); g.restore();
  }

  // ---- the yard
  /** Her hearts as she has got the flowers. */
  function thanks(g, X, Y, S, a) { if (a > YARD.takes) for (let k = 0; k < 3; k++) rises(g, X(STANDS + .1), Y(-1.75), S, a - YARD.takes - k * .22, k, .16); }
  function cabAt(a) { const q = YARD, k = part(a, q.lights, q.parks), far = PARKS - 9; return a < q.leaves ? mix(far, PARKS, 1 - (1 - k) ** 2.4) : PARKS - 1.6 * (a - q.leaves) ** 2.4; }
  function isNear(X, a) { return X(cabAt(a) + 14) > 0; }
  function cab(g, X, Y, S, t, a) {
    const q = YARD, x = cabAt(a), since = a - q.parks, shut = a - q.slams, dives = a < q.parks ? .035 * smooth(part(a, q.brakes, q.brakes + .3)) : .035 * Math.exp(-since * 5) * Math.cos(since * 13), rocks = shut > 0 ? -.012 * Math.exp(-shut * 7) * Math.sin(shut * 30) : 0;
    homeTaxi(g, X, Y, S, t, { x, rolled: x - PARKS, tilt: dives + rocks - .02 * smooth(part(a, q.leaves, q.leaves + .3)), lit: smooth(part(a, q.out - .1, q.out)) * (1 - smooth(part(a, q.slams, q.slams + .25))), brakes: a > q.brakes && a < q.leaves, backs: a > q.leaves });
    skid(g, X, Y, S, a - q.brakes, (born) => cabAt(q.brakes + born));
  }

  // ---- hearts
  /** One that goes up from x, y, sways and fades. */
  function rises(g, x, y, S, age, k, size) { if (age <= 0 || age > 1.5) return; const u = age / 1.5; g.save(); g.globalAlpha *= 1 - u ** 3; place(g, x + (Math.sin(age * 4 + k * 2) * .14 + (rnd(k + 5) - .5) * .7 * u) * S, y - u * 1.5 * S, S * pop(age), () => heart(g, 0, 0, size), Math.sin(age * 5 + k) * .25); g.restore(); }
  /** One of the trail of the lift: it floats up from where it was left, slower than the lift goes, in a gentle wave from side to side. */
  function loose(g, X, Y, S, q, a) { const age = a - q.at, k = pop(age), tone = [['#ff4f6d', '#ff9aad'], ['#ff7fa3', '#ffc3d2'], ['#e8365a', '#ff8aa0']][q.n % 3]; place(g, X(q.x + (Math.sin(age * 2.4 + q.n) - Math.sin(q.n)) * .17 * smooth(age / 1.2)), Y(q.y - (.95 + .35 * rnd(q.n + 70)) * age), S * k * (1 + .07 * Math.sin(age * 6 + q.n)), () => heart(g, 0, 0, q.size, ...tone), Math.sin(q.n * 7) * .35); }

  // ---- her face in a picture of its own, cut slanting as in a comic: in from its `side` (1 right, -1 left), on an upright screen from the top with the slant to that side
  function portrait(g, W, H, t, k, joy, age, { small = false, flash = 1, look = -.55, side = 1 } = {}) {
    if (k <= 0) return; const upright = W < H * .9, out = (1 - smooth(k)) * (upright ? H * .42 : W * .5), mood = Math.min(3, Math.floor(joy * 3.99)), [dark, light, dots] = [['#3a1f45', '#6d2f4f', '#522a55'], ['#274a78', '#4b86b8', '#356396'], ['#d9682e', '#ffb648', '#e9873a'], ['#e0366f', '#ff9ac0', '#f0608f']][mood];
    const w = small ? .84 : 1, at = (x) => (side > 0 ? x : W - x), shape = (upright ? [0, -out, W, -out, W, H * .3 * w - out, 0, H * .37 * w - out] : [W * (1 - .35 * w) + out, 0, W + out + 2, 0, W + out + 2, H, W * (1 - .45 * w) + out, H]).map((v, i) => (i % 2 ? v : at(v)));
    const cx = upright ? W / 2 : at(W * (1 - .19 * w) + out), cy = upright ? H * .175 * w - out : H * .53, r = upright ? Math.min(H * .15 * w, W * .28) : Math.min(H * .35, W * .175 * w), far = Math.hypot(W, H), turn = joy > .5 ? t * .35 : 0, beat = Math.floor(t * 9);
    const cut = () => { g.beginPath(); for (let i = 0; i < shape.length; i += 2) g.lineTo(shape[i], shape[i + 1]); g.closePath(); };
    g.save(); g.lineJoin = 'round'; cut(); g.strokeStyle = '#10141f'; g.lineWidth = 22; g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 12; g.stroke(); g.clip(); g.fillStyle = dark; g.fill();
    if (joy > .5) for (let i = 0; i < 14; i++) { const b = i / 14 * Math.PI * 2 + turn; poly(g, light, cx, cy, cx + Math.cos(b) * far, cy + Math.sin(b) * far, cx + Math.cos(b + .22) * far, cy + Math.sin(b + .22) * far); }
    // the printer's dots, larger towards the bottom
    const step = r * .17, x0 = upright ? 0 : side > 0 ? W * (1 - .45 * w) + out : -out, x1 = upright ? W : x0 + W * .45 * w, y1 = upright ? H * .37 * w - out : H, y0 = upright ? -out : 0; g.fillStyle = dots; g.beginPath(); for (let y = y1, n = 0; y > mix(y1, y0, .62); y -= step * .86, n++) { const size = step * .4 * (1 - n * step * .86 / ((y1 - y0) * .62)); if (size > .6) for (let x = x0 + (n % 2) * step / 2; x < x1 + step; x += step) { g.moveTo(x + size, y); g.lineTo(x, y + size); g.lineTo(x - size, y); g.lineTo(x, y - size); g.closePath(); } } g.fill();
    if (joy <= .5) for (let i = 0; i < 46; i++) { const b = i / 46 * Math.PI * 2 + rnd(i + beat * 40) * .16, near = r * (1.3 + rnd(i + beat * 7) * .5), wide = .012 + rnd(i) * .028; poly(g, i % 4 ? light : '#ffffff', cx + Math.cos(b) * near, cy + Math.sin(b) * near, cx + Math.cos(b - wide) * far, cy + Math.sin(b - wide) * far, cx + Math.cos(b + wide) * far, cy + Math.sin(b + wide) * far); }
    else for (let i = 0; i < 14; i++) { const b = (i + .72) / 14 * Math.PI * 2 + turn; line(g, '#ffffff', Math.max(1, r * .012), cx + Math.cos(b) * r * 1.35, cy + Math.sin(b) * r * 1.35, cx + Math.cos(b) * far, cy + Math.sin(b) * far); }
    if (joy > .7) for (let i = 0; i < 9; i++) { const u = (t * .45 + rnd(i)) % 1, b = i / 9 * Math.PI * 2; heart(g, cx + Math.cos(b) * r * 1.45 + Math.sin(t * 2 + i) * r * .08, cy + r * 1.5 - u * r * 3.2, r * (.08 + rnd(i + 4) * .08), '#ffffff', '#ffe3ea'); } else if (joy > .35) for (let i = 0; i < 7; i++) { const b = i * 2.4; sparkle(g, cx + Math.cos(b) * r * 1.25, cy + Math.sin(b) * r * 1.1, r * .22, .5 + .5 * Math.sin(t * 6 + i * 2)); }
    const jump = 1 + .28 * Math.exp(-Math.max(0, age) * 7) * Math.cos(age * 20), shiver = joy === 0 ? Math.sin(t * 50) * r * .012 : 0; place(g, cx + shiver, cy + (joy > .5 ? Math.sin(t * 8) * r * .035 : 0), r * jump, () => wifeClose(g, t, { joy, look, holds: joy > 0 }), joy > .5 ? Math.sin(t * 4) * .05 : 0);
    if (joy === 0) { g.save(); g.translate(cx + r * .74, cy - r * .74); g.scale(r * (1 + .12 * Math.sin(t * 12)), r); for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) line(g, '#ff4a4a', .07, u * .06, v * .2, u * .06, v * .06, u * .2, v * .06); g.restore(); }
    if (joy > .15 && joy < .3) place(g, cx + r * .82, cy - r * .55, r * .3, () => { g.lineCap = 'round'; line(g, '#ffffff', .2, -.3, -.35, -.1, -.62, .22, -.55, .3, -.25, .02, .05, 0, .28); line(g, '#ffffff', .24, 0, .62, 0, .64); }, .15);
    if (flash > -1 && flash < 1) { g.save(); g.translate(upright ? 0 : x0, 0); stripes(g, upright ? W : W * .45 * w, H, flash); g.restore(); }
    g.lineJoin = 'miter'; cut(); g.strokeStyle = '#10141f'; g.lineWidth = 3; g.stroke(); g.restore();
  }
  /** Slanting stripes that go over it: k -1..0 as they come, 0 covers all, 0..1 as they go on out of it. */
  function stripes(g, W, H, k) {
    if (k <= -1 || k >= 1) return; const lean = H * .35, wide = W + lean, e = k < 0 ? -((-k) ** 1.4) : k ** 1.4;
    for (const [color, more] of [['#ffd24a', .16], ['#ff5d8f', .08], ['#2a1840', 0]]) { const left = e < 0 ? -lean : e * (wide + W * .3) - W * more - lean, right = e < 0 ? (1 + e) * (wide + W * .3) + W * more - W * .3 + (e > -.02 ? W : 0) : W + lean * 2; if (right > left) poly(g, color, left + lean, 0, right + lean, 0, right, H, left, H); }
  }

  // ---- the bedroom: the dark closes round their heads, then round his alone, and shuts after the wink
  function dim(g, W, H, X, Y, S, a) {
    const q = NIGHT, k = smooth(part(a, 1.9, q.near)), alone = smooth(part(a, q.falls, q.dreams)), shut = part(a, q.shuts, q.black), far = Math.hypot(W, H), small = Math.min(W, H), hx = X(HERE.x + mix(.38, .06, alone)), hy = Y(HERE.y - mix(.64, .69, alone));
    if (k <= 0) return; const r = mix(far, small * mix(.44, .4, alone), k) * (1 - shut ** 1.6), soft = Math.max(1, small * .05 * (1 - shut));
    const shade = g.createRadialGradient(hx, hy, Math.max(0, r - soft), hx, hy, r + soft); shade.addColorStop(0, '#05060f00'); shade.addColorStop(1, BLACK); g.fillStyle = shut === 1 ? BLACK : shade; g.fillRect(0, 0, W, H);
    const wink = part(a, q.winks, q.winks + .55); if (wink > 0 && wink < 1) sparkle(g, X(HERE.x - .2), Y(HERE.y - .68), S * .16, Math.sin(wink * Math.PI));
  }
}
