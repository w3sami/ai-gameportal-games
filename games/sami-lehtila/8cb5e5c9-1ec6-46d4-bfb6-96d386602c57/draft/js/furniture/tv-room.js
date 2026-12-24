// tv-room: the television and what stands round it
import { eyes, line, place, poly, rect, ring, rnd, shade } from '../props.js';
import { BOWL, CABLE, CHAIR, HINGE, OUT, SHOWS, SOFA, TAU, TUBE, TUNED_IN, TV, kicked } from '../rooms/tv-room-plan.js';

const WALNUT = '#8a4f2c', BRASS = '#e0b04a', PLUSH = '#c2512f', SEAT = '#3d7f86';
/** A flat board or box with a light upper left edge and a dark lower right one. */
function facet(g, c, x, y, w, h, e = .06) {
  rect(g, c, x, y, w, h); poly(g, shade(c, .25), x, y, x + w, y, x + w - e, y + e, x + e, y + e, x + e, y + h - e, x, y + h);
  poly(g, shade(c, -.28), x + w, y, x + w, y + h, x, y + h, x + e, y + h - e, x + w - e, y + h - e, x + w - e, y + e);
}

// ---- what is on the screen, drawn about the middle of the tube
const W = TUBE.w / 2, H = TUBE.h / 2;
const SCENES = {
  snow(g, t) {
    rect(g, '#1d3f78', -W, -H, W * 2, H * 2); poly(g, '#2f63a8', -W, -H, W, -H, W, -.5, -W, .1);
    poly(g, '#fff6d8', ...ring(8, .2).map((v, i) => v + (i % 2 ? -.6 : 1)));
    poly(g, '#8fc4ea', -W, .3, -.8, -.25, -.1, .35, .6, -.1, W, .4, W, H, -W, H); poly(g, '#ffffff', -W, .55, -.4, .4, .5, .62, W, .5, W, H, -W, H);
    for (let i = 0; i < 22; i++) rect(g, '#ffffff', -W + (rnd(i) * 3 + t * .3) % 3, -H + (rnd(i + .5) * 2 + t * (.7 + rnd(i))) % 2, .06, .06);
  },
  football(g) {
    rect(g, '#2a7fc9', -W, -H, W * 2, H * 2); rect(g, '#6b3f7a', -W, -.62, W * 2, .4);
    for (let i = 0; i < 26; i++) rect(g, ['#ffd24a', '#ff6a5a', '#ffffff', '#5fd0ff'][i % 4], -W + .04 + i * .115, -.55 + (i * 7 % 3) * .1, .075, .075);
    for (let i = 0; i < 6; i++) rect(g, i % 2 ? '#2fae4e' : '#28963f', -W, -.22 + i * .21, W * 2, .22);
    line(g, '#ffffff', .06, -.85, .2, -.85, -.68, .85, -.68, .85, .2); for (let x = -.7; x < .8; x += .2) line(g, '#ffffff80', .02, x, -.66, x, .18); for (let y = -.5; y < .2; y += .18) line(g, '#ffffff80', .02, -.83, y, .83, y);
  },
  desert(g) {
    rect(g, '#ff9a4a', -W, -H, W * 2, H * 2); rect(g, '#ffc062', -W, -.35, W * 2, .7); poly(g, '#fff0a8', ...ring(10, .34).map((v, i) => v + (i % 2 ? -.3 : -.75)));
    poly(g, '#b3472f', .3, .3, .42, -.35, .62, -.4, 1.1, -.4, 1.22, .3); poly(g, '#d9643c', .3, .3, .42, -.35, .62, -.4, .72, .3);
    poly(g, '#e2a04a', -W, .35, -.5, .2, .5, .36, W, .22, W, H, -W, H); poly(g, '#f5c46a', -W, .6, -.3, .5, .9, .7, W, .62, W, H, -W, H);
  },
};
function noise(g, t) {
  const n = Math.floor(t * 16), across = 15, down = 10, w = W * 2 / across, h = H * 2 / down;
  rect(g, '#6d7480', -W, -H, W * 2, H * 2);
  for (let i = 0; i < across * down; i++) { const v = rnd(i * 1.7 + n * 13.1); if (v < .62) rect(g, v < .2 ? '#e6ebf2' : v < .4 ? '#a9b2be' : '#343a46', -W + (i % across) * w, -H + Math.floor(i / across) * h, w + .01, h + .01); }
}
/** The television, 0,0 on the floor under the middle of the tube. Once the picture of
 *  the books is known it shows through, except while the next guest is coming. air: the
 *  programme. While the power is elsewhere the screen is dark and it sleeps. */
