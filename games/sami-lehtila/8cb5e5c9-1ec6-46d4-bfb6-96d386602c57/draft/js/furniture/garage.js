// garage: the furniture drawn for it
import { line, place, poly, rect, ring, shade } from '../props.js';
import { CAR, PAINT, RUBBER, STEEL, WIRE } from '../rooms/garage-plan.js';

const DARK = '#2c343b', IRON = '#59646e', LIGHT = '#cdd6dd', YELLOW = '#f0b82e', RED = '#c93a35';
const ringAt = (x, y, n, r, from) => ring(n, r, from).map((v, i) => v + (i % 2 ? y : x));

// ---- the wall: painted blocks, and a band of warning stripes over the skirting
export function wall(g, w, h) {
  rect(g, '#6f8a86', 0, -h, w, h);
  for (let r = 0, y = 0; y < h; r++, y += .8) for (let x = r % 2 ? -.8 : 0, i = 0; x < w; x += 1.6, i++) {
    rect(g, ['#7b9691', '#76918c', '#809b96'][(i * 7 + r * 5) % 3], x + .03, -y - .77, 1.54, .74); rect(g, '#8ea8a2', x + .03, -y - .77, 1.54, .05);
  }
  rect(g, '#40565c', 0, -2.6, w, 2.6); rect(g, '#4a6269', 0, -2.6, w, 1.1);
  rect(g, YELLOW, 0, -2.95, w, .35); for (let x = -.3; x < w; x += .8) poly(g, '#2a2c30', x, -2.6, x + .35, -2.95, x + .75, -2.95, x + .4, -2.6);
  rect(g, '#2b3338', 0, -.3, w, .3); rect(g, '#5b6f70', 0, -h, w, .35);
}

