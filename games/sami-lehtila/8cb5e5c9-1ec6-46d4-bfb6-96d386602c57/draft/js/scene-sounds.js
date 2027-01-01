// The sounds laid on the animations in devtools/scenes.html: sounds/scenes.json, id of the animation (devtools/scene-list.js) -> { events, beds, lead }.
// An event is { at, sound, loud }, and a bed { from, to, in, out, sound, loud, loop }: times are seconds of the animation as the player there shows it,
// `in` and `out` the seconds it fades. `others`: sounds of which one may be heard instead of `sound`, drawn anew each time and never the same twice in a row. `sound`: the name of a common sound, `music/<tune>`, `<room>/<hazard>/<sound>` or `files/<file>`. `lead`:
// how many of its seconds go before the moment that its times hang on, in an animation whose beginning takes a different time each time.
// main.js tells every picture which animation is on and how far it is (`follow`), and what is heard is worked out from that alone.
import { partsOf, sourceOf, studio } from './audio.js';
import { lengthOf, playParts, written } from './sound-parts.js';
import { TUNE, volumeOf } from './tune.js';

const JUMP = .35, GRACE = .1, DRIFT = .4, CUT = .06, FADES = .25, SCRUB = 1; // seconds: a longer step is a leap; so late a sound still begins from its beginning; so far a sound may slip from its place where pictures are slow; how fast one is cut, and a bed goes as the animation is over; the longest step that lets one hear the events it passes
const BIG = 600_000, BREATHS = 8, RINGS = 3, MUSIC = .7; // bytes: a larger file is unpacked only for its animation; the airs of places are breaths a second apart, so many in a round, and the longest rings on so many seconds; as loud as playMusic
let book = {}, prepared = null;
const open = new Set(); // the animations being worked on here: the disk does not change these
const made = new Map(), bytes = new Map(); // sound -> { buffer, done }; big files as they came
const clips = (entry) => [...(entry?.events ?? []), ...(entry?.beds ?? [])], takesOf = (c) => [c.sound, ...(c.others ?? [])];

/** Reads what is on the disk. Without it the animations are as their code makes them. */
export async function loadBook() {
  try {
    const r = await fetch(new URL('./sounds/scenes.json', import.meta.url), { cache: 'no-store' }); if (!r.ok) throw new Error(r.status);
    const got = await r.json(); for (const id of open) if (book[id]) got[id] = book[id]; else delete got[id]; book = got; prepared = null;
  } catch (e) { console.error('sounds/scenes.json', e); }
}
loadBook();
/** For the player: the sounds of an animation as they are being made. */
export function set(id, entry) { open.add(id); book[id] = entry; }

