// east bathroom: what moves there, when and where, and how it looks
import { ballRow, eyes, line, place, poly, rect, ring, rnd, shade } from '../props.js';
import { COUNTER, DANCE, DRYER, MIXER, SHOWER, TUB, WARM, blob, clamp, ease, flow, glide, mix, water } from '../rooms/east-bathroom-plan.js';

const STEEL = '#a9bccb';
// Steam that rises from x, y and thins out. It never hurts.
const steam = (g, t, x, y, wide, amount, n = 6) => {
  for (let i = 0; i < n; i++) { const a = (t * .55 + i / n) % 1; blob(g, `rgba(255,255,255,${.4 * amount * (1 - a) * Math.min(1, a * 5)})`, x + (rnd(i * 3.3) - .5) * wide * (1 + a) + Math.sin(a * 5 + i) * .15, y - a * 2.1, .16 + a * .34, 8, i + a); }
};

// ---- the shower: gurgles and drips, then pours straight down
const fallen = (s) => (s <= 0 ? 0 : Math.min(SHOWER.up, 3 * s + 16 * s * s));
export const showerAt = (t) => {
  const since = water(t).shower, bottom = SHOWER.up - fallen(since), top = SHOWER.up - fallen(since - flow.pour), h = Math.max(.02, top - bottom);
  return { x: SHOWER.x, up: 0, since, top, bottom, safe: h < .2, vy: 9, parts: [{ x: SHOWER.x, up: bottom, w: SHOWER.w, h }] };
};
export function shower(g, h, t) {
  const { since, top, bottom } = h, near = clamp(1 + since / WARM), on = since > 0 && since < flow.pour, w = SHOWER.w / 2;
  if (!h.safe) {
    poly(g, '#8fdcffb0', -w * .8, -top, w * .8, -top, w, -bottom, -w, -bottom); poly(g, '#d6f5ffb0', -w * .8, -top, -w * .1, -top, -w * .2, -bottom, -w, -bottom);
    for (let i = 0; i < 26; i++) {
      const x = ((i + .5) / 13 - 1) * w * .92, y = bottom + (1 - (t * 2.6 + rnd(i * 7.3)) % 1) * (top - bottom), long = Math.min(.9, y - bottom);
      poly(g, i % 3 ? '#ffffff' : '#4db4f0', x - .035, -y, x + .035, -y, x + .05, -y + long, x - .05, -y + long);
    }
  }
  if (bottom < .05 && top > .1) {
    for (let i = 0; i < 12; i++) { const a = (t * 2.7 + i / 12) % 1, d = i % 2 ? 1 : -1; blob(g, i % 3 ? '#ffffff' : '#8fdcff', d * (w * .5 + a * .75), -Math.sin(a * Math.PI) * (.35 + .4 * rnd(i)), .12 * (1.2 - a), 6, i); }
  }
  steam(g, t, 0, -.4, 1.8, on ? 1 : clamp(1 - (since - flow.pour) / 1.5) * (since > 0 ? 1 : 0), 9);
  // the drops that warn
  if (since < 0) for (let i = 0; i < 3; i++) { const a = (t * 1.7 + i / 3) % 1; blob(g, '#6cc9f7', (i - 1) * .35, -SHOWER.up + a * a * 3 * near, .09 * near, 6); }
  // its head, a chrome bell with a face
  g.translate(Math.sin(t * 70) * .05 * (since < 0 ? near : on ? .6 : 0), -SHOWER.up);
  g.scale(1 + .06 * (on ? 1 : near) * Math.sin(t * 24), 1);
  poly(g, '#6f8798', -.18, -.95, .18, -.95, .3, -.72, .82, -.2, .82, 0, -.82, 0, -.82, -.2, -.3, -.72); poly(g, '#dfeaf2', -.18, -.95, 0, -.95, .02, -.72, .12, -.2, -.82, -.2, -.3, -.72); poly(g, '#ffffff', -.3, -.66, -.2, -.66, -.52, -.26, -.7, -.26);
  rect(g, '#e2542e', -.86, -.2, 1.72, .12); rect(g, '#ff9660', -.86, -.2, 1, .05); poly(g, '#33424f', -.76, -.06, .76, -.06, .68, .06, -.68, .06);
  for (let i = 0; i < 6; i++) rect(g, '#bfeaff', -.6 + i * .22, -.03, .1, .07);
  place(g, 0, -.4, 2.1, () => eyes(g, [0, 0], since < 0 ? .15 + .85 * near : on ? 1 : .15));
}

