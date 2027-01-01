// Viljo with his face to us, for the moves of a dance that are seen from the front. Unit: tile, 0,0 between his feet.
// He is told by where his feet, hips and hands are, and the knees and elbows follow. hero.js has him from the side,
// his colours and the turn from the one to the other.
const PLACES = ['hipX', 'hipY', 'lean', 'head', 'nod', 'footL', 'footR', 'heel', 'handLX', 'handLY', 'handRX', 'handRY', 'point', 'spread', 'behind'];
const place = (...v) => Object.fromEntries(PLACES.map((k, i) => [k, v[i] ?? 0]));
// L is on our left. The hips' height is from the floor, the hands are from between the shoulders; `point`: one finger, `spread`: all of them, `behind`: the arm on our left is straight and behind him
const STAND = place(0, .6, 0, 0, 0, -.12, .12, 0, -.34, .44, .34, .44);
const MOVES = {
  // on his toes with the knees bent, one hand at the brow and the other flung aside, the head down
  hat: place(.05, .5, -.1, .16, .05, -.3, .27, .1, -.56, .2, .2, -.36, 0, 1),
  // the hips to one side and the other arm at the sky or down across the body: the first hangs straight behind his leg as the other is up, and is on the hip as it is down
  up: place(-.1, .565, .1, .16, -.01, -.27, .25, 0, -.34, .54, .56, -.56, 1, 0, 1),
  down: place(.1, .55, -.06, -.1, .03, -.25, .27, 0, -.27, .4, -.33, .62, 1),
};
const wanted = (dance) => (!dance ? null : dance.move === 'hat' ? MOVES.hat : dance.move === 'alive' ? MOVES[dance.key === 'down' && !dance.hit ? 'down' : 'up'] : null);
const TURNS = .13; // seconds from one side to the other
export const createFront = () => ({ ...STAND, turn: 0 });
/** One step of the pose and of the turn: `turn` is 0 from the side, 1 from the front. */
export function stepFront(f, dance, dt) {
  const to = wanted(dance), k = 1 - Math.exp(-24 * dt);
  if (to && !f.turn) Object.assign(f, STAND);
  f.turn = Math.max(0, Math.min(1, f.turn + (to ? dt : -dt) / TURNS));
  const goal = to ?? (f.turn ? STAND : f); for (const j of PLACES) f[j] += (goal[j] - f[j]) * k;
}
/** How wide he is in the middle of a turn, a part of his width. */
export const widthOf = (f) => .45 + .55 * Math.abs(f.turn * 2 - 1);

// each hair: root, direction, length, width
const HAIR = [[-.2, -.24, -1.5, .22, .06], [-.19, -.32, -1.12, .3, .085], [-.15, -.38, -.78, .25, .07], [-.11, -.41, -.5, .37, .09], [-.05, -.43, -.16, .24, .06], [.01, -.44, .04, .39, .095], [.07, -.43, .34, .27, .07], [.12, -.41, .6, .35, .085], [.16, -.37, .92, .24, .06], [.19, -.31, 1.2, .3, .08], [.2, -.24, 1.55, .19, .055]];

const SINKS = .2; // how much lower his hips are on a slope, for the foot that is further down to reach it