// ---- a sound as a buffer, so that it can begin from any place of it
async function draw(sound) {
  const { ctx, toolsOf } = studio, airs = sound.startsWith('air-') && sourceOf(sound) === 'code', calls = airs ? (await Promise.all(Array.from({ length: BREATHS }, (_, i) => partsOf(sound, i)))).flat() : await partsOf(sound);
  if (!calls || calls.includes(null)) throw new Error('it has no end');
  let wide = 1; const lengths = new Map(); for (const q of calls) if (q.kind === 'file') { lengths.set(q.name, (await studio.sample(q.name)).duration); if (q.reverb) wide = 2; }
  const long = lengthOf(calls, (name) => lengths.get(name));
  const n = Math.ceil((airs ? BREATHS + RINGS : Math.min(long, 30)) * ctx.sampleRate), off = new OfflineAudioContext(wide, n, ctx.sampleRate), tools = toolsOf(off, off.destination);
  playParts(tools, calls);
  const all = await off.startRendering(); if (!airs) return all;
  const round = BREATHS * ctx.sampleRate, one = ctx.createBuffer(1, round, ctx.sampleRate), d = one.getChannelData(0), from = all.getChannelData(0); // what rings on at the end is heard at its beginning, as in a tune
  for (let i = 0; i < n; i++) d[i % round] += from[i]; return one;
}
async function fetchFile(name) { const r = await fetch(new URL(`./sounds/files/${name}`, import.meta.url)); if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }
async function make(sound) {
  const [kind, name] = sound.split('/');
  if (kind === 'music') return studio.tune(name);
  if (kind !== 'files') return draw(sound);
  return studio.ctx.decodeAudioData((bytes.get(sound) ?? await fetchFile(name)).slice(0));
}
/** The buffer of a sound, or null while it is not there yet. */
function bufferOf(sound) {
  if (!made.has(sound) && studio.ctx) { const q = { buffer: null }; made.set(sound, q); q.done = make(sound).then((b) => (q.buffer = b), (e) => { console.error(`scene sound ${sound}`, e); return null; }); }
  return made.get(sound)?.buffer ?? null;
}
/** The buffer once it is there, or null if there is none. */
export const ready = async (sound) => { studio.wake(); bufferOf(sound); return made.get(sound).done; };
/** The file, or without a name every sound, is made anew. */
export function forget(sound) { if (sound) { made.delete(sound); bytes.delete(sound); } else made.clear(); prepared = null; }
/** The sounds that `is(name)` tells of are made anew, and with them those that another of them stands in for. */
export function renewSounds(is) {
  for (const sound of [...made.keys()]) for (let n = sound, seen = new Set(); n && !seen.has(n); n = TUNE.sounds[n]?.sound) { if (is(n)) { made.delete(sound); prepared = null; break; } seen.add(n); }
}
/** Can it be laid on an animation? */
export const canPlay = (sound) => { const fn = studio.common(sound); return !!fn && !!written(fn); };
/** Makes ready what the animations need, as soon as there is sound. */
async function prepare() {
  prepared = book;
  for (const sound of new Set(Object.values(book).flatMap(clips).flatMap(takesOf))) if (!sound.startsWith('files/')) bufferOf(sound); else if (!made.has(sound) && !bytes.has(sound)) {
    try { const b = await fetchFile(sound.slice(6)); if (b.byteLength > BIG) bytes.set(sound, b); else bufferOf(sound); } catch (e) { console.error(sound, e); }
  }
}

// ---- how the loudness of an event goes, if it has an envelope: { attack, decay, sustain, hold, release }, all but the level `sustain` in seconds
const SOFT = .004; // seconds: what goes at once would click
/** The points of it, [[seconds from its beginning, level], …], for a sound of `long` seconds; null without one. It lets go `hold` seconds from its beginning, or so that it is silent as the sound ends. */
export function envelope({ attack, decay, sustain = 1, hold, release }, long) {
  if ([attack, decay, hold, release].every((v) => v === undefined) && sustain === 1) return null;
  const up = attack ?? 0, top = [[0, up ? 0 : 1], ...(up ? [[up, 1]] : [])], down = up + Math.max(SOFT, decay ?? 0), all = sustain < 1 ? [...top, [down, sustain]] : top;
  if (hold === undefined && !release) return all;
  const off = Math.min(hold ?? Infinity, Math.max(0, long - (release ?? 0))), end = off + Math.max(SOFT, release ?? 0);
  return [...all.filter(([t]) => t < off), [off, levelAt(all, off)], [end, 0]];
}
/** The level at t. */
export function levelAt(points, t) {
  const n = points.findIndex(([v]) => v > t); if (n < 0) return points.at(-1)[1]; if (!n) return points[0][1];
  const [a, x] = points[n - 1], [b, y] = points[n]; return x + (y - x) * (t - a) / (b - a);
}
/** Sets a gain to go by it from t on, at the pace. */
function drive(gain, points, t, pace) {
  const now = studio.ctx.currentTime; gain.cancelScheduledValues(now); gain.setValueAtTime(levelAt(points, t), now);
  for (const [v, level] of points) if (v > t) gain.linearRampToValueAtTime(level, now + (v - t) / pace);
}
/** Puts a gain that goes by the envelope after the sound. Gives it, or null without one. */
function shaped(source, c, long) { const points = envelope(c, long); if (!points) return null; const own = studio.ctx.createGain(); source.connect(own); return { points, own }; }
const lasts = (c, long) => { const points = envelope(c, long); return points?.at(-1)[1] === 0 ? Math.min(long, points.at(-1)[0]) : long; };

