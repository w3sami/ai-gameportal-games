// Viljo's wife, all of her and her face alone. On the phone she is only a face (intro.js, `wife`); this one has the same looks (close by, js/wife-close.js), and her mood
// goes from cross to more than delighted. No DOM.
import { drawGlasses } from './hero.js';
import { line, place, poly, rect, ring } from './paint.js';

export const HAIR = ['#7a4163', '#5c2f4a', '#432037'], SKIN = ['#ffd3b0', '#e9a681'], COAT = ['#e8506a', '#c93a58', '#9c2745'], BOOT = ['#5b3a6e', '#432a54'], GOLD = '#ffd24a', RED = '#d9453c';
const clamp = (k) => Math.max(0, Math.min(1, k)), mix = (a, b, k) => a + (b - a) * k;
export const disc = (g, c, x, y, r, n = 9) => poly(g, c, ...ring(n, r, .2).map((v, i) => v + (i % 2 ? y : x)));
/** A limb that gets thinner: from x1, y1 to x2, y2, half as wide as w1 and w2 say. */
const limb = (g, c, x1, y1, x2, y2, w1, w2) => { const d = Math.hypot(x2 - x1, y2 - y1) || 1, u = (y2 - y1) / d, v = -(x2 - x1) / d; poly(g, c, x1 + u * w1, y1 + v * w1, x2 + u * w2, y2 + v * w2, x2 - u * w2, y2 - v * w2, x1 - u * w1, y1 - v * w1); };
export const heart = (g, x, y, s, c = '#ff4f6d', light = '#ff9aad') => { disc(g, c, x - s * .42, y - s * .3, s * .52); disc(g, c, x + s * .42, y - s * .3, s * .52); poly(g, c, x - s * .9, y - s * .12, x + s * .9, y - s * .12, x, y + s * .95); poly(g, light, x - s * .7, y - s * .45, x - s * .4, y - s * .68, x - s * .25, y - s * .45, x - s * .5, y - s * .2); };
const star = (g, c, x, y, r, turn = 0) => poly(g, c, ...Array.from({ length: 8 }, (_, i) => { const a = turn + i * Math.PI / 4, q = i % 2 ? r * .36 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }).flat());