/** The front of his leisure suit: his bare chest with the chain, the jacket's wide lapels and the shirt's collar over them. */
function disco(along, poly, C) {
  const both = (draw) => { for (const d of [-1, 1]) draw((u, v) => along(d * u, v), d < 0 ? 0 : 1); };
  poly(C.skin[1], along(-.1, 1.05), along(0, .5), along(.1, 1.05)); poly(C.skin[0], along(-.1, 1.05), along(0, .5), along(.02, 1.05));
  for (const [u, v] of [[-.03, .82], [.02, .78], [-.005, .69], [.035, .88]]) poly(C.hair[2], along(u, v), along(u + .018, v + .02), along(u + .01, v - .02)); // hair on it
  both((q, i) => { // a notched lapel down to the only button
    poly(C.robe[2], q(.13, 1.07), q(.222, .79), q(.168, .745), q(.19, .69), q(0, .1), q(.012, .2), q(.085, .7)); poly(C.robe[i], q(.12, 1.06), q(.2, .79), q(.148, .75), q(.168, .69), q(.008, .17), q(.085, .7));
  });
  poly(C.gold[1], along(-.018, .13), along(0, .165), along(.018, .13), along(0, .095));
  both((q, i) => { poly(C.vest[1], q(.06, 1.1), q(.135, 1.08), q(.235, .86), q(.12, .83), q(.045, .66)); poly(C.vest[i], q(.07, 1.08), q(.125, 1.06), q(.205, .875), q(.12, .855)); });
  for (const [u, v] of [[-.082, .9], [-.066, .82], [-.044, .755], [-.016, .72], [.016, .72], [.044, .755], [.066, .82], [.082, .9]]) poly(C.gold[u < 0 ? 0 : 1], along(u - .013, v), along(u, v + .03), along(u + .013, v), along(u, v - .03));
  poly(C.gold[1], along(-.032, .655), along(0, .72), along(.032, .655), along(0, .59)); poly(C.gold[0], along(-.032, .655), along(0, .72), along(.004, .655), along(0, .59));
}
/** Paints him, in wellingtons if `boots`, and gives the place of the hand on our right. `kit`: hero.js's own colours, polygon, limb and solver,
 *  and `slope`: how many tiles the floor goes down for each tile to our right. */
