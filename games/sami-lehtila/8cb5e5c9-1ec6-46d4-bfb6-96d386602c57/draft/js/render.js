// Blockout drawing: coloured rectangles with a label saying what each will be.
// Outdoors the house shows its wall; indoors the wall fades away.
import { DECK_H, boardsNow, drawBoard, drawSparks, spinOf } from './board.js';
import { ROOM_LIST, FURNITURE, FURNISHED, ITEM_DRAW, ITEM_HELD, trashIn, ACTORS, SOLIDS, ONEWAYS, HAZARDS, LADDERS, GATES, LIFT, BOOKS, CHECKPOINTS, FIREPLACES, ITEMS, TRASH, BACKS, THINGS, SLOPES, CHIMNEYS, SKYLIGHT, START, FOUNTAIN, roofTop, EAVE, ROOF_T, RUNG, X_MIN, LAWN_W, X_MAX, HOUSE_W as E, FH, ROOM, FLOORS, DEPTH, PASSAGE, LOFT, LIGHTS, PITS } from './level.js';
import { createHero, drawHero } from './hero.js';
import { drawMatchSmoke } from './match-smoke.js';
import { attempt, lookAt, blade, burningMatch, critter, flame, furniture, mover, ownHazard, place, roomWall, risingPiece, shutGate, spyEyes, trashPiece } from './props.js';
import { drawGates, drawLift } from './lift.js';
import { drawHints } from './hints.js';
import { drawBush } from './intro.js';
import { drawFountain, drawFountainFront } from './fountain.js';
import { coverAt, covers } from './storey.js';
import { inRow, drawCarried, dropping, inHand, lying, ownLook, rowAt, turningKey } from './carried.js';
import { KEYS, lyingKey } from './keys.js';
import { BALCONIES } from './balcony.js';
import { drawDullEarth, drawEarth } from './earth.js';
import { drawDark } from './dark.js';
import { CLEANED, isIn, outlineOf } from './house.js';
import { drawBorders } from './borders.js';
import { drawNoises } from './noises.js';
import { comeIn, drawGlint, drawGlow, drawShine, isClean, outAt } from './clean.js';
import { manhole } from './doors.js';
import { hatchLid } from './hatch.js';
import { BAIL, stormLantern } from './quest.js';
import { pitBefore, pitBehind } from './furniture/sewer.js';
import { drawSplashes } from './splash.js';
import { keyTurn } from './byhand.js';
import { drawRecall, drawThought } from './thought.js';
import { drawUrge } from './nap.js';
import { drawGuard, drawHers, drawShout, fledAt } from './race.js';
import { hasFish, isCombed, isDressed } from './chores.js';
import { drawBurst, drawHeldUp, drawShow, drawThrown } from './show.js';
import { bookPicture } from './control.js';
import { paintEdge, paintTiles, paintWall } from './facade.js';
import { chimney, smoke, thickSmoke } from './chimney.js';
import { homeOf, hazardAt, heldAt, seenAt, hiddenFrom, smokeAt, LIVES, MATCH_TIME } from './danger.js';
import { drawFaces } from './faces.js';

export const hero = createHero();
const stars = Array.from({ length: 260 }, (_, i) => ({ x: (i * 0.61803) % 1, y: (i * 0.75488) % 1, r: .5 + (i * 7 % 10) / 8 }));

const DARK = new Set(ROOM_LIST.filter((r) => r.dark).map((r) => r.file));
const WITH_FILE = new Set(ROOM_LIST.flatMap((r) => r.file ?? [])), AROUND = 3; // tiles by which a room's things may reach over its edge

// the attic's walls first: the loft is before them
const WALLS = [...ROOM_LIST].sort((a, b) => !!b.slant - !!a.slant);
export const isOutside = (p) => p.y < .1 && (p.x < 0 || p.x > E || p.y <= roofTop(p.x) + .3);
export const isUnder = (p) => p.y > .6;
/** The yard whose earth he is in, on the ladder between the lawn and the sewer: 'west', 'east' or null. */
export const earthRound = (p) => (p.y < .1 || p.y - .75 > VAULT || (p.x >= 0 && p.x <= E) ? null : p.x < 0 ? 'west' : 'east');
const VAULT = FLOORS.cellar + 1.5; // the roof of the sewer
/** Is he beside the house: in a yard, in its earth or in the sewer under that? The cellar is not seen from there, nor what is in the earth from the cellar. */
export const isBeside = (p) => p.x < 0 || p.x > E;
const LID = .35; // seconds: a manhole's lid turns aside
/** From where to where the floor he is on is seen, sideways all of it: from the slab over it to the slab under it. Undefined
 *  outdoors, where the whole house shows its wall. The attic has the loft in it, and the loft is a floor of its own. */
export function floorSeen(p) {
  if (isOutside(p)) return undefined;
  if (earthRound(p)) return { top: FLOORS.cellar - FH, bottom: VAULT };
  const y = p.y - .75, slab = .5, loft = p.x > LOFT.x && p.x <= LOFT.x + LOFT.w && y <= LOFT.y + slab / 2;
  if (loft) return { top: LOFT.y - FH, bottom: LOFT.y + slab };
  const inside = p.x >= 0 && p.x <= E, f = (inside ? [FLOORS.attic, FLOORS.second, FLOORS.first, FLOORS.ground, FLOORS.cellar] : [FLOORS.cellar]).find((q) => y <= q + slab / 2);
  if (f === undefined) return { top: FLOORS.cellar + 1, bottom: DEPTH + 9 };
  return { top: f === FLOORS.attic ? roofTop(E / 2) - 1 : f - FH, bottom: f + slab };
}

