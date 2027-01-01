// Plays the sounds in sounds/. common.js there is for the whole game, and a file
// named after a room comes in after the room. A sound is a function of the
// tools made in `tools` below.
import { on } from './events.js';
import { heardAt, setCue } from './moments.js';
import { CALMING, hazardAt, isCalm } from './danger.js';
import { HEARD, noise, SOUNDING, WHOLE, within } from './noises.js';
import { isSilent } from './solo.js';
import TUNES from './sounds/music.js';
import { TUNED } from './rooms/tuned.js';
import { TUNE, volumeOf } from './tune.js';
import { lengthOf, measured, playParts, written } from './sound-parts.js';

const VOLUME = .7, KEY = 'hangover.mute';
const common = new Map(), byLabel = new Map(), samples = new Map(), latest = new Map(), broken = new Set();
// what has been recorded, by the name of the sound it stands in for
const recorded = new Set();
let turns = 0; // how many times a recording has been made or dropped here: a list asked for before that is old, and is asked for again
const loadRecorded = async () => {
  try { for (let asked = -1; asked !== turns;) { asked = turns; const names = await (await fetch(new URL('./sounds/files/index.json', import.meta.url), { cache: 'no-store' })).json(); if (asked === turns) { recorded.clear(); names.forEach((n) => recorded.add(n)); } } } catch (e) { console.error('sounds/files/index.json', e); }
};
loadRecorded();
/** The file name of a sound's recording: letters and hyphens only. */
export const recordingOf = (name) => name.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, (m) => (/^[\u0300-\u036f]+$/.test(m) ? '' : '-'));
export const setRecorded = (file, on) => { turns++; samples.delete(`${file}.wav`); on ? recorded.add(file) : recorded.delete(file); };
export const isRecorded = (file) => recorded.has(file);
/** Which of a sound's versions is heard: 'code' as it is made, 'recording' one's own (files/), 'parts' as changed in the editor, 'sound' another in its place.
 *  TUNE.sounds[name].use tells it; without that a recording is heard if there is one. The versions that are not in use are kept. */
export function sourceOf(name) {
  const own = TUNE.sounds[name], use = own?.use, there = recorded.has(recordingOf(name));
  if (use === 'code' || (use === 'parts' && own.parts) || (use === 'sound' && own.sound) || (use === 'recording' && there)) return use;
  return there ? 'recording' : 'code';
}
const strangers = new Map(); // sounds of rooms that are not in yet
const codeNow = (name) => { const [file, label, cue] = name.split('/'); return label ? byLabel.get(`${file}/${label}`)?.[cue] ?? strangers.get(name) : common.get(name); };
/** The function of a sound by its name, also of a room that is not in yet. */
export async function codeOf(name) {
  const now = codeNow(name); if (now) return now;
  const [file, label, cue] = name.split('/'), fn = label && (await import(`./sounds/${file}.js`)).default[label]?.[cue];
  if (typeof fn !== 'function') throw new Error(`no sound ${name}`); strangers.set(name, fn); return fn;
}
/** Makes a sound with the tools s, whichever version of it is heard. fn: its function. seen: those that it stands in for. */
function perform(s, fn, detail, name, seen = []) {
  const own = TUNE.sounds[name], use = seen.includes(name) ? 'code' : sourceOf(name);
  if (use === 'recording') s.file(`${recordingOf(name)}.wav`, { gain: .9 });
  else if (use === 'parts') playParts(s, own.parts, own.dice);
  else if (use === 'code') fn(s, detail);
  else if (own.sound.startsWith('files/')) s.file(own.sound.slice(6), { gain: .9 });
  else {
    const other = codeNow(own.sound), go = (f) => perform(s, f, detail, own.sound, [...seen, name]);
    if (other) go(other); else codeOf(own.sound).then(go).catch((e) => console.error(`sound ${name}`, e)); // a moment late the first time
  }
}
/** A sound as it is heard now, as a function whose every other sound is here. */
async function heardAs(name) {
  const fn = await codeOf(name);
  for (let n = name, seen = []; sourceOf(n) === 'sound' && !seen.includes(n);) { seen.push(n); n = TUNE.sounds[n].sound; if (n.startsWith('files/')) break; await codeOf(n); }
  return (s, d) => perform(s, fn, d, name);
}
/** The parts of a sound as it is heard now; null if it goes on by itself. late: seconds that all of it waits. */
export const partsOf = async (name, late) => written(await heardAs(name), late);
/** The same with the limits it varies in, { parts, dice }. code: as its code makes it. */
export const variedOf = async (name, code = false) => measured(code ? await codeOf(name) : await heardAs(name));
let soon = []; // recordings fetched as soon as there is sound
let ctx = null, master = null, heard = null, hiss = null, me = { x: 0, y: 0 }, time = 0, muted = false, paused = false;
try { muted = localStorage.getItem(KEY) === '1'; } catch { /* sounds are on */ }

