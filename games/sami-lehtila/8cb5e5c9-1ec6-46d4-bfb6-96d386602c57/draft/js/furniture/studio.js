// studio: the furniture drawn for it
import { gaze, greyed, line, place, poly, rect, rnd, shade } from '../props.js';
import { CANVAS, EASEL, ORANGE, PINK, SHOTS, SHOW, TEAL, WASH, beat, blob, clamp, doneAt, landsAt, smooth, splash } from '../rooms/studio-plan.js';

const OAK = '#b98a4e', PIPE = '#8b97a6', PAINTS = [ORANGE, TEAL, PINK, '#ffd21f', '#6d4bb8', '#5fb548'];

// ---- the wall: bricks painted over in a hurry, and boards that have caught years of paint
export function wall(g, w, h) {
  const base = '#565f86', board = '#454a66';
  rect(g, shade(base, -.22), 0, -h, w, h);
  for (let r = 0; r * .42 < h - 2.9; r++) for (let x = (r % 2) * -.5, i = 0; x < w; x += 1, i++) {
    const c = shade(base, (rnd(r * 17 + i * 3) - .5) * .16), a = Math.max(0, x), b = Math.min(w, x + .95), y = -2.95 - (r + 1) * .42;
    if (b <= a) continue;
    rect(g, c, a, y, b - a, .38); rect(g, shade(c, .1), a, y, b - a, .05);
  }
  for (let x = 0, i = 0; x < w; x += .8, i++) { const c = shade(board, (rnd(i * 3) - .5) * .16); rect(g, c, x, -2.95, .77, 2.95); rect(g, shade(c, .12), x, -2.95, .06, 2.95); rect(g, shade(c, -.35), x + .77, -2.95, .03, 2.95); }
  rect(g, '#8a7a68', 0, -3.05, w, .18); rect(g, '#b3a28c', 0, -3.05, w, .06); rect(g, '#2f3247', 0, -.25, w, .25); rect(g, '#8a7a68', 0, -h, w, .3);
  for (let i = 0; i < 26; i++) { const x = .5 + rnd(i * 5) * 19, y = -.4 - rnd(i * 7) * 2.3, c = shade(PAINTS[i % 6], -.25), r = .06 + rnd(i) * .16; splash(g, c, x, y, r, i, 7); if (i % 3 === 0) rect(g, c, x - .025, y, .05, .2 + rnd(i * 9) * .5); }
}
// sketches pinned up in a row, all of the same cat
export function sketches(g) {
  [[0, 0, -.06], [1.45, -.25, .05], [2.95, .05, -.03]].forEach(([x, y, a], i) => place(g, x, y, 1, () => {
    rect(g, '#00000030', -.5, -1.35, 1.1, 1.45); rect(g, ['#e8dfc8', '#d9d4c4', '#efe6d2'][i], -.55, -1.4, 1.1, 1.4); poly(g, '#b8ae98', .55, 0, .3, 0, .55, -.25);
    const p = '#4a4658', s = [.32, .26, .2][i];
    const k = Array.from({ length: 9 }, (_, n) => [Math.cos(n / 4 * Math.PI) * s, -.65 + Math.sin(n / 4 * Math.PI) * s]).flat(); line(g, p, .035, ...k);
    for (const d of [-1, 1]) { line(g, p, .035, d * s * .9, -.75, d * s * .95, -1.12, d * s * .35, -.65 - s); rect(g, p, d * s * .4 - .03, -.72, .06, .08); line(g, p, .02, d * .1, -.56, d * s * 1.6, -.5); if (i === 1) line(g, p, .035, 0, -.27, d * .28, -.4, d * .28, -.14, 0, -.27); }
    blob(g, '#d8483e', 0, -1.33, .06, 7);
  }, a));
}
// a tall arched window for the north light, which at night is the moon
export function northLight(g, { w, h }) {
  const m = w / 2, arch = (r, d) => { const p = [m - r, -d]; for (let i = 0; i <= 10; i++) { const a = Math.PI - i / 10 * Math.PI; p.push(m + Math.cos(a) * r, -(h - m) - Math.sin(a) * r); } p.push(m + r, -d); return p; };
  poly(g, '#7a6a5a', ...arch(m + .18, -.1)); poly(g, '#b3a28c', ...arch(m + .06, 0));
  const inside = arch(m - .08, .1); poly(g, '#1d2a54', ...inside);
  g.save(); g.beginPath(); for (let i = 0; i < inside.length; i += 2) g.lineTo(inside[i], inside[i + 1]); g.clip();
  poly(g, '#2c3f74', 0, -h, w, -h, 0, -1.6); blob(g, '#f2ecd0', w * .7, -h + 1.7, .42, 11); blob(g, '#d8cfa8', w * .7 + .1, -h + 1.76, .13, 7);
  for (let i = 0; i < 11; i++) rect(g, '#e8ecff', rnd(i * 3) * w, -1.8 - rnd(i * 5) * (h - 2), .05, .05);
  poly(g, '#16203f', 0, -1.1, .6, -1.7, 1.1, -1.2, 1.9, -2, 2.6, -1.3, w, -1.7, w, 0, 0, 0); g.restore();
  for (const x of [w / 3, w * 2 / 3]) rect(g, '#b3a28c', x - .05, -h + .35, .1, h - .35);
  for (const y of [1.7, 3.3]) rect(g, '#b3a28c', .08, -y, w - .16, .1);
  rect(g, '#7a6a5a', -.25, -.06, w + .5, .2); rect(g, '#cdbfa8', -.25, -.06, w + .5, .07);
}

