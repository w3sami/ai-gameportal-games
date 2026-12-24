// boiler room: the furniture drawn for it
import { greyed, line, place, poly, rect, ring, rnd, shade } from '../props.js';
import { BLOW, BRASS, CALM, DARK, IRON, PIPES, RED, STEEL, beat, blob, pipeAt, pressure, smooth } from '../rooms/boiler-room-plan.js';

const COAL = '#3a3f4d', EDGE = '#fff4dc';

// ---- the wall: sooty bricks, a chimney breast behind the boiler, a stone foot
const bricks = (g, base, x0, x1, y0, y1, seed) => {
  const H = .42, W = 1.05;
  for (let r = 0, y = y0; y < y1 - .01; r++, y += H) for (let x = x0 - (r % 2) * W / 2, i = 0; x < x1; x += W, i++) {
    const a = Math.max(x0, x), b = Math.min(x1, x + W), k = rnd(seed + r * 17 + i * 5); if (b - a < .1) continue;
    const c = shade(base, (k - .6) * .14), h = Math.min(H, y1 - y); rect(g, c, a + .02, -y - h + .02, b - a - .04, h - .04); if (k > .5) rect(g, shade(c, .06), a + .02, -y - h + .02, b - a - .04, .05);
  }
};
export function wall(g, w, h) {
  rect(g, '#33252a', 0, -h, w, h); bricks(g, '#5e3a38', 0, w, 1.2, h, 3);
  rect(g, '#2f2224', 7.7, -h, 4.6, h); bricks(g, '#6d433c', 7.8, 12.2, 0, h, 40);
  for (const [a, b] of [[0, 7.7], [12.3, w]]) for (let x = a, i = 0; x < b - .1; x += 1.45, i++) { const c = shade('#4d4c56', (rnd(i * 3 + a) - .5) * .25), z = Math.min(b, x + 1.45); rect(g, c, x + .03, -1.2, z - x - .06, 1.17); rect(g, shade(c, .15), x + .03, -1.2, z - x - .06, .07); }
  // soot under the ceiling
  poly(g, '#1a141890', 0, -h, w, -h, w, -h + .5, 15, -h + .8, 12.5, -h + 1.7, 10, -h + 1.2, 7.5, -h + 1.8, 5, -h + .7, 0, -h + .5);
  pipes(g); for (const [x, up, a] of [[17.4, 5.6, 2.6], [18.35, 5.1, 3.6]]) dial(g, x, -up, a);
  rect(g, '#4a3a34', 0, -h, w, .32); rect(g, '#6b5548', 0, -h + .26, w, .06);
}

