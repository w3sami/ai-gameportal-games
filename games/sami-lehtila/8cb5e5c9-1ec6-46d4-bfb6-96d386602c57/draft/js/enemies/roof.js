// On the roof: a tall stork that stands on the west chimney and pecks, bats, and a raccoon that sends barrels down the roof. No sounds of their own.
import { eyes, greyed, line, poly, rect, ring, rnd, shade } from '../paint.js';
import { ballRow } from './common.js';

// Its places are from its feet, x to the right and height up. Its legs and its body bar the way over the chimney.
const BODY = [0, 3.35], BEAK = 1.4, REST = [1.25, 5], COILED = [.1, 5.5];
// It is a gate: whoever comes near is pecked at without a break, and the legs and the body hurt all the time, so nobody gets past before the smoke
// has driven it off. With nobody near it pecks at its leisure and its beak gets stuck in the roof.
const beat = (coil, strike, stay, back, pause) => ({ coil, strike, stay, back, cycle: coil + strike + stay + back + pause }); // seconds
const IDLE = beat(.75, .11, 1.3, .45, .3), ANGRY = beat(.16, .08, .08, .13, 0);
const NEAR = 4.6, REACH = 3.1, DEEP = .14, HIGHEST = 1.6; // how near he is pecked at, how far aside the beak gets, how deep it sinks and how high it strikes
const SCARED = 11, CROUCH = .35, AWAY = 3.2; // how near he sees it leave the smoke; seconds before it is up and until it is out of sight
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (k) => k * k * (3 - 2 * k), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

/** What it makes of him. x, up: where it stands, slope: how much the roof rises in a tile, from 0,0.
 *  { at, aim, face, angry }: when the peck began, where it goes, the way it faces and whether it is at him. { off }: when it left the smoke of the hearth under it, for good. */
export const watching = (x, up, slope) => (mind, him, t) => {
  const under = (dx) => (Math.abs(dx) < 1.05 ? 0 : (x + dx) * slope - up) - DEEP; // the top of the chimney or the roof beside it
  if (mind?.off !== undefined && t >= mind.off) return mind;
  const dx = him.x - x, dup = him.up - up, out = him.up > him.x * slope - .3;
  if (him.done?.has('fireWest')) return out && Math.abs(dx) < SCARED ? { off: t, face: mind?.face ?? -1 } : { smoked: true, face: mind?.face ?? -1 };
  const face = mind?.face ?? -1, near = out && Math.abs(dx) <= NEAR && dup >= -5;
  if (mind?.aim && t >= mind.at && t < mind.at + (mind.angry ? ANGRY : IDLE).cycle && (mind.angry || !near)) return mind;
  // nobody near: it pecks at what lies between its feet
  if (!near) return { at: t, aim: [face * .5, -DEEP], face };
  const to = clamp(dx, -REACH, REACH), low = under(to); // in the air it is met at the height of its middle
  return { at: t, angry: true, aim: [to, Math.max(low, Math.min(HIGHEST, dup > low + 1 ? dup + .5 : low))], face: Math.abs(dx) > .5 ? Math.sign(dx) : face };
};

/** Its pose s seconds into a peck: head, tip and the root of its neck, all as if it faced right; `out`: whether the beak hurts. */
function pose(s, aim, { coil: COIL, strike: STRIKE, stay: STAY, back: BACK } = IDLE) {
  const hit = s < COIL ? 0 : s < COIL + STRIKE ? ((s - COIL) / STRIKE) ** 2 : 1 - ease(clamp((s - COIL - STRIKE - STAY) / BACK)), low = aim[1] < 0 ? .75 : .5;
  const coil = s < COIL ? ease(clamp(s / (COIL * .6))) : s < COIL + STRIKE ? 1 : 0, tilt = hit * low - coil * (1 - hit) * .18, tug = s > COIL + STRIKE + .25 && s < COIL + STRIKE + STAY ? Math.max(0, Math.sin((s - COIL - STRIKE) * 17)) * .16 : 0, sink = hit * .35 - tug;
  const root = [BODY[0] + Math.cos(tilt) * .85 + Math.sin(tilt) * .3, BODY[1] - sink - Math.sin(tilt) * .85 + Math.cos(tilt) * .3];
  const far = Math.hypot(root[0] - aim[0], root[1] - aim[1]), there = [aim[0] + (root[0] - aim[0]) / far * BEAK, aim[1] + (root[1] - aim[1]) / far * BEAK];
  const head = mix(mix(REST, COILED, coil), there, hit), to = Math.atan2(aim[1] - head[1], aim[0] - head[0]), way = hit > 0 ? to : -.55 + (Math.max(-1.3, to) + .55) * coil;
  const turn = hit > 0 && s > COIL + STRIKE + STAY ? to + (-.55 - to) * (1 - hit) : way;
  return { tilt, sink, root, head, tip: [head[0] + Math.cos(turn) * BEAK, head[1] + Math.sin(turn) * BEAK], hit, coil, tug, stuck: s >= COIL + STRIKE && s < COIL + STRIKE + STAY ? s - COIL - STRIKE : -1, out: s >= COIL && s < COIL + STRIKE + .06 };
}
const LEGS = { w: .8, h: 2.9 }, TRUNK = [[-.65, 3.3, .5], [0, 3.35, .6], [.65, 3.35, .5]]; // of its body: x, height and radius
/** Where it is and what of it hurts: its legs and its body, and its beak as it strikes. */
export const storkAt = (x, up) => (t, mind) => {
  const face = mind?.face ?? -1, still = { ...pose(IDLE.cycle, [.5, -DEEP]), x, up, face, vx: 0, vy: 0 };
  if (mind?.off !== undefined) {
    const s = t - mind.off, k = Math.max(0, s - CROUCH); if (s > AWAY) return { ...still, r: .5, safe: true, gone: true };
    return { ...still, face: -1, x: x - 1.5 * k - 1.9 * k * k, up: up + 3 * k + .5 * k * k, r: .5, safe: true, fly: s, sink: k ? 0 : .5 * s / CROUCH };
  }
  if (mind?.smoked) return { ...still, r: .5, safe: true, cough: true };
  const way = mind?.angry ? ANGRY : IDLE, now = mind?.aim ? pose(Math.min(way.cycle, t - mind.at), [mind.aim[0] * face, mind.aim[1]], way) : still, on = ([a, b]) => ({ x: x + a * face, up: up + b });
  const body = [{ x, up, ...LEGS }, ...TRUNK.map(([a, b, r]) => ({ ...on([a, b - now.sink]), r }))];
  return { ...still, ...now, parts: now.out ? [...body, ...[0, .35, .7, .95].map((k) => ({ ...on(mix(now.head, now.tip, k)), r: k > .9 ? .2 : .28 }))] : body };
};

