// preserves store: what moves there, when and where, and how it looks
import { THINGS_GREY, eyes, greyed, line, place, poly, rect, ring, shade } from '../props.js';
import { BATH, CLOTH, JAR, MOUTHS, PATHS, RED, blob, clamp, mix, smooth } from '../rooms/preserves-plan.js';

const TAU = Math.PI * 2, wrap = (t, loop) => ((t % loop) + loop) % loop;

// ---- the jars in the bath: one after another, every other first, boils over. Its lid
// rattles, shoots straight up, rings against the shelf and drops back on its jar
const TELL = .9, UP = .34, HANG = .22, DOWN = .5, RISE = 5, TURNS = [0, 2, 1, 3];
/** The foot of a lid at rest: its top is flush with the level one walks on. */
const LID = BATH.h - .4;
export const lidAt = (n, round) => (t) => {
  const s = wrap(t - TURNS[n] * round / 4, round) - TELL, f = s / UP, d = (s - UP - HANG) / DOWN;
  const lift = s < 0 || d >= 1 ? 0 : f < 1 ? 1 - (1 - f) ** 2 : d < 0 ? 1 : 1 - d * d;
  const awake = s < 0 ? clamp((s + TELL) / .3) : d < 1 ? 1 : clamp(1 - (d - 1) * 1.5);
  return { x: BATH.jars[n], up: LID + lift * RISE, w: .9, h: .3, n, lift, awake, boil: s < 0 ? (s + TELL) / TELL : 0, ring: d < 0 && f >= 1, land: d >= 1 ? (d - 1) * DOWN : 9,
    vy: !lift ? 0 : f < 1 ? -2 * (1 - f) * RISE / UP : d > 0 ? 2 * d * RISE / DOWN : 0, safe: lift < .02 };
};
export function lid(g, s, t) {
  const c = BATH.jams[s.n], down = s.lift * RISE, shake = s.boil ** 2;
  // the jar it belongs to, standing in the bath
  place(g, Math.sin(t * 66 + s.n) * .035 * shake, down, 1, () => {
    const deep = LID - BATH.rim + .1;
    // never quite asleep: it keeps its colour and squints at him
    greyed(.2 * (1 - s.awake), () => {
      poly(g, '#dcebee', -.46, deep, -.5, .22, -.38, .02, .38, .02, .5, .22, .46, deep); poly(g, shade(c, -.25), -.4, deep, -.43, .26, -.32, .12, .32, .12, .43, .26, .4, deep); poly(g, c, -.4, deep, -.43, .26, -.32, .12, .1, .12, .05, deep);
      poly(g, '#ffffff80', -.38, .8, -.4, .3, -.3, .2, -.31, .8);
      for (let i = 0; i < 4; i++) { const f = (t * (.5 + s.awake * 1.6) + i * .27) % 1; blob(g, shade(c, .5), .28 * Math.sin(i * 4 + s.n), deep - .1 - f * (deep - .28), .045, 6); }
    });
    place(g, 0, .54, 2, () => eyes(g, [0, 0], Math.max(.45, s.awake)));
    // jam thrown after the lid
    if (s.lift && s.vy <= 0) { const h = Math.min(down, 1.5); poly(g, shade(c, -.15), -.26, .05, -.16, -h * .6, -.24, -h * .85, 0, -h, .2, -h * .8, .15, -h * .5, .26, .05); poly(g, shade(c, .3), -.12, .05, -.06, -h * .6, .02, -h * .85, .08, .05); }
    for (let i = 0; i < 3; i++) { const f = (t * 1.4 + i / 3) % 1; if (s.awake > .3) blob(g, '#ffffff70', (i - 1) * .4 + Math.sin(t * 4 + i) * .06, -.1 - f * .7, .13 * (1 - f) * s.awake + .02, 7); }
  });
  if (s.lift) for (const d of [-.28, 0, .28]) line(g, '#ffffff80', .035, d, s.vy < 0 ? .15 : -.38, d, s.vy < 0 ? .5 : -.75);
  if (s.ring) for (const a of [-2.6, -2, -1.15, -.55]) line(g, '#ffd24a', .06, Math.cos(a) * .55, Math.sin(a) * .3 - .2, Math.cos(a) * .85, Math.sin(a) * .5 - .2);
  // the lid: a screw band with a gingham cap
  const turn = s.lift ? Math.sin(t * 24) * .16 : Math.sin(t * 58 + s.n) * .1 * shake;
  greyed(THINGS_GREY * (1 - s.awake), () => place(g, 0, -Math.abs(Math.sin(t * 40)) * .09 * shake, 1, () => {
    if (s.lift) for (let i = 0; i < 5; i++) poly(g, '#f2f8fb', -.42 + i * .17, 0, -.26 + i * .17, 0, -.34 + i * .17, .2);
    poly(g, '#a8791f', -.44, .02, -.46, -.18, .46, -.18, .44, .02); poly(g, '#ffce4a', -.44, .02, -.46, -.18, .1, -.18, .08, .02); for (let x = -.36; x < .4; x += .14) rect(g, '#a8791f', x, -.15, .03, .15);
    poly(g, CLOTH, -.45, -.16, -.36, -.3, .36, -.3, .45, -.16); for (let i = 0; i < 4; i++) poly(g, RED, -.42 + i * .22, -.16, -.34 + i * .19, -.3, -.24 + i * .19, -.3, -.31 + i * .22, -.16);
  }, turn));
}

