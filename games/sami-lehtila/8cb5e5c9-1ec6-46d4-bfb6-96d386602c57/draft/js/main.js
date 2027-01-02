import { BOOKS, LIFT, TRASH, ITEMS, reaches, allTaken, CHECKPOINTS, roofStops, GATES, ROOM_LIST, isIn, roofTop, START, X_MIN, X_MAX, LAWN_W, FLOORS, SOLIDS } from './level.js';
import { namesOf } from './names.js';
import { L, followPortal, languages, onLanguage } from './words.js';
import { createPlayer, createLift, fling, inCar, step } from './player.js';
import { createBooks } from './books.js';
import { LIVES, MATCH_TIME, hiddenFrom, deedAt, SAFE_TIME, hitBy, heldAt, flingAt, slidesAt, keptMinds, pressAt, think, tuneAt, checkpointAt, roomOf, inSludge, pitBy, sunkBy } from './danger.js';
import { loadHouse } from './loading.js';
import { ITEM_HELD, THINGS, allIn, trashIn } from './registry.js';
import { swayRopes } from './rope.js';
import { createSmokeScene } from './smoke-scene.js';
import { createHearthScene } from './hearth-scene.js';
import { arrived, bring, inRow, isBringing, isCarried, landed, leave, letGo, lying, mayHold, calledOf, pick, putBack, take, watchFree } from './carried.js';
import { emit, mute, on } from './events.js';
import { createMoments, watchHazards } from './moments.js';
import { hearFrom, isMuted, playMusic, setMuted, setPaused, tuneNow } from './audio.js';
import * as tracks from './scene-sounds.js';
import { createInput } from './input.js';
import { pad } from './hints.js';
import { createFall, stepFall, carry } from './ragdoll.js';
import { drawHead } from './hero.js';
import { createWays } from './debug.js';
import { createVideo } from './video.js';
import { TUNE, loadTune, applyTune } from './tune.js';
import { beginShow, stepShow, stepThrown } from './show.js';
import { forgetGame, saveGame, loadGame, savePlace, loadPlace, saveLevel, loadLevel, saveFalls, loadFalls } from './save.js';
import { fallen } from './falling.js';
import { asksWhy, dread, puzzle, stepRecall, stepThought, tell as thinkOf, wonder } from './thought.js';
import { stepStorey } from './storey.js';
import { rollBoard } from './board.js';
import { createFollow, pullTo, roomX, stepFollow } from './camera.js';
import { ROOF_FILE, cleanedAt, cleanedBy, cleared, isClean, placeOf, sideOf, spanOfPiece, cleanedWith, tallyOf } from './clean.js';
import { GOING } from './trash.js';
import { AS_BEFORE, USUAL, calmDown, reward, takeFace } from './difficulty.js';
import { FACES } from './faces.js';
import { NAMES, createChoice } from './choice.js';
import { SKY } from './choice-art.js';
import { createIntro } from './intro.js';
import { FALLING, createGameOver } from './gameover.js';
import { draw, hero, isOutside, floorSeen, earthRound, isBeside, isUnder } from './render.js';
import { createTools } from './menu.js';
import { createPause } from './pause.js';
import { iconOf } from './icons.js';
import { bestOf, countDeath, createWind, isUnlocked, keepRun, keepTally, loadRun, loadTally, markSaved, penaltyWished, playedThrough, savesTold, startRun, startTally, tick, unlock as unlockRuns, wished } from './speedrun.js';
import { createLogo, createTitle } from './logo.js';
import { createResult } from './result.js';
import { hasBoard, isFastest, loadFastest, nameBefore, sendAll } from './records.js';
import { beginTrail, endTrail, markCleaned, markDeath, stepTrail } from './trail.js';
import { asked as askedAwards, cleanedMore, died, finished, gained, joinAwards, noAwards, onAward, unasked, watch } from './awards.js';
import { createBadges, showAwards } from './award-view.js';
import { choreAt, createChore } from './chores.js';
import { countLoad, fetchGame, gameFrom, gameToSend, sendGame } from './saves.js';
import { askCode, showCode } from './save-window.js';
import { TEXT, createCall, createLate, createMending, createMessage, dieInRace, guardHits, isBarred, isCalling, isLate, isMending, isTold, raceText, startRace, stepRace } from './race.js';
import { drawPass, stepPass } from './pass.js';
import { drawAllClear, readyAllClear } from './all-clear.js';
import { createSums, sumsGone } from './sums.js';
import { FOOT, createCheer, createNap, isBedtime, isGlad, stepUrge } from './nap.js';
import { LOOKS, createHome } from './home.js';
import { DOG, linkAt } from './credits.js';
import { sightsAt, createMap } from './map.js';
import { createPaper } from './paper.js';
import { AFTER, begin as beginDeed, goOn as goOnDeed, lockAt, mayBegin, mayUnlock, stop as stopDeed, unlock } from './byhand.js';

const $ = (id) => document.getElementById(id);
const DEV = location.port === '8795', ASKED = new URLSearchParams(location.search), TUNING = ASKED.has('tune'), PREVIEW = DEV && (ASKED.has('finale') || ASKED.has('scene')); // PREVIEW: a look at the end of the game, of which nothing is kept; the development server; the sliders asked for
const canvas = $('view'), g = canvas.getContext('2d');
const input = createInput(canvas, $('jump'), DEV ? ['KeyS'] : []); // S opens a panel there (devtools/state.js)
const player = createPlayer(START);
let msgUntil = 0, t = 0;
const say = (text, seconds = 2) => { $('msg').textContent = text; $('msg').hidden = false; msgUntil = t + seconds; };
const newWorld = () => ({
  items: new Set(), open: new Set(), trash: new Set(), prized: new Set(), faces: new Set(), seen: new Set(), met: new Set(['front-door']), calm: {}, lift: createLift(), books: createBooks(), burn: 0, flights: [], freed: {}, left: {}, deed: null,
  onPassage: () => { emit('passage', player); },
  onLift: (why) => { if (why === 'power') emit('lift-dead', player); },
  onUse: (gate) => {
    if (gate.byHand) return true;
    if (!isCarried(gate.item)) return false;
    if (mayUnlock(player, world)) unlock(world, player, gate);
    return true;
  },
  onPush: (gate) => { if (mayUnlock(player, world)) unlock(world, player, gate); return true; },
  onOpen: (gate) => {
    if (gate.lid) (world.lids ??= {})[gate.id] = { at: t, side: world.deed?.how === 'down' ? world.deed.side : 1 }; // it turns away from him
    emit(gate.lid ? 'lid' : /^(front-)?door/.test(gate.id) ? 'door' : 'open', { id: gate.id, x: gate.x, y: gate.y });
  },
  onLocked: (gate) => { emit('locked', { id: gate.id, x: gate.x, y: gate.y }); wonder(world, gate, t); },
});
let world = newWorld();
const map = createMap(), paper = createPaper();
const state = { map, cam: { x: START.x, y: -3, scale: 40 }, player, world, t: 0, facade: 1, ground: 1, frame: { top: 0, bottom: 0, shade: 0, west: 0, east: 0, shut: 0 }, overview: false, lives: LIVES, safe: 0, row: true, checkpoint: START, over: false, fall: null, debug: false, gizmos: false, run: PREVIEW ? null : loadRun(), tally: PREVIEW ? null : loadTally(), stood: 0 }; // stood: seconds the rooms have stood still in all (show.js) // run: the clock of a speedrun
window.hangover = state;
let naming = null; // an object while the name of the game is over the map
if (PREVIEW) state.tracks = { ...tracks, mute, isMuted, setMuted }; // for the player of the animations (devtools/soundtrack.js)
// the portal grants debug only on the author's own page; unframed it is free
const trip = () => { if (!state.fall && !state.over && !state.overview) knock({ x: player.x + player.face * .6 - .05, y: player.y - .5, w: .1, h: .5 }); };
// plans and wishes of the rooms, only on the development server
let notes = null, browse = null; // browse: the camera without him (state.browse)
const hot = location.port === '8795' ? await import('../devtools/hot.js').catch((e) => { console.error('hot', e); }) : null;
if (hot) import('../devtools/state.js').then((m) => m.createPanel({ state, turn })).catch((e) => console.error('state', e));
if (hot) import('../devtools/notes.js').then((m) => { notes = m.createNotes({ canvas, state, redraw: stir, fresh: freshRoom, clear: clearRoom, clearAll, visit, resume: () => { if (!mapOpen()) goOn(); }, showPictures, reload: () => hot.again(state, { t, paused, choosing: !!state.choosing, news: true }), kept }); }).catch((e) => console.error('notes', e));
if (hot) import('../devtools/hop.js').then((m) => m.createHop({ canvas, state, go: goTo, can: () => state.debug && !notes?.room && !state.overview && !state.choosing && !state.intro && !state.scene && !state.over && !state.fall })).catch((e) => console.error('hop', e));
if (hot) import('../devtools/browse.js').then((m) => { browse = m.createBrowse({ state, can: () => !state.choosing && !state.intro && !state.scene && !state.over && !state.fall, back: () => { state.safe = Math.max(state.safe, AFTER); stir(); } }); }).catch((e) => console.error('browse', e));
// the makers' menus: on the development server they are there until B puts them away, and that is kept
const TOOLS = 'hangover.tools', tools = DEV && localStorage.getItem(TOOLS) !== '0'; state.debug = tools; document.body.classList.toggle('debug', tools);
let page = null, tuning = null; // the portal's plugin, and the sliders once they are first shown
Promise.all([import('https://plugins.game.bigbools.fi/portal-events/v1/index.js'), loadTune()]).then(([plugin]) => {
  page = plugin; followPortal(plugin);
  if (kept?.tune) applyTune(kept.tune);
  if (TUNING || (DEV ? tools : kept?.debug)) page.setPortal('debug', true); else if (DEV) page.setPortal('debug', false);
  page.onPortal('debug', async (on) => {
    state.debug = on; document.body.classList.toggle('debug', on); mapFor(on); stir(); if (DEV) keep(TOOLS, on ? '1' : '0');
    if (on && TUNING) tuning ??= import('./tuning.js').then((m) => m.createTuning({ say, fall: trip }));
    (await tuning)?.(state.debug);
  });
}).catch((e) => console.error('portal-events', e));
input.ready.catch((e) => { console.error('controls', e); say(L('Ohjaimet eivät latautuneet. Lataa sivu uudelleen', 'The controls did not load. Please reload the page'), 1e9); });

