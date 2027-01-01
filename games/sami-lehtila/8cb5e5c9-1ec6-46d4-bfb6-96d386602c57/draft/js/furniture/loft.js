// loft: a bachelor's den. What gives light of its own is greyed less than the rest
import { greyed, line, place, poly, rect, ring, rnd, shade } from '../props.js';
import { BALL, BED, DANCE, MOODS, NEON, REACH, SHELF, TV, ballTurn, ceiling, mix, taped } from '../rooms/loft-plan.js';

const TAU = Math.PI * 2, LIT = .15;
const disc = (g, c, x, y, r, n = 12, flat = 1) => poly(g, c, ...ring(n, r).map((v, i) => (i % 2 ? y + v * flat : x + v)));
const clipped = (g, x, y, w, h, paint) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); paint(); g.restore(); };

/** A fish that swims to the right, about 0,0. `beat` is the angle of its tail's stroke. */
function fish(g, c, beat) { const f = Math.sin(beat) * .05; poly(g, shade(c, -.2), -.2, 0, -.46, -.18 + f, -.4, 0, -.46, .18 + f); poly(g, c, -.24, 0, -.05, -.17, .16, -.12, .28, 0, .16, .12, -.05, .17); disc(g, '#1a1a28', .15, -.03, .03, 6); }
/** Plum paper with big rhombs over dark boards, and the rafter under the roof. */
export function wall(g, w, h) {
  rect(g, '#6d3f5c', 0, -h, w, h);
  for (let r = 0; r < 6; r++) for (let i = 0; i < 9; i++) {
    const x = i * 1.6 + (r % 2 ? .8 : 0), y = -3.6 - r * 1.35;
    poly(g, '#7d4a66', x, y - 1.2, x + .7, y, x, y + 1.2, x - .7, y); poly(g, '#935a70', x, y - .6, x + .35, y, x, y + .6, x - .35, y); poly(g, '#6d3f5c', x, y - .3, x + .17, y, x, y + .3, x - .17, y);
  }
  rect(g, '#4b2f2a', 0, -2.7, w, 2.7);
  for (let x = 0, i = 0; x < w; x += .72, i++) { rect(g, ['#5a3830', '#533329', '#613d33'][i * 5 % 3], x, -2.62, .68, 2.62); rect(g, '#744b3d', x, -2.62, .05, 2.62); }
  rect(g, '#8a5a42', 0, -2.76, w, .16); rect(g, '#2f1c1a', 0, -.24, w, .24);
  poly(g, '#3f2723', 0, -ceiling(0) - .3, w, -ceiling(w) - .3, w, -ceiling(w) + .42, 0, -ceiling(0) + .42); poly(g, '#7a4e3a', 0, -ceiling(0) + .34, w, -ceiling(w) + .34, w, -ceiling(w) + .42, 0, -ceiling(0) + .42);
}

