// Brings the rooms into the game while it is already being played: a couple of
// files at a time, those nearest to him first, and each put together in a pause
// between two pictures. Putting one together takes a few milliseconds at most.
import { ROOM_LIST, ROOM, FH } from './house.js';
import { createKit } from './kit.js';
import { register, roomIn, takeOut } from './registry.js';
import { roomFailed } from './guard.js';

const AT_ONCE = 2, browser = typeof document !== 'undefined';
const wait = (ms) => new Promise((done) => { setTimeout(done, ms); });
const pause = () => new Promise((done) => { if (typeof requestIdleCallback === 'function') requestIdleCallback(done, { timeout: 200 }); else setTimeout(done, 16); });

async function fetchRoom(file) {
  try { return (await import(`./rooms/${file}.js`)).default; } catch (e) {
    // a TypeError is what a browser gives for a file that did not arrive
    if (!browser || !(e instanceof TypeError)) throw e;
    await wait(1000);
    return (await import(`./rooms/${file}.js?again`)).default;
  }
}
function build(r, def) {
  const floor = r.y + r.h, { room, parts } = createKit({ x: r.x, floor, w: r.w, h: Math.max(FH, r.h), file: r.file, seed: def.seed ?? r.x / ROOM * 97 + floor * 31 + 5000 });
  def.build(room);
  return parts;
}
// A file without `build` leaves its room empty but for one piece of trash, and so
// does a broken one: the rest of the house works on.
function putTogether(r, def) {
  const floor = r.y + r.h, empty = { trash: [{ x: r.x + r.w * .9, y: floor }] };
  if (!def?.build) { register(r.file, empty); roomIn(r); return; }
  try {
    register(r.file, build(r, def)); roomIn(r, def);
  } catch (e) { roomFailed(r.file, e); register(r.file, empty); roomIn(r); }
}
const DEFS = {};
async function bring(r, before) {
  let def = null;
  try { def = await fetchRoom(r.file); } catch (e) { roomFailed(r.file, e); }
  await before?.(); if (r.ready) return; // it was asked for twice, and is in already
  DEFS[r.file] = def;
  putTogether(r, def);
}
/** Starts bringing the rooms in. at() tells where he is now. */
export function loadHouse(at) {
  const left = ROOM_LIST.filter((r) => !r.ready);
  const next = async () => {
    while (left.length) {
      const p = at(), far = (r) => Math.abs(r.x + r.w / 2 - p.x) + Math.abs(r.y + r.h - p.y) * ROOM / FH;
      const r = left.reduce((a, b) => (far(b) < far(a) ? b : a));
      left.splice(left.indexOf(r), 1);
      await bring(r, pause);
    }
  };
  return Promise.all(Array.from({ length: AT_ONCE }, next));
}
/** Puts a room that is in together again and changes it for the old one. Throws,
 *  and keeps the old one, if that fails. `version` fetches its files anew: serve.py
 *  passes it on to the files that the room's own file imports. */
export async function renewRoom(file, version) {
  const r = ROOM_LIST.find((q) => q.file === file); if (!r?.ready) return;
  const def = version ? (await import(`./rooms/${file}.js?v=${version}`)).default : DEFS[file];
  if (!def?.build) return;
  const parts = build(r, def); DEFS[file] = def;
  takeOut(file); register(file, parts); roomIn(r, def);
}
/** Every room at once, for the tools. */
export const loadAll = () => Promise.all(ROOM_LIST.filter((r) => !r.ready).map((r) => bring(r)));
