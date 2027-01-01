// The sounds of Viljo brushing his teeth (chores.js, teeth), laid on its time in scenes.json. The brushing is recordings, slowed until their strokes keep time with his hand, which goes
// 7.6 strokes a second. The gargle and the spit are laid there as files. The game itself plays his hops, the brush taken, the splash in the sink and the gleam of his smile.
const brushing = (name, rate) => (s) => s.file(`scene-east-bathroom-${name}.mp3`, { gain: .6, rate });

export default {
  harja: {
    'harjaa': brushing('harjaus-1', .816),
    'harjaa toista puolta': brushing('harjaus-2', .86),
  },
};
