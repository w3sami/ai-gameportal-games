// The signs of a room without trash, on every level of difficulty and without sound too: a wave of sparkles from the last piece as it is
// taken, a golden glow that rises from the tiles of the roof from then on, a glint that sweeps over the frame and levels of the room he is in, as he comes in and every now and then, and a mark on both maps. The sparkles
// are on its levels and things, and the wall behind them stays as it is. All of it follows from the trash he has (world.trash), so nothing
// of it is saved. A room that never had any trash has no signs, and
// a piece of the attic without any is clean when the one west of it is.
import { CLEANED, EAVE, FLOORS, HOUSE_W, LAWN_W, X_MAX, X_MIN, isIn, pieceOf, roofTop } from './house.js';
import { poly, rnd } from './paint.js';
import { FURNITURE, ONEWAYS, SOLIDS, TRASH, allIn, trashIn } from './registry.js';

const EVERY = 4, SWEEP = .65, SOON = .25; // seconds from a glint to the next, across the room, and from his coming in to the first
const WAVE = 1.5, FAR = 24, GLOW = .7; // seconds and tiles of the wave, and how long a sparkle of it lasts
const PART = 30, SLANT = .55; // a room wider than PART tiles has a glint for each such part; how much it leans
const FRAME = .5, EDGE = .17; // how far out of the room its frame reaches, and how thick the edge of a level is, in tiles
const BANDS = [[-1, 1.4], [.75, .3]]; // the streaks of the glint: from, how wide
// The trash outdoors has no room: the roof with its chimneys is counted as one, and so is each side of the house with its yard, balconies
export const ROOF_FILE = 'roof';
const WEST = 'west', EAST = 'east', OUTDOORS = [ROOF_FILE, WEST, EAST];
/** The place outdoors at x. */
export const sideOf = (x) => (x < 0 ? WEST : x > HOUSE_W ? EAST : ROOF_FILE);
/** The room of a piece of trash, or its place outdoors. */
export const placeOf = (q) => q.file ?? sideOf(q.x);
const WHOLE = new Map(CLEANED.filter((r) => r.whole).map((r) => [r.file, r.whole]));
/** The place that is cleaned by taking q: that of placeOf, or its piece. */
export const cleanedBy = (q) => (q.file ? pieceOf(q, q.x) : outAt(q.x));
// The roof is cleaned a piece at a time as the attic under it, `roof/0`.., the outermost with the eaves
const ROOF = CLEANED.filter((r) => r.whole).map((r, i, all) => ({ file: `${ROOF_FILE}/${i}`, from: i ? r.x : -EAVE, to: i < all.length - 1 ? r.x + r.w : HOUSE_W + EAVE })), onRoof = (file) => file.startsWith(ROOF_FILE);
/** From where to where a piece of the attic or the roof goes in x, by its file; undefined for a room or a yard. */
export const spanOfPiece = (file) => { const q = CLEANED.find((r) => r.whole && r.file.split('/')[1] === file.split('/')[1]); return file.includes('/') && q ? { from: q.x, to: q.x + q.w } : undefined; };
/** The place outdoors at x as it is cleaned: a side of the house or a piece of the roof. */
export const outAt = (x) => (sideOf(x) === ROOF_FILE ? ROOF.find((q) => x < q.to).file : sideOf(x));
/** What of a room, a yard or the roof is cleaned at once at x: the piece there of the attic or the roof, else all of it. */
export const cleanedAt = (r, x) => (r.file === ROOF_FILE ? outAt(Math.max(0, Math.min(HOUSE_W, x))) : pieceOf(r, x));
/** Is every piece of trash of this room, of this piece of the attic, or of this place outdoors, taken? */
export function isClean(file, taken) {
  if (OUTDOORS.includes(file) || onRoof(file)) { const own = TRASH.filter((q) => !q.file && (placeOf(q) === file || outAt(q.x) === file)); return own.length > 0 && own.every((q) => taken.has(q.id)); }
  const whole = WHOLE.get(file); if (whole) { const own = TRASH.filter((q) => q.file === whole && pieceOf(q, q.x) === file), west = CLEANED[CLEANED.findIndex((r) => r.file === file) - 1]; return own.length ? own.every((q) => taken.has(q.id)) : west?.whole === whole && isClean(west.file, taken); }
  const { left, of } = trashIn(file, taken); return of > 0 && !left;
}
// The trash of a side of the house lies on its lawn and its balconies, and each of these shows by itself that nothing is left on it
const LEDGES = { [WEST]: [[0, LAWN_W, 0], [FLOORS.first, -5, 0], [FLOORS.second, -5, 0]], [EAST]: [[0, HOUSE_W, X_MAX], [FLOORS.first, HOUSE_W, HOUSE_W + 5], [FLOORS.second, HOUSE_W, HOUSE_W + 5], [FLOORS.attic + .5, HOUSE_W + 2, HOUSE_W + 5]] };
const placeIn = (q) => cleanedBy(q).replace(ROOF_FILE + '/', 'attic/');
/** The place of tallyOf that became clean as q was taken, in a list, or an empty one. */
export const cleanedWith = (q, taken) => { const place = placeIn(q); return TRASH.every((o) => placeIn(o) !== place || taken.has(o.id)) ? [place] : []; };
/** How much is clean: { places: [clean, all], trash: [taken, all] }. Each room that has trash is a place, as is each side of the house, and each piece of the attic with the roof over it. */
export function tallyOf(taken) {
  const left = new Map(); let got = 0; for (const q of TRASH) { const has = taken.has(q.id), place = placeIn(q); got += has; left.set(place, (left.get(place) ?? 0) + !has); }
  return { places: [[...left.values()].filter((n) => !n).length, left.size], trash: [got, TRASH.length] };
}
/** The lawn and balconies of a side that are clean, or those that still have trash: [floor, from, to]. */
function cleanLedges(side, taken, clean = true) {
  const all = LEDGES[side], own = all.map(() => []);
  for (const q of TRASH) if (!q.file && placeOf(q) === side) { let n = 0; all.forEach(([y], i) => { if (Math.abs(y - q.y) < Math.abs(all[n][0] - q.y)) n = i; }); own[n].push(q); }
  return all.filter((_, i) => own[i].length && own[i].every((q) => taken.has(q.id)) === clean);
}
/** Called for each piece q he takes: true if it was the last one of its room, and then the wave leaves from it. */
export function cleared(world, q, t) {
  const file = cleanedBy(q); if (!isClean(file, world.trash)) return false;
  world.shine = { file, x: q.x, y: q.y - .4, at: t }; here = file; from = t + WAVE + .3; return true;
}