/** Back at the checkpoint: when the time of the race at the end has run out, that is its beginning. */
function again() { if (isLate(world)) { startRace(world, t, state.level); state.checkpoint = TEXT; } respawn(); }
/** A new life at the checkpoint. `anew`: also those start again that otherwise remember him over his death. */
function respawn(anew = false) {
  letGo(world, player); stopDeed(world, player); world.show = null;
  const { back } = CHECKPOINTS.find((q) => q.back && q.x === state.checkpoint.x && q.y === state.checkpoint.y) ?? {};
  if (back && !world.finale && !world.race) for (const q of TRASH) if (placeOf(q) === ROOF_FILE && q.x >= back[0] && q.x <= back[1]) world.trash.delete(q.id);
  if (inSludge(state.checkpoint)) world.items.add('boots'); // a reload or the map brings him where nobody gets without them
  Object.assign(player, createPlayer(state.checkpoint), { minds: anew ? {} : keptMinds(player.minds) });
  player.limp = state.fall = null; world.lift.riding = false; state.safe = SAFE_TIME;
  emit('back', player);
}
function knock(cause) { state.fall = createFall(player, hero.skeleton, t, cause, world); carry(state.fall, player); player.rope = player.dance = null; }
function die(cause) {
  died(world); knock(cause); emit('die', { label: cause, x: player.x, y: player.y });
  letGo(world, player); countDeath(state.tally); markDeath(state.run); if (countDeath(state.run, state.run?.penalty || world.finale === 'race')) wind.add(state.run); if (world.finale === 'race') dieInRace(world); if (!state.run?.penalty && world.finale !== 'race') state.lives--; world.burn = 0; world.items.delete('flame');
  if (state.lives > 0) return;
  state.over = true; if (!PREVIEW) saveGame(null); emit('over');
}
function restart() {
  state.world = world = newWorld();
  Object.assign(state, { lives: LIVES, checkpoint: START, over: false, ending: null });
  respawn(true); lookNow(); msgUntil = 0; newGame(true, true);
}
const UNAIDED = 'hard'; // the difficulty that gives no lives and calms no room: a run with the penalty is played so
/** A new game begins with the choice of its difficulty, over the map, and then comes its story. The map is put away before anything goes on. `atOnce`: the map does not unfold first. */
function newGame(atOnce = false, titled = false) {
  if (!state.overview) { state.overview = true; map.open(); if (atOnce) paper.turn(true, true); else turnPaper(true); }
  state.result = null; state.bare = { at: titled ? null : -99 };
  const title = (then) => { naming = {}; logo.large(TITLE); const wait = createTitle(then); state.choosing = (keys, now) => { if (logo.draw(now)) { state.bare.at = null; naming = {}; } wait(keys); }; };
  const choose = () => { tracks.hush(); naming = null; const step = createChoice(loadLevel() ?? state.level, state.falls, isUnlocked() ? wished() : undefined, penaltyWished(), (level, falls, run, penalty) => { if (TITLE) { location.replace(location.pathname); return; } Object.assign(state, { level: penalty ? UNAIDED : level, falls, lives: LIVES, choosing: null, run: startRun(run, penalty, level, falls), tally: startTally() }); beginTrail(state.run); logo.hide(); saveLevel(level); saveFalls(falls); turnPaper(false); tell(); }, video.begin && !matchMedia('(pointer: coarse)').matches ? video : null, TITLE ? null : (back) => loadCode(false, back));
    logo.hide(); state.choosing = step; };
  if (titled) title(choose); else choose();
}
const badges = createBadges(); onAward(badges.add, () => (state.run?.penalty ? 'penalty' : state.level)); if (PREVIEW) noAwards();
/** The window of the save code, over the map (save-window.js). Every room has to be in before a game is read. */
const asked = () => { state.asking = null; stir(); };
function saveCode() {
  if (state.asking) return; const game = gameToSend(state, t, isUnlocked()); state.asking = showCode({ async send() { const code = await sendGame(game); if (code && state.run) { markSaved(state.run); showClock(); } return code; }, costs: !!state.run && !state.run.done && !state.run.saves }, asked); stir();
}
/** `asks`: there is a game that it would take the place of. */
function loadCode(asks, done = () => {}) {
  if (state.asking) return; state.asking = askCode({ asks, async read(code) { const [got] = await Promise.all([fetchGame(code), import('./loading.js').then((m) => m.loadAll())]); if (!got.game) return got; return gameFrom(got.game, newWorld(), t) ? { game: { ...got.game, code: got.code } } : { fault: 'code' }; }, take: goOnFrom }, () => { asked(); done(); }); stir();
}
/** The game of a code begins where it was saved, in place of the one there is. */
function goOnFrom(sent) {
  const fresh = newWorld(), { unlocked, ...game } = gameFrom(sent, fresh, t); if (game.run) game.run.loads += countLoad(sent.code);
  tracks.hush(); browse?.close(); state.scene?.end?.(); state.choosing?.close?.(); state.choosing = null; naming = null; logo.hide(); state.world = world = fresh; Object.assign(state, game, { scene: null, sceneAt: 0, intro: null, result: null, over: false, ending: null, fall: null }); document.body.classList.remove('story', 'ending');
  joinAwards(sent.awards); if (unlocked) unlockRuns(true); if (!state.run?.penalty) saveLevel(state.level); saveFalls(state.falls); keepRun(state.run); keepTally(state.tally); respawn(true); lookNow(); msgUntil = 0; if (state.overview) turnPaper(false); stir();
}
function leaveGame() { tracks.hush(); browse?.close(); state.scene?.end?.(); Object.assign(state, { scene: null, sceneAt: 0, intro: null }); document.body.classList.remove('story', 'ending'); restart(); }
function tell() { tapped = false; state.intro = createIntro(t, hero); lookNow(); document.body.classList.add('story'); }
function told() { state.intro = null; state.safe = 0; document.body.classList.remove('story'); }
/** The trash of a room, a yard or the roof is back. The room itself may not be in yet. */
function trashBack(file) {
  const had = world.trash.size;
  for (const id of world.trash) if (id.startsWith(`${file}/`)) world.trash.delete(id);
  for (const q of TRASH) if (placeOf(q) === file) world.trash.delete(q.id);
  if (world.trash.size < had) world.finale = world.race = undefined; // a place without any leaves the house as clean as it was
}
/** One room or yard as it was in the morning: its trash, hazards, quest things and spare lives are back. If he
 *  is in it, he starts at its checkpoint with all his lives. Doors stay as they are, but a yard's hatches shut, the
 *  library's books go back and its passage shuts. The three right books stay the same. Of the attic and the roof it is the piece he is at. */
