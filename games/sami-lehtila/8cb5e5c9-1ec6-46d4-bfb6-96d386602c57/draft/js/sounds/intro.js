// The sounds of the story before the game (intro.js), laid on its time in scenes.json.
import { drip } from './palette.js';

export default {
  // the phone on the ground under the bush: its motor, low (Sami 31.12.2026), and the leaves and twigs it rattles against. As long as its light is on
  puhelin: { bzzzt: (s) => {
    for (const [from, gain] of [[88, .15], [92, .13], [176, .05]]) s.tone({ from, to: from * .985, time: .42, type: 'sawtooth', gain, rise: .018, even: true });
    for (let i = 0; i < 15; i++) s.noise({ from: i % 2 ? 1250 : 900, to: 700, time: .02, narrow: 1.5, gain: i % 2 ? .1 : .14, wait: i * .0275 });
    s.noise({ from: 800, to: 400, time: .035, narrow: 1, gain: .14, wait: .4 });
  } },
  // the bubble at his nose: a snap of thin film, and its drops
  kupla: { poks: (s) => {
    s.tone({ from: 430, to: 1650, time: .05, gain: .42 }); s.noise({ from: 6200, to: 2300, time: .035, gain: .3 });
    for (const [f, w] of [[980, .07], [1320, .12], [860, .18]]) drip(s, f, .07, w);
  } },
  // he has read it all, and starts: a short note that leaps up to a shrill, sour chord
  viljo: { huomio: (s) => {
    s.noise({ from: 5200, to: 2400, time: .04, gain: .16 }); s.tone({ from: 587, time: .07, type: 'square', gain: .1 }); s.tone({ from: 587, time: .07, type: 'triangle', gain: .25 });
    for (const [from, gain] of [[1175, .2], [1661, .15], [2349, .07]]) { s.tone({ from: from * .94, to: from, time: .05, type: 'triangle', gain, wait: .06, rise: .006, even: true }); s.tone({ from, time: .62, type: 'triangle', gain, wait: .1 }); s.tone({ from: from * 1.004, time: .3, type: 'square', gain: gain * .22, wait: .1 }); }
  } },
};
