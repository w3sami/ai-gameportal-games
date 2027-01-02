// A room's file may be half made. What throws in it is told once and left out
// from then on, so the rest of the game goes on.
export const ROOM_ERRORS = [];
export function roomFailed(what, error) { ROOM_ERRORS.push(`${what}: ${error.message}`); console.error(`rooms/${what}`, error); }
const failed = new Set();
/** Runs a room's own function; owner is what to leave out if it throws. */
export function attempt(owner, name, fn) {
  if (failed.has(owner)) return undefined;
  try { return fn(); } catch (e) { failed.add(owner); roomFailed(name, e); return undefined; }
}
