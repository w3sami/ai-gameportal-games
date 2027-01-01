// The pantry.
import { as, bubbles, clang, creak, either, growl, hiss, rolls, splash, whoosh } from './palette.js';
export default {
  'lentävä korkki': { live: (s) => { s.tone({ from: 260, to: 900, time: .07, gain: .5 }); s.noise({ from: 1200, to: 300, time: .09, gain: .5 }); s.noise({ from: 6000, to: 2500, time: .6, gain: .16, wait: .05 }); } },
  'viritetty hiirenloukku': { cue: (now, before) => (now.bar > before.bar && !before.bar ? 'snap' : null), snap: (s) => { s.noise({ from: 2400, to: 900, time: .05, gain: .6 }); s.tone({ from: 1900, to: 1500, time: .12, type: 'square', gain: .08, wait: .02 }); } },

  'vierivä säilykepurkki': { cue: either(as('sunk')), live: (s) => { clang(s, 420, .12, 0, .12); rolls(s, 230, .14, .04, .7); }, turn: (s) => { clang(s, 380, .14, 0, .14); rolls(s, 220, .1, .05, .4); }, rest: (s) => { clang(s, 300, .16, 0, .2); splash(s, .16, .03); } },
  'heiluva kinkku': { turn: (s) => creak(s, 130, .045, 0, .3), pass: (s) => whoosh(s, 230, .16) },
  'poksahtava pullo': { cue: (now, before) => (now.k > 0 && now.stage !== 'fly' && now.stage !== 'stuck' && !(before.k > 0 && before.stage === now.stage) ? 'froths' : null), froths: (s) => bubbles(s, 420, .08, 0, 10, .09) },
  'hapansilakan löyhkä': { cue: (now, before) => (now.stage === 'cloud' && before.stage !== 'cloud' ? 'burp' : now.stage === 'tin' && now.k > 0 && !(before.k > 0) ? 'swell' : null), swell: (s) => { creak(s, 260, .04); bubbles(s, 190, .12, .1, 5, .12); }, burp: (s) => { growl(s, 92, .2, 0, .4); hiss(s, 600, .16, .15, .9, .2); } },
};
