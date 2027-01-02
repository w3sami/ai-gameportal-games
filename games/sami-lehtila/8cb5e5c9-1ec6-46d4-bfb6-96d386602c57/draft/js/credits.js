// The names at the end of the game (home.js): first his time and his deaths, then everybody of the house with what they did, those who made the game,
// and the last words, all going up over the black. Some of the cast do something of their own on the way. Where everything is follows from the
// seconds alone, so that the picture of any moment can be asked for. No DOM but the pictures of the icons.
import { HAZARDS } from './registry.js';
import { hazardAt } from './danger.js';
import { ownHazard } from './enemies/common.js';
import { wanderer, wandererAt } from './enemies/attic.js';
import { arc, arcAt } from './enemies/fuse-room.js';
import { COPPER } from './rooms/fuse-room-plan.js';
import { POT } from './rooms/balcony-room-plan.js';
import { KENNEL } from './rooms/cellar-hall-plan.js';
import { BOX } from './rooms/nursery-plan.js';
import { createHero, drawHero } from './hero.js';
import { BAIL, stormLantern } from './quest.js';
import { HANDS, drawWife, heart } from './wife.js';
import { iconOf } from './icons.js';
import { SIGN, drawSign } from './logo.js';
import { savesTold, timeText } from './speedrun.js';
import { line, lookAt, place, poly, ring, rnd, shade } from './paint.js';
import { L } from './words.js';

const clamp = (k) => Math.max(0, Math.min(1, k)), part = (a, from, to) => clamp((a - from) / (to - from)), smooth = (k) => k * k * (3 - 2 * k);
export const pop = (a) => (a <= 0 ? 0 : 1 + .35 * Math.exp(-a * 9) * Math.cos(a * 22) - Math.exp(-a * 18)); // comes with a bounce
const BLACK = '#05060f', FACE = '"Arial Black", Impact, system-ui, sans-serif';