// ---- the television: a programme for each mood, drawn about the middle of the screen
const W = TV.w / 2 - .1, H = TV.h / 2 - .1;
// the car game: a track that begins again where it ends. x is where a ramp ends, h its height, far how long the jump is
const TRACK = 21, LAP = 8, RAMP = .95, AXLE = .3, WHEEL = .15, SEAT = -.65;
const JUMPS = [{ x: 4, h: .42, far: 3, over: 'cars', n: 3 }, { x: 10.8, h: .34, far: 2.5, over: 'water', n: 1 }, { x: 17, h: .5, far: 3.2, over: 'barrels', n: 5 }];
/** How high a wheel is at x of the track: on the ground, on a ramp or in the air. */
const road = (x) => {
  const p = (x % TRACK + TRACK) % TRACK;
  for (const { x: lip, h, far } of JUMPS) {
    const u = p - lip, rise = h * 1.7 / RAMP; // it leaves in the direction in which the ramp ends
    if (u > -RAMP && u <= 0) return h * (1 + u / RAMP) ** 1.7;
    if (u > 0 && u < far) return h + rise * u - (h + rise * far) / far ** 2 * u * u;
  }
  return 0;
};
const OVER = {
  cars(g, x, i) { const c = ['#4a7fd6', '#8a5fc8', '#3fa58a'][i % 3]; poly(g, shade(c, .2), x - .2, -.24, x - .12, -.4, x + .12, -.4, x + .2, -.24); rect(g, c, x - .34, -.26, .68, .18); for (const d of [-.2, .2]) disc(g, '#22222c', x + d, -.08, .08, 8); },
  water(g, x) { poly(g, '#3f8fd0', x - .85, 0, x + .85, 0, x + .7, .3, x - .7, .3); rect(g, '#8fd4f4', x - .82, 0, 1.64, .05); poly(g, '#5b7a86', x - .16, 0, x, -.3, x + .16, 0); },
  barrels(g, x, i) { for (let n = 0; n <= i % 2; n++) { const y = -n * .3; rect(g, '#e07a2c', x - .13, y - .3, .26, .3); rect(g, '#b4581c', x + .05, y - .3, .08, .3); for (const d of [.07, .2]) rect(g, '#6a4a3a', x - .14, y - d - .02, .28, .035); } },
};
/** The car of the game, driving to the right, 0,0 on the ground between its wheels. dip: how far the body has sunk on its springs. */
function buggy(g, dip, spin) {
  place(g, 0, dip, 1, () => {
    poly(g, '#ffd23a', -.52, -.18, -.52, -.36, -.3, -.38, .22, -.38, .52, -.28, .54, -.18); poly(g, '#d99a18', -.52, -.18, -.52, -.24, .54, -.24, .54, -.18);
    poly(g, '#2c3550', -.28, -.38, -.18, -.58, .08, -.58, .22, -.38); poly(g, '#a9dcf0', -.02, -.4, -.02, -.54, .06, -.54, .16, -.4); rect(g, '#ffd23a', -.22, -.61, .33, .05);
    poly(g, '#d8364a', -.56, -.5, -.36, -.5, -.36, -.45, -.46, -.36, -.52, -.36); rect(g, '#fff6c8', .47, -.29, .07, .06);
  });
  for (const x of [-AXLE, AXLE]) place(g, x, -WHEEL, 1, () => { g.rotate(spin); disc(g, '#22222c', 0, 0, WHEEL, 10); disc(g, '#c9ccd8', 0, 0, .075, 8); rect(g, '#5a5d6c', -.07, -.015, .14, .03); });
}
const SHOWS = {
  // a car game seen from the side
  normi(g, t) {
    const k = t / LAP % 1, at = k * TRACK, floor = H - .42;
    rect(g, '#7fd0ee', -W, -H, W * 2, H * 2); rect(g, '#b9e8f0', -W, -.35, W * 2, H); disc(g, '#fff0a8', 1.35, -.72, .2);
    // what is farther goes by slower, and each row has gone by a whole number of its own steps when the lap ends
    const row = (step, steps, paint) => { const gone = k * steps * step % step; for (let x = -W - step - gone, i = Math.floor(k * steps + 1e-9); x < W + step; x += step, i++) paint(x, i); };
    row(2.4, 1, (x) => { poly(g, '#ffffff', x, -.62, x + .12, -.76, x + .34, -.8, x + .5, -.7, x + .72, -.62); });
    row(1.9, 3, (x) => { poly(g, '#d99a6a', x, floor, x + .3, -.16, x + .85, -.16, x + 1.2, floor); poly(g, '#c07f55', x + .62, -.16, x + .85, -.16, x + 1.2, floor, x + .8, floor); });
    row(1.5, 8, (x) => { rect(g, '#3f9a5c', x, floor - .5, .11, .5); rect(g, '#3f9a5c', x - .16, floor - .34, .16, .08); rect(g, '#3f9a5c', x - .16, floor - .46, .08, .14); rect(g, '#3f9a5c', x + .11, floor - .24, .14, .08); rect(g, '#3f9a5c', x + .18, floor - .38, .08, .16); });
    rect(g, '#e8b45c', -W, floor, W * 2, 1); rect(g, '#5a4a52', -W, floor, W * 2, .13); row(.7, TRACK / .7, (x) => rect(g, '#f6e3b0', x, floor + .05, .3, .03));
    place(g, SEAT, floor, 1, () => {
      for (const lap of [-TRACK, 0, TRACK]) for (const j of JUMPS) {
        const x = j.x + lap - at; if (x > W * 2 + 2 || x < -W * 2 - 4) continue;
        const up = []; for (let i = 0; i <= 6; i++) up.push(x - RAMP + RAMP * i / 6, -j.h * (i / 6) ** 1.7);
        poly(g, '#d8364a', ...up, x, 0); poly(g, '#a3263c', x - .1, -j.h * .8, x, -j.h, x, 0, x - .1, 0); line(g, '#ffffff', .05, ...up);
        for (let i = 0; i < j.n; i++) OVER[j.over](g, x + (i + .5 + .35) * (j.far - .7) / j.n, i);
        for (let i = 1; i < 6; i++) { const far = j.far * i / 6; if (x + far > .2) place(g, x + far, -road(j.x + far) - .28, 1, () => { g.scale(Math.max(.25, Math.abs(Math.cos(k * TAU * 6 + i * .5))), 1); disc(g, '#c98a10', 0, 0, .1, 8); disc(g, '#ffd93a', 0, 0, .07, 8); }); }
      }
      // each axle keeps to the road or to the arc of the jump, and the car lies between them
      const back = road(at - AXLE), front = road(at + AXLE), lean = Math.atan2(front - back, AXLE * 2);
      const since = Math.min(...JUMPS.map((j) => (at - j.x - j.far + TRACK) % TRACK)), dip = Math.exp(-since * 2.2) * Math.cos(since * 7) * .07;
      if (since < 1.2) for (let i = 0; i < 4; i++) { disc(g, `rgba(255,236,196,${.7 * (1 - since / 1.2)})`, -AXLE - .1 - since * (.5 + i * .25), -.05 - i % 2 * .1 - since * .12, .06 + since * .09, 8); }
      place(g, 0, -(back + front) / 2, 1, () => { g.rotate(-lean); buggy(g, dip, k * TAU * Math.round(TRACK / (TAU * WHEEL))); });
    });
  },
  // a desert island at sunset, and a flock of birds on its way home
  chill(g, t) {
    const sea = .3, sun = .45;
    for (const [i, c] of ['#7a4fb0', '#b0569e', '#e8637e', '#ff8a5a', '#ffb45a'].entries()) rect(g, c, -W, -H + i * .285, W * 2, .3);
    for (const [r, c] of [[.92, '#ffc86a50'], [.72, '#ffd98060']]) disc(g, c, sun, sea - .12, r + Math.sin(t * .6) * .02, 20);
    disc(g, '#fff0a0', sun, sea - .12, .52, 20);
    for (const [x, y, w] of [[-1.5, -.55, .9], [.95, -.72, .7], [-.35, -.18, .6]]) { const d = Math.sin(t * .12 + x) * .15; poly(g, '#ffd0a8a0', x + d, y, x + d + w * .25, y - .07, x + d + w * .7, y - .06, x + d + w, y, x + d + w * .6, y + .035); }
    rect(g, '#5a4aa0', -W, sea, W * 2, H); rect(g, '#c8648c', -W, sea, W * 2, .07); rect(g, '#4a3c8c', -W, sea + .45, W * 2, H);
    for (let i = 0; i < 8; i++) { const w = (.5 - i * .035) * (1 + Math.sin(t * 1.3 + i * 1.9) * .22), x = sun + Math.sin(t * .8 + i * 2.3) * .05; rect(g, i % 2 ? '#ffb45a' : '#ffe08a', x - w, sea + .03 + i * .1, w * 2, .045); }
    // the flock crosses the sky far away in a loose wedge, one way and then the other
    const pass = t / 32, k = pass % 1, way = Math.floor(pass) % 2 ? -1 : 1, far = W + .9;
    for (let i = 0; i < 13; i++) {
      const rank = Math.ceil(i / 2), x = -far + k * far * 2 - rank * .13 - rnd(i + 3) * .05 + Math.sin(t * .5 + i * 2.1) * .015, y = -.6 - k * .12 + (i % 2 ? -.055 : .075) * rank + (rnd(i + 40) - .5) * .05 + Math.sin(t * .7 + i * 1.3) * .012;
      const s = .062 - rnd(i + 70) * .016, up = Math.sin(t * (6 + rnd(i) * 1.5) + i * 1.7) * .55 + .2; // how high the tips of the wings are
      line(g, '#3a2348', .016, way * x - s, y - s * up, way * x - s * .45, y - s * (up * .6 + .22), way * x, y, way * x + s * .45, y - s * (up * .6 + .22), way * x + s, y - s * up);
    }
    // the island: sand, and a palm that leans over the water and sways
    poly(g, '#8a5a78', -1.95, .72, -1.5, .5, -.95, .44, -.45, .55, -.1, .72); poly(g, '#e8b070', -1.85, .68, -1.45, .48, -.95, .42, -.5, .52, -.2, .68); poly(g, '#ffd690', -.95, .42, -.5, .52, -.2, .68, -.7, .6);
    const sway = Math.sin(t * .9) * .05, top = [-.72 + sway, -.52];
    line(g, '#5c3448', .1, -1.12, .48, -1.06, .1, -.92 + sway * .4, -.24, ...top); line(g, '#8a5058', .035, -1.09, .46, -1.03, .1, -.89 + sway * .4, -.24, ...top);
    for (const [i, [x, y]] of [[-.72, .12], [-.56, -.2], [-.12, -.36], [.4, -.24], [.66, .08], [.3, .3], [-.36, .34]].entries()) {
      const d = Math.sin(t * 1.1 + i * .9) * .04; place(g, ...top, 1, () => poly(g, i % 2 ? '#2f7a5c' : '#245f54', 0, 0, x * .5, y * .5 - .15, x, y + d, x * .5, y * .5 - .02));
    }
    for (const [x, y] of [[-.05, .06], [.06, .07]]) disc(g, '#4a2a38', top[0] + x, top[1] + y, .05, 8);
  },
  // the bars of the music
  disco(g, t) {
    rect(g, '#1a1038', -W, -H, W * 2, H * 2); const n = 12, w = W * 2 / n;
    for (let i = 0; i < n; i++) { const k = 2 + Math.round((Math.sin(t * 4 + i * 1.7) * .5 + .5) * 4 + (Math.sin(t * 2.6 + i * .6) * .5 + .5) * 3); for (let j = 0; j < k; j++) rect(g, j > 6 ? '#ff4f6a' : j > 4 ? '#ffc24a' : i % 2 ? '#4fd8ff' : '#c06aff', -W + i * w + .04, H - .22 - j * .21, w - .08, .16); }
  },
};
/** The giant television on the wall. */
export function television(g, { w, h }, t, done, state) {
  const m = mix(state, t); for (const x of [.9, w - 1.2]) rect(g, '#2a2c36', x, -.1, .3, .22);
  rect(g, '#14151c', 0, -h, w, h); rect(g, '#343845', 0, -h, w, .06); rect(g, '#262a35', w - .06, -h, .06, h);
  greyed(LIT, () => clipped(g, .1, -h + .1, w - .2, h - .2, () => place(g, w / 2, -h / 2, 1, () => {
    for (const k of ['normi', 'chill', 'disco']) if (m[k]) { g.globalAlpha = k === m.mood ? 1 : m[k]; if (k !== m.mood) continue; SHOWS[k](g, t); }
    g.globalAlpha = 1; if (m[m.mood] < 1) { g.globalAlpha = 1 - m[m.mood]; rect(g, '#0c0d14', -W, -H, W * 2, H * 2); g.globalAlpha = 1; }
    poly(g, '#ffffff14', -W, -H, -.4, -H, -1.5, H, -W, H);
  })));
}
/** A loudspeaker as tall as he is and more; its cones beat in the disco. */
export function speaker(g, { w, h }, t, done, state) {
  const k = mix(state, t).disco * Math.max(0, Math.sin(t * TAU * 2)) ** 2 * .06;
  rect(g, '#3a3440', 0, -h, w, h); poly(g, '#5d5566', 0, -h, .1, -h, .1, 0, 0, 0); poly(g, '#25212b', w, -h, w - .1, -h, w - .1, 0, w, 0);
  for (const [y, r] of [[-.75, .54], [-1.7, .36], [-2.25, .15]]) { disc(g, '#8c8798', w / 2, y, r + .05, 14); disc(g, '#1c1922', w / 2, y, r, 14); disc(g, '#4a4456', w / 2, y, r * .74 + k, 14); disc(g, '#c9a24a', w / 2, y, r * .32 + k, 10); }
}