// her mood: [joy, inner end of the brows, outer end, how open the eyes are, half the mouth's width, how it bends (down < 0), how open it is, blush]
const MOODS = [[0, -.13, -.38, .68, .2, -.13, .0, 0], [.2, -.2, -.36, .7, .15, -.05, 0, 0], [.4, -.4, -.42, 1.2, .1, 0, .2, .1], [.6, -.36, -.32, 1, .2, .1, .05, .35], [.8, -.42, -.36, 1.2, .26, .1, .24, .7], [1, -.48, -.38, 1.35, .32, .1, .38, 1]];
const CROSS = [0, -.13, -.38, .9, .2, -.1, .1, 0], SHOUTING = [0, -.1, -.44, 1.1, .3, -.1, .42, .5];
export function moodAt(joy) { const i = Math.min(MOODS.length - 2, MOODS.findIndex((_, n) => n === MOODS.length - 1 || joy <= MOODS[n + 1][0])), a = MOODS[i], b = MOODS[i + 1], k = clamp((joy - a[0]) / (b[0] - a[0])); return a.map((v, n) => mix(v, b[n], k)); }
/** Her face, 0,0 its middle, about 1.7 high and wide. `joy` 0..1; `look` -1..1: which way it is turned; `closed`: the eyes are shut; `lips`: a kiss; `shouts`: the brows are down and her mouth is wide open; 0..1, from a small mouth on. */
export function wifeFace(g, t, { joy = 0, look = 0, closed = false, lips = false, shouts = false } = {}) {
  const [, inner, outer, open, wide, bend, gape, blush] = shouts ? CROSS.map((v, n) => mix(v, SHOUTING[n], +shouts)) : moodAt(joy), dx = look * .13;
  disc(g, HAIR[1], -dx * .8, -.97, .36, 8); disc(g, HAIR[0], -dx * .8 - .08, -1.04, .2, 7); rect(g, GOLD, -dx * .8 - .24, -.79, .48, .07);
  poly(g, HAIR[1], -.74, .56, -.82, -.2, -.52, -.76, 0, -.93, .52, -.76, .82, -.2, .74, .56, .4, .7, -.4, .7); poly(g, HAIR[0], -.82, -.2, -.52, -.76, 0, -.93, -.1, -.6, -.5, -.1, -.62, .55, -.74, .56);
  poly(g, SKIN[0], -.5 + dx, -.35, dx, -.58, .5 + dx, -.35, .54 + dx * .7, .15, .3 + dx * .8, .6, dx, .75, -.3 + dx * .8, .6, -.54 + dx * .7, .15); poly(g, SKIN[1], .16 + dx, -.5, .5 + dx, -.35, .54 + dx * .7, .15, .3 + dx * .8, .6, dx, .75, .27 + dx, .25);
  poly(g, HAIR[1], -.56 + dx, -.2, -.5 + dx, -.5, dx, -.72, .5 + dx, -.5, .56 + dx, -.2, .38 + dx, -.44, .1 + dx * 1.3, -.5, -.2 + dx, -.36); poly(g, HAIR[0], -.5 + dx, -.5, dx, -.72, .1 + dx * 1.3, -.5, -.2 + dx, -.4);
  if (blush > 0) { const alpha = g.globalAlpha; g.globalAlpha = alpha * blush * .6; for (const d of [-1, 1]) disc(g, '#ff7f8f', d * .34 + dx * 1.2, .2, .13, 8); g.globalAlpha = alpha; }
  for (const d of [-1, 1]) {
    const x = d * .245 + dx * 1.5, y = -.03;
    if (closed) line(g, HAIR[2], .065, x - .15, y - .02, x - .07, y + .06, x + .07, y + .06, x + .15, y - .02);
    else if (joy > .92) heart(g, x, y + .01, .19 * (1 + .1 * Math.sin(t * 11)));
    else {
      const h = .13 * open; poly(g, '#ffffff', x - .15, y - h * .4, x - .08, y - h, x + .08, y - h, x + .15, y - h * .4, x + .13, y + h * .8, x - .13, y + h * .8);
      poly(g, '#3d5a3a', x + look * .04 - .085, y - h * .75, x + look * .04 + .085, y - h * .75, x + look * .04 + .085, y + h * .72, x + look * .04 - .085, y + h * .72); rect(g, '#1c1a26', x + look * .04 - .05, y - h * .5, .1, h);
      if (joy > .7) star(g, '#ffffff', x + look * .04, y - h * .1, .1 + .02 * Math.sin(t * 9 + d), t); else rect(g, '#ffffff', x + look * .04 - .05, y - h * .6, .045, .05);
      line(g, HAIR[2], .05, x - .16, y - h * .35, x - .08, y - h - .01, x + .08, y - h - .01, x + .16, y - h * .35);
    }
    const lift = joy > .15 && joy < .3 && d > 0 ? -.12 : 0; line(g, HAIR[1], .075, x + d * .17, outer + .1 + lift, x - d * .15, inner + .02 + lift * .6); // one of them goes up as she doubts
  }
  poly(g, SKIN[1], dx * 1.9 + .03, .06, dx * 1.9 + .09, .24, dx * 1.9 - .04, .25);
  const m = .45, x = dx * 1.5;
  if (lips) { disc(g, RED, x + look * .05, m - .02, .1, 8); line(g, '#8a1f33', .03, x - .05 + look * .05, m - .02, x + .07 + look * .05, m - .02); } else if (gape > .08) {
    const round = Math.max(0, 1 - joy * 1.6), low = m + gape, top = m - .06 - bend * .3;
    poly(g, '#7a1a30', x - wide, top, x + wide, top, x + wide * .72, m + gape * .62, x + wide * .3, low, x - wide * .3, low, x - wide * .72, m + gape * .62); if (round < .3) { poly(g, '#ffffff', x - wide * .92, top + .01, x + wide * .92, top + .01, x + wide * .78, top + .09, x - wide * .78, top + .09); disc(g, '#e8707f', x, low - gape * .2, gape * .32, 7); }
    line(g, RED, .05, x - wide, top, x - wide * .72, m + gape * .62, x - wide * .3, low, x + wide * .3, low, x + wide * .72, m + gape * .62, x + wide, top, x - wide, top);
  } else line(g, RED, .085, x - wide, m - bend * .5, x - wide * .5, m + bend * .5, x + wide * .5, m + bend * .5, x + wide, m - bend * (joy > .1 && joy < .3 ? 1.4 : .5));
  for (const d of [-1, 1]) disc(g, GOLD, d * .57 + dx * .6, .3, .08, 6);
}