// silent while the game is paused or its tab is hidden
const settle = () => { if (ctx) (paused && !listening && !staying) || document.hidden ? ctx.suspend() : ctx.resume(); };
function wake() {
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain(); master.gain.value = muted ? 0 : VOLUME;
    heard = ctx.createDynamicsCompressor(); master.connect(heard).connect(ctx.destination);
    hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    fetchSoon(); drawTunes();
  }
  settle();
}
for (const type of ['pointerup', 'keydown']) addEventListener(type, wake, true);
document.addEventListener('visibilitychange', settle);

let hall = { tail: 0, buffer: null };
// What a stone room answers to a clap: noise from both sides that dies away.
function echo(tail) {
  if (hall.tail === tail) return hall.buffer;
  const buffer = ctx.createBuffer(2, Math.ceil(ctx.sampleRate * tail), ctx.sampleRate);
  for (const c of [0, 1]) { const d = buffer.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; }
  hall = { tail, buffer }; return buffer;
}
function fetchSample(name, then, failed) {
  samples.set(name, null);
  fetch(new URL(`./sounds/files/${name}`, import.meta.url)).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then((b) => ctx.decodeAudioData(b)).then((b) => { samples.set(name, b); then?.(); }).catch((e) => { console.error(`sounds/files/${name}`, e); failed?.(e); });
}
const fetchSoon = () => { if (ctx) for (const name of soon) if (!samples.has(name)) fetchSample(name); };
// What is sounding: { out, side, loud, reach, whose, x, y, h, of, at }. It gets louder and quieter and goes from side to side as he and what
// makes it move: `of` is the hazard as its room made it. A hazard's sound (h) fades away when he leaves the room
let ringing = [];
/** A sound of a hazard (whose) goes by its reach, and any other by the square of the distance. */
const loudAt = (loud, dx, dy, reach, whose) => loud * (whose.length ? within(reach, dx, dy) : 1 / (1 + (Math.hypot(dx, dy) / HEARD) ** 2 * 2)), sideAt = (dx) => Math.max(-.8, Math.min(.8, dx / 14));
const GLIDE = .04; // seconds in which a sound follows
const LONGEST = 12; // seconds a sound is followed
function hush() {
  if (!ringing.length || ctx?.state !== 'running') return;
  const now = ctx.currentTime;
  ringing = ringing.filter((q) => {
    if (now - q.at > LONGEST) return false;
    if (q.h && isCalm(q.of ?? q.h, calm)) { q.out.gain.setTargetAtTime(0, now, CALMING / 4); return false; }
    if (q.h && !heardAt(q.of ?? q.h, me)) { q.out.gain.setTargetAtTime(0, now, .06); return false; }
    if (q.of) { const h = hazardAt(q.of, time, me.minds); q.x = h.x + h.w / 2; q.y = h.y + h.h / 2; }
    const gain = silentNow(q.whose) ? 0 : loudAt(q.loud, q.x - me.x, q.y - me.y, q.reach, q.whose), pan = sideAt(q.x - me.x);
    if (Math.abs(gain - q.gain) > q.loud * .004 || (!gain && q.gain)) { q.gain = gain; q.out.gain.setTargetAtTime(gain, now, GLIDE); }
    if (Math.abs(pan - q.pan) > .004) { q.pan = pan; q.side.pan.setTargetAtTime(pan, now, GLIDE); }
    return true;
  });
}
/** The slider of a hazard's sounds: [value, least, most], or null for one that has none. The value is `volume` of its sounds, usually 1. */
export const LOUD = 'äänenvoimakkuus';
export const loudness = (file, label) => { const own = byLabel.get(`${file}/${label}`); return own ? [own.volume ?? 1, 0, 3] : null; };
const loudOf = (file, label) => TUNED[file]?.[`knob:${label}`]?.[LOUD] ?? loudness(file, label)?.[0] ?? 1;
/** Are all the hazards a sound belongs to silent (solo.js)? A sound of no hazard never is. */
const silentNow = (whose) => whose.length > 0 && whose.every(isSilent);
/** The slider of how far they are heard, in tiles: `reach` of its sounds, usually the whole room. */
export const REACH = 'kuuloetäisyys';
export const reachOf = (file, label) => { const own = byLabel.get(`${file}/${label}`); return own ? [own.reach ?? WHOLE, 1, WHOLE, .5] : null; };
const farOf = (file, label) => TUNED[file]?.[`knob:${label}`]?.[REACH] ?? reachOf(file, label)?.[0] ?? WHOLE;
/** The tools of one sound, `loud` times as loud as made and heard `reach` tiles away, heard from where it happens. Times are seconds. */
function tools(at, loud, reach, whose) {
  const x = at?.x ?? me.x, y = at?.y ?? me.y, gain = silentNow(whose) ? 0 : loudAt(loud, x - me.x, y - me.y, reach, whose), pan = sideAt(x - me.x);
  const out = ctx.createGain(); out.gain.value = gain;
  const side = ctx.createStereoPanner(); side.pan.value = pan;
  out.connect(side).connect(master);
  // what he does himself stays with him
  if (at?.h || x !== me.x || y !== me.y) ringing.push({ out, side, loud, reach, whose, x, y, gain, pan, h: at?.h, of: at?.of, at: ctx.currentTime });
  return { ...toolsOf(ctx, out), drone: (name, { gain: own, top, ...how }) => drone(name, own * gain, top, how) };
}
const SWELL = Float32Array.from({ length: 33 }, (_, i) => Math.sin(i / 64 * Math.PI)); // two of these across each other are as loud as one alone
const CUT_SHORT = .02; // seconds in which a recording that is cut short goes silent
function toolsOf(ctx, out) {
  // quick up, then a fade to nothing
  const shape = (gain, start, time, rise = Math.min(.008, time / 4), even) => { const g = ctx.createGain(); g.gain.setValueAtTime(0, start);
    if (even) { g.gain.setValueCurveAtTime(SWELL.map((v) => v * gain), start, rise); g.gain.setValueCurveAtTime(SWELL.map((v) => v * gain).reverse(), start + time - rise + 1e-4, rise - 1e-4); g.connect(out); return g; } // as loud all along: breaths that overlap by `rise` make one steady sound
    g.gain.linearRampToValueAtTime(gain, start + Math.min(rise, time * .8)); g.gain.exponentialRampToValueAtTime(.0001, start + time); g.connect(out); return g; };
  const slide = (param, from, to, start, time) => { param.setValueAtTime(from, start); param.exponentialRampToValueAtTime(Math.max(1, to), start + time); };
  return {
    drone() {}, // only where there is a place to hear it from (`tools`)
    /** A note that slides between two pitches in hertz. type: sine, triangle, square or sawtooth. */
    tone({ from, to = from, time, type = 'sine', gain = .3, wait = 0, rise, even }) {
      const start = ctx.currentTime + wait, o = ctx.createOscillator(); o.type = type;
      slide(o.frequency, from, to, start, time); o.connect(shape(gain, start, time, rise, even)); o.start(start); o.stop(start + time);
    },
    /** A rush of air: hiss round a pitch that slides. narrow: how much it sounds like a note. */
    noise({ from, to = from, time, narrow = 1, gain = .3, wait = 0, rise, even }) {
      const start = ctx.currentTime + wait, n = ctx.createBufferSource(), f = ctx.createBiquadFilter(); n.buffer = hiss; n.loop = true;
      f.type = 'bandpass'; f.Q.value = narrow; slide(f.frequency, from, to, start, time);
      // a narrow or a low band holds little of the hiss: made up for, so that gain means the same everywhere
      n.connect(f).connect(shape(gain * Math.sqrt(22050 * narrow / Math.sqrt(from * to)) / 3, start, time, rise, even)); n.start(start, Math.random()); n.stop(start + time);
    },
    /** A recording in sounds/files/, a moment late the first time. `reverb` is the
     *  loudness of its echo and `tail` how many seconds that rings. `share`: how much of it is heard from its beginning, 1 being all. */
    file(name, { gain = .6, rate = 1, wait = 0, reverb = 0, tail = 1, share = 1 } = {}) {
      if (!samples.has(name)) fetchSample(name, () => this.file(name, { gain, rate, reverb, tail, share }));
      const b = samples.get(name); if (!b) return;
      const n = ctx.createBufferSource(), g = ctx.createGain(); n.buffer = b; n.playbackRate.value = rate; g.gain.value = gain;
      const start = ctx.currentTime + wait; n.connect(g).connect(out); n.start(start);
      if (share < 1) { const end = start + b.duration / rate * share; g.gain.setValueAtTime(gain, Math.max(start, end - CUT_SHORT)); g.gain.linearRampToValueAtTime(0, end); n.stop(end); }
      if (reverb > 0) { const wet = ctx.createGain(), hall = ctx.createConvolver(); wet.gain.value = reverb; hall.buffer = echo(tail); g.connect(hall).connect(wet).connect(out); }
    },
  };
}
// Drones: a sound made as it is heard (sounds/<name>-worklet.js). It goes on for as long as it is asked for about once a second, and follows what was asked last.
const STAYS = 1.7, FOLLOWS = .3; // seconds: how long it waits for the next asking; how slowly its loudness follows
const drones = new Map(); // name: null until it is there, then { gain, tone, node }
async function startDrone(name) {
  drones.set(name, null); await ctx.audioWorklet.addModule(new URL(`./sounds/${name}-worklet.js`, import.meta.url));
  const node = new AudioWorkletNode(ctx, name, { numberOfInputs: 0, outputChannelCount: [2] }), tone = ctx.createBiquadFilter(), gain = ctx.createGain();
  tone.type = 'lowpass'; tone.Q.value = .5; gain.gain.value = 0; node.connect(tone).connect(gain).connect(master); drones.set(name, { gain, tone, node });
}
function drone(name, loud, top, how) {
  if (!drones.has(name)) { startDrone(name).catch((e) => console.error(`drone ${name}`, e)); return; }
  const q = drones.get(name), now = ctx.currentTime; if (!q) return;
  q.node.port.postMessage(how);
  for (const p of [q.gain.gain, q.tone.frequency]) p.cancelAndHoldAtTime ? p.cancelAndHoldAtTime(now) : p.cancelScheduledValues(now);
  q.tone.frequency.setTargetAtTime(top, now, FOLLOWS); q.gain.gain.setTargetAtTime(loud, now, FOLLOWS); q.gain.gain.setTargetAtTime(0, now + STAYS, FOLLOWS);
}
let listening = false, staying = false; // staying: the title of the game, whose sounds are heard while the rest stands
/** The sound of a place, as `air-yard`, for the panel of wishes: it is heard also while the game is paused. Call about once a second; null ends it. quick: only what goes on, as a slider moves. */
export function hearPlace(name, quick = false) { if (listening !== !!name) { listening = !!name; settle(); } const sound = common.get(name); if (sound) play(sound, { quick }, name, volumeOf(name)); }
/** For looking at from outside: how loud each drone is. */
export const droning = () => Object.fromEntries([...drones].map(([name, q]) => [name, q && { gain: q.gain.gain.value, top: q.tone.frequency.value }]));
// Music: a tune is drawn once into a buffer, as soon as there is sound, and the
// buffer then goes round and round. The notes still ringing at the end of the tune
// are added to its beginning, so that the seam is not heard.
const MUSIC = .7, FADE = { in: .5, out: .5 }, RINGS = 2, RATE = 24000; // MUSIC: its loudness; seconds; RINGS: the longest a note goes on after the end
const drawn = new Map(), left = new Map(); // left: where in the tune it was when it stopped
let music = null; // { name, source, gain, began }
async function drawTune({ length, play }) {
  const n = Math.round(length * RATE), off = new OfflineAudioContext(1, n + RINGS * RATE, RATE);
  play(toolsOf(off, off.destination));
  const all = (await off.startRendering()).getChannelData(0), one = ctx.createBuffer(1, n, RATE), d = one.getChannelData(0);
  d.set(all.subarray(0, n)); for (let i = n; i < all.length; i++) d[i - n] += all[i];
  return one;
}
const drawTunes = () => { for (const [name, tune] of Object.entries(TUNES)) drawTune(tune).then((b) => drawn.set(name, b)).catch((e) => console.error(`music ${name}`, e)); };
const LEAP = .35, DRIFT = .25, NEAR = .03, CUT = .06, BITS = 24; // seconds: a longer step of a scene is a leap; so far a tune may slip from its scene where pictures are slow; so exact it is after a leap; how fast it is then changed; the parts of the curve of a crossfade
/** The gain goes from `from` along `curve` (0..1 -> 0..1) for so many seconds. In straight parts, which can be cut anywhere. */
function bend(gain, from, curve, now, seconds) {
  gain.cancelScheduledValues(now); gain.setValueAtTime(from * curve(0), now);
  for (let i = 1; i <= BITS; i++) gain.linearRampToValueAtTime(from * curve(i / BITS), now + seconds * i / BITS);
}
const goesOut = (k) => Math.cos(k * Math.PI / 2), comesIn = (k) => Math.sin(k * Math.PI / 2); // together as loud all the way
/** The tune of sounds/music.js that is to be heard now, or null for none. May be
 *  called all the time: it fades in and out, and goes on from where it stopped.
 *  A scene tells also `at`, how many seconds of the tune have gone, and the tune keeps to that, except while the scene is `held`.
 *  `fade`: the tune before goes out and this one comes in at the same time, for so many seconds from its beginning. Without a name the one before only goes out. */
