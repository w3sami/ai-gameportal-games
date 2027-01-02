// The choices of the pause, in the sky of the map (map.js): the map is the pause. A choice is { label, icon, title, run, off, tag, on, sure }: `off` cannot
// be chosen, and `tag` tells why; `on` tells whether what it turns is on, and `icon` may be a function; `sure`, { label, tag }, is a
// second button that drops out under it when it is pressed, and only a press of that runs it. With `many`, a function, there drops a list instead, of { label, chosen, run }. The keys go down to it, and to either side away from it.
import { iconOf } from './icons.js';
import { emit } from './events.js';
import { L, onLanguage } from './words.js';

const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const GAP = 8, DRAGGED = 10; // pixels: between the choices and the map; a finger that has gone further was moving something, not choosing

/** `keys` gives what is told in the ground under the map: pairs of what is pressed and what it does. `place` gives the name of the place he is in, over them, or nothing. `counts` gives [what, how many there are of it now, how many in all] to be told between these, or nothing. */
export function createPause(lines, keys, place, counts) {
  const list = el('div', { className: 'lines' }), where = el('p'), sums = el('div', { className: 'sums' }), told = el('dl'), foot = el('div', { className: 'ground' }, where, sums, told), sky = el('div', { className: 'sky' }, list), box = document.body.appendChild(el('div', { id: 'rest', className: 'away' }, sky, foot));
  box.setAttribute('role', 'dialog'); onLanguage(() => box.setAttribute('aria-label', L('Tauko', 'Paused')));
  let at = 0, asked = null, drop = null, shown = [], down = null; // asked: the choice whose second button is out
  addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; }, true); addEventListener('resize', hang);
  const menu = {
    get open() { return !box.classList.contains('away'); },
    /** Pixels that the choices take above the map, and the name of the place and the keys under it. */
    get room() { return { top: Math.ceil(sky.getBoundingClientRect().bottom) + GAP, foot: foot.offsetHeight + GAP }; },
    show() { asked = null; at = 0; box.classList.remove('away'); draw(); },
    close() { box.classList.add('away'); asked = null; },
    /** With the keys or a controller: to the nearest choice that way which can be chosen, and a press of it. */
    step(dx, dy) {
      const mid = (b) => { const r = b.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, all = buttons(); if (at >= lines.length && dx && asked.sure) at = lines.indexOf(asked); const [x, y] = mid(all[at]);
      let best = null, least = Infinity;
      all.forEach((b, i) => { const [bx, by] = mid(b), along = (bx - x) * dx + (by - y) * dy, aside = Math.abs((bx - x) * dy) + Math.abs((by - y) * dx); if (!shown[i].off && along > 4 && along + aside * 3 < least) { best = i; least = along + aside * 3; } });
      if (best === null && dx) for (let i = 1; i < lines.length && best === null; i++) { const j = (at + dx * i + lines.length * i) % lines.length; if (!shown[j].off) best = j; } // round the end
      if (best !== null && best < lines.length && at >= lines.length && asked.many) best = lines.indexOf(asked); // out of the list, to what opened it
      if (best !== null) { at = best; if (asked && at < lines.length && lines[at] !== asked) { asked = null; draw(); } else mark(); emit('menu-move'); }
    },
    choose() { press(shown[at]); },
  };
  const buttons = () => [...list.children, ...(!drop ? [] : asked.many ? drop.children : [drop])];
  /** What drops out hangs under its own button, over the map and within the window. */
  function hang() { if (!drop) return; const b = list.children[lines.indexOf(asked)]; const half = drop.offsetWidth / 2, from = sky.offsetLeft; drop.style.left = `${Math.max(half + 6, Math.min(innerWidth - half - 6, from + b.offsetLeft + b.offsetWidth / 2)) - from}px`; if (asked.many) drop.style.marginLeft = `${-half}px`; drop.style.top = `${b.offsetTop + b.offsetHeight + 8}px`; }
  function press(l) {
    if (l.off) return;
    if (l !== lines[0]) emit('menu-pick'); // the first one puts the map away, which has a sound of its own
    if (l.sure || l.many) { asked = asked === l ? null : l; at = lines.indexOf(l); if (asked && l.many) at = lines.length + Math.max(0, l.many().findIndex((q) => q.chosen)); } else { if (asked?.many && !lines.includes(l)) at = lines.indexOf(asked); asked = null; l.run(); }
    if (menu.open) draw();
  }
  const mark = () => buttons().forEach((b, i) => b.classList.toggle('at', i === at));
  function draw() {
    shown = !asked ? lines : asked.many ? [...lines, ...asked.many()] : [...lines, { ...asked.sure, run: asked.run }]; drop?.remove(); drop = null;
    where.textContent = place() ?? ''; sums.replaceChildren(...(counts() ?? []).map(([what, now, all]) => el('span', { className: now === all ? 'all' : '' }, `${what} `, el('b', { textContent: `${now}/${all}` })))); told.replaceChildren(...keys().map(([a, b]) => el('div', {}, el('dt', { textContent: a }), el('dd', { textContent: b }))));
    const made = shown.map((l, i) => {
      const b = el('button', { title: l.title ?? '', tabIndex: -1, onpointerdown: (e) => e.preventDefault(), onpointerenter: () => { if (!l.off) { at = i; mark(); } }, onclick: (e) => { if (!e.detail || !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) < DRAGGED) press(l); } }, ...(l.icon ? [iconOf(typeof l.icon === 'function' ? l.icon() : l.icon, 40)] : []), el('span', { textContent: l.label }));
      if (l.tag || l.on) b.append(el('small', { textContent: l.tag ?? (l.on() ? L('päällä', 'on') : L('pois', 'off')) })); if (l.on) b.setAttribute('aria-pressed', !!l.on()); if (l.chosen !== undefined) { b.setAttribute('aria-pressed', l.chosen); } if (l.off) b.setAttribute('aria-disabled', 'true'); return b;
    });
    list.replaceChildren(...made.slice(0, lines.length)); if (asked) { if (asked.many) drop = el('div', { className: 'many' }, ...made.slice(lines.length)); else { drop = made.at(-1); drop.className = 'sure'; } sky.append(drop); hang(); } mark();
  }
  draw();
  return menu;
}
