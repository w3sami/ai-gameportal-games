// Word of what happens in the game, for those who only listen, such as the
// sounds. The names are listed in sounds/README.md. No DOM.
const ears = new Map();
export const on = (name, fn) => { (ears.get(name) ?? ears.set(name, []).get(name)).push(fn); };
let muted = false, aside = null;
/** While it is muted nobody hears of anything: a scene is run through without a sound (devtools/scenes.js). `tell(name, detail)` still hears. */
export const mute = (v, tell = null) => { muted = v; aside = tell; };
/** A listener that throws does not stop the game or the others. */
export function emit(name, detail = {}) {
  if (muted) { aside?.(name, detail); return; }
  for (const fn of [...(ears.get(name) ?? []), ...(ears.get('*') ?? [])]) try { fn(detail, name); } catch (e) { console.error(`event ${name}`, e); }
}