export function paintFront(f, h, t, boots, { C, poly, limb, joint, reachFor, THIGH, SHIN, ARM, FORE, slope = 0 }) {
  const end = (a, angle, len) => [a[0] + Math.sin(angle) * len, a[1] + Math.cos(angle) * len];
  const beat = h.bare ? 0 : Math.abs(Math.sin(t * 7)) * .018, hip = [f.hipX, -f.hipY - f.heel * .6 + beat + Math.abs(slope) * SINKS], floor = (x) => x * slope;
  const chest = [hip[0] + Math.sin(f.lean) * .5, hip[1] - Math.cos(f.lean) * .5], neck = [chest[0] + Math.sin(f.lean) * .02, chest[1] - .02 + f.nod];
  const along = (u, v) => [hip[0] + (chest[0] - hip[0]) * v + u * Math.cos(f.lean), hip[1] + (chest[1] - hip[1]) * v + u * Math.sin(f.lean)];

  // an arm, the elbow out, or `straight`
  const arm = (side, x, y, tone, finger, straight = false) => {
    const a = [chest[0] + side * .19, chest[1] + .075], c = [chest[0] + x, chest[1] + y], far = Math.hypot(c[0] - a[0], c[1] - a[1]), one = Math.max(ARM, far - FORE + (straight ? 0 : .01)); // the sleeve hides that the arm grows
    const [upper, fore] = straight ? [Math.atan2(c[0] - a[0], c[1] - a[1]), Math.atan2(c[0] - a[0], c[1] - a[1])] : reachFor(a, c, one, FORE, -side), b = end(a, upper, one), wrist = end(b, fore, FORE), cuff = end(b, fore, FORE * .7), n = [Math.cos(fore), -Math.sin(fore)];
    joint(b, upper, fore, .09, tone); limb(b, wrist, .045, .04, C.skin); limb(a, b, .088, .09, tone); limb(b, cuff, .09, .112, tone); limb(end(b, fore, FORE * .58), cuff, .115, .12, C.cuff ?? C.trim);
    const tip = end(wrist, fore, .085), at = (q, w) => [q[0] + n[0] * w, q[1] + n[1] * w];
    poly(C.skin[1], at(wrist, -.052), at(wrist, .055), at(tip, .042), at(tip, -.04)); poly(C.skin[0], at(wrist, -.052), at(wrist, .015), at(tip, .01), at(tip, -.04));
    if (finger > .4) { limb(tip, end(tip, fore, .13), .021, .016, C.skin); limb(at(wrist, .04 * side), end(at(wrist, .06 * side), fore + side * .9, .075), .02, .015, C.skin); }
    return { tip, fore };
  };
  const away = f.behind > .5, theLeft = () => arm(-1, f.handLX, f.handLY, [C.robe[0], C.robe[1]], 0, away); let left = away ? theLeft() : null;

  // legs: the knees go outwards, the feet are on the floor or on their toes
  for (const side of [-1, 1]) {
    const x = side < 0 ? f.footL : f.footR, a = [hip[0] + side * .095, hip[1] + .01], c = [x, floor(x) - .05 - f.heel], tone = side < 0 ? [(C.leg ?? C.skin)[0], (C.leg ?? C.skin)[1]] : [(C.leg ?? C.skin)[1], (C.leg ?? C.skin)[2]];
    const [th, sh] = reachFor(a, c, THIGH, SHIN, side), b = end(a, th, THIGH), ankle = end(b, sh, SHIN), q = (u, v) => { const at = ankle[0] + u * side; return [at, Math.min(ankle[1] + v + floor(u * side), floor(at))]; };
    joint(b, th, sh, .072, tone); limb(a, b, .1, .076, tone); limb(b, ankle, .07, .046, tone);
    const low = .05 + f.heel;
    if (C.leisure) { // the trousers widen from the knee to the floor, over a shoe with a thick sole
      const foot = low - .035, u = (v) => x + v * side, wide = (v, k) => [u(v), floor(u(v)) + k];
      poly(C.shoe[1], wide(-.07, -.1), wide(.1, -.1), wide(.2, -.055), wide(.2, .0), wide(-.08, .0)); poly(C.shoe[0], wide(0, -.1), wide(.1, -.1), wide(.19, -.055), wide(.0, -.045));
      const n = [Math.cos(th), -Math.sin(th)], knee = (v) => [b[0] + n[0] * v * side, b[1] + n[1] * v * side];
      limb(a, b, .118, .092, tone); joint(b, th, sh, .07, tone);
      poly(tone[1], knee(-.09), knee(.09), [c[0] + side * .165, c[1] + foot - .012], [c[0] - side * .125, c[1] + foot]);
      poly(tone[0], ...(side < 0 ? [knee(.09), knee(0), [c[0] + side * .03, c[1] + foot - .005], [c[0] + side * .165, c[1] + foot - .012]] : [knee(-.09), knee(0), [c[0] + side * .03, c[1] + foot - .005], [c[0] - side * .125, c[1] + foot]]));
      poly(C.leg[2], knee(-.008), knee(.008), [c[0] + side * .034, c[1] + foot - .005], [c[0] + side * .018, c[1] + foot - .005]); // the crease
      continue;
    }
    if (boots) {
      const lit = side < 0 ? C.boot : C.boot.slice(1), top = end(a, th, THIGH * .5);
      joint(b, th, sh, .1, lit); limb(top, b, .118, .1, lit); limb(b, ankle, .1, .08, lit); limb(top, end(a, th, THIGH * .74), .13, .126, C.band);
      poly(lit[1], q(-.085, -.06), q(.085, -.06), q(.15, low - .02), q(-.1, low - .02)); poly(lit[0], q(-.075, -.06), q(.045, -.06), q(.08, low - .02), q(-.07, low - .02));
      poly(C.boot[2], q(-.105, low - .03), q(.155, low - .03), q(.16, low + .005), q(-.11, low + .005));
      continue;
    }
    poly(tone[1], q(-.055, -.02), q(.05, -.02), q(.1, low), q(-.07, low)); poly(tone[0], q(-.04, -.03), q(.035, -.03), q(.06, low), q(-.035, low));
    if (side < 0) { // the slipper with its tuft
      poly(C.slipper[1], q(-.09, low - .035), q(.13, low - .035), q(.135, low + .005), q(-.095, low + .005)); poly(C.slipper[0], q(-.075, low - .02), q(-.05, low - .1), q(.07, low - .1), q(.115, low - .02));
      poly('#ffffff', q(-.03, low - .08), q(-.02, low - .15), q(.03, low - .17), q(.08, low - .13), q(.07, low - .07)); poly('#e6dbe4', q(.03, low - .17), q(.08, low - .13), q(.07, low - .07), q(.03, low - .08));
    } else for (const u of [.0, .03, .06]) poly(tone[1], q(u, low - .03), q(u + .008, low - .03), q(u + .01, low));
  }

  // the robe's skirt, open in the middle over his shorts
  const swing = Math.sin(t * 7) * .02 - f.hipX * .35, hem = (u, v) => { const at = hip[0] + u * (C.suit ? .8 : 1) + swing; return [at, Math.min(hip[1] + v * (C.suit ? .42 : 1), floor(at) - .05)]; }, open = .05 + Math.abs(f.footR - f.footL) * .1;
  poly(C.robe[2], along(-.2, .02), hem(-.31, .33), hem(.31, .33), along(.2, .02));
  const under = C.leisure ? C.leg : C.vest; poly(under[1], along(-.15, .06), hem(-.19, .2), hem(-.02, .21), hem(0, .1), hem(.02, .21), hem(.19, .2), along(.15, .06)); poly(under[0], along(-.15, .06), hem(-.19, .2), hem(-.02, .21), hem(0, .1), along(0, .06));
  poly(C.robe[1], along(-.2, .12), hem(-.34, .37), hem(-open - .06, .4), along(.03, .12)); poly(C.robe[0], along(-.2, .12), hem(-.34, .37), hem(-.22, .39), along(-.1, .12));
  poly(C.robe[2], along(.2, .12), hem(.34, .37), hem(open + .06, .4), along(-.03, .12)); poly(C.robe[1], along(.2, .12), hem(.3, .38), hem(open + .06, .4), along(-.03, .12));
  for (const d of [-1, 1]) { const tone = C.trim[d < 0 ? 0 : 1]; if (!C.suit) poly(tone, hem(d * .34, .37), hem(d * (open + .06), .4), hem(d * (open + .055), .345), hem(d * .32, .315)); if (!C.suit) poly(tone, along(-d * .03, .12), hem(d * (open + .06), .4), hem(d * (open + .11), .385), along(d * .035, .12)); }

  if (C.leisure) for (const d of [-1, 1]) poly('#a99f86', hem(d * .34, .37), hem(d * (open + .06), .4), hem(d * (open + .06), .372), hem(d * .335, .342)); // where the white jacket ends over the white trousers

  // the body: the vest and his chest between the robe's two sides
  poly(C.vest[1], along(-.15, .08), along(-.13, 1), along(.13, 1), along(.15, .08)); poly(C.vest[0], along(-.15, .08), along(-.13, 1), along(.02, .98), along(.03, .08));
  if (!C.suit) { poly(C.skin[1], along(-.1, 1.04), along(0, .74), along(.1, 1.04)); poly(C.skin[0], along(-.1, 1.04), along(0, .74), along(.0, 1.04));
  for (const [u, v] of [[-.02, .9], [.025, .87], [.0, .82]]) poly(C.hair[2], along(u, v), along(u + .018, v + .02), along(u + .01, v - .02)); } // hair on it
  poly(C.robe[1], along(-.2, .05), along(-.225, .55), along(-.24, .96), along(-.09, 1.07), along(-.11, .7), along(-.03, .1)); poly(C.robe[0], along(-.2, .05), along(-.225, .55), along(-.24, .96), along(-.16, 1.02), along(-.16, .5));
  poly(C.robe[2], along(.2, .05), along(.225, .55), along(.24, .96), along(.09, 1.07), along(.11, .7), along(.03, .1)); poly(C.robe[1], along(.16, .5), along(.16, 1.02), along(.09, 1.07), along(.11, .7), along(.03, .1));
  if (C.leisure) disco(along, poly, C); else for (const d of [-1, 1]) poly(C.trim[d < 0 ? 0 : 1], along(d * .13, 1.07), along(d * .06, 1.08), along(d * .075, .7), along(-d * .015, .14), along(d * .05, .1), along(d * .14, .66));
  if (C.leisure) { /* disco() has it all */ } else if (C.suit) { for (const v of [.3, .5]) poly(C.trim[0], along(-.015, v), along(.015, v), along(.015, v + .05), along(-.015, v + .05)); poly('#d8323f', along(-.09, .98), along(0, .93), along(.09, .98), along(.09, .84), along(0, .89), along(-.09, .84)); } else {
  poly(C.trim[1], along(-.215, .1), along(-.22, .23), along(.22, .23), along(.215, .1)); poly(C.trim[0], along(-.215, .1), along(-.22, .23), along(.04, .23), along(.04, .1));
  const knot = along(0, .16); for (const [a, l] of [[swing * 9 - .28, .27], [swing * 7 + .22, .22]]) limb(knot, end(knot, a, l), .022, .034, C.trim);
  poly(C.trim[1], along(-.05, .1), along(-.045, .235), along(.045, .235), along(.05, .1)); }

  obliqueHead(f, h, t, neck, C, poly);

  // the arms over all of it
  left ??= theLeft(); const right = arm(1, f.handRX, f.handRY, [C.robe[1], C.robe[2]], f.point);
  if (f.spread > .4) for (const d of [-.5, -.17, .17, .5]) limb(left.tip, end(left.tip, left.fore + d, .085), .017, .013, C.skin);
  return right.tip;
}

