// The kitchen: by the label of a hazard, a sound for each thing it does.
export default {
  'lieden liekki': {
    sputter: (s) => { for (const wait of [0, .16, .3]) s.noise({ from: 4200, to: 3000, time: .04, gain: .12, wait }); },
    // woosh: air rushing up and away, with a thump under it
    fire: (s) => { s.tone({ from: 95, to: 38, time: .3, gain: .45 }); s.noise({ from: 160, to: 1500, time: .32, narrow: .6, gain: .5 }); s.noise({ from: 1300, to: 220, time: .7, narrow: .6, gain: .4, wait: .14 }); },
  },
  'vihainen hiiri': { turn: (s) => { s.tone({ from: 2300, to: 3100, time: .06, gain: .07 }); s.tone({ from: 2500, to: 2000, time: .07, gain: .06, wait: .08 }); } },
  'lentävä paahtoleipä': { live: (s) => { s.tone({ from: 300, to: 1300, time: .12, type: 'triangle', gain: .16 }); s.noise({ from: 2600, time: .04, narrow: 5, gain: .18 }); } },
  'pyörivä lihakirves': { turn: (s) => s.noise({ from: 500, to: 1500, time: .35, narrow: 3, gain: .2 }) },
};