function freshRoom(r) {
  if (r.slant && (r.roof ? sideOf(player.x) === 'roof' : isIn(r, player, .3))) {
    const ride = r.roof && roofStops().find((q) => q.back && player.x >= q.back[0] && player.x <= q.back[1]);
    if (ride) lastRide(ride).then(() => say('Katto alusta, muu talo kerätty', 1.5)); else freshPiece(r); return;
  }
  const inside = (q) => isIn(r, q, .3);
  trashBack(r.file);
  if (r.yard) for (const q of GATES) if (sideOf(q.x + q.w / 2) === r.file) { world.open.delete(q.id); delete world.lids?.[q.id]; }
  for (const it of ITEMS) if (inside(it)) { world.items.delete(it.id); delete world.freed[it.id]; if (it.id === 'flame') world.burn = 0; }
  for (const q of FACES) if (q.file === r.file) world.faces.delete(q.id);
  const own = (file) => file === r.file || file.startsWith(`${r.file}/`);
  for (const file in world.calm) if (own(file)) delete world.calm[file]; for (const file of world.prized) if (own(file)) world.prized.delete(file);
  player.minds = Object.fromEntries(Object.entries(player.minds).filter(([key]) => !key.startsWith(`${r.file}/`))); // one that `stays` has kept him in mind from afar too
  world.flights = [];
  for (const q of THINGS) if (q.file === r.file) delete world.left[q.id];
  if (inside(BOOKS[0])) { world.books.out.clear(); world.open.delete('passage'); }
  if (inside({ x: LIFT.x + LIFT.w / 2, y: LIFT.stops[1] })) world.lift.blown = world.lift.sparked = undefined; // where the top button blows
  if (inside(player) || state.over) { Object.assign(state, { lives: LIVES, over: false, ending: null }); respawn(true); }
  say(`${r.name}: alusta`, 1.5);
}
/** For its makers, at a checkpoint that gives trash back (kit.js, `back`): the rest of the house is clean, so that the end of the game can be tried (Sami 1.1.2027). */
async function lastRide(stop) {
  await (await import('./loading.js')).loadAll();
  world.finale = world.race = world.leaves = undefined; for (const q of TRASH) world.trash.add(q.id);
  Object.assign(state, { lives: LIVES, over: false, ending: null }); goTo(stop); // his new life puts that trash back
  for (const q of TRASH) { const file = cleanedBy(q); if (world.trash.has(q.id)) calmDown(state, world, file, t); else { delete world.calm[file]; world.prized.delete(file); } }
}
/** The same for the piece of the attic or the roof he is at. He starts at a checkpoint of it, or at its west end. */
function freshPiece(r) {
  const file = cleanedAt(r, player.x), { from, to } = spanOfPiece(file), floor = (x) => (r.roof ? roofTop(x) : r.y + r.h), within = (x) => x >= from && x < to;
  for (const q of TRASH) if (cleanedBy(q) === file) world.trash.delete(q.id);
  world.finale = undefined;
  if (!r.roof) {
    for (const it of ITEMS) if (within(it.x) && isIn(r, it, .3)) { world.items.delete(it.id); delete world.freed[it.id]; }
    for (const q of FACES) if (q.file === r.file && within(q.x)) world.faces.delete(q.id);
    for (const q of THINGS) if (q.file === r.file && within(q.x)) delete world.left[q.id];
    delete world.calm[file]; world.prized.delete(file); world.flights = [];
  }
  const stop = r.roof ? roofStops().filter((q) => within(q.x)).sort((a, b) => Math.abs(a.x - player.x) - Math.abs(b.x - player.x))[0] : CHECKPOINTS.find((q) => within(q.x) && Math.abs(q.y - floor(q.x)) < .3);
  state.checkpoint = stop ?? { x: from + 1.2, y: floor(from + 1.2) }; Object.assign(state, { lives: LIVES, over: false, ending: null }); respawn();
  say(`${r.name}, pala ${+file.split('/')[1] + 1}: alusta`, 1.5);
}
/** For its makers: all the trash of a room or a yard is taken at once, the piece nearest to him as the last. Of the attic and the roof that is what lies in the
 *  piece he is at. It calms down as on noob, whatever the difficulty. */
function clearRoom(r) {
  const far = (q) => Math.hypot(q.x - player.x, q.y - player.y), file = cleanedAt(r, player.x), own = TRASH.filter((q) => cleanedBy(q) === file).sort((a, b) => far(b) - far(a)), left = own.filter((q) => !world.trash.has(q.id)), last = left.pop();
  for (const q of left) { world.trash.add(q.id); (world.taken ??= []).push({ q, at: t }); }
  if (last) collect(last);
  if (own[0]?.file) world.calm[file] ??= t;
}
/** For its makers: the whole house is clean but for one piece, the nearest to him in his room, or in the house if his room has none. */
async function clearAll() {
  await (await import('./loading.js')).loadAll();
  const here = cleanedAt({ file: placeNow() }, player.x), far = (q) => Math.hypot(q.x - player.x, q.y - player.y), own = TRASH.filter((q) => cleanedBy(q) === here), left = (own.length ? own : TRASH).reduce((a, b) => (far(b) < far(a) ? b : a));
  world.finale = world.race = undefined; for (const q of TRASH) world.trash.add(q.id); world.trash.delete(left.id);
  for (const q of TRASH) calmDown(state, world, cleanedBy(q), t);
}
/** Brings him to a room's westernmost checkpoint on the floor, with the room as it
 *  was in the morning and the game running. */
function visit(r) {
  if (r.roof) { // no room: its trash is back, and he is brought to the checkpoint nearest to `at` (`lastRide` where that one gives trash back)
    const far = (q) => Math.abs(q.x - (r.at ?? player.x)), stop = roofStops().reduce((a, b) => (far(b) < far(a) ? b : a)); if (stop.back) { lastRide(stop).then(goOn); return; }
    trashBack(r.file); Object.assign(state, { lives: LIVES, over: false, ending: null }); goTo(stop); goOn(); return;
  }
  const own = CHECKPOINTS.filter((q) => q.x > r.x && q.x < r.x + r.w && Math.abs(q.y - r.y - r.h) < .3);
  state.checkpoint = own.length ? own.reduce((a, b) => (b.x < a.x ? b : a)) : { x: r.x + 1.2, y: r.y + r.h };
  Object.assign(player, { x: state.checkpoint.x, y: state.checkpoint.y }); state.overview = false;
  freshRoom(r); goOn();
}
// In a room of the house the picture holds one floor, from the slab under it to the slab
// over it, and stands still while he jumps. From side to side it goes as camera.js says. Over and under his floor the
// house shows its outer wall (render.js, floorSeen), and one floor fades into the next when he goes there (storey.js).
const SLAB = .5;
const storey = (p) => ROOM_LIST.find((r) => !r.open && p.x > r.x && p.x <= r.x + r.w && p.y - .75 > r.y - SLAB / 2 && p.y - .75 <= r.y + r.h + SLAB / 2);
/** Is the house itself seen from afar, the makers' map? */
const looking = () => browse && state.browse && !state.overview;
function aim(W, H) {
  if (notes?.room) return notes.camera(W, H);
  if (looking()) return browse.camera(W, H);
  if (state.intro) return state.intro.camera(W, H, own(W, H), t);
  if (state.scene?.on) return state.scene.camera(W, H, t);
  return state.scene?.near ? state.scene.near(own(W, H), t) : own(W, H);
}
let follow = createFollow(player.x);
/** Does the room let go of the camera: is it clean, or has he fallen? And can he go through the wall at x, on the floor y? */
const isLoose = (r) => !!state.fall || isClean(r.file, world.trash);
const isThere = (q, x, y) => q.x - .2 < x && q.x + q.w + .2 > x && q.y < y - 1 && q.y + q.h > y - 1;
const isWay = (x, y) => !SOLIDS.some((q) => isThere(q, x, y)) && !GATES.some((q) => isThere(q, x, y) && !world.open.has(q.id));