// ---- the car, its wheels gone hopping, on a lift of one post
export function lift(g, { h }) {
  poly(g, '#20262b', -1.1, 0, 1.1, 0, .9, -.16, -.9, -.16);
  rect(g, '#a87f1c', -.42, -h, .84, h - .1); rect(g, YELLOW, -.42, -h, .5, h - .1); rect(g, '#ffd766', -.42, -h, .12, h - .1); rect(g, DARK, -.1, -h + .3, .2, h - .6);
  rect(g, IRON, -.55, -h - .2, 1.1, .3); rect(g, LIGHT, -.55, -h - .2, 1.1, .08);
  // the arms under the sills
  rect(g, '#7d5f14', -2.5, -CAR.up + .02, 5, .2); rect(g, YELLOW, -2.5, -CAR.up + .02, 5, .1);
  for (const x of [-2.4, 2.1]) { rect(g, DARK, x, -CAR.up - .14, .34, .2); rect(g, IRON, x, -CAR.up - .14, .34, .06); }
  rect(g, RED, .5, -1.5, .3, .5); for (const y of [-1.4, -1.2]) rect(g, '#f4efe2', .59, y, .12, .1);
}
export function car(g, { w }) {
  const body = PAINT, dark = shade(PAINT, -.38), lit = shade(PAINT, .35), rust = '#8c3a1c';
  const boot = CAR.up - CAR.boot, roof = CAR.up - CAR.roof, bay = CAR.up - CAR.bay;
  // exhaust, chassis, engine bay
  line(g, '#4a545d', .14, -.25, -.12, 1.5, -.08, 2.4, -.02); rect(g, '#1d2227', .3, -.45, w - .7, .4);
  rect(g, '#1d2227', 4.8, bay - .25, 2.2, .8);
  // the engine fills the bay to just under the shut bonnet
  const top = CAR.up - CAR.lid + .05;
  rect(g, IRON, 5.1, top + .16, 1.75, .6); rect(g, STEEL, 5.1, top + .16, 1.75, .08);
  poly(g, RED, 5.2, top + .18, 5.28, top, 6.02, top, 6.1, top + .18); rect(g, shade(RED, .4), 5.28, top, .74, .05); rect(g, '#2f4f6b', 6.25, top + .02, .55, .3); for (const x of [6.33, 6.6]) rect(g, LIGHT, x, top - .03, .12, .06);
  // glass
  poly(g, '#39505c', 1.62, boot, 2.3, roof + .12, 4.2, roof + .12, 4.95, boot); poly(g, '#7fa9b8', 1.75, boot, 2.36, roof + .2, 3.1, roof + .2, 3.1, boot); poly(g, '#7fa9b8', 3.24, boot, 3.24, roof + .2, 4.1, roof + .2, 4.76, boot);
  poly(g, '#c4dde4', 2.1, boot, 2.65, roof + .2, 2.9, roof + .2, 2.35, boot); poly(g, '#c4dde4', 3.6, boot, 3.95, roof + .2, 4.1, roof + .2, 4.2, roof + .33, 3.9, boot);
  // a wheel for steering and the headrest behind it
  line(g, DARK, .08, 4.2, boot, 4.05, boot - .34); rect(g, DARK, 3.3, boot - .42, .24, .42);
  // the pillars and the roof
  line(g, body, .15, 1.6, boot, 2.28, roof + .1); line(g, dark, .13, 3.17, boot, 3.17, roof + .1); line(g, body, .13, 4.25, roof + .1, 4.98, boot);
  poly(g, dark, 2.05, roof + .2, 2.18, roof + .03, 2.4, roof, 4.1, roof, 4.35, roof + .06, 4.42, roof + .2); poly(g, lit, 2.14, roof + .09, 2.4, roof, 4.1, roof, 4.35, roof + .09);
  // the body, dented and rusty along the sills
  poly(g, body, .05, -.35, 0, boot + .5, .12, boot + .04, .35, boot, 4.95, boot, 4.95, bay + .06, w - .1, bay + .06, w, bay + .3, w, -.3, w - .3, -.12, .3, -.12);
  poly(g, dark, .05, -.35, .03, -.75, w, -.75, w, -.3, w - .3, -.12, .3, -.12); poly(g, lit, .12, boot + .04, .35, boot, 4.95, boot, 4.95, boot + .1, .1, boot + .13);
  poly(g, '#4f8fb0', 1.95, -.32, 1.72, -.8, 1.72, boot + .1, 3.12, boot + .1, 3.12, -.32); poly(g, '#7db8d4', 1.72, boot + .1, 3.12, boot + .1, 3.12, boot + .24, 1.72, boot + .24);
  line(g, dark, .035, 3.2, boot + .1, 3.2, -.3, 4.7, -.3, 4.8, boot + .1); rect(g, LIGHT, 2.72, boot + .42, .3, .08); rect(g, LIGHT, 3.3, boot + .42, .3, .08);
  for (const [x, y, s] of [[.35, -.2, 1], [3.6, -.18, 1.2], [4.6, -.25, .8], [.25, -1.25, .6], [6.7, -.55, .7]]) poly(g, rust, x - .3 * s, y + .06, x - .16 * s, y - .18 * s, x + .1 * s, y - .24 * s, x + .34 * s, y - .06 * s, x + .22 * s, y + .06);
  // the empty wheel arches with their brake drums
  for (const x of [1.15, 5.85]) {
    poly(g, '#171b20', x - .72, -.1, x - .7, -.5, x - .42, -.86, x + .42, -.86, x + .7, -.5, x + .72, -.1); line(g, lit, .05, x - .72, -.12, x - .7, -.5, x - .42, -.86, x + .42, -.86, x + .7, -.5, x + .72, -.12);
    for (let i = 0; i < 4; i++) line(g, STEEL, .05, x - .1, -.8 + i * .1, x + .1, -.75 + i * .1);
    poly(g, '#7a4a34', ...ringAt(x, -.2, 10, .3)); poly(g, STEEL, ...ringAt(x, -.2, 10, .24)); poly(g, DARK, ...ringAt(x, -.2, 6, .09));
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .6; rect(g, LIGHT, x + Math.cos(a) * .16 - .025, -.2 + Math.sin(a) * .16 - .025, .05, .05); }
  }
  // lamps and bumpers, the rear one hanging by a bolt
  rect(g, RED, 0, boot + .5, .16, .36); poly(g, '#fff3c0', w - .32, bay + .24, w + .02, bay + .2, w + .02, bay + .56, w - .32, bay + .52);
  rect(g, IRON, w - .35, -.62, .5, .2); rect(g, LIGHT, w - .35, -.62, .5, .08);
  place(g, .4, -.6, 1, () => { rect(g, IRON, -.55, -.02, .8, .2); rect(g, LIGHT, -.55, -.02, .8, .08); }, -.24);
}
export function drip(g, { w }, t) {
  poly(g, '#14181c', -.35, 0, .1, -.09, w - .1, -.09, w + .4, 0); poly(g, IRON, .15, 0, .02, -.24, w - .02, -.24, w - .15, 0); poly(g, '#171b20', .02, -.24, .12, -.3, w - .12, -.3, w - .02, -.24);
  const f = (t * .55) % 1; if (f < .8) { const y = -1.85 + (f / .8) ** 2 * 1.55; poly(g, '#171b20', w / 2, y - .12, w / 2 + .05, y, w / 2, y + .05, w / 2 - .05, y); }
}