const WHITE = '#f4f1ea', SHADE = '#b9bfd0', INK = '#262a3a', SHEEN = '#4a5270', RED = '#e2483a', DARK = '#a32a2c';
/** The neck: a ribbon along a bow from the root to the head, thinner towards the head. */
function neck(g, root, head, bow) {
  const mid = [root[0] + bow[0], root[1] + bow[1]], end = [head[0] - bow[2], head[1] - .1], left = [], right = [], fold = [];
  for (let i = 0; i <= 10; i++) {
    const k = i / 10, q = 1 - k, at = (d) => q * q * q * root[d] + 3 * q * q * k * mid[d] + 3 * q * k * k * end[d] + k * k * k * head[d], to = (d) => 3 * q * q * (mid[d] - root[d]) + 6 * q * k * (end[d] - mid[d]) + 3 * k * k * (head[d] - end[d]);
    const dx = to(0), dy = to(1), n = Math.hypot(dx, dy) || 1, w = .34 - .17 * k, x = at(0), y = -at(1), nx = dy / n, ny = dx / n;
    left.push(x - nx * w, y - ny * w); right.unshift(x + nx * w, y + ny * w); fold.unshift(x + nx * w * .1, y + ny * w * .1);
  }
  const back = []; for (let i = 0; i < right.length; i += 2) back.push(right[i], right[i + 1]);
  poly(g, WHITE, ...left, ...back); const pairs = []; for (let i = fold.length - 2; i >= 0; i -= 2) pairs.push(fold[i], fold[i + 1]); poly(g, SHADE, ...pairs, ...back);
}
export const SQUAWK = .1; // seconds from its leaving until it cries out, its beak wide open
const BEATS = 11, UNFOLD = .1; // of its flight: radians a second, and seconds of its crouch until the wings begin to open
const ARM = [.8, .95, .85], BACKWARDS = [-1, .22], FOLDED = [[.3, -.28], [-.5, -.12], [.32, .02], [-.5, .12]]; // shoulder to elbow, wrist and the end of the hand
const blend = (a, b, k) => { const n = [a, b].map((c) => parseInt(c.slice(1), 16)); return `rgb(${[16, 8, 0].map((d) => Math.round(((n[0] >> d) & 255) * (1 - k) + ((n[1] >> d) & 255) * k))})`; };
const along = (pts, k) => { const i = Math.min(pts.length - 2, Math.floor(k * (pts.length - 1))); return mix(pts[i], pts[i + 1], k * (pts.length - 1) - i); };
const unit = ([a, b]) => { const n = Math.hypot(a, b) || 1; return [a / n, b / n]; };
/** One long feather from `at` along `dir`, its end bent aside by `bend`. */
function feather(g, c, at, dir, long, wide, bend) {
  const [a, b] = dir, on = (k, w) => [at[0] + a * long * k - b * w, at[1] + b * long * k + a * w + bend * k * k];
  poly(g, c, ...on(0, -wide * .7), ...on(.55, -wide), ...on(.9, -wide * .7), ...on(1, 0), ...on(.85, wide * .8), ...on(.5, wide), ...on(0, wide * .7));
}
/** A wing in flight, 0,0 in the middle of the body. The shoulder leads the beat `th` (sin 1 up, -1 down), and the elbow, the wrist and the feathers follow it one after
 *  another: stretched out on the way down, bent and drawn in on the way up. open: 0 folded .. 1 spread, side: 1 the near wing, -1 the far one. */