// ---- the waterbed: one sees the water in it. Its top gives way under him and sloshes when he lands
const SOFT = .25;
/** The frame and the headboard, which stay as they are. */
export function bedFrame(g, { w }) {
  greyed(SOFT, () => {
    poly(g, '#7a2440', w - .5, 0, w - .5, -2.3, w - .32, -2.6, w - .02, -2.6, w - .02, 0); poly(g, '#a83a58', w - .5, 0, w - .5, -2.3, w - .32, -2.6, w - .24, -2.6, w - .38, -2.25, w - .38, 0); for (const y of [-1.5, -1.9, -2.3]) disc(g, '#e0b04a', w - .2, y, .05, 6);
    rect(g, '#4a2c22', -.02, -.4, w, .4); rect(g, '#7a4e3a', -.02, -.4, w, .07); rect(g, '#2a1814', .15, -.1, w - .3, .1);
  });
}
/** All of it that moves. The renderer's light edge of the level is straight and hard, so this is drawn
 *  over it, with an edge that bends. `level`: what he stands on, which knows how far it is down. */
export const mattressAt = (level, stands = level.sink) => (t, mind) => {
  const flat = mind?.laid === undefined ? 0 : mind.lying ? Math.min(1, Math.max(0, t - mind.laid) / .4) : Math.max(0, 1 - Math.max(0, t - mind.laid) / .4);
  level.sink = stands + (Math.min(stands, BED.lying) - stands) * flat; // lying, he is borne by more of the water
  return { x: BED.x, up: 0, w: .1, h: .1, safe: true, down: level.sunk ?? 0, press: Math.min(1, (level.sunk ?? 0) / (level.sink || 1)), at: mind?.x ?? BED.soft / 2, gone: mind && t >= mind.hit ? t - mind.hit : 99, flat };
};
export function mattress(g, { down, press, at, gone, flat }, t) {
  const w = BED.soft, { h, feet } = BED, big = Math.exp(-gone * .8), n = 32, clamp = (v) => Math.max(0, Math.min(1, v));
  // how much of him rests on it at x: all of it under his feet, or under all of him as he lies `flat`, and it slopes up from there
  const under = (x) => { const k = clamp(1 - (Math.abs(x - at) - .25 - flat * .55) / (1.35 - flat * .6)); return k * k * (3 - 2 * k); };
  // it waves less where he stands, and what he pushes down comes up beside him
  const top = (x) => { const k = under(x) * press, rest = -h - .02 - press * .04 * (1 - under(x)) + Math.sin(x * 2 + t * 1.2) * .025 + Math.sin(Math.abs(x - at) * 4.2 - gone * 8) * .055 * big; return (rest * (1 - k) + (-feet + down) * k) - .03 * k; };
  const edge = (from, to, d = 0) => Array.from({ length: n + 1 }, (_, i) => { const x = from + (to - from) * i / n; return [x, top(x) + d]; });
  const band = (c, from, to, d, e) => poly(g, c, ...edge(from, to, d).flat(), ...edge(from, to, e).reverse().flat());
  greyed(SOFT, () => {
    const l = .03 - .02 * press, r = w - .02;
    poly(g, '#1f5f9c', ...edge(l + .05, r).flat(), r, -.38, l + .07, -.38, l - .02, -.65);
    // the water behind the skin, its bubbles and the light in it
    for (const [c, k, d] of [['#2f86c8', .75, .22], ['#5fb8e6', -.6, .46]]) poly(g, c, .1, -.4, ...Array.from({ length: n + 1 }, (_, i) => { const x = .1 + (w - .2) * i / n; return [x, Math.min(-.42, top(x) * .8 - .2 + d + Math.sin(x * 2.4 - t * 1.5 * k) * (.03 + .05 * big))]; }).flat(), w - .1, -.4);
    for (let i = 0; i < 7; i++) { const x = .3 + rnd(i) * (w - .6), k = (t * .16 + rnd(i + .5)) % 1; disc(g, '#cdeeff', x + Math.sin(t * 2 + i) * .04, -.44 + (top(x) + .6) * k, .035 + big * .03, 7); }
    // two fish live in it, and keep between the bottom and the skin wherever it is pressed down
    for (const [c, size, pace, from, deep] of [['#ff9a3a', .82, .42, 0, .4], ['#ffe05a', .64, .57, 2.4, .68]]) {
      const a = t * pace + from, x = w / 2 + Math.sin(a) * (w / 2 - .42), roof = top(x) + .16, y = roof + (-.52 - roof) * (deep + Math.sin(t * 1.1 + from) * .15), turn = Math.max(-1, Math.min(1, Math.cos(a) * 5));
      place(g, x, y, size, () => { g.scale(Math.abs(turn) < .2 ? .2 * (turn < 0 ? -1 : 1) : turn, 1); fish(g, c, t * 6 + from); });
    }
    for (const [x, c] of [[w - .95, '#c8b7d8'], [w - .52, '#efe3f2']]) place(g, x, top(x + .2) + .05, 1, () => poly(g, c, 0, 0, .06, -.28, .2, -.36, .42, -.33, .52, 0), (top(x + .4) - top(x)) * .8);
  });
  band('#0c0a1290', .04, w, .07, .13); band('#f6e7c4', .04, w, 0, .07);
}