// ---- what he climbs on
/** Tyres lying on top of each other, not quite in line. */
export function tyres(g, { w, h }) {
  const n = 4, d = h / n;
  for (let i = 0; i < n; i++) {
    const x = [0, .09, -.06, .02][i], y = -i * d;
    poly(g, '#1c2027', x, y - .12, x + .1, y - .01, x + w - .1, y - .01, x + w, y - .12, x + w, y - d + .12, x + w - .1, y - d + .01, x + .1, y - d + .01, x, y - d + .12);
    poly(g, RUBBER, x, y - .12, x + .1, y - .03, x + w * .55, y - .03, x + w * .6, y - d + .01, x + .1, y - d + .01, x, y - d + .12); rect(g, '#5f687c', x + .1, y - d + .01, w - .2, .07);
    for (let k = .22; k < w - .15; k += .24) poly(g, '#12151a', x + k, y - .12, x + k + .1, y - d / 2, x + k, y - d + .14, x + k + .06, y - d + .14, x + k + .16, y - d / 2, x + k + .06, y - .12);
  }
}
/** A red tool trolley with one drawer left open. */
export function trolley(g, { w, h }) {
  for (const x of [.28, w - .28]) { poly(g, '#171b20', ...ringAt(x, -.17, 8, .17)); poly(g, STEEL, ...ringAt(x, -.17, 6, .07)); }
  rect(g, shade(RED, -.35), .04, -h + .1, w - .08, h - .42); rect(g, RED, .04, -h + .1, w * .66, h - .42);
  for (let i = 0; i < 4; i++) { const y = -h + .3 + i * .43; rect(g, shade(RED, -.5), .14, y + .33, w - .28, .05); rect(g, shade(RED, .25), .14, y, w - .28, .05); rect(g, LIGHT, w / 2 - .35, y + .13, .7, .08); }
  const y = -h + .73; rect(g, '#241014', .1, y - .06, w - .2, .12);
  line(g, STEEL, .07, .4, y, .5, y - .24); line(g, YELLOW, .1, .8, y, .74, y - .2); line(g, STEEL, .06, 1.25, y, 1.15, y - .26);
  rect(g, shade(RED, -.2), -.06, y, w + .12, .4); rect(g, shade(RED, .3), -.06, y, w + .12, .06); rect(g, LIGHT, w / 2 - .4, y + .17, .8, .09);
  rect(g, IRON, -.04, -h, w + .08, .16); rect(g, LIGHT, -.08, -h, w + .16, .08); line(g, STEEL, .08, w, -h + .3, w + .24, -h + .3, w + .24, -h + .75, w, -h + .75);
}
/** What stands on a shelf, by name. */
const THINGS = {
  cans: (g) => { [[0, 0, '#4f8f9a'], [.46, 0, '#d9a93a'], [.23, -.44, '#c4503f']].forEach(([x, y, c]) => { rect(g, shade(c, -.25), x - .2, y - .42, .4, .42); rect(g, c, x - .2, y - .42, .24, .42); rect(g, LIGHT, x - .22, y - .44, .44, .07); poly(g, shade(c, .4), x + .02, y - .38, x + .14, y - .38, x + .1, y - .14); }); },
  oil: (g) => { poly(g, '#3f6b4a', -.24, 0, -.24, -.5, -.08, -.68, .24, -.68, .24, 0); poly(g, '#5f9468', -.24, 0, -.24, -.5, -.08, -.68, .02, -.68, .02, 0); rect(g, DARK, -.02, -.8, .18, .13); poly(g, '#f0d060', -.02, -.44, .1, -.2, -.02, -.12, -.14, -.2); },
  vice: (g) => { rect(g, '#2f4f6b', -.42, -.14, .84, .14); poly(g, '#4a7396', -.24, -.14, -.16, -.34, .16, -.34, .24, -.14); for (const d of [-1, 1]) { rect(g, '#2f4f6b', d * .24 - .13, -.66, .26, .36); rect(g, '#6d9abd', d * .24 - .13, -.66, .1, .36); } line(g, LIGHT, .07, .34, -.46, .66, -.46); line(g, STEEL, .06, .66, -.66, .66, -.26); },
};
/** A wooden shelf on iron brackets. things: [name, x]. */
export function shelf(g, { w, things = [] }) {
  for (const x of [.4, w - .4]) { rect(g, DARK, x - .06, .1, .12, .75); line(g, IRON, .07, x, .8, x + (x < w / 2 ? .42 : -.42), .2); }
  for (const [name, x] of things) place(g, x, 0, 1, () => THINGS[name](g));
  rect(g, '#7d5529', 0, 0, w, .24); rect(g, '#d9ae6c', -.05, 0, w + .1, .1); for (const x of [.4, w - .4]) rect(g, STEEL, x - .03, .13, .06, .06);
}
/** An engine on the chains of a hoist, seen from its side; f.up is its top. */
export function engine(g, { w, up }) {
  const m = w / 2, top = up - 11.5;
  for (let y = top + .2; y < -1; y += .22) { rect(g, IRON, m - .06, y, .12, .14); rect(g, LIGHT, m - .025, y + .12, .05, .1); }
  poly(g, '#a87f1c', m - .3, -1.45, m + .3, -1.45, m + .22, -1, m - .22, -1); poly(g, YELLOW, m - .3, -1.45, m, -1.45, m, -1, m - .22, -1);
  for (const d of [-1, 1]) line(g, IRON, .06, m, -1, m + d * .85, .06);
  rect(g, IRON, 0, 0, w, .22); rect(g, LIGHT, -.05, 0, w + .1, .09);
  poly(g, '#3d4b54', .12, .22, w - .12, .22, w - .2, .85, w - .5, 1.25, .5, 1.25, .2, .85); poly(g, '#6d7f8a', .12, .22, w * .6, .22, w * .55, .85, .2, .85);
  for (let i = 0; i < 4; i++) { const x = .32 + i * .42; rect(g, '#8a4a34', x, .36, .26, .34); rect(g, '#b9694a', x, .36, .12, .34); }
  poly(g, DARK, ...ringAt(w - .1, .72, 10, .3)); poly(g, STEEL, ...ringAt(w - .1, .72, 10, .2)); poly(g, DARK, ...ringAt(w - .1, .72, 6, .07));
}

