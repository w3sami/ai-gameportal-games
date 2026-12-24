// Plays the sounds in sounds/. common.js there is for the whole game, and a file
// named after a room comes in after the room. A sound is a function of the
// tools made in `tools` below.
import { on } from './events.js';
import { setCue } from './moments.js';
import TUNES from './sounds/music.js';

const HEARD = 14, VOLUME = .7, KEY = 'hangover.mute'; // HEARD: tiles to half as loud
const common = new Map(), byLabel = new Map(), samples = new Map(), latest = new Map(), broken = new Set();
// what has been recorded, by the name of the sound it stands in for
const recorded = new Set();
const loadRecorded = () => fetch(new URL('./sounds/files/index.json', import.meta.url), { cache: 'no-store' }).then((r) => r.json()).then((names) => { recorded.clear(); names.forEach((n) => recorded.add(n)); }).catch((e) => console.error('sounds/files/index.json', e));
loadRecorded();
/** The file name of a sound's recording: letters and hyphens only. */
export const recordingOf = (name) => name.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, (m) => (/^[\u0300-\u036f]+$/.test(m) ? '' : '-'));
export const setRecorded = (file, on) => { samples.delete(`${file}.wav`); on ? recorded.add(file) : recorded.delete(file); };
export const isRecorded = (file) => recorded.has(file);
let soon = []; // recordings fetched as soon as there is sound
let ctx = null, master = null, hiss = null, me = { x: 0, y: 0 }, muted = false, paused = false;
try { muted = localStorage.getItem(KEY) === '1'; } catch { /* sounds are on */ }