// his face turned to our right, halfway to the side: what is on it goes round the head, the far half narrow. FAR: the first of the hairs that are behind his head then
const ROUND = .222, TURNED = .52, FAR = 8, HEAD = [[-.2, -.38], [-.2, -.2], [-.11, -.06], [.03, .012], [.15, .016], [.196, -.045], [.216, -.14], [.2, -.215], [.216, -.3], [.2, -.4], [.1, -.46], [-.1, -.46]];
const goesRound = (u, sway) => ROUND * Math.sin(Math.min(1.5, Math.asin(Math.max(-1, Math.min(1, u / ROUND))) + TURNED + sway));
/** His head. `aside`: his face is turned to our right and only his eyes are at us; `sway`: how much further it is turned then, in radians. */
export function obliqueHead(f, h, t, neck, C, poly, aside = 0, sway = 0) {
  const lean = f.head + f.lean * .4, cos = Math.cos(lean), sin = Math.sin(lean), at = ([u, v]) => [neck[0] + u * cos - v * sin, neck[1] + u * sin + v * cos], whole = (color, ...pts) => poly(color, ...pts.map(at));
  const turned = ([u, v]) => [aside ? goesRound(u, sway) : u, v], face = (color, ...pts) => whole(color, ...pts.map(turned)); let put = whole;
  const slid = (k) => (color, ...pts) => whole(color, ...pts.map(([u, v]) => [u + sway * k, v])); // what does not lie flat on his face goes along with it
  const spike = ([u, v, angle, length, width], i) => {
    let a = angle, q = [u, v]; const left = [], right = [], middle = [q], tone = i % 2 ? [C.hair[0], C.hair[1]] : [C.hair[1], C.hair[2]];
    h.hair[i].forEach((spring, j) => {
      const w = width * [1, .8, .46][j]; a += spring.a; left.push([q[0] - Math.cos(a) * w, q[1] - Math.sin(a) * w]); right.push([q[0] + Math.cos(a) * w, q[1] + Math.sin(a) * w]);
      const long = length * .86 * [.36, .34, .3][j]; q = [q[0] + Math.sin(a) * long, q[1] - Math.cos(a) * long]; middle.push(q);
    });
    const inner = middle.slice(0, 3).reverse(); put(tone[0], ...left, q, ...inner); put(tone[1], ...right, q, ...inner);
  };
  put(C.skin[2], [-.08, .07], [.08, .07], [.075, -.08], [-.075, -.08]);
  // the hair behind his head, then the head itself
  put(C.hair[2], [-.23, -.13], [-.25, -.34], [-.1, -.49], [.1, -.49], [.25, -.34], [.23, -.13]);
  if (aside) {
    HAIR.forEach((q, i) => { if (i >= FAR) spike(q, i); });
    put(C.skin[1], ...HEAD); put(C.skin[0], ...HEAD.slice(0, 4), [.1, .014], [.15, -.1], [.15, -.2], [.16, -.46], [-.1, -.46]);
    // the back of his head and his ear
    put = slid(.16); put(C.hair[2], [-.23, -.13], [-.25, -.34], [-.1, -.49], [-.07, -.4], [-.11, -.29], [-.15, -.2], [-.16, -.09]); put(C.skin[1], [-.125, -.28], [-.16, -.305], [-.2, -.28], [-.195, -.195], [-.155, -.155], [-.125, -.175]); put('#9d5f4a', [-.137, -.26], [-.163, -.275], [-.18, -.25], [-.165, -.195], [-.145, -.19]);
  } else {
  for (const d of [-1, 1]) { put(C.skin[d < 0 ? 1 : 2], [d * .2, -.29], [d * .265, -.28], [d * .255, -.18], [d * .2, -.155]); put('#9d5f4a', [d * .22, -.26], [d * .245, -.255], [d * .235, -.2], [d * .215, -.195]); }
  put(C.skin[1], [-.21, -.38], [-.215, -.2], [-.15, -.05], [-.06, .015], [.06, .015], [.15, -.05], [.215, -.2], [.21, -.38], [.1, -.46], [-.1, -.46]);
  put(C.skin[0], [-.21, -.38], [-.215, -.2], [-.15, -.05], [-.06, .015], [.03, .015], [.07, -.2], [.05, -.46], [-.1, -.46]); }
  put = face; for (const d of [-1, 1]) put('#f0a184', [d * .1, -.19], [d * .18, -.195], [d * .165, -.13], [d * .11, -.135]); // cheeks
  const jaw = h.mouth * .035;
  put('#b98a74', [-.17, -.11], [-.15, -.045], [-.06, .017 + jaw], [.06, .017 + jaw], [.15, -.045], [.17, -.11], [.07, -.125], [-.07, -.125]); put('#a67a66', [.03, .017 + jaw], [.06, .017 + jaw], [.15, -.045], [.17, -.11], [.07, -.125]);
  for (const [u, v] of [[-.12, -.07], [-.09, -.03], [-.05, -.008], [0, -.012], [.05, -.005], [.09, -.035], [.12, -.075], [-.14, -.095], [.135, -.1]]) put('#7f5847', [u, v], [u + .011, v], [u + .006, v + .012]);
  if (h.bare?.smirk > .5) { put('#5c2528', [-.075, -.075], [.02, -.07], [.1, -.112], [.085, -.07], [.02, -.045], [-.04, -.05]); put('#fff6e6', [-.045, -.072], [.02, -.066], [.082, -.098], [.07, -.075], [.02, -.056]); put('#c98068', [-.05, -.05], [.02, -.043], [.07, -.062], [.03, -.026], [-.02, -.028]); } else {
  put('#5c2528', [-.07, -.09], [.075, -.095], [.06, -.055 + jaw], [-.05, -.052 + jaw]); if (h.mouth > .12) put('#e6d3ae', [-.05, -.088], [.055, -.091], [.05, -.078], [-.045, -.076]); put('#c98068', [-.052, -.054 + jaw], [.062, -.057 + jaw], [.04, -.036 + jaw], [-.03, -.034 + jaw]); }
  // turned, his nose is in front of the far eye, but the glasses sit on it
  const nose = () => {
    const [from, wide] = h.bare ? [.093, .9] : [.112, 1], small = (colour, ...pts) => slid(.2)(colour, ...pts.map(([u, v]) => [from + u * wide, v])); // nearer to the eye when there are no glasses between them
    small('#ffb793', [0, -.272], [.018, -.275], [.034, -.222], [.084, -.19], [.146, -.163], [.13, -.135], [.044, -.128], [.016, -.152]); small('#f08a74', [.084, -.19], [.146, -.163], [.13, -.135], [.044, -.128], [.084, -.16]);
  };
  if (aside) { if (!h.bare) nose(); } else {
  put('#ffb793', [-.025, -.27], [.02, -.27], [.052, -.15], [0, -.128], [-.055, -.15]); put('#f08a74', [-.055, -.15], [0, -.185], [.052, -.15], [0, -.128]); put(C.skin[2], [.02, -.27], [.052, -.15], [.012, -.17]); }
  if (h.bare) { eyes(h.bare, put, C, aside); if (aside) nose(); } else {
  // the sunglasses
  const y = -h.specs; put(C.glass[0], [-.225, -.315 + y], [.225, -.315 + y], [.222, -.285 + y], [-.222, -.285 + y]);
  for (const d of [-1, 1]) {
    put(C.glass[0], [d * .022, -.312 + y], [d * .198, -.318 + y], [d * .19, -.215 + y], [d * .155, -.188 + y], [d * .075, -.186 + y], [d * .035, -.212 + y]);
    put('#39406e', [d * .042, -.298 + y], [d * .18, -.302 + y], [d * .176, -.262 + y], [d * .046, -.254 + y]);
    put(C.glass[1], [d * .11 - .055, -.298 + y], [d * .11 - .008, -.299 + y], [d * .11 - .035, -.208 + y], [d * .11 - .055, -.222 + y]); put('#a9b9f2', [d * .11 + .008, -.3 + y], [d * .11 + .024, -.3 + y], [d * .11 - .004, -.21 + y], [d * .11 - .014, -.21 + y]);
    put(C.hair[2], [d * .03, -.345], [d * .11, -.37], [d * .19, -.35], [d * .185, -.328], [d * .11, -.345], [d * .035, -.322]); // brow
  } }
  put = slid(.1); // the hair's front edge and its spikes, on the same springs as from the side
  put(C.hair[1], [-.235, -.31], [-.22, -.42], [-.1, -.5], [.1, -.5], [.22, -.42], [.235, -.31], [.17, -.385], [.09, -.4], [.02, -.375], [-.05, -.405], [-.13, -.38], [-.18, -.385]);
  HAIR.forEach((q, i) => { if (!aside || i < FAR) spike(q, i); });
}
const NEARER = .88, OUTER = .86; // the size of the nearer eye when he is turned, round its own middle, and how wide its half by the ear is of that
/** His eyes without the glasses: { lid: how far the lids are down, 0..1, wink: the same of the eye on our left alone, the nearer one when he is turned,
 *  brow: how far the brow of the other one is up, 0..1, smirk }. `aside`: he looks at us out of the corners of them. */