/** What plays for whom who has made a friend of the watchdog: world.met has it (main.js). */
export const DOG = 'dog';
// The house is the crew of a film: a job of the crew is that job in every language, and a saying is for the texts that are jokes in Finnish as well (Sami 1.1.2027).
// A text in two languages is [Finnish, English]: [what, who], a heading alone (`section`: of those that follow, large), or somebody of the house by the label of the hazard. `act`: what it does
// on the way (ACTS), `friend`: what is told of it when it has become a friend, `after`: its act goes by the time of the one before it, `wire`: the spark goes through it
const GAP = 1.5; // between the names that the spark goes through
const WORDS = [
  { gap: 3 }, { title: true }, { gap: 3 },
  { section: ['Pääosissa', 'Starring'], tall: 3 }, { who: 'Viljo', part: ['päällikkö', 'the boss'], hero: true }, { who: ['Rouva', 'His lady'], part: ['ylipäällikkö', 'the boss’s boss'], wife: true }, { gap: 1 },
  { section: ['Muissa osissa', 'Also starring'], tall: 3.4 },
  { who: ['Kirjastonhoitaja', 'Librarian'], part: ['äänitarkkailija', 'sound engineer'], of: 'library/kirjastonhoitaja' },
  { who: ['Vahtikoira', 'Guard dog'], part: ['vieläkin vihainen, shhh…', 'let sleeping dogs lie'], friend: ['uusi paras ystävä', 'your new best friend'], of: 'cellar-hall/vahtikoira', act: 'dog' },
  { who: ['Haikara', 'Stork'], part: ['kurkioperaatiot', 'crane operator'], of: 'roof/haikara', act: 'stork', size: .7, tall: 4.6 },
  { who: ['Erakkorapu', 'Hermit crab'], part: ['eksotiikka', 'exotic flair'], of: 'lift-ground/erakkorapu', act: 'crab', after: true },
  { who: ['Ihmissyöjäkasvi', 'Man-eating plant'], part: ['edelleen nälissään', 'still hungry'], of: 'balcony-room/nälkäinen kärpäsloukku', act: 'plant', size: .75, tall: 3.8 },
  { who: ['Vieteriukko', 'Jack-in-the-box'], part: ['yllätysvieras', 'surprise guest'], of: 'nursery/vieteriukko', act: 'jack', size: .85, tall: 3.8 },
  { who: ['Lentoliskon luuranko', 'Pterosaur skeleton'], part: ['uusia ulottuvuuksia', 'new dimensions'], of: 'lift-first/lentoliskon luuranko', act: 'lizard' },
  { who: ['Nälkäinen matkalaukku', 'Hungry suitcase'], part: ['kaukomatkoilta', 'from faraway lands'], of: 'lift-ground/nälkäinen matkalaukku', act: 'case' },
  { who: ['Polkupyörä', 'Bicycle'], part: ['kuljetukset', 'transportation'], of: 'junk-room/itsekseen ajava polkupyörä', act: 'bike' },
  { who: ['Papukaija', 'Parrot'], part: ['sekin vihaa sua', 'hates you too'], of: 'attic/punainen papukaija', act: 'parrot' },
  { who: ['Viemärikrokotiili', 'Sewer crocodile'], part: ['putkityöt', 'plumbing'], of: 'sewer-west/viemärikrokotiili', act: 'croc', after: true, tall: 5 }, { gap: GAP },
  { head: ['Ideat, taidesuunta, ohjaus ja maku', 'Ideas, art direction, directing and taste'] }, { name: 'Sami', wire: true }, { gap: GAP }, { head: ['Läpipeluu ja hauskanpito', 'Playtesting and having fun'] }, { name: 'Sami', wire: true }, { gap: GAP },
  { head: ['Toteutus ja seuralainen', 'Implementation and companion'] }, { name: 'Claude', wire: true }, { gap: GAP },
  { head: ['Kiitos', 'Thanks'] }, { name: 'freesound.org', wire: true }, { note: ['47 äänitettä', '47 samples'] }, { gap: GAP },
  { head: ['Siivous ja stuntit', 'Cleaning and stunts'] }, { name: ['Sinä', 'You'], wire: true }, { note: (deaths) => (deaths ? [`${deaths} ${deaths === 1 ? 'uusintaotto' : 'uusintaottoa'}`, `${deaths} ${deaths === 1 ? 'retake' : 'retakes'}`] : ['kerralla purkkiin', 'in a single take']) }, { gap: 1.8 }, { note: ['Yhtään haikaraa ei vahingoitettu.', 'No storks were harmed.'] }, { note: ['Muutama yski savua.', 'A few coughed up smoke.'] }, { gap: 2 },
  { thanks: ['Kiitos pelaamisesta!', 'Thank you for playing!'] }, { note: ['Toivottavasti sinulla oli pelatessa', 'I hope you had at least'] }, { note: ['vähintään yhtä hauskaa kuin minulla tehdessä!', 'as much fun playing as I had making it!'] }, { gap: 1 },
  { note: ['Katso muita mun ja mun kavereitten pelejä:', 'Check out other games by me and my friends:'] }, { link: 'games.bigbools.fi' }, { gap: .6 }, { note: ['Ja toki voit tehdä sillä omia, täysin ilmaiseksi :)', 'And you can make your own with it, for free :)'] },
  { note: ['Itsellä on maksettu Claude, mutta ainakin Mistral', 'I pay for Claude myself, but Mistral at least'] }, { note: ['on ilmainen tekoäly, jossa on MCP-tuki!', 'is a free AI that supports MCP!'] }, { link: 'chat.mistral.ai' }, { gap: 1 },
  { note: ['Jos haluat henkilökohtaista opetusta', 'If you would like personal tutoring'] }, { note: ['ja valmiita työkaluja pientä korvausta vastaan,', 'and ready-made tools for a small fee,'] }, { note: ['ota rohkeasti yhteyttä :)', 'don’t hesitate to get in touch :)'] }, { note: ['Puhun suomea ja englantia.', 'I speak Finnish and English.'] }, { gap: .5 }, { link: 'games.bigbools.fi/contact' }, { gap: 2 }, { heart: true }, { gap: 2.5 }, { star: true },
];
const TALL = { title: 5.6, head: 1.25, name: 1.5, note: .9, thanks: 1.5, link: 1.3, who: 3.3, star: 8, heart: 2.4 }, SPEED = 1.55, FIGURES = 3.4; // heights in units; units a second; seconds the time and the deaths stand before they go up
const tallOf = (q) => q.gap ?? q.tall ?? TALL[Object.keys(TALL).find((k) => q[k])];
// where each is, in units from the first one's top: `mid` its middle; and on which side its words are, 1 right
let down = 0, turn = -1; const ROWS = WORDS.map((q) => { const tall = tallOf(q), mid = down + tall / 2; down += tall; if (q.who) turn = -turn; return { ...q, tall, mid, side: turn }; });
const CROSSES = ROWS.filter((q) => q.wire).map((q) => q.mid), SPARK = 6.5, wideOf = (W, u) => Math.min(W / 2 / u - .6, 7); // the middles of the names that the spark goes through, how many units up the window the first of them is as the spark sets off, and how far aside its ends are
const CHARGE = { leaps: [.32, .08], runs: [.4, .48], ahead: .5, fades: .55, frames: 24, bolts: 15, bursts: 2.6, sparks: 15 }; // of the letters it goes through: when in its step the arc leaps and the ball runs (enemies/fuse-room.js), how charged they are before the ball comes, in how many seconds that fades, how often they twitch; how many bolts shoot out round the name, how many bursts of sparks come from the oval round it for each unit of its width, and how many sparks are in one, as those off the skateboard (board.js)
const FIZZES = { from: 9.5, every: 3.6 }; // when beer bubbles begin to rise in the letters of the name of the game, and how often they do
const LAST = ROWS.at(-1).mid, STANDS = 5.6; // he is the last of them, and stands in the middle of the window for so many seconds
const IRIS = { rounds: 1.1, holds: .9, shuts: .4, black: .7, up: 4.1, r: 2.75, light: '#4a3a8c' }; // the dark closes round his head, where a light comes on behind him, stays so for a moment, shuts and stays black until the end; how far over his feet the head is and how wide the ring about it, in units
const STEP = (CROSSES.at(-1) - CROSSES[0]) / SPEED / (CROSSES.length * 2 - 2), stepAt = (a) => (a - FIGURES - (SPARK + 1 + CROSSES[0]) / SPEED) / STEP; // seconds the spark takes from ball to ball, and how many of them it has gone
/** Seconds the names take. */
export const NAMES = FIGURES + (LAST + 7.5) / SPEED + STANDS;
/** When the dark has shut round him, in seconds of the names. */
export const SHUT = NAMES - IRIS.black;