// ---- the cat on the canvas, a splash at a time. 0,0 is the room's left end on the floor
const COLORS = [ORANGE, TEAL, PINK];
const LOOKS = {
  face(g, c, x, y, k) { splash(g, shade(c, -.15), x + .05, y + .06, 1.72 * k, 3, 15); splash(g, c, x, y, 1.66 * k, 3, 15); splash(g, shade(c, .25), x - .5, y - .6, .55 * k, 8, 9); },
  ear(g, c, x, y, k) { const d = x < 10 ? -1 : 1; poly(g, c, x - d * -.35 * k, y - .75 * k, x + d * .62 * k, y + .75 * k, x + d * .1 * k, y + .95 * k, x - d * .8 * k, y + .25 * k); splash(g, c, x, y + .1, .5 * k, x, 9); poly(g, shade(c, -.35), x + d * .24 * k, y - .4 * k, x + d * .35 * k, y + .4 * k, x - d * .35 * k, y + .2 * k); },
  eye(g, c, x, y, k) { splash(g, shade(c, -.3), x + .03, y + .03, .5 * k, x, 9); splash(g, shade(c, .15), x, y, .45 * k, x, 9); },
  cheek(g, c, x, y, k) { splash(g, c, x, y, .4 * k, x, 9); splash(g, shade(c, .35), x - .06, y - .06, .2 * k, x + 2, 7); },
  bow(g, c, x, y, k) { for (const d of [-1, 1]) { poly(g, d < 0 ? c : shade(c, -.2), x, y, x + d * 1.2 * k, y - .5 * k, x + d * 1.05 * k, y, x + d * 1.25 * k, y + .45 * k); splash(g, d < 0 ? c : shade(c, -.2), x + d * .85 * k, y, .42 * k, x + d, 9); } splash(g, shade(c, .3), x, y, .32 * k, 5, 8); },
  nose(g, c, x, y, k) { splash(g, c, x, y, .24 * k, 2, 8); poly(g, shade(c, -.2), x - .3 * k, y - .16 * k, x + .3 * k, y - .16 * k, x, y + .22 * k); },
};
const INK = '#2a2338';
export function cat(g, b, gap, t) {
  const done = doneAt(gap), { x: X, w, low, high } = CANVAS;
  // the pencil lines are there from the start
  const pencil = (...p) => line(g, '#b9b2a6', .035, ...p);
  for (const d of [-1, 1]) { pencil(10 + d * 1.66, -5.7, 10 + d * 1.5, -6.5, 10 + d * 1.45, -8.15, 10 + d * .6, -7.25, 10, -7.33); pencil(10 + d * 1.66, -5.7, 10 + d * 1.25, -4.6, 10, -4.05); pencil(10, -3.6, 10 + d * 1.2, -4.1, 10 + d * 1.2, -3.15, 10, -3.6); }
  SHOTS.forEach(({ part, at: [x, up] }, i) => {
    const s = b - landsAt(i, gap); if (s < 0) return;
    const c = COLORS[i % 3], k = s < .1 ? .3 + s * 8.5 : 1.15 - .15 * clamp((s - .1) / .2), big = part === 'face' ? 1.5 : part === 'bow' ? .8 : .35;
    LOOKS[part](g, c, x, -up, k);
    // drops round about, and paint that starts to run
    for (let n = 0; n < 5; n++) { const a = rnd(i * 7 + n) * 6.28, d = big * 1.25 + rnd(i * 3 + n * 5) * .35; blob(g, c, x + Math.cos(a) * d, -up + Math.sin(a) * d * .8, .05 + rnd(n + i) * .06, 6); }
    for (const d of part === 'nose' || part === 'eye' ? [] : [-.55, .3]) { const l = Math.min(.75, s * .13) * (.6 + rnd(i + d) * .7); rect(g, c, x + d * big - .035, -up + big * .5, .07, l + .2); blob(g, c, x + d * big, -up + big * .5 + l + .2, .055, 6); }
  });
  // finished, it opens its eyes and is pleased with itself
  const alive = smooth((b - done) / .3);
  if (alive) {
    const s = b - done, wink = s > 1.5 && s < 1.85;
    for (const d of [-1, 1]) {
      const x = 10 + d * .75, [lx, ly] = gaze(g, x, -6.1);
      if (wink && d > 0) line(g, INK, .1, x - .3, -6.05, x, -6.2, x + .3, -6.05);
      else poly(g, INK, x + lx * .14, -6.1 + ly * .1 - .32 * alive, x + lx * .14 + .13, -6.1 + ly * .1, x + lx * .14, -6.1 + ly * .1 + .32 * alive, x + lx * .14 - .13, -6.1 + ly * .1);
      line(g, INK, .06, 10, -5.2, 10 + d * .25 * alive, -4.95, 10 + d * .6 * alive, -5.02, 10 + d * .75 * alive, -5.2);
      for (const y of [-.12, .06, .24]) line(g, INK, .035, 10 + d * 1, -5.3 + y, 10 + d * (1 + 1.1 * alive), -5.38 + y * 2.2);
    }
  }
  // then it runs down and the canvas is white again
  const wash = clamp((b - done - SHOW) / WASH);
  if (wash) for (let i = 0; i < 18; i++) {
    const cw = w / 18, len = (high - low) * clamp(wash * (1.05 + rnd(i * 3) * .7) - rnd(i * 5) * .05), y = -high + len, c = PAINTS[i % 3];
    rect(g, '#f4efe2', X + i * cw - .01, -high, cw + .02, len);
    if (len < high - low) { rect(g, c, X + i * cw, y - .5 * Math.min(1, len), cw * .8, .5 * Math.min(1, len)); blob(g, c, X + i * cw + cw * .4, y, cw * .45, 7); }
  }
}
export function easel(g, { w, gap }, t) {
  g.translate(-EASEL.x, 0);
  const { x: X, w: cw, low, high } = CANVAS, x = EASEL.x, post = (a, b, c, d, k) => { line(g, shade(OAK, -.4), k + .06, a, b, c, d); line(g, OAK, k, a - .02, b, c - .02, d); line(g, shade(OAK, .25), k * .25, a - k * .3, b, c - k * .3, d); };
  // the leg behind, the two in front, a bar across
  line(g, shade(OAK, -.55), .2, 10, -8.8, 10, -.1);
  post(x + .5, 0, x + .95, -EASEL.top, .26); post(x + w - .5, 0, x + w - .95, -EASEL.top, .26);
  // the canvas
  rect(g, '#00000040', X + .1, -high + .12, cw, high - low); rect(g, '#cfc6b2', X - .06, -high - .06, cw + .12, high - low + .12); rect(g, '#f4efe2', X, -high, cw, high - low);
  g.save(); g.beginPath(); g.rect(X, -high, cw, high - low); g.clip(); greyed(.2, () => cat(g, beat(t, gap), gap, t)); g.restore();
  poly(g, '#00000012', X + cw, -high, X + cw, -low, X + cw * .55, -low);
  // tray and top beam
  for (const [y, h] of [[EASEL.tray, .3], [EASEL.top, .26]]) { rect(g, shade(OAK, -.4), x, -y, w, h); rect(g, OAK, x, -y, w, h * .62); rect(g, shade(OAK, .35), x, -y, w, .07); for (const d of [.3, w - .3]) blob(g, '#e0c070', x + d, -y + h * .55, .07, 7); }
  [ORANGE, '#6d4bb8', TEAL, PINK, '#ffd21f'].forEach((c, i) => { const at = x + .7 + i * 1.13; rect(g, c, at, -EASEL.tray + .2, .09 + (i % 2) * .08, .16 + rnd(i) * .3); });
}
export function dropCloth(g, { w }) {
  poly(g, '#a89f8c', 0, .02, .5, -.07, w * .4, -.03, w * .7, -.08, w - .4, -.03, w, .03, w - .3, .26, w * .5, .2, .3, .27); poly(g, '#d6cdb8', .1, .02, .5, -.07, w * .4, -.03, w * .7, -.08, w - .4, -.03, w - .6, .1, w * .5, .07, .5, .12);
  for (let i = 0; i < 12; i++) blob(g, PAINTS[i % 6], .7 + rnd(i * 3) * (w - 1.4), .06 + rnd(i) * .1, .08 + rnd(i * 7) * .15, 8, i, .35);
}

