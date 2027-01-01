// sewer-junction: two crocodiles in the sludge and two spiders on their threads, when and where, and how they look.
// The spiders look as the one in the cellar corridor
import { spider } from './cellar-corridor.js';
import { eyes, line, place, poly, ring, ballRow } from '../props.js';
import { CEILING } from '../rooms/sewer-junction-plan.js';

const clamp = (k) => Math.max(0, Math.min(1, k)), smooth = (k) => { const c = clamp(k); return c * c * (3 - 2 * c); };
const ringAt = (x, y, n, r, from) => ring(n, r, from).map((v, i) => v + (i % 2 ? y : x));

// ---- the crocodile: drifts with its mouth shut, stops, opens it wide and claps it shut
const GAPE = { open: .55, clap: .12, rest: .45 }, HINGE = [.1, .46], raised = (gape) => .1 + gape * 1.15;
/** What hurts in it: body, bump of the eyes, lower jaw, upper jaw and what is between the two. */
const bodyAt = (x, d, gape) => {
  const a = raised(gape), at = (l, off, b = a) => [x + d * (HINGE[0] + Math.cos(b) * l - Math.sin(b) * off), HINGE[1] + Math.sin(b) * l + Math.cos(b) * off], [mx, mup] = at(.45, 0, a / 2);
  return [{ x: x - d * .48, up: .08, w: 1.5, h: .6 }, { x: x - d * .03, up: .5, w: .56, h: .44 }, { x: x + d * .7, up: .12, w: 1.36, h: .36 }, ...ballRow(at(.1, .1), at(1.12, .08), .2), ...(gape > .3 ? [{ x: mx, up: mup, r: .3 * gape }] : [])];
};
/** from, to: the ends of its way; speed: tiles a second; hold: seconds that its mouth stays open. */
export const gaperAt = ([from, to], speed, hold) => (t) => {
  const { open, clap, rest } = GAPE, swim = (to - from) / speed, half = swim + open + hold + clap + rest, n = Math.floor(t / half), s = t - n * half, d = n % 2 ? -1 : 1;
  if (s < swim) { const x = d > 0 ? from + speed * s : to - speed * s; return { x, up: 0, d, gape: 0, vx: d * speed, parts: bodyAt(x, d, 0) }; }
  const a = s - swim, x = d > 0 ? to : from, gape = a < open ? smooth(a / open) : a < open + hold ? 1 : clamp(1 - (a - open - hold) / clap);
  return { x, up: 0, d, gape, shake: gape === 1 ? 1 : 0, clapped: a > open + hold + clap ? a - open - hold - clap : undefined,
    parts: bodyAt(x, d, gape) };
};