/** A shelf with the lava lamp on it. */
export function lavaShelf(g, { w, lamp }, t, done, state) {
  for (const x of [.3, w - .3]) poly(g, '#4a2c22', x - .06, .1, x + .06, .1, x + .06, .5, x - .06, .32);
  rect(g, '#7a4e3a', 0, 0, w, .2);
  const slow = .11; greyed(LIT, () => place(g, lamp, 0, 1.25, () => {
    poly(g, '#8a92a0', -.3, 0, .3, 0, .15, -.4, -.15, -.4); poly(g, '#d5dae2', -.3, 0, -.12, 0, -.05, -.4, -.15, -.4);
    const glass = [-.16, -.4, .16, -.4, .27, -.75, .12, -1.6, -.12, -1.6, -.27, -.75]; poly(g, '#6a1f8a', ...glass);
    g.save(); g.beginPath(); for (let i = 0; i < glass.length; i += 2) g.lineTo(glass[i], glass[i + 1]); g.clip();
    disc(g, '#ff7a2e', 0, -.4, .22, 10, .5); disc(g, '#ff7a2e', 0, -1.62, .13, 8, .5);
    for (let i = 0; i < 4; i++) { const k = .5 - Math.cos((t * slow + i / 4) * TAU) / 2, r = .1 + (i % 2) * .035, y = -.45 - k * 1.1; disc(g, '#ff7a2e', Math.sin(t * .5 + i * 2) * .05, y, r, 10, 1.2 + Math.sin(t + i) * .15); disc(g, '#ffc05a', Math.sin(t * .5 + i * 2) * .05 - .03, y - .03, r * .5, 8); }
    g.restore(); poly(g, '#ffffff38', -.2, -.75, -.14, -.75, -.07, -1.55, -.1, -1.55);
    poly(g, '#8a92a0', -.13, -1.58, .13, -1.58, .08, -1.84, -.08, -1.84);
  }));
}