function eyes({ lid = 0, wink = 0, brow = 0 }, draw, C, aside = 0) {
  for (const d of [-1, 1]) {
    // the pupil and its glint stay where he looks (`plain`)
    const near = aside && d < 0, sized = (outer) => (near ? (colour, ...at) => draw(colour, ...at.map(([u, v]) => [-.112 + (u + .112) * NEARER * (u < -.112 ? outer : 1), -.245 + (v + .245) * NEARER])) : draw), put = sized(OUTER), plain = sized(1);
    const x = (u) => d * (.112 + u), shut = d < 0 ? Math.max(lid, wink) : lid, top = -.292, low = -.2, edge = top + (low - top) * Math.min(1, shut), up = d > 0 ? brow * (aside ? .006 : .045) : -lid * .012 - wink * .03, look = d * .112 - (aside ? .024 : 0);
    put(C.skin[2], [x(-.07), -.21], [x(.07), -.21], [x(.05), -.172], [x(-.045), -.17]); put('#a8656a', [x(-.055), -.198], [x(.055), -.198], [x(.035), -.182], [x(-.035), -.182]);
    if (shut > .93) { put('#e9a681', [x(-.072), -.27], [x(.072), -.275], [x(.07), -.21], [x(-.07), -.21]); put('#5c2528', [x(-.075), -.232], [x(-.03), -.214], [x(.03), -.214], [x(.078), -.24], [x(.035), -.196], [x(-.035), -.196]); } else {
      put('#fff6e6', [x(-.07), -.25], [x(-.045), top], [x(.045), top], [x(.072), -.255], [x(.05), low], [x(-.05), low]); put('#4a86a8', [look - .034, Math.max(top + .012, edge - .004)], [look + .034, Math.max(top + .012, edge - .004)], [look + .034, low - .006], [look - .034, low - .006]); plain('#1c1a26', [look - .017, top + .028], [look + .017, top + .028], [look + .017, low - .022], [look - .017, low - .022]);
      if (shut > .02) { put('#e9a681', [x(-.076), -.262], [x(-.048), top - .006], [x(.048), top - .006], [x(.078), -.266], [x(.074), edge], [x(-.074), edge]); }
      put('#5c2528', [x(-.078), edge + (shut > .02 ? 0 : .03)], [x(-.045), edge - .008], [x(.045), edge - .008], [x(.082), edge + (shut > .02 ? -.004 : .026)], [x(.045), edge + .008], [x(-.045), edge + .008]);
      plain('#ffffff', [look - .02, Math.max(edge + .01, -.262)], [look - .004, Math.max(edge + .01, -.262)], [look - .004, Math.max(edge + .024, -.246)], [look - .02, Math.max(edge + .024, -.246)]);
    }
    draw(C.hair[2], [d * .03, -.335 - up * .6], [d * .11, -.366 - up], [d * .195, -.345 - up * .9], [d * .19, -.32 - up * .9], [d * .11, -.34 - up], [d * .035, -.312 - up * .6]);
  }
}