function own(W, H) {
  const room = follow.room, tall = room && (room.tall ?? room.h), still = room?.still;
  let scale = Math.max(22, Math.min(H / (room ? tall + SLAB * 2 : 16), W / 14));
  if (still) scale = Math.min(scale, W / (room.w + 1)); // from wall to wall, however narrow the window
  const half = W / 2 / scale, west = LAWN_W + (X_MIN - LAWN_W) * Math.max(0, Math.min(1, player.y / 9));
  // the picture ends where the lawn does, and in the sewer where that does; one wider than all of it stays in the middle
  const soft = !!room && !still, x = soft ? Math.max(west + half, Math.min(X_MAX - half, roomX(follow, half, player))) : still ? room.x + room.w / 2 : half * 2 > X_MAX - west ? (west + X_MAX) / 2 : Math.max(west + half, Math.min(X_MAX - half, player.x + player.face * 1.5));
  return { x, y: room ? room.y + room.h - tall / 2 : Math.min(player.y, FLOORS.sewer) - 4.5, scale, soft }; // who falls in a pit goes out of the picture
}
/** The place whose surroundings are in the picture. */
const watched = () => (notes?.room ? notes.spot : looking() ? state.browse : state.scene?.on ? state.scene.spot : player);
function stepFrame(k) {
  const f = state.frame, spot = watched(), now = looking() || state.intro || state.scene?.on ? undefined : floorSeen(spot), earth = (now || looking()) && earthRound(spot);
  for (const e of ['west', 'east']) f[e] += ((e === earth ? 1 : 0) - f[e]) * k;
  f.shut += ((isBeside(spot) && (spot.y >= .1 || !looking()) ? 1 : 0) - f.shut) * k;
  stepStorey(f, now, k);
}
/** The camera at its place at once. */
function lookNow() { follow = createFollow(player.x); stepFollow(follow, player, storey, 0, 0, isLoose, isWay); const { x, y, scale } = aim(innerWidth, innerHeight); Object.assign(state.cam, { x, y, scale, vx: 0 }); state.frame.shade = 0; stepFrame(1); }
const TITLE = ASKED.has('title'); // localhost:8795/?title: the name of the game again. A choice after it goes back to the game that is kept, which stays as it is
const place = TITLE || ASKED.has('new') || ASKED.has('intro') ? null : PREVIEW ? FOOT : loadPlace();
state.level = state.run?.penalty ? UNAIDED : loadLevel() ?? (place ? AS_BEFORE : USUAL); state.falls = loadFalls();
if (place) {
  t = PREVIEW ? 0 : loadGame(state) ?? 0; state.checkpoint = place; again();
  const out = isOutside(player) || earthRound(player) ? 1 : 0;
  Object.assign(state, { facade: out, ground: isUnder(player) ? 0 : 1 }); lookNow();
}
/** Is the player's map open, or on its way? It is the pause: nothing in the game goes on meanwhile. */
const mapOpen = () => state.overview;
const video = createVideo({ canvas, button: $('video') });
const logo = createLogo();
const kept = hot?.goOn(state) ?? null;
if (kept) { t = kept.t; if (mapOpen()) { map.open(); paper.turn(true, true); } if (kept.choosing) newGame(true); } else if (ASKED.has('intro')) queueMicrotask(tell); else if (!place) newGame(true, !ASKED.has('new'));

loadHouse(() => player);
// he stands still while the room he is in, or about to enter, is not in yet
const waiting = () => [0, .25].some((ahead) => { const r = roomOf({ x: player.x + player.vx * ahead, y: player.y }); return r && !r.ready; });

// The map (map.js) is everyone's, and it is only looked at. On the development server and in the debug mode it has
// the switch Dev, which brings every room in sight, and what a press and a double click do is told below.
let mapped = false; const NEAR = 8; // tiles: from so near outside the rooms he has seen a lock
function mapFor(can) { mapped = can; document.body.classList.toggle('makers', can); state.allRooms = can && allRooms; }
const ALL_ROOMS = 'hangover.mapall'; let allRooms = false; try { allRooms = localStorage.getItem(ALL_ROOMS) === '1'; } catch { /* as the player sees it */ }
const keep = (key, v) => { try { localStorage.setItem(key, v); } catch { /* until the page closes */ } };
/** Development: the player's map with every room in sight, to choose a picture on. */
function showPictures() { allRooms = true; mapFor(mapped); if (!state.overview) { openMap(); paper.turn(true, true); } }
/** Is one of the makers' panels out: `panel` is Säädöt (devtools/state.js) and `log` the log of wishes? */
const isOut = (id) => $(id)?.hidden === false;
/** The game stands while the map or Säädöt is open. A panel of wishes opened from the map keeps it standing until the panel is shut. */
function stepPause() {
  if (state.choosing && !state.overview && !notes?.room) { state.overview = true; paper.turn(true, true); } // its makers have been elsewhere meanwhile
  if (mapOpen() || isOut('panel')) paused = true; else if (paused && !(notes ? notes.room : hot)) goOn();
  setPaused(paused);
}
function goOn() { if (!paused) return; paused = false; setPaused(false); input.read(); } // a jump touched during the pause is not made now
/** Opens the map or puts it away. It unfolds and folds (paper.js), and a press on the way turns it. */
function openMap() {
  if (state.overview) { turnPaper(!paper.opening); return; }
  state.overview = true; state.bare = null; map.open(); turnPaper(true); stepPause();
}
function turnPaper(open) { paper.turn(open); emit(open ? 'map-open' : 'map-close', player); }
/** Where the map comes from and goes to in the picture: his hand, or the middle when he is not in sight. */
function pocket(W, H) {
  const c = state.cam, [hx, hy] = state.fall || state.intro ? [0, -.6] : hero.hand ?? [0, -1], x = (player.x + hx - c.x) * c.scale + W / 2, y = (player.y + hy - c.y) * c.scale + H / 2;
  return !state.choosing && !state.ending && !looking() && x > 0 && x < W && y > 0 && y < H ? [x, y] : [W / 2, H / 2];
}
/** The map in his hands goes on, and is away once it is in the pocket. Others may have put the map away at once. */
function stepPaper(dt) {
  if (!state.overview) paper.turn(false, true); else if (paper.moving) { paper.step(dt); if (!paper.moving && !paper.opening) { state.overview = false; state.safe = Math.max(state.safe, AFTER); } }
  player.paper = state.overview ? paper.hands : undefined;
}
let grip = null; // the finger that moves the map: where it is, and how far it has gone
canvas.addEventListener('pointerdown', (e) => { grip = state.overview ? { x: e.clientX, y: e.clientY, far: 0 } : null; });
addEventListener('pointermove', (e) => { if (!grip || !e.buttons) return; const dx = e.clientX - grip.x, dy = e.clientY - grip.y; grip.far += Math.hypot(dx, dy); Object.assign(grip, { x: e.clientX, y: e.clientY }); map.drag(dx, dy); });
if (state.overview) paper.turn(true, true);
mapFor(tools);
/** The checkpoint nearest to a place, in the room it is in, or of the whole house where there is no room. */
function checkpointBy(q) {
  const room = ROOM_LIST.find((r) => isIn(r, q, .3)), own = room ? CHECKPOINTS.filter((o) => isIn(room, o, .3)) : [], far = (o) => Math.hypot(o.x - q.x, o.y - q.y);
  return (own.length ? own : CHECKPOINTS).reduce((a, b) => (far(b) < far(a) ? b : a));
}
// On the player's map a press does nothing. For its makers a double click takes him to the room, and with their switch Dev on a press chooses the picture of a room, for a wish about it, once it is no double click.
let picking = 0; const DOUBLE = 300; // ms
canvas.addEventListener('pointerup', (e) => {
  if (!notes || !state.allRooms || !choices() || state.over || !(grip?.far < 8)) return;
  clearTimeout(picking); const r = map.roomAt(e.clientX, e.clientY); if (r) picking = setTimeout(() => { if (choices()) notes.openPicture(r.file); }, DOUBLE);
});
canvas.addEventListener('dblclick', (e) => {
  if (!mapped || !choices() || state.intro || state.scene || state.over) return;
  clearTimeout(picking); e.stopImmediatePropagation(); goTo(checkpointBy(map.at(e.clientX, e.clientY))); // not also a hop there (devtools/hop.js)
});
/** Debug: to a checkpoint at once, with everything he has done kept, or to a `spot` from which he comes back to that checkpoint. */
function goTo(q, spot) { browse?.close(); state.checkpoint = q; state.overview = false; respawn(); Object.assign(player, spot); lookNow(); }
const showWays = createWays({ state, go: goTo, turn: hot ? null : turn });

// the lives: a head for each, and a lost one drops out of its place
const heads = Array.from({ length: LIVES }, () => $('lives').appendChild(document.createElement('i')));
let gift = null; // where a new life came from, a cleaned room's last piece of trash or a face: a head flies up from there
function showLives() {
  $('lives').classList.toggle('endless', !!state.run?.penalty);
  heads.forEach((head, i) => head.classList.toggle('lost', i >= state.lives));
  if (!gift) return;
  const c = state.cam, head = heads[state.lives - 1], b = head.getBoundingClientRect(), x = (gift.x - c.x) * c.scale + innerWidth / 2 - b.x - b.width / 2, y = (gift.y - 1 - c.y) * c.scale + innerHeight / 2 - b.y - b.height / 2; gift = null;
  head.animate([{ transform: `translate(${x}px, ${y}px) scale(.3)` }, { transform: `translate(${x}px, ${y - 60}px) scale(${70 / b.width})`, offset: .35, easing: 'cubic-bezier(.5, 0, .3, 1)' }, { transform: 'none' }], { duration: 1300 });
}
{
  const c = document.createElement('canvas'); c.width = c.height = 128;
  drawHead(c.getContext('2d'), 68, 116, 134);
  $('lives').style.setProperty('--head', `url(${c.toDataURL()})`);
}