/** Her face from the side as she kisses, the lips ahead. */
export function wifeProfile(g) {
  disc(g, HAIR[1], -.5, -.82, .34, 8); disc(g, HAIR[0], -.56, -.9, .19, 7);
  poly(g, HAIR[1], -.78, .5, -.84, -.2, -.6, -.72, -.1, -.93, .3, -.78, .47, -.5, .1, .1, .02, .66, -.45, .68); poly(g, HAIR[0], -.84, -.2, -.6, -.72, -.1, -.93, -.15, -.5, -.5, .1, -.6, .6, -.78, .5);
  poly(g, SKIN[0], -.02, -.42, .3, -.6, .44, -.42, .46, -.2, .55, -.04, .68, .13, .52, .22, .54, .52, .47, .7, .3, .76, .02, .56); poly(g, SKIN[1], -.02, .1, .2, .52, .47, .7, .3, .76, .02, .56);
  poly(g, HAIR[1], -.1, -.3, -.05, -.7, .3, -.78, .47, -.5, .28, -.42, .08, -.1, .04, .3, -.08, .3); poly(g, HAIR[0], -.05, -.7, .3, -.78, .36, -.66, .02, -.42);
  g.globalAlpha *= .6; disc(g, '#ff7f8f', .28, .24, .13, 8); g.globalAlpha /= .6;
  line(g, HAIR[2], .06, .2, -.06, .27, .02, .38, .03, .46, -.04); line(g, HAIR[2], .035, .27, .02, .24, .08); line(g, HAIR[2], .035, .36, .03, .36, .1); line(g, HAIR[1], .07, .18, -.27, .32, -.33, .44, -.27);
  poly(g, RED, .5, .3, .62, .27, .7, .33, .66, .38, .7, .43, .61, .5, .5, .47); line(g, '#8a1f33', .025, .52, .385, .66, .38); disc(g, GOLD, .0, .38, .08, 6);
}

const PETAL = ['#ff5d8f', '#ffd24a', '#ffffff', '#c78bff', '#ff8a4a'];
/** One flower of the bush, 0,0 its middle. */
export const flower = (g, x, y, r, n) => { for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + n; disc(g, PETAL[n % PETAL.length], x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62, r * .48, 6); } disc(g, n % PETAL.length === 1 ? '#e2502c' : '#ffb52e', x, y, r * .36, 6); };
/** The flowers in a hand at 0,0, upright. */
export function bouquet(g) {
  for (let i = -2; i <= 2; i++) line(g, i % 2 ? '#2f7746' : '#43945a', .03, i * .02, .1, i * .075, -.24);
  poly(g, '#2f7746', -.2, -.2, -.05, -.12, .05, -.12, .2, -.2, .1, -.32, -.1, -.32); poly(g, '#fff1c4', -.12, -.14, .12, -.14, .035, .06, -.035, .06); poly(g, '#e2cc92', .03, -.14, .12, -.14, .035, .06);
  [[-.16, -.27, 0], [.16, -.28, 3], [0, -.25, 1], [-.08, -.4, 2], [.09, -.41, 4]].forEach(([x, y, n]) => flower(g, x, y, .1, n));
}
/** Her suitcase on its wheels, 0,0 between them. `tall`: how high its handle is drawn out. */
export function suitcase(g, tall = .88) { rect(g, '#23253a', -.03, .02 - tall, .06, tall - .58); rect(g, '#23253a', -.1, -tall, .2, .05); poly(g, '#3f8f9c', -.2, -.05, -.2, -.58, .2, -.58, .2, -.05); poly(g, '#5fb6c0', -.2, -.05, -.2, -.58, -.12, -.58, -.12, -.05); for (const y of [-.44, -.2]) rect(g, '#2c6a76', -.2, y, .4, .05); disc(g, GOLD, .05, -.32, .06, 6); for (const x of [-.14, .14]) disc(g, '#23253a', x, -.03, .05, 7); }

