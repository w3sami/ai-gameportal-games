// cellar hall: what moves there, when and where, and how it looks
import { along, pendulum } from '../motion.js';
import { THINGS_GREY, eyes, greyed, line, place, poly, rect, shade } from '../props.js';
import { ARCH, BRASS, IRON, KENNEL, LANTERN, LEFT, NOOK, STEEL, blob, bone, clamp, mix, smooth } from '../rooms/cellar-hall-plan.js';

const TAU = Math.PI * 2, HOME = KENNEL.mid;
// ---- the watchdog. It sleeps in its kennel until he is near, and when he comes down
// to the floor between the signs, `near` tiles from the kennel, it runs at him, past the
// sign and all the way to the painted line. On the right
// that is where the chain ends: it throws the dog on its back, and there it lies for
// `daze` seconds. On the left the chain is slack and the dog skids to a halt. Then it runs
// again if he is on the floor inside, else it trots home. The run hurts, and so does
// the dog at home while it is awake, as it guards what is in the kennel. The mind: `mode`,
// when it began (`at`), where the dog was then (`x`) and which way it faces (`side`).
const LOW = 1.9, SEEN = 4.5; // heights: the floor, and what it looks up at
const GROWL = .45, TELL = .3, TROT = 3.2, YANK = .4, THROWN = .9, CALM = 1.5, SKID = .3, HALT = .7;
const endOf = (side, long) => (side < 0 ? LEFT : HOME + long);
const watchdog = ({ long, near: zone, speed, daze }) => (mind, him, t) => {
  const near = him.up > -.5 && him.up < SEEN && him.x > 1.4 && him.x < HOME + long + 3.5, close = near && !him.hidden && him.up < LOW && Math.abs(him.x - HOME) < zone;
  const go = (mode, x, side) => ({ mode, at: t, x, side }), since = mind ? t - mind.at : 0;
  const toward = (x) => (him.x < x ? -1 : 1);
  if (!mind) return near ? go('awake', HOME, toward(HOME)) : undefined;
  const { mode, x, side } = mind, end = endOf(side, long);
  if (mode === 'awake') {
    if (close && since > GROWL) return go('tell', HOME, toward(HOME));
    if (near) return side === toward(HOME) ? mind : { ...mind, side: -side };
    return since > CALM ? undefined : mind;
  }
  if (mode === 'tell') return since < TELL ? mind : go('charge', x, side);
  if (mode === 'charge') return since * speed < (end - x) * side ? mind : go(side < 0 ? 'skid' : 'daze', end, side);
  if (mode === 'skid') return since < HALT ? mind : close ? go('tell', end, toward(end)) : go('back', end, 1);
  if (mode === 'daze') {
    if (since < daze) return mind;
    const lies = end - side * THROWN;
    return close ? go('tell', lies, toward(lies)) : go('back', lies, Math.sign(HOME - lies));
  }
  // trotting home
  const now = x + side * TROT * since;
  if ((HOME - now) * side <= 0) return go('awake', HOME, toward(HOME));
  return close ? go('tell', now, toward(now)) : mind;
};
// ---- the bone behind the wall. Whoever turns left in the gate's opening is behind the
// wall, where the dog neither sees nor reaches him, and takes the bone. Near the dog he
// throws it, and from then on the dog is a friend, until his life ends. The mind of both:
// `dog` as above and `since` when that began, `inside` he came in by the opening, `nook`
// when he went behind the wall and `shut` when he came out, `bone` when he took it, `him`
// where he carries it, `fed` the throw: when, from where, and where the dog then was.
const HIDES = 2, REACH = 7, FLIES = .5, GNAW = 1.5;
export const keeper = (how) => {
  const bite = watchdog(how), place = dogAt(how);
  return (mind, him, t) => {
    const was = mind ?? {}, low = him.up > -.5 && him.up < HIDES, opening = low && him.x > NOOK.to && him.x < NOOK.to + ARCH.open;
    const behind = !!was.inside && !opening && low && him.x > NOOK.x && him.x <= NOOK.to, now = { ...was };
    now.inside = opening || behind || undefined;
    now.nook = behind ? was.nook ?? t : undefined;
    now.shut = behind ? undefined : was.nook !== undefined ? t : was.shut;
    if (behind && was.bone === undefined && Math.abs(him.x - NOOK.bone) < .6) now.bone = t;
    if (!was.fed) {
      now.dog = bite(was.dog, { ...him, hidden: behind }, t); now.since = now.dog?.at;
      now.him = now.bone === undefined ? undefined : { x: him.x, up: him.up };
      const x = place(t, mind).x;
      if (was.bone !== undefined && !behind && him.up < SEEN && Math.abs(him.x - x) < REACH) Object.assign(now, { him: undefined, fed: { at: t, x, side: him.x < x ? -1 : 1, from: [him.x, him.up + 1.9] } });
    }
    if (Object.keys(now).every((k) => now[k] === was[k])) return mind;
    return now;
  };
};
export const dogAt = ({ long, speed, daze }) => (t, all) => {
  if (all?.fed) return friendAt(t, all, long);
  const mind = all?.dog;
  const s = mind ? t - mind.at : 0, side = mind?.side ?? 1, mode = mind?.mode ?? 'asleep', end = endOf(side, long);
  const put = (x, more) => ({ x, x0: x, up: 0, w: 1.9, h: 1.15, phase: mode, side, since: s, long, safe: true, awake: 1, taut: 0, carried: all?.him, behind: all?.nook !== undefined, ...more, ...(all?.nook !== undefined && { safe: true }) });
  if (mode === 'asleep') return put(HOME, { awake: 0 });
  if (mode === 'awake') return put(HOME, { awake: clamp(s / .25), safe: s < GROWL });
  if (mode === 'tell') return put(mind.x, { safe: mind.x !== HOME });
  if (mode === 'charge') return put(mind.x + side * Math.min(speed * s, (end - mind.x) * side), { safe: false, vx: side * speed, taut: smooth((Math.abs(mind.x + side * speed * s - HOME) / long - .6) / .4) });
  if (mode === 'skid') return put(end - side * .35 * (1 - smooth(s / SKID)));
  if (mode === 'daze') return put(end - side * THROWN * smooth(s / YANK), { taut: 1 - clamp((s - .08) / .2), left: daze - s });
  return put(mind.x + side * TROT * s);
};
/** The dog once it has been thrown the bone: it catches it, gnaws it and trots home with it. */
function friendAt(t, { fed, nook }, long) {
  const s = t - fed.at, home = fed.x < HOME ? 1 : -1, way = Math.abs(HOME - fed.x), gone = Math.max(0, s - FLIES - GNAW) * TROT, going = gone > 0 && gone < way;
  const x = fed.x + home * Math.min(way, gone);
  return { x, x0: x, up: 0, w: 1.9, h: 1.15, phase: going ? 'back' : gone ? 'friend' : 'catch', side: gone && way > .1 ? home : fed.side, since: s, long, safe: true, awake: 1, taut: 0, happy: true, behind: nook !== undefined, toss: s < FLIES ? { k: s / FLIES, from: fed.from } : null, fed: s >= FLIES };
}
/** The chain from its ring to the collar: it hangs and lies on the floor, or is a straight line. */
function chain(g, s, t, x1, y1) {
  const x0 = HOME, y0 = -.28, straight = Math.hypot(x1 - x0, y1 - y0), sag = Math.sqrt(Math.max(0, (s.long + 1) ** 2 - straight ** 2)) * .45 * (1 - s.taut);
  const n = Math.max(4, Math.round((straight + sag * .7) / .2)), shake = s.taut * Math.sin(t * 90) * .05;
  const at = (k) => [mix(x0, x1, k), Math.min(-.06, mix(y0, y1, k) + 4 * k * (1 - k) * sag + shake * Math.sin(k * Math.PI))];
  for (let i = 0; i < n; i++) {
    const [x, y] = at((i + .5) / n), [a, b] = at(i / n), [u, v] = at((i + 1) / n), turn = Math.atan2(v - b, u - a);
    place(g, x, y, 1, () => {
      if (i % 2) { rect(g, '#2b3239', -.13, -.045, .26, .09); rect(g, s.taut > .5 ? '#ffffff' : STEEL, -.12, -.04, .24, .045); }
      else { line(g, '#2b3239', .1, -.11, -.06, .11, -.06, .13, 0, .11, .06, -.11, .06, -.13, 0, -.11, -.06); line(g, s.taut > .5 ? '#ffffff' : STEEL, .05, -.11, -.06, .11, -.06, .13, 0, .11, .06, -.11, .06, -.13, 0, -.11, -.06); }
    }, turn);
  }
  blob(g, '#2b3239', x0, y0, .17, 8); blob(g, BRASS, x0, y0, .12, 8);
}
const FUR = '#5561c9', DEEP = '#363d8f', LIT = '#8b97f2', CREAM = '#ffe3b8';
/** A leg from the hip x, y; `a` swings it, `k` folds it. */
const leg = (g, c, x, y, a, k = 0) => {
  const kx = x + Math.sin(a) * .3, ky = y + Math.cos(a) * .3 * (1 - k * .5), fx = kx + Math.sin(a * .4) * .25, fy = Math.min(0, ky + .34 * (1 - k * .6));
  line(g, c, .25, x, y, kx, ky, fx, fy - .08); poly(g, CREAM, fx - .15, fy, fx - .13, fy - .16, fx + .12, fy - .16, fx + .22, fy - .06, fx + .22, fy);
};
/** The dog facing right, its feet at 0,0. */
function hound(g, s, t) {
  const run = s.phase === 'charge', walk = s.phase === 'back', down = s.phase === 'asleep' ? 1 : s.phase === 'awake' ? 1 - s.awake * .75 : s.phase === 'tell' ? .5 : s.phase === 'skid' ? .35 : s.phase === 'friend' ? 1 : s.phase === 'catch' ? .3 : 0;
  const w = run ? t * 24 : t * 11, swing = run ? .95 : walk ? .45 : 0, dazed = s.phase === 'daze';
  const y = down * .42 - (run ? Math.abs(Math.sin(w / 2)) * .14 : 0) + (s.phase === 'asleep' ? Math.sin(t * 1.8) * .025 : 0);
  const legs = (c, d) => { leg(g, c, -.6 + d, -.62 + y, dazed ? Math.sin(t * 5 + d * 9) * .3 : Math.sin(w + d * 7) * swing - down * .5, down); leg(g, c, .42 + d, -.6 + y, dazed ? Math.sin(t * 5 + 2 + d * 9) * .3 : Math.sin(w + 2.4 + d * 7) * swing + down * .6, down); };
  g.lineJoin = 'round';
  legs(DEEP, .16);
  // tail, body, chest
  const wag = Math.sin(t * (run ? 30 : s.happy ? 22 : 6)) * (s.phase === 'asleep' ? .02 : s.happy ? .2 : .1);
  poly(g, DEEP, -.85, -.95 + y, -1.12, -1.3 + wag + y, -1.02, -1.36 + wag + y, -.7, -1.08 + y);
  poly(g, DEEP, -.95, -.8 + y, -.8, -1.1 + y, -.2, -1.18 + y, .5, -1.25 + y, .8, -.95 + y, .7, -.5 + y, .3, -.36 + y, -.3, -.5 + y, -.75, -.42 + y);
  poly(g, FUR, -.95, -.8 + y, -.8, -1.1 + y, -.2, -1.18 + y, .5, -1.25 + y, .7, -.95 + y, .1, -.66 + y, -.6, -.62 + y);
  poly(g, LIT, -.8, -1.1 + y, -.2, -1.18 + y, .5, -1.25 + y, .3, -1.08 + y, -.4, -1.0 + y);
  poly(g, CREAM, .72, -.9 + y, .74, -.52 + y, .4, -.36 + y, .42, -.62 + y);
  legs(FUR, -.1);
  // the head: a heavy jaw full of teeth. 0,0 is its middle
  const bark = run ? .5 + .5 * Math.sin(t * 26) : s.phase === 'tell' ? .3 : dazed ? .55 : s.phase === 'awake' ? .3 * Math.max(0, Math.sin(t * 9)) : s.phase === 'skid' ? .4 + .4 * Math.sin(t * 22) : s.toss ? .6 : s.fed ? .18 + .1 * Math.sin(t * 9) : 0, shake = s.phase === 'tell' ? Math.sin(t * 70) * .025 : 0;
  place(g, .72 + shake, -1.12 + y + down * .12, 1, () => {
    poly(g, DEEP, -.36, -.3, -.5, -.02, -.44, .2, -.26, .08);
    // lower jaw, mouth, tongue
    place(g, -.05, .12, 1, () => { poly(g, '#c98f5c', -.05, 0, .52, .04, .5, .24, .2, .34, -.1, .24); poly(g, '#ffffff', .42, .05, .47, -.13, .53, .06); poly(g, '#ffffff', .22, .04, .27, -.08, .32, .04); if (bark > .2) poly(g, '#ff5f86', .02, .02, .4, .03, .46, .16, .3, .14); }, bark * .5);
    if (bark > .1) poly(g, '#5a1022', -.08, .02, .44, .06, .36, .1 + bark * .2, 0, .16);
    poly(g, FUR, -.42, -.12, -.3, -.42, .06, -.48, .24, -.24, .16, .16, -.22, .24); poly(g, LIT, -.3, -.42, .06, -.48, .14, -.34, -.24, -.26);
    poly(g, CREAM, .06, -.2, .3, -.24, .58, -.14, .6, .06, .44, .16, .02, .16); poly(g, '#fff4dc', .3, -.24, .58, -.14, .4, -.08, .1, -.1);
    poly(g, '#1d1420', .46, -.24, .64, -.2, .64, -.06, .5, -.08);
    for (const x of [.14, .32, .48]) poly(g, '#ffffff', x - .05, .14, x + .05, .14, x, .27);
    const flop = run ? -.25 : 0; poly(g, DEEP, -.28, -.42, -.02, -.46, -.12 + flop, -.12 + flop * .6, -.3 + flop, -.04 + flop * .6, -.36, -.2);
    if (s.fed) place(g, .42, .16, 1.3, () => bone(g, '#fff4dc'), .15);
    // the collar with its spikes
    poly(g, '#c9202f', -.44, -.06, -.28, .3, -.12, .3, -.3, -.12); for (const [x, v] of [[-.44, .02], [-.38, .16], [-.31, .3]]) poly(g, '#ffd24a', x, v - .05, x - .16, v + .05, x + .05, v + .07);
    if (dazed) for (const d of [-.07, .15]) { blob(g, '#fff', d + .04, -.26, .1, 8); line(g, '#1a1018', .035, d - .02, -.32, d + .1, -.2); line(g, '#1a1018', .035, d + .1, -.32, d - .02, -.2); }
    else if (s.happy) for (const d of [-.02, .19]) line(g, '#1a1018', .045, d - .08, -.22, d, -.31, d + .08, -.22);
    else if (s.phase === 'asleep') for (const d of [-.02, .17]) line(g, '#1a1018', .035, d - .07, -.26, d, -.22, d + .07, -.26);
    else place(g, .08, -.27, 1.05, () => eyes(g, [0, 0], s.awake));
  }, (run ? -.08 : 0) + down * .16);
}
export function dog(g, s, t) {
  const { side, since, x0 } = s, dazed = s.phase === 'daze';
  // thrown over by the chain, and up again when the time is out
  const over = dazed ? smooth(since / YANK) * smooth(s.left / .3) : 0, hop = dazed && since < YANK ? Math.sin(since / YANK * Math.PI) * .9 : 0;
  // in the room's own tiles, as the chain is fixed by the kennel
  g.translate(-x0, 0);
  g.save(); if (s.behind && x0 > 11.5) g.globalAlpha *= .4; // he is behind the wall, on the far side of the dog
  greyed(THINGS_GREY * (1 - s.awake), () => {
    place(g, x0, -hop - over * .25, 1, () => hound(g, s, t), -side * over * 2.95, side, .6);
    chain(g, s, t, x0 + side * mix(.42, -.42, over), mix(-.9, -.5, over) - hop);
  });
  g.restore();
  if (s.carried) place(g, s.carried.x, -s.carried.up - 1.95 - Math.sin(t * 5) * .05, 1.5, () => bone(g, '#fff4dc'), -.35);
  if (s.toss) { const { k, from } = s.toss; place(g, mix(from[0], x0 + side * 1, k), -mix(from[1], 1.1, k) - Math.sin(k * Math.PI) * 1.2, 1.4, () => bone(g, '#fff4dc'), k * TAU * 1.5); }
  if (s.fed) for (let i = 0; i < 3; i++) { const k = (t * .45 + i / 3) % 1, r = .1 + k * .08, x = x0 + side * .5 + (i - 1) * .4, y = -1.75 - k * .9; g.save(); g.globalAlpha *= Math.sin(k * Math.PI); poly(g, '#ff5f86', x, y + r, x - r, y, x - r * .9, y - r * .6, x - r * .4, y - r * .8, x, y - r * .3, x + r * .4, y - r * .8, x + r * .9, y - r * .6, x + r, y); g.restore(); }
  if (s.phase === 'asleep') for (let i = 0; i < 3; i++) { const k = (t * .4 + i / 3) % 1, x = x0 + 1 + k * .5 + Math.sin(k * 6) * .1, y = -1.1 - k * 1.1, r = .07 + k * .09; g.save(); g.globalAlpha *= Math.sin(k * Math.PI); line(g, '#e8edf2', .045, x - r, y - r, x + r, y - r, x - r, y + r, x + r, y + r); g.restore(); }
  // stars round its head
  if (over > .6) for (let i = 0; i < 4; i++) { const a = t * 5 + i * TAU / 4, x = x0 - side * .85 + Math.cos(a) * .6, y = -.95 + Math.sin(a) * .16; poly(g, '#ffd24a', ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap((k) => { const r = k % 2 ? .06 : .14, b = k * TAU / 10 - TAU / 4; return [x + Math.cos(b) * r, y + Math.sin(b) * r]; })); }
  // dust under its feet, and where the chain stopped it
  if (s.phase === 'charge' || (s.phase === 'skid' && since < SKID)) for (let i = 0; i < 4; i++) { const k = (t * 4 + i / 4) % 1; g.save(); g.globalAlpha *= .6 * (1 - k); blob(g, '#d8ccb4', x0 - side * (.9 + k * .9), -.1 - k * .3, .1 + k * .14, 7); g.restore(); }
  if (dazed && since < .3) for (let i = 0; i < 7; i++) { const a = -Math.PI * (i + .5) / 7, k = since / .3, x = HOME + side * (s.long + .4), y = -.9; line(g, '#ffe37a', .07 * (1 - k) + .01, x + Math.cos(a) * (.3 + k * .5), y + Math.sin(a) * (.3 + k * .5), x + Math.cos(a) * (.5 + k * .9), y + Math.sin(a) * (.5 + k * .9)); }
}