// ---- cucumbers. They swim dimly in the giant jar, and by turns one comes up under the
// open half, gulps twice and leaps out over the rim
const AIR = 1.05, GULP = .95, RISING = .6, ARCS = [[10.65, 9.98], [10, 10.68]];
export const cucumberAt = (n, every, high) => (t) => {
  const loop = every * 2, s = wrap(t - n * every, loop), [from, to] = ARCS[n], start = RISING + GULP, f = (s - start) / AIR, foot = JAR.water - .7;
  const put = (x, up, a, more) => { const c = Math.cos(a), d = Math.sin(a); return { x, up, a, n, r: .3, parts: [-.42, 0, .42].map((k) => ({ x: x + c * k, up: up + d * k, r: .29 })), ...more }; };
  // below the rim it is behind the glass
  if (f >= 0 && f < 1) { const up = foot + (high + .7) * 4 * f * (1 - f), v = (high + .7) * 4 * (1 - 2 * f) / AIR; return put(mix(from, to, f), up, Math.atan2(v, (to - from) * 5), { vy: -v, open: Math.abs(Math.sin(f * 9)), safe: up < JAR.h - .1, wet: up < JAR.water, out: up - JAR.water }); }
  if (s < start && s > RISING) return put(from, foot + Math.sin(s * 12) * .06, Math.PI / 2, { open: Math.abs(Math.sin((s - RISING) / GULP * TAU)), safe: true, wet: true, tell: (s - RISING) / GULP });
  // swimming: leaves its landing place and comes round to the take-off
  const since = f >= 1 ? (f - 1) * AIR : s + loop - start - AIR, whole = loop - AIR - GULP, k = clamp(since / whole), a = k * TAU;
  const x = mix(to, from, smooth(k)) - Math.sin(k * Math.PI) * 1.25, up = foot - Math.sin(k * Math.PI) * 1.9 + Math.sin(a) * .25;
  const turn = k < .5 ? mix(-Math.PI / 2, -Math.PI, smooth(k * 2)) : mix(-Math.PI, -Math.PI * 1.5, smooth(k * 2 - 1));
  return put(x, up, turn, { open: Math.max(0, Math.sin(t * 6)) * .5, safe: true, wet: true });
};
// facing right, 0,0 its middle; open: how far its mouth gapes
function pickle(g, open, awake, t, wet) {
  const j = .3 * open, wag = Math.sin(t * (wet ? 11 : 26)) * .12;
  greyed(THINGS_GREY * (1 - awake), () => {
    poly(g, '#1f6b2c', -.66, 0, -.98, -.24 + wag, -.86, wag * .6, -.98, .24 + wag);
    poly(g, '#8a1f3a', .3, -.2, .66, -.12 - j * .6, .66, .12 + j * .6, .3, .2);
    poly(g, '#2f8f3a', -.72, .02, -.56, .25, -.1, .33, .4, .3, .72, .16 + j, .3, .06, -.2, 0); poly(g, '#58c448', -.72, .02, -.6, -.2, -.15, -.33, .36, -.32, .68, -.18 - j, .3, -.04, -.2, .08);
    poly(g, '#a6ec74', -.55, -.18, -.15, -.29, .3, -.28, .2, -.2, -.2, -.2);
    for (const [x, y] of [[-.45, -.04], [-.22, .16], [.05, .2], [-.05, -.13], [.22, .14]]) poly(g, '#1f6b2c', x - .05, y, x, y - .07, x + .05, y, x, y + .05);
    for (let i = 0; i < 3; i++) { const x = .4 + i * .1, u = -.06 - j * (.3 + i * .25), d = .06 + j * (.3 + i * .25); poly(g, '#fff', x - .04, u - .03, x + .05, u - .05, x + .01, u + .08); poly(g, '#fff', x - .04, d + .03, x + .05, d + .05, x + .01, d - .08); }
  });
  place(g, .12, -.12, 1.35, () => eyes(g, [0, 0], awake));
}
export function cucumber(g, s, t) {
  // on its way left it is mirrored, so that its eyes stay on top
  const left = Math.cos(s.a) < -.01;
  place(g, 0, 0, 1, () => pickle(g, s.open, s.wet && !s.tell ? .35 : 1, t, s.wet), left ? Math.PI - s.a : -s.a, left ? -1 : 1);
  if (s.tell) for (let i = 0; i < 5; i++) { const f = (t * 2.2 + i / 5) % 1; blob(g, '#e9ffd0', Math.sin(i * 7) * .45, -.75 - f * .25, .09 * (1 - f) + .02, 6); }
  if (!s.wet) for (let i = 0; i < 6; i++) { const f = (t * 1.9 + i / 6) % 1; blob(g, i % 2 ? '#d9f7a0' : '#ffffff', Math.sin(i * 5) * .4, .4 + f * .8, .07 * (1 - f) + .01, 6); }
}

