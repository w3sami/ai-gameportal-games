// Where Ilmari was: a reload puts him back at his last checkpoint. Everything
// else starts afresh.
import { CHECKPOINTS } from './level.js';

const KEY = 'hangover.place';
let written = null;

export function savePlace(c) {
  if (c === written) return;
  written = c;
  try { localStorage.setItem(KEY, JSON.stringify([c.x, c.y])); } catch { /* no storage: he starts from the lawn */ }
}
/** The checkpoint nearest the saved place, or null. */
export function loadPlace() {
  let at = null;
  try { at = JSON.parse(localStorage.getItem(KEY)); } catch { /* as if nothing was saved */ }
  if (!Array.isArray(at) || at.length !== 2 || !at.every(Number.isFinite)) return null;
  const far = (c) => Math.hypot(c.x - at[0], c.y - at[1]);
  return CHECKPOINTS.reduce((a, b) => (far(b) < far(a) ? b : a));
}