function wing(g, th, open, side) {
  const up = Math.max(0, Math.cos(th - .5)), pts = [[.3, -.3]], pitch = .52 * Math.cos(th - .35) + .04, lift = [.95 * Math.sin(th) + .18, .95 * Math.sin(th - .5) + .08, 1.1 * Math.sin(th - 1.05)], sweep = [-.2 - .4 * up, .32 + .3 * up, -.2 - .75 * up];
  ARM.forEach((l, i) => { const [x, y] = pts[i], out = l * Math.cos(sweep[i]); pts.push([x + l * Math.sin(sweep[i]), y - out * Math.sin(lift[i]) + side * out * Math.cos(lift[i]) * .34]); });
  const [S, E, W, H] = pts.map((q, i) => mix(FOLDED[i], q, open)), back = unit(mix(BACKWARDS, [-1, pitch], open)), hand = unit(mix(BACKWARDS, unit([H[0] - W[0], H[1] - W[1]]), open));
  const drag = Math.cos(th - 1.5) * .34 * open, far = side < 0, inks = far ? ['#3a4160', SHEEN] : [INK, '#363c54'], seen = clamp(.5 + side * .7 * Math.sin(th - .3)) * open; // seen: how much of its underside shows
  // the black feathers, from the tip in: the hand's spread like fingers on the way down
  for (let i = 7; i >= 0; i--) { const k = i / 7, spread = k * (.95 - .3 * up); feather(g, inks[i % 2], mix(W, H, k), unit(mix(back, hand, spread)), 1.25 + .3 * Math.sin(k * 2.4), .15 - .04 * k, drag * (.6 + .6 * k)); }
  for (let i = 8; i >= 0; i--) { const k = .16 + .84 * i / 8; feather(g, inks[(i + 1) % 2], along([S, E, W], k), back, .95 + .4 * Math.sin(k * 2.2), .17, drag * .5 * k); }
  // the white ones over them in two rows, each with a notched edge, and the arm itself
  const row = (c, deep) => { const edge = []; for (let i = 10; i >= 0; i--) { const k = i / 10, [x, y] = along([S, E, W, H], k), d = deep * (1 - .55 * k ** 3) * (i % 2 ? 1.1 : .92); edge.push(x + back[0] * d, y + back[1] * d + drag * .2 * k); } poly(g, c, ...S, ...E, ...W, ...H, ...edge); };
  const light = far ? SHADE : WHITE, dim = far ? '#8f97b0' : SHADE;
  row(blend(dim, far ? '#7b839e' : '#9ea6bd', seen), .84); row(blend(light, dim, seen * .55), .56);
  const thick = [.17, .14, .11, .04], top = [S, E, W, H].flatMap(([x, y], i) => [x + thick[i] * .7, y - thick[i] * .3]), low = [H, W, E, S].flatMap(([x, y], i) => [x - thick[3 - i] * 1.3, y + thick[3 - i] * .6]);
  poly(g, blend(light, dim, seen * .2), ...top, ...low);
}
/** The stork, 0,0 between its feet, facing right. */
export function stork(g, s, t) {
  if (s.gone) return;
  g.save(); g.scale(s.face, 1); g.lineCap = g.lineJoin = 'round';
  if (s.stuck >= 0 && s.stuck < .5) for (let i = 0; i < 6; i++) { // chips fly from where the beak went in
    const k = s.stuck, a = (i - 2.5) * .8, cx = s.tip[0] + a * k * 2.2, cy = -s.tip[1] - DEEP - (3.4 - Math.abs(a)) * k + 7 * k * k, r = .11 * (1 - k * 1.6);
    poly(g, i % 2 ? '#c9674c' : '#d8cfc0', cx - r, cy, cx, cy - r, cx + r, cy + r * .4);
  }
  const flying = s.fly > CROUCH, open = s.fly === undefined ? 0 : ease(clamp((s.fly - UNFOLD) / (CROUCH - UNFOLD))), beats = Math.PI / 2 + Math.max(0, (s.fly ?? 0) - CROUCH) * BEATS, heave = flying ? Math.cos(beats) * .1 : 0, // the body rises as the wings go down
    cough = s.cough ? Math.max(0, Math.sin(t * 9)) * Math.max(0, Math.sin(t * 1.7)) * .16 : 0;
  g.save(); g.translate(0, heave);
  const hip = [-.1, BODY[1] - s.sink - .4], tilt = flying ? .1 : s.tilt;
  // legs: thigh, a knee that bends backwards, toes
  for (const [d, c] of [[.28, DARK], [-.22, RED]]) {
    if (flying) { const a = Math.cos(beats - .9) * .1, b = Math.cos(beats - 1.8) * .22; line(g, c, .13, hip[0] + d, -hip[1], -1.5 + d, -hip[1] + .5 + a, -2.9 + d, -hip[1] + .55 + d * .3 + b); continue; }
    const knee = [hip[0] + d - .16 - s.sink * .7, hip[1] * .52]; line(g, c, .14, hip[0] + d, -hip[1], knee[0], -knee[1], d, -.06); poly(g, c, knee[0] - .12, -knee[1], knee[0], -knee[1] - .15, knee[0] + .12, -knee[1], knee[0], -knee[1] + .15);
    line(g, c, .1, d - .22, -.04, d, -.1, d + .42, -.04); line(g, c, .08, d, -.1, d + .28, -.02);
  }
  g.save(); g.translate(BODY[0], -BODY[1] + s.sink); g.rotate(tilt);
  if (open) wing(g, beats - .12, open, -1);
  poly(g, INK, -.7, -.3, -1.75, .12, -1.6, .34, -.7, .4); // the tail
  poly(g, WHITE, -1.05, -.12, -.6, -.55, .1, -.68, .75, -.55, 1.08, -.2, .95, .2, .45, .55, -.35, .58, -.9, .25); poly(g, SHADE, -1.05, -.12, -.2, .12, .95, .2, .45, .55, -.35, .58, -.9, .25);
  if (!open) { poly(g, INK, .1, -.2, -.35, -.42, -1, -.22, -2, .3, -1.25, .3, -.5, .34, 0, .16); poly(g, SHEEN, .1, -.2, -.35, -.42, -1, -.22, -1.5, .04, -.6, .02); poly(g, WHITE, .55, -.3, .1, -.6, -.6, -.5, -.95, -.22, -.3, -.12, .3, .02); } else wing(g, beats, open, 1);
  g.restore();
  const head = flying ? [2.2, BODY[1] + .5 + heave * .7] : [s.head[0] + cough, s.head[1] - cough * 1.5], tip = flying ? [3.6, BODY[1] + .4 + heave * .7] : [s.tip[0] + cough, s.tip[1] - cough * 3], root = flying ? [.8, BODY[1] + .2] : s.root, loose = flying ? 0 : 1 - s.hit;
  neck(g, root, head, [.55 * loose + .15, .55 * loose, .75 * loose - .25 * s.hit * (flying ? 0 : 1)]);
  const a = Math.atan2(-(tip[1] - head[1]), tip[0] - head[0]), cry = s.fly === undefined ? 0 : Math.sin(clamp((s.fly - SQUAWK) / .5) ** .6 * Math.PI), agape = (flying ? 0 : s.coil * (1 - s.hit) * .16 + cough) + cry * .3;
  g.save(); g.translate(head[0], -head[1]); g.rotate(a);
  g.save(); g.rotate(agape); poly(g, DARK, .15, 0, BEAK, .02, .2, .17); g.restore(); g.save(); g.rotate(-agape); poly(g, RED, .12, -.18, BEAK, .02, .15, .05); poly(g, '#ff8464', .12, -.18, BEAK, .02, .3, -.08); g.restore();
  poly(g, WHITE, -.36, -.02, -.24, -.27, .05, -.34, .28, -.18, .26, .1, .02, .25, -.26, .2); poly(g, SHADE, -.36, -.02, .26, .1, .02, .25, -.26, .2); poly(g, INK, -.12, -.12, .02, -.22, .3, -.07, .02, .03);
  eyes(g, [.02, -.13], 1); g.restore(); g.restore(); g.restore();
}

