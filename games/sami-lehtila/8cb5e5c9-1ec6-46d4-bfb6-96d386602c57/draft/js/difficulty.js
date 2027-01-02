// The four difficulties: how the lives come back. There are never more than ten. No DOM.
// noob: the last piece of a room's trash brings them all back, and the room's hazards go away.
// easy: the last piece of a room's trash brings one. mid: the faces about the house bring one each (faces.js).
// hard: ten lives for the whole game. In all of them the game is over when they run out.
import { LIVES } from './danger.js';
import { isClean } from './clean.js';
import { FACES, touches } from './faces.js';

export const LEVELS = ['noob', 'easy', 'mid', 'hard'], USUAL = 'easy', AS_BEFORE = 'hard'; // offered first; for a place saved without a choice

/** Noob and easy: lives for the last piece of the trash of a room, or of a piece of the attic (`file`), once each, also when there was room for none. Returns whether he got any. */
export function reward(state, world, file) {
  if ((state.level !== 'noob' && state.level !== 'easy') || !file || world.prized.has(file)) return false;
  if (!isClean(file, world.trash)) return false;
  world.prized.add(file);
  if (state.lives >= LIVES) return false;
  state.lives = state.level === 'noob' ? LIVES : state.lives + 1;
  return true;
}
/** Noob: a room, or a piece of the attic (clean.js, cleanedBy), without trash left calms down at time t (danger.js, isCalm). */
export function calmDown(state, world, file, t) {
  if (state.level !== 'noob' || !file || world.calm[file] !== undefined) return;
  if (isClean(file, world.trash)) world.calm[file] = t;
}
/** Mid: a life from a face he touches, unless he has them all. Returns the face, or undefined. */
export function takeFace(state, world, p) {
  if (state.level !== 'mid' || state.lives >= LIVES) return undefined;
  const q = FACES.find((f) => !world.faces.has(f.id) && touches(f, p));
  if (q) { world.faces.add(q.id); state.lives++; }
  return q;
}