// ---- the rubber seal of a jar: it sits round the mouth of one jar, wakes, is drawn back
// over the glass, and shoots across to the mouth of the other
const DRAWN = .9;
export const rubberAt = (rest, fly) => (t) => {
  const leg = rest + fly, i = Math.floor(t / leg), s = t - i * leg, way = i % 2 ? -1 : 1, from = way > 0 ? MOUTHS.a : MOUTHS.b, to = way > 0 ? MOUTHS.b : MOUTHS.a;
  if (s >= rest) return { x: mix(from, to, (s - rest) / fly), up: MOUTHS.up, r: .36, way, flies: true, awake: 1, pull: 0, wob: 0, vx: (to - from) / fly };
  const pull = smooth((s - rest + DRAWN) / (DRAWN - .1));
  return { x: from, up: MOUTHS.up, r: .36, way, awake: Math.max(clamp((s - rest + DRAWN) / .25), clamp(1 - s / .5)), pull, wob: Math.exp(-s * 4) * Math.sin(s * 30), safe: true };
};
export function rubber(g, s, t) {
  // round a mouth it is seen edge on; drawn, it is stretched back over the jar; in the air it turns its face
  const far = s.pull * .75, w = s.flies ? .5 + Math.sin(t * 30) * .07 : .15 + far * .8 + s.wob * .08, h = s.flies ? .33 - Math.sin(t * 30) * .06 : .47 - s.pull * .2 - s.wob * .08;
  const cx = s.flies ? 0 : -s.way * far * .85, cy = 0;
  if (s.flies) for (const y of [-.22, 0, .22]) line(g, '#ffffff90', .04, -s.way * .7, y, -s.way * (1.3 + Math.abs(y)), y);
  const loop = (c, W, H, wide, y = 0) => { const p = ring(14, 1).map((v, i) => v * (i % 2 ? H : W) + (i % 2 ? cy + y : cx)); line(g, c, wide, ...p, p[0], p[1], p[2], p[3]); };
  const shiver = s.pull && !s.flies ? Math.sin(t * 60) * .03 : 0;
  g.save(); g.translate(shiver, 0);
  greyed(THINGS_GREY * (1 - s.awake), () => {
    // the tongue one pulls to break the seal, flapping after it
    place(g, cx - s.way * w * .6, cy + h * .75, 1, () => { poly(g, '#a32a12', -.16, -.12, .16, -.12, .2, .3, .1, .46, -.1, .46, -.2, .3); poly(g, '#ff6a2a', -.11, -.1, .11, -.1, .14, .28, .07, .39, -.07, .39, -.14, .28); blob(g, '#6a1c10', 0, .22, .06, 7); }, s.way * (s.flies ? .75 + Math.sin(t * 26) * .25 : .15 + s.pull * .5));
    loop('#a32a12', w, h, .24, .03); loop('#ff6a2a', w, h, .17); loop('#ffb487', w * .98, h * .98, .05, -.04); });
  place(g, cx + s.way * w * .1, cy, 1.5, () => eyes(g, [0, 0], s.flies ? 1 : s.awake * clamp(s.pull * 3))); g.restore();
}