const FUR = '#54406e', SKIN = '#8f5f9e', BONE = '#3a2c52';
/** A bat that sways round x, `up` tiles above the roof, whose height at an x roof(x) tells: the bottom of its body, `wide` tiles to either side; each has a time of its own, `ahead`. */
export const batAt = (x, up, wide, ahead, roof) => (t) => {
  const a = t * .9 + ahead, b = t * 2.3 + ahead;
  // the body with its ears, and each wing from the shoulder over the wrist to the tip, as `bat` beats them
  const cx = x + Math.sin(a) * wide, low = roof(cx) + up - Math.sin(b) * .4, mid = low + .32, beat = t * 13 + ahead, wrist = mid + .1 + Math.sin(beat) * .36, tip = mid - .1 + Math.sin(beat - .8) * .6;
  return { x: cx, up: low, parts: [{ x: cx, up: low, w: .56, h: .95 }, ...[-1, 1].flatMap((d) => [...ballRow([cx + d * .35, mid + .05], [cx + d * .62, wrist], .2), ...ballRow([cx + d * .72, wrist - .12], [cx + d * 1.06, tip + .02], .17)])], vx: Math.cos(a) * .9 * wide, vy: Math.cos(b) * .92, ahead };
};
/** An angry bat, 0,0 at the bottom of its body. It leans the way it flies. */
export function bat(g, { vx, ahead }, t) {
  g.save(); g.translate(0, -.32); g.rotate(vx * .07); g.lineCap = g.lineJoin = 'round';
  const beat = t * 13 + ahead, up = Math.sin(beat), tip = Math.sin(beat - .8); // the tips come after the arms
  for (const d of [-1, 1]) {
    const wrist = [d * .62, -.2 - up * .42], end = [d * 1.25, .02 - tip * .62], q = (k, drop) => [d * k, -tip * .5 * k + drop];
    const a = q(1, .3), b = q(.8, .16), c = q(.62, .42), e = q(.42, .24);
    poly(g, d < 0 ? shade(SKIN, -.16) : SKIN, d * .12, -.16, ...wrist, ...end, ...a, ...b, ...c, ...e, d * .14, .2);
    poly(g, shade(SKIN, -.32), d * .12, -.02, ...wrist, ...c, ...e, d * .14, .2);
    line(g, BONE, .055, d * .12, -.12, ...wrist, ...end); line(g, BONE, .035, ...a, ...wrist, ...c);
    poly(g, '#e8dff0', wrist[0] - .03, wrist[1], wrist[0] + d * .02, wrist[1] - .13, wrist[0] + .04, wrist[1]);
  }
  for (const d of [-1, 1]) line(g, BONE, .05, d * .07, .26, d * .1, .4);
  poly(g, FUR, -.2, -.1, 0, -.2, .2, -.1, .17, .2, 0, .34, -.17, .2); poly(g, shade(FUR, .22), -.1, 0, .1, 0, .07, .2, 0, .26, -.07, .2);
  for (const d of [-1, 1]) { poly(g, FUR, d * .04, -.38, d * .3, -.76, d * .27, -.28); poly(g, '#d58aa8', d * .12, -.4, d * .26, -.64, d * .23, -.34); }
  poly(g, FUR, -.27, -.24, -.17, -.44, .17, -.44, .27, -.24, .15, -.02, -.15, -.02); poly(g, shade(FUR, -.3), -.13, -.12, .13, -.12, .08, -.03, -.08, -.03);
  for (const d of [-1, 1]) poly(g, '#fff', d * .1, -.12, d * .03, -.12, d * .065, .02);
  eyes(g, [0, -.25], 1); g.restore();
}

