// loft: the measures that the furniture and the light share, and what the switches do
export const TV = { x: 1, up: 2.85, w: 4.3, h: 2.45 }, SPEAKER = { x: .45, w: 1.45, h: 2.6 };
export const BED = { x: 8.95, w: 3.65, h: 1.07, soft: 3.2, feet: .92, sink: .1, lying: .03 }, SHELF = { x: 7.95, w: 1.95, up: 4 }, LAVA = SHELF.x + 1.35;
export const BALL = { x: 6.6, up: 7.15, r: .72 };
/** The underside of the slanting ceiling at x. */
export const ceiling = (x) => 11 - 3 * x / 13;
/** The three moods, each with its button's place and its colour. */
export const MOODS = [['normi', 2.95, '#ffc24a'], ['chill', 3.7, '#5b8cff'], ['disco', 4.45, '#ff4fb0']];
/** The last button of the row, which works in the disco only: the dance, and the tape it draws across the passage's opening. */
export const DANCE = { name: 'tanssi', x: 5.2, color: '#ffd21f' }, TAPE = { x: 5.72, w: 1.76, takes: .45 };
export const REACH = 2.1, BALL_SWITCH = 8.4, FADE = .6; // REACH: the height of the switches; FADE: seconds from one mood to the next

const START = { mood: 'normi', from: 'normi', at: -9, ball: false, ballAt: -9, turned: 0, dance: false, danceAt: -9, asked: 0, ask: null, done: 0, hit: false, next: 0 };
/** How far the ball has turned, in radians. Only its own switch starts and stops it: the moods change the colours and never the
 *  speed, for a speed that changes would throw all that turns to another place. */
export const ballTurn = (state = START, t) => state.turned + (state.ball ? Math.max(0, t - state.ballAt) * .9 : 0);
// The dance is asked for in series of four, each key with its move, to be done at his own pace. None begins with up, which his buttons need
const SERIES = [
  [['down', 'alive'], ['up', 'alive'], ['down', 'alive'], ['up', 'alive']], [['jump', 'split'], ['right', 'eyes'], ['left', 'eyes'], ['up', 'hat']], [['right', 'eyes'], ['left', 'eyes'], ['up', 'hat'], ['jump', 'split']],
  [['down', 'alive'], ['up', 'alive'], ['right', 'eyes'], ['jump', 'split']], [['left', 'eyes'], ['right', 'eyes'], ['jump', 'split'], ['up', 'hat']],
];
const WAITS = 6, SOON = .5, LATER = 2; // seconds a series waits for the next key, and until the next series after one done or one left undone
const seriesOf = (n) => SERIES[n % SERIES.length];
/** The dance goes on until its button is pressed again, the mood changes or he is gone, so that the tape never locks him in. */
function danced(was, him, t) {
  const over = him.press === DANCE.name || was.mood !== 'disco' || him.behind || him.x < 0 || him.x > 13, { ask } = was;
  if (!was.dance) return him.press === DANCE.name && was.mood === 'disco' ? { ...was, dance: true, danceAt: t, ask: null, done: 0, next: t + SOON } : was;
  if (over) return { ...was, dance: false, danceAt: t, ask: null };
  if (!ask) return t < was.next ? was : { ...was, done: 0, hit: false, ask: { keys: seriesOf(was.asked).map(([key]) => key), move: seriesOf(was.asked)[0][1], from: t, until: t + WAITS, time: .8 } };
  const now = him.dance;
  if (!now) return was.done || t >= ask.until ? { ...was, ask: null, asked: was.asked + 1, next: t + (was.hit ? SOON : LATER) } : was;
  if (now.done === was.done) return was;
  // the same ask goes on with him through the series (dance.js): each key gets its own move, and time anew
  Object.assign(ask, { move: seriesOf(was.asked)[now.done]?.[1] ?? ask.move, until: t + WAITS });
  return { ...was, done: now.done, hit: now.hit };
}
/** How far the tape is across the opening, 0..1. */
export const taped = (state = START, t) => { const k = Math.max(0, Math.min(1, (t - state.danceAt) / TAPE.takes)); return state.dance ? k : state.danceAt < 0 ? 0 : 1 - k; };
/** Remembers what the switches were last set to, and when. */
export const switched = (was, him, t) => danced(pressed(was, him, t), him, t);
const pressed = (was = START, him, t) => {
  if (him.press === 'diskopallo') return { ...was, ball: !was.ball, ballAt: t, turned: ballTurn(was, t) };
  return MOODS.some(([name]) => name === him.press) && him.press !== was.mood ? { ...was, mood: him.press, from: was.mood, at: t } : was;
};
const part = (t, at) => (t < at ? 1 : Math.min(1, (t - at) / FADE));
/** How much of each mood there is in the room, 0..1, and of the ball's light. */
export function mix(state = START, t) {
  const k = part(t, state.at), b = part(t, state.ballAt), of = (name) => (state.mood === name ? k : 0) + (state.from === name ? 1 - k : 0);
  return { mood: state.mood, normi: of('normi'), chill: of('chill'), disco: of('disco'), ball: state.ball ? b : state.ballAt < 0 ? 0 : 1 - b };
}
// The bed: `soft` is how wide the water is, `feet` the height he stands at, a little within it, and `sink` how far it gives, or `lying` when he lies spread over it.
export const NEON = { x: 3.4, up: 6.7 }; // the beer mug, which the light of the moods draws again to keep it bright
// The shelf is too high for a jump from the bed: one gets to it from the top of the television
/** Notices where he is on the waterbed: `hit` is when he landed and `x` the place, which goes along with him. `laid`: when he lay down or got up. */
export const splash = (was, him, t) => {
  const on = him.x > BED.x - .3 && him.x < BED.x + BED.w + .3 && Math.abs(him.up - BED.feet) < .02, x = him.x - BED.x;
  if (!on) return was?.on ? { ...was, on, lying: false } : was;
  const lying = !!him.lying, laid = was?.lying === lying ? was.laid : t;
  return !was?.on ? { on, hit: t, x, lying: false, laid: -9 } : was.x === x && was.lying === lying ? was : { ...was, x, lying, laid };
};