// silent while the game is paused or its tab is hidden
const settle = () => { if (ctx) paused || document.hidden ? ctx.suspend() : ctx.resume(); };
function wake() {
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain(); master.gain.value = muted ? 0 : VOLUME;
    master.connect(ctx.createDynamicsCompressor()).connect(ctx.destination);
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
function fetchSample(name, then) {
  samples.set(name, null);
  fetch(new URL(`./sounds/files/${name}`, import.meta.url)).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then((b) => ctx.decodeAudioData(b)).then((b) => { samples.set(name, b); then?.(); }).catch((e) => console.error(`sounds/files/${name}`, e));
}
const fetchSoon = () => { if (ctx) for (const name of soon) if (!samples.has(name)) fetchSample(name); };
/** The tools of one sound, heard from where it happens. Times are seconds. */
function tools(at) {
  const dx = (at?.x ?? me.x) - me.x, far = Math.hypot(dx, (at?.y ?? me.y) - me.y);
  const out = ctx.createGain(); out.gain.value = 1 / (1 + (far / HEARD) ** 2 * 2);
  const side = ctx.createStereoPanner(); side.pan.value = Math.max(-.8, Math.min(.8, dx / 14));
  out.connect(side).connect(master);
  return toolsOf(ctx, out);
}
function toolsOf(ctx, out) {
  // quick up, then a fade to nothing
  const shape = (gain, start, time) => { const g = ctx.createGain(); g.gain.setValueAtTime(0, start); g.gain.linearRampToValueAtTime(gain, start + Math.min(.008, time / 4)); g.gain.exponentialRampToValueAtTime(.0001, start + time); g.connect(out); return g; };
  const slide = (param, from, to, start, time) => { param.setValueAtTime(from, start); param.exponentialRampToValueAtTime(Math.max(1, to), start + time); };
  return {
    /** A note that slides between two pitches in hertz. type: sine, triangle, square or sawtooth. */
    tone({ from, to = from, time, type = 'sine', gain = .3, wait = 0 }) {
      const start = ctx.currentTime + wait, o = ctx.createOscillator(); o.type = type;
      slide(o.frequency, from, to, start, time); o.connect(shape(gain, start, time)); o.start(start); o.stop(start + time);
    },
    /** A rush of air: hiss round a pitch that slides. narrow: how much it sounds like a note. */
    noise({ from, to = from, time, narrow = 1, gain = .3, wait = 0 }) {
      const start = ctx.currentTime + wait, n = ctx.createBufferSource(), f = ctx.createBiquadFilter(); n.buffer = hiss; n.loop = true;
      f.type = 'bandpass'; f.Q.value = narrow; slide(f.frequency, from, to, start, time);
      // a narrow or a low band holds little of the hiss: made up for, so that gain means the same everywhere
      n.connect(f).connect(shape(gain * Math.sqrt(22050 * narrow / Math.sqrt(from * to)) / 3, start, time)); n.start(start, Math.random()); n.stop(start + time);
    },
    /** A recording in sounds/files/, a moment late the first time. `reverb` is the
     *  loudness of its echo and `tail` how many seconds that rings. */
    file(name, { gain = .6, rate = 1, wait = 0, reverb = 0, tail = 1 } = {}) {
      if (!samples.has(name)) fetchSample(name, () => this.file(name, { gain, rate, reverb, tail }));
      const b = samples.get(name); if (!b) return;
      const n = ctx.createBufferSource(), g = ctx.createGain(); n.buffer = b; n.playbackRate.value = rate; g.gain.value = gain;
      n.connect(g).connect(out); n.start(ctx.currentTime + wait);
      if (reverb > 0) { const wet = ctx.createGain(), hall = ctx.createConvolver(); wet.gain.value = reverb; hall.buffer = echo(tail); g.connect(hall).connect(wet).connect(out); }
    },
  };
}
// Music: a tune is drawn once into a buffer, as soon as there is sound, and the
// buffer then goes round and round. The notes still ringing at the end of the tune
// are added to its beginning, so that the seam is not heard.
const FADE = { in: .25, out: .5 }, RINGS = 2, RATE = 24000; // seconds; RINGS: the longest a note goes on after the end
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
/** The tune of sounds/music.js that is to be heard now, or null for none. May be
 *  called all the time: it fades in and out, and goes on from where it stopped. */
export function playMusic(name) {
  if (ctx?.state !== 'running' || (music?.name ?? null) === name) return;
  const now = ctx.currentTime;
  if (music) {
    const { source, gain, began } = music; left.set(music.name, (now - began) % source.buffer.duration); music = null;
    gain.gain.cancelAndHoldAtTime?.(now); gain.gain.setTargetAtTime(0, now, FADE.out / 4); source.stop(now + FADE.out * 1.5);
  }
  const buffer = drawn.get(name); if (!buffer) return;
  const source = ctx.createBufferSource(), gain = ctx.createGain(), from = left.get(name) ?? 0; source.buffer = buffer; source.loop = true;
  gain.gain.setValueAtTime(0, now); gain.gain.linearRampToValueAtTime(1, now + FADE.in);
  source.connect(gain).connect(master); source.start(now, from); music = { name, source, gain, began: now - from };
}
/** Plays one sound function; one that throws is told once and left out. */
export function play(sound, detail = {}, name = sound.name) {
  if (muted || broken.has(sound) || ctx?.state !== 'running') return;
  // twins, such as the two slices of a toaster, sound as one
  if (ctx.currentTime - (latest.get(sound) ?? -1) < .06) return;
  latest.set(sound, ctx.currentTime);
  const file = recordingOf(name);
  try { recorded.has(file) ? tools(detail).file(`${file}.wav`, { gain: .9 }) : sound(tools(detail), detail); } catch (e) { broken.add(sound); console.error(`sound ${name}`, e); }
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
  load(file, (sounds) => { for (const [label, { cue, ...own }] of Object.entries(sounds)) { byLabel.set(`${file}/${label}`, own); if (cue) setCue(label, cue); } }, version);
}
on('room', ({ file, furnished }) => { if (furnished) loadRoomSounds(file); });
on('*', (detail, name) => {
  const sound = name === 'hazard' ? byLabel.get(`${detail.file}/${detail.label}`)?.[detail.cue] : common.get(name);
  if (sound) play(sound, detail, name === 'hazard' ? `${detail.file}/${detail.label}/${detail.cue}` : name);
});

/** Where he hears from. */
export const hearFrom = (p) => { me = p; };
/** Stops the sounds where they are, and lets them go on from there. */
export function setPaused(on) { paused = on; settle(); }
export const isMuted = () => muted;
export function setMuted(on) {
  muted = on; if (master) master.gain.value = on ? 0 : VOLUME;
  try { localStorage.setItem(KEY, on ? '1' : '0'); } catch { /* until the page closes */ }
}