// West of the middle chimney the raccoon hops up and down so high that he has to run under it, pulls a barrel out from behind its back and throws it
// down the roof. Once he is over the chimney it leaps after him to the ridge. There it stands under a deck and throws two in a row down the other side. The barrels leap off ramps over the places where he
// comes back to life, and go to pieces against the next chimney.
export const BARRELS = 8; // how many can be on their way at once
const SLOWER = 6.5; // tiles a second, a barrel for the skateboard, which goes 6 when it brakes: so he can stay behind it (Sami 1.1.2027)
const R = .62, SPEED = 7.2, FALL = .35, OVERHEAD = 1.55, SHATTER = 1; // a barrel: its radius, tiles a second, seconds from the hands to the roof, how high it is held
const HOP = 1.15, SQUAT = .25, HOPS = 3, TOP = 3.3, PULLS = HOP * HOPS; // seconds of the hops, `TOP` tiles high
const LIFT = .95, SHOVE = .4; // seconds from behind its back until a barrel is thrown, and of the throw itself
// a round by side: `pulls`, seconds of hops before the barrels, `throws`, when each barrel leaves its hands, `lift`, and `round`, all of it in seconds
// in the east two with a gap between them, so that the skateboard has room among them (Sami 1.1.2027)
const ROUNDS = { [-1]: { pulls: PULLS, throws: [PULLS + LIFT], lift: LIFT, round: PULLS + LIFT + SHOVE }, 1: { pulls: 0, throws: [1.6, 3.6], lift: .6, round: 4.8 } };
const RAMP = 1.3, LIP = .5, LEAP = 7.8, HIGH = 2.7, SOFT = 2.4; // how long and high a ramp is, how far a barrel flies off it and how high, and the small bounce after it
// from the one place to the other in three leaps, over the chimney and his checkpoint: it sets off at once, whatever it is doing, and is there before he can run as far (Sami 1.1.2027)
const LEAPS = [.32, .44, .3], ARCS = [1.5, 3.5, 1], TRIP = LEAPS.reduce((a, b) => a + b), HELD = .7; // HELD: how far over its head a barrel is when it can be thrown
/** How high it is s seconds into its round, and how low it crouches. */
const hop = (s, pulls = PULLS) => { if (s >= pulls) return { high: 0, squat: 0 }; const u = s % HOP, k = (u - SQUAT) / (HOP - SQUAT); return k < 0 ? { high: 0, squat: Math.sin(u / SQUAT * Math.PI) } : { high: 4 * TOP * k * (1 - k), squat: 0 }; };
/** What it makes of him. { side, at, throws, count, thrown, leap }: the way it throws (-1 west, 1 east), when its round began, its last barrels
 *  ({ at, side, n, speed }), how many there have been, how many of them in this round and when it set off for the place of its `side`, `high` tiles up in a hop. A barrel it holds then it throws. west, east: the sides of the chimney, deck: the east end of the deck.
 *  In the east its barrels are slower as long as he is on the deck or before it, or rides the skateboard, and as fast as in the west when he walks past it. */
export const chasing = (west, east, roof, deck) => (mind, him, t) => {
  const speed = him.x > east && (him.x < deck || him.rides) ? SLOWER : SPEED;
  const out = him.up > roof(him.x) - .3, side = out && him.x > east + .2 ? 1 : out && him.x < west - .4 ? -1 : mind?.side ?? -1;
  if (!mind || t < mind.at - TRIP - 1 || t > mind.at + ROUNDS[mind.side].round + 1) return { side, at: t, throws: [], count: 0, thrown: 0 }; // it has not been thinking of him for a while
  if (mind.leap !== undefined) return t < mind.leap + TRIP ? mind : { ...mind, leap: undefined, at: t };
  const s = t - mind.at, { pulls, throws, lift, round } = ROUNDS[mind.side], next = throws[mind.thrown];
  if (side !== mind.side) {
    const held = next !== undefined && s > next - lift * (1 - .42 * HELD), gone = held ? [...mind.throws.slice(1 - BARRELS), { at: t, side: mind.side, n: mind.count % BARRELS, speed: SPEED }] : mind.throws;
    return { ...mind, side, leap: t, high: hop(s, pulls).high, at: t + TRIP, throws: gone, count: mind.count + held, thrown: 0 };
  }
  if (s >= round) return { ...mind, at: mind.at + round, thrown: 0 };
  if (s >= next) return { ...mind, thrown: mind.thrown + 1, count: mind.count + 1, throws: [...mind.throws.slice(1 - BARRELS), { at: mind.at + next, side: mind.side, n: mind.count % BARRELS, speed: mind.side > 0 ? speed : SPEED }] };
  return mind;
};
/** The raccoon. stops: its place in the west, the top of the chimney, where it lands behind it and its place on the ridge, each [x, up]. */
export const raccoonAt = (stops) => (t, mind) => {
  const side = mind?.side ?? -1, still = { vx: 0, vy: 0, face: side, squat: 0, hold: 0, shove: 0, air: false }, body = (x, up) => ({ x, up, w: .92, h: 1.5 });
  if (mind?.leap !== undefined) {
    const way = side > 0 ? stops : [...stops].reverse(), times = side > 0 ? LEAPS : [...LEAPS].reverse(), arcs = side > 0 ? ARCS : [...ARCS].reverse();
    let i = 0, u = clamp(t - mind.leap, 0, TRIP - .001); while (u > times[i]) u -= times[i++];
    const k = u / times[i], [x, up] = mix(way[i], way[i + 1], k); return { ...still, ...body(x, up + 4 * arcs[i] * k * (1 - k) + (i ? 0 : mind.high * (1 - k))), air: true, safe: true }; // on its way it hurts nobody, for it comes fast and from behind him
  }
  const { pulls, throws, lift, round } = ROUNDS[side], s = mind ? clamp(t - mind.at, 0, round) : t % PULLS, [x, up] = stops[side > 0 ? 3 : 0], { high, squat } = hop(s, pulls);
  const last = throws.findLast((v) => s >= v), next = throws.find((v) => s < v) ?? Infinity, pulled = s - next + lift; // pulled: seconds since it reached behind its back
  const hold = pulled > 0 ? clamp(pulled / (lift * .42)) : 0, shove = last === undefined ? 0 : clamp(1 - (s - last) / SHOVE);
  const now = { ...still, ...body(x, up + high), high, squat, hold, air: high > 0, shove, aim: pulled > 0 ? clamp((pulled - lift * .42) / (lift * .58)) : 0 };
  return hold > HELD ? { ...now, parts: [body(x, up), { x, up: up + OVERHEAD + R, r: R }] } : now;
};
/** Barrel n of BARRELS. from: the raccoon's places by side, ramps: the ramps on that side, each [its lip, how far a barrel flies off it, how high], ends: the side of the chimney it breaks against. */
export const barrelAt = (n, from, ramps, ends, roof) => (t, mind) => {
  const thrown = mind?.throws.findLast((o) => o.n === n), d = thrown?.side ?? -1, start = from[d], stop = ends[d] - d * R, s = t - (thrown?.at ?? t), speed = thrown?.speed ?? SPEED, hit = (stop - start) * d / speed;
  const put = (x, high, more) => ({ x, up: roof(x) + R + high, r: R, vx: 0, vy: 0, turn: (x - start) / R, side: d, ...more });
  if (!thrown || s < 0 || s > hit + SHATTER) return put(start, 0, { safe: true, gone: true });
  if (s > hit) return put(stop, 0, { safe: true, burst: s - hit });
  const x = start + d * speed * s; let high = s < FALL ? OVERHEAD * (1 - (s / FALL) ** 2) : 0;
  for (const [lip, leap = LEAP, most = HIGH] of ramps[d]) {
    const over = (x - lip) * d, k = over / leap, after = (over - leap) / SOFT;
    if (over > -RAMP && over <= 0) high = LIP * (1 + over / RAMP); else if (k > 0 && k < 1) high = LIP * (1 - k) + 4 * most * k * (1 - k); else if (after >= 0 && after < 1) high = 1.6 * after * (1 - after);
  }
  return put(x, high, { vx: d * speed });
};