// ---- the boiler. No face on it: the gauge is what one looks at. f.round: its seconds
/** mind.him: where he hides behind it; the plates turn into a view of that place. */
export function boiler(g, f, t, done, mind) {
  const { w, h } = f, b = beat(t, f.round), k = pressure(b), hard = smooth((k - .6) / .4), m = w / 2;
  g.save(); g.translate(m + Math.sin(t * 53) * .025 * hard, 0); g.scale(1 + .025 * hard, 1); g.translate(-m, 0);
  for (const x of [.35, w - 1.15]) { poly(g, DARK, x - .1, 0, x + .9, 0, x + .75, -.5, x + .05, -.5); rect(g, '#59656f', x - .1, -.08, 1, .08); }
  poly(g, shade(IRON, -.38), 0, -.75, .35, -.35, w - .35, -.35, w, -.75, w, -h + .5, w - .4, -h + .08, .4, -h + .08, 0, -h + .5);
  poly(g, IRON, 0, -.75, .35, -.35, w * .72, -.35, w * .76, -h + .08, .4, -h + .08, 0, -h + .5); poly(g, shade(IRON, .22), .18, -.9, .42, -.7, .55, -h + .3, .4, -h + .22, .18, -h + .55);
  // the bands with their rivets, and the plate one stands on
  for (const x of [.95, w - 1.15]) { rect(g, shade(IRON, -.5), x, -h + .08, .24, h - .43); rect(g, shade(IRON, .1), x, -h + .08, .07, h - .43); for (let y = .65; y < h - .3; y += .42) blob(g, STEEL, x + .13, -y, .055, 6); }
  for (let x = 1.45; x < w - 1.3; x += .4) blob(g, shade(IRON, .3), x, -h + .34, .045, 6);
  rect(g, DARK, .1, -h, w - .2, .18); rect(g, EDGE, .1, -h, w - .2, .08);
  // the fire door, its bars glowing as the pressure climbs
  rect(g, DARK, 1.65, -1.55, 1.9, .95); poly(g, shade(RED, -.15), 1.75, -1.46, 3.45, -1.46, 3.45, -.68, 1.75, -.68);
  greyed(.55 * (1 - k), () => { for (let i = 0; i < 5; i++) { const x = 1.9 + i * .3; rect(g, '#5a1712', x, -1.32, .17, .5); const v = .2 + .28 * k * Math.abs(Math.sin(t * (4 + k * 4) + i * 2)); rect(g, '#ff7a26', x, -.82 - v, .17, v); rect(g, '#ffd24a', x + .04, -.82 - v * .5, .09, v * .5); } });
  rect(g, STEEL, 3.32, -1.2, .3, .09);
  g.restore();
  gauge(g, m, -2.95, k, t, hard);
  if (mind?.him) behind(g, mind.him, w, t);
}
const gauge = (g, x, y, k, t, hard) => {
  blob(g, shade(BRASS, -.35), x, y + .04, .98, 14); blob(g, BRASS, x - .02, y, .93, 14); blob(g, '#f6efdf', x, y, .78, 14);
  const at = (q) => Math.PI * (.8 + 1.4 * q);
  greyed(0, () => {
    // the red end of the scale, then the ticks and the needle
    for (let i = 0; i < 6; i++) { const a = at(.7 + i * .05), z = at(.75 + i * .05); poly(g, '#e8402f', x + Math.cos(a) * .72, y + Math.sin(a) * .72, x + Math.cos(z) * .72, y + Math.sin(z) * .72, x + Math.cos(z) * .52, y + Math.sin(z) * .52, x + Math.cos(a) * .52, y + Math.sin(a) * .52); }
    for (let i = 0; i <= 10; i++) { const a = at(i / 10), r = i % 5 ? .6 : .5; line(g, '#2b343c', i % 5 ? .03 : .05, x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a) * .72, y + Math.sin(a) * .72); }
    const a = at(k) + Math.sin(t * 47) * .06 * hard, u = Math.cos(a), v = Math.sin(a); poly(g, '#c3152b', x + u * .64, y + v * .64, x - v * .075, y + u * .075, x - u * .2, y - v * .2, x + v * .075, y - u * .075);
    blob(g, '#2b343c', x, y, .1, 8);
  });
};
// A look through the plates at the narrow warm place behind the boiler.
const behind = (g, { x, since }, w, t) => {
  const k = smooth((t - since) / .2), a = Math.max(.12, x - .95 * k), b = Math.min(w - .12, x + .95 * k), h = 2.05 * k; if (b - a < .3 || h < .3) return;
  const hole = (d) => [a - d, 0, a - d, -h * .72 - d, a + (b - a) * .22, -h - d, a + (b - a) * .78, -h - d, b + d, -h * .72 - d, b + d, 0];
  poly(g, '#a8bcc0', ...hole(.07)); g.save(); g.beginPath(); const p = hole(0); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.clip();
  rect(g, '#2a1a1c', a, -h, b - a, h); bricks(g, '#5d3830', .1, w - .1, 0, 2.1, 7); rect(g, '#17101480', a, -h, b - a, h * .3); g.restore();
};

// ---- in the wall: dull pipes, too dark to look like something to stand on
function pipes(g) {
  const c = '#7a4a3a', { r, ways } = PIPES;
  ways.forEach((way, n) => {
    for (const [k, w] of [[-.4, r * 2], [-.12, r * 1.1]]) { g.lineJoin = 'bevel'; line(g, shade(c, k), w, ...way.flatMap(([x, up]) => [x, -up])); }
    for (const [x, up] of way.slice(1, -1)) { blob(g, shade(c, -.45), x, -up, r * 1.4, 8, .39); blob(g, shade(c, -.1), x, -up, r * .95, 8, .39); }
    for (const d of n ? [2.6, 5, 8.2] : [3.2, 6.4]) { const q = pipeAt(n, d), u = Math.abs(q.dx) > .5; rect(g, '#2b2024', q.x - (u ? .07 : .34), -q.up - (u ? .34 : .07), u ? .14 : .68, u ? .68 : .14); }
  });
}
const dial = (g, x, y, a) => { blob(g, '#2b2024', x, y, .42, 10); blob(g, '#8d7a68', x, y, .33, 10); line(g, '#3a2020', .05, x, y, x + Math.cos(a) * .25, y + Math.sin(a) * .25); };