export function playMusic(name, { at, fade, held = false } = {}) {
  if (ctx?.state !== 'running') return;
  const now = ctx.currentTime, loud = name ? MUSIC * volumeOf(`music/${name}`) : 0, same = (music?.name ?? null) === name; let slipped = false;
  if (same && music) {
    if (at !== undefined && !held) {
      const long = music.source.buffer.duration, off = Math.abs(((now - music.began - at) % long + long * 1.5) % long - long / 2), step = at - (music.at ?? -1); // where it is against where it should be
      slipped = off > (step < 0 || step > LEAP || music.held ? NEAR : DRIFT);
    }
    if (at !== undefined) Object.assign(music, { at, held });
    if (!slipped && music.loud !== loud) { music.loud = loud; music.gain.gain.cancelScheduledValues(now); music.gain.gain.setTargetAtTime(loud, now, .05); }
  }
  if (same && !slipped) return;
  const cross = slipped ? CUT : fade && at < LEAP && music && (!name || drawn.has(name)) ? fade : 0;
  if (music) {
    const { source, gain, began } = music; left.set(music.name, (now - began) % source.buffer.duration); music = null;
    if (cross) { bend(gain.gain, gain.gain.value, goesOut, now, cross); source.stop(now + cross + .05); } else { gain.gain.cancelAndHoldAtTime?.(now); gain.gain.setTargetAtTime(0, now, FADE.out / 4); source.stop(now + FADE.out * 1.5); }
  }
  const buffer = drawn.get(name); if (!buffer) return;
  const source = ctx.createBufferSource(), gain = ctx.createGain(), from = (at ?? left.get(name) ?? 0) % buffer.duration; source.buffer = buffer; source.loop = true;
  if (cross) bend(gain.gain, loud, comesIn, now, cross); else { gain.gain.setValueAtTime(0, now); gain.gain.linearRampToValueAtTime(loud, now + FADE.in); }
  source.connect(gain).connect(master); source.start(now, from); music = { name, source, gain, loud, began: now - from, at, held };
}
/** How far tune `name` is, { name, at } in seconds from its beginning: as it is heard, or by the clock t while there is no sound. */
export const tuneNow = (name, t) => (name ? { name, at: (music?.name === name && ctx.state === 'running' ? ctx.currentTime - music.began : t) % TUNES[name].length } : null);
/** Plays one sound function; one that throws is told once and left out. whose: the hazards it belongs to, by their keys. */
export function play(sound, detail = {}, name = sound.name, loud = 1, reach = WHOLE, whose = []) {
  if (muted || !(loud > 0) || broken.has(sound) || ctx?.state !== 'running') return;
  // twins, such as the two slices of a toaster, sound as one
  if (ctx.currentTime - (latest.get(sound) ?? -1) < .06) return;
  // one that is hardly heard where he is does not silence a twin close to him
  if (!whose.length || within(reach, (detail.x ?? me.x) - me.x, (detail.y ?? me.y) - me.y) > .5) latest.set(sound, ctx.currentTime);
  try { perform(tools(detail, loud, reach, whose), sound, detail, name); } catch (e) { broken.add(sound); console.error(`sound ${name}`, e); }
}
async function load(file, take, version) {
  try { const m = await import(`./sounds/${file}.js${version ? `?v=${version}` : ''}`); take(m.default ?? {}, m); } catch (e) { console.error(`sounds/${file}`, e); }
}
/** The sounds of the whole game, or the new ones while they are being made. */
export const loadCommon = (version) => load('common', (sounds, m) => { common.clear(); soon = m.SOON ?? []; fetchSoon(); for (const [name, fn] of Object.entries(sounds)) common.set(name, fn); }, version);
loadCommon();
/** Fetches these files of sounds/files/ anew. */
export function renewRecordings(names) { for (const n of names) samples.delete(n); fetchSoon(); return loadRecorded(); }
/** The sounds of a room, or its new ones while they are being made. */
export function loadRoomSounds(file, version) {
  load(file, (sounds) => { for (const [label, { cue, ...own }] of Object.entries(sounds)) { byLabel.set(`${file}/${label}`, own); SOUNDING.set(`${file}/${label}`, { reach: () => farOf(file, label), passes: typeof own.pass === 'function' }); if (cue) setCue(`${file}/${label}`, cue); } }, version);
}
on('room', ({ file, furnished }) => { if (furnished || file === 'roof') loadRoomSounds(file); });
const lastHeard = new Map(); // what each hazard told as it was last heard, by its label's key
/** How loud a common sound is, how far it is heard and whose it is: its own slider, and those of a hazard of the same room whose sounds it belongs to (`with`). */
function commonHow(name, { file }) {
  const whose = []; let loud = volumeOf(name), reach = WHOLE; if (file) for (const [key, own] of byLabel) if (own.with?.includes(name) && key.startsWith(`${file}/`)) { const label = key.slice(file.length + 1); loud *= loudOf(file, label); reach = Math.min(reach, farOf(file, label)); whose.push(key); }
  return [loud, reach, whose];
}
// The menus and the paper of the map are heard while the game and its sounds stand still, so they have a way out of their own.
const MENU = /^(menu|map)-/; let desk = null;
function deskOut(loud) { desk ??= new AudioContext(); desk.resume(); const out = desk.createGain(); out.gain.value = VOLUME * loud; out.connect(desk.destination); return out; }
function playMenu(name) {
  const sound = common.get(name), loud = volumeOf(name); if (muted || !sound || !ctx || !(loud > 0)) return;
  const out = deskOut(loud);
  try { perform(toolsOf(desk, out), sound, {}, name); } catch (e) { console.error(`sound ${name}`, e); }
}
/** Plays a sound of any file in the game by its name, such as `title/kirjaimet/plop-1`, as it is heard there. The first time may be a moment late, unless `ahead` has fetched it. */
export function hear(name) { const [file, label] = name.split('/'); codeOf(name).then((fn) => play(fn, {}, name, loudOf(file, label))).catch((e) => console.error(`sound ${name}`, e)); }
export const ahead = (name) => { codeOf(name).catch((e) => console.error(`sound ${name}`, e)); };
// One sound by itself, for the makers' panels: it is heard also while the game stands and when its sounds are off.
let tried = null;
export function stopTrying() { const q = tried; tried = null; if (!q) return; clearTimeout(q.timer); q.out?.gain.setTargetAtTime(0, desk.currentTime, .01); q.ended(); }
/** Lets a sound be heard, by its name as it is heard in the game or as parts, instead of the one before it. Tells `ended` as it is over; throws if there is nothing to hear. */
export async function tryOut(what, { loud = 1, dice, ended = () => {} } = {}) {
  stopTrying(); wake(); const own = tried = { ended };
  try {
    const parts = typeof what === 'string' ? what.startsWith('files/') ? [{ kind: 'file', name: what.slice(6), gain: .9 }] : await partsOf(what) : what; if (!parts) throw new Error('ääni soi loputtomasti');
    for (const q of parts) if (q.kind === 'file') await studio.sample(q.name);
    if (tried !== own) return; own.out = deskOut(loud); const s = toolsOf(desk, own.out), made = [], noted = (kind) => (how) => { made.push({ kind, ...how }); s[kind](how); }; // as they are drawn this time
    playParts({ tone: noted('tone'), noise: noted('noise'), file(name, how) { made.push({ kind: 'file', name, ...how }); s.file(name, how); } }, parts, dice);
    own.timer = setTimeout(() => { if (tried === own) stopTrying(); }, lengthOf(made, (n) => samples.get(n).duration) * 1000 + 100);
  } catch (e) { if (tried === own) stopTrying(); throw e; }
}
/** The names of a hazard's sounds, in the order of its file. */
export const cuesOf = (file, label) => { const own = byLabel.get(`${file}/${label}`) ?? {}; return Object.keys(own).filter((k) => k !== 'cue' && typeof own[k] === 'function'); };
const hazardSound = (d) => { const key = `${d.file}/${d.label}`, sound = byLabel.get(key)?.[d.cue]; if (typeof sound === 'function') { lastHeard.set(key, d); if (d.of) noise(d.of, time); play(sound, d, `${key}/${d.cue}`, loudOf(d.file, d.label), farOf(d.file, d.label), [key]); } };
on('*', (detail, name) => {
  if (name === 'hazard') { hazardSound(detail); return; }
  if (MENU.test(name)) { playMenu(name); return; }
  const sound = common.get(name); if (sound) play(sound, detail, name, ...commonHow(name, detail));
});
/** Lets a hazard be heard here as it was last heard, or its first sound. */
export function sample(file, label) {
  const key = `${file}/${label}`, own = byLabel.get(key), cue = Object.keys(own ?? {}).find((k) => typeof own[k] === 'function');
  if (cue) hazardSound({ cue, h: undefined, ...lastHeard.get(key), file, label, x: me.x, y: me.y });
}

