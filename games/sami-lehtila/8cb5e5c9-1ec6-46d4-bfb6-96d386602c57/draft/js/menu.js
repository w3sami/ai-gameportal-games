// The makers' choices on the map, in a row in the ground under it. A line is { label, title, on, run, hide }: `on` tells whether
// what it turns is on, and `hide` whether it is left out now.
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

export function createTools(lines) {
  const box = document.body.appendChild(el('div', { id: 'tools', hidden: true }));
  const draw = () => box.replaceChildren(...lines.filter((l) => !l.hide?.()).map((l) => {
    const b = el('button', { textContent: l.label, title: l.title ?? '', tabIndex: -1, onpointerdown: (e) => e.preventDefault(), onclick: () => { l.run(); if (!box.hidden) draw(); } }); if (l.on) b.setAttribute('aria-pressed', !!l.on()); return b;
  }));
  return {
    /** Asked for every picture: is it in sight? */
    show(on) { if (box.hidden !== on) return; box.hidden = !on; if (on) draw(); },
    /** Pixels it takes from the picture's foot. */
    get height() { return box.offsetHeight; },
  };
}