export function television(g, t, got, air) {
  const { s, show: turn, end } = air(t), off = s >= end, show = s > TUNED_IN && s < end - .3 ? turn : null, warn = s > TUNED_IN && s < OUT ? (s - TUNED_IN) / (OUT - TUNED_IN) : 0;
  const burst = Math.max(0, 1 - Math.abs(s - 1.5) / .22), left = -TV.left, right = TV.right, top = -TV.top, c = '#c9602f';
  // splayed legs
  for (const [x, d] of [[left + .35, -1], [right - .35, 1]]) { poly(g, '#6b3216', x - .1, -.4, x + .12, -.4, x + d * .16 + .05, 0, x + d * .16 - .05, 0); }
  if (!got || warn) {
    g.save(); g.translate(0, -TUBE.up); g.beginPath(); g.rect(-W, -H, W * 2, H * 2); g.clip();
    if (off) {
      // the picture shrinks to a dot
      const k = Math.max(0, 1 - (s - end) / .3); rect(g, '#141a22', -W, -H, W * 2, H * 2); if (k) rect(g, '#ffffff', -W * k, -.03 - k * .05, W * 2 * k, .06 + k * .1);
      if (!k) { for (const d of [-1, 1]) line(g, '#4d5b6b', .07, d * .25, -.12, d * .5, .02, d * .8, -.02); line(g, '#4d5b6b', .06, -.2, .5, 0, .46, .2, .5); }
    } else if (show && !(warn && warn < .7 && Math.sin(warn * 40) > .75)) SCENES[show](g, t); else noise(g, t);
    // a band that rolls down, and the lines of the tube
    if (!off) rect(g, '#ffffff28', -W, -H + (t * .9 % 1.3) * 2 - .5, W * 2, .3); for (let y = -H; y < H; y += .16) rect(g, '#00000022', -W, y, W * 2, .05);
    // its own face, while nobody stands in the way of it
    if (!warn && !off) { const k = Math.min(1, Math.abs(s - .5) * 6, Math.abs(s - 1.4) * 4); place(g, 0, -.16, 5.4, () => eyes(g, [0, 0], k)); poly(g, '#1a1018', -.62, .74, -.4, .56, -.2, .7, 0, .54, .2, .7, .4, .56, .62, .74, .4, .68, .2, .82, 0, .66, -.2, .82, -.4, .68); }
    g.restore();
  }
  // glass: a sheen, and corners cut round
  poly(g, '#ffffff26', -W, -TUBE.up - H, -W + .9, -TUBE.up - H, -W + .25, -TUBE.up + H, -W, -TUBE.up + H);
  for (const a of [-1, 1]) for (const b of [-1, 1]) poly(g, '#2a1a16', a * W, -TUBE.up + b * H, a * (W - .26), -TUBE.up + b * H, a * (W - .07), -TUBE.up + b * (H - .07), a * W, -TUBE.up + b * (H - .26));
  // the cabinet round the hole
  const y0 = -TUBE.up - H, y1 = -TUBE.up + H;
  rect(g, c, left, top, right - left, y0 - top); rect(g, c, left, y1, right - left, .24); rect(g, c, left, y0, -W - left, H * 2); rect(g, shade(c, -.2), W, y0, right - W, H * 2);
  rect(g, shade(c, -.45), left, y1 + .16, right - left, .08); rect(g, shade(c, .3), left, y0, .07, H * 2 + .16);
  for (const [x, y, w, h] of [[-W - .06, y0 - .05, W * 2 + .12, .06], [-W - .06, y1 - .01, W * 2 + .12, .06], [-W - .06, y0, .07, H * 2], [W - .01, y0, .07, H * 2]]) rect(g, '#ffd98a', x, y, w, h);
  rect(g, shade(c, -.3), left - .08, top + .08, right - left + .16, .05); rect(g, shade(c, .42), left - .08, top, right - left + .16, .09);
  // channel dial, turning with the channels; a smaller one; the grille
  const m = (W + right) / 2 + .02, click = SHOWS.indexOf(turn) * 1.1 + (s < .4 ? Math.sin(t * 50) * .2 : 0);
  poly(g, '#3a1a10', ...ring(12, .33).map((v, i) => v + (i % 2 ? -2.2 : m))); poly(g, '#ffe7b0', ...ring(12, .26).map((v, i) => v + (i % 2 ? -2.2 : m)));
  place(g, m, -2.2, 1, () => { rect(g, '#3a1a10', -.05, -.25, .1, .5); rect(g, '#e0263a', -.05, -.25, .1, .14); }, click);
  poly(g, '#ffd98a', ...ring(8, .16).map((v, i) => v + (i % 2 ? -1.65 : m))); poly(g, '#a86a1c', ...ring(8, .08).map((v, i) => v + (i % 2 ? -1.65 : m)));
  for (let y = -1.36; y < -.68; y += .14) { rect(g, '#5e2412', m - .32, y, .64, .08); }
  // the aerial trembles when the channel changes
  const shake = (show || off ? 0 : Math.sin(t * 40) * .06) + burst * Math.sin(t * 60) * .1;
  poly(g, '#3a1a10', -1.05, top, -.95, top - .2, -.55, top - .2, -.45, top);
  for (const [a, l] of [[-.55, 1.15], [.6, 1]]) place(g, -.75, top - .18, 1, () => { rect(g, '#8c98a6', -.03, -l, .06, l); rect(g, '#eaf1f6', -.03, -l, .025, l); poly(g, '#ff5a3c', ...ring(6, .09).map((v, i) => v - (i % 2 ? l : 0))); if (!show && !off) line(g, '#ffe37a', .04, .12, -l - .1, .22, -l - .02, .2, -l - .16, .32, -l - .1); }, a + shake);
  // something bursts out: flashes round the edge of the tube
  if (burst) for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, x = Math.cos(a) * (W + .1), y = -TUBE.up + Math.sin(a) * (H + .05); line(g, '#fff3c0', .09 * burst, x, y, x + Math.cos(a) * .55 * burst, y + Math.sin(a) * .55 * burst); }
}
/** The cable to the popcorn maker, 0,0 at the room's left end. */
export function cable(g) {
  const pts = CABLE.flatMap(([x, up]) => [x, -up]);
  g.save(); g.lineJoin = 'round'; line(g, '#15121a', .15, ...pts); line(g, '#6b6474', .05, ...pts); g.restore();
}

