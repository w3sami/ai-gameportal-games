// The library puzzle, no DOM. Nine big books stand on fixed shelves. Up in
// front of a book tips it out or back in. The television shows which three
// must be out, drawn anew for every game; the right three open the passage.
import { BOOKS } from './level.js';

export function createBooks(random = Math.random) {
  const goal = new Set();
  while (goal.size < 3) goal.add(Math.floor(random() * BOOKS.length));
  return { goal, out: new Set(), pressed: false, turns: 0 };
}

export function stepBooks(p, input, world) {
  const s = world.books, up = input.y < -.5, press = up && !s.pressed;
  s.pressed = up;
  if (!press || !p.ground || p.ladder || world.open.has('passage')) return;
  const i = BOOKS.findIndex((b) => Math.abs(p.x - b.x) < .9 && Math.abs(p.y - b.y) < .1);
  if (i < 0) return;
  s.turns = (s.turns ?? 0) + 1; if (!s.out.delete(i)) s.out.add(i);
  if (s.out.size === s.goal.size && [...s.goal].every((k) => s.out.has(k))) { world.open.add('passage'); world.onPassage?.(); }
}