const WOOD = '#b06a34', PALE = '#d08d4c', IRON = '#59616f', BEER = '#f0b63c';
/** A barrel seen from its end, 0,0 in its middle, or its pieces. */
export function barrel(g, s) {
  if (s.gone) return;
  g.save(); g.lineCap = g.lineJoin = 'round';
  if (s.burst !== undefined) {
    const k = s.burst; g.scale(-s.side, 1); g.globalAlpha = Math.min(1, (SHATTER - k) * 3);
    for (let i = 0; i < 14; i++) { // the beer
      const vx = .5 + rnd(i + 3) * 5, vy = 2 + rnd(i + 40) * 6, r = (.1 + rnd(i + 9) * .14) * (1 - k * .5); g.save(); g.translate(vx * k, -vy * k + 9 * k * k); poly(g, i % 3 ? BEER : '#fff3d6', ...ring(6, r, i)); g.restore();
    }
    for (let i = 0; i < 9; i++) { // staves
      const a = i / 9 * Math.PI * 2, vx = Math.cos(a) * 2.4 + 2.2, vy = 3 + rnd(i + 70) * 5; g.save(); g.translate(Math.cos(a) * .35 + vx * k, Math.sin(a) * .35 - vy * k + 10 * k * k); g.rotate(a + k * (6 + i) * (i % 2 ? 1 : -1));
      poly(g, i % 2 ? WOOD : PALE, -.5, -.07, 0, -.12, .5, -.07, .5, .07, 0, .1, -.5, .07); poly(g, shade(WOOD, -.35), -.5, .02, .5, .02, .5, .07, 0, .1, -.5, .07); g.restore();
    }
    for (const d of [-1, 1]) { g.save(); g.translate(.3 + (1.6 + d) * k, -(5 + d) * k + 9 * k * k); g.rotate(k * 7 * d); g.scale(1, .55); line(g, IRON, .08, ...ring(10, .5), .5, 0); g.restore(); }
    g.restore(); return;
  }
  g.save(); g.rotate(s.turn);
  poly(g, shade(IRON, -.3), ...ring(16, R)); poly(g, shade(IRON, .15), ...ring(16, R * .95)); poly(g, shade(WOOD, -.45), ...ring(16, R * .84));
  for (let i = -2; i <= 2; i++) { const a = i * .2 - .09, b = a + .18, q = R * .8, h = (v) => Math.sqrt(Math.max(0, q * q - v * v)); poly(g, i % 2 ? WOOD : PALE, a, -h(a), b, -h(b), b, h(b), a, h(a)); }
  rect(g, shade(WOOD, -.25), -.46, -.08, .92, .16); poly(g, '#3a2114', ...ring(7, .075)); // the crosspiece turns with it
  g.restore();
  g.globalAlpha = .22; poly(g, '#ffffff', -.4, -.42, -.1, -.58, .2, -.55, -.05, -.45, -.32, -.26); g.restore();
}