// ---- the switches: three round buttons with a picture, and one for the ball. A lit one is on
const ICONS = {
  normi(g, c) { disc(g, c, 0, -.05, .13, 10); rect(g, c, -.06, .06, .12, .1); },
  chill(g, c, back) { disc(g, c, 0, 0, .16, 12); disc(g, back, .08, -.05, .13, 12); },
  disco(g, c) { poly(g, c, ...ring(10, 1, -Math.PI / 2).map((v, i) => v * (Math.floor(i / 2) % 2 ? .08 : .19))); },
  dance(g, c) { disc(g, c, .02, -.15, .055, 10); line(g, c, .05, .01, -.09, -.02, .05); line(g, c, .04, 0, -.06, .13, -.17); line(g, c, .04, 0, -.06, -.12, .01); line(g, c, .045, -.02, .05, .1, .1); line(g, c, .045, .1, .1, .07, .19); line(g, c, .045, -.02, .05, -.12, .18); },
  ball(g, c, back) { line(g, c, .04, 0, -.25, 0, -.1); disc(g, c, 0, .03, .15, 12); line(g, back, .025, -.15, .03, .15, .03); line(g, back, .025, 0, -.12, 0, .18); },
};
function button(g, x, name, color, on, dim = -.62) {
  greyed(0, () => place(g, x, 0, 1, () => { disc(g, '#15131c', 0, 0, .33, 14); const c = on ? color : shade(color, dim); disc(g, c, 0, on ? .02 : 0, .27, 14); poly(g, shade(c, .3), -.2, -.18, 0, -.27, .2, -.18, 0, -.21); ICONS[name](g, on ? '#ffffff' : shade(color, -.15), c); }));
}
/** 0,0 is under the first button, at the height of the buttons' middle. */
export function moodSwitches(g, { w }, t, done, state) {
  const { mood } = mix(state, t), x0 = MOODS[0][1]; rect(g, '#2a2632', -.4, -.42, w, .84); rect(g, '#6b6478', -.4, -.42, w, .06);
  for (const [name, x, c] of MOODS) button(g, x - x0, name, c, name === mood);
  button(g, DANCE.x - x0, 'dance', DANCE.color, !!state?.dance, mood === 'disco' ? -.45 : -.78); // darker while it does not work
}
/** Police tape across the passage's opening, drawn out from the left; 0,0 is on the floor at its left side. */
export function tape(g, { w }, t, done, state) {
  const k = taped(state, t); if (!k) return;
  greyed(0, () => { for (const [a, b] of [[-.95, -1.5], [-2.15, -1.55]]) {
    const n = 12, at = (u) => [u * w, a + (b - a) * u + Math.sin(u * Math.PI) * .07 + Math.sin(t * 1.7 + u * 5 + a) * .012];
    for (let i = 0; i < n * k; i++) {
      const u = i / n, v = Math.min(k, (i + 1) / n), [x, y] = at(u), [x1, y1] = at(v), m = (x1 - x) / 2;
      poly(g, '#ffd21f', x, y - .12, x1 + .01, y1 - .12, x1 + .01, y1 + .12, x, y + .12); poly(g, '#17151c', x + m * .7, y - .12, x + m * 1.5, y - .12, x + m * .9, y + .12, x + m * .1, y + .12);
    }
    rect(g, '#8f8a9c', -.05, a - .15, .1, .3); if (k === 1) rect(g, '#8f8a9c', w - .05, b - .15, .1, .3);
  } });
}
export function ballSwitch(g, f, t, done, state) { rect(g, '#2a2632', -.4, -.42, .8, .84); rect(g, '#6b6478', -.4, -.42, .8, .06); button(g, 0, 'ball', '#35d0c0', !!state?.ball); }

/** The mirror ball, 0,0 in its middle. It turns only when it is switched on. */
export function mirrorBall(g, f, t, done, state) {
  const on = mix(state, t).ball, { r } = BALL, turn = ballTurn(state, t), rows = 8;
  line(g, '#8f8a9c', .05, 0, -r, 0, BALL.up - ceiling(BALL.x) + .3); rect(g, '#5a5566', -.14, -r - .12, .28, .16);
  greyed(on ? 0 : .35, () => {
    disc(g, '#3d4258', 0, 0, r, 20);
    for (let i = 0; i < rows; i++) {
      const a = -Math.PI / 2 + (i + .06) * Math.PI / rows, b = a + Math.PI / rows * .86, n = 14;
      for (let j = 0; j < n; j++) {
        const u = ((j / n * TAU + turn) % TAU) - Math.PI, v = u + TAU / n * .84; if (v < -Math.PI / 2 || u > Math.PI / 2) continue;
        const s = (q) => Math.sin(Math.max(-Math.PI / 2, Math.min(Math.PI / 2, q))) * r, tint = on ? ['#dfe8ff', '#8fa0d0', '#ff9ad2', '#7fe0ea', '#b9c4e6'][(i * 3 + j) % 5] : ['#b4bccf', '#8089a3', '#99a2ba'][(i * 2 + j) % 3];
        poly(g, tint, s(u) * Math.cos(a), Math.sin(a) * r, s(v) * Math.cos(a), Math.sin(a) * r, s(v) * Math.cos(b), Math.sin(b) * r, s(u) * Math.cos(b), Math.sin(b) * r);
      }
    }
    poly(g, '#ffffff', -.34, -.4, -.24, -.36, -.3, -.24, -.4, -.3);
  });
}