// ---- what is heard
const ownLoud = (sound) => { const [a, b, c] = sound.split('/'); return a === 'files' ? 1 : a === 'music' ? MUSIC * volumeOf(sound) : c ? studio.loudOf(a, b) : volumeOf(sound); };
const beginOf = (c) => c.at ?? c.from, endOf = (c, buffer) => (c.at !== undefined ? c.at + lasts(c, buffer.duration) : c.loop ? c.to : Math.min(c.to, c.from + buffer.duration));
const levelOf = (c, at, sound) => ownLoud(sound) * (c.loud ?? 1) * (c.at !== undefined ? 1 : Math.max(0, Math.min(1, c.in ? (at - c.from) / c.in : 1, c.out ? (c.to - at) / c.out : 1)));
const shapeOf = (c) => JSON.stringify([c.attack, c.decay, c.sustain, c.hold, c.release]);
const before = new Map(); // the first sound of an event with others -> which of them was heard the last time
/** Which sound of the clip is heard in this showing of the animation. */
function takeOf(c) {
  if (!c.others?.length) return c.sound;
  const all = takesOf(c), was = run.takes.get(c); if (all.includes(was)) return was;
  const free = all.filter((s) => s !== before.get(c.sound)), take = free[Math.floor(Math.random() * free.length)] ?? c.sound; before.set(c.sound, take); run.takes.set(c, take); return take;
}
let run = null; // the animation that is on: { takes: clip -> its sound this time, of, id, at, hushed, ringing: clip -> { sound, source, gain, rate, from, since } }
function begin(c, buffer, at, pace) {
  const { ctx, out } = studio, now = ctx.currentTime, late = Math.max(0, at - beginOf(c)), from = late > GRACE ? late : 0, source = ctx.createBufferSource(), gain = ctx.createGain(), sound = takeOf(c), level = levelOf(c, at, sound);
  source.buffer = buffer; source.loop = !!c.loop; source.playbackRate.value = pace; gain.gain.setValueAtTime(from ? 0 : level, now); if (from) gain.gain.setTargetAtTime(level, now, .01);
  const curve = c.at === undefined ? null : shaped(source, c, buffer.duration); if (curve) drive(curve.own.gain, curve.points, from, pace);
  (curve?.own ?? source).connect(gain).connect(out); source.start(now, c.loop ? from % buffer.duration : from); run.ringing.set(c, { sound, shape: shapeOf(c), curve, source, gain, level, rate: pace, from, since: now });
}
function stop(c, seconds = CUT) {
  const q = run.ringing.get(c), now = studio.ctx.currentTime; run.ringing.delete(c);
  q.gain.gain.cancelScheduledValues(now); q.gain.gain.setTargetAtTime(0, now, seconds / 4); q.source.stop(now + seconds * 1.5);
}
const stopAll = () => { for (const c of [...run.ringing.keys()]) stop(c); };
const placeOf = (q) => q.from + (studio.ctx.currentTime - q.since) * q.rate;
/** It is over by itself: an event rings to its end, and a bed fades. */
function over() {
  for (const c of [...run.ringing.keys()]) if (c.at === undefined) stop(c, FADES);
  for (const c of clips(book[run.id])) if (bytes.has(c.sound)) made.delete(c.sound);
  run = null;
}
/** The animation on now was passed or left: its sounds end here. */
export function hush() { if (run) { stopAll(); run.hushed = true; } }
let silent = false;
/** For the player: no events are heard as the time is dragged over them. */
export const scrubs = (on) => { silent = !on; };
/** Told every picture. `of`: the animation itself, another each time one begins, or null for none; `at`: seconds from its beginning; `pace`: how fast its time
 *  goes, 0 as it stands; `lead`: seconds before the moment its times hang on, null before that is known and undefined where `at` is the time of the player. */