// ---- what floats. 0,0 is the left end of the surface one stands on: that keeps still,
// and what is under it breathes a little. A pale edge says one can stand there
const sway = (t, seed) => 1 + .05 * Math.sin(t * 1.7 + seed);
const edge = (g, w) => { rect(g, EDGE, 0, 0, w, .1); rect(g, '#8a7f78', .04, .1, w - .08, .04); };
/** A great lump of coal. */
export function coal(g, { w, seed }, t) {
  g.save(); g.scale(1, sway(t, seed));
  poly(g, shade(COAL, -.45), .02, .04, w - .02, .04, w + .08, .4, w * .84, .86, w * .55, 1.16, w * .3, 1.02, .1, .7, -.08, .34);
  poly(g, COAL, .02, .04, w * .62, .04, w * .7, .42, w * .42, .72, .1, .7, -.08, .34); poly(g, shade(COAL, .2), .02, .04, w * .4, .04, w * .3, .36, -.08, .34);
  poly(g, shade(COAL, .1), w * .62, .04, w - .02, .04, w + .08, .4, w * .7, .42); poly(g, shade(COAL, -.25), w * .42, .72, w * .7, .42, w * .84, .86, w * .55, 1.16);
  g.restore(); edge(g, w);
}
/** An iron hatch lying in the air, its hinges at one end and the handle under it. */
export function lid(g, { w, seed }, t) {
  g.save(); g.scale(1, sway(t, seed));
  line(g, STEEL, .09, w / 2 - .34, .36, w / 2 - .26, .66, w / 2 + .26, .66, w / 2 + .34, .36);
  poly(g, shade(RED, -.4), 0, .05, w, .05, w - .1, .42, .1, .42); poly(g, RED, 0, .05, w * .66, .05, w * .6, .42, .1, .42); rect(g, shade(RED, .25), .06, .14, w - .12, .05);
  for (let i = 0; i < 6; i++) blob(g, '#ffd9a0', .25 + i * (w - .5) / 5, .29, .05, 6);
  for (const x of [-.12, w - .14]) { rect(g, DARK, x, .08, .26, .28); blob(g, BRASS, x + .13, .22, .08, 6); }
  g.restore(); edge(g, w);
}
/** A valve wheel seen a little from below. f.round: the seconds of the boiler, on the one the steam turns. */
export function wheel(g, { w, round, seed }, t) {
  const rx = w / 2, ry = .4, c = round ? BRASS : '#5f9aa8', b = round ? beat(t, round) : 0, gone = round ? smooth((b - BLOW) / (CALM - BLOW)) * Math.PI * 6 : 0, turn = t * .25 + gone;
  const oval = (k, q) => Array.from({ length: 20 }, (_, i) => { const a = i / 20 * Math.PI * 2, u = Math.cos(a), v = Math.sin(a); return [rx + Math.sign(u) * Math.abs(u) ** .6 * (rx - k), ry + Math.sign(v) * Math.abs(v) ** .6 * (ry - k * q)]; }).flat();
  g.save(); g.scale(1, sway(t, seed));
  // the stem and its nut
  rect(g, shade(STEEL, -.4), rx - .11, ry, .22, .78); rect(g, STEEL, rx - .11, ry, .09, .78); rect(g, DARK, rx - .2, ry + .5, .4, .14);
  g.lineJoin = 'bevel'; const rim = (k) => { const p = oval(k, .8); return [...p, p[0], p[1], p[2], p[3]]; };
  for (let i = 0; i < 5; i++) { const a = turn + i * Math.PI * 2 / 5; line(g, shade(c, Math.sin(a) > 0 ? -.1 : -.4), .13, rx, ry, rx + Math.cos(a) * (rx - .14), ry + Math.sin(a) * (ry - .1)); }
  line(g, shade(c, -.4), .2, ...rim(.1)); line(g, c, .11, ...rim(.07));
  for (let i = 0; i < 10; i++) { const a = turn + i * Math.PI / 5; if (Math.sin(a) > .1) blob(g, shade(c, .4), rx + Math.cos(a) * (rx - .1), ry + Math.sin(a) ** .6 * (ry - .08), .06, 6); }
  blob(g, shade(c, -.35), rx, ry, .22, 8); blob(g, shade(c, .2), rx, ry - .02, .14, 8);
  g.restore(); edge(g, w);
}

export function lamp(g) {
  const light = g.createLinearGradient(0, 0, 0, 4.5); light.addColorStop(0, '#ffdf9038'); light.addColorStop(1, '#ffdf9000'); poly(g, light, -.4, 0, .4, 0, 2.2, 4.5, -2.2, 4.5);
  rect(g, DARK, -.03, -1.3, .06, .6); poly(g, DARK, -.42, -.42, -.2, -.74, .2, -.74, .42, -.42); blob(g, '#fff0b8', 0, -.2, .25, 8);
  for (const x of [-.26, 0, .26]) line(g, '#59656f', .035, x, -.42, x * .8, .1); line(g, '#59656f', .035, -.29, -.15, .29, -.15);
}