/** The points of a smooth line through these, for poly and line. */
function smooth(...p) {
  const n = p.length / 2, at = (i, k) => p[Math.max(0, Math.min(n - 1, i)) * 2 + k], out = [];
  for (let i = 0; i < n - 1; i++) for (let u = 0; u < 1; u += .125) for (const k of [0, 1]) {
    const [a, b, c, d] = [at(i - 1, k), at(i, k), at(i + 1, k), at(i + 2, k)];
    out.push(b + (c - a) * u / 2 + (2 * a - 5 * b + 4 * c - d) * u * u / 2 + (3 * b - a - 3 * c + d) * u ** 3 / 2);
  }
  return [...out, at(n - 1, 0), at(n - 1, 1)];
}
/** A palm against the evening sky, `tall` high from its foot at x, y; it leans towards `lean`. */
function palm(g, x, y, tall, lean) {
  const C = '#24142f', top = [x + lean * .13, y - tall], trunk = (side) => [x + side * .035, y, x + lean * .015 + side * .024, y - tall * .4, top[0] + side * .016, top[1]];
  poly(g, C, ...smooth(...trunk(-1)), ...smooth(...trunk(1)).reduce((all, v, i, l) => (i % 2 ? all : [l[i], l[i + 1], ...all]), []));
  // each leaf arches out and hangs down at its tip, its lower edge cut into fingers
  for (const [out, up, drop] of [[.4, .1, .2], [.34, .2, .02], [.17, .27, -.13], [-.13, .26, -.13], [-.33, .2, .04], [-.4, .09, .22], [.24, .02, .3], [-.24, .02, .3]]) {
    const [cx, cy] = top, at = (u) => [cx + out * u, cy - up * 2 * u * (1 - u) * 1.3 + drop * u * u], edge = [], N = 7;
    for (let i = 0; i <= N * 2; i++) edge.push(...at(i / N / 2));
    for (let i = N; i > 0; i--) { const [ax, ay] = at(Math.min(1, (i - .1) / N)), [bx, by] = at((i - .75) / N), deep = Math.sin((i - .3) / N * Math.PI) * .085 + .012; edge.push(ax + out * .05, ay + deep, bx, by + deep * .35); }
    poly(g, C, ...edge);
  }
  for (const [dx, dy] of [[-.022, .02], [.022, .025], [0, .038]]) disc(g, C, top[0] + dx, top[1] + dy, .022, 8);
}
/** A low sports car with its engine behind the seats, 2 long and looking to the right. 0,0 is between its wheels, at the height of their middle. */
function sportsCar(g) {
  const RED = '#e8202f', DARK = '#8c1020', GLASS = '#1b2438', WHEELS = [-.6, .6];
  disc(g, '#120d1c', 0, .2, 1.02, 20, .05);
  // the wing stands on the tail
  poly(g, DARK, -.86, -.36, -.9, -.5, -.84, -.5, -.79, -.36); poly(g, RED, ...smooth(-1.04, -.53, -.9, -.55, -.7, -.5), -.7, -.47, -1.03, -.48);
  poly(g, RED, -.98, .06, ...smooth(-1.01, -.12, -.98, -.3, -.86, -.37, -.6, -.4, -.36, -.49, -.1, -.58, .1, -.57, .3, -.46, .46, -.34, .72, -.27, .92, -.15, 1, -.02), .98, .07);
  poly(g, '#ff6b62', ...smooth(-.95, -.31, -.6, -.36, -.3, -.29, .1, -.26, .5, -.28, .9, -.13), ...smooth(.72, -.27, .46, -.34, .1, -.31, -.3, -.35, -.6, -.4, -.86, -.37)); // light on the shoulder
  poly(g, DARK, -.98, .06, -1, -.03, ...smooth(-.36, -.03, 0, .01, .4, .01, .97, -.02), .98, .07); // the sill in the shade
  // the windows run in one from the windscreen to the engine
  poly(g, GLASS, ...smooth(-.44, -.4, -.26, -.49, -.08, -.545, .09, -.535, .26, -.44, .38, -.34), -.02, -.335, -.3, -.35);
  poly(g, '#7f9cc4', ...smooth(.1, -.51, .22, -.44, .33, -.355), .2, -.35, .04, -.5); line(g, RED, .035, .03, -.54, -.02, -.33); line(g, RED, .03, -.24, -.5, -.3, -.34);
  // the air intake behind the door, the door and its handle, the vents over the engine
  poly(g, '#1a0c14', ...smooth(-.36, -.25, -.22, -.2, -.1, -.1), ...smooth(-.24, -.08, -.33, -.13, -.36, -.25)); line(g, DARK, .014, ...smooth(-.02, -.33, .02, -.15, -.02, -.01)); line(g, DARK, .014, ...smooth(.38, -.33, .36, -.2, .3, -.02)); line(g, DARK, .02, .06, -.2, .14, -.2);
  for (const x of [-.72, -.64, -.56]) line(g, DARK, .018, x, -.375, x + .05, -.405);
  poly(g, '#fff6cf', ...smooth(.7, -.235, .82, -.2, .9, -.13), .8, -.15); poly(g, '#ffb43a', .94, -.07, .99, -.05, .99, -.02, .94, -.03); poly(g, '#ff8a5a', -1, -.24, -.93, -.26, -.92, -.18, -1.01, -.17); rect(g, '#c9ccd8', -1.02, .01, .08, .04);
  for (const x of WHEELS) {
    disc(g, '#160a12', x, -.01, .235, 20); disc(g, '#15131c', x, .02, .2, 20); disc(g, '#dfe3ee', x, .02, .135, 18); disc(g, '#3a3d4c', x, .02, .11, 18);
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - .3; line(g, '#e8ebf4', .035, x, .02, x + Math.cos(a) * .12, .02 + Math.sin(a) * .12); } disc(g, RED, x, .02, .028, 8);
  }
}

