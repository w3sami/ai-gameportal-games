// The clean rooms and the taken trash, counted in the row at the top, and how they take their leave once the last piece is taken and danced
// for: what each was out of goes first, and then from the right to the left each number rolls down to 0 and goes, and its icon after it (Sami 1.1.2027).
import { emit } from './events.js';
import { iconOf } from './icons.js';

/** Seconds from the end of his dance to when they begin to go: ALL CLEAR is shown first (all-clear.js). */
export const ROLLS = 3.4;
// seconds from then: what each number is out of goes, and then [what, when it begins, how long it takes]
const OUT_OF = [.05, .4], LEAVES = [['trash', .5, 2.2], ['trash-icon', 2.95, .4], ['house', 3.45, 1.2], ['house-icon', 4.95, .45]], GOES = .4; // GOES: of a number that has come to 0
export const GONE = ROLLS + 5.5; // seconds from the end of his dance: all of it is over
const LINE = 1.4; // em: from a digit to the next on its strip (style.css, `.digit`)
const TICK = .05; // seconds: the least between two clicks of a number
const clamp = (k) => Math.max(0, Math.min(1, k)), smooth = (k) => k * k * (3 - 2 * k);
const el = (tag, name = '', ...of) => { const q = document.createElement(tag); q.className = name; q.append(...of); return q; };

/** Have they gone, in this world at time t? `world.leaves`: when he had danced. A game that is kept after that begins without them. */
export const sumsGone = (world, t) => world.leaves === undefined || t - world.leaves >= GONE;

/** A number whose digits roll: to(v) shows v, also between two whole numbers. It stays as wide as it was made. */
function roller(all) {
  const digits = [...String(all)].map(() => { const strip = el('i'); return { strip, box: el('span', 'digit', el('u', '', '0'), strip) }; }).reverse();
  return { box: el('span', 'roll', ...digits.map((q) => q.box).reverse()), to(v) {
    let carry = v % 1; // how far the digit on the right of this one is on its way past 0
    digits.forEach(({ strip, box }, i) => {
      const n = Math.floor(v / 10 ** i + 1e-9) % 10; strip.textContent = `${n}\n${(n + 1) % 10}`; strip.style.transform = `translateY(${-carry * LINE}em)`;
      box.style.opacity = i && v < 10 ** i ? clamp(v - 10 ** i + 1) : 1; if (n !== 9) carry = 0;
    });
  } };
}
/** It swells a little, shrinks to nothing and is gone at k = 1, and holds its place. */
const leave = (q, k) => { q.style.opacity = k < .5 ? 1 : 1 - (k - .5) * 2; q.style.transform = k <= 0 ? '' : `scale(${k < .35 ? 1 + .3 * smooth(k / .35) : 1.3 * (1 - smooth((k - .35) / .65))})`; };

/** The counters in `box`. show(counts, leaves, t): counts { places, trash }, each [now, all], `leaves` when he had danced, if he has.
 *  left(): the box of those that are still there, { x, y, w, h } in pixels of the window. */
export function createSums(box) {
  const parts = ['house', 'trash'].map((name) => { const icon = iconOf(name, 28), words = el('b'); box.append(icon, words); return { name, icon, words }; });
  let shown = '', going = null, was = 0, clicked = 0;
  const begin = (counts) => parts.map((q, i) => {
    const all = counts[i][1], roll = roller(all), of = el('span', 'of', `/${all}`); roll.to(all); q.words.replaceChildren(roll.box, of); return { all, roll, of };
  });
  let gone = 0; // how far the trash and its icon have gone, 0..1
  const left = () => { const r = box.getBoundingClientRect(), to = parts[0].words.getBoundingClientRect().right; return { x: r.x, y: r.y, w: r.width + (to - r.right) * gone, h: r.height }; };
  return { left, show({ places, trash }, leaves, t) {
    const counts = [places, trash], s = leaves === undefined ? -1 : t - leaves - ROLLS; gone = smooth(clamp((s - LEAVES[1][1]) / LEAVES[1][2]));
    if (s < 0) {
      if (going) { going = null; shown = ''; for (const q of parts) for (const o of [q.icon, q.words]) o.style.opacity = o.style.transform = ''; }
      const key = counts.join(); if (key === shown) return; shown = key;
      parts.forEach((q, i) => { const [now, all] = counts[i]; q.words.textContent = `${now}/${all}`; q.words.classList.toggle('all', now === all); }); return;
    }
    const past = (at) => was < at && s >= at;
    if (!going || s < was) { going = begin(counts); was = 0; clicked = -1; for (const q of parts) q.words.classList.add('all'); }
    for (const q of going) q.of.style.opacity = 1 - clamp((s - OUT_OF[0]) / OUT_OF[1]);
    if (past(OUT_OF[0])) emit('sum-gone', { n: 0 });
    let n = 0;
    for (const [what, at, time] of LEAVES) {
      const i = what.startsWith('house') ? 0 : 1, q = parts[i], { all, roll } = going[i]; n++;
      if (what.endsWith('icon')) { leave(q.icon, clamp((s - at) / time)); if (past(at)) emit('sum-gone', { n }); continue; }
      const down = (v) => { const k = clamp((v - at) / (time - GOES * .2)); return all * (1 - smooth(k)); }, v = down(s); roll.to(v);
      if (Math.ceil(v) < Math.ceil(down(was)) && s - clicked >= TICK) { clicked = s; emit('sum-tick', { left: v / all }); }
      leave(roll.box, clamp((s - at - time) / GOES)); if (past(at + time)) emit('sum-gone', { n });
    }
    was = s;
  } };
}
