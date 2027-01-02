// The spare lives of the middle difficulty: faces of Viljo that float about the house, two or three on every
// floor. Each gives one life, once a game. With all his lives he leaves it where it is, and it is then paler.
// No DOM but in drawFaces.
import { ROOM_LIST } from './house.js';
import { drawHead } from './hero.js';

// [room, tiles from its west wall, height over its floor]: off the straight way, on a high level or in a far corner.
// devtools/reach.mjs tells of one that he cannot get to, and checks.mjs of one where he is never safe
const PLACES = [
  ['sewer-west', 28.5, 4.4], ['outfall', 28, 1.4],
  ['potato-cellar', 15.3, 8.9], ['cellar-corridor', 4.6, 10.6], ['workshop', 16.7, 10.6],
  ['hall', 4.9, 10.6], ['pantry', 17.2, 10.4], ['gym', 16.8, 10.6],
  ['reading-room', 18, 10.8], ['lift-first', 16.2, 10.6], ['east-corridor', 8.9, 10.6],
  ['upstairs-toilet', 15.7, 10.6], ['bedroom', 9.2, 10], ['studio', 11.6, 10.2],
  ['attic', 10.5, 1.3], ['loft', 3, 6.6], ['attic', 192, 1.3],
];
export const FACES = PLACES.map(([file, x, up]) => { const r = ROOM_LIST.find((q) => q.file === file); return { id: `${file}@${x}`, file, x: r.x + x, y: r.y + r.h - up }; });
/** Does he touch it, standing or jumping? */
export const touches = (q, p) => !p.behind && Math.abs(q.x - p.x) < .8 && q.y < p.y + .3 && q.y > p.y - 2;

const SIZE = 1.15, PX = 160, LEAST = 16; // tiles across; the picture's own pixels; pixels across on a map
let picture = null;
function pictureOf() {
  picture = document.createElement('canvas'); picture.width = picture.height = PX;
  drawHead(picture.getContext('2d'), PX * .53, PX * .9, PX * 1.04); return picture;
}
/** Those not yet taken. `ready`: he has room for one more life. */
export function drawFaces(g, X, Y, S, t, taken, ready, seen) {
  for (const q of FACES) if (!taken.has(q.id) && seen(q)) {
    const x = X(q.x), y = Y(q.y + Math.sin(t * 1.8 + q.x) * .12), s = Math.max(LEAST, SIZE * S) * (ready ? 1 + Math.sin(t * 3.6 + q.x) * .04 : .9);
    g.save();
    if (ready) {
      const r = Math.max(LEAST, S * 1.25), glow = g.createRadialGradient(x, y, 0, x, y, r); glow.addColorStop(0, '#8dff9acc'); glow.addColorStop(.5, '#8dff9a55'); glow.addColorStop(1, '#8dff9a00');
      g.fillStyle = glow; g.fillRect(x - r, y - r, r * 2, r * 2);
    } else g.globalAlpha = .45;
    g.translate(x, y); g.rotate(Math.sin(t * 1.3 + q.x) * .12); g.drawImage(picture ?? pictureOf(), -s / 2, -s / 2, s, s); g.restore();
  }
}