// beside the lives: the map, which is also the pause, with the settings in its sky. The makers have a switch of their own in the ground under it
const openIfCan = () => { if (!state.choosing && !state.result && !state.asking) openMap(); };
let summed = ''; // what showSums told last
const makersRow = createTools([
  { label: 'Dev', title: 'Kaikki huoneet näkyvillä. Napsautus avaa pikkukuvan toiveisiin. Kaksoisnapsautus vie huoneeseen myös ilman tätä', on: () => allRooms, run: () => { allRooms = !allRooms; mapFor(mapped); keep(ALL_ROOMS, allRooms ? '1' : '0'); } },
  { label: 'Reitit', title: 'Reitin suunnittelu omalla sivullaan', hide: () => !hot || !allRooms, run: () => open('devtools/route.html', '_blank', 'noopener') },
]);
$('map').onclick = openIfCan;
// Esc is as P, unless something that it shuts is open: the controls, a panel, the log, or the look around the house. It is heard before they shut
addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || e.repeat || input.isOpen() || notes?.room || state.browse || e.target.closest?.('textarea, select, input') || isOut('panel') || isOut('log')) return;
  e.preventDefault(); openIfCan();
}, true);
onLanguage(() => {
  summed = ''; const map = L('Kartta ja tauko', 'Map and pause'), fall = L('Pitkä pudotus tappaa', 'Long falls kill');
  $('map').setAttribute('aria-label', map); $('map').title = `${map} (${L('M, P tai Esc, ohjaimella Start tai Select', 'M, P or Esc, Start or Select on a controller')})`; $('jump').setAttribute('aria-label', L('Hyppy', 'Jump'));
  $('falls').setAttribute('aria-label', fall); $('falls').title = fall; $('hint').textContent = L('Nuolet: liikuta kuvaa · Shift + nuoli: huone kerrallaan · V tai Esc: takaisin Viljoon', 'Arrows: move the view · Shift + arrow: a room at a time · V or Esc: back to Viljo');
});
$('jump').append(iconOf('jump', 52)); $('map').append(iconOf('map', 46));
// how he is moved, in the ground under the map: [what is pressed, what it does]
const keysNow = () => [[L('Nuolet', 'Arrows'), L('kävele / juokse', 'walk / run')], [L('Shift + nuolet', 'Shift + arrows'), L('aina kävely', 'always walk')], [L('Välilyönti', 'Space'), L('hyppy', 'jump')], [L('Alas', 'Down'), L('kyykky', 'crouch')], [L('Alas + välilyönti', 'Down + space'), L('pudottaudu tasolta', 'drop down')]];
const padKeysNow = () => [[L('Sauva', 'Stick'), L('kävele, juokse, kiipeä', 'walk, run, climb')], [L('LB tai X + sauva', 'LB or X + stick'), L('aina kävely', 'always walk')], ['A', L('hyppy', 'jump')], [L('Sauva alas', 'Stick down'), L('kyykky', 'crouch')], [L('Alas + A', 'Down + A'), L('pudottaudu tasolta', 'drop down')]];
const rest = createPause([
  { get label() { return L('Jatka', 'Continue'); }, icon: 'play', get title() { return L('M, P tai Esc, ohjaimella Start tai Select', 'M, P or Esc, Start or Select on a controller'); }, run: openIfCan },
  { get label() { return L('Uusi peli', 'New game'); }, icon: 'fresh', get sure() { return { label: L('Aloita uusi', 'Start over'), tag: L('nykyinen peli hylätään', 'this game is lost') }; }, run: leaveGame },
  { get label() { return L('Tallenna', 'Save'); }, icon: 'save', run: saveCode },
  { get label() { return L('Lataa', 'Load'); }, icon: 'load', run: () => loadCode(true) },
  { get label() { return L('Saavutukset', 'Achievements'); }, icon: 'award', run: () => { if (!state.asking) { state.asking = showAwards({ mode: state.run?.penalty ? 'penalty' : state.level, streak: world.streak ?? 0 }, asked); stir(); } } },
  { get label() { return L('Äänet', 'Sound'); }, icon: () => (isMuted() ? 'mute' : 'sound'), on: () => !isMuted(), run: () => setMuted(!isMuted()) },
  { get label() { return L('Ohjaimet', 'Controls'); }, icon: 'pad', title: 'C', run: () => input.open() },
  { get label() { return L('Kieli', 'Language'); }, icon: 'globe', title: 'Language', many: () => languages().map(({ name, on, choose }) => ({ label: name, chosen: on, run: choose })) },
], () => (input.hasPad() ? padKeysNow() : keysNow()), () => namesOf(ROOM_LIST.find((r) => isIn(r, player))?.file ?? sideOf(player.x)).shown, () => { if (!allIn()) return null; const { places, trash } = tallyOf(world.trash); return [[L('Huoneet', 'Rooms'), ...places], [L('Roskat', 'Trash'), ...trash]]; }); // clean rooms and taken trash
/** Are the choices in sight? They come when the map is wholly open. */
const choices = () => mapOpen() && !paper.moving && !notes?.room && !state.choosing && !state.asking;
// the clock of a speedrun. It goes also in the scenes, and stands while the map is open, in the window of the controls,
// before the game begins, when it is over, and while a room is still on its way
const clock = $('clock'), timeWords = document.createElement('span'), stay = document.createTextNode(''), change = document.createElement('b'), wind = createWind();
const saves = document.createElement('small'); saves.append(iconOf('save', 26)); let savesSeen = ''; timeWords.append(stay, change); clock.append(iconOf('clock', 60), timeWords, saves);
const running = () => !state.choosing && !state.result && !state.intro && !state.over && !notes?.room && !looking() && !waiting();
/** What a death cost is wound on the clock itself: the digits that change are red meanwhile. */
function showClock() {
  clock.hidden = !state.run || !!state.choosing; if (clock.hidden) { wind.stop(); return; }
  const [white, red] = wind.read(state.run); if (stay.data !== white) stay.data = white; if (change.textContent !== red) change.textContent = red;
  clock.classList.toggle('done', state.run.done); const told = savesTold(state.run), key = told.join(); clock.classList.toggle('saved', !!told.length); if (key !== savesSeen) { savesSeen = key; saves.replaceChildren(iconOf('save', 26), ...told.flatMap(([icon, n]) => [iconOf(icon, 22), String(n)])); } // it was saved under a code (saves.js)
}
/** The time that is left in the race at the end. */
function showRace() { const box = $('race'), on = world.finale === 'race' && !state.choosing; box.hidden = !on; if (!on) return; const text = world.race.free ? raceText(world.race.ran + 1e-3) : raceText(world.race.left); if (box.textContent !== text) box.textContent = text; box.classList.toggle('soon', world.race.left < 10); box.classList.toggle('rush', !!state.scene?.paints); }
$('falls').append(iconOf('fall', 36));
const sums = createSums($('sums'));
/** The clean rooms and the taken trash, beside the difficulty. They are not known before every room is in, and go once he has danced in a clean house. */
function showSums() {
  const box = $('sums'), leaves = world.finale && world.finale !== 'clean' ? world.leaves : undefined; box.hidden = !!state.choosing || !allIn() || (!!world.finale && world.finale !== 'clean' && sumsGone(world, t));
  drawAllClear(box.hidden || leaves === undefined || mapOpen() || notes?.room || looking() || state.scene || state.intro || state.over ? null : t - leaves, sums.left);
  const key = `${world.trash.size}/${TRASH.length}`; if (box.hidden || (key === summed && leaves === undefined)) return; summed = key;
  const counts = tallyOf(world.trash); sums.show(counts, leaves, t); box.setAttribute('aria-label', `${L('Huoneita siivottu', 'Rooms cleaned')} ${counts.places.join('/')}, ${L('roskia kerätty', 'trash picked up')} ${counts.trash.join('/')}`);
}
/** The plate of the difficulty, or of the penalty, and under it whether a long fall kills. */
function showLevel() { $('falls').hidden = !!state.choosing || !state.falls; const id = state.run?.penalty ? 'penalty' : state.level, plate = $('level'); plate.hidden = !!state.choosing; if (plate.dataset.level === id) return; plate.dataset.level = id; plate.textContent = NAMES[id]; plate.style.background = SKY[id]; }
addEventListener('pagehide', () => { if (!PREVIEW) keepRun(state.run); });
/** The names are over and the picture is black: the name of the game comes out of the black, for a new game. A speedrun that was his fastest or that of everybody, and new achievements, ask for a name first. */
function over() {
  const run = state.run, id = run?.penalty ? 'penalty' : state.level, awards = PREVIEW || !hasBoard() ? [] : unasked(), out = () => { state.result = null; if (!PREVIEW) forgetGame(); leaveGame(); const dark = document.body.appendChild(document.createElement('div')); dark.id = 'dark'; dark.onanimationend = () => dark.remove(); };
  const world = !!run?.done && !run.saves && !run.named && isFastest(run), timed = world || (hasBoard() && !!run?.done && !run.saves && !run.named && !!run.best); badges.clear();
  if (!timed && !awards.length) { out(); return; }
  const send = (name) => { if (timed) { run.named = true; keepRun(run); } const own = askedAwards(!!name); return name ? sendAll(name, timed ? run : null, own) : null; };
  state.result = createResult({ time: timed ? run.time : null, world, awards, name: nameBefore, send, plate: { name: NAMES[id], color: SKY[id] } }, out);
}
// a focused button would take the jump key as a click
for (const b of document.querySelectorAll('button')) { b.tabIndex = -1; b.addEventListener('pointerdown', (e) => e.preventDefault()); b.addEventListener('focus', () => b.blur()); }