// ---- what whirls back and forth on a straight path, for room.spinner. Each is drawn about
// its middle, and its eyes stay level while it turns
const level = (g, open = 1.9) => { const m = g.getTransform(); g.save(); g.rotate(-Math.atan2(m.b, m.a)); place(g, 0, 0, open, () => eyes(g, [0, 0], 1)); g.restore(); };
const round = (r) => [[0, 0], ...Array.from({ length: 8 }, (_, i) => [Math.cos(i * TAU / 8) * r, Math.sin(i * TAU / 8) * r])];
/** A lid like those on the boiling jars, seen from above: the gingham cap in its brass band. */
export const looseLid = { w: 1.3, h: 1.3, keen: .16, cuts: round(.42), draw(g) {
  blob(g, '#a8791f', 0, 0, .64, 18, 0); blob(g, '#ffce4a', 0, 0, .59, 18, 0);
  for (let i = 0; i < 18; i++) { const a = i * TAU / 18; line(g, '#a8791f', .035, Math.cos(a) * .5, Math.sin(a) * .5, Math.cos(a) * .62, Math.sin(a) * .62); }
  blob(g, CLOTH, 0, 0, .5, 18, 0);
  g.save(); g.beginPath(); const rim = ring(18, .5); for (let i = 0; i < rim.length; i += 2) g.lineTo(rim[i], rim[i + 1]); g.closePath(); g.clip();
  const checks = [-.42, -.14, .14, .42];
  for (const k of checks) { rect(g, '#f3a9a4', k - .07, -.5, .14, 1); rect(g, '#f3a9a4', -.5, k - .07, 1, .14); }
  for (const x of checks) for (const y of checks) rect(g, RED, x - .07, y - .07, .14, .14);
  g.restore(); level(g);
} };