// ---- the recliner in profile, facing right. Somebody landing on it throws the footrest
// out and rocks the back
export function recliner(g, { w }, t, done, mind) {
  const gone = mind?.at === undefined ? 9 : t - mind.at, out = kicked(gone), c = PLUSH, d = shade(c, -.3), l = shade(c, .22);
  rect(g, '#3a2418', .35, -.22, w - .7, .22); rect(g, '#6b4326', .35, -.22, w - .7, .06);
  // the footrest: steel arms and a cushion that hangs in front of the seat
  place(g, HINGE[0] - CHAIR, -HINGE[1], 1, () => {
    const long = .8 + .7 * out, from = long - .78;
    if (from > .05) for (const d of [-.09, .07]) { line(g, '#3c4652', .09, d, 0, -d, from + .1); line(g, '#aab4bd', .035, d - .01, 0, -d - .01, from + .1); }
    poly(g, d, -.2, from, .2, from, .28, from + .1, .28, long - .08, .18, long, -.2, long); poly(g, c, -.02, from, .2, from, .28, from + .1, .28, long - .08, .18, long, -.02, long); poly(g, l, .15, from, .2, from, .28, from + .1, .28, long - .08, .18, long, .15, long);
  }, -.05 - out * 1.5);
  if (out && gone < .25) for (const r of [1.25, 1.55]) { g.strokeStyle = '#ffffff70'; g.lineWidth = .07; g.beginPath(); g.arc(HINGE[0] - CHAIR, -HINGE[1], r, .1, .95); g.stroke(); }
  g.translate(0, Math.max(0, 1 - gone / .25) * .06);
  // the back, leaning: padded rolls, a cushion for the head, an antimacassar over it
  place(g, .8, -.9, 1, () => {
    poly(g, d, -.6, .4, -.78, -1.3, -.66, -1.62, -.4, -1.72, .3, -1.72, .5, -1.6, .6, .4);
    for (const [y, r, k] of [[-.12, .56, 0], [-.62, .54, 0], [-1.12, .56, 0], [-1.52, .5, .1]]) { poly(g, shade(c, k), -.4, y - .2, -.25, y - .27, r - .1, y - .27, r + .02, y - .15, r + .02, y + .14, r - .1, y + .24, -.4, y + .24); poly(g, l, -.4, y - .2, -.25, y - .27, r - .1, y - .27, r + .02, y - .15, r - .12, y - .17, -.3, y - .15); }
    poly(g, '#efe6d0', -.55, -1.75, .34, -1.75, .52, -1.62, .56, -1.22, .3, -1.12, .2, -1.2, .1, -1.1, 0, -1.2, -.1, -1.12, -.5, -1.2); poly(g, '#cfc3a6', -.55, -1.75, -.2, -1.75, -.24, -1.18, -.5, -1.2);
  }, -.05 * out);
  poly(g, d, .5, -1.15, 2.4, -1.15, 2.45, -.2, .3, -.2); poly(g, l, .9, -1.72, 2.2, -1.68, 2.42, -1.5, 2.44, -1, .9, -1);
  // the near arm, on it the lever that nobody has pulled
  poly(g, c, .35, -.2, .3, -1.35, .5, -1.55, 2, -1.55, 2.2, -1.4, 2.2, -.2); poly(g, l, .3, -1.35, .5, -1.55, 2, -1.55, 2.2, -1.4, 2.05, -1.32, .5, -1.32); poly(g, shade(c, -.18), 1.3, -.2, 1.5, -1.32, 2.05, -1.32, 2.2, -1.4, 2.2, -.2);
  for (const x of [.5, .9, 1.3, 1.7, 2.05]) rect(g, BRASS, x, -.32, .06, .06);
  place(g, 1.7, -.75, 1, () => { rect(g, '#4a2c18', -.05, -.5, .1, .55); poly(g, BRASS, ...ring(7, .11).map((v, i) => v - (i % 2 ? .5 : 0))); }, .5 - out * 1.3); poly(g, '#4a2c18', ...ring(8, .13).map((v, i) => v + (i % 2 ? -.75 : 1.7)));
}

