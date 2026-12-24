import { LIFT, TRASH, ITEMS, reaches, allIn, CHECKPOINTS, GATES, ROOM_LIST, START, X_MIN, X_MAX } from './level.js';
import { createPlayer, createLift, inCar, step } from './player.js';
import { createBooks } from './books.js';
import { LIVES, MATCH_TIME, SAFE_TIME, hitBy, heldAt, think, checkpointAt, roomOf } from './danger.js';
import { loadHouse } from './loading.js';
import { trashIn } from './registry.js';
import { arrived, bring, inRow, isBringing, isCarried, take } from './carried.js';
import { emit, on } from './events.js';
import { createMoments, watchHazards } from './moments.js';
import { hearFrom, isMuted, playMusic, setMuted, setPaused } from './audio.js';
import { createInput } from './input.js';
import { createFall, stepFall, carry } from './ragdoll.js';
import { drawHead } from './hero.js';
import { TUNE, loadTune, applyTune } from './tune.js';
import { savePlace, loadPlace } from './save.js';
import { draw, hero, isOutside, isUnder } from './render.js';

const $ = (id) => document.getElementById(id);
const canvas = $('view'), g = canvas.getContext('2d');
const input = createInput(canvas, $('jump'));
const player = createPlayer(START);
let msgUntil = 0, rattled = 0, t = 0;
const say = (text, seconds = 2) => { $('msg').textContent = text; $('msg').hidden = false; msgUntil = t + seconds; };
const NEED = { cellarKey: 'kellarin avaimen', crowbar: 'sorkkaraudan', boots: 'kumisaappaat', atticKey: 'ullakon avaimen', fireWest: 'savua länsitakasta', fireOut: 'keskitakan sammuksiin' };
const newWorld = () => ({
  items: new Set(), open: new Set(), trash: new Set(), lift: createLift(), books: createBooks(), burn: 0, flights: [],
  onPassage: () => { emit('passage', player); say('Kirjahylly liukuu sivuun: salakäytävä!', 3); },
  onLift: (why) => { if (why === 'power') say('Hississä ei ole sähköä'); },
  onUse: (gate) => {
    if (!isCarried(gate.item)) return false;
    bring(world, [gate.item], gate.x + gate.w / 2, gate.y + gate.h / 2, { gate: gate.id }, t); return true;
  },
  onOpen: (gate) => { emit('open', { id: gate.id, x: gate.x, y: gate.y }); },
  onLocked: (gate) => {
    if (t <= Math.max(msgUntil, rattled)) return;
    rattled = t + 1.2; emit('locked', { id: gate.id, x: gate.x, y: gate.y });
    if (gate.unpowered && world.items.has('power')) say(`${gate.label}: sähkölukko pitää kiinni, kun virta on päällä`, 1.2);
    else if (gate.item) say(`${gate.label}: tarvitset ${NEED[gate.item]}`, 1.2);
  },
});
let world = newWorld();
const state = { cam: { x: START.x, y: -3, scale: 40 }, player, world, t: 0, facade: 1, ground: 1, overview: false, arrows: false, lives: LIVES, safe: 0, row: true, checkpoint: START, over: false, fall: null, debug: false };
window.hangover = state;
// the portal grants debug only on the author's own page; unframed it is free
const trip = () => { if (!state.fall && !state.over && !state.overview) knock({ x: player.x + player.face * .6 - .05, y: player.y - .5, w: .1, h: .5 }); };
// plans and wishes of the rooms, only on the development server
let notes = null;
const hot = location.port === '8795' ? await import('../devtools/hot.js').catch((e) => { console.error('hot', e); }) : null;
if (hot) import('../devtools/notes.js').then((m) => { notes = m.createNotes({ canvas, state, redraw: stir, fresh: freshRoom, visit, reload: () => hot.again(state, { t, paused, news: true }), kept }); }).catch((e) => console.error('notes', e));
let page = null, tuning = null; // the portal's plugin, and the panel once debug is first on
Promise.all([import('https://plugins.game.bigbools.fi/portal-events/v1/index.js'), loadTune()]).then(([plugin]) => {
  page = plugin;
  if (kept?.tune) applyTune(kept.tune);
  if (kept?.debug) page.setPortal('debug', true);
  page.onPortal('debug', async (on) => {
    state.debug = on; stir();
    if (on) tuning ??= import('./tuning.js').then((m) => m.createTuning({ say, fall: trip }));
    (await tuning)?.(state.debug);
  });
}).catch((e) => console.error('portal-events', e));
input.ready.catch((e) => { console.error('controls', e); say('Ohjaimet eivät latautuneet. Lataa sivu uudelleen', 1e9); });

