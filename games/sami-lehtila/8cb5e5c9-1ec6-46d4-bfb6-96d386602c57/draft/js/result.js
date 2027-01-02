// After the names of the end, when the speedrun was his fastest or that of everybody, or there are new achievements (awards.js): a name is asked for the leaderboard, once for all of them. The time and the deaths of every game
// are told before the names (home.js).
import { nameOf } from './award-view.js';
import { emit } from './events.js';
import { iconOf } from './icons.js';
import { LOCAL } from './portal.js';
import { LONGEST } from './records.js';
import { timeText } from './speedrun.js';
import { L } from './words.js';

const SOON = .7; // seconds before a press counts
const SOMEBODY = LOCAL ? 'Viljo' : ''; // the name offered on the server of the makers. Elsewhere none is, and nothing is saved before there is a letter (Sami 31.12.2026)
const TOLD = 1.6; // seconds that it says whether the time got there
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
/** `plate`: { name, color } of the difficulty. `time`: that of the speedrun, or null when only achievements are sent, and `world`: is it the fastest of everybody? `awards`: the new achievements. `name()` resolves to the name given the last time; send(name) resolves to whether it got there,
 *  and send(null) leaves all of it untold. Returns step(keys, dt), and goes away by itself before it calls done(). */
export function createResult({ plate, time: ran, world, awards, name: before, send }, done) {
  const run = ran !== null, told = el('span', { className: 'new', textContent: !run ? '' : world ? L('Maailmanennätys!', 'World record!') : L('Oma ennätys!', 'Personal best!') }), parts = [];
  if (run) { const time = el('span', { textContent: timeText(ran) }), kind = el('b', { textContent: plate.name }); kind.style.background = plate.color; time.setAttribute('aria-label', `${L('Aika', 'Time')} ${time.textContent}`); parts.push(el('div', { className: 'figures record' }, iconOf('clock', 60), time), el('div', { className: 'kind' }, kind, told)); }
  if (awards.length) parts.push(el('div', { className: 'got' }, el('h2', { textContent: `${L('Uusia saavutuksia', 'New achievements')}: ${awards.length}` }), el('p', { textContent: awards.map(nameOf).join(' · ') })));
  if (!run) parts.push(el('div', { className: 'kind' }, told));
  const name = el('input', { maxLength: LONGEST, value: SOMEBODY, autocomplete: 'off', spellcheck: false, enterKeyHint: 'done' }); name.placeholder = L('Nimi tulostauluun', 'Name for the leaderboard'); name.setAttribute('aria-label', name.placeholder);
  for (const type of ['keydown', 'keyup', 'keypress']) name.addEventListener(type, (e) => e.stopPropagation()); // the letters are not the game's keys
  const given = () => name.value.replace(/\s+/g, ' ').trim(), check = () => { all[0].disabled = !given(); };
  let typed = false; name.oninput = () => { typed = true; check(); };
  before().then((last) => { if (last && !typed && !left) { name.value = last; check(); if (document.activeElement === name) name.select(); } });
  let at = 0, held = true, age = 0, left = false;
  const pick = (i) => { if (left || age < SOON) return; if (!i && !given()) { name.focus(); return; } emit('menu-pick'); leave(i ? null : given()); };
  const all = [['save', run ? L('Tallenna aika', 'Save time') : L('Tallenna', 'Save')], ['back', L('Älä tallenna', 'Don’t save')]].map(([icon, words], i) => el('button', { tabIndex: -1, onpointerdown: (e) => e.preventDefault(), onpointerenter: () => { at = i; }, onclick: () => pick(i) }, iconOf(icon, 48), words));
  check(); const row = el('div', { className: 'ask' }, ...all), box = document.body.appendChild(el('div', { id: 'result' }, ...parts, name, row));
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', world ? L('Maailman nopein aika', 'The fastest time in the world') : L('Nimi tulostauluun', 'Name for the leaderboard'));
  const enter = (e) => { if (e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); if (!e.repeat) pick(at); } }; addEventListener('keydown', enter, true);
  async function leave(who) {
    left = true; removeEventListener('keydown', enter, true); name.remove(); row.remove(); const sending = send(who);
    if (who) { told.textContent = L('Lähetetään…', 'Sending…'); told.textContent = await sending ? `${L('Tulostaulussa', 'On the leaderboard')}: ${who}` : run ? L('Aika lähtee, kun yhteys palaa', 'Your time will be sent when you’re back online') : L('Saavutukset lähtevät, kun yhteys palaa', 'Your achievements will be sent when you’re back online'); await new Promise((then) => { setTimeout(then, TOLD * 1000); }); }
    box.remove(); done();
  }
  if (matchMedia('(pointer: fine)').matches) { name.focus(); name.select(); } // on a phone the keyboard would cover the time
  return (keys, dt) => {
    if (left) return;
    age += dt; const x = Math.abs(keys.x) > .2 ? Math.sign(keys.x) : Math.abs(keys.y) > .4 ? Math.sign(keys.y) : 0; // side by side, or on a phone one under the other
    if (x && !held) { at = Math.max(0, Math.min(all.length - 1, at + x)); emit('menu-move'); } held = !!x;
    all.forEach((b, i) => b.classList.toggle('at', i === at)); if (keys.jump) pick(at);
  };
}
