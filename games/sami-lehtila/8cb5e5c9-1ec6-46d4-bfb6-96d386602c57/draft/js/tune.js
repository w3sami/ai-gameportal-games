// Tuning values. config/tune.json holds the saved ones and wins over the
// defaults below; a key missing from it keeps its default. The debug panel
// (js/tuning.js) changes TUNE live. No DOM.

export const DEFAULTS = {
  fall: {            // js/ragdoll.js; speeds in tiles a second, times in seconds
    push: 5.5,       // sideways speed away from what hit him
    lift: 9,         // upward speed of that hit
    trip: 1.1,       // running into something low: share of his speed the head goes on with
    tripLift: 6,     // upward speed of that stumble
    gravity: 1,      // times the game's own gravity
    friction: .55,   // drag along the floor
    bounce: .32,     // share of a hard knock that bounces back
    min: 1.1,        // shortest time before he is back
    rest: .45,       // how long he must lie still before that
    max: 3,          // longest time before he is back
    skip: .4,        // after this a jump brings him back at once
  },
  cry: {             // his cry when he dies, js/sounds/common.js
    gain: .8,        // loudness
    rate: 1,         // speed of the recording: over 1 is higher and shorter
    reverb: .35,     // loudness of the echo of the room, 0 is none
    tail: 1.2,       // how long the echo rings, seconds
  },
};
export const TUNE = structuredClone(DEFAULTS);

/** Takes saved values over the current ones, only for keys that exist. */
export function applyTune(saved) {
  for (const [group, values] of Object.entries(DEFAULTS)) for (const key of Object.keys(values)) {
    const v = saved?.[group]?.[key];
    if (Number.isFinite(v)) TUNE[group][key] = v;
  }
}

export async function loadTune() {
  try {
    const r = await fetch(new URL('../config/tune.json', import.meta.url), { cache: 'no-store' });
    if (r.ok) applyTune(await r.json());
  } catch { /* defaults */ }
}