// ---- the sofa, with the popcorn maker in the dent someone left. air: the programme
export function sofa(g, { w, h, air }, t, done, mind) {
  const c = SEAT, d = shade(c, -.32), l = shade(c, .25), m = BOWL[0] - SOFA.x;
  for (const x of [.35, w - .5]) poly(g, '#5a3a20', x, -.3, x + .18, -.3, x + .13, 0, x + .05, 0);
  poly(g, c, .2, -.4, .2, -h + .15, .4, -h, w - .4, -h, w - .2, -h + .15, w - .2, -.4); rect(g, l, .35, -h, w - .7, .1);
  for (let i = 1; i < 5; i++) { const x = .2 + i * (w - .4) / 5; rect(g, d, x - .02, -h + .12, .04, h - .5); poly(g, BRASS, ...ring(5, .05).map((v, k) => v + (k % 2 ? -h + .5 : x - .3))); }
  // a crocheted blanket over the back
  poly(g, '#d8a13c', w - 1.15, -h - .02, w - .55, -h - .02, w - .5, -h + .85, w - 1.2, -h + .85); for (const [y, k] of [[.12, '#b5493c'], [.38, '#efe3c4'], [.62, '#6b8f4a']]) rect(g, k, w - 1.17, -h + y, .65, .11); for (let x = w - 1.17; x < w - .55; x += .13) rect(g, '#d8a13c', x, -h + .85, .05, .12);
  for (const [x, k] of [[.45, 0], [w / 2, 1]]) { const e = w / 2 - .45; poly(g, k ? shade(c, -.1) : c, x, -.45, x, -1.1, x + e, -1.1, x + e, -.45); poly(g, l, x, -1.1, x + .1, -1.2, x + e - .1, -1.2, x + e, -1.1, x + e, -1, x, -1); }
  rect(g, d, .2, -.5, w - .4, .22);
  for (const x of [0, w - .55]) { poly(g, shade(c, x ? -.18 : .06), x, -.28, x, -1.45, x + .12, -1.6, x + .43, -1.6, x + .55, -1.45, x + .55, -.28); poly(g, l, x, -1.45, x + .12, -1.6, x + .43, -1.6, x + .55, -1.45, x + .43, -1.38, x + .12, -1.38); }
  // the popcorn maker: a hot plate with a lamp, the bowl on it rattles while it has power
  const { pop } = air(t), k = pop > 0 && pop < 3 && !(mind?.until > t) ? Math.min(1, pop, (3 - pop) * 3) : 0;
  poly(g, '#8f2a22', m - .52, -1.08, m + .52, -1.08, m + .44, -1.42, m - .44, -1.42); poly(g, '#c9453a', m - .52, -1.08, m + .1, -1.08, m + .06, -1.42, m - .44, -1.42);
  rect(g, k ? '#ff9a2e' : '#4a1c18', m - .3, -1.46, .6, .08); poly(g, k ? '#ffe37a' : '#3a2a28', ...ring(8, .08).map((v, i) => v + (i % 2 ? -1.24 : m - .26)));
  place(g, m, -1.45, .9, () => {
    for (const [x, y] of [[-.34, 0], [-.12, -.07], [.12, -.05], [.33, .01], [.02, -.14]]) poly(g, '#fff3cf', ...ring(6, .16, x).map((v, i) => v + (i % 2 ? -.6 + y : x)));
    const pts = (a, b) => [-.5 + a, -.62, -.5 + b, -.62, -.34 + b * .68, 0, -.34 + a * .68, 0];
    poly(g, '#f6efe0', ...pts(0, 1)); for (let i = 0; i < 4; i++) poly(g, '#d8323f', ...pts(i * .25, i * .25 + .125)); poly(g, '#00000028', ...pts(.7, 1)); rect(g, '#fffaf0', -.54, -.66, 1.08, .08);
  }, Math.sin(t * 44) * .07 * k);
}