// ---- where to climb
// a chest of drawers for paper and paint, one drawer left open
export function cabinet(g, { w, h }) {
  const c = '#4f8f8a';
  rect(g, shade(c, -.35), 0, -h, w, h - .12); rect(g, c, 0, -h, w * .8, h - .12);
  for (let i = 0; i < 4; i++) {
    const y = -h + .24 + i * .52, open = i === 1;
    if (open) { rect(g, '#26343a', .1, y, w - .2, .46); for (let k = 0; k < 6; k++) { const x = .4 + k * .38; rect(g, '#cfd8e0', x, y - .02, .16, .28); rect(g, PAINTS[k], x, y + .06, .16, .2); } }
    const d = open ? .16 : 0;
    rect(g, shade(c, -.25), .1 - d / 2, y + d, w - .2 + d, .46); rect(g, shade(c, .14), .1 - d / 2, y + d, w - .2 + d, .4 - d); rect(g, shade(c, .4), .1 - d / 2, y + d, w - .2 + d, .05);
    for (const x of [w * .28, w * .72]) { rect(g, '#7a5a20', x - .2, y + .2 + d * .6, .4, .1); rect(g, '#e8c25a', x - .2, y + .18 + d * .6, .4, .06); }
  }
  for (const x of [.15, w - .4]) rect(g, '#2f3a3c', x, -.12, .25, .12);
  rect(g, shade(OAK, -.35), -.1, -h, w + .2, .16); rect(g, OAK, -.1, -h, w + .2, .1); rect(g, shade(OAK, .3), -.1, -h, w + .2, .04);
  // a rag over the edge
  poly(g, '#b9546a', w * .74, -h - .03, w * .97, -h - .03, w * .95, -h + .62, w * .86, -h + .5, w * .78, -h + .7); poly(g, '#e08a98', w * .74, -h - .03, w * .85, -h - .03, w * .82, -h + .55, w * .78, -h + .7);
}
export function plank(g, { w, things }) {
  for (const x of [.35, w - .35]) { poly(g, '#3f4658', x - .06, .1, x + .06, .1, x + .06, .62, x - .06, .5); poly(g, '#7a849c', x - .06, .1, x, .1, x, .56, x - .06, .5); }
  for (const [kind, x, c] of things) place(g, x, 0, 1, () => THINGS[kind](g, c));
  rect(g, shade(OAK, -.4), 0, 0, w, .2); rect(g, OAK, 0, 0, w, .13); rect(g, shade(OAK, .3), -.04, 0, w + .08, .06);
}
const THINGS = {
  jar(g, c) { rect(g, '#b9ccd4', -.17, -.5, .34, .5); rect(g, c, -.14, -.34, .28, .31); rect(g, shade(c, .35), -.14, -.34, .08, .31); rect(g, '#59626a', -.19, -.58, .38, .1); },
  // a plaster head with a beret
  head(g) {
    poly(g, '#b9b2c4', -.34, 0, .34, 0, .16, -.26, .14, -.5, -.14, -.5, -.16, -.26); poly(g, '#e6e0ec', -.34, 0, -.02, 0, -.02, -.5, -.14, -.5, -.16, -.26);
    poly(g, '#b9b2c4', -.28, -.5, .1, -.42, .3, -.6, .42, -.72, .32, -.82, .3, -1.1, -.3, -1.1, -.36, -.8); poly(g, '#e6e0ec', -.28, -.5, .02, -.44, .06, -1.1, -.3, -1.1, -.36, -.8); rect(g, '#8a8298', .12, -.9, .14, .05);
    poly(g, '#a83246', -.5, -1.06, .4, -1.06, .46, -1.2, .1, -1.38, -.4, -1.32, -.56, -1.16); poly(g, '#d65a68', -.5, -1.06, -.1, -1.06, .1, -1.38, -.4, -1.32, -.56, -1.16); rect(g, '#a83246', .03, -1.46, .06, .12);
  },
  // the jointed doll that artists draw from
  doll(g) {
    const c = '#d8a566'; rect(g, '#7d5529', -.24, -.08, .48, .08); rect(g, '#7a849c', -.015, -.5, .03, .45);
    line(g, c, .08, -.05, -.55, -.16, -.32, -.1, -.1); line(g, shade(c, -.2), .08, .05, -.55, .2, -.36, .12, -.14); poly(g, c, -.13, -.92, .13, -.92, .07, -.55, -.07, -.55); line(g, c, .07, -.12, -.88, -.36, -1, -.3, -1.24); line(g, shade(c, -.2), .07, .12, -.88, .34, -.74, .14, -.62); blob(g, c, 0, -1.07, .13, 8, .3, 1.25);
  },
  rolls(g) { for (const [x, y] of [[-.28, -.17], [.06, -.17], [-.11, -.46]]) { blob(g, '#9a917e', x, y, .17, 9); blob(g, '#e8dfc8', x - .01, y - .01, .14, 9); blob(g, '#8a8270', x, y, .06, 7); } },
};
export function scaffold(g, { w, h, decks }) {
  const pipe = (a, b, c, d, k = .13) => { line(g, shade(PIPE, -.45), k + .04, a, b, c, d); line(g, PIPE, k, a, b, c, d); line(g, shade(PIPE, .45), k * .3, a - k * .25, b - k * .2, c - k * .25, d - k * .2); };
  pipe(.2, -.3, w - .2, -decks[0] + .3, .08); pipe(w - .2, -decks[0] - .1, .2, -decks[1] + .3, .08);
  for (const x of [.15, w - .15]) { pipe(x, 0, x, -h); rect(g, '#3f4658', x - .16, -.1, .32, .1); for (const y of decks) rect(g, '#d9a53c', x - .12, -y + .24, .24, .16); }
  for (const y of decks) { pipe(.1, -y + .28, w - .1, -y + .28, .09); rect(g, shade(OAK, -.45), -.12, -y, w + .24, .22); for (let i = 0; i < 3; i++) { rect(g, shade(OAK, [.05, -.08, .12][i]), -.12 + i * (w + .24) / 3, -y, (w + .24) / 3 - .04, .15); } rect(g, shade(OAK, .35), -.12, -y, w + .24, .05); }
  // a pail on a rope
  line(g, '#d9c79a', .04, w * .3, -decks[1] + .2, w * .3, -decks[1] + 1); g.strokeStyle = '#8f98a4'; g.lineWidth = .04; g.beginPath(); g.arc(w * .3, -decks[1] + 1.25, .24, Math.PI, 0); g.stroke();
  poly(g, '#6b7686', w * .3 - .27, -decks[1] + 1.22, w * .3 + .27, -decks[1] + 1.22, w * .3 + .2, -decks[1] + 1.72, w * .3 - .2, -decks[1] + 1.72); poly(g, '#a9b4c2', w * .3 - .27, -decks[1] + 1.22, w * .3 - .02, -decks[1] + 1.22, w * .3 - .04, -decks[1] + 1.72, w * .3 - .2, -decks[1] + 1.72); rect(g, '#ffd21f', w * .3 - .15, -decks[1] + 1.2, .09, .35);
}
// finished and forgotten pictures leaning on the wall
export function stack(g) {
  const frame = (x, w, h, a, c, fn) => place(g, x, 0, 1, () => { rect(g, '#4a3a2c', 0, -h, w, h); rect(g, c, .09, -h + .09, w - .18, h - .18); g.save(); g.beginPath(); g.rect(.09, -h + .09, w - .18, h - .18); g.clip(); fn(w, h); g.restore(); }, a);
  frame(.1, 1.5, 2.3, .05, '#cdb98a', (w, h) => { blob(g, '#c4593a', w * .6, -h * .65, .42, 11); poly(g, '#3f6f7a', 0, 0, 0, -.9, .6, -1.2, w, -.7, w, 0); });
  frame(.75, 1.2, 1.55, .09, '#d6d2c6', (w, h) => { rect(g, '#b83a4a', 0, -h, w * .42, h * .5); rect(g, '#3a5a9a', w * .5, -h * .45, w, h); rect(g, '#d9b03a', w * .5, -h, w * .5, h * .35); for (const x of [.42, .5]) rect(g, '#2a2338', w * x, -h, .05, h); rect(g, '#2a2338', 0, -h * .48, w, .05); });
}
