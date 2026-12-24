// The pantry.
export default {
  'lentävä korkki': { live: (s) => { s.tone({ from: 260, to: 900, time: .07, gain: .5 }); s.noise({ from: 1200, to: 300, time: .09, gain: .5 }); s.noise({ from: 6000, to: 2500, time: .6, gain: .16, wait: .05 }); } },
  'viritetty hiirenloukku': { cue: (now, before) => (now.bar > before.bar && !before.bar ? 'snap' : null), snap: (s) => { s.noise({ from: 2400, to: 900, time: .05, gain: .6 }); s.tone({ from: 1900, to: 1500, time: .12, type: 'square', gain: .08, wait: .02 }); } },
};
