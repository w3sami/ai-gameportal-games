// Movements that rooms share. Everything follows from the time alone. No DOM.

/** The value at time t of a line drawn through [time, value] points. */
export function along(t, points) {
  const i = points.findIndex(([at]) => at > t);
  if (i < 1) return points.at(i).at(1);
  const [t0, a] = points[i - 1], [t1, b] = points[i];
  return a + (b - a) * (t - t0) / (t1 - t0);
}
/** The point `long` tiles down a rope hung at x, up. reach: radians to either
 *  side; period: seconds there and back; a: the rope's angle now. */
export function pendulum(t, { x, up, long, reach, period }) {
  const a = Math.sin(t / period * Math.PI * 2) * reach;
  return { x: x + Math.sin(a) * long, up: up - Math.cos(a) * long, a };
}