// ---- the iron gate: hangs open, rattles, drops, stands a moment and is wound up again
const RATTLE = .7, DROP = .16, STANDS = .5, WIND = 1.3, HANGS = 2.75; // HANGS: how high its points are when it is open
// Only the row of points hurts, the bars do not.
/** open: the seconds it stays up, the rattle included. */
export const gateAt = (open) => (t) => {
  const at = t % (open + DROP + STANDS + WIND), s = at - open;
  const phase = s < 0 ? (at > open - RATTLE ? 'warn' : 'open') : s < DROP ? 'drop' : s < DROP + STANDS ? 'down' : 'wind';
  const f = (s - DROP - STANDS) / WIND, notch = Math.floor(f * 8), low = s < 0 ? HANGS : s < DROP ? HANGS * (1 - (s / DROP) ** 2) : s < DROP + STANDS ? 0 : HANGS * Math.min(1, (notch + smooth((f * 8 - notch) * 2)) / 8);
  return { x: ARCH.mid, up: low, low, w: 1.6, h: .45, phase, since: s, shake: phase === 'warn' ? clamp((at - open + RATTLE) / .3) : 0, safe: s < 0, vy: phase === 'drop' ? 20 : 0 };
};
export function gate(g, s, t) {
  // 0,0 is at its points; what is over the opening is inside the arch
  const w = ARCH.open / 2;
  g.save(); g.beginPath(); g.rect(-w, -ARCH.high + s.low, w * 2, ARCH.high + .3); g.clip();
  g.translate(Math.sin(t * 66) * .035 * s.shake, Math.sin(t * 51) * .05 * s.shake);
  greyed(s.phase === 'open' ? .4 : 0, () => {
    for (let i = 0; i < 5; i++) { const x = -.66 + i * .33; rect(g, '#232a31', x - .075, -3.3, .15, 3.05); rect(g, '#6f8496', x - .055, -3.3, .06, 3.05); poly(g, '#232a31', x - .13, -.32, x + .13, -.32, x, 0); poly(g, '#ff6a3a', x - .08, -.29, x + .02, -.29, x, -.04); }
    for (const y of [-.5, -1.35, -2.2, -3.05]) { rect(g, '#232a31', -w, y - .1, w * 2, .2); rect(g, '#8ba0b2', -w, y - .08, w * 2, .07); for (let i = 0; i < 5; i++) blob(g, BRASS, -.66 + i * .33, y, .05, 6); }
    // two angry eyes on a plate in the middle
    rect(g, '#232a31', -.42, -1.72, .84, .72); rect(g, '#c9402f', -.37, -1.67, .74, .62); poly(g, '#ef6a4a', -.37, -1.67, .37, -1.67, -.37, -1.2);
    place(g, 0, -1.32, 1.5, () => eyes(g, [0, 0], s.phase === 'open' ? 0 : 1));
    if (s.phase === 'open') for (const x of [-.15, .15]) line(g, '#232a31', .04, x - .1, -1.32, x + .1, -1.32);
  });
  g.restore();
  const hit = s.since - DROP;
  if (hit > 0 && hit < .4) { const k = hit / .4; for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { g.save(); g.globalAlpha *= .8 * (1 - k); blob(g, '#d8ccb4', d * (.5 + k * (.5 + i * .3)), -.12 - k * i * .18, .14 + k * .16, 7); g.restore(); } }
}

