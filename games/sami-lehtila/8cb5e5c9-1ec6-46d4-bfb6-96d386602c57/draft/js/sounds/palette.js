// What the rooms make their sounds of. Each is (s, pitch in hertz, gain, wait in seconds, ...): s holds the tools (README.md here).
// Every one varies a little each time, so that what is heard often does not hammer.
import { usualCue } from '../moments.js';

export const some = (a, b) => a + Math.random() * (b - a);
const near = (f) => f * some(.95, 1.05), each = (n, fn) => { for (let i = 0; i < n; i++) fn(i, i / Math.max(1, n - 1)); };
/** Something flies past: air that rises and falls. */
export const whoosh = (s, f, g, w = 0, time = .26) => { const k = near(f); s.noise({ from: k, to: k * 2.2, time: time * .6, narrow: 1.8, gain: g, wait: w, rise: time * .4 }); s.noise({ from: k * 2.2, to: k * .8, time, narrow: 1.8, gain: g * .8, wait: w + time * .4, rise: time * .15 }); };
/** Heavy and soft on a floor. */
export const thud = (s, f, g, w = 0) => { const k = near(f); s.tone({ from: k, to: k * .5, time: .15, gain: g, wait: w }); s.noise({ from: k * 4, to: k * 1.6, time: .08, gain: g * .6, wait: w }); };
/** Wood on wood. */
export const knock = (s, f, g, w = 0) => { const k = near(f); s.tone({ from: k * 1.15, to: k, time: .06, type: 'triangle', gain: g, wait: w }); s.tone({ from: k * 2.7, time: .025, gain: g * .4, wait: w }); s.noise({ from: k * 5, to: k * 3, time: .015, narrow: 1.5, gain: g * .6, wait: w }); };
/** Iron struck: overtones out of tune with each other, the high ones gone first. */
export const clang = (s, f, g, w = 0, time = .4) => { const k = near(f); s.noise({ from: k * 3, time: .03, narrow: 1.3, gain: g * .5, wait: w }); for (const [a, b, c] of [[1, 1, 1], [1.58, .7, .55], [2.37, .45, .4], [3.6, .25, .22]]) s.tone({ from: k * a, time: time * b, type: a === 1 ? 'triangle' : 'sine', gain: g * c, wait: w }); };
/** Glass or a small bell. */
export const ting = (s, f, g, w = 0, time = .5) => { const k = near(f); for (const [a, b, c] of [[1, 1, 1], [2.76, .5, .4], [5.4, .2, .2]]) s.tone({ from: k * a, time: time * b, gain: g * c, wait: w }); };
/** Glass breaking. */
export const crash = (s, g, w = 0) => { s.noise({ from: 3200, to: 1200, time: .14, gain: g, wait: w }); each(8, (i) => ting(s, some(1900, 4600), g * .3 * (1 - i / 9), w + .03 + i * some(.03, .06), .14)); };
/** Jaws or a lid that shuts with a snap. */
export const chomp = (s, f, g, w = 0) => { const k = near(f); s.noise({ from: k * 8, to: k * 3, time: .04, gain: g, wait: w }); s.tone({ from: k * 1.4, to: k * .7, time: .08, type: 'triangle', gain: g, wait: w }); s.tone({ from: k * .6, to: k * .4, time: .1, gain: g * .8, wait: w + .015 }); };
export const chew = (s, f, g, w = 0, n = 3) => each(n, (i) => { s.noise({ from: near(f) * 3, to: f * 1.5, time: .07, narrow: 1.5, gain: g, wait: w + i * .19 }); s.tone({ from: near(f), to: f * .7, time: .06, type: 'triangle', gain: g * .6, wait: w + i * .19 }); });
/** A small animal, n times. */
export const squeak = (s, f, g, w = 0, n = 2) => each(n, (i) => { const k = near(f); s.tone({ from: k * (i % 2 ? 1.1 : .85), to: k * (i % 2 ? .85 : 1.25), time: .07, gain: g, wait: w + i * .095 }); });
/** Wood, rope or leather under strain. */
export const creak = (s, f, g, w = 0, time = .35) => { const n = Math.round(time / .028), up = Math.random() < .5 ? 1 : -1; each(n, (i, k) => s.tone({ from: f * (1 + up * .3 * k) * some(.97, 1.03), time: .032, type: 'sawtooth', gain: g * (.4 + .6 * Math.sin(Math.PI * k)), wait: w + i * .028 })); };
export const pop = (s, f, g, w = 0) => { const k = near(f); s.tone({ from: k, to: k * 3.2, time: .06, gain: g, wait: w }); s.noise({ from: k * 5, to: k * 1.5, time: .05, gain: g * .5, wait: w }); };
export const drip = (s, f, g, w = 0) => { const k = near(f); s.tone({ from: k, to: k * 2, time: .055, gain: g, wait: w }); };
export const splash = (s, g, w = 0, f = 900) => { s.noise({ from: f * 1.6, to: f * .45, time: .24, narrow: .7, gain: g, wait: w }); each(4, () => drip(s, some(350, 800), g * .3, w + some(.05, .32))); };
/** Something wet and thick. */
export const squelch = (s, f, g, w = 0) => { const k = near(f); s.noise({ from: k * 1.2, to: k * 3, time: .11, narrow: 4, gain: g, wait: w }); s.tone({ from: k * .5, to: k, time: .1, gain: g * .6, wait: w }); s.noise({ from: k * 2.4, to: k, time: .08, narrow: 3, gain: g * .7, wait: w + .09 }); };
/** Bubbles that come up. */
export const bubbles = (s, f, g, w = 0, n = 6, gap = .09) => each(n, (i) => drip(s, f * some(.7, 1.5), g * some(.6, 1), w + i * gap * some(.7, 1.3)));
/** Steam, spray or sand; `rise` seconds until it is at its loudest. */
export const hiss = (s, f, g, w = 0, time = .8, rise = .05) => s.noise({ from: near(f), to: f * .75, time, narrow: .7, gain: g, wait: w, rise });
/** A wing, a motor or a fly: f is its beat. */
export const buzz = (s, f, g, w = 0, time = .3, to = f) => { for (const k of [1, 1.03]) s.tone({ from: near(f) * k, to: to * k, time, type: 'sawtooth', gain: g * .5, wait: w, rise: time * .3 }); s.noise({ from: f * 9, to: to * 9, time, narrow: 2, gain: g * .25, wait: w, rise: time * .3 }); };
export const chatter = (s, f, g, w = 0, n = 5, gap = .06) => each(n, (i) => knock(s, f * (i % 2 ? 1.12 : 1), g, w + i * gap));
/** A spring: it swings round its pitch as it dies away. */
export const boing = (s, f, g, w = 0) => { const k = f * some(.8, 1.25); each(9, (i, a) => s.tone({ from: k * (1 + a * .5) * (i % 2 ? 1.16 : .9), to: k * (1 + a * .5) * (i % 2 ? .9 : 1.16), time: .06, type: 'triangle', gain: g * (1 - a * .85), wait: w + i * .042 })); };
export const growl = (s, f, g, w = 0, time = .4) => { const n = Math.round(time / .055); each(n, (i, k) => s.tone({ from: f * (i % 2 ? 1.15 : .95) * some(.95, 1.05), to: f * .85, time: .07, type: 'sawtooth', gain: g * (.5 + .5 * Math.sin(Math.PI * k)), wait: w + i * .055 })); s.noise({ from: f * 5, to: f * 3, time, narrow: 1, gain: g * .5, wait: w, rise: time * .3 }); };
/** Cloth, paper or feathers, n beats. */
export const flutter = (s, f, g, w = 0, n = 4, gap = .075) => each(n, (i) => s.noise({ from: near(f), to: f * .6, time: gap * .9, narrow: 1.1, gain: g * (1 - i / (n * 1.6)), wait: w + i * gap }));
/** A dry scrape along a floor. */
export const scrape = (s, f, g, w = 0, time = .3) => { const n = Math.round(time / .03); each(n, (i, k) => s.noise({ from: near(f) * (1 + k * .2), time: .034, narrow: 3, gain: g * some(.5, 1), wait: w + i * .03 })); };
/** Something round goes over a floor. */
export const rolls = (s, f, g, w = 0, time = .5) => { const n = Math.round(time / .06); each(n, (i, k) => s.tone({ from: near(f) * (i % 2 ? 1.1 : 1), to: f * .8, time: .08, type: 'triangle', gain: g * (1 - k * .6), wait: w + i * .06 })); };
/** Electricity. */
export const zap = (s, g, w = 0, n = 5) => each(n, () => { const at = w + some(0, n * .035); s.noise({ from: some(2600, 5200), time: .02, narrow: 2, gain: g, wait: at }); s.tone({ from: 110, time: .025, type: 'sawtooth', gain: g * .5, wait: at }); });
/** A voice without a mouth: ghosts. */
export const moan = (s, f, g, w = 0, time = .9) => { for (const [k, c] of [[1, 1], [2.01, .35], [3, .15]]) { s.tone({ from: f * k, to: f * k * 1.25, time: time * .5, gain: g * c, wait: w, rise: time * .25 }); s.tone({ from: f * k * 1.25, to: f * k * .8, time: time * .8, gain: g * c, wait: w + time * .35, rise: time * .2 }); } };
/** An alarm clock's hammer between two bells. */
export const alarm = (s, f, g, w = 0, n = 10) => each(n, (i) => ting(s, i % 2 ? f : f * 1.19, g, w + i * .05, .13));

// ---- when: for a hazard's `cue`
/** `name` as its value `key` comes true, such as a warning. */
export const as = (key, name = key) => (now, before) => (now[key] && !before[key] ? name : null);
/** `name` every time the count `key` changes. */
export const count = (key, name = key) => (now, before) => (now[key] !== before[key] ? name : null);
/** The first of these that has something to tell; the usual way (moments.js) last. */
export const either = (...cues) => (now, before) => { for (const c of cues) { const name = c(now, before); if (name) return name; } return usualCue(now, before); };
/** `name` each time `key` goes over the middle of its swing. */
export const swings = (key = 'a', name = 'swing') => (now, before) => (now[key] * before[key] < 0 || (now[key] === 0 && before[key] !== 0) ? name : null);
/** `name` every so many seconds while `when(now)` is true: what goes on without a break is made of breaths that go over into each other. */
export const every = (seconds, name, when = () => true) => (now, before) => { if (!when(now)) return null; now.beat = when(before) ? (before.beat ?? -1) + 1 : 0; return now.beat % Math.round(seconds * 60) ? null : name; };