// ---- on the walls, without a word on them; 0,0 is the lower left corner
const POSTERS = {
  // a red sports car before a sunset
  car(g, w, h) {
    // the sky glows from violet down to gold, the sun half behind the horizon
    const sky = ['#43246f', '#5d2b80', '#7d3388', '#a33e8b', '#c94c86', '#e6617a', '#f77d66', '#ff9b55', '#ffb653'], far = h * .34, N = 48, band = (h - far) / N;
    const at = (u) => { const i = Math.min(sky.length - 2, Math.floor(u)), of = (c, n) => parseInt(c.slice(n, n + 2), 16); return '#' + [1, 3, 5].map((n) => Math.round(of(sky[i], n) + (of(sky[i + 1], n) - of(sky[i], n)) * (u - i)).toString(16).padStart(2, '0')).join(''); };
    for (let i = 0; i < N; i++) rect(g, at(i / (N - 1) * (sky.length - 1)), 0, -h + i * band, w, band + .01); clipped(g, 0, -h, w, h - far, () => { disc(g, '#ffc860', w / 2, -far - .1, .56, 36); disc(g, '#ffe98f', w / 2, -far - .1, .47, 36); });
    rect(g, '#2b2342', 0, -far, w, far); rect(g, '#ffb653', 0, -far, w, .02); for (let i = 0; i < 4; i++) rect(g, '#ffd98a', .12 + i * .52, -.2, .3, .05);
    palm(g, .2, -far, .9, 1); palm(g, w - .2, -far, .99, -1);
    place(g, w / 2, -.36, .88, () => sportsCar(g));
  },
  // three long-haired men on a stage
  band(g, w, h) {
    rect(g, '#1c1430', 0, -h, w, h); for (const [x, c] of [[.35, '#ff5a4a'], [w / 2, '#ffd24a'], [w - .35, '#5ac8ff']]) poly(g, c + '70', x - .06, -h, x + .06, -h, x + .45, -.4, x - .45, -.4); rect(g, '#4a2f5a', 0, -.42, w, .42);
    for (const [x, c, s] of [[.42, '#e8586a', .85], [w - .42, '#4fc0a0', .85], [w / 2, '#ffc24a', 1.05]]) place(g, x, -.25, s, () => { line(g, '#0f0c18', .13, -.05, -.65, -.2, 0); line(g, '#0f0c18', .13, .05, -.65, .2, 0); poly(g, '#2b2440', -.2, -.6, -.24, -1.15, .24, -1.15, .2, -.6); poly(g, c, -.2, -1.05, -.17, -1.55, 0, -1.65, .17, -1.55, .24, -1, .1, -1.15, -.1, -1.15); poly(g, '#f3bd98', -.1, -1.16, -.11, -1.48, .11, -1.48, .1, -1.16); rect(g, '#15131c', -.11, -1.4, .22, .08); place(g, .02, -.72, 1, () => { line(g, '#d8b070', .06, .1, 0, .62, 0); poly(g, c, -.28, -.16, -.08, -.08, .1, -.14, .14, .1, -.06, .1, -.26, .2, -.2, 0); }, -.45); });
  },
};
export function poster(g, { w, h, of }) { rect(g, '#1f1720', -.08, -h - .08, w + .16, h + .16); greyed(.4, () => clipped(g, 0, -h, w, h, () => POSTERS[of](g, w, h))); poly(g, '#ffffff16', 0, -h, w * .5, -h, 0, -h * .3); }
/** How bright the neon is, 0..1: it hums a little, and every now and then a tube nearly goes out for a moment. */
function neon(t, own) { const k = (t + own) % 7.3, dip = Math.max(0, 1 - Math.abs(k - 1) / .09) * .45 + Math.max(0, 1 - Math.abs(k - 1.45) / .06) * .25; return .95 + Math.sin(t * 9 + own) * .025 + Math.sin(t * 23.7 + own) * .02 - dip; }
const MUG = [[.05, -1.15, .1, 0, .94, 0, 1, -1.15], [.99, -.95, 1.38, -.95, 1.38, -.3, .96, -.3], [.36, -.9, .36, -.22], [.68, -.9, .68, -.22]];
const FOAM = [0, -1.15, -.08, -1.35, .08, -1.5, .26, -1.48, .4, -1.65, .66, -1.62, .76, -1.48, .98, -1.5, 1.1, -1.32, 1, -1.15, 0, -1.15];
/** A neon beer mug, an advertisement from some bar: bare tubes on the wallpaper, which they light. 0,0 is its lower left corner. */
export function neonMug(g, f, t) {
  const full = g.globalAlpha, beer = neon(t, 0), foam = neon(t, 3.1);
  line(g, '#241c2c', .035, .5, 0, .5, -.12, .5, .22, .3, .34, .3, .6); for (const [x, y] of [[.08, -.6], [.97, -.6], [.5, -1.62], [1.36, -.62]]) rect(g, '#241c2c', x - .05, y - .04, .1, .08); // its cord, and what holds the tubes
  g.save(); g.globalCompositeOperation = 'lighter';
  g.globalAlpha = full * beer; glow(g, '255,140,30', .5, .6, -.55, 1.7); g.globalAlpha = full * foam; glow(g, '110,190,255', .42, .5, -1.45, 1.4); g.restore();
  greyed(0, () => { poly(g, '#ffa92e20', ...MUG[0]); tubes(g, t); });
}
function tubes(g, t) {
  const full = g.globalAlpha;
  for (const [some, on, halo, lit, core] of [[MUG, neon(t, 0), '#ff8a1e', '#ffa92e', '#fff3c4'], [[FOAM], neon(t, 3.1), '#5fb8ff', '#8fd8ff', '#ffffff']])
    for (const [c, wide, a] of [[halo, .34, .14], [halo, .21, .28], [lit, .1, 1], [core, .045, 1]]) { g.globalAlpha = full * a * (a < 1 ? on : .35 + .65 * on); some.forEach((p, i) => { if (wide < .3 || i < 2) line(g, c, wide, ...p); }); }
  g.globalAlpha = full;
}
/** An electric guitar hung up by its head, 0,0 at the bottom of its body. */
export function guitar(g) {
  rect(g, '#3a2620', -.12, -2.98, .24, .16); poly(g, '#d8a860', -.13, -2.5, -.17, -2.95, .1, -3.02, .13, -2.5); rect(g, '#7a4a2c', -.075, -2.52, .15, 1.6); for (let i = 0; i < 9; i++) rect(g, '#d9dde4', -.075, -2.4 + i * .15, .15, .025);
  poly(g, '#a81f3a', -.12, 0, -.5, -.12, -.56, -.45, -.36, -.68, -.5, -.95, -.46, -1.28, -.3, -1.12, -.1, -.92, .1, -.92, .34, -1.18, .4, -.9, .34, -.68, .54, -.45, .48, -.12, .12, 0); poly(g, '#e04a5c', -.12, 0, -.5, -.12, -.56, -.45, -.36, -.68, -.5, -.95, -.46, -1.28, -.38, -.95, -.24, -.68, -.42, -.44, -.38, -.18); poly(g, '#f3ead8', -.16, -.8, .2, -.78, .24, -.5, .36, -.24, -.1, -.24);
  for (const y of [-.7, -.5]) rect(g, '#1f1720', -.13, y, .27, .09); rect(g, '#c9ccd8', -.14, -.28, .28, .07); for (const x of [-.04, 0, .04]) line(g, '#eef0f4', .012, x, -.25, x, -2.8);
}