/** A sparkle with four points, r pixels to its tip; k: how bright, 0..1. */
export function sparkle(g, x, y, r, k = 1) {
  const a = r * k, b = a * .2; if (a < .5) return;
  g.save(); g.translate(x, y); g.globalAlpha *= Math.min(1, k * 1.6);
  poly(g, '#ffe9a0', 0, -a, b, -b, a, 0, b, b, 0, a, -b, b, -a, 0, -b, -b); poly(g, '#ffffff', 0, -a * .55, b * .7, -b * .7, a * .55, 0, b * .7, b * .7, 0, a * .55, -b * .7, b * .7, -a * .55, 0, -b * .7, -b * .7); g.restore();
}
const blink = (age, long) => (age < 0 || age > long ? 0 : Math.sin(age / long * Math.PI));

const fresh = (shine, file, t) => (shine?.file === file ? Math.max(0, Math.min(1, (t - shine.at) / WAVE)) : 1); // the glow comes with the wave
// A glow whose height runs along a floor in waves, and in it a few short upright sticks of light that rise and go out, as from a teleport of a
// game. The sticks are drawn once, as a film of a piece of floor, a picture of it as it is first needed. The film is then shown side by side
const FILM = { wide: 6, high: 1.7, px: 64, long: 2.4, pictures: 72, across: 8, sticks: 5 }; // tiles, pixels a tile, seconds, pictures in all and in a row, sticks a tile
let film = null;
/** The film with picture n in it, and where in it that is. */
function picture(n) {
  const w = FILM.wide * FILM.px, h = Math.ceil(FILM.high * FILM.px), GAP = 4, x = n % FILM.across * (w + GAP), y = Math.floor(n / FILM.across) * (h + GAP); // GAP: none shows at the edge of the next
  film ??= { c: Object.assign(document.createElement('canvas'), { width: (w + GAP) * FILM.across, height: (h + GAP) * Math.ceil(FILM.pictures / FILM.across) }), done: new Set() };
  if (!film.done.has(n)) {
    film.done.add(n); const g = film.c.getContext('2d'); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y + h); g.globalCompositeOperation = 'lighter';
    g.fillStyle = '#ffcf4a';
    for (let i = 0; i < FILM.wide * FILM.sticks; i++) { // each rises once or twice in the film, from another place each time
      const own = i * 17 + 40000, times = 1 + Math.floor(rnd(own) * 2), turn = n / FILM.pictures * times + rnd(own + 1), age = turn % 1, now = own + Math.floor(turn) % times * 7;
      const foot = -age * (.35 + rnd(now + 5) * .85) * FILM.px, long = (.11 + rnd(now + 3) * .25) * Math.min(1, age * 4) * FILM.px, at = Math.floor(rnd(now + 2) * (w - 2));
      g.globalAlpha = (.06 + .1 * rnd(now + 4)) * Math.min(1, (1 - age) * 1.6); for (const part of [1, .5]) g.fillRect(at, foot - long * part, 2, long * part); // brightest at its foot
    }
    g.restore();
  }
  return { c: film.c, x, y, h };
}
const TALL = .65, SLICE = .25; // how many times as high as in the film it is shown, and how wide the strips are whose height follows a wave, in tiles
const GLOW_HIGH = .95, STEP = 3; // of the glow: tiles, and how wide its columns are in pixels
/** How high the light is at x now: two waves that run against each other along the floor. */
const waveAt = (x, t) => .82 + .3 * Math.sin(x * 1.05 - t * 1.9) + .2 * Math.sin(x * .43 + t * 1.2);
/** That light along a floor from x0, y0 to x1, y1 in tiles, `k`: how bright. */
function rays(g, X, Y, S, x0, y0, x1, y1, t, k) {
  if (typeof document === 'undefined') return; // the checks draw without a page
  const W = g.canvas.width / g.getTransform().a, now = Math.floor(t / FILM.long * FILM.pictures); g.save(); g.globalAlpha *= k; g.globalCompositeOperation = 'lighter';
  g.transform(1, (Y(y1) - Y(y0)) / (X(x1) - X(x0)), 0, 1, Math.round(X(x0)), Y(y0));
  const long = X(x1) - X(x0), light = g.createLinearGradient(0, -1, 0, 0); for (const [at, c] of [[0, '#ffb52e00'], [.35, '#ffb52e1c'], [.75, '#ffb52e58'], [1, '#ffc84aa8']]) light.addColorStop(at, c); g.fillStyle = light;
  for (let x = Math.max(0, Math.floor(-X(x0) / STEP) * STEP); x < long && X(x0) + x < W; x += STEP) { const high = GLOW_HIGH * S * waveAt(x0 + x / S, t); g.save(); g.transform(1, 0, 0, high, x, 0); g.fillRect(0, -1, Math.min(STEP, long - x), 1); g.restore(); }
  for (let i = Math.floor(x0 / FILM.wide); i * FILM.wide < x1; i++) {
    const a = Math.max(x0, i * FILM.wide), b = Math.min(x1, (i + 1) * FILM.wide); if (X(b) < 0 || X(a) > W) continue;
    const q = picture((((now + i * 29) % FILM.pictures) + FILM.pictures) % FILM.pictures);
    for (let x = a; x < b; x += SLICE) { const end = Math.min(b, x + SLICE), high = FILM.high * S * TALL * waveAt(x, t); if (X(end) > 0 && X(x) < W) g.drawImage(q.c, q.x + (x - i * FILM.wide) * FILM.px, q.y, (end - x) * FILM.px, q.h, X(x) - X(x0), -high, X(end) - X(x), high); }
  }
  g.restore();
}
/** Light that rises from a straight edge in a curtain that waves like northern lights, from x0, y0 to x1, y1 and `high` at the most, all in pixels; `tile`: pixels a tile, `at`: the tile where it begins. */
function aurora(g, x0, y0, x1, y1, high, tile, t, at, k = 1) {
  const W = g.canvas.width / g.getTransform().a, from = Math.ceil(Math.max(x0, 0)), to = Math.min(x1, W); if (to <= from) return;
  const slope = (y1 - y0) / (x1 - x0), step = Math.max(2, Math.round(tile * .12)), light = g.createLinearGradient(0, 0, 0, -1), dim = g.globalAlpha * k;
  for (const [up, c] of [[0, '#ffd45ad8'], [.12, '#ffc02e98'], [.45, '#ffbe4a58'], [.75, '#a8e88a30'], [1, '#8affc800']]) light.addColorStop(up, c);
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = light;
  for (let x = from; x < to; x += step) {
    const v = at + (x - x0) / tile, fold = Math.sin(v * .55 + t * .7 + Math.sin(v * .23 - t * .4) * 2), ray = Math.sin(v * 2.6 - t * .9 + fold * 1.5), h = high * (.68 + .22 * fold + .1 * ray);
    g.save(); g.globalAlpha = dim * (.72 + .16 * fold + .12 * ray); g.transform(1, slope, 0, h, x, y0 + (x - x0) * slope); g.fillRect(0, -1, Math.min(step, to - x), 1); g.restore();
  }
  g.restore();
}
/** The light of each piece of the roof and each yard that is clean. The rooms have none. */
export function drawGlow(g, X, Y, S, taken, shine, t) {
  for (const { file, from, to } of ROOF) if (isClean(file, taken)) rays(g, X, Y, S, from, roofTop(from), to, roofTop(to), t, fresh(shine, file, t));
  for (const side of [WEST, EAST]) if (isClean(side, taken)) { const [a, b] = spanOf(side); rays(g, X, Y, S, a, 0, b, 0, t, fresh(shine, side, t)); }
}

