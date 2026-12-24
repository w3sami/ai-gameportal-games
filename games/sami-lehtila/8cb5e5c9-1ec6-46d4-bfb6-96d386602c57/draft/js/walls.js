// The walls of the rooms.
import { greyed, poly, rect, place, WALL_GREY } from './paint.js';

// A wall is a name here, a function (g, w, h) that draws all of it from the floor
// up, or an object: paper is the colours of the paper, its stripe and its motif; motif draws
// one figure of it about 0,0, 1 by 1.6 tiles apart, from the height `first` up;
// panel: rail, field, inset, edge, skirting
const PAPERS = {
  hall: { paper: ['#54616a', '#5c6a73', '#6e7d84'], panel: ['#6a5240', '#4b382c', '#3d2d23', '#574335', '#33251c'],
    motif: (g, c) => poly(g, c, 0, -.2, .12, 0, 0, .2, -.12, 0) },
  kitchen: { paper: ['#676d6e', '#6c7273', '#787e7f'], panel: ['#8f7f66', '#484f50', '#3f4647', '#555c5d', '#2f3536'], first: 2,
    motif: (g, c) => { for (const y of [-.8, 0]) rect(g, c, -.5, y, 1, .04); for (const [x, y] of [[-.02, -.8], [-.48, 0]]) rect(g, c, x, y, .04, .8); } },
  dining: { paper: ['#5d4148', '#664950', '#80606a'], panel: ['#6d6a55', '#474a3e', '#3a3d33', '#565a4b', '#2c2e27'],
    motif: (g, c) => { poly(g, c, 0, -.34, .08, -.12, 0, .04, -.08, -.12); for (const d of [-1, 1]) poly(g, c, 0, .1, d * .1, -.08, d * .22, -.16, d * .18, .06); rect(g, c, -.02, .08, .04, .2); } },
};
/** Wallpaper over panelling, `w` by `h` tiles from the floor up. */
export const roomWall = (g, w, h, style) => greyed(WALL_GREY, () => {
  if (typeof style === 'function') { style(g, w, h); return; }
  const { paper, panel, motif, first = 3.6 } = typeof style === 'string' ? PAPERS[style] : style;
  rect(g, paper[0], 0, -h, w, h);
  for (let x = .3; x < w; x += 1) { rect(g, paper[1], x, -h, .42, h); for (let y = first + (Math.round(x) % 2) * .8; y < h - .5; y += 1.6) place(g, x + .21, -y, 1, () => motif(g, paper[2])); }
  rect(g, panel[1], 0, -2.9, w, 2.9);
  for (let x = .25; x < w - 1; x += 1.95) { rect(g, panel[2], x, -2.45, 1.7, 2); poly(g, panel[3], x + .1, -.55, x + .1, -2.35, x + 1.6, -2.35, x + 1.5, -2.25, x + .2, -2.25, x + .2, -.65); }
  rect(g, panel[0], 0, -2.95, w, .16); rect(g, panel[4], 0, -.25, w, .25); rect(g, panel[0], 0, -h, w, .3);
});
