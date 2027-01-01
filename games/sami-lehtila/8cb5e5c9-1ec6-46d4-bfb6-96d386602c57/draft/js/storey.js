// Which floor is in the picture, and how the picture goes from one to the next: the new floor fades in while the old one fades out, and neither of
// their edges moves. What is outside the floor is covered with the house's outer wall or with earth (render.js). No DOM.
// A frame: { top, bottom: the floor now, was: the one before it or null, came: how far the new one has come, 0..1, shade: how much of the cover there is }

const same = (a, b) => a.top === b.top && a.bottom === b.bottom;
/** One picture on: `now` is the floor he is on (floorSeen), undefined outdoors, and k how much of the way is gone. */
export function stepStorey(f, now, k) {
  if (now && f.shade < .01) Object.assign(f, now, { was: null, came: 1 }); // nothing to fade from
  else if (now && !same(f, now)) {
    if (f.was && same(f.was, now)) { f.was = { top: f.top, bottom: f.bottom }; f.came = 1 - f.came; } // he turned back
    else { if (!f.was || f.came > .5) f.was = { top: f.top, bottom: f.bottom }; f.came = 0; }
    Object.assign(f, now);
  }
  if (f.was) { f.came += (1 - f.came) * k; if (f.came > .99) Object.assign(f, { was: null, came: 1 }); }
  f.shade += ((now ? 1 : 0) - f.shade) * k;
}
const out = (q, y) => (y < q.top || y >= q.bottom ? 1 : 0);
/** How much of what is at height y is covered, 0..1. */
export const coverAt = (f, y) => (f?.shade > .01 ? f.shade * (f.was ? out(f.was, y) * (1 - f.came) + out(f, y) * f.came : out(f, y)) : 0);
/** The heights between `from` and `to` that are covered: [top, bottom, how much]. */
export function covers(f, from, to) {
  const at = [from, ...[f.top, f.bottom, ...(f.was ? [f.was.top, f.was.bottom] : [])].filter((y) => y > from && y < to).sort((a, b) => a - b), to];
  return at.slice(1).map((end, i) => [at[i], end, coverAt(f, (at[i] + end) / 2)]).filter(([a, b, k]) => b > a && k > .005);
}