// ---- the hose: peeps out of the tub, rears up like a cobra and spits hot water in front
// of the tub on the left and then on the right
const LEFT = [.9, 1.6];
const RIGHT = [2.45, 3.15];
const REACH = 2.2;
const NECK = 4.7;
const DROP = .85;
/** Where the spit is that left the mouth q seconds ago; d: to the right 1, to the left -1. */
const spit = (d, q) => [MIXER[0] + d * (REACH + .4 + 2 * q), NECK - .85 - q * .4 - 4.9 * q * q];
const spits = (s) => [[LEFT, -1], [RIGHT, 1]].flatMap(([[from, to], d]) => { const old = Math.min(DROP, s - from), young = Math.max(0, s - to); return s > from && old > young ? [{ d, young, old }] : []; });
export const hoseAt = (t) => {
  const s = water(t).hose, near = clamp(1 + s / WARM), awake = s > -WARM && s < DANCE;
  const lift = glide(s, [[0, 0], [.45, 1], [3.6, 1], [DANCE, 0]]), lean = glide(s, [[0, 0], [.25, 0], [.85, -1], [1.65, -1], [2.4, 1], [3.2, 1], [3.75, 0]]);
  const hx = MIXER[0] + REACH * lean, hu = mix(awake && s < 0 ? 1.5 + .85 * ease(near * 2) : 1.7, NECK - .75 * lean * lean, lift), jets = spits(s), hood = (side) => ({ x: hx + side * .38 * Math.cos(lean * .3), up: hu - side * .38 * Math.sin(lean * .3), r: .27 }), parts = [{ x: hx, up: hu, r: .49 }, hood(-1), hood(1)];
  for (let k = .1; k < .95; k += .06) { const [x, up] = spine(k, hx, hu, lean, t); if (up > TUB.h + .1) parts.push({ x, up, r: .16 }); }
  for (const { d, young, old } of jets) for (let q = young; q <= old; q += .05) { const [x, up] = spit(d, q); if (up > .1) parts.push({ x, up, r: .16 * (1 + q) }); }
  return { x: MIXER[0], up: 0, s, near, awake, lift, lean, hx, hu, jets, parts, safe: lift < .25 && !jets.length };
};
const spine = (k, hx, hu, lean, t) => [mix(MIXER[0], hx, k ** 1.6) + Math.sin(k * 7 - t * 7) * .34 * Math.sin(k * Math.PI), mix(1.2, hu, k) + Math.sin(k * Math.PI) * 1.1 * lean * lean];
export function hose(g, h, t) {
  g.translate(-MIXER[0], 0);
  for (const { d, young, old } of h.jets) {
    const edge = (off) => { const p = []; for (let q = young; q <= old + .001; q += .05) { const [x, up] = spit(d, q); p.push([x + off * (1 + q), -Math.max(0, up)]); } return p; };
    const band = (c, a, b) => poly(g, c, ...edge(a).flat(), ...edge(b).reverse().flat());
    band('#4db4f0', -.17, .17); band('#c9f1ff', -.13, .07); band('#ffffff', -.05, .02);
    for (let i = 0; i < 9; i++) { const q = mix(young, old, (t * 2 + i / 9) % 1), [x, up] = spit(d, q); blob(g, i % 2 ? '#ffffff' : '#8fdcff', x + (rnd(i) - .5) * .5, -Math.max(.05, up) - .05, .09, 6, i); }
    if (old >= DROP - .06) { const [x] = spit(d, DROP); for (let i = 0; i < 8; i++) { const a = (t * 2.8 + i / 8) % 1; blob(g, i % 2 ? '#ffffff' : '#8fdcff', x + (i % 2 ? 1 : -1) * a * .6, -Math.sin(a * Math.PI) * .5, .12 * (1.2 - a), 6, i); } steam(g, t, x, -.2, .9, .9, 5); }
  }
  if (!h.awake) return;
  // everything under the rim is inside the tub
  g.save(); g.beginPath(); g.rect(0, -12, 20, 12 - TUB.h); g.clip();
  const pts = []; for (let i = 0; i <= 18; i++) { const [x, up] = spine(i / 18, h.hx, h.hu, h.lean, t); pts.push(x, -up); }
  line(g, '#5c7180', .34, ...pts); line(g, '#c7d6e1', .22, ...pts);
  for (let i = 1; i < 18; i++) { const [x, y, x2, y2] = pts.slice(i * 2 - 2, i * 2 + 2), a = Math.atan2(y2 - y, x2 - x) + Math.PI / 2; line(g, '#7d95a5', .06, x2 - Math.cos(a) * .14, y2 - Math.sin(a) * .14, x2 + Math.cos(a) * .14, y2 + Math.sin(a) * .14); }
  const shake = h.s < 0 ? h.near : 0, spitting = h.jets.some((j) => !j.young), side = Math.sign(h.lean) || 1;
  g.translate(h.hx + Math.sin(t * 60) * .04 * shake, -h.hu); g.rotate(h.lean * .3); g.scale(1.12, 1.12);
  // the hood of a cobra, made of brass
  poly(g, '#b8781c', -.2, .5, -.6, .05, -.42, -.36, .42, -.36, .6, .05, .2, .5); poly(g, '#ffcf5a', -.2, .5, -.6, .05, -.42, -.36, 0, -.36, 0, .5);
  poly(g, '#d3e0ea', ...ring(10, .44, .3)); poly(g, '#ffffff', -.4, -.16, -.2, -.38, .1, -.42, -.1, -.1); poly(g, '#8ea6b8', .42, .1, .3, .32, 0, .44, -.24, .36, .1, .2);
  // its mouth is the rose of the shower
  const wide = spitting ? .17 : .08; poly(g, '#27343f', side * .06 - .2, .2, side * .06 + .2, .2, side * .06 + .14, .2 + wide, side * .06 - .14, .2 + wide);
  if (!spitting && h.lift > .5) { const w = Math.sin(t * 22) * .06; line(g, '#e2342e', .05, side * .06, .26, side * .1 + w, .46, side * .02 + w, .56); line(g, '#e2342e', .05, side * .1 + w, .46, side * .2 + w, .55); }
  place(g, 0, -.04, 1.9, () => eyes(g, [0, 0], h.s < 0 ? .2 + .8 * h.near : 1));
  g.restore();
}