/** What the sounds of the animations are made and heard with (scene-sounds.js). `ctx` and `out` are null before there can be sound. */
export const studio = {
  get ctx() { return ctx; }, get out() { return master; }, wake, toolsOf, loudOf, common: (name) => common.get(name), hazard: (file, label) => byLabel.get(`${file}/${label}`),
  stay(on) { if (staying !== on) { staying = on; settle(); } },
  async tune(name) { if (!TUNES[name]) throw new Error('no such tune'); if (!drawn.has(name)) drawn.set(name, await drawTune(TUNES[name])); return drawn.get(name); },
  /** A recording of files/, as soon as it is here. */
  sample: (name) => (samples.get(name) ? Promise.resolve(samples.get(name)) : new Promise((done, failed) => { fetchSample(name, () => done(samples.get(name)), failed); })),
};

/** Where he hears from, at the hazards' time t. */
export const hearFrom = (p, t, calmed) => { me = p; time = t; calm = calmed; hush(); };
let calm = null; // the rooms whose hazards are silent (danger.js)
/** Stops the sounds where they are, and lets them go on from there. */
export function setPaused(on) { if (on !== paused) { paused = on; settle(); } }
/** What is heard, for a video (video.js): { track, end }, or null before the first sound can be. The track goes on in silence while the game's sounds stand, or the sounds after a pause would come too early in the file. */
export function soundTrack() {
  if (!ctx) return null;
  const from = ctx.createMediaStreamDestination(), tape = new AudioContext(), to = tape.createMediaStreamDestination(); heard.connect(from); tape.createMediaStreamSource(from.stream).connect(to);
  return { track: to.stream.getAudioTracks()[0], end() { heard.disconnect(from); tape.close(); } };
}
export const isMuted = () => muted;
export function setMuted(on) {
  muted = on; if (master) master.gain.value = on ? 0 : VOLUME;
  try { localStorage.setItem(KEY, on ? '1' : '0'); } catch { /* until the page closes */ }
}