// ---- the lantern, which swings on its chain through the gap between the pipes
export const lanternAt = (t) => ({ ...pendulum(t, { ...LANTERN, reach: .78, period: 3.6 }), r: .5 });
export function lantern(g, s, t) {
  g.rotate(-s.a);
  for (let y = -LANTERN.long, i = 0; y < -.62; y += .19, i++) { if (i % 2) rect(g, IRON, -.03, y, .06, .2); else { line(g, '#2b3239', .09, -.06, y, .06, y, .06, y + .19, -.06, y + .19, -.06, y); line(g, STEEL, .04, -.06, y, .06, y, .06, y + .19, -.06, y + .19, -.06, y); } }
  blob(g, '#ffb03a30', 0, 0, .95 + Math.sin(t * 9) * .04, 12); blob(g, '#ffd86a30', 0, 0, .7, 12);
  line(g, '#2b3239', .07, -.2, -.42, -.12, -.64, .12, -.64, .2, -.42);
  poly(g, '#8f2a1e', -.42, -.3, -.2, -.52, .2, -.52, .42, -.3); poly(g, '#e2492f', -.42, -.3, -.2, -.52, .04, -.52, -.02, -.3);
  poly(g, '#ffcf55', -.34, -.3, .34, -.3, .28, .34, -.28, .34); const f = (k) => Math.sin(t * 13 + k) * .04;
  poly(g, '#ff7a26', -.24, .34, -.26 + f(1), 0, -.1, -.1 + f(2), 0 + f(3), -.28, .12, -.08 + f(4), .25 + f(5), .02, .24, .34);
  for (const d of [-1, 1]) poly(g, '#7a241a', d * .4, -.3, d * .3, -.3, d * .24, .34, d * .34, .34);
  poly(g, '#8f2a1e', -.38, .32, .38, .32, .3, .5, -.3, .5); poly(g, '#e2492f', -.38, .32, 0, .32, -.04, .5, -.3, .5);
  place(g, 0, .08, 1.5, () => eyes(g, [0, 0], 1));
}