// ---- wall shelves; `holds` says what stands on them
const TAPES = ['#3b3f55', '#7d3b3b', '#3f6a55', '#8a6a34', '#5a4a78'];
const tapes = (g, x, n, seed) => { for (let i = 0; i < n; i++) { const c = TAPES[Math.floor(rnd(seed + i) * 5)], y = i * .2; rect(g, c, x + rnd(seed + i + .5) * .1, -y - .2, 1.05, .19); rect(g, '#efe6d0', x + .25, -y - .155, .55, .1); rect(g, shade(c, .3), x + .02, -y - .2, 1.05, .035); } };
const HOLDS = {
  tapes(g, w) { tapes(g, w - 1.2, 5, 3); },
  // a loudspeaker whose cone beats
  speaker(g, w, t) { const k = Math.abs(Math.sin(t * 5)) * .03; facet(g, WALNUT, .15, -1.65, 1, 1.65); rect(g, '#2a2224', .24, -1.56, .82, 1.47); for (const [y, r] of [[-.55, .33], [-1.2, .2]]) { poly(g, '#8c98a6', ...ring(12, r + .04).map((v, i) => v + (i % 2 ? y : .65))); poly(g, '#3d3a42', ...ring(12, r).map((v, i) => v + (i % 2 ? y : .65))); poly(g, '#c9ccd2', ...ring(8, r * .36 + k).map((v, i) => v + (i % 2 ? y : .65))); } },
  // a film projector
  projector(g, w, t) {
    const x = w - 1.15; rect(g, '#39424c', x - .45, -.14, 1.1, .14); facet(g, '#7d8894', x - .35, -.85, .9, .72); poly(g, '#4a545f', x - .35, -.7, x - .68, -.78, x - .68, -.36, x - .35, -.44); rect(g, '#bfe0ea', x - .72, -.74, .05, .34);
    for (const [dx, y, r] of [[-.18, -1.2, .36], [.5, -1.28, .42]]) place(g, x + dx, y, 1, () => { poly(g, '#39424c', ...ring(12, r)); poly(g, '#aab4bd', ...ring(12, r - .06)); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; poly(g, '#39424c', ...ring(6, r * .2).map((v, n) => v + (n % 2 ? Math.sin(a) : Math.cos(a)) * r * .52)); } }, t * 1.3);
  },
  // a lava lamp
  lava(g, w, t) {
    const x = .5; poly(g, BRASS, x - .28, 0, x + .28, 0, x + .14, -.42, x - .14, -.42); poly(g, '#7a3f8a', x - .15, -.4, x + .15, -.4, x + .24, -.7, x + .11, -1.45, x - .11, -1.45, x - .24, -.7);
    for (let i = 0; i < 3; i++) { const k = (t * .13 + i / 3) % 1, r = .09 + Math.sin(k * Math.PI) * .06; poly(g, '#ffa04a', ...ring(7, r).map((v, n) => v + (n % 2 ? -.52 - k * .78 : x + Math.sin(k * 7 + i) * .04))); }
    poly(g, BRASS, x - .12, -1.44, x + .12, -1.44, x + .06, -1.64, x - .06, -1.64);
  },
};
export function shelf(g, { w, holds }, t) {
  for (const x of [.35, w - .35]) poly(g, '#4a2c18', x - .07, .1, x + .07, .1, x + .07, .4, x - .02, .55, x - .07, .55);
  HOLDS[holds]?.(g, w, t); rect(g, shade(WALNUT, -.3), 0, 0, w, .2); rect(g, shade(WALNUT, .3), -.05, 0, w + .1, .09);
}