export function follow(of, id, at = 0, pace = 1, lead) {
  studio.stay(!!of && id === 'title'); // its name is over the map, and the other sounds stand meanwhile
  if (studio.ctx && prepared !== book) prepare();
  if (!of) { if (run) over(); return; }
  const entry = book[id]; if (lead !== undefined && entry?.lead !== undefined) at = lead === null ? Math.min(at, entry.lead) : at + entry.lead - lead;
  if (run?.of !== of || (at < .1 && at < run.at - JUMP)) { if (run) over(); run = { takes: new Map(), of, id, at: at > JUMP ? at : -1e-6, hushed: false, ringing: new Map() }; }
  const was = run.at, step = at - was; run.at = at; if (run.hushed) return;
  const { ctx } = studio, all = clips(entry); if (ctx?.state !== 'running') return;
  if (!pace) {
    stopAll(); if (step && Math.abs(step) < SCRUB && !silent) for (const c of (entry?.events ?? []).filter((c) => c.at > Math.min(was, at) && c.at <= Math.max(was, at)).slice(-2)) hear(c.sound, c.loud, c);
    return;
  }
  for (const c of [...run.ringing.keys()]) if (!all.includes(c) || run.ringing.get(c).sound !== takeOf(c) || (c.at !== undefined && run.ringing.get(c).shape !== shapeOf(c))) stop(c);
  const leapt = step < 0 || step > JUMP;
  for (const c of all) {
    const buffer = bufferOf(takeOf(c)), from = beginOf(c); let q = run.ringing.get(c); if (!buffer) continue;
    const on = at >= from && at < endOf(c, buffer);
    if (q && !on) { if (c.at !== undefined && !leapt && !q.curve) run.ringing.delete(c); else stop(c); continue; }
    if (q && step && Math.abs(placeOf(q) - (at - from)) > (leapt ? .05 : DRIFT)) { stop(c); q = null; }
    if (!q) { if (on || (!leapt && was < from && from <= at)) begin(c, buffer, at, pace); continue; }
    if (q.rate !== pace) { q.from = placeOf(q); q.since = ctx.currentTime; q.rate = pace; q.source.playbackRate.value = pace; if (q.curve) drive(q.curve.own.gain, q.curve.points, q.from, pace); }
    const level = levelOf(c, at, q.sound); if (Math.abs(level - q.level) > .001) { q.level = level; q.gain.gain.setTargetAtTime(level, ctx.currentTime, .02); }
  }
}

// ---- one by itself, for the player
let alone = null;
function hear(sound, loud = 1, shape = {}) {
  const buffer = bufferOf(sound), { ctx, out } = studio; if (!buffer) return null;
  const source = ctx.createBufferSource(), gain = ctx.createGain(); source.buffer = buffer; gain.gain.value = ownLoud(sound) * loud; const curve = shaped(source, shape, buffer.duration); if (curve) { drive(curve.own.gain, curve.points, 0, 1); }
  (curve?.own ?? source).connect(gain).connect(out); source.start(); if (curve) source.stop(ctx.currentTime + lasts(shape, buffer.duration) + .05); return { source, gain };
}
/** Lets one sound be heard from its beginning, instead of the one before it. Tells `ended` as it is over. shape: an event whose envelope it has. */
export async function audition(sound, loud, ended = () => {}, shape = {}) {
  endAudition(); const own = alone = { ended }; await ready(sound); if (alone !== own) return;
  const q = hear(sound, loud, shape); if (!q) { endAudition(); return; } Object.assign(own, q); q.source.onended = () => { if (alone === own) endAudition(); };
}
export function endAudition() { const q = alone; alone = null; if (!q) return; if (q.source) { const now = studio.ctx.currentTime; q.gain.gain.setTargetAtTime(0, now, .01); q.source.stop(now + .06); } q.ended(); }
/** Lets there be sound: called at a press on the page round the game. */
export const wake = () => studio.wake();
/** Does the browser let there be sound now? */
export const isAwake = () => studio.ctx?.state === 'running';