// ---- the dog's flea, as big as it feels to the dog
export const FLEA = {
  w: .8, h: .7, eyes: [.14, -.46],
  draw(g, color, fly, t) {
    const dark = shade(color, -.45), kick = fly > .5 ? 1 : 0, twitch = Math.sin(t * 3) * .02;
    for (const [x, far] of [[-.18, 0], [-.04, .1]]) line(g, dark, .07, x, -.24, x - .24, -.62 + kick * .42, x - .34 - kick * .22, -.03 + kick * .12);
    for (const x of [.1, .24]) line(g, dark, .055, x, -.2, x + .12, -.12, x + .08 - kick * .14, 0);
    poly(g, dark, -.4, -.3, -.3, -.58, -.02, -.7, .24, -.62, .36, -.4, .26, -.18, -.12, -.12);
    poly(g, color, -.4, -.3, -.3, -.58, -.02, -.7, .24, -.62, .3, -.42, 0, -.28); poly(g, shade(color, .35), -.3, -.58, -.02, -.7, .1, -.66, -.16, -.5);
    for (const x of [-.22, -.08]) line(g, dark, .035, x - .02, -.62, x + .06, -.42, x + .02, -.18);
    poly(g, '#ffe3b8', .3, -.3, .42, -.24, .4, -.04, .34, -.2); line(g, dark, .035, .16, -.62, .26, -.82 + twitch, .38, -.84 + twitch);
  },
};
