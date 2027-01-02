// Which hazards are listened to alone or not at all while their sounds are being made: the buttons of the panel of wishes (devtools/notes.js).
// It holds in the whole house until it is taken off or the tab is closed, and it is never kept in a file. A key is a room's file / a hazard's label.
const KEY = 'hangover.solo', kept = (() => { try { return JSON.parse(sessionStorage.getItem(KEY)) ?? {}; } catch { return {}; } })();
export const SOLOS = new Set(kept.solos), MUTES = new Set(kept.mutes);
const keep = () => { try { SOLOS.size || MUTES.size ? sessionStorage.setItem(KEY, JSON.stringify({ solos: [...SOLOS], mutes: [...MUTES] })) : sessionStorage.removeItem(KEY); } catch { /* until the page closes */ } };
/** Turns hazard `key` on or off in one of the two. */
export function toggle(set, key) { set.has(key) ? set.delete(key) : set.add(key); keep(); }
export function soundAll() { SOLOS.clear(); MUTES.clear(); keep(); }
/** Is it not to be heard: muted, or without a solo while something has one. A mute wins its own solo. */
export const isSilent = (key) => MUTES.has(key) || (SOLOS.size > 0 && !SOLOS.has(key));