// Only the room he is in has a glint. here: that room, or null between two; last: the one before that; gone: when he left it; from: when its glints began.
let here = null, last = null, gone = 0, from = 0;
const AWAY = 1; // seconds between two rooms after which even the same room starts its glint anew
/** Seconds into the glint now, or -1 between two of them. */
function glintAge(t) { const age = (t - from) % EVERY; return t < from || age > SWEEP + 1 ? -1 : age; }
/** Tells which room he is in (outdoors that of sideOf, null between two rooms): coming into one starts its glint from the beginning. */
export function comeIn(file, t) {
  if (file === here) return;
  if (here) { last = here; gone = t; }
  here = file; if (file && (file !== last || t - gone > AWAY)) from = t + SOON;
}
/** Where the sparkles of a room are: along the top of its levels and on its things; outdoors (a name instead of a room) along the tiles or the lawn and on the levels there. `dense`: how many times over. */
function spotsOf(r, dense) {
  const spots = [], add = (x, y, w, h, n) => { for (let k = 0; k < n; k++) { const s = Math.round(x * 13 + y * 29) + k * 7 + 9000; spots.push({ x: x + (k + .15 + rnd(s) * .7) * w / n, y: y - h * rnd(s + 1), size: .1 + rnd(s + 2) * .1 }); } };
  const out = typeof r === 'string', ours = (q, y) => { const at = { x: q.x + q.w / 2, y }; return out ? outAt(at.x) === r && y <= (onRoof(r) ? roofTop(at.x) + .1 : .1) : isIn(r, at); };
  for (const q of levels()) if (ours(q, q.y)) add(q.x, q.y + .05, q.w, 0, Math.ceil(q.w / 1.6) * dense);
  for (const f of FURNITURE) if (f.h > .3 && ours(f, f.y - f.h / 2)) add(f.x + f.w * .12, f.y - f.h * .12, f.w * .76, f.h * .76, Math.min(4, Math.ceil(f.w * f.h / 4)) * dense);
  if (out) { const [a, b] = spanOf(r); for (let x = a + .5; x < b; x += 1.6 / dense) add(x, onRoof(r) ? roofTop(x) : 0, .1, 0, 1); }
  return spots;
}
const spanOf = (side) => (side === WEST ? [LAWN_W, 0] : side === EAST ? [HOUSE_W, X_MAX] : ((q) => [q.from, q.to])(ROOF.find((q) => q.file === side)));
const levels = () => [...ONEWAYS.filter((q) => q.kind !== 'hatch'), ...SOLIDS.filter((q) => q.kind === 'level')];
/** The glint of the clean room he is in (r) or of the place outdoors (its name), from right to left: over the frame and the levels, and sparkles light up behind it. X, Y: from tiles to pixels. */
export function drawGlint(g, X, Y, S, where, t, seen) {
  const age = glintAge(t); if (age < 0) return;
  const r = typeof where === 'string' ? null : where, [a0, a1] = r ? [r.x, r.x + r.w] : spanOf(where);
  const west = a0, h = r ? r.tall ?? r.h : 0, low = r ? r.y + r.h : 0, wide = a1 - a0, parts = Math.max(1, Math.round(wide / PART)), w = wide / parts, lean = h * SLANT, way = w + lean + 3;
  if (r && age < SWEEP + .1) {
    const x0 = r.x - FRAME, x1 = r.x + r.w + FRAME, y0 = low - h - FRAME, y1 = low + FRAME, box = (q, deep) => { const x = Math.max(x0, q.x), y = Math.max(y0, q.y), right = Math.min(x1, q.x + q.w), end = Math.min(y1, q.y + deep); if (right > x && end > y) g.rect(X(x), Y(y), (right - x) * S, (end - y) * S); };
    const sweep = (light, cover) => {
      g.save(); g.beginPath(); cover(); g.clip(); g.globalAlpha = light;
      for (let i = 0; i < parts; i++) {
        const right = west + (i + 1) * w + (i === parts - 1 ? FRAME : 0), left = west + i * w - (i ? 0 : FRAME), at = right + 1 - age / SWEEP * way;
        g.save(); g.beginPath(); g.rect(X(left), Y(y0), (right - left) * S, (y1 - y0) * S); g.clip();
        for (const [a, b] of BANDS) poly(g, '#ffffff', X(at + a), Y(y1), X(at + a + b), Y(y1), X(at + a + b + lean), Y(y0), X(at + a + lean), Y(y0));
        g.restore();
      }
      g.restore();
    };
    sweep(1, () => { for (const q of SOLIDS) if (q.kind === 'slab' || q.kind === 'wall') box(q, q.h); for (const q of levels()) if (isIn(r, { x: q.x + q.w / 2, y: q.y })) box(q, q.kind === 'level' ? q.h : EDGE); });
    sweep(.2, () => { for (const q of SOLIDS) if (q.kind === 'earth') box(q, q.h); }); // bare earth shines but little
  }
  for (const q of spotsOf(where, 1)) if (seen({ x: q.x, y: q.y, w: 0, h: 0 })) {
    const x = (q.x - west) % w, up = Math.max(0, low - q.y) * (r ? SLANT : 0); sparkle(g, X(q.x), Y(q.y), S * q.size, blink(age - (w - x + up + 1) / way * SWEEP, .6));
  }
}