// ---- the light of the moods, over everything. All of it changes softly: nothing flashes
const HUES = [[255, 60, 150], [120, 70, 255], [40, 170, 255], [255, 130, 50]];
const PALE = [255, 250, 230];
/** The disco's colour at t, gliding through HUES. pale: how much of it is plain lamplight, 0..1. */
function hue(t, a, pale = 0) { const i = Math.floor(t), k = t - i, p = HUES[i % 4], q = HUES[(i + 1) % 4]; return `rgba(${p.map((v, n) => { const c = v + (q[n] - v) * k; return Math.round(c + (PALE[n] - c) * pale); })},${a})`; }
function glow(g, rgb, a, x, y, r) { const c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, `rgba(${rgb},${a})`); c.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); }
export function light(g, { w, h }, t, state) {
  const m = mix(state, t), full = g.globalAlpha, wash = (c, a) => { g.globalAlpha = full * a; g.fillStyle = c; g.fillRect(0, -h, w, h); g.globalAlpha = full; };
  g.beginPath(); g.rect(.3, -h, w - .6, h); g.clip(); // the walls themselves stay as they are
  g.globalCompositeOperation = 'multiply';
  if (m.chill) wash('#6a66c8', m.chill * .72);
  if (m.disco) wash('#8a6ac0', m.disco * .68);
  if (m.ball) wash('#9a98b8', m.ball * .45 * (1 - m.disco));
  g.globalCompositeOperation = 'lighter';
  if (m.normi) glow(g, '255,190,110', .13 * m.normi, 6.6, -6, 7);
  if (m.chill) { glow(g, '255,120,50', .5 * m.chill, SHELF.x + 1.35, -SHELF.up - 1.2, 3.2); glow(g, '255,120,90', .34 * m.chill, TV.x + TV.w / 2, -TV.up - TV.h / 2, 4); glow(g, '60,170,255', .3 * m.chill, BED.x + 1.6, -.7, 2.6); }
  if (m.disco) for (let i = 0; i < 3; i++) { // coloured lamps on the rafter that sweep the room
    const x = 2.2 + i * 4.3, top = ceiling(x) - .3, a = Math.sin(t * .9 + i * 2.1) * .45, c = g.createLinearGradient(x, -top, x + Math.sin(a) * top, 0); c.addColorStop(0, hue(t * .5 + i * 1.3, .5 * m.disco)); c.addColorStop(1, hue(t * .5 + i * 1.3, .1 * m.disco));
    g.fillStyle = c; g.beginPath(); for (const [px, py] of [[x - .1, -top], [x + .1, -top], [x + Math.tan(a) * top + 1.5, 0], [x + Math.tan(a) * top - 1.5, 0]]) g.lineTo(px, py); g.fill();
  }
  if (m.disco) { const beat = (.5 - Math.cos(t * TAU) / 2) * m.disco; glow(g, '255,200,40', .4 * beat, DANCE.x, -REACH, .5); glow(g, '255,170,40', .1 * m.disco + .6 * beat, DANCE.x, -REACH, .58); } // the dance's button calls him
  const dark = Math.min(1, m.chill + m.disco + m.ball * .6); // the washes above dull the neon, which shines best in the dark
  if (dark) { g.globalAlpha = full * dark * .5; place(g, NEON.x, -NEON.up, 1, () => tubes(g, t)); g.globalAlpha = full; }
  // the ball's specks go round the walls, narrower towards the sides
  if (m.ball) {
    glow(g, '255,255,255', .3 * m.ball, BALL.x, -BALL.up, 2);
    const turn = ballTurn(state, t) * .3; // the walls are far, so the specks go slower than the mirrors
    for (let r = 0; r < 9; r++) for (let i = 0; i < 16; i++) {
      const a = (i / 16 + r * .037) * TAU + turn, face = Math.cos(a); if (face < .08) continue;
      const x = BALL.x + Math.sin(a) * 6.6, y = -.5 - r * 1.15 - Math.sin(a * 2 + r) * .12, s = .09 + .05 * face;
      g.fillStyle = hue(i + r * .7 + t * .3, (.5 + .1 * m.disco) * m.ball * face, 1 - m.disco);
      g.beginPath(); g.ellipse(x, y, s * (.5 + face), s, 0, 0, TAU); g.fill();
    }
  }
  // a strip of light along the rafter, in the colour of the mood
  g.globalCompositeOperation = 'source-over';
  for (const [k, c] of [['normi', 'rgba(255,205,130,.75)'], ['chill', 'rgba(110,130,255,.95)'], ['disco', hue(t * .7, .95)]]) if (m[k]) { g.globalAlpha = full * m[k]; line(g, c, .09, 0, -ceiling(0) + .47, w, -ceiling(w) + .47); }
  g.globalAlpha = full;
}