/** A sleeve from the shoulder by the elbow to the wrist: round at both joints, light above, creased in the bend, with a cuff. `tones`: the sleeve, its light, its dark. */
function sleeve(g, from, elbow, wrist, [tone, light, dark]) {
  const along = (a, b, k, up = 0) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [mix(a[0], b[0], k) + (b[1] - a[1]) / d * up, mix(a[1], b[1], k) - (b[0] - a[0]) / d * up]; };
  const shape = (c, by, down) => { const at = (q) => [q[0], q[1] + down]; disc(g, c, ...at(from), .064 + by, 12); limb(g, c, ...at(from), ...at(elbow), .064 + by, .053 + by); disc(g, c, ...at(elbow), .054 + by, 12); limb(g, c, ...at(elbow), ...at(wrist), .053 + by, .04 + by); };
  shape(dark, .004, .01); shape(tone, 0, 0);
  limb(g, light, ...along(from, elbow, 0, .024), ...along(from, elbow, .9, .022), .03, .022); limb(g, light, ...along(elbow, wrist, .16, .02), ...along(elbow, wrist, .84, .016), .022, .018);
  for (const [k, w] of [[.84, .034], [.95, .042]]) line(g, dark, .007, ...along(from, elbow, k, -.004), ...along(from, elbow, k + .05, w)); line(g, dark, .007, ...along(elbow, wrist, .16, -.002), ...along(elbow, wrist, .1, .04));
  limb(g, dark, ...along(elbow, wrist, .84), ...along(elbow, wrist, 1.02), .047, .047); limb(g, light, ...along(elbow, wrist, .87), ...along(elbow, wrist, .98), .043, .043);
}
/** Her hand from the wrist at 0,0 to the right, the thumb up. `pinch` 0..1: from open fingers to the tips of the thumb and the forefinger together at .085. */
function hand(g, pinch = 0) {
  const tip = mix(.15, .098, pinch), bend = mix(0, .03, pinch);
  poly(g, SKIN[1], -.012, -.026, .03, -.04, .068, -.034, .072, .03, .034, .042, -.012, .028); poly(g, SKIN[0], -.012, -.026, .03, -.04, .068, -.034, .072, .016, .03, .024, -.012, .012);
  [[-.024, 1], [-.004, 1.04], [.015, .97], [.031, .84]].forEach(([y, k], i) => { const x = .06 + (tip - .06) * k; limb(g, SKIN[i > 2 ? 1 : 0], .058, y, mix(.058, x, .55), y - .004 + bend * .3, .0125, .012); limb(g, SKIN[i > 2 ? 1 : 0], mix(.058, x, .5), y - .004 + bend * .3, x, y + bend * (.2 - i * .1), .012, .008); if (i) line(g, SKIN[1], .004, .062, y - .0105, x - .012, y - .0105 + bend * .2); disc(g, RED, x - .002, y + bend * (.2 - i * .1), .0085, 6); });
  const u = mix(.075, .092, pinch), v = mix(-.082, -.036, pinch); limb(g, SKIN[0], .012, -.026, mix(.04, .052, pinch), mix(-.058, -.056, pinch), .018, .014); limb(g, SKIN[0], mix(.04, .052, pinch), mix(-.058, -.056, pinch), u, v, .014, .009); disc(g, RED, u, v, .009, 6);
}
/** Where she takes his glasses: beside the near glass and beside the far one, from his neck as in drawGlasses (hero.js). */
export const LENSES = [[.03, -.275], [.292, -.265]];
/** Where her hands are, from her feet as she looks ahead: [the front hand, the back hand]. */
export const HANDS = { hips: [[.12, -.66], [-.1, -.66]], down: [[.12, -.55], [-.14, -.56]], takes: [[.34, -.92], [-.14, -.56]], leads: [[.42, -.74], [-.3, -.62]], hugs: [[.4, -1.13], [.36, -.98]], grips: [[.34, -.92], [-.42, -.78]], shoves: [[.34, -.92], [.2, -.74]], cheers: [[.3, -1.5], [-.28, -1.48]] };
export const between = (a, b, k) => a.map((h, i) => h.map((v, n) => mix(v, b[i][n], k)));
/** All of her at X, Y, S pixels to a tile. `q`: { face, phase: of her steps, stride: how long they are 0..1, hands, joy, tap: 0..1 the front foot is up, kick: 0..1 the back foot is up behind her, kneels,
 *  aside: her face is seen from the side, for a kiss, glasses: she has his in her hands, fingers: { turns: which way each hand points, pinch: 0..1 } when her fingers are seen, otherwise a fist, lean, holds: she has the flowers, closed, lips, look }. */