// ---- what some of them do: `a` seconds after they have come up by STARTS units, at the same time in every window: their sounds are in sounds/scenes.json at those moments. Each gives { minds, t }: what it has in mind and its own time
// the small spiders of the attic walk about where nothing else is, all in units: [color, speed, size, side of the window, the first and the last of CAST that it goes beside].
// None is beside those who eat what they meet (the plant, the suitcase, the parrot, the crocodile), nor where the crab walks and the lizard and the bicycle go: the side of the name is free, past the name
const CAST = ROWS.filter((q) => q.who && q.of);
const SPIDERS = [['#c2336b', 1.9, .46, -1, 0, 3], ['#2478c8', 1.5, .38, 1, 0, 2], ['#1f9a8a', 2.1, .42, 1, 4, 6], ['#b8472f', 1.5, .5, -1, 5, 5], ['#7a2fc0', 1.8, .38, 1, 4, 6], ['#2478c8', 1.5, .48, -1, 9, 9], ['#c2336b', 1.6, .4, 1, 10, 10]];
const CRAWLS = { stands: .7, wide: 13, figure: 4.4, clear: .7, least: .25 }; // seconds at a place; how far from the middle line of the window one goes at most; how far from it a figure reaches; what is left free round the names and figures; how wide its place must be
const SHUFFLES = 1.5; // tiles a second that he walks, bent and with his head hanging
const LANTERN = { digs: -.7, pulls: -.15, up: .55, lights: .8, size: .45, shines: 3.2 }; // of his: seconds from when he is halfway up the window; its size as in the game (render.js); how far it shines, in tiles
const SLIDES = { at: .9, takes: 1.1 }; // a name of the cast comes in from its side of the window: how many units up it is as it sets off, and in how many seconds it slows to its place
const STARTS = 3.38, startOf = (q) => FIGURES + (STARTS + 1 + q.mid) / SPEED, ago = (t, a) => t - a;
const PECKS = [2.7, 5], STRIKES = [3.5, 5.2], HIDES = 1.3; // the stork's pecks, slow and quick; when its beak is down, and how long the crab stays in its shell
const WALK = { there: 3, takes: 2.6, far: 2.9, steps: 17, bobs: .05, leaves: 6.5 }; // the crab comes up aside and walks to its place: when it is there, just before the first peck; how long it walks and how far, how quick its steps are and how much it bobs; when it goes back where it came from, the stork being done
const AIM = [4.4, -2.4]; // where its beak gets, in its own tiles: aslant to the crab, which is on the other side a row below. Both are near the middle, so that its neck need not stretch
const BITES = [1, 2.9], SNAPPED = .36, EATS = [.27, .58], RISES = .76; // of the plant: when it bites the name, how soon the letters are gone, how much of the name then; and how far over its root they are, in its tiles
const PEERS = 2; // the jack-in-the-box: when it pops out, half way up the window. It stays out
const RIDES = { from: 3.3, far: 10.45, pace: 4.6, turn: .8, boost: .9, begins: -.6 }; // of the bicycle: its way in the junk room, its speed and how long it turns there (rooms/junk-room.js); how much faster it goes at the name, and when it sets off.
const FLIES = 1.35, GLIDES = .62; // how much faster than in the attic the parrot goes, and how much slower than in its room the lizard: they have a longer way here
const PASSES = 3.5, LEANS = .56; // when the parrot is at the near end of its way and the crocodile under it snaps at it, and how far that leans over to it
const FLEES = { at: 3.3, takes: .85, far: 3.6, up: .5, sheds: 3.45, falls: 2.8 }; // it darts away from the jaws: when and how quickly, how many seconds of its way at once, how much higher; when its feathers come loose and how long they are in the air
const LOOKS = { from: -1, each: 1.5 }; // of the suitcase: when it wakes, and how long it looks each way
const walks = (a) => a > WALK.leaves || a < WALK.there && a > WALK.there - WALK.takes; // is the crab on its way to its place, or from it?
const tops = new Map();
/** The time of its own, past its first rounds, at which `of(it)` is the greatest for something that goes round and round. */
const when = (h, of) => { let best = tops.get(h); if (best === undefined) { let most = -Infinity; for (let v = 20; v < 45; v += .05) { const k = of(hazardAt(h, v, {})); if (k > most + 1e-6) { most = k; best = v; } } tops.set(h, best); } return best; };
const FRISKS = { from: .5, far: .9, takes: .7, rests: .5, hops: 2, up: .32 }; // of the watchdog as a friend: when it sets off, how far from its place it goes and back again, in its tiles, how long the few steps take; how long it stays at each end, how often it leaps for joy there and how high
/** Where it is then: { x: how far from its place, to: where it is going, out: is that away from its place, up: how high it leaps }. */
const friskAt = (a, far) => { const each = FRISKS.takes + FRISKS.rests, n = Math.floor((a - FRISKS.from) / each), since = a - FRISKS.from - n * each, out = n % 2 === 0, k = part(since, FRISKS.takes, each); return a < FRISKS.from ? { x: 0, to: 0, out: false, up: 0 } : { x: far * (out ? part(since, 0, FRISKS.takes) : 1 - part(since, 0, FRISKS.takes)), to: out ? far : 0, out, up: Math.abs(Math.sin(k * FRISKS.hops * Math.PI)) * FRISKS.up }; };
const ACTS = {
  dog(t, a, q, side, friend, far, h, room) { // `room`: how many of its tiles are free past its place. A friend goes to and fro there
    if (!friend || a <= 0) return { minds: {} };
    const f = friskAt(a, Math.max(0, Math.min(FRISKS.far, room))), at = (v) => KENNEL.mid - side * v;
    return { minds: { 'cellar-hall/koira': { mode: 'friend', at: t, x: at(f.x), side: f.out ? -side : side, to: at(f.to) } }, up: f.up };
  },
  stork(t, a, q, side) { const n = PECKS.findLastIndex((v) => a >= v); return { minds: { 'roof/haikara': { face: side, ...(n >= 0 && { at: ago(t, a - PECKS[n]), aim: [side * AIM[0], AIM[1]], angry: n > 0 }) } } }; },
  // out of its shell and snapping its claws, until the stork, `a` ago of whose own, gets at it
  crab(t, a) { const n = STRIKES.findLastIndex((v) => a >= v), own = 1.9 + (t % .34), s = a - STRIKES[n]; return { t: own, minds: n >= 0 && s < HIDES + .9 ? { 'lift-ground/crab': s < HIDES ? { lost: 0, hold: .9, since: own - s } : { lost: 0, hold: .9, back: own - (s - HIDES) } } : {} }; },
  plant(t, a, q, side, friend, far) {
    const n = BITES.findLastIndex((v) => a >= v && a < v + 1); if (a < .3 || a > BITES[1] + 1) return { minds: {} };
    return { minds: { 'balcony-room/flytrap': n < 0 ? { seen: ago(t, a - .3) } : { hit: ago(t, a - BITES[n]), n: n + 1, rest: 1, to: [POT.x + side * far[n], POT.h + RISES] } } };
  },
  // out of its box once, and then it sways on its spring
  jack(t, a, q, side) { const b = a - PEERS, s = b < .16 ? b : .125 + .035 * Math.cos((b - .16) * 15) * Math.exp(-(b - .16) * .8) + .008 * Math.sin(b * 4.3); return { minds: { 'nursery/jack': b > 0 ? { hit: t - s, side: -side } : { seen: t - 1 } } }; },
  lizard: (t, a) => ({ t: 20 + a * GLIDES, minds: {} }),
  parrot: (t, a, q, side, friend, far, h) => ({ t: when(h, (v) => v.px * side) + (a - PASSES) * FLIES + FLEES.far * smooth(part(a, FLEES.at, FLEES.at + FLEES.takes)), minds: {} }),
  croc: (t, a, q, side, friend, far, h) => ({ t: when(h, (v) => v.tip ?? 0) + a - PASSES, minds: {} }), // the higher of its two leaps is at its top then
  // to and fro between the name and the edge of the window, and at the name it goes faster, as it does at him
  bike(t, a, q, side) {
    const { far, pace, turn, boost, begins } = RIDES, ride = far / pace, leg = ride + turn, fast = (own) => { const n = Math.floor(own / leg), f = (own - n * leg) / ride; return (n % 2 === 0) === side > 0 && f < 1 ? 1 + boost * clamp(Math.min(f / .2, (1 - f) / .15)) : 1; };
    let own = side > 0 ? 0 : leg; for (let s = begins; s < a; s += .02) own += fast(own) * Math.min(.02, a - s);
    return { minds: { 'junk-room/polkupyörä': { began: t - own, now: { t, pace: fast(own) } } } };
  },
  case: (t, a) => ({ minds: a > LOOKS.from ? { 'lift-ground/case': { seen: ago(t, a - LOOKS.from) } } : {} }),
};