// ---- film posters without a word on them
const FILMS = {
  saucer(g) {
    rect(g, '#2b2f63', 0, 0, 1.8, 2.5); poly(g, '#7fe08a', .62, .85, 1.18, .85, 1.6, 2.05, .2, 2.05); poly(g, '#c9ccd8', .2, .8, .5, .62, 1.3, .62, 1.6, .8, 1.25, .95, .55, .95); poly(g, '#ff7a5a', .6, .62, .7, .38, 1.1, .38, 1.2, .62); for (const x of [.4, .75, 1.05, 1.4]) rect(g, '#ffd24a', x - .04, .76, .08, .08);
    for (const [x, h] of [[0, .5], [.3, .75], [.62, .4], [1.2, .62], [1.5, .42]]) rect(g, '#14142e', x, 2.5 - h, .3, h); poly(g, '#efe3c4', .78, 1.5, 1.05, 1.5, 1.05, 1.7, .78, 1.7); for (const x of [.8, .98]) rect(g, '#efe3c4', x, 1.68, .05, .15);
  },
  shark(g) {
    rect(g, '#efc06a', 0, 0, 1.8, 2.5); poly(g, '#d8483e', ...ring(12, .5).map((v, i) => v + (i % 2 ? .75 : .9))); rect(g, '#2f7f95', 0, 1.1, 1.8, 1.4); poly(g, '#24303c', .75, 1.1, 1.05, .6, 1.2, 1.1);
    poly(g, '#7f95a6', .3, 2.5, .5, 1.75, .9, 1.4, 1.3, 1.75, 1.5, 2.5); poly(g, '#5a1620', .55, 2.35, .65, 1.95, .9, 1.8, 1.15, 1.95, 1.25, 2.35); for (let i = 0; i < 5; i++) poly(g, '#ffffff', .6 + i * .125, 1.98 - (i % 4 ? .1 : 0), .7 + i * .125, 1.98 - (i % 4 ? .1 : 0), .65 + i * .125, 2.12);
  },
};
export function poster(g, { film }) { rect(g, '#2a1c18', -.09, -.09, 1.98, 2.68); g.save(); g.beginPath(); g.rect(0, 0, 1.8, 2.5); g.clip(); FILMS[film](g); g.restore(); poly(g, '#ffffff18', 0, 0, .8, 0, 0, 1.6); }

// ---- a lamp on a stalk that bends over
export function archLamp(g) {
  poly(g, '#39424c', -.35, 0, .35, 0, .2, -.14, -.2, -.14); line(g, '#aab4bd', .07, 0, -.1, .02, -3.4, -.15, -4, -.5, -4.25, -.85, -4.1);
  poly(g, '#ffe2a018', -1.3, -3.6, -.4, -3.6, .3, 0, -2.4, 0); poly(g, '#d98a3a', -1.32, -3.62, -1.15, -4.05, -.85, -4.2, -.55, -4.05, -.38, -3.62); poly(g, '#f0b060', -1.32, -3.62, -1.15, -4.05, -.85, -4.2, -.9, -3.62); rect(g, '#fff3c0', -1.1, -3.62, .5, .06);
}
// ---- a round rug of rings, seen from its edge
export function rug(g, { w }) { [['#8f3f2c', 0], ['#d89a45', .07], ['#efe0bc', .17], ['#3d7f86', .25], ['#d89a45', .4]].forEach(([c, k]) => poly(g, c, w * k, .11, w * k + .4, .02, w * (1 - k) - .4, .02, w * (1 - k), .11, w * (1 - k) - .4, .22, w * k + .4, .22)); }