// ---- the hair dryer: hangs by its cord and blows to one side, then turns round. The hot
// air passes over who crouches on the shelf. It kicks back while it blows
const HUM = .75;
const JET = 2.9;
export const dryerAt = (blow, rest) => (t) => {
  const half = rest + HUM + blow, s = t % (half * 2), d = s < half ? -1 : 1, u = s % half, on = u > rest + HUM, since = u - rest - HUM;
  const near = clamp((u - rest) / HUM), kick = on ? Math.min(1, since * 6) : u < .5 ? 1 - ease(u * 2) : 0, was = on ? d : -d;
  const x = DRYER.x - (on ? d : was) * .4 * kick, len = on ? JET * Math.min(1, since / .18) * Math.min(1, (blow - since) / .12 + .15) : 0;
  const parts = [{ x: x + d * .08, up: DRYER.up + .1, w: 1.2, h: .74 }, { x: x - d * .11, up: DRYER.up + .8, w: .28, h: .66 }]; if (len) parts.push({ x: x + d * (.65 + len / 2), up: DRYER.up + .16, w: len, h: .6 });
  return { x: DRYER.x, up: DRYER.up, dx: x - DRYER.x, d, on, near, len, turn: mix(-d, d, ease(u / .45)), safe: !on, parts };
};
export function dryer(g, h, t) {
  const hot = h.on ? 1 : h.near, buzz = Math.sin(t * 80) * .03 * hot;
  // the cord to the ceiling
  const top = -(11.2 - DRYER.up), cx = h.dx + buzz; line(g, '#2b2430', .08, 0, top, h.dx * .1, top * .7, h.dx * .7 + Math.sin(t * 9) * .05 * hot, top * .5, cx, -1.42);
  rect(g, '#efe6d6', -.24, top - .02, .48, .16);
  g.translate(cx, -.44);
  if (h.on) for (let i = 0; i < 3; i++) {
    const c = ['#ff5a2670', '#ff9a2ea0', '#ffe37ac0'][i], tall = [.36, .25, .12][i], far = h.len * [1, .86, .68][i], up = [], low = [];
    for (let n = 0; n <= 9; n++) { const k = n / 9, x = h.d * (.55 + far * k), w = Math.sin(k * 13 - t * 34 + i) * .06, r = tall * (.6 + .4 * k); up.push([x, w - r]); low.unshift([x, w + r * .85]); }
    poly(g, c, ...up.flat(), h.d * (.75 + far), Math.sin(t * 30) * .08, ...low.flat());
  }
  if (h.on) for (let i = 0; i < 7; i++) { const a = (t * 3.2 + i / 7) % 1; rect(g, '#fff3b0', h.d * (.6 + a * h.len) - .1, (rnd(i) - .5) * .55, .2, .035); }
  g.save(); const flip = Math.abs(h.turn) < .12 ? .12 * (Math.sign(h.turn) || 1) : h.turn; g.scale(flip, 1); g.rotate(h.on ? .05 : 0);
  poly(g, '#7a1838', -.2, -.3, .1, -.3, .02, -1, -.24, -1); poly(g, '#d63a68', -.2, -.3, -.04, -.3, -.12, -1, -.24, -1); rect(g, '#ffce4a', -.27, -1.02, .32, .1);
  poly(g, '#27343f', .34, -.25, .66, -.31, .66, .29, .34, .23); poly(g, hot > .05 ? '#ff7a26' : '#59646e', .6, -.24, .68, -.24, .68, .22, .6, .22);
  if (hot > .05) for (const y of [-.16, 0, .14]) rect(g, '#ffe37a', .59, y - .02, .09 * hot, .05);
  poly(g, '#c22c5a', -.52, -.18, -.34, -.38, .2, -.4, .42, -.24, .42, .2, .2, .34, -.34, .32, -.52, .14); poly(g, '#ff6f9c', -.52, -.18, -.34, -.38, .2, -.4, .42, -.24, .42, -.06, -.52, .02); poly(g, '#ffc0d4', -.34, -.34, .16, -.36, .26, -.28, -.38, -.25);
  g.restore();
  place(g, -.06 * h.d, .0, 1.75, () => eyes(g, [0, 0], h.on ? 1 : h.near));
}