// ---- a slice of pickled beetroot. It rises whirling out of its tipped jar and sinks back,
// and juice drips after it. period: seconds up and down again; spin: radians a second
const beetUp = (t, period) => { const [[, low], [, top]] = PATHS.beet; return mix(low, top, (1 - Math.cos((t + 1.1) / period * TAU)) / 2); };
export const beetAt = (period, spin) => (t) => {
  const up = beetUp(t, period), drops = [];
  // each drop leaves the slice where it was then, and falls
  for (let i = 0; i < 9; i++) { const n = Math.floor(t / .11) - i, born = n * .11, age = t - born, side = (n * 7 % 5 + 5) % 5 / 2 - 1; drops.push({ x: side * (.32 + age * .5), y: up - beetUp(born, period) + age * age * 5, k: age / .99 }); }
  return { x: PATHS.beet[0][0], up, r: .66, turn: t * spin, drops: drops.filter((d) => up - d.y > .08) };
};
export function beet(g, s) {
  for (const { x, y, k } of s.drops) { const r = .13 * (1 - k * .6); poly(g, '#e0186e', x - r, y, x, y - r * 2.4, x + r, y, x + r * .6, y + r * .9, x - r * .6, y + r * .9); }
  g.save(); g.rotate(s.turn);
  // rings as in a tree, a little off the middle, inside a dark skin
  for (const [r, c, d] of [[.65, '#5c0b34', 0], [.58, '#c2155f', 0], [.49, '#ff7fb4', .01], [.44, '#c2155f', .01], [.34, '#ff7fb4', .02], [.29, '#c2155f', .02], [.18, '#ff7fb4', .03], [.13, '#c2155f', .03]]) blob(g, c, d, d, r, 16, 0);
  poly(g, '#ffd0e4', -.5, -.14, -.36, -.38, -.14, -.5, -.3, -.32);
  g.restore(); place(g, 0, 0, 1.9, () => eyes(g, [0, 0], 1));
}

/** The long fork for fishing pickles out, with a terrified gherkin on its prongs. The prongs and
 *  the shaft hurt, the handle does not. */
export const pickleFork = { w: 1.6, h: 1.6, keen: .13, cuts: [[-.05, 0], [.15, 0], [.36, -.17], [.36, .17], [.58, -.17], [.58, .17], [.76, -.17], [.76, .17]], draw(g) {
  rect(g, '#8d9ba6', -.2, -.06, .5, .13); rect(g, '#eef5fa', -.2, -.06, .5, .06);
  poly(g, '#8d9ba6', .22, -.1, .36, -.25, .74, -.24, .84, -.17, .74, -.11, .44, -.11, .44, .11, .74, .11, .84, .17, .74, .24, .36, .25, .22, .1); poly(g, '#eef5fa', .22, -.1, .36, -.25, .74, -.24, .84, -.17, .42, -.17, .36, 0, .22, 0);
  poly(g, '#1f4f8f', -.2, -.11, -.72, -.15, -.82, 0, -.72, .15, -.2, .11); poly(g, '#4aa0ff', -.2, -.11, -.72, -.15, -.8, -.02, -.2, 0); rect(g, '#ffce4a', -.24, -.13, .08, .26); for (const x of [-.4, -.62]) rect(g, '#ffe9b8', x, -.03, .06, .06);
  // the gherkin sits across the prongs, their points come out on the far side; its face stays upright
  poly(g, '#1f6b2c', .3, -.2, .38, -.34, .52, -.38, .66, -.32, .72, -.16, .72, .16, .66, .32, .52, .38, .38, .34, .3, .2); poly(g, '#7ed957', .34, -.18, .41, -.3, .52, -.34, .62, -.28, .67, -.14, .67, .14, .62, .28, .52, .34, .41, .3, .34, .18);
  for (const [x, y] of [[.4, -.24], [.62, -.2], [.4, .24], [.62, .22]]) blob(g, '#2f8f3a', x, y, .035, 6);
  const m = g.getTransform(); g.save(); g.translate(.51, 0); g.rotate(-Math.atan2(m.b, m.a));
  for (const x of [-.09, .09]) { blob(g, '#143d1a', x, -.07, .1, 9); blob(g, '#ffffff', x, -.07, .085, 9); blob(g, '#1a1018', x, -.06, .03, 6); line(g, '#143d1a', .03, x * .5, -.23, x * 1.8, -.18); }
  poly(g, '#5a1020', -.07, .06, .07, .06, .09, .15, .05, .22, -.05, .22, -.09, .15); g.restore();
} };