function respawn() {
  Object.assign(player, createPlayer(state.checkpoint));
  player.limp = state.fall = null; world.lift.riding = false; state.safe = SAFE_TIME;
  emit('back', player);
}
function knock(cause) { state.fall = createFall(player, hero.skeleton, t, cause, world); carry(state.fall, player); }
function die(cause) {
  knock(cause); emit('die', { label: cause, x: player.x, y: player.y });
  state.lives--; world.burn = 0; world.items.delete('flame');
  if (state.lives > 0) { say(`Auts: ${cause}. Elämiä ${state.lives}`, 1.5); return; }
  state.over = true; emit('over');
  say(`Peli ohi: ${cause}. Roskia ${world.trash.size}/${TRASH.length}. Hyppy aloittaa alusta`, 1e9);
}
function restart() {
  state.world = world = newWorld();
  Object.assign(state, { lives: LIVES, checkpoint: START, over: false });
  respawn(); say('Uusi aamu', 1.5);
}
/** One room as it was in the morning: its trash and quest things are back. If he
 *  is in it, he starts at its checkpoint with all his lives. Doors stay as they are. */
function freshRoom(r) {
  const inside = (q) => q.x > r.x && q.x <= r.x + r.w && q.y > r.y && q.y <= r.y + r.h + .3;
  for (const id of world.trash) if (id.startsWith(`${r.file}/`)) world.trash.delete(id); // the room itself may not be in yet
  for (const it of ITEMS) if (inside(it)) { world.items.delete(it.id); if (it.id === 'flame') world.burn = 0; }
  world.flights = [];
  if (inside({ x: LIFT.x + LIFT.w / 2, y: LIFT.stops[1] })) world.lift.blown = world.lift.sparked = undefined; // where the top button blows
  if (inside(player) || state.over) { Object.assign(state, { lives: LIVES, over: false }); respawn(); }
  say(`${r.name}: alusta`, 1.5);
}
/** Brings him to a room's westernmost checkpoint on the floor, with the room as it
 *  was in the morning and the game running. */
function visit(r) {
  const own = CHECKPOINTS.filter((q) => q.x > r.x && q.x < r.x + r.w && Math.abs(q.y - r.y - r.h) < .3);
  state.checkpoint = own.length ? own.reduce((a, b) => (b.x < a.x ? b : a)) : { x: r.x + 1.2, y: r.y + r.h };
  Object.assign(player, { x: state.checkpoint.x, y: state.checkpoint.y }); state.overview = false;
  freshRoom(r); if (paused) $('pause').click();
}
const place = loadPlace();
if (place) {
  state.checkpoint = place; respawn();
  const out = isOutside(player) ? 1 : 0;
  Object.assign(state, { facade: out, ground: isUnder(player) ? 0 : 1 }); Object.assign(state.cam, { x: player.x, y: player.y - 4.5 });
}
const kept = hot?.goOn(state) ?? null;
if (kept) t = kept.t;

loadHouse(() => player);
// he stands still while the room he is in, or about to enter, is not in yet
const waiting = () => [0, .25].some((ahead) => { const r = roomOf({ x: player.x + player.vx * ahead, y: player.y }); return r && !r.ready; });

// debug: a press on the map goes to the nearest checkpoint of the room pressed,
// or of the whole house where there is no room
canvas.addEventListener('pointerup', (e) => {
  if (!state.overview || !state.debug || state.over || notes?.room) return;
  const box = canvas.getBoundingClientRect(), c = state.cam;
  const x = (e.clientX - box.left - box.width / 2) / c.scale + c.x, y = (e.clientY - box.top - box.height / 2) / c.scale + c.y;
  const inside = (r, q) => q.x > r.x && q.x < r.x + r.w && q.y > r.y && q.y <= r.y + r.h + .3;
  const room = ROOM_LIST.find((r) => inside(r, { x, y })), own = room ? CHECKPOINTS.filter((q) => inside(room, q)) : [];
  const far = (q) => Math.hypot(q.x - x, q.y - y);
  state.checkpoint = (own.length ? own : CHECKPOINTS).reduce((a, b) => (far(b) < far(a) ? b : a));
  state.overview = false; respawn(); Object.assign(c, { x: player.x, y: player.y - 4.5 });
});