// ---- on the walls
/** The wire of the spanner, from hook to hook; drawn from the room's left end on the floor. */
export function wire(g) {
  const [ax, ah] = WIRE.from, [bx, bh] = WIRE.to, k = (bh - ah) / (bx - ax), a = [2.3, ah - k * (ax - 2.3)], b = [11.1, bh + k * (11.1 - bx)];
  line(g, '#20262b', .09, a[0], -a[1], b[0], -b[1]); line(g, LIGHT, .035, a[0], -a[1] - .02, b[0], -b[1] - .02);
  for (const [x, up] of [a, b]) { poly(g, IRON, ...ringAt(x, -up, 6, .2)); poly(g, YELLOW, ...ringAt(x, -up, 6, .1)); }
}
/** A board of tools. White outlines are left where the spanner and the hammer hung. */
export function board(g, { w, h }) {
  rect(g, '#6b4a26', -.08, -h - .08, w + .16, h + .16); rect(g, '#b98d54', 0, -h, w, h); poly(g, '#c79c62', 0, -h, w * .7, -h, w * .3, 0, 0, 0);
  for (let y = .2; y < h; y += .3) for (let x = .2; x < w; x += .3) rect(g, '#8a6434', x - .02, -y - .02, .04, .04);
  const chalk = '#fff8e6';
  line(g, chalk, .05, .4, -.4, .4, -1.5, .22, -1.7, .26, -2, .44, -1.82, .62, -2, .66, -1.7, .54, -1.5, .54, -.4, .4, -.4);
  line(g, chalk, .05, 1.2, -.4, 1.2, -1.55, .9, -1.55, .9, -1.95, 1.6, -1.95, 1.75, -1.6, 1.36, -1.6, 1.36, -.4, 1.2, -.4);
  // a saw and two screwdrivers did not join the revolt
  poly(g, STEEL, 2.05, -1.25, 2.4, -1.25, 2.3, -.35, 2.17, -.35); poly(g, LIGHT, 2.05, -1.25, 2.2, -1.25, 2.22, -.35, 2.17, -.35); poly(g, RED, 1.98, -1.25, 2.02, -1.8, 2.42, -1.8, 2.48, -1.25); rect(g, '#b98d54', 2.13, -1.62, .2, .2);
}
export function window_(g, { w, h }) {
  rect(g, '#40565c', -.14, -h - .14, w + .28, h + .28); rect(g, '#1d2b45', 0, -h, w, h); poly(g, '#2c406299', 0, -h, w * .6, -h, 0, -h * .2);
  poly(g, '#f0ead0', ...ringAt(w * .72, -h * .7, 9, .2)); poly(g, '#16242e', 0, 0, 0, -.5, .5, -.95, .8, -.6, 1.2, -1.1, w, -.45, w, 0); for (const [x, y] of [[.3, 1.5], [.9, 1.7], [1.2, 1.35]]) rect(g, '#e8f0ff', x, -y, .04, .04);
  rect(g, '#8fa5a4', w / 2 - .05, -h, .1, h); rect(g, '#8fa5a4', 0, -h / 2 - .05, w, .1); rect(g, '#b5c6c2', -.25, .1, w + .5, .13);
}
export function barrel(g, { w, h }) {
  rect(g, '#25506e', .03, -h, w - .06, h); rect(g, '#3a7ca5', .03, -h, w * .55, h); rect(g, '#6fb0d2', .1, -h, .12, h);
  for (const y of [h, h * .68, h * .36, .1]) { rect(g, '#1d3f57', 0, -y, w, .1); rect(g, '#7db8d4', 0, -y, w * .55, .04); }
  poly(g, '#171b20', .3, -h, .82, -h, .74, -h + .6, .62, -h + .25, .54, -h + .95, .44, -h + .3);
}
export function lamp(g, { w }) {
  for (const x of [.4, w - .4]) rect(g, DARK, x - .02, -1, .04, 1);
  const light = g.createLinearGradient(0, 0, 0, 5); light.addColorStop(0, '#eafff030'); light.addColorStop(1, '#eafff000');
  poly(g, light, 0, .2, w, .2, w + 1.4, 5, -1.4, 5); poly(g, IRON, .15, -.12, w - .15, -.12, w, .14, 0, .14); rect(g, '#f2fff4', .1, .14, w - .2, .1);
}
