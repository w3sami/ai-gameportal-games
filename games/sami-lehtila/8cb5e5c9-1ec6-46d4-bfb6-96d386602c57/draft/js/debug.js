// The debug mode's ways to the rooms next to his, four arrows in the top row, and a button for the mains.
// The sliders are in tuning.js.
import { ITEMS } from './items.js';
import { CHECKPOINTS, ROOM_LIST, isIn, nextRoom } from './house.js';

const WAYS = [['←', 'vasemmalla', -1, 0], ['→', 'oikealla', 1, 0], ['↑', 'yläpuolella', 0, -1], ['↓', 'alapuolella', 0, 1]];
/** The checkpoint of a room that is nearest to x on its floor. */
const doorOf = (r, x) => {
  const far = (q) => Math.hypot(q.x - x, q.y - r.y - r.h), own = CHECKPOINTS.filter((q) => isIn(r, q, .3));
  return own.length ? own.reduce((a, b) => (far(b) < far(a) ? b : a)) : null;
};
/** Returns show(), called for every picture. `go` takes him to a checkpoint. `turn` moves a lever: with it there is a button for the mains, for where the panel of devtools/state.js is not. */
export function createWays({ state, go, turn }) {
  const row = document.getElementById('buttons'), mains = ITEMS.find((it) => it.id === 'power');
  const button = (textContent, onclick) => {
    const b = row.appendChild(Object.assign(document.createElement('button'), { textContent, onclick, tabIndex: -1 }));
    b.addEventListener('pointerdown', (e) => e.preventDefault()); return b; // the jump key stays the game's
  };
  const here = () => ROOM_LIST.find((r) => isIn(r, state.player));
  const target = (dx, dy) => { const r = here(), to = r && nextRoom(r, dx, dy, state.player.x); return to && doorOf(to, state.player.x) ? to : null; };
  const power = turn && button('', () => turn(mains, !state.world.items.has('power')));
  const ways = WAYS.map(([sign, where, dx, dy]) => ({ dx, dy, where, b: button(sign, () => { const to = target(dx, dy); if (to) go(doorOf(to, state.player.x)); }) }));
  return () => {
    if (!state.debug) return;
    const words = `Sähköt ${state.world.items.has('power') ? 'pois' : 'päälle'}`; if (power && power.textContent !== words) power.textContent = words;
    for (const { b, dx, dy, where } of ways) { const to = state.over ? null : target(dx, dy), title = to ? to.name : `Huonetta ei ole ${where}`; if (b.title !== title) b.title = title; if (b.disabled === !!to) b.disabled = !to; }
  };
}