// the lives: a head for each, and a lost one drops out of its place
const heads = Array.from({ length: LIVES }, () => $('lives').appendChild(document.createElement('i')));
{
  const c = document.createElement('canvas'); c.width = c.height = 128;
  drawHead(c.getContext('2d'), 68, 116, 134);
  $('lives').style.setProperty('--head', `url(${c.toDataURL()})`);
}

const toggle = (key) => { state[key] = !state[key]; };
$('map').onclick = () => toggle('overview');
$('arrows').onclick = () => toggle('arrows');
const showSound = () => { $('sound').textContent = isMuted() ? 'Äänet pois' : 'Äänet'; };
$('sound').onclick = () => { setMuted(!isMuted()); showSound(); };
showSound();
$('pause').onclick = () => {
  paused = !paused; setPaused(paused);
  $('pause').textContent = paused ? 'Jatka' : 'Tauko'; $('pause').setAttribute('aria-pressed', paused);
  if (!paused) input.read(); // a jump touched during the pause is not made now
};
$('controls').onclick = () => input.open();
const KEY_HINT = $('hint').textContent, PAD_HINT = 'Sauva: kävele, juokse ja kiipeä · A: hyppy · sauva alas: kyykky · alas + A: pudottaudu tasolta · Y: koko talo · X: reittinuolet · Start: ohjaimet';
// a focused button would take the jump key as a click
for (const b of document.querySelectorAll('button')) { b.tabIndex = -1; b.addEventListener('pointerdown', (e) => e.preventDefault()); b.addEventListener('focus', () => b.blur()); }

const look = createMoments();
let leaning = false; // up or down was held a moment ago
function gain(it) { world.items.add(it.id); emit('item', { id: it.id, x: it.x, y: it.y }); if (it.say) say(it.say, 3); }
/** What he carried has got to where it was needed. */
function done({ gate, deed }) {
  if (deed) { gain(ITEMS.find((it) => it.id === deed)); return; }
  world.open.add(gate); world.onOpen(GATES.find((q) => q.id === gate));
}
function update(dt) {
  const keys = input.read();
  if (state.overview || notes?.room) return;
  hearFrom(player); watchHazards(t, player); arrived(world, t).forEach(done);
  if (state.fall) {
    stepFall(state.fall, dt); carry(state.fall, player);
    if (!state.over && (state.fall.done || (keys.jump && state.fall.age > TUNE.fall.skip))) respawn();
  }
  if (state.over) { if (keys.jump && state.fall.age > TUNE.fall.skip) restart(); return; }
  if (state.fall || waiting()) return;
  const press = Math.abs(keys.y) > .5 && !leaning ? Math.sign(keys.y) : 0; leaning = Math.abs(keys.y) > .5;
  step(player, keys, world, dt);
  look(player, world, hero.phase); think(player, t);
  state.checkpoint = checkpointAt(player) ?? state.checkpoint;
  state.safe -= dt;
  const cause = state.safe > 0 || world.lift.shelter > 0 ? null : hitBy(player, t, world.items);
  if (cause) { die(cause); return; }

  if (world.burn > 0 && (world.burn -= dt) <= 0) { world.items.delete('flame'); emit('match-out', player); say('Tikku paloi loppuun. Hae liedeltä uusi', 3); }
  for (const q of TRASH) if (!world.trash.has(q.id) && Math.abs(q.x - player.x) < .8 && q.y - player.y < .9 && player.y - q.y < 1.5 && !heldAt(q, t, player.minds)) {
    world.trash.add(q.id); emit('trash', q);
    if (allIn() && world.trash.size === TRASH.length) { emit('clean'); say('Talo on siisti. Nyt särkylääke ja sänkyyn.', 8); }
  }
  for (const it of ITEMS) if (reaches(it, player)) {
    if (it.lever) {
      if (press < 0 && !world.items.has(it.id)) gain(it); else if (press > 0 && world.items.delete(it.id)) emit('item-off', { id: it.id, x: it.x, y: it.y });
      continue;
    }
    if (it.id === 'flame' && !world.items.has('fireWest')) world.burn = MATCH_TIME;
    if (isBringing(world, { deed: it.id }) || world.items.has(it.id) || (it.id === 'flame' && world.items.has('fireWest'))) continue;
    const missing = (it.needs ?? []).filter((n) => !world.items.has(n)).map((n) => ITEMS.find((o) => o.id === n).name);
    if (missing.length) { if (t > msgUntil) say(`${it.spot}: puuttuu ${missing.join(', ')}`, 1.2); continue; }
    if (it.clean && trashIn(it.clean, world.trash).left) { if (t > msgUntil) say(`${it.spot}: huoneessa on vielä roskaa`, 1.2); continue; }
    const brought = (it.needs ?? []).filter(isCarried);
    if (!brought.length) { gain(it); take(world, it, t); continue; }
    const [aside, up] = it.spotAt; bring(world, brought, it.x + aside, it.y - up, { deed: it.id }, t);
    if (it.id === 'fireWest') { world.items.delete('flame'); world.burn = 0; }
  }
}