export function drawWife(g, x, y, S, t, q) {
  const { face = 1, phase = 0, stride = 0, hands = HANDS.down, tap = 0, kick = 0, kneels = false, lean = 0, holds = false, look = .75 } = q;
  place(g, x, y, S, () => {
    const bob = Math.abs(Math.cos(phase)) * .04 * stride, hip = kneels ? -.3 : -.6 - bob + .02, breath = Math.sin(t * 2) * .006;
    const leg = (a, bend, tone, lifts) => { const kx = Math.sin(a) * .3, ky = hip + Math.cos(a) * .3, b = a - bend, fx = kx + Math.sin(b) * .28, fy = Math.min(-.04, ky + Math.cos(b) * .28); limb(g, SKIN[tone], 0, hip, kx, ky, .07, .055); limb(g, BOOT[tone], kx, ky + .02, fx, fy, .062, .05); const u = b * .9 + lifts, c = Math.cos(u), s = Math.sin(u), at = (v, w) => [fx + v * c + w * s, fy - v * s + w * c]; poly(g, BOOT[tone], ...at(-.06, -.05), ...at(.06, -.05), ...at(.16, .02), ...at(.16, .045), ...at(-.06, .045)); };
    if (!kneels) { leg(-Math.sin(phase) * .55 * stride - .05 - kick * .1, .1 + Math.max(0, -Math.cos(phase)) * .9 * stride + kick * 1.75, 1, 0); leg(Math.sin(phase) * .55 * stride + .06, .08 + Math.max(0, Math.cos(phase)) * .9 * stride, 0, tap * .45); }
    g.rotate(lean); const sway = Math.sin(phase * 2 - .6) * .03 * stride - stride * .05, chest = hip - .43 - breath, front = [.04, chest + .05], back = [-.04, chest + .05];
    const arm = (from, [hx, hy], tones, bend, i) => {
      const to = [hx, hy + hip + .6], turn = q.fingers?.turns[i], wrist = turn === undefined ? to : [to[0] - Math.cos(turn) * .085, to[1] - Math.sin(turn) * .085], w = [wrist[0] - from[0], wrist[1] - from[1]], d = Math.hypot(...w) || 1;
      const off = Math.sqrt(Math.max(.235, d * .53) ** 2 - (d / 2) ** 2) * bend; sleeve(g, from, [from[0] + w[0] / 2 - w[1] / d * off, from[1] + w[1] / 2 + w[0] / d * off], wrist, tones);
      if (turn === undefined) disc(g, SKIN[0], to[0], to[1], .045, 9); else place(g, ...wrist, 1, () => hand(g, q.fingers.pinch), turn); return to;
    };
    arm(back, hands[1], [COAT[2], '#b03050', '#7a1c38'], hands === HANDS.hips ? 1.4 : 1, 1);
    const hem = kneels ? -.02 : hip + .24; poly(g, COAT[1], -.13, chest, .13, chest, .115, hip - .12, .24 + sway, hem, -.24 + sway, hem, -.115, hip - .12); poly(g, COAT[0], .0, chest, .13, chest, .115, hip - .12, .24 + sway, hem, .06 + sway, hem); if (kneels) poly(g, COAT[1], -.38, -.02, -.24, -.2, .1, -.3, .3, -.2, .3, -.02);
    rect(g, '#3a2140', -.12, hip - .14, .24, .06); rect(g, GOLD, .03, hip - .145, .07, .07); for (const v of [.1, .2]) disc(g, GOLD, .06, chest + v, .018, 6);
    limb(g, SKIN[1], 0, chest + .03, .01, chest - .08, .05, .05);
    place(g, .02, chest - .24, .265, () => { if (q.aside) wifeProfile(g); else wifeFace(g, t, { ...q, look }); }, Math.sin(phase * 2) * .03 * stride + (q.nod ?? 0));
    poly(g, '#ffd98a', -.13, chest - .035, .14, chest - .04, .12, chest + .05, -.11, chest + .055); poly(g, '#e0a94e', -.1, chest + .02, -.03, chest + .04, -.1 - stride * .12, chest + .26, -.19 - stride * .14, chest + .22); // her scarf
    if (q.glasses) { const [[fx, fy], [bx, by]] = hands; place(g, (fx + bx) / 2 + (LENSES[0][0] + LENSES[1][0]) / 2, (fy + by) / 2 + hip + .6 - (LENSES[0][1] + LENSES[1][1]) / 2, 1, () => drawGlasses(g, 0, 0, 1), 0, -1); } // between her hands, turned as on him
    const to = arm(front, hands[0], [COAT[1], COAT[0], COAT[2]], hands === HANDS.hips ? -1.4 : 1, 0); if (holds) place(g, to[0], to[1], 1, () => bouquet(g), .15);
  }, 0, face);
}