const PLANK = '#8a6a48', POST = '#6b5038';
/** The rack that keeps its barrels, 0,0 at its lower left corner. It fills the way under the west end of the deck. */
export function rack(g, { w, h }) {
  rect(g, '#3a2b26', 0, -h, w, h);
  for (const [k, turn] of [[.26, .5], [.74, -.35]]) { g.save(); g.translate(w / 2, -h * k); barrel(g, { turn }); g.restore(); }
  for (const x of [0, w - .14]) { rect(g, POST, x, -h, .14, h); rect(g, shade(POST, .2), x, -h, .05, h); }
  for (const k of [0, .5]) rect(g, PLANK, 0, -h * k - .12, w, .12);
}
/** The deck over it, 0,0 at the lower left corner of its planks. legs: [x, height of its foot under the planks] each. */
export function deck(g, { w, h, legs }) {
  for (const [x, long] of legs) { poly(g, POST, x - .1, 0, x + .1, 0, x + .1, long, x - .1, long); line(g, shade(POST, -.2), .1, x, long * .45, x - .9, 0); }
  for (let x = 0, i = 0; x < w - .01; x += w / 8, i++) rect(g, i % 2 ? PLANK : shade(PLANK, .12), x, -h, w / 8 - .04, h);
}
const COAT = '#7d8494', DEEPER = '#565c6c', BELLY = '#c3c6cf', MASK = '#23242e';
/** The raccoon, 0,0 between its feet. */
export function raccoon(g, s, t) {
  g.save(); g.scale(s.face, 1); g.lineCap = g.lineJoin = 'round';
  const lean = s.shove * .45 - s.aim * .15, shake = s.aim > 0 ? Math.sin(t * 40) * .015 : 0, sit = s.squat * .16, up = s.hold; // up: how far the barrel has got from behind its back to over its head
  // the tail with its rings
  g.save(); g.translate(-.3, -.32 + sit); g.rotate(.25 + Math.sin(t * 3) * .12 - (s.air ? .7 : 0));
  for (let i = 0; i < 5; i++) { const w = [.13, .19, .22, .2, .13][i], n = [.19, .22, .2, .13, .02][i], x = -i * .2, y = (v) => -v * v * .55; poly(g, i % 2 ? MASK : COAT, x, y(x) - w, x - .21, y(x - .21) - n, x - .21, y(x - .21) + n, x, y(x) + w); }
  g.restore();
  if (up > 0) { const k = ease(up); g.save(); g.translate(-.75 * Math.sin((1 - k) * Math.PI / 2), -.5 - (OVERHEAD + R - .5) * k); g.scale(.25 + .75 * k, .25 + .75 * k); barrel(g, { turn: -(1 - k) * 2 + shake * 3 }); g.restore(); }
  for (const [x, d, c] of [[-.17, -1, DEEPER], [.17, 1, COAT]]) { const f = x + (s.air ? d * .14 : 0) + sit * d * .4, lift = s.air ? .1 + (d > 0 ? .06 : 0) : 0; line(g, c, .21, x, -.4 + sit, f, -.1 - lift); poly(g, MASK, f - .13, -lift, f - .1, -.13 - lift, f + .12, -.13 - lift, f + .26, -lift + (s.air ? .08 : 0)); }
  g.translate(shake, -.3 + sit); g.rotate(lean);
  const arm = (x, y, c) => { // over its head with the barrel, thrown forward, flung up in the air or down at its sides
    const to = up > .15 ? [x * 2.6, -1.3 * up - .1] : s.shove ? [.62, -.5 + (1 - s.shove) * .3] : s.air ? [x * 4 + .1, y - .42] : [x * 2.4 + .1, y + .34], elbow = up > .15 ? [x * 4, y - .15] : [(x + to[0]) / 2 + x * .5, (y + to[1]) / 2 + .06];
    line(g, c, .15, x, y, ...elbow, ...to); poly(g, MASK, to[0] - .08, to[1] - .09, to[0] + .08, to[1] - .09, to[0] + .1, to[1] + .06, to[0] - .08, to[1] + .08);
  };
  arm(-.16, -.42, DEEPER);
  poly(g, COAT, -.36, .02, -.44, -.3, -.3, -.66, .06, -.74, .3, -.56, .4, -.24, .3, .04); poly(g, DEEPER, -.36, .02, -.44, -.3, -.3, -.66, -.16, -.5, -.22, -.1, -.1, .04); poly(g, BELLY, .06, -.02, .02, -.38, .2, -.52, .34, -.3, .28, 0);
  arm(.2, -.4, COAT);
  // the head: ears, a pale face, the mask of a thief and a snout
  g.translate(.1, -.82); g.rotate(-lean * .7);
  for (const x of [-.27, .2]) { poly(g, COAT, x - .13, -.16, x - .06, -.46, x + .15, -.24); poly(g, MASK, x - .06, -.2, x - .03, -.37, x + .08, -.23); }
  poly(g, COAT, -.44, .02, -.3, -.26, 0, -.34, .28, -.26, .42, .02, .2, .24, -.18, .24); poly(g, '#eceef2', -.4, .05, -.24, -.17, .02, -.1, .26, -.17, .4, .04, .2, .22, -.18, .22);
  poly(g, MASK, -.42, .06, -.26, -.13, .02, -.06, .26, -.13, .42, .04, .24, .12, .06, .04, -.18, .13); poly(g, '#eceef2', -.08, .06, .1, .0, .3, .1, .26, .24, .02, .26); poly(g, MASK, .2, .06, .34, .07, .29, .17);
  if (up > 0 || s.shove || s.air) { poly(g, '#7a1f2a', .02, .2, .24, .19, .2, .29, .06, .29); poly(g, '#fff', .05, .2, .11, .2, .08, .26); poly(g, '#fff', .15, .195, .21, .195, .18, .255); }
  eyes(g, [.04, -.03], 1); g.restore();
}
/** Loose tiles propped up into a ramp that throws the barrels, 0,0 on the roof under its lip. slope: how much the roof rises in a tile, side: the way it throws. */
export function ramp(g, { slope, side }) {
  g.save(); g.scale(-side, 1);
  const y = (x) => -x * slope;
  poly(g, '#4a2b30', 0, y(0) + .05, 0, -LIP + .06, RAMP, y(RAMP) + .05); line(g, '#6d4a3c', .1, .12, y(.12), .12, -LIP + .1); line(g, '#6d4a3c', .09, .6, y(.6), .6, y(.6) - LIP * .5);
  for (let i = 0; i < 4; i++) { const at = (k) => [RAMP * k, y(RAMP * k) - LIP * (1 - k)], a = at(i / 4 - .02), b = at((i + 1) / 4); poly(g, i % 2 ? '#8c4542' : '#a04e49', a[0], a[1] - .04, b[0], b[1] - .04, b[0], b[1] + .07, a[0], a[1] + .07); }
  g.restore();
}
/** A traffic sign on a post, 0,0 at its lower left corner: no skateboarding. slope: how much the roof rises in a tile. In full colour, though it is
 *  furniture, for he comes to it fast (Sami 1.1.2027). */