const DT = 1 / 60;
let last = performance.now(), left = 0;
// While the game is paused a picture is drawn only for STIRRED ms after something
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
    left -= DT; if (!paused && !notes?.frozen) t += DT;
    input.poll(DT);
    if (notes?.room) continue;
    if (input.pressed('map')) toggle('overview');
    if (input.pressed('arrows')) toggle('arrows');
    if (page && input.pressed('debug') && (!page.portal.embedded || page.portal.canWrite)) page.setPortal('debug', !page.portal.debug);
    if (input.pressed('controls')) input.open();
    if (!paused && !input.isOpen()) update(DT);
  }
  playMusic(world.items.has('power') && !state.fall && !state.over && !notes?.room && inCar(player, world.lift) ? 'lift' : null);
  const ratio = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight;
  if (canvas.width !== Math.round(W * ratio) || canvas.height !== Math.round(H * ratio)) { canvas.width = Math.round(W * ratio); canvas.height = Math.round(H * ratio); }
  g.setTransform(ratio, 0, 0, ratio, 0, 0);

  const ease = (rate) => 1 - Math.exp(-rate * dt), c = state.cam;
  const goal = notes?.room ? notes.camera(W, H) : state.overview
    ? { x: (X_MIN + X_MAX) / 2, y: -17, scale: Math.min(W / (X_MAX - X_MIN + 4), H / 98) }
    : { x: player.x + player.face * 1.5, y: player.y - 4.5, scale: Math.max(22, Math.min(H / 16, W / 14)) };
  for (const k of ['x', 'y', 'scale']) c[k] += (goal[k] - c[k]) * ease(k === 'x' ? 5 : 7);
  state.facade += ((!state.overview && isOutside(notes?.room ? notes.spot : player) ? 1 : 0) - state.facade) * ease(7);
  state.ground += ((!state.overview && !isUnder(notes?.room ? notes.spot : player) ? 1 : 0) - state.ground) * ease(7);
  state.t = t;
  savePlace(state.checkpoint); state.row = !notes?.room;
  draw(g, W, H, state);
  notes?.draw(g, W, H);
  input.drawStick(g);

  canvas.style.cursor = state.overview && state.debug ? 'pointer' : '';
  heads.forEach((head, i) => head.classList.toggle('lost', i >= state.lives));
  $('lives').setAttribute('aria-label', `Elämiä ${state.lives}`);
  $('items').setAttribute('aria-label', inRow(world).map((id) => ITEMS.find((i) => i.id === id).name).join(', '));
  const hint = input.hasPad() ? PAD_HINT : KEY_HINT;
  if ($('hint').textContent !== hint) $('hint').textContent = hint;
  if (t > msgUntil) $('msg').hidden = true;
  $('wait').hidden = !waiting();
  if (paused && now > drawUntil && !input.isOpen()) resting = true; else requestAnimationFrame(frame);
}
if (kept?.paused) $('pause').click();
requestAnimationFrame(frame);