// ---- the curling tongs: snap their way along the floor like a small crocodile
const TRACK = [13.4, 17.1];
const BITES = 5;
const TURN = .7;
export const tongsAt = (step) => (t) => {
  const half = BITES * step + TURN, s = t % (half * 2), back = s >= half, u = s % half, [a, b] = back ? [...TRACK].reverse() : TRACK, d = Math.sign(b - a), n = Math.min(BITES, Math.floor(u / step)), f = u < BITES * step ? (u - n * step) / step : 0, go = clamp((f - .62) / .38);
  const x = mix(a, b, (n + ease(go)) / BITES), gape = go ? 1 - ease(go * 1.4) : ease(f / .5), turn = u < BITES * step ? d : mix(d, -d, ease((u - BITES * step) / TURN)), wide = Math.abs(turn);
  const jaw = (k) => [x + turn * (-.05 + k * Math.cos(.75 * gape) - .09 * Math.sin(.75 * gape)), .26 + k * Math.sin(.75 * gape) + .09 * Math.cos(.75 * gape)]; // k tiles along the upper jaw from its hinge
  return { x, up: 0, gape, turn, vx: go ? (b - a) / BITES / (step * .38) : 0, parts: [{ x: x - turn * .26, up: 0, w: .8 * wide, h: .7 }, { x: x + turn * .46, up: .06, w: .66 * wide, h: .22 }, ...ballRow(jaw(.2), jaw(.74), .1)] };
};
export function tongs(g, h, t) {
  const go = h.vx !== 0, flip = Math.abs(h.turn) < .12 ? .12 * (Math.sign(h.turn) || 1) : h.turn, w = Math.sin(t * 9) * .1;
  g.scale(flip, 1);
  if (go) for (const y of [-.2, -.42]) line(g, '#ffffff80', .04, -.8, y, -1.3, y);
  // the cord is its tail
  line(g, '#2b2430', .09, -.6, -.3, -.8, -.2 + w * .4, -.95, -.34 - w, -1.12, -.3 + w); poly(g, '#efe6d6', -1.28, -.4 + w, -1.08, -.38 + w, -1.08, -.2 + w, -1.28, -.18 + w); for (const y of [-.36, -.24]) rect(g, '#c9963c', -1.38, y + w, .1, .04);
  for (const x of [-.45, -.05, .25]) { const k = go ? Math.sin(t * 40 + x * 9) * .08 : 0; poly(g, '#1f5a50', x - .08, -.16, x + .08, -.16, x + .12 + k, 0, x - .06 + k, 0); }
  // jaws: hot iron with teeth
  const jaw = (up) => {
    const s = up ? -1 : 1;
    poly(g, '#d8341c', 0, 0, .78, 0, .84, s * .08, .74, s * .17, 0, s * .2); poly(g, up ? '#ff8a3a' : '#ff6a2a', 0, 0, .78, 0, .8, s * .06, 0, s * .1);
    for (let i = 0; i < 4; i++) poly(g, '#fff3d0', .18 + i * .16, 0, .3 + i * .16, 0, .24 + i * .16, -s * .1);
  };
  g.save(); g.translate(-.05, -.26); jaw(false); g.rotate(-.75 * h.gape); jaw(true); g.restore();
  poly(g, '#1f7a68', -.66, -.36, -.5, -.54, .02, -.56, .14, -.32, .06, -.14, -.56, -.14); poly(g, '#48c4a4', -.66, -.36, -.5, -.54, .02, -.56, .1, -.4, -.5, -.3); blob(g, '#ffce4a', -.02, -.28, .08, 7);
  steam(g, t, .4, -.4, .5, .55, 4);
  place(g, -.2, -.5, 1.65, () => eyes(g, [0, 0], 1), 0, Math.sign(flip));
}