export const noBoards = (g, f) => greyed(0, () => boardSign(g, f));
function boardSign(g, { w, h, slope }) {
  const r = w / 2, x = (color, ...p) => poly(g, color, ...p);
  g.save(); g.translate(r, 0); g.lineCap = g.lineJoin = 'round';
  x('#59616f', -.34, -.34 * slope + .06, .34, .34 * slope + .06, .3, .3 * slope - .14, -.3, -.3 * slope - .14); // its foot lies along the roof, which falls to the east
  g.rotate(.035);
  rect(g, '#8d97a6', -.06, -h + r, .12, h - r); rect(g, '#b9c2cf', -.06, -h + r, .04, h - r);
  g.translate(0, -h + r);
  x('#6d7686', ...ring(28, r)); x('#e2343f', ...ring(28, r * .96)); x('#f6f3ea', ...ring(28, r * .74));
  // the board, side on and level, with the stroke behind it: so small it would else look like a pair of angry eyes
  line(g, '#e2343f', r * .18, -r * .56, -r * .56, r * .56, r * .56);
  g.save(); g.scale(r, r);
  poly(g, '#23242e', -.64, -.24, -.56, -.27, -.42, -.13, .42, -.13, .56, -.27, .64, -.24, .48, .05, -.48, .05);
  for (const at of [-.3, .3]) poly(g, '#23242e', ...ring(12, .13).map((v, i) => v + (i % 2 ? .15 : at)));
  g.restore();
  g.restore();
}
/** What the mattress makes of him: { at }, when his feet last pressed it. x, w: its left end and width, top(x): the height of its upper side. */
export const pressing = (x, w, top) => (mind, him, t) => (him.x > x - .35 && him.x < x + w + .35 && Math.abs(him.up - top(him.x)) < .2 ? { at: t } : mind ?? {});
/** An old mattress that lies along the roof and throws who comes down on it `high` tiles up and aside down the slope, `aside` times as far as straight off the roof (kit.js, `flungBy`; Sami 1.1.2027).
 *  Harmless; it gives in and swings back. slope: how much the roof falls in a tile to the right, less than 0 where it rises. */
export const mattressAt = (x, w, top, slope, high, aside) => (t, mind) => {
  const s = mind?.at === undefined ? 9 : Math.max(0, t - mind.at);
  return { x: x + w / 2, up: top(x + w / 2), vx: 0, vy: 0, w: .1, h: .1, safe: true, wide: w, slope, flings: { high, angle: 90 - Math.atan(Math.abs(slope) * aside) * 180 / Math.PI, way: Math.sign(slope) }, give: s < 1.2 ? Math.cos(s * 22) * Math.exp(-s * 5) * .17 : 0 };
};
export function bed(g, { wide, slope, give }) {
  const w = wide * Math.hypot(1, slope), thick = .4, a = -w / 2, n = 10, at = (i) => a + w * i / n, top = (x) => give * Math.cos(x / w * Math.PI) ** 2, band = (from, to) => [...Array.from({ length: n + 1 }, (_, i) => [at(i), top(at(i)) * (1 - from) + thick * from]), ...Array.from({ length: n + 1 }, (_, i) => [at(n - i), top(at(n - i)) * (1 - to) + thick * to])].flat();
  g.save(); g.rotate(Math.atan(slope));
  poly(g, '#8d97b8', ...band(0, 1)); poly(g, '#e9e4d4', ...band(0, .8));
  for (let i = 0; i < n; i += 2) { const p = at(i + .6), q = at(i + 1.3); poly(g, '#4f7fc4', p, top(p), q, top(q), q, top(q) * .2 + thick * .8, p, top(p) * .2 + thick * .8); } // the stripes of its cloth
  line(g, '#b9b39f', .05, a, top(a) + .03, ...Array.from({ length: n }, (_, i) => [at(i + 1), top(at(i + 1)) + .03]).flat());
  poly(g, '#c9a86a', a + w * .62, thick * .5, a + w * .72, thick * .42, a + w * .76, thick * .62, a + w * .66, thick * .7); // a stain
  g.restore();
}
