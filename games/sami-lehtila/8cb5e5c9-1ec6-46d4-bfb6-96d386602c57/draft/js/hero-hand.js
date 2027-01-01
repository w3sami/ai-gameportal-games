// Viljo's hand from the side, for hero.js. Unit: tile. A hand is drawn from the wrist: `u` runs along the fingers, `v` towards the thumb.
// 'rest': the fingers loose, 'grip': a fist round what he holds, 'plant': the palm on a floor .09 below the wrist, the fingers ahead along it.
const NAIL = '#ffe9dc';
const PALM = [[-.02, -.042], [.03, -.056], [.078, -.05], [.082, .042], [.035, .054], [-.02, .042]];
// each finger from the far edge to the thumb: its knuckle, its middle joint and its tip
const LOOSE = [[[.066, -.04], [.104, -.043], [.13, -.036]], [[.07, -.015], [.116, -.016], [.15, -.008]], [[.07, .01], [.118, .011], [.154, .017]], [[.066, .033], [.11, .037], [.142, .04]]];
const FIST = LOOSE.map(([[u, v]], i) => [[u - .004, v], [u + .02, v], [.102 + (i % 3 ? .006 : 0), v + .002]]);
const THUMBS = { rest: [[.012, .036], [.052, .07], [.092, .072]], grip: [[.012, .036], [.05, .062], [.088, .046]], plant: [[.01, .0], [.06, -.006], [.1, .012]] };
// on a floor the far fingers are a little higher than the near one
const AHEAD = [[[.05, .024], [.096, .02], [.146, .036]], [[.056, .04], [.112, .037], [.172, .053]], [[.056, .057], [.114, .056], [.174, .07]], [[.05, .074], [.1, .075], [.15, .084]]];
const HEEL = [[-.042, -.02], [-.05, .05], [-.034, .09], [.066, .09], [.076, .06], [.066, .026], [.042, -.02]];

/** Paints the hand at the wrist `c`; `fore` is the forearm's angle from straight down. `kit`: hero.js's own polygon and limb. */
export function paintHand(c, fore, pose, skin, { poly, limb }) {
  const plant = pose === 'plant', s = Math.sin(fore), k = Math.cos(fore), [lit, dark] = skin;
  const at = plant ? ([u, v]) => [c[0] + u, c[1] + v] : ([u, v]) => [c[0] + s * u + k * v, c[1] + k * u - s * v];
  const bone = (a, b, wa, wb, tone = skin) => limb(at(a), at(b), wa, wb, tone);
  const mid = (a, b, q) => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q];
  const digit = ([a, b, tip], w, nail, edge) => {
    if (edge) { bone(a, b, w + .005, w + .005, [dark, dark]); bone(b, tip, w + .005, w * .7 + .004, [dark, dark]); }
    bone(a, b, w, w * .95); bone(b, tip, w * .95, w * .7);
    if (nail) bone(mid(b, tip, .72), tip, w * .3, w * .25, [NAIL, NAIL]);
  };
  const thumb = () => digit(THUMBS[pose], .0145, pose !== 'grip');
  if (plant) { thumb(); AHEAD.forEach((f) => digit(f, .0065, true, true)); poly(dark, ...HEEL.map(at)); poly(lit, ...[[.0, -.02], [-.004, .05], [.012, .066], [.066, .066], [.066, .026], [.042, -.02]].map(at)); return; }
  poly(dark, ...PALM.map(at)); poly(lit, ...[[-.02, -.004], [.03, -.014], [.078, -.026], [.082, .042], [.035, .054], [-.02, .042]].map(at));
  (pose === 'grip' ? FIST : LOOSE).forEach((f) => digit(f, .0105, pose === 'rest')); thumb();
}
