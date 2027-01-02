// Where one place ends and the next begins when there is no wall between them: in the attic, on the roof and in the sewer. A small sign
// stands there, with a lamp for each side: grey while that side has trash, golden when it is clean, as on the map
// (clean.js). In the attic and the sewer a faint dotted line goes on from it, for trash lies high up too. For its makers: they are seen with the gizmos (G).
import { CLEANED, FLOORS, LOFT, roofTop } from './house.js';
import { isClean, outAt } from './clean.js';
import { rect } from './paint.js';

const INK = '#10141f', POST = '#6d7484', LEFT = '#7d8492', DONE = '#ffc52e', SHINE = '#fff3b0', POST_HIGH = 1;
const disc = (g, c, x, y, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
/** west, east: the places on its sides; foot: where it stands; end: how far up its line goes, if it has one. */
const SIGNS = [];
CLEANED.forEach((r, i) => {
  const west = CLEANED[i - 1]; if (!r.open || !west?.open || west.x + west.w !== r.x || west.y + west.h !== r.y + r.h) return;
  if (r.whole) {
    SIGNS.push({ x: r.x, west: west.file, east: r.file, foot: FLOORS.attic, end: r.x > LOFT.x && r.x < LOFT.x + LOFT.w ? LOFT.y + .5 : roofTop(r.x) + .9 });
    SIGNS.push({ x: r.x, west: outAt(r.x - 1), east: outAt(r.x + 1), foot: roofTop(r.x), roof: true });
  } else SIGNS.push({ x: r.x, west: west.file, east: r.file, foot: r.y + r.h, end: r.y + .2 });
});

/** Draws those in sight, of the roof or of the rooms. X, Y: from tiles to pixels, S: pixels a tile. */
export function drawBorders(g, X, Y, S, roof, taken, seen) {
  for (const q of SIGNS) {
    if (!!q.roof !== roof) continue; const top = q.end ?? q.foot - POST_HIGH;
    if (!seen({ x: q.x - .6, y: top - .6, w: 1.2, h: q.foot - top + .6 })) continue;
    if (q.end !== undefined) { g.fillStyle = '#fff0c890'; for (let y = q.foot - POST_HIGH - .5; y > q.end; y -= .55) g.fillRect(X(q.x) - S * .035, Y(y) - S * .11, S * .07, S * .22); }
    g.save(); g.translate(X(q.x), Y(q.foot)); g.scale(S, S);
    rect(g, INK, -.09, -POST_HIGH, .18, POST_HIGH); rect(g, POST, -.05, -POST_HIGH, .1, POST_HIGH); rect(g, INK, -.42, -POST_HIGH - .22, .84, .44);
    for (const [x, file] of [[-.2, q.west], [.2, q.east]]) { const done = isClean(file, taken); if (done) { g.save(); g.globalAlpha *= .3; disc(g, DONE, x, -POST_HIGH, .3); g.restore(); } disc(g, done ? DONE : LEFT, x, -POST_HIGH, .145); disc(g, done ? SHINE : '#a3a9b6', x - .04, -POST_HIGH - .04, .05); }
    g.restore();
  }
}
