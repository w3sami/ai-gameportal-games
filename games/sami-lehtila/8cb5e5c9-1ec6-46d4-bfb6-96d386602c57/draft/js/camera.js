// The camera from side to side in a room of the house (main.js, `own`). A room that fits in the picture stands in the middle of it, and the camera does
// not move. In a wider one the camera follows him like a thing with weight: he may take a step before it starts, it starts and stops softly, and in
// a long run it goes a little ahead of him. It stops at the ends of the room, where a strip of the next one is seen.
// Two things take it off its place in the room (CAMERA). A room that lets go of it: it follows him there, past the ends of the room too. And an open
// doorway: near it the camera slides from its place in the room to the middle of the doorway, and on the other side from there to its place in the
// next room, so that where it wants to be depends on where he is and never leaps. No DOM.
/** `frees`: does a clean room, or a fall, let go of the camera? `slides`: does a doorway draw it, and from how many tiles away (`near`)? `pull`, 1/s: how quickly it follows. The panel "Säädöt" changes these. */
export const CAMERA = { frees: true, slides: true, near: 5, pull: 7 };
const STRIP = 1; // tiles of the next room at the end of one that does not fit
const EDGE = 1.2; // tiles from him to the edge of the picture, at least: in a doorway this wins over the rest
const SOON = .4; // of `ahead`: so much sooner the edge counts when he runs towards it
const FREE = 1; // tiles he may go to either side before the camera starts
const AHEAD = 3, FULL = 9; // tiles the camera goes ahead of him, at this speed in tiles a second
const TURNS = 2.5, LOOSENS = 3; // 1/s: how quickly it goes ahead, and how quickly a room lets go of it or takes it, or a doorway that opens draws it
const SILL = .3; // tiles past the wall before the next room is his, when no doorway draws the camera: in a doorway the picture stays
const LOW = 3.2, HIGH = 5; // tiles over the floor: up to LOW a doorway draws the camera, from HIGH on it does not

/** What the camera remembers from one picture to the next. loose, drawn: how far the room has let go of it and the doorway draws it, 0..1. */
export const createFollow = (x) => ({ room: null, focus: x, ahead: 0, loose: null, drawn: null });
/** The doorway nearest to him in the room, and how near it is, 1 in the doorway and 0 from CAMERA.near on. */
function doorOf(room, player) {
  const x = player.x < room.x + room.w / 2 ? room.x : room.x + room.w, up = room.y + room.h - player.y;
  return { x, near: Math.max(0, 1 - Math.abs(player.x - x) / CAMERA.near) * Math.max(0, Math.min(1, (HIGH - up) / (HIGH - LOW))) };
}
/** One picture on. `find(player)` gives the room he is in, or nothing outdoors; vx: his speed now; `isLoose(room)`: does the room let go of the camera;
 *  `isOpen(x, y)`: can he go through the wall at x, on the floor y? */
export function stepFollow(f, player, find, vx, dt, isLoose, isOpen) {
  const now = find(player), was = f.room, k = 1 - Math.exp(-LOOSENS * dt);
  if (now !== was) {
    const over = was && Math.max(was.x - player.x, player.x - was.x - was.w), level = was && find({ x: was.x + was.w / 2, y: player.y }) === was;
    if (CAMERA.slides || !(level && over < SILL)) f.room = now;
  }
  f.focus = Math.max(player.x - FREE, Math.min(player.x + FREE, f.focus));
  f.ahead += (Math.max(-1, Math.min(1, vx / FULL)) * AHEAD - f.ahead) * (1 - Math.exp(-TURNS * dt));
  if (!f.room) { f.loose = f.drawn = null; return; } // from outdoors it comes to the room as the room is
  const loose = CAMERA.frees && isLoose(f.room) ? 1 : 0, door = doorOf(f.room, player), drawn = CAMERA.slides && isOpen(door.x, f.room.y + f.room.h) ? 1 : 0;
  f.loose = f.loose === null ? loose : f.loose + (loose - f.loose) * k;
  f.drawn = f.drawn === null || !door.near ? drawn : f.drawn + (drawn - f.drawn) * k;
}
/** Where the camera wants to be in his room; half: half of the picture's width, in tiles. */
export function roomX(f, half, player) {
  const { x, w } = f.room, free = f.focus + f.ahead, own = half * 2 >= w ? x + w / 2 : Math.max(x + half - STRIP, Math.min(x + w - half + STRIP, free));
  const door = doorOf(f.room, player), held = own + (door.x - own) * door.near * f.drawn, goal = held + (free - held) * f.loose;
  return Math.max(player.x - half + EDGE + Math.max(0, f.ahead) * SOON, Math.min(player.x + half - EDGE + Math.min(0, f.ahead) * SOON, goal));
}
/** Pulls the camera to x as a spring does that never swings over; `cam.vx` is its speed. The same however long dt is. */
export function pullTo(cam, x, dt) {
  const { pull } = CAMERA, off = cam.x - x, push = (cam.vx ?? 0) + pull * off, fade = Math.exp(-pull * dt);
  cam.x = x + (off + push * dt) * fade; cam.vx = (push - pull * (off + push * dt)) * fade;
}
