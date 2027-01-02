// The wind over the yards, the roof and the attic: how strong it is at a moment. It swells and sinks slowly, never twice alike, and dies down altogether
// between its gusts. The sliders are in TUNE.wind and TUNE.winds (tune.js); its sound is in js/sounds/wind.js. No DOM.
import { TUNE } from './tune.js';

let held = null;
/** Holds the wind at a strength for whoever listens to it (devtools/airs.js); null lets it go on. */
export const holdWind = (k) => { held = k; };
/** The values of the wind at a place: 'yard', 'roof' or 'attic'. */
export const windOf = (place) => ({ ...TUNE.wind, ...TUNE.winds[place] });
/** How strong it is at a place at t seconds: 0 is calm, 1 the strongest. */
export function windAt(t, place) {
  if (held !== null) return held;
  const { calm, length, least, most } = windOf(place), a = t * Math.PI * 2 / length, b = .5 + .3 * Math.sin(a) + .2 * Math.sin(a * .62 + 1.7);
  return least + (Math.max(least, most) - least) * Math.max(0, (b - calm) / (1 - calm)) ** 1.3;
}