// ---- the hot-water bottle: swells on the washstand and shoots straight up on its own jet
const PLACE = 16.95;
const SWELL = .9;
const UP = .75;
const DOWN = .65;
export const bottleAt = (high, wait) => (t) => {
  const s = t % (wait + SWELL + UP + DOWN), v = s - wait - SWELL, near = clamp((s - wait) / SWELL), f = v / UP, k = (v - UP) / DOWN, fly = v > 0;
  const up = COUNTER.h + (!fly ? 0 : v < UP ? high * (1 - (1 - f) ** 2) : high * (1 - k * k)), jet = fly && v < UP * .8 ? Math.min(1.1, up - COUNTER.h) : 0, parts = [{ x: PLACE, up, w: .92, h: .95 }, { x: PLACE, up: up + .9, w: .4, h: .36 }];
  if (jet > .1) parts.push({ x: PLACE, up: up - jet, w: .42, h: jet });
  return { x: PLACE, up, near, fly, jet, land: s < .3 ? 1 - s / .3 : 0, vy: !fly ? 0 : v < UP ? -high * 2 * (1 - f) / UP : high * 2 * k / DOWN, parts, safe: !fly };
};
export function bottle(g, h, t) {
  if (h.jet) { const w = Math.sin(t * 50) * .05; poly(g, '#4db4f0', -.14, 0, .14, 0, .26 + w, h.jet, -.26 + w, h.jet); poly(g, '#ffffff', -.08, 0, .06, 0, .1 + w, h.jet, -.14 + w, h.jet); for (let i = 0; i < 7; i++) { const a = (t * 3 + i / 7) % 1; blob(g, i % 2 ? '#ffffff' : '#8fdcff', (rnd(i) - .5) * (.4 + a), h.jet * a + a * .3, .13 * (1.2 - a), 6, i); } }
  if (!h.fly && h.near) steam(g, t, 0, -1.1, .4, h.near, 5);
  const fat = h.fly ? .06 : .24 * h.near + Math.sin(t * 40) * .03 * h.near, tall = 1 - .22 * h.land + (h.fly ? .08 : -.06 * h.near);
  g.translate(Math.sin(t * 66) * .03 * h.near * (h.fly ? 0 : 1), 0); g.scale(1 + fat + .15 * h.land, tall);
  poly(g, '#8f1722', -.4, -.1, -.3, 0, .3, 0, .4, -.1, .44, -.6, .3, -.82, .13, -.88, .13, -1, -.13, -1, -.13, -.88, -.3, -.82, -.44, -.6); poly(g, '#e8404a', -.4, -.1, -.3, 0, .06, 0, .1, -.88, -.13, -.88, -.3, -.82, -.44, -.6);
  for (let i = 0; i < 4; i++) for (const x of [-.27, .13]) rect(g, i % 2 ? '#c22a36' : '#ff7a7c', x, -.12 - i * .03, .14, .02);
  poly(g, '#ff9a96', -.36, -.58, -.26, -.76, -.14, -.8, -.3, -.4); rect(g, '#f4efe0', -.19, -1.12, .38, .14); rect(g, shade(STEEL, -.3), -.11, -1.18, .22, .07);
  place(g, 0, -.5, 1.85, () => eyes(g, [0, 0], h.fly ? 1 : h.near)); 
  poly(g, '#4a0d14', -.12, -.24, 0, -.3, .12, -.24, .08, -.17, -.08, -.17);
}
