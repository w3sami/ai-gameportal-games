// sewer-junction: its own furniture
import { line } from '../props.js';

/** A web under the ceiling, its middle at the middle of its width; the thread of a spider hangs from it. */
export function web(g, { w }) {
  const rays = [[-.5, .02], [-.42, .42], [-.2, .7], [0, .5], [.2, .74], [.42, .4], [.5, .02]].map(([x, y]) => [x * w, y * w * .55]);
  g.save(); g.translate(w / 2, 0);
  for (const [x, y] of rays) line(g, '#dfeaf0', .03, 0, 0, x, y);
  for (const k of [.35, .62, .88]) line(g, '#dfeaf0', .025, ...rays.flatMap(([x, y], i) => [x * k * (i % 2 ? .93 : 1), y * k * (i % 2 ? .93 : 1)]));
  g.restore();
}