/** The wave from the last piece of trash: the levels and the things of the room sparkle, the nearest first. rooms: ROOM_LIST. */
export function drawShine(g, X, Y, S, shine, t, rooms) {
  const age = shine ? t - shine.at : -1; if (age < 0 || age > WAVE + GLOW) return;
  const r = rooms.find((q) => q.file === shine.file) ?? shine.file, spots = spotsOf(r, 2).map((q) => ({ ...q, d: Math.hypot(q.x - shine.x, q.y - shine.y) })).filter((q) => q.d < FAR), far = Math.max(1, ...spots.map((q) => q.d));
  for (const q of spots) sparkle(g, X(q.x), Y(q.y), S * q.size * 1.2, blink(age - WAVE * (1 - Math.sqrt(1 - q.d / far)), GLOW));
}

// ---- the marks on the player's map: a place that has trash has a grey edge, and a clean one a golden edge. When only a FEW pieces are left, the edge of each place that has one beats in red. Nothing covers its picture. Light rises from a clean roof and a clean yard
const DARK = '#20242e', LEFT = '#8d93a1', DONE = '#ffc52e', SHINE = '#fff3b0', RED = '#ff3b30', GLARE = '#ffb3a6', FEW = 5, BEAT = 1.1; // FEW: pieces in the whole house; BEAT: seconds
const ROUND = 2.5, RUN = 1.4, BEAM = 14, LEAN = .35; // a glint runs over the clean ones from the left: seconds from one to the next and over the house, how wide it is in tiles and how much it leans
/** X, Y: from tiles to pixels; rooms: those of CLEANED he has seen; seen(file): has he been on this piece of the roof, or in the attic under it? It has no edge before that. */
export function drawCleanMarks(g, X, Y, taken, rooms, t = 0, seen = () => true) {
  const k = (X(1) - X(0)) / 5, wide = Math.max(2, 3.4 * k), golden = [];
  const left = allIn() ? TRASH.filter((q) => !taken.has(q.id)) : [], dirty = new Set(left.length <= FEW ? left.map(cleanedBy) : []), beat = .5 - .5 * Math.cos(t / BEAT * Math.PI * 2);
  const trace = ([pts, shut]) => { g.beginPath(); for (const p of pts) g.lineTo(...p); if (shut) g.closePath(); };
  const edge = (state, pts, shut) => { // the grey line of the roof has no frame round it, and is thicker for that
    const clean = state === 'clean'; if (clean) golden.push([pts, shut]); trace([pts, shut]);
    if (state === 'last') { const w = wide * (1.3 + .8 * beat); for (const [c, thick, dim] of [[RED, w * 3.2, .15 + .4 * beat], [DARK, w + 2, 1], [RED, w, .85 + .15 * beat], [GLARE, w * .35, beat]]) { g.globalAlpha = dim; g.strokeStyle = c; g.lineWidth = thick; g.stroke(); } g.globalAlpha = 1; return; }
    for (const [c, w] of clean ? [[DARK, wide + 2], [DONE, wide], [SHINE, wide * .35]] : [[DARK, wide * (shut ? .7 : 1.2) + 2], [LEFT, wide * (shut ? .7 : 1.2)]]) { g.strokeStyle = c; g.lineWidth = w; g.stroke(); }
  };
  g.save(); g.lineJoin = 'miter';
  const stateOf = (file) => (dirty.has(file) ? 'last' : isClean(file, taken) ? 'clean' : 'left');
  for (const state of ['left', 'clean', 'last']) { // the golden ones over the grey ones and the red ones over both, for the edges of neighbours touch
    for (const r of rooms) {
      if (!trashIn(r.whole ?? r.file, taken).of || stateOf(r.file) !== state) continue;
      const slant = r.slant, x0 = slant ? Math.max(3, r.x) : r.x, x1 = slant ? Math.min(HOUSE_W - 3, r.x + r.w) : r.x + r.w, l = X(x0) + 2 * k, right = X(x1) - 2 * k, low = Y(r.y + r.h) - (slant ? 2 : .6) * k, top = (x) => (slant ? Y(roofTop(x)) + 5 * k : Y(r.y) + 2 * k);
      edge(state, [[l, low], [l, Math.min(low, top(x0))], [right, Math.min(low, top(x1))], [right, low]], true);
    }
    for (const { file, from: a, to: b } of ROOF) if ((seen(file) || seen(file.replace(ROOF_FILE, 'attic'))) && stateOf(file) === state) {
      if (state === 'clean') aurora(g, X(a), Y(roofTop(a)) - 4 * k, X(b), Y(roofTop(b)) - 4 * k, 26 * k, 14 * k, t, a / 2.8, .9);
      const l = Math.max(-EAVE, a), right = Math.min(HOUSE_W + EAVE, b); edge(state, [l, right].map((x) => [X(x), Y(roofTop(x)) - 3 * k]));
    }
    for (const side of [WEST, EAST]) if (state === 'clean' || (state === 'last') === dirty.has(side)) for (const [y, a, b] of cleanLedges(side, taken, state === 'clean')) {
      const from = X(Math.max(X_MIN, a)) + (y ? 0 : 2), to = X(Math.min(X_MAX, b));
      if (!y && state === 'clean' && isClean(side, taken)) aurora(g, from, Y(0) - 5 * k, to, Y(0) - 5 * k, 26 * k, 14 * k, t, a / 2.8, .9);
      if (y) edge(state, [[from, Y(y) - 10 * k], [to, Y(y) - 10 * k], [to, Y(y) + 2 * k], [from, Y(y) + 2 * k]], true); else edge(state, [[from, Y(y) - 5 * k], [to, Y(y) - 5 * k], [to, Y(y) + 2 * k], [from, Y(y) + 2 * k]], true); // a frame, for a line alone is lost in the grass
    }
  }
  const age = t % ROUND / RUN, foot = Y(FLOORS.sewer), w = BEAM * 5 * k, begin = X(X_MIN) - (foot - Y(roofTop(HOUSE_W / 2))) * LEAN - w;
  if (age < 1 && golden.length) {
    const at = begin + age * (X(X_MAX) + w - begin), light = g.createLinearGradient(at - w, foot - w * LEAN, at + w, foot + w * LEAN); for (const [up, c] of [[0, '#ffffff00'], [.5, '#ffffff'], [1, '#ffffff00']]) light.addColorStop(up, c);
    g.strokeStyle = g.fillStyle = light; g.lineWidth = wide; for (const q of golden) { trace(q); g.globalAlpha = 1; g.stroke(); if (q[1]) { g.globalAlpha = .28; g.fill(); } }
  }
  g.restore();
}