// Behind a wall he is darker, all of him: he is drawn on a sheet of his own first
let dim = 0, dimmed = 0; // how dark now, 0..1; when that was
const DIM = .45, sheet = typeof document === 'undefined' ? null : document.createElement('canvas'), veil = sheet && document.createElement('canvas');
function inShade(g, x, y, S, paint) {
  const now = g.getTransform(), k = now.a || 1, size = Math.ceil(S * 6), left = Math.round(x - size / 2), top = Math.round(y - size * .7), n = Math.ceil(size * k);
  if (sheet.width !== n) sheet.width = sheet.height = n;
  const own = sheet.getContext('2d'); own.setTransform(1, 0, 0, 1, 0, 0); own.clearRect(0, 0, n, n); own.setTransform(k, 0, 0, k, -left * k, -top * k); own.globalAlpha = 1; own.globalCompositeOperation = 'source-over';
  paint(own); own.globalAlpha = dim * DIM; own.globalCompositeOperation = 'source-atop'; own.fillStyle = '#0c0a18'; own.fillRect(left, top, size, size);
  g.drawImage(sheet, left, top, n / k, n / k);
}

const LAMP = .45; // the size of the lantern in his hand, a part of what it is on its hook
export function draw(g, W, H, s) {
  const { cam, player: p, world, t, facade, ground } = s;
  const S = cam.scale, X = (x) => (x - cam.x) * S + W / 2, Y = (y) => (y - cam.y) * S + H / 2;
  const box = (r, color) => { g.fillStyle = color; g.fillRect(X(r.x), Y(r.y), r.w * S + .6, r.h * S + .6); };
  const seen = (r) => X(r.x + r.w) > -60 && X(r.x) < W + 60 && Y(r.y + r.h) > -60 && Y(r.y) < H + 60;
  // A room out of the picture sleeps: nothing in it is worked out or drawn. Everything is a
  // function of the time, so it is in its right place when it wakes. On the map all are awake.
  // A hazard whose own `area` reaches into the next room is awake with that too.
  const live = new Set(ROOM_LIST.filter((r) => seen({ x: r.x - AROUND, y: r.y - AROUND, w: r.w + AROUND * 2, h: r.h + AROUND * 2 })).map((r) => r.file));
  const awake = (q) => !WITH_FILE.has(q.file) || live.has(q.file);
  // him with what is in his hand
  // the wellingtons are on his feet once he has found them. In the sewer the lantern is in his hand, once it has flown to the row
  p.suit = isDressed(world); p.combed = isCombed(world); // also for the mirrors, which are given him as he is
  const deep = p.y - .75 > FLOORS.cellar, boots = world.items.has('boots');
  const lamp = deep && !world.burn && !p.holds && world.items.has('lantern') && !world.flights?.some((f) => f.id === 'lantern');
  // it hangs upright by its bail; from his belt when both hands are on a ladder or a rope. Over a floor it stays, also as he falls
  const lantern = (g, hand) => {
    const belt = p.ladder || p.rope, [x, y] = belt && !p.limp ? [p.face * .2 + hero.skeleton.hip[0], hero.skeleton.hip[1] - .08] : hand, low = belt && !p.limp ? y : Math.min(y, -LAMP * BAIL);
    place(g, X(p.x + x), Y(p.y + low), S * LAMP, () => { g.translate(0, BAIL); stormLantern(g, t); }, Math.sin(t * 1.7) * .07);
  };
  const now = t + (s.stood ?? 0); // time as it goes also while the rooms stand still (show.js)
  let smokes = null; // where the smoke of his match comes from
  const low = (p.low ?? 0) - (p.board?.raise ?? 0) * DECK_H - (p.board?.on ? p.board.lift : 0); // how far down from his feet's place he is drawn
  const slope = p.dance && Math.abs(p.y - roofTop(p.x)) < .1 ? (roofTop(p.x + .3) - roofTop(p.x - .3)) / .6 : 0; // of the roof he dances on
  const spin = spinOf(p.board), viljo = (g) => {
    if (!spin) return upright(g);
    const x = X(p.x), y = Y(p.y - p.board.mid); g.save(); g.translate(x, y); g.rotate(spin); g.translate(-x, -y); upright(g); g.restore();
  };
  const upright = (g) => {
    if (s.safe > 0 && !world.deed && Math.floor(t * 12) % 2) g.globalAlpha = .35;
    const lit = world.burn > 0, hand = drawHero(g, X(p.x), Y(p.y + low), S, { ...p, boots, tucked: boots && deep, slope }, now, hero, lit || !!p.holds || lamp || !!world.deed?.gate?.item), hx = X(p.x + hand[0]), hy = Y(p.y + low + hand[1]);
    hero.hand = hand; drawHeldUp(g, world, hx, hy, S, now);
    const lean = p.face * hero.tip * 1.25, long = lit ? .5 + .38 * world.burn / MATCH_TIME : .1; smokes = [p.x + hand[0] + Math.sin(lean) * long, p.y + low + hand[1] - Math.cos(lean) * long];
    const turn = keyTurn(world.deed), hole = world.deed?.hole;
    if (turn !== null) turningKey(g, world.deed.gate.item, hx, hy, X(hole.x), Y(hole.y), S, turn); else if (lit) place(g, hx, hy, S, () => burningMatch(g, t, world.burn / MATCH_TIME), p.face * hero.tip * 1.25); else if (p.holds) inHand(g, p.holds, hx, hy, S, t, p.face); else if (lamp) lantern(g, hand);
  };
  const shaded = () => { const step = Math.max(0, Math.min(.1, t - dimmed)) / .2; dimmed = t; dim = Math.max(0, Math.min(1, dim + (p.behind ? step : -step))); if (dim && sheet) inShade(g, X(p.x), Y(p.y), S, viljo); else viljo(g); };
  const text = (str, x, y, size, color = '#fff', align = 'center') => {
    if (size < 7) return;
    g.font = `600 ${size}px system-ui, sans-serif`; g.textAlign = align; g.textBaseline = 'middle';
    g.lineWidth = 3; g.strokeStyle = '#000a'; g.strokeText(str, x, y); g.fillStyle = color; g.fillText(str, x, y);
  };
  if (s.overview) { s.map.draw(g, W, H, s); return; }
  lookAt(g, X(p.x), Y(p.y - 1.1));
  const label = Math.max(9, Math.min(13, S * .33));
  const detail = S > 18;

  // night sky
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#070b20'); sky.addColorStop(1, '#273061');
  g.fillStyle = sky; g.fillRect(0, 0, W, H); g.fillStyle = '#fff';
  for (const st of stars) { g.globalAlpha = .5 + .4 * Math.sin(t * 1.5 + st.x * 90); g.fillRect(((st.x * W - cam.x * 2) % W + W) % W, st.y * H, st.r * 1.6, st.r * 1.6); }
  g.globalAlpha = 1; g.fillStyle = '#f4ecc8'; g.beginPath(); g.arc(W * .82, H * .18, 26, 0, 7); g.fill();

  // attic and rooms
  const roofShape = (d) => { g.beginPath(); for (const [x, y] of [[-EAVE, roofTop(-EAVE) + d], [E / 2, roofTop(E / 2) + d], [E + EAVE, roofTop(E + EAVE) + d]]) g.lineTo(X(x), Y(y)); };
  roofShape(0); g.lineTo(X(E), Y(FLOORS.attic)); g.lineTo(X(0), Y(FLOORS.attic)); g.closePath(); g.fillStyle = '#4b3a34'; g.fill();
  // the loft's boards
  if (seen({ x: LOFT.x, y: LOFT.y - 14, w: LOFT.w, h: 14 })) for (let i = 0, n = 13; i < n; i++) { const x = LOFT.x + i * LOFT.w / n, top = roofTop(x) + .2; box({ x, y: top, w: LOFT.w / n, h: LOFT.y - top }, ['#6a5046', '#634a41', '#705549'][i * 5 % 3]); box({ x, y: top, w: .05, h: LOFT.y - top }, '#463430'); }
  box({ x: 0, y: FLOORS.attic, w: E, h: FLOORS.cellar - FLOORS.attic }, '#5a4c40');
  for (const x of [-10, E + 10]) box({ x: x - .6, y: 0, w: 1.2, h: FLOORS.cellar + 1.5 }, '#241a14');
  const roomsUnder = [], roomsAbove = [];
  for (const r of ROOM_LIST) if (r.color && seen(r)) { box(r, r.ready ? r.color : '#17141d'); (r.y >= 0 ? roomsUnder : roomsAbove).push(r); }

  const here = CLEANED.find((r) => isIn(r, p))?.file ?? (isOutside(p) ? outAt(p.x) : null); comeIn(here, t);
  for (const r of WALLS) if (seen(r)) {
    if (FURNISHED.has(r.file)) attempt(r, `${r.file}: wall`, () => place(g, X(r.x), Y(r.y + r.h), S, () => { if (r.tall || r.slant || r.x === 0 || r.x + r.w === E) { g.beginPath(); for (const at of outlineOf(r)) g.lineTo(...at); g.clip(); } roomWall(g, r.w, r.tall ?? r.h, FURNISHED.get(r.file)); }));
  }
  // what is in the yards' earth is seen only from the ladder in it, as a room is; else the earth is plain. On the map it always is
  for (const [name, x] of [['west', X_MIN], ['east', E]]) if (seen({ x, y: 0, w: 20, h: 13.5 })) {
    const k = s.frame?.[name] ?? (earthRound(p) === name ? 1 : 0);
    if (k < .99) for (const [a, b] of [[0, 9.4], [10.6, 20]]) box({ x: x + a, y: 0, w: b - a, h: VAULT }, '#3a2c22');
    if (k > .01) { g.globalAlpha = k; drawEarth(g, name, X(x), Y(0), S); g.globalAlpha = 1; }
  }
  box({ x: LAWN_W, y: DEPTH - .1, w: X_MAX - LAWN_W, h: 60 }, '#3a2c22'); // and it goes on under the sewer as far as one sees
  box({ x: LAWN_W, y: 0, w: X_MIN - LAWN_W, h: DEPTH }, '#3a2c22');
  for (const q of SOLIDS) if (!['edge', 'furniture', 'level', 'slope', 'pit'].includes(q.kind) && seen(q) && (q.kind !== 'earth' || q.y !== 0)) box(q, { earth: '#3a2c22', slab: '#d8c7a4', wall: '#c4b08a', chimney: '#8d4b3a' }[q.kind]);
  if (S > 12) CHIMNEYS.forEach((c, i) => { const y = roofTop(c.x) - 2.4; if (seen({ x: c.x - 2, y, w: 4, h: 4 })) place(g, X(c.x), Y(y), S, () => chimney(g, i, c.x < E / 2 ? -.24 : .24, c.smokes(world.items), t)); });
  const pits = (look) => { for (const q of PITS) if (seen({ x: q.x - 1, y: q.y - 1, w: q.w + 2, h: 5 })) attempt(q, `${q.file}: kolo`, () => place(g, X(q.x + q.w / 2), Y(q.y), S, () => look(g, q, t))); };
  pits(pitBehind);
  // the secret passage: a ladder in the dark behind the wall, seen in its openings. The library's has its bookcase over it
  const rungs = (l) => {
    g.strokeStyle = '#ffe2a0'; g.lineWidth = Math.max(1, S * .07); g.beginPath();
    for (const d of [-.35, .35]) { g.moveTo(X(l.x + d), Y(l.x === SKYLIGHT ? roofTop(l.x + d) : l.top)); g.lineTo(X(l.x + d), Y(l.bottom)); }
    if (detail) for (let y = l.top + RUNG; y < l.bottom; y += RUNG) { g.moveTo(X(l.x - .35), Y(y)); g.lineTo(X(l.x + .35), Y(y)); }
    g.stroke();
  };
  const through = (b, paint) => { g.save(); g.beginPath(); g.rect(X(b.x), Y(b.y - b.h), b.w * S, b.h * S); g.clip(); paint(); g.restore(); };
  // in the dark, a little dimmer than a ladder in a room, and it goes on out of sight above and below but for its ends
  const inDark = (d) => through(d, () => { g.globalAlpha = .6; rungs({ x: PASSAGE.x, top: d.y > PASSAGE.top ? d.y - d.h : d.y - 1.2, bottom: d.y }); g.globalAlpha = 1; });
  for (const d of PASSAGE.doors) if (!d.shut && seen({ x: d.x - 1, y: d.y - d.h - 1, w: d.w + 2, h: d.h + 1 })) {
    box({ x: d.x - .2, y: d.y - d.h - .2, w: d.w + .4, h: d.h + .2 }, '#2b1a12'); box({ x: d.x - .14, y: d.y - d.h - .14, w: d.w + .28, h: d.h + .14 }, '#8a5a3a'); box({ x: d.x - .14, y: d.y - d.h - .14, w: d.w + .28, h: .05 }, '#b98055');
    box({ x: d.x, y: d.y - d.h, w: d.w, h: d.h }, '#0d0a10');
    through(d, () => { for (let r = 0; r * .5 < d.h; r++) for (let i = 0; i < 4; i++) box({ x: d.x + i * .66 - r % 2 * .33 + .04, y: d.y - d.h + .06 + r * .5, w: .58, h: .42 }, '#231e29'); });
    inDark(d);
  }
  // fireplaces, the lift shaft and its car
  for (const f of FIREPLACES) {
    box({ x: f.x - 1.6, y: f.y - 2.8, w: 3.2, h: 2.8 }, '#7a4436'); box({ x: f.x - 1, y: f.y - 1.9, w: 2, h: 1.9 }, '#1a1210');
    if (f.lit(world.items)) box({ x: f.x - .7, y: f.y - 1 - Math.sin(t * 9) * .15, w: 1.4, h: 1 + Math.sin(t * 9) * .15 }, '#ff9a2e');
  }
  // a rope hangs far down from its place and swings far aside, so it is drawn wherever that is
  // a rug is on its floor, whose edge is seen over the room below: from there only the floor is seen, and the rug comes as he climbs to it
  const rugSeen = (y) => Math.max(0, Math.min(1, (Y(y) / S - .8) / .8)), faded = (k, paint) => { if (k >= 1) paint(); else if (k > 0) { g.save(); g.globalAlpha *= k; paint(); g.restore(); } };
  for (const f of FURNITURE) if (awake(f) && (f.rope || (X(f.x + f.w) > -S * 6 && X(f.x) < W + S * 6 && Y(f.y) > -S * 5 && Y(f.y) < H + S * 9))) faded(!f.h && !f.up && !f.rope ? rugSeen(f.y) : 1, () => furniture(g, X(f.x), Y(f.y), S, f, t, world.items, p.minds?.[f.mind], s.intro ? null : p));
  // every level in a room has the same light edge, so that one sees where to jump
  for (const o of ONEWAYS) if (['furniture', 'shelf'].includes(o.kind) && seen(o)) { box({ x: o.x, y: o.y, w: o.w, h: .1 }, '#f6e7c4'); box({ x: o.x, y: o.y + .1, w: o.w, h: .07 }, '#0c0a12a0'); }
  // one that cannot be passed from below is a thick block with the same light edge, a dark
  // outline and an iron band with rivets along its bottom
  for (const q of SOLIDS) if (q.kind === 'level' && seen(q)) {
    const e = .07, band = Math.min(.17, q.h * .45), low = q.y + q.h, n = Math.max(2, Math.round(q.w / .6));
    box({ x: q.x - e, y: q.y, w: q.w + e * 2, h: q.h + e }, '#0c0a12'); box({ x: q.x, y: q.y, w: q.w, h: q.h }, '#59616c');
    box({ x: q.x, y: low - band, w: q.w, h: band }, '#343a44'); box({ x: q.x, y: low - band, w: q.w, h: .03 }, '#7d8794');
    g.fillStyle = '#aab4c0'; for (let i = 0; i < n; i++) { g.beginPath(); g.arc(X(q.x + (i + .5) * q.w / n), Y(low - band / 2 + .015), S * .045, 0, 7); g.fill(); }
    box({ x: q.x - e, y: q.y, w: q.w + e * 2, h: .1 }, '#f6e7c4');
  }
  // a slanting bar that is asked to be seen: just what he runs into
  for (const q of SLOPES) if (q.seen && seen(q)) { g.beginPath(); for (const [x, y] of [[q.x, q.from], [q.x + q.w, q.to], [q.x + q.w, q.to + q.deep], [q.x, q.from + q.deep]]) g.lineTo(X(x), Y(y)); g.closePath(); g.fillStyle = '#ff4fd880'; g.fill(); g.strokeStyle = '#ffd0f5'; g.lineWidth = Math.max(1, S * .04); g.stroke(); }
  // library shelves, and the bookcase that hides the passage
  // what the library's puzzle is made of is drawn by its room
  const puzzle = (id, x, y, ...state) => { const own = ITEM_DRAW[id]; if (own && seen({ x: x - 1, y: y - 5, w: 4, h: 5 })) attempt(own.look, `${own.file}: ${id}`, () => place(g, X(x), Y(y), S, () => own.look(g, t, ...state))); };
  BOOKS.forEach((b, i) => puzzle('book', b.x, b.y, world.books.out.has(i), i));
  puzzle('passage', PASSAGE.doors[0].x, FLOORS.first, world.open.has('passage'));
  const tv = ITEMS.find((i) => i.id === 'code');
  if (world.items.has('code')) place(g, X(tv.x), Y(tv.y - 1.6), S, () => bookPicture(g, world.books.goal));
  const { x: lx, w: lw, stops } = LIFT;
  g.globalAlpha = .45; box({ x: lx, y: stops[0] - 5, w: lw, h: stops[3] - stops[0] + 5 }, '#14141c'); g.globalAlpha = 1;
  drawLift(g, X, Y, S, world.lift, world.items.has('power'), t, p);
  for (const o of ONEWAYS) if (seen(o) && !['outside', 'furniture', 'shelf'].includes(o.kind)) {
    box(o, '#a97c3f');
    if (detail && o.label) text(o.label, X(o.x + o.w / 2), Y(o.y + .8), label);
  }
  const ladders = (outside) => { for (const l of LADDERS) if (((l.x < 0 || l.x > E) && l.top < 0) === outside) rungs(l); };
  if (s.gizmos) drawBorders(g, X, Y, S, false, world.trash, seen);
  for (const r of CLEANED) if (r.file === here && isClean(r.file, world.trash)) drawGlint(g, X, Y, S, r, t, seen);
  ladders(false);
  // from the house the yards' earth is only earth, and the way down through it is not seen
  const dull = s.frame ? 1 - s.frame.shut : 0; if (dull > .01) { g.globalAlpha = dull; for (const [name, x] of [['west', X_MIN], ['east', E + .4]]) if (seen({ x, y: 0, w: 19.6, h: VAULT })) { g.save(); g.beginPath(); g.rect(X(x), Y(0), 19.6 * S + .6, VAULT * S); g.clip(); drawDullEarth(g, name, X(name === 'east' ? E : x), Y(0), S); g.restore(); } g.globalAlpha = 1; }
  const spied = [], hazard = (h0) => spyEyes(spied, seenNow(h0), () => hazardAlone(h0), DARK.has(h0.file));
  const hazardAlone = (h0) => { if (h0.area && !awake(h0) && !seen(h0.area)) return; const h = hazardAt(h0, t, p.minds); if (!seen(h.draw ? h.area : h)) return; const own = h.draw ? ownHazard : h.legs ? mover : h.spin ? blade : h.flame ? flame : h.radius ? critter : null; if (own) { faded(h.draw?.rug ? rugSeen(h.y) : 1, () => own(g, X, Y, S, h, t)); return; } box(h, '#e8364a'); if (detail) text(h.label, X(h.x + h.w / 2), Y(h.y) - label * .7, label, '#ffb0b8'); };
  // the hazards of a room that calms down fade as one picture on a sheet of their own; in the wishes view all are there, but for those of the room that was cleared in it (s.cleared, notes.js)
  const calm = s.row === false ? s.cleared && Object.fromEntries(Object.entries(world.calm).filter(([file]) => file === s.cleared || file.startsWith(`${s.cleared}/`))) : s.scene?.on ? hiddenFrom(s.scene.since, world.calm) : world.calm, seenNow = (h) => (h.file && calm ? seenAt(h, t, calm) : 1);
  const fading = (list) => {
    if (!list.length) return;
    const now = g.getTransform(), { width, height } = g.canvas; if (veil.width !== width || veil.height !== height) { veil.width = width; veil.height = height; }
    const real = g; g = veil.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, width, height); g.setTransform(now); list.forEach((h) => { const run = fledAt(world, h.file, hazardAt(h, t, p.minds).x, t) * S; if (!run) { hazard(h); return; } const a = h.area; g.save(); if (a) { g.beginPath(); g.rect(X(a.x), Y(a.y), a.w * S, a.h * S); g.clip(); } g.translate(run, 0); hazard(h); g.restore(); }); g = real;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = seenNow(list[0]); g.drawImage(veil, 0, 0); g.restore();
  };
  const outdoors = (h) => h.x < 0 || h.x > E || h.y < roofTop(h.x);
  const piece = (q) => { if (!awake(q) || world.trash.has(q.id) || X(q.x) < -9 || X(q.x) > W + 9) return; if (S > 12) { trashPiece(g, X(q.x), Y(q.y + (q.level?.sunk ?? 0)), S * (q.size ?? 1), q.kind, t, q.n, q.look); return; } const z = Math.max(3, S * .34); g.fillStyle = '#7dff6a'; g.fillRect(X(q.x) - z / 2, Y(q.y) - z, z, z); g.strokeStyle = '#063'; g.lineWidth = 1; g.strokeRect(X(q.x) - z / 2, Y(q.y) - z, z, z); };
  const openAir = (q) => q.x < 0 || q.x > E || q.y <= roofTop(q.x) + .05;
  const bareOf = !!s.scene?.hides; // his wife sees a house where nothing lies about any more (home.js)
  const thing = (it) => {
    const own = ITEM_DRAW[it.id], got = it.id === 'bowl' && hasFish(world) ? false : world.items.has(it.id) || (bareOf && !it.lever);
    if (bareOf && it.id === 'flame') return; // the matchbox is his to see to (home.js)
    if (own && !it.lever && !awake(own)) return; // a lever is always drawn: its look tells its room's machines whether it is on
    if (own) { if (!got || it.spot) { const q = lying(world, it.id, t, p.minds) ?? it; if (q.x !== undefined) attempt(own, `${own.file}: ${it.id}`, () => place(g, X(q.x), Y(q.y), S, () => own.look(g, t, got, trashIn(own.file, world.trash), q))); } return; }
    if (got) return;
    if (ITEM_HELD[it.id] && KEYS[it.id]) { place(g, X(it.x), Y(it.y), S, () => lyingKey(g, it.id)); return; }
    if (ownLook(it.id)) { place(g, X(it.x), Y(it.y), S, () => ownLook(it.id)(g, t, 1)); return; }
    box({ x: it.x - .4, y: it.y - .9, w: .8, h: .8 }, '#ffd24a'); text(it.spot ?? it.name, X(it.x), Y(it.y - 1.4), Math.max(label, 10), '#ffd24a');
  };
  // one whose room says so is drawn between its hazards, just behind the first one called `before`
  const between = new Map(), loose = []; // loose: what a hazard holds at times and not now, which is in front of it
  for (const it of ITEMS) { const own = ITEM_DRAW[it.id]; if (own?.before) between.set(`${own.file}/${own.before}`, it); else if (ITEM_HELD[it.id] && !heldAt(ITEM_HELD[it.id], t, p.minds, world.calm)) loose.push(it); else thing(it); }
  // behind a wall he is seen only in its opening, and what moves in the room is in front of him
  for (const q of THINGS) if (awake(q) && !world.items.has(q.id) && !bareOf) {
    if (world.left?.[q.id]) { if (q.to) dropping(g, q, world.left[q.id], X, Y, S, t); continue; }
    const own = ITEM_DRAW[q.id], b = q.behind && BACKS.find((o) => o.file === q.file && o.name === q.behind), paint = () => attempt(own, `${q.file}: ${q.id}`, () => place(g, X(q.x), Y(q.y), S, () => own.look(g, t, false, trashIn(q.file, world.trash))));
    if (own && b) through(b, paint); else if (own && !q.behind) paint();
  }
  const back = !s.intro && p.behind; if (back) for (const b of back.doors ?? [back]) through(b, shaded);
  const gripped = s.scene?.holds; for (const a of ACTORS) if (seen(a.area) && !(gripped && gripped === `${a.file}/${a.label}`)) spyEyes(spied, 1, () => ownHazard(g, X, Y, S, { ...a, ...a.place(t) }, t), DARK.has(a.file));
  // what a hazard holds is behind it
  const held = new Set(TRASH.filter((q) => awake(q) && (q.under || heldAt(q, t, p.minds, world.calm))));
  held.forEach(piece);
  for (const h of HAZARDS) if (h.y > 0 || !outdoors(h)) { const q = `${h.file}/${h.label}`; if (between.has(q)) { thing(between.get(q)); between.delete(q); } if (seenNow(h) === 1) hazard(h); }
  const going = HAZARDS.filter((h) => seenNow(h) > 0 && seenNow(h) < 1 && live.has(h.file)); for (const home of new Set(going.map(homeOf))) fading(going.filter((h) => homeOf(h) === home));
  for (const q of TRASH) if (!held.has(q) && (q.y > .5 || !openAir(q))) piece(q);
  loose.forEach(thing);
  if (s.level === 'mid' && !bareOf) drawFaces(g, X, Y, S, t, world.faces, s.lives < LIVES, awake);
  for (const r of [...roomsAbove, ...roomsUnder]) if (r.ready && !FURNISHED.has(r.file)) text(r.name, X(r.x + r.w / 2), Y(r.y + 1.4), Math.max(9, Math.min(22, S * 1.2)));

  // the house from outside (facade.js). The roof's own edge, `from` deep, is left out
  const view = { x0: cam.x - W / 2 / S, x1: cam.x + W / 2 / S, y0: cam.y - H / 2 / S, y1: cam.y + H / 2 / S };
  const outerWall = (from, y0 = view.y0, y1 = view.y1) => place(g, X(0), Y(0), S, () => { const v = { ...view, y0, y1 }; paintTiles(g, v, detail, from); paintWall(g, v, detail, t); });
  // covers: earth over the cellar, wall and tiles over the rooms
  if (ground > .01) { g.globalAlpha = ground; box({ x: LAWN_W, y: .5, w: X_MAX - LAWN_W, h: DEPTH - .5 }, '#3a2c22'); g.globalAlpha = 1; }
  if (facade > .01) {
    g.globalAlpha = facade;
    outerWall(0);
    g.globalAlpha = 1;
  }

  const turned = (q) => { if (bareOf) return [0, 1]; const { at = -9, side = 1 } = world.lids?.[q.id] ?? {}; return [world.open.has(q.id) ? Math.min(1, (t - at) / LID) ** 2 : 0, side]; }; // how far a lid is open, and which way
  // outdoors, always in front of the wall
  place(g, X(0), Y(0), S, () => paintEdge(g, view, detail));
  // the way down to the attic: a dark hole in the tiles under a hatch, and the ladder goes up to their surface
  if (seen({ x: SKYLIGHT - 1, y: roofTop(SKYLIGHT) - 1, w: 2, h: 3 })) {
    const hole = () => { g.beginPath(); for (const [d, low] of [[-.5, 0], [.5, 0], [.5, ROOF_T], [-.5, ROOF_T]]) g.lineTo(X(SKYLIGHT + d), Y(roofTop(SKYLIGHT + d) + low)); g.closePath(); };
    g.save(); hole(); g.fillStyle = '#1a1014'; g.fill(); g.clip(); rungs(LADDERS.find((l) => l.x === SKYLIGHT)); g.restore();
    place(g, X(SKYLIGHT), Y(roofTop(SKYLIGHT)), S, () => hatchLid(g, ...turned(GATES.find((q) => q.id === 'lid-attic'))));
  }
  for (const [a, b] of [[LAWN_W, 0], [E, X_MAX]]) box({ x: a, y: 0, w: b - a, h: .4 }, '#4fa348');
  for (const o of ONEWAYS) if (o.kind === 'outside') { if (o.balcony) { if (seen({ x: o.x - 1, y: o.y - 4, w: o.w + 2, h: 6 })) place(g, X(o.side < 0 ? o.x : o.x + o.w), Y(o.y), S, () => { g.scale(-o.side, 1); BALCONIES[o.balcony](g, t); }); continue; } box(o, '#d9d2c4'); }
  ladders(true);
  for (const q of GATES) if (q.lid && !q.onRoof && seen({ x: q.x - 1, y: -1, w: 3.2, h: 2 })) { const [k, side] = turned(q); place(g, X(q.x + q.w / 2), Y(q.y), S, () => manhole(g, k), 0, side); }
  if (s.gizmos) for (const c of CHECKPOINTS) if (Math.abs(X(c.x) - W / 2) < W && (c.y < .1 || ground < .5) && (facade < .5 || isOutside(c))) {
    g.fillStyle = c === s.checkpoint ? '#3dff5a' : '#ffffff80'; g.strokeStyle = '#000a'; g.lineWidth = 2;
    g.beginPath(); g.arc(X(c.x), Y(c.y - .8), Math.max(3, S * .3), 0, 7); g.fill(); g.stroke();
    if (c.area) { g.strokeStyle = g.fillStyle; g.strokeRect(X(c.area.x), Y(c.area.y), c.area.w * S, c.area.h * S); }
  }
  if (!s.intro && X(START.x) > -S * 4) drawBush(g, X, Y, S, s.scene?.picked);
  const fountain = seen({ x: FOUNTAIN.x - 5, y: -9, w: 10, h: 9 }); if (fountain) drawFountain(g, X, Y, S, t);
  for (const h of HAZARDS) if (h.y <= 0 && outdoors(h) && seenNow(h) === 1) hazard(h);
  for (const q of TRASH) if (q.y <= .5 && openAir(q)) piece(q);
  if (s.gizmos) drawBorders(g, X, Y, S, true, world.trash, seen);
  if (ground < 1 || !here || facade > .01) drawGlow(g, X, Y, S, world.trash, world.shine, t);
  if (here === outAt(p.x) && isClean(here, world.trash)) drawGlint(g, X, Y, S, here, t, seen);
  smoke(g, X, Y, S, smokeAt(t, world.items).filter((f) => seen({ x: f.x - 2, y: f.y - 2, w: 4, h: 4 })));
  g.globalAlpha = 1;
  for (const q of GATES) if (!world.open.has(q.id) && !(bareOf && q.h > q.w) && !(q.look && world.items.has(q.item)) && seen(q) && (q.y < .4 || ground < .5)) {
    const hidden = q.y > roofTop(q.x) && q.x > 0 && q.x < E - 1 && facade > .5; if (hidden) continue;
    if (q.secret || q.lid) continue; // its room draws it, and a lid is drawn with its manhole
    if (q.look) thickSmoke(g, X, Y, S, q, t); else place(g, X(q.x), Y(q.y), S, () => shutGate(g, q, t));
  }

  if (s.intro) { if (fountain) drawFountainFront(g, X, Y, S, t); s.intro.draw(g, W, H, X, Y, S, t); return; } // Viljo is in its hands
  drawBurst(g, world, X(p.x), Y(p.y - 1.1), S, now); drawThrown(g, world, X, Y, S);
  drawGuard(g, X, Y, S, world, t);
  if (!world.show && !s.scene) drawHints(g, X, Y, S, p, world, t, !!s.fall);
  for (const q of boardsNow(p)) if (seen({ x: q.x - 1, y: q.y - 1, w: 2, h: 1 })) place(g, X(q.x), Y(q.y), S, () => drawBoard(g, q));
  if (p.board?.sparks.length) drawSparks(g, X, Y, S, p.board.sparks);
  if (!back && !s.scene?.hides && !s.scene?.paints) shaded(); // a scene may draw him itself
  if (smokes) drawMatchSmoke(g, X, Y, S, t, smokes, world.burn > 0);
  if (fountain) drawFountainFront(g, X, Y, S, t); // over his legs
  // a room's own light, over everything in it
  for (const q of LIGHTS) if (awake(q) && facade < .99) {
    const r = ROOM_LIST.find((o) => o.file === q.file), h = r.tall ?? r.h; if (!seen({ x: r.x, y: r.y + r.h - h, w: r.w, h })) continue;
    attempt(q, `${q.file}: ${q.name}`, () => place(g, X(r.x), Y(r.y + r.h), S, () => {
      g.beginPath(); for (const at of outlineOf(r)) g.lineTo(...at); g.clip(); g.globalAlpha = 1 - facade;
      q.look(g, { w: r.w, h }, t, p.minds?.[q.mind]);
    }));
  }
  pits(pitBefore);
  if (world.burn > 0) {
    const part = world.burn / MATCH_TIME;
    box({ x: p.x - 1, y: p.y - 2.8, w: 2, h: .25 }, '#000a'); box({ x: p.x - 1, y: p.y - 2.8, w: 2 * part, h: .25 }, part > .3 ? '#ffd24a' : '#ff4a3a');
  }
  g.globalAlpha = 1;
  drawGates(g, X, Y, S, world.lift, world.items.has('power'), p);
  // over and under the floor he is on one sees the house from outside, a little dimmed so that the room is the brightest, and earth below the lawn
  if (s.frame?.shut > .01) { g.globalAlpha = s.frame.shut; box({ x: 0, y: .5, w: E, h: VAULT - .5 }, '#3a2c22'); g.globalAlpha = 1; }
  if (s.frame?.shade > .01) {
    for (const [from, to, k] of covers(s.frame, cam.y - H / 2 / S, cam.y + H / 2 / S)) {
      g.save(); g.beginPath(); g.rect(0, Y(from), W, (to - from) * S); g.clip();
      g.globalAlpha = k; outerWall(ROOF_T, from, to); box({ x: -EAVE, y: from, w: E + EAVE * 2, h: Math.min(0, to) - from }, '#1c163052'); box({ x: LAWN_W, y: .5, w: X_MAX - LAWN_W, h: DEPTH - .5 }, '#3a2c22'); box({ x: 0, y: 0, w: E, h: .5 }, '#6d625c');
      g.restore();
    }
  }
  for (const { q, at } of world.taken ?? []) risingPiece(g, X(q.x), Y(q.y + (q.level?.sunk ?? 0)), S * (q.size ?? 1), q.kind, t - at, q.look);
  drawSplashes(g, X, Y, S, t);
  if (s.row) drawDark(g, X, Y, S, W, H, p, world.items, t, spied, (y) => coverAt(s.frame, y));
  drawShine(g, X, Y, S, world.shine, t, CLEANED);
  if (!s.scene) drawNoises(g, X, Y, S, p, t, s.gizmos);
  if (!s.fall) {
    if (world.show) drawShow(g, world, X(p.x), Y(p.y - 1.5), S, W, now, inRow(world).length); else if (world.thought) drawThought(g, world.thought, X(p.x), Y(p.y - 1.5), S, W, t); else if (world.urge && !s.scene && !p.behind && !p.shouts) drawUrge(g, world.urge, X(p.x), Y(p.y - 1.5), S, W, t); else drawRecall(g, world, X(p.x), Y(p.y - 1.5), S, W, t);
  }
  if (world.finale === 'race' && !s.fall) drawShout(g, world.race, X(p.x), Y(p.y - 1.5), S, W, t, p.face); if (world.finale === 'race' && !s.fall) drawHers(g, world.race, X, Y, S, t, W, p);
  if (s.row && !bareOf) drawCarried(g, W, world, t, X, Y, S);
}