const SKIN = '#3f9a4a', LIT = '#7fd06a', DEEPER = '#1f5a36', BELLY = '#e6dc8c';
/** One jaw to the right from its hinge at 0,0. */
function jaw(g, upper) {
  const k = upper ? -1 : 1;
  for (let i = 0; i < 6; i++) poly(g, '#ffffff', .2 + i * .17, 0, .34 + i * .17, 0, .27 + i * .17, -k * .19);
  poly(g, upper ? DEEPER : '#9c8f4c', -.1, 0, 1.25, 0, 1.3, k * .16, 1, k * .27, 0, k * .4); poly(g, upper ? SKIN : BELLY, -.1, 0, 1.2, 0, 1.22, k * .13, .95, k * .2, 0, k * .3);
  if (upper) poly(g, LIT, .05, -.3, .95, -.2, 1.12, -.27, 1.06, -.34, .9, -.29, .1, -.4);
}
/** A crocodile lying in the sludge, looking to the side d. gape: how open its mouth is, 0..1. */
export function croc(g, h, t) {
  g.save(); g.beginPath(); g.rect(-4, -14, 8, 14); g.clip(); // nothing of it shows under the floor
  if (h.clapped < .4) for (let i = 0; i < 6; i++) { const f = h.clapped / .4, a = -.3 - i * .45; poly(g, '#a9c23a', ...ringAt(h.d * .75 + Math.cos(a) * (.6 + f), -.5 + Math.sin(a) * (.3 + f * .8), 6, .1 * (1 - f), i)); }
  g.translate(Math.sin(t * 55) * .025 * (h.shake ?? 0), Math.sin(t * 3) * .03); g.scale(h.d, 1);
  const s = (k) => Math.sin(t * 7 + k) * .05, gape = h.gape;
  poly(g, DEEPER, -1.3, -.42 + s(0), -.85, -.52, .3, -.66, .45, -.1, -.7, -.1); poly(g, SKIN, -1.3, -.42 + s(0), -.85, -.5, .3, -.62, .35, -.36, -.7, -.3);
  for (let i = 0; i < 6; i++) { const x = -1 + i * .2, y = -.48 - i * .025; poly(g, LIT, x - .1, y, x, y - .19, x + .1, y - .02); }
  g.save(); g.translate(HINGE[0], -HINGE[1]);
  if (gape > .05) { const a = -raised(gape); poly(g, '#8f1f33', 0, -.02, Math.cos(a) * .85, Math.sin(a) * .85, .75, -.05, .85, .05, 0, .12); poly(g, '#ff7f96', .1, .03, .3, -.1 - gape * .08, .7, -.08 + Math.sin(t * 9) * .03, .8, .05); }
  g.save(); g.rotate(.05); jaw(g, false); g.restore(); g.rotate(-raised(gape) - Math.abs(s(2)) * (1 - gape)); jaw(g, true); g.restore();
  // the eyes sit on a bump behind the hinge
  poly(g, DEEPER, -.32, -.58, -.24, -.92, .16, -.92, .26, -.6); poly(g, SKIN, -.26, -.6, -.2, -.88, .02, -.88, .06, -.6);
  g.scale(h.d, 1); place(g, -h.d * .04, -.8, 1.35, () => eyes(g, [0, 0], 1)); g.restore();
}

// ---- the spider that drops down its thread like a yo-yo and climbs back. Up at the ceiling it hurts
// nobody, as a full jump takes his head there
const DROP = { high: 4.1, low: .95, warn: .6, fall: .3, climb: 1.5, r: .48 };
/** x: where its thread hangs; wait: seconds up at the ceiling; hold: seconds down; late: how many seconds behind the clock it is. */
export const yoyoAt = (x, wait, hold, late = 0) => (now) => {
  const { high, low, warn, fall, climb, r } = DROP, t = now - late, round = wait + warn + fall + hold + climb, s = (t % round + round) % round, at = (up, more) => ({ x, up, r, open: 1, ...more });
  if (s < wait) return at(high, { phase: 'hang', open: .6, safe: true });
  if (s < wait + warn) return at(high + .12 * Math.sin((s - wait) / warn * Math.PI), { phase: 'hang', warn: 1, safe: true });
  const a = s - wait - warn; if (a < fall) return at(high - (high - low) * (a / fall) ** 2, { phase: 'drop', vy: 18 });
  const b = a - fall; if (b < hold) return at(low + Math.abs(Math.sin(b * 9)) * .3 * Math.max(0, 1 - b / .7), { phase: 'snap', bite: Math.abs(Math.sin(b * 14)) });
  return at(low + (high - low) * smooth((b - hold) / climb), { phase: 'climb', vy: -2 });
};
/** A spider on its thread, which goes to the ceiling. */
export function hanger(g, h, t) {
  const top = h.up - CEILING; g.save(); line(g, '#ffffff', .045, 0, top, 0, -.3);
  g.beginPath(); g.rect(-3, top, 6, 20); g.clip(); // the look has a longer thread of its own
  spider(g, { ...h, phase: h.phase === 'hang' ? 'drop' : h.phase }, t); g.restore();
}