const NOTHING = new Proxy({}, { get: () => () => {}, set: () => true }); // a canvas that draws nothing
const links = []; // the addresses in the picture that was drawn last: { link, x, y, w, h } in shares of it
/** The address at x, y of the picture, in shares of its width and height, or null. */
export const linkAt = (x, y) => links.find((q) => Math.abs(x - q.x) < q.w / 2 && Math.abs(y - q.y) < q.h / 2)?.link ?? null;

/** `game`: { time, deaths } or null, `best`: the best time before it or null, `run`: was it a speedrun, `plate`: { name, color } of the difficulty, `friend`: has the watchdog been given its bone.
 *  Gives the picture of the names `a` seconds after they begin, as a function of (g, W, H, t, a). */
export function createCredits({ game, best = null, run = false, plate, friend = false }) {
  const cast = new Map(); let crawl = [], crawlFor = '';
  /** The spiders, `a` seconds after the names begin; `from`: where the first row begins. One that has no room in a narrow window stays away. */
  function spiders(g, cx, from, u, W, H, a) {
    const wide = Math.min(CRAWLS.wide, W / 2 / u - .7), said = CAST.map((q) => [L(...q.who), L(...q.part), q.friend && friend ? L(...q.friend) : '']), now = `${wide.toFixed(2)} ${said.join()}`; lookAt(g, cx, H / 2);
    if (now !== crawlFor) {
      crawlFor = now; const long = (words, size, heavy) => { g.font = fontOf(size * 100, heavy); return g.measureText(words).width / 100; };
      const past = CAST.map((q, i) => .4 + Math.max(long(said[i][0], .62, true), long(said[i][1], .42, false), long(said[i][2], .42, false)));
      const placeOf = (side, first, last) => { const rows = CAST.slice(first, last + 1); return { rows, near: CRAWLS.clear + Math.max(...rows.map((q, i) => (q.side === side ? past[first + i] : CRAWLS.figure))) }; };
      crawl = SPIDERS.map(([, speed, size, side, first, last], i) => {
        let at = placeOf(side, first, last); // all of them, or the one that leaves the most room
        if (wide - at.near < 1.2) at = CAST.slice(first, last + 1).map((_, n) => placeOf(side, first + n, first + n)).sort((p, q) => p.near - q.near)[0];
        if (wide - at.near < CRAWLS.least) return null;
        const top = at.rows[0], low = at.rows.at(-1);
        return wandererAt([[...(side > 0 ? [at.near, wide] : [-wide, -at.near]), -(low.mid + low.tall / 2 - CRAWLS.clear), -(top.mid - top.tall / 2 + CRAWLS.clear)]], null, speed, CRAWLS.stands, size, 77 + i * 1013);
      });
    }
    SPIDERS.forEach(([color], i) => { const s = crawl[i]?.(a); if (!s) return; const y = from - s.up * u; if (y > -u && y < H + u) place(g, cx + s.x * u, y, u, () => wanderer(color)(g, s, a + i)); });
  }
  function names(g, W, H, t, a) {
    g.fillStyle = BLACK; g.fillRect(0, 0, W, H); const u = Math.min(H / 13, W / 13); if (!(u > 0)) return; /* a window without a height */ const up = Math.min(Math.max(0, a - FIGURES) * SPEED * u, H / 2 + (LAST + 1) * u), cx = W / 2;
    const text = (said, x, y, size, color, align = 'center', heavy = true, most = W * .94) => { const words = Array.isArray(said) ? L(...said) : said; g.font = fontOf(size, heavy); g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(words, x, y, most); return Math.min(most, g.measureText(words).width); };
    for (let i = 0; i < 26; i++) { const v = (t * (.02 + rnd(i) * .03) + rnd(i + 30)) % 1, x = rnd(i + 60) * W; g.save(); g.globalAlpha = .16 * Math.sin(v * Math.PI); heart(g, x, H * (1.05 - v * 1.1), u * (.14 + rnd(i + 9) * .2)); g.restore(); }
    const ring = [cx, H - up + u + (LAST + TALL.star * .44 - IRIS.up) * u, u, W, H, a - NAMES]; iris(g, true, ...ring);
    g.save();
    const top = H / 2 - up; if (top > -H * .5) figures(g, text, cx, top, u, a);
    const from = H - up + u, over = []; links.length = 0; spiders(g, cx, from, u, W, H, a); sparks(g, cx, from, u, W, H, t, a);
    ROWS.forEach((q, i) => {
      const h = q.tall * u, m = from + q.mid * u; if (m < -h * 2 || m > H + h * 2 || q.gap) return;
      if (q.title) { const k = Math.min(u * 15.5, W * .94) / SIGN.w; place(g, cx - 484 * k, m - 202 * k, k, () => drawSign(g, t, a < FIZZES.from ? -1 : (a - FIZZES.from) % FIZZES.every)); } /* 484, 202: the middle of what is painted in it */ else if (q.section) text(q.section, cx, m, u * .95, '#ffd24a'); else if (q.head) { const size = u * .68, most = (wideOf(W, u) - .6) * 2 * u; g.font = fontOf(size, false); text(q.head, cx, m, size * Math.min(1, most / g.measureText(L(...q.head)).width), '#8fa3d8', 'center', false); } else if (q.name) charged(g, text, q, cx, m, u, W, a); else if (q.note) text(typeof q.note === 'function' ? q.note(game?.deaths ?? 0) : q.note, cx, m, u * .46, '#c8d0ea', 'center', false);
      else if (q.thanks) text(q.thanks, cx, m, u * .8, '#ffd24a'); else if (q.link) { const wide = text(q.link, cx, m, u * .62, '#9fd0ff'); g.fillRect(cx - wide / 2, m + u * .36, wide, Math.max(1, u * .05)); links.push({ link: q.link, x: cx / W, y: m / H, w: (wide + u) / W, h: 1.3 * u / H }); } else if (q.star) star(g, cx, m + h * .44, u * 3.2); else if (q.heart) heart(g, cx, m, u * .8 * (1 + .09 * Math.max(0, Math.sin(t * 6)))); else {
        const { side } = q, x = cx - side * u * 2.4, align = side > 0 ? 'left' : 'right', half = W / 2 - u * .7, above = ROWS[q.after ? i - 1 : i], since = a - startOf(above), y = m + (q.tall - 3.3) * u / 2, still = Math.max(0, Math.min(1, ((H - y) / u - SLIDES.at) / SPEED / SLIDES.takes)), near = cx + side * (u * .4 + W / 2 * (1 - still) ** 4);
        const size = u * (q.size ?? 1), root = m + h / 2 - u * 1.05; let far = null;
        if (q.act === 'plant') far = bitten(g, L(...q.who), near, root - RISES * size, u * .62, side, half, since).map((v) => (v - x) * side / size);
        else text(q.who, near, y - u * .28, u * .62, '#ffffff', align, true, half);
        text(friend && q.friend ? q.friend : q.part, near, q.act === 'plant' ? root - RISES * size + u * .68 : y + u * .4, u * .42, '#8fa3d8', align, false, half);
        const draw = () => player(g, q, x, m + h / 2 - u * .45, u, t, since, far, root, W, H); if (q.act === 'stork' || q.act === 'plant') over.push(draw); else draw(); if (q.act === 'parrot') over.push(() => feathers(g, cx - side * 1.9 * u, m + h / 2 - u * 1.15, u, since - FLEES.sheds));
      }
    });
    for (const draw of over) draw(); // the beak is over the crab, and the jaws over the letters
    g.restore(); iris(g, false, ...ring);
  }
  /** The last of it: the dark closes round x, y. `lit`: the light behind him, else the dark before him; `a`: seconds to the end, below 0. */
  function iris(g, lit, x, y, u, W, H, a) {
    const shut = -IRIS.black - IRIS.shuts, near = shut - IRIS.holds, k = part(a, near - IRIS.rounds, near); if (k <= 0) return;
    const r = (Math.hypot(W, H) * (1 - k) ** 2 + IRIS.r * u * (1 - (1 - k) ** 2)) * (1 - part(a, shut, -IRIS.black) ** 1.6);
    g.save(); g.fillStyle = lit ? IRIS.light : BLACK; if (lit) g.globalAlpha = k; g.beginPath(); if (!lit) g.rect(0, 0, W, H); if (r > .5) g.arc(x, y, r, 0, Math.PI * 2, true); g.fill(); g.restore();
  }
  const fontOf = (size, heavy) => `${heavy ? 900 : 600} ${size}px ${heavy ? '"Arial Black", Impact, ' : ''}system-ui, sans-serif`;
  /** The name that the plant bites letters off, those next to it first; they fall in crumbs. Tells where the middle of each bite is. */
  function bitten(g, words, near, y, size, side, most, a) {
    g.font = fontOf(size, true); g.textAlign = 'left'; g.textBaseline = 'middle'; const letters = [...words], full = g.measureText(words).width, k = Math.min(1, most / full), n = EATS.map((v) => Math.max(1, Math.round(letters.length * v)));
    const gone = a >= BITES[1] + SNAPPED ? n[1] : a >= BITES[0] + SNAPPED ? n[0] : 0, wide = (count) => g.measureText((side > 0 ? letters.slice(0, count) : letters.slice(letters.length - count)).join('')).width * k, left = side > 0 ? near : near - full * k;
    g.save(); g.translate(left + (side > 0 ? wide(gone) : 0), y); g.scale(k, 1); g.fillStyle = '#ffffff'; g.fillText((side > 0 ? letters.slice(gone) : letters.slice(0, letters.length - gone)).join(''), 0, 0); g.restore();
    const spots = [near + side * wide(n[0]) / 2, near + side * (wide(n[0]) + wide(n[1])) / 2];
    BITES.forEach((v, b) => { const s = a - v - SNAPPED; if (s > 0 && s < 1.1) for (let i = 0; i < 9; i++) { const x = spots[b] + (rnd(i + b * 20) - .5) * size * 2.4 + (rnd(i + 5) - .5) * size * 3 * s, r = size * (.07 + .09 * rnd(i + 11)); g.save(); g.globalAlpha *= 1 - s / 1.1; place(g, x, y - size * 1.6 * rnd(i + 31) * s * 2 + size * 7 * s * s, r, () => poly(g, '#ffffff', -1, -.8, .9, -1, 1, .6, -.5, 1), i + s * 8); g.restore(); } });
    return spots;
  }
  /** How long it took and how many times he died, and whether it is a record. */
  function figures(g, text, cx, y, u, a) {
    if (!game) { text(L('Talo on siisti!', 'The house is clean!'), cx, y, u * 1.1, '#ffd24a'); return; }
    const record = run && best !== null && game.time < best, row = (icon, words, dy, late, color) => { const k = pop(a - late); if (k <= 0) return; g.save(); g.translate(cx, y + dy * u); g.scale(k, k); const size = u * 1.55; g.font = `900 ${size}px "Arial Black", Impact, system-ui, sans-serif`; const w = g.measureText(words).width, s = u * 1.7; g.drawImage(picture(icon), -(w + s * 1.15) / 2, -s / 2, s, s); text(words, -(w + s * 1.15) / 2 + s * 1.15, u * .05, size, color, 'left'); g.restore(); };
    row('clock', timeText(game.time), -1.5, .35, record ? '#ffd24a' : '#ffffff'); row('skull', String(game.deaths), .6, .8, '#ffffff');
    const told = savesTold(run && game); // in the place of the best time
    if (told.length) { const k = pop(a - 1.7); if (k > 0) { g.save(); g.translate(cx, y + u * 3.7); g.scale(k, k); const s = u * .9; g.font = `900 ${u * .62}px "Arial Black", Impact, system-ui, sans-serif`; const parts = [['save', ''], ...told].map(([icon, n]) => [icon, String(n), s * (n === '' ? 1.4 : 1.35) + g.measureText(String(n)).width]); let x = -parts.reduce((sum, q) => sum + q[2], 0) / 2; for (const [icon, n, w] of parts) { g.drawImage(picture(icon), x, -s / 2, s, s); if (n) text(n, x + s * 1.02, u * .02, u * .62, '#ffffff', 'left'); x += w; } g.restore(); } }
    const k = pop(a - 1.3); if (k <= 0) return; g.save(); g.translate(cx, y + u * 2.4); g.scale(k, k); g.font = `900 ${u * .5}px "Arial Black", Impact, system-ui, sans-serif`; const w = g.measureText(plate.name).width + u * .7; poly(g, plate.color, -w / 2, -u * .42, w / 2, -u * .42, w / 2, u * .42, -w / 2, u * .42); g.lineWidth = u * .07; g.strokeStyle = '#ffffff'; g.strokeRect(-w / 2, -u * .42, w, u * .84); text(plate.name, 0, u * .03, u * .5, '#ffffff'); g.restore();
    if (run && best !== null && a > 1.7) text(record ? `${L('Uusi ennätys! Ennen', 'New record! Before')} ${timeText(best)}` : `${L('Paras', 'Best')} ${timeText(best)}`, cx, y + u * 3.7, u * .55, record ? '#ffd24a' : '#c8d0ea', 'center', record);
  }
  function picture(icon) { let c = cast.get(icon); if (!c) cast.set(icon, c = iconOf(icon, 200)); return c; }
  /** A name that the spark goes through. Each letter is charged as the arc leaps through it, flares as the ball passes and then calms down. */
  function charged(g, text, q, cx, y, u, W, a) {
    const n = CROSSES.indexOf(q.mid), v = stepAt(a) - n * 2, size = u * .95; if (v < CHARGE.leaps[0] || v > 1 + CHARGE.fades * 5 / STEP) { text(q.name, cx, y, size, '#ffffff'); return; }
    const words = Array.isArray(q.name) ? L(...q.name) : q.name, w = wideOf(W, u) * u, way = n % 2 ? -1 : 1, frame = Math.floor(a * CHARGE.frames);
    g.save(); g.font = fontOf(size, true); g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineJoin = 'round'; const full = g.measureText(words).width, k = Math.min(1, W * .94 / full), to = (i) => g.measureText(words.slice(0, i)).width;
    g.translate(cx - full * k / 2, y); g.scale(k, 1);
    const lateAt = (far) => (v - CHARGE.runs[0] - CHARGE.runs[1] * (.5 - Math.sin(Math.asin(1 - 2 * far) / 3))) * STEP; // seconds since the ball was so far across, 0..1
    const letters = [...words].map((c, i) => {
      const x = to(i), wide = to(i + 1) - x, far = Math.max(0, Math.min(1, (1 + way * ((x + wide / 2 - full / 2) * k) / w) / 2)), late = lateAt(far);
      const e = v < CHARGE.leaps[0] + CHARGE.leaps[1] * far ? 0 : late < 0 ? Math.max(CHARGE.ahead, Math.exp(late * 9)) : Math.exp(-late / CHARGE.fades), id = frame * 7.3 + i * 3.1;
      return { c, x: x + (rnd(id) - .5) * .13 * u * e, y: (rnd(id + .4) - .5) * .13 * u * e, wide, e, id };
    });
    for (const [color, thick, alpha] of [['#2f7fe6', .5, .22], ['#4fa8ff', .26, .4]]) { g.strokeStyle = color; g.lineWidth = thick * u; for (const d of letters) if (d.e > .02) { g.globalAlpha = alpha * d.e * (.7 + .3 * rnd(d.id + .7)); g.strokeText(d.c, d.x, d.y); } }
    for (const d of letters) {
      const dark = d.e > .3 && rnd(d.id + .2) < .4; g.globalAlpha = 1; g.fillStyle = dark ? '#0b2a66' : '#ffffff'; g.fillText(d.c, d.x, d.y); if (d.e < .05) continue;
      g.globalAlpha = Math.min(1, d.e * 1.4); g.strokeStyle = dark ? '#d8f4ff' : '#7fd0ff'; g.lineWidth = .06 * u; g.strokeText(d.c, d.x, d.y);
    }
    const mid = full / 2, blink = Math.floor(a * 15);
    for (let j = 0; j < CHARGE.bolts; j++) { // straight out from the name all round it, some longer than others
      const id = blink * 5.7 + j * 2.3, turn = (j + rnd(id)) / CHARGE.bolts * Math.PI * 2, [dx, dy] = [Math.cos(turn), Math.sin(turn)], x = mid + dx * (mid + .05 * u), y0 = dy * .36 * u, near = letters.find((d) => x < d.x + d.wide) ?? letters.at(-1); if (rnd(id + .3) > near.e * 1.1) continue;
      const long = (.15 + .8 * rnd(id + .6) ** 2) * u, pts = [x, y0]; for (let b = 1; b <= 5; b++) { const off = b < 5 ? (rnd(id + b * 1.7) - .5) * .32 * Math.min(u, long) : 0; pts.push(x + dx * long * b / 5 - dy * off, y0 + dy * long * b / 5 + dx * off); }
      g.globalAlpha = .55 * near.e + .45; line(g, '#2f7fe6', .09 * u, ...pts); line(g, '#8fd0ff', .05 * u, ...pts.slice(0, 8)); line(g, '#ffffff', .03 * u, ...pts.slice(0, 10));
    }
    g.lineCap = 'round';
    const wideIn = full / u, bursts = Math.round(6 + CHARGE.bursts * wideIn);
    for (let b = 0; b < bursts; b++) { // from places on an oval round the name, straight out: every other one as the arc leaps through it, the rest as the ball passes; then they fall
      const id = b * 7.7 + n * 40, turn = (b * .618 + rnd(id) * .1) % 1 * Math.PI * 2, x0 = mid + Math.cos(turn) * (mid + .12 * u), y0 = Math.sin(turn) * .42 * u, far = Math.max(0, Math.min(1, (1 + way * (x0 - mid) * k / w) / 2)), since = lateAt(far) + (b % 2 ? .38 - .16 * rnd(id + .5) : .04 - .22 * rnd(id + .5)), big = .6 + .7 * rnd(id + .8); if (since <= 0 || since > .8) continue;
      for (let j = 0; j < CHARGE.sparks; j++) {
        const q = id + j * 1.37, s = since - rnd(q) * .05, life = .22 + .42 * rnd(q + .7); if (s <= 0 || s >= life) continue;
        const to = turn + (rnd(q + .2) - .5) * 1.5, fast = (1.5 + 6.5 * rnd(q + .4)) * big, vx = Math.cos(to) * fast, vy = Math.sin(to) * fast * .8 - .6, fly = (v) => [x0 + vx * v * u, y0 + (vy * v + 5.5 * v * v) * u];
        g.globalAlpha = 1 - (s / life) ** 4; line(g, ['#ffffff', '#e4f6ff', '#a9dcff', '#62b4f5', '#3f8ff0'][j % 5], (.04 + .035 * rnd(q + .1)) * u, ...fly(Math.max(0, s - .035)), ...fly(s));
      }
    }
    g.restore();
  }
  /** The spark of the fuse room. It leaps from ball to ball, straight through the names and down to the next, from side to side, as fast as they go up. `from`: where the rows begin. */
  function sparks(g, x, from, u, W, H, t, a) {
    const first = CROSSES[0], last = CROSSES.at(-1); if (from + (last + 5) * u < 0 || from + (first - 5) * u > H) return;
    const w = wideOf(W, u), poles = CROSSES.flatMap((mid, i) => { const d = i % 2 ? 1 : -1; return [[d * w, -mid], [-d * w, -mid]]; });
    const step = STEP, at = Math.max(.05, Math.min(poles.length - .95, stepAt(a))), n = Math.floor(at);
    g.save(); g.translate(x, from); g.scale(u, u); g.lineJoin = 'round';
    for (const [px, up] of poles) for (const [c, dx, dy, r] of [[shade(COPPER, -.3), 0, 0, .25], [COPPER, -.02, -.02, .21], [shade(COPPER, .5), -.07, -.08, .08]]) poly(g, c, ...ring(9, r, .2).map((v, i) => v + (i % 2 ? dy - up : dx + px)));
    // the arc goes round six electrodes: those about it, each in the place that its number has there
    const six = []; for (let k = n - 3; k < n + 3; k++) six[((k % 6) + 6) % 6] = poles[Math.max(0, Math.min(poles.length - 1, k))];
    arc(g, arcAt(six, step)(at * step), t); g.restore();
  }
  /** He himself in his leisure suit, still, with his arm up as in the dance of the Mancave (dance.js, 'alive'). x, y: between his feet. */
  function star(g, x, y, size) {
    const p = { x: 0, y: 0, vx: 0, vy: 0, ground: true, ladder: null, face: 1, suit: true, leisure: true, dance: { move: 'alive', key: 'up', at: -9, time: .3, hit: true } };
    if (!cast.has('star')) { const h = createHero(); cast.set('star', h); for (let i = 0; i <= 120; i++) drawHero(NOTHING, 0, 0, 1, p, i / 60, h); } // his arms and legs have come to rest
    drawHero(g, x, y, size, p, 2, cast.get('star'));
  }
  /** The feathers that the parrot leaves behind, rocking down from x, y. `a`: seconds since they came loose. */
  function feathers(g, x, y, u, a) {
    if (a <= 0 || a >= FLEES.falls) return;
    [['#e0403c', -.5, 0], ['#3f78d0', .35, .12], ['#f2c230', 0, .22]].forEach(([color, aside, late], i) => {
      const s = a - late; if (s <= 0) return; const rock = Math.sin(s * 3.6 + i * 2), flung = 1 - Math.exp(-s * 5);
      g.save(); g.globalAlpha *= 1 - part(a, FLEES.falls - .6, FLEES.falls);
      place(g, x + (aside * 2.2 * flung + rock * .42) * u, y + (-.9 * flung + 1.15 * s + .12 * Math.cos(s * 7.2 + i * 4)) * u, u * .5, () => { poly(g, color, -.75, 0, -.35, -.2, .35, -.17, .8, .02, .3, .13, -.4, .16); poly(g, shade(color, -.28), -.75, 0, .8, .02, .3, .13, -.4, .16); line(g, '#f4efe2', .05, -1, .02, .55, .01); }, rock * .7 + i * .9 + (1 - flung) * 5);
      g.restore();
    });
  }
  /** How far to the left, right, up and down something that flies round and round gets. */
  function reach(h) { let q = cast.get(h); if (!q) { const at = Array.from({ length: 160 }, (_, i) => hazardAt(h, i / 4, {})); const xs = at.map((v) => v.px), ys = at.map((v) => v.py); cast.set(h, q = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]); } return q; }
  /** He shuffles on, and as he is halfway up the window he takes the lantern from his robe and lights it. `b`: seconds since he was there. */
  function viljo(g, side, x, y, S, t, b) {
    if (!cast.has('hero')) cast.set('hero', createHero());
    const { digs, pulls, up, lights } = LANTERN, dug = smooth(part(b, digs, pulls)), held = smooth(part(b, pulls, up)), sway = Math.sin(t * 1.5), of = (from, to) => from + (to - from) * held;
    const arms = { lean: of(.27, .2) + sway * .035, head: of(.46, .18) + Math.sin(t * 1.5 - .8) * .07 }; if (dug) Object.assign(arms, { armF: -.45 * dug + 1.75 * held, foreF: .75 * dug + 1.2 * held });
    const him = (to) => drawHero(to, x, y, S, { x: t * SHUFFLES * side, y: 0, vx: SHUFFLES * side, vy: 0, ground: true, ladder: null, face: side, arms }, t, cast.get('hero'), b > pulls);
    if (b <= pulls) { him(g); return; }
    const [hx, hy] = cast.get('hand') ?? [side * .5, -1.2], size = LANTERN.size * (.3 + .7 * held), lit = b < lights ? 0 : b < lights + .35 ? (Math.floor((b - lights) * 20) % 2 ? .25 : .8) : 1;
    if (lit) { const r = S * LANTERN.shines * (1 + Math.sin(t * 8.3) * .012 + Math.sin(t * 13.7) * .01), cx = x + hx * S, cy = y + hy * S + S * .25, glow = g.createRadialGradient(cx, cy, 0, cx, cy, r); glow.addColorStop(0, '#ffc85a80'); glow.addColorStop(.35, '#ffb84a38'); glow.addColorStop(1, '#ffb84a00'); g.save(); g.globalAlpha *= lit; g.fillStyle = glow; g.fillRect(cx - r, cy - r, r * 2, r * 2); g.restore(); }
    const hand = him(g); cast.set('hand', hand);
    place(g, x + hand[0] * S, y + hand[1] * S, S * size, () => { g.translate(0, BAIL); stormLantern(g, t); }, Math.sin(t * 1.7) * .09);
  }
  /** One of the cast, as it lives in the game, its feet or its middle about x, y. `a`: seconds since its act began, `far`: where the plant bites, `root`: its root. */
  function player(g, q, x, y, u, t, a, far, root, W, H) {
    const { side } = q;
    if (q.wife) { drawWife(g, x, y, u * 1.5, t, { face: side > 0 ? 1 : -1, joy: .8, holds: true, hands: HANDS.takes }); return; }
    if (q.hero) { viljo(g, side, x, y, u * 1.5, t, ((H / 2 - y) / u + 1.3) / SPEED); return; }
    const h0 = cast.get(q.of) ?? HAZARDS.find((h) => `${h.file}/${h.label}` === q.of && h.draw); if (!h0) return; cast.set(q.of, h0); // its room may still be on its way
    const does = ACTS[q.act]?.(t, a, q, side, friend, far, h0, (W / 2 - Math.abs(x - W / 2)) / (u * (q.size ?? 1)) - 1.5) ?? {}, own = does.t ?? t, h = hazardAt(h0, own, does.minds ?? {}); if (!Number.isFinite(h.px) || !Number.isFinite(h.py)) return;
    const s = u * (q.size ?? 1); let hx = x, hy = y - u * .6;
    if (q.act === 'stork') { hx += side * u * .25; hy = y + u * .35; } if (q.act === 'crab') { hx += side * u * 1.45; hy = y - u * .7; if (a < WALK.there) hx -= side * Math.min(1, (WALK.there - a) / WALK.takes) * WALK.far * u; if (a > WALK.leaves) { hx -= side * (a - WALK.leaves) / WALK.takes * WALK.far * u; h.way = -side; } if (walks(a)) { hy -= Math.abs(Math.sin(a * WALK.steps)) * WALK.bobs * u; Object.assign(h, { flying: true, still: false, snap: 0, warn: 0, hid: 0, out: a > WALK.leaves ? Math.min(1, (a - WALK.leaves) * 3.5) : 1, tall: 1 }); } } if (q.act === 'dog') { h.loose = true; hx += (h.px - h0.area.x - KENNEL.mid) * s; hy = y - u * .2 - (does.up ?? 0) * s; } if (q.act === 'case') hy = y - u * .3;
    if (q.act === 'jack') { const k = clamp((a - PEERS - .3) * 2), sway = k * Math.sin((a - PEERS) * 2.6); h.head = { x: h.head.x + sway * .26, up: h.head.up }; h.lean = h.side * sway * .28; hx += (h.head.x - BOX.x) * s; hy = y - h.head.up * s; }
    // the parrot and the lizard have the free half of the window to themselves, and the bicycle too, between the name and the edge
    if (q.act === 'parrot' || q.act === 'lizard') { const [x0, x1, y0, y1] = reach(h0), free = Math.min(4.6, (W / 2 / u - 3.4) / 2); hx = W / 2 - side * ((q.act === 'parrot' ? 1.4 : 1.7) + free) * u + ((h.px - x0) / (x1 - x0) * 2 - 1) * free * u; hy += ((h.py - y0) / (y1 - y0) - .5) * u; if (q.act === 'parrot') hy -= FLEES.up * u * smooth(part(a, FLEES.at, FLEES.at + .4)) * (1 - smooth(part(a, FLEES.at + FLEES.takes, FLEES.at + 2.5))); }
    if (q.act === 'bike') { const long = Math.min(RIDES.far, W / 2 / u - 2.3), f = (h.px - h0.area.x - RIDES.from) / RIDES.far; hx = W / 2 - side * 1.15 * u - side * (side > 0 ? 1 - f : f) * long * u; }
    if (q.act === 'plant') { place(g, x, root, s, () => { poly(g, '#8c4526', -.62, 0, .62, 0, .46, .95, -.46, .95); poly(g, '#c4673c', -.62, 0, .1, 0, .04, .95, -.46, .95); poly(g, '#d98a5a', -.72, -.08, .72, -.08, .72, .18, -.72, .18); }); hx += (h.x0 - POT.x) * s; hy = root - (h.up0 - POT.h) * s; }
    // it looks to one side and to the other, and leans the way it looks with a little hop
    if (q.act === 'case' && a > LOOKS.from) { const n = Math.floor((a - LOOKS.from) / LOOKS.each), since = a - LOOKS.from - n * LOOKS.each, way = n % 2 ? -1 : 1, k = Math.min(1, since / .18), lean = way * (n ? k * 2 - 1 : k); g.save(); lookAt(g, hx + way * 40 * u, hy); g.translate(hx, hy - Math.sin(k * Math.PI) * .14 * u); g.rotate(lean * .09); g.translate(-hx, -hy); ownHazard(g, () => hx, () => hy, s, h, own); g.restore(); lookAt(g, W / 2, hy); return; }
    if (q.act === 'croc' && h.tip) { const over = W / 2 + side * 1.4 * u; g.save(); lookAt(g, over, hy - 5 * u); g.translate(hx, hy); g.rotate(side * LEANS * Math.sin(h.f * Math.PI)); g.translate(-hx, -hy); ownHazard(g, () => hx, () => hy, s, h, own); g.restore(); lookAt(g, W / 2, hy); return; }
    g.save(); ownHazard(g, () => hx, () => hy, s, h, own); g.restore();
  }
  return names;
}
