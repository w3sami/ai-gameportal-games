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
  dark: {            // js/dark.js; the dark rooms
    own: 2.6,        // how far one sees round him without a lantern, tiles
    lantern: 9,      // and with it, at its smallest
    times: 1.5,      // how many times as large an area it lights at its largest
    beat: 3,         // from smallest to largest and back, seconds on average
    eyes: 1,         // how much the red of the enemies' eyes shines round itself, 0..1
    through: .75,    // how much of the red of the enemies' eyes is seen through the dark, 0..1
    black: .97,      // how black the rest is, 0..1
  },
  rope: {            // js/rope.js; the ropes he swings on
    pull: 30,        // gravity on a rope, tiles a second a second: more makes the swing quicker
    push: 6,         // how hard he swings himself with left and right, the same unit
    calm: .2,        // the share of its speed that a swing loses in a second
  },
  wind: {            // js/wind.js; the wind on the yards, and on the roof and in the attic where `winds` says nothing else
    calm: .45,       // the level it has to rise over to be heard, 0..1: more makes the calm between two gusts longer
    length: 17,      // from one gust to the next, seconds on average
    least: 0,        // how strong it is at its weakest, 0..1: 0 is silent
    most: 1,         // and at its strongest
    pace: .5,        // how quickly it wavers within a gust: 1 is restless, less is calmer
    howl: 1,         // how much the strong gusts howl, 0 is not at all
    pitch: 1,        // times as high as made
  },
  cry: {             // his cry when he dies, js/sounds/common.js
    gain: .28,       // loudness
    rate: 1,         // speed of the recording: over 1 is higher and shorter
    reverb: .35,     // loudness of the echo of the room, 0 is none
    tail: 1.2,       // how long the echo rings, seconds
  },
};
/** `volume`: by the name of a common sound (js/sounds/common.js) or `music/<name>`, how many times as loud as it is made. */
/** `winds`: the values of `wind` that the roof and the attic have of their own; the rest they share with the yards. */
/** `sounds`: what is heard in place of a sound as its code makes it, by its name: { use, parts, dice, sound } (js/audio.js, sourceOf; js/sound-parts.js). */
export const TUNE = { ...structuredClone(DEFAULTS), volume: {}, winds: { roof: {}, attic: {} }, sounds: {} };

/** Takes saved values over the current ones, only for keys that exist. */
export function applyTune(saved) {
  for (const [group, values] of Object.entries(DEFAULTS)) for (const key of Object.keys(values)) {
    const v = saved?.[group]?.[key];
    if (Number.isFinite(v)) TUNE[group][key] = v;
  }
  const numbers = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => Number.isFinite(v)));
  if (saved?.volume) TUNE.volume = numbers(saved.volume);
  if (saved?.sounds) TUNE.sounds = saved.sounds;
  if (saved) for (const place of Object.keys(TUNE.winds)) TUNE.winds[place] = numbers(saved.winds?.[place] ?? {});
}

export const volumeOf = (name) => TUNE.volume[name] ?? 1;

export async function loadTune() {
  try {
    const r = await fetch(new URL('../config/tune.json', import.meta.url), { cache: 'no-store' });
    if (r.ok) applyTune({ sounds: {}, ...await r.json() });
  } catch { /* defaults */ }
}