const look = createMoments();
// the addresses in the names of the end can be pressed
const linkOf = (e) => { if (!state.scene || state.overview) return null; const r = canvas.getBoundingClientRect(); return linkAt((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); };
canvas.addEventListener('click', (e) => { const to = linkOf(e); if (to) open(`https://${to}`, '_blank', 'noopener'); }); let hover = null; canvas.addEventListener('pointermove', (e) => { hover = e; });
let tapped = false; const fingers = new Set(); // the picture was touched with a finger, and the fingers on it
canvas.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') { tapped = true; fingers.add(e.pointerId); } }); for (const type of ['pointerup', 'pointercancel']) addEventListener(type, (e) => fingers.delete(e.pointerId), true);
/** What is on that can be passed: the story, a scene, the show of the batteries or the end of a game. */
const passable = () => (ASKED.has('scene') || state.result ? null : state.intro ?? (state.scene ? (state.scene.skip ? state.scene : null) : state.over ? state.ending : world.show && !state.fall && (player.ground || player.ladder) ? world.show : null) ?? null);
let leaning = false; // up or down was held a moment ago
function gain(it) {
  world.items.add(it.id); for (const g of GATES) if (g.look && g.item === it.id) world.open.add(g.id); // smoke is gone at once, a door waits for him
  if (it.id === 'power') world.lift.woke = t;
  gained(it.id); emit(it.sound ?? 'item', { id: it.id, x: it.x, y: it.y });
}
/** Moves a lever, such as the main switch. */
function turn(it, on) {
  if (on && !world.items.has(it.id)) gain(it); else if (!on && world.items.delete(it.id)) emit('item-off', { id: it.id, x: it.x, y: it.y });
}
/** What he carried has got to where it was needed. */
function done({ gate, deed }) {
  if (deed) { gain(ITEMS.find((it) => it.id === deed)); return; }
  world.open.add(gate); world.onOpen(GATES.find((q) => q.id === gate));
}
/** A scene: the first smoke of the west chimney (smoke-scene.js), or the hearth under the thick smoke (hearth-scene.js). He stands still meanwhile. The picture is cut there and back while it is black. */
let scening = null, sceneFrom = 0; const UNSKIPPED = .4; // seconds of a scene that a press does not pass: the jump was meant for the game
function stepScene(passed) {
  const s = state.scene, was = s.on, now = s.still ? t + state.stood : t; if (s.hides) hearFrom(player, t, hiddenFrom(s.since, world.calm)); if (scening !== s) { scening = s; sceneFrom = now; } if (passed && now - sceneFrom > UNSKIPPED && s.skip?.(now)) tracks.hush(); // one that is `still` goes on while the world stands
  const over = s.step(now); if (!s.treads) tread();
  if (over) { s.end(); state.scene = null; s.then?.(); state.safe = Math.max(state.safe, AFTER); document.body.classList.remove('story'); return; }
  if (s.on !== was || s.cut) { state.facade = isOutside(watched()) ? 1 : 0; lookNow(); }
}
/** One step of him in a scene, with these keys; `press`: up works the switch he is at. */
let acted = false; const LOUD = 2; // how much louder than in the game his steps are in a scene
/** His steps are heard in every scene by themselves: after each step of one, unless `act` told of them. A scene that `treads` does it itself. */
function tread() { if (!acted) look.steps(player, hero.phase, LOUD); acted = false; }
function act(keys, press) { acted = true; hearFrom(player, t, world.calm); step(player, keys, world, DT, t); player.press = press ? pressAt(player) : undefined; look(player, world, hero.phase); think(player, t, [], world.items, world.calm); }
/** The house is clean and he has come up to his den: he sleeps (nap.js), and wakes with the lift in mind. */
function sleep() {
  letGo(world, player); msgUntil = 0; state.safe = 0; document.body.classList.add('story');
  state.scene = Object.assign(createNap(player, { act, mood: () => player.minds['loft/valaistus']?.mood }), { then: woken });
}
function woken() {
  world.finale = 'lift'; world.race = undefined; state.checkpoint = TEXT; stepUrge(world, placeNow(), t);
}
/** His wife comes home (home.js), and after the names the game is over. */
function home() {
  const game = state.run ?? state.tally ?? (PREVIEW ? { time: 1754.3, deaths: 12 } : null), id = state.run?.penalty ? 'penalty' : state.level;
  loadFastest(); letGo(world, player); msgUntil = 0; state.safe = 0; world.urge = undefined; if (Math.abs(player.x + 20) > 14 || player.y > .1 || player.y < -9) { Object.assign(player, { x: -17.9, y: 0 }); lookNow(); } // a game loaded anew
  document.body.classList.add('story', 'ending');
  const scene = createHome({ player, world, figure: hero, cam: state.cam, t0: t, game, best: state.run?.saves ? null : state.before ?? null, run: !!state.run, plate: { name: NAMES[id], color: SKY[id] }, from: PREVIEW ? LOOKS[ASKED.get('finale')] ?? 0 : 0 });
  return Object.assign(scene, { then: () => {
    if (LOOKS[ASKED.get('finale')] !== undefined && PREVIEW) { document.body.classList.remove('ending'); state.facade = 0; lookNow(); goTo(YARD_END); world.finale = 'home'; return; } // over and over, to work on it
    over();
  } });
}
const YARD_END = { x: -17.9, y: 0 };
/** What begins by itself on the way from the den to the fountain, or null. */
function raceScene() {
  if (world.finale === 'home') return home();
  if (isTold(player, world)) return { ...createMessage(state.level), then: () => { startRace(world, t, state.level); state.checkpoint = TEXT; } };
  if (isCalling(world)) return createCall(player, world, act);
  const chore = choreAt(player, world, t); if (chore) return createChore(chore, { player, world, figure: hero });
  return isMending(player, world) ? createMending(player, world, act) : null;
}
/** He is at the fountain in time: the clock of a speedrun stops here. */
function there() {
  if (world.timing) { const { ran } = world.race; import('../devtools/runs.js').then((m) => m.showRuns(ran)); }
  world.finale = 'home'; world.race = undefined; player.shouts = false; state.checkpoint = checkpointBy(player); emit('clean');
  if (state.run && !state.run.done) { state.before = bestOf(state.run.penalty ? null : state.run.level); state.run.best = state.before === null || state.run.time < state.before; }
  if (!PREVIEW) { endTrail(state.run); playedThrough(state.run); finished(state.run); } if (state.tally) state.tally.done = true;
}
const placeNow = () => roomOf(player)?.file ?? sideOf(player.x);
/** Takes a piece of trash, and does what follows from it if it was the last of its room, or of the house. */
function collect(q) {
  const clean = tallyOf(world.trash).places[0]; world.trash.add(q.id); cleanedMore(world, clean); markCleaned(state.run, cleanedWith(q, world.trash)); emit('trash', q); (world.taken = (world.taken ?? []).filter((o) => t - o.at < GOING)).push({ q, at: t }); // they rise and fade (trash.js)
  const file = q.file && cleanedBy(q); calmDown(state, world, file, t);
  const life = reward(state, world, file), last = cleared(world, q, t); if (life) { gift = q; emit('life', { x: q.x, y: q.y }); }
  const all = allTaken(world.trash); if (last && !all) emit('room-clean', { x: q.x, y: q.y, wait: life ? .55 : .12 });
  if (all) { emit('clean'); readyAllClear(); world.finale = 'clean'; }
}
const STILL = { x: 0, y: 0, jump: false, held: false }; // nothing pressed
function update(dt) {
  const keys = input.read();
  const passes = stepPass(passable(), keys.jump || tapped, keys.held || fingers.size > 0, dt); tapped = false; // jump or a finger, held (pass.js). The arrows, the stick of a controller and the mouse do not pass a scene: he may be on his way already (Sami 31.12.2026)
  if (state.intro) { const passed = passes; if (passed) tracks.hush(); if (passed || state.intro.step(t)) told(); return; }
  if (state.result) { state.result(keys, dt); return; }
  if (state.scene) { stepScene(passes); return; }
  if (state.overview || notes?.room || looking()) return;
  stepThrown(world, player, dt);
  if (world.show && !state.fall && !state.over) { // he comes down first if he was in the air
    if (!player.ground && !player.ladder) step(player, STILL, world, dt, t); else { const passed = passes; if (stepShow(world, player, dt, passed)) { if (passed) tracks.hush(); state.safe = SAFE_TIME; } }
    return;
  }
  hearFrom(player, t, world.calm); watchHazards(t, player, world.calm); arrived(world, t).forEach(done);
  if (state.fall) {
    rollBoard(player, dt); stepFall(state.fall, dt); carry(state.fall, player); if (state.fall.hard > 5 && t - (state.fall.knocked ?? -1) > .11) { state.fall.knocked = t; emit('thump', { x: player.x, y: player.y, speed: state.fall.hard }); } swayRopes(player, dt);
    if (!state.over && (state.fall.done || (keys.jump && state.fall.age > TUNE.fall.skip))) again();
  }
  if (state.over) { // a press passes the fall first and then the scene; a button held since before is no press
    if (state.ending) { const passed = passes; if (passed) tracks.hush(); if (passed || state.ending.step(t)) restart(); } else if (state.fall.done || state.fall.age > FALLING || (keys.jump && state.fall.age > TUNE.fall.skip)) state.ending = createGameOver(t);
    return;
  }
  if (state.fall || waiting()) return;
  if (!player.behind) { const r = ROOM_LIST.find((q) => isIn(q, player)); for (const id of sightsAt(r, player)) world.seen.add(id); if (!r) for (const q of GATES) if (Math.hypot(q.x - player.x, q.y - player.y) < NEAR) (world.met ??= new Set()).add(q.id); } // the map shows them from now on
  if (state.sceneAt && t >= state.sceneAt && !world.deed) { state.sceneAt = 0; msgUntil = 0; state.scene = createSmokeScene(t, player, state.cam); stepScene(false); document.body.classList.add('story'); return; }
  if (!world.finale && allTaken(world.trash)) world.finale = 'clean'; // the last piece went otherwise than by his taking it, as when a room lost one while the game was kept
  if (isGlad(player, world)) { letGo(world, player); state.safe = 0; state.scene = { ...createCheer(player), then: () => { world.finale = 'bed'; world.leaves = t; state.safe = SAFE_TIME; } }; return; }
  if (sumsGone(world, t) && isBedtime(player, world)) { sleep(); return; }
  const racing = raceScene(); if (racing) { letGo(world, player); state.safe = 0; state.scene = racing; return; }
  const press = Math.abs(keys.y) > .5 && !leaning ? Math.sign(keys.y) : 0; leaning = Math.abs(keys.y) > .5;
  if (press < 0 && asksWhy(player, world.items)) { msgUntil = 0; state.scene = createHearthScene(t, state.cam); stepScene(false); document.body.classList.add('story'); return; } // as often as he likes
  const lock = press > 0 && !player.dance && !player.board?.on && lockAt(player, world); if (lock) unlock(world, player, lock);
  const gate = world.deed?.gate, byHand = world.deed ? goOnDeed(world, player, dt) : null;
  if (world.deed) state.safe = Math.max(state.safe, AFTER + dt); // a moment to get away from who came upon him
  if (byHand && gate) done({ gate: byHand }); else if (byHand) { world.items.delete('flame'); world.burn = 0; gain(ITEMS.find((it) => it.id === byHand)); if (byHand === 'fireWest') state.sceneAt = t + 1.4; }
  world.slides = slidesAt(player, t, player.minds, world.calm);
  const throwing = !world.deed && flingAt(player, t, player.minds, world.calm);
  if (throwing) fling(player, throwing, dt); else if (!world.deed) step(player, keys, world, dt, t);
  swayRopes(player, dt);
  const fell = fallen(player) && state.falls; dread(world, player, t); puzzle(world, player, t); stepThought(world, player, t); stepRecall(world, player, t); if (!player.behind && sumsGone(world, t)) stepUrge(world, placeNow(), t, player.y);
  const ends = world.finale === 'race' && stepRace(world, player, dt, t); if (ends === 'there') there(); else if (ends) { state.scene = createLate(() => { again(); lookNow(); }); return; }
  player.press = press < 0 && !player.dance ? pressAt(player) : undefined;
  const asked = press < 0 && !world.deed && deedAt(player, world.items); if (asked) { gain(asked); if (asked.id === 'code') thinkOf(world, t); }
  player.tune = tuneNow(tuneAt(player), t);
  look(player, world, hero.phase); think(player, t, landed(world, t), world.items, world.calm);
  if (world.left.luu) (world.met ??= new Set()).add(DOG); // told at the very end
  const passed = checkpointAt(player); if (passed && world.finale !== 'lift' && !isBarred(passed, world) && !sunkBy(passed, world.items)) state.checkpoint = passed; // he cannot come back into what kills him at once
  state.safe -= dt;
  const cause = fell ? 'pitkä pudotus' : pitBy(player) ? pitBy(player) : state.safe > 0 || world.lift.shelter > 0 ? null : sunkBy(player, world.items) ?? hitBy(player, t, world.items, world.calm) ?? guardHits(player, world, t);
  if (cause) { die(cause); return; }
  watch(world, player, t);

  if (world.burn > 0 && !world.deed && (world.burn -= dt) <= 0) { world.items.delete('flame'); emit('match-out', player); }
  watchFree(world, t, player.minds);
  if (player.holds && !mayHold(player)) letGo(world, player);
  putBack(world, player); leave(world, player, t);
  const got = pick(world, player, t); if (got) { emit('item', { id: got.id, x: got.x, y: got.y }); if (world.burn > 0) { world.burn = 0; world.items.delete('flame'); emit('match-out', player); } } // the hand holds one thing: it takes the burning match's place
  if (player.behind) return; // the wall is between him and the rest
  const face = takeFace(state, world, player);
  if (face) { gift = { x: face.x, y: face.y + 1 }; emit('life', { x: face.x, y: face.y }); }
  for (const q of TRASH) if (!world.trash.has(q.id) && Math.abs(q.x - player.x) < .8 && q.y - player.y < .9 && player.y - q.y < 1.5 && !heldAt(q, t, player.minds, world.calm)) collect(q);
  for (const it of ITEMS) if (!it.press && reaches(it, player)) {
    if (it.lever) {
      if (press) turn(it, press < 0);
      continue;
    }
    if (it.id === 'flame' && !world.items.has('fireWest')) world.burn = MATCH_TIME;
    if (isBringing(world, { deed: it.id }) || world.items.has(it.id) || (it.id === 'flame' && world.items.has('fireWest'))) continue;
    if (lying(world, it.id, t, player.minds)?.free === false || heldAt(ITEM_HELD[it.id], t, player.minds, world.calm)) continue;
    if (it.needs?.some((n) => !world.items.has(n)) || (it.clean && trashIn(it.clean, world.trash).left)) continue;
    const brought = (it.needs ?? []).filter(isCarried);
    if (!brought.length) { gain(it); if (it.show) { beginShow(world, player, it.id); return; } take(world, it, t); continue; }
    if (it.byHand) { if (!world.deed && mayBegin(it, player)) beginDeed(world, player, it); continue; }
    const [aside, up] = it.spotAt; bring(world, brought, it.x + aside, it.y - up, { deed: it.id }, t);
  }
}

/** What is drawn over the picture of the game: the end of it, or a scene. */
function drawOver(W, H) {
  if (notes?.room) return; const c = state.cam;
  if (state.ending) state.ending.draw(g, W, H, (player.x - c.x) * c.scale + W / 2, (player.y - .5 - c.y) * c.scale + H / 2, t);
  state.scene?.draw(g, W, H, t, c);
}

let onNow = { of: null, from: 0 };
/** Tells the sounds of the animations (scene-sounds.js) which one is on, how far it is, and how long its lead is here. */
function hearScene() {
  const now = t + state.stood, s = state.scene ?? state.intro, fell = state.over && state.fall, of = s ?? world.show ?? (fell || naming); if (onNow.of !== of) onNow = { of, from: now };
  const id = !of ? undefined : s ? s.id : of === world.show ? 'remote' : of === naming ? 'title' : 'gameover';
  const at = s?.at ?? (id === 'remote' ? of.age : id === 'gameover' ? (state.ending ? FALLING + t - state.ending.since : of.age) : now - onNow.from);
  try { tracks.follow(id ? of : null, id, at, state.held ? state.pace ?? 0 : 1, s && s.at === undefined ? s.lead : undefined); } catch (e) { if (!onNow.broke) console.error('scene sounds', e); onNow.broke = true; } // the animation goes on without them
}

const DT = 1 / 60;
let keptAt = 0; // when the game was last kept
/** Is a game going on that is to be kept? A page left at the choice comes back to the game before it, and one that only looks at the story forgets nothing. */
const keeps = () => !PREVIEW && !state.choosing && !state.intro && !state.over && (!ASKED.has('intro') || Math.hypot(state.checkpoint.x - START.x, state.checkpoint.y - START.y) > 2);
addEventListener('pagehide', () => { if (keeps()) saveGame(state, t); });
let last = performance.now(), left = 0;
// While the game stands under the panel of wishes a picture is drawn only for STIRRED ms after something
// that may change it: a touch, a key, a slider, a room put together anew.
const STIRRED = 1500;
let paused = false, resting = false, drawUntil = 0;
function stir() {
  drawUntil = performance.now() + STIRRED;
  if (resting) { resting = false; last = performance.now(); requestAnimationFrame(frame); }
}
for (const type of ['pointerdown', 'pointerup', 'click', 'keydown', 'input', 'change', 'resize']) addEventListener(type, stir, true);
addEventListener('pointermove', (e) => { if (e.buttons) stir(); }, true);
on('room', stir);
function frame(now) {
  const dt = Math.max(0, Math.min(.1, (now - last) / 1000)); last = now; left += dt;
  while (left >= DT) {
    left -= DT; if (!paused && !notes?.frozen && !state.held) { if (((world.show && !state.scene) || state.scene?.still) && !state.overview && !state.fall) state.stood += DT; else t += DT; } else if (mapOpen()) state.stood += DT; stepPaper(DT);
    input.poll(DT);
    if (notes?.room) continue;
    stepPause(); rest.open !== choices() && (choices() ? rest.show() : rest.close());
    if (state.asking) { state.asking({ ...input.read(), side: input.side() }, DT); continue; }
    if (input.pressed('map') || input.pressed('pause')) { openIfCan(); continue; }
    if (page && input.isMaker()) { if (input.pressed('debug')) page.setPortal('debug', !page.portal.debug); if (input.pressed('gizmos')) state.gizmos = !state.gizmos; }
    if (input.pressed('controls')) input.open();
    if (input.pressed('rec')) video.turn();
    if (rest.open && !input.isOpen()) { const side = input.side(); if (side) rest.step(side, 0); for (const [id, dy] of [['up', -1], ['down', 1]]) if (input.pressed(id)) rest.step(0, dy); if (input.pressed('jump')) { rest.choose(); continue; } } // the jump that chose is not made
    if (state.choosing && !paper.moving && !input.isOpen()) state.choosing(input.read(), t + state.stood);
    if (!paused && !input.isOpen()) { if (running()) { tick(state.run, DT); stepTrail(state.run); tick(state.tally, DT); wind.tick(DT); } update(DT); }
  }
  playMusic(state.scene?.tune !== undefined ? state.scene.tune : state.fall || state.over || notes?.room || state.intro || state.choosing ? null : world.items.has('power') && inCar(player, world.lift) ? 'lift' : tuneAt(player), state.scene?.music ? { ...state.scene.music, held: !!state.held } : undefined);
  hearScene();
  const ratio = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight;
  if (canvas.width !== Math.round(W * ratio) || canvas.height !== Math.round(H * ratio)) { canvas.width = Math.round(W * ratio); canvas.height = Math.round(H * ratio); }
  g.setTransform(ratio, 0, 0, ratio, 0, 0);

  const ease = (rate) => 1 - Math.exp(-rate * dt), c = state.cam;
  stepFollow(follow, player, storey, running() && !state.fall && !world.show ? player.vx : 0, dt, isLoose, isWay);
  const goal = aim(W, H), from = c.x;
  for (const k of ['x', 'y', 'scale']) c[k] = state.intro || state.scene?.on ? goal[k] : c[k] + (goal[k] - c[k]) * ease(k === 'x' ? 5 : 7); // the story moves the camera itself
  if (goal.soft) { c.x = from; pullTo(c, goal.x, dt); } else c.vx = dt > 0 ? (c.x - from) / dt : 0; // the speed it goes on with into a room
  stepFrame(ease(7));
  state.facade += ((isOutside(watched()) || earthRound(watched()) ? 1 : 0) - state.facade) * ease(7);
  state.ground += ((!looking() && !isUnder(watched()) ? 1 : 0) - state.ground) * ease(7);
  state.t = t; state.free = notes?.room ? undefined : { ...rest.room, foot: rest.room.foot + makersRow.height };
  if (keeps()) { savePlace(state.checkpoint); if (now - keptAt > 1000) { keptAt = now; saveGame(state, t); } }
  state.row = !notes?.room && !looking();
  Object.assign(pad, input.padNow());
  if (state.overview && paper.moving) { // the game as it is, and the map on its way over it
    if (state.choosing) { g.fillStyle = '#070b20'; g.fillRect(0, 0, W, H); } else { state.overview = false; draw(g, W, H, state); drawOver(W, H); state.overview = true; }
    paper.draw(g, W, H, ratio, ...pocket(W, H), c.scale, (m) => map.draw(m, W, H, { ...state, unfolding: true }));
  } else draw(g, W, H, state);
  if (!state.overview) drawOver(W, H);
  notes?.draw(g, W, H);
  if (!state.overview) input.drawStick(g); drawPass(g, W, H, t + state.stood, dt, !state.overview && !notes?.room && !!passable(), matchMedia('(pointer: coarse)').matches && !pad.on);

  canvas.style.cursor = notes?.room ? notes.cursor : (state.overview && state.allRooms) || (hover && linkOf(hover)) ? 'pointer' : '';
  showLives(); showClock(); showRace(); showLevel(); showSums(); badges.step(dt, !state.scene && !state.intro && !state.choosing && !state.result && !state.overview && !state.ending && !notes?.room); document.body.classList.toggle('mapping', mapOpen() && !paper.moving); document.body.classList.toggle('unfolding', mapOpen() && paper.moving); makersRow.show(mapped && choices());
  $('lives').setAttribute('aria-label', state.run?.penalty ? L('Elämät eivät lopu', 'Endless lives') : `${L('Elämiä', 'Lives')} ${state.lives}`);
  $('items').setAttribute('aria-label', inRow(world).map(calledOf).join(', '));
  $('hint').hidden = !looking();
  if (t > msgUntil) $('msg').hidden = true;
  $('wait').hidden = !waiting(); showWays();
  if (paused && !mapOpen() && now > drawUntil && !input.isOpen()) { resting = true; listen(); } else requestAnimationFrame(frame);
}
/** While no picture is drawn, a controller is still heard: it has no events of its own. */
function listen() { if (!resting || !input.hasPad()) return; if (input.padMoves()) stir(); else requestAnimationFrame(listen); }
addEventListener('gamepadconnected', stir);
if (PREVIEW && ASKED.has('scene')) Promise.all([import('../devtools/scenes.js'), import('./loading.js').then((m) => m.loadAll())]).then(([m]) => { // localhost:8795/?scene=nap: one animation alone, over and over (devtools/scenes.html)
  const id = ASKED.get('scene'); if (!m.isKnown(id)) return; goTo(START);
  m.play(id, { state, player, hero, act, tread, knock, lookNow, logo, bare() { state.overview = true; state.bare = { at: null }; map.open(); paper.turn(true, true); }, fresh: () => (state.world = world = newWorld()), get now() { return t; }, set now(v) { t = v; } });
}).catch((e) => console.error('scene', e));
else if (PREVIEW) import('./loading.js').then((m) => m.loadAll()).then(() => { // localhost:8795/?finale: at the foot of the passage, with everything done, ?finale=race: awake in the den, and ?finale=home, rooms, lift, night or names: the end from there, over and over
  for (const q of TRASH) world.trash.add(q.id); for (const id of ['power', 'boots']) world.items.add(id); for (const q of GATES) world.open.add(q.id); const ask = ASKED.get('finale'), timed = ask === 'time', race = ask === 'race' || timed, end = LOOKS[ask] !== undefined; world.finale = end ? 'home' : race ? 'lift' : 'bed'; if (timed) { world.timing = true; import('../devtools/runs.js').then((m) => m.showRuns()); } goTo(end ? YARD_END : race ? TEXT : FOOT);
}).catch((e) => console.error('finale', e));
if (kept?.paused) paused = true;
requestAnimationFrame(frame);
