// The achievements (awards.js) as the player sees them: a badge at the edge of the picture as he gets one, and their page over the map.
import { MODES, STREAKS, has, inMode, isKnown } from './awards.js';
import { SKY } from './choice-art.js';
import { NAMES } from './choice.js';
import { emit } from './events.js';
import { iconOf } from './icons.js';
import { firstNames } from './records.js';
import { bestOf, timeText } from './speedrun.js';
import { L } from './words.js';

const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const AFTER = 1, SHOWN = 4.2, LEAVES = .35; // seconds that one for clean rooms waits for the fanfare of the room, that a badge is seen, and that it takes to go
const WORDS = {
  key: () => [L('Avain löydetty', 'Key found'), L('Löydä ensimmäinen avain', 'Find your first key')],
  room: () => [L('Ensimmäinen huone siivottu', 'First room cleaned'), L('Siivoa yksi huone', 'Clean one room')],
  streak: ({ n }) => [`${n} ${L('tyhjennystä kuolematta', 'rooms without dying')}`, L('Jokainen kuolema nollaa laskurin', 'Every death resets the count')],
  genius: () => [L('Neronleimaus', 'Strike of Genius'), L('Aja hiiri tulitikulla jääkaapille', 'Drive the mouse to the fridge with a match')],
  pet: () => [L('Lemmikkidekkari', 'Pet Detective'), L('Anna vahtikoiralle luu', 'Give the guard dog a bone')],
  roll: () => [L('Hyvin rullaa!', 'On a roll!'), L('Pyöräytä toteemipaalua kaksi kierrosta', 'Spin the totem pole two full turns')],
  dizzy: () => [L('Pyörryttää', 'Dizzy'), L('Pyöritä toteemipaalua eri suuntiin samaan aikaan', 'Spin the totem pole both ways at once')],
  net: () => [L('Sukkana sisään', 'Nothing but net'), L('Potkaise jalkapallo koriin ensimmäisellä potkulla', 'Get the football through the hoop with the first kick')],
  disco: () => [L('Discokuningas', 'Disco King'), L('Tanssi mancavessa diskovalossa', 'Dance in the man cave in the disco lights')],
  hearth: () => [L('Lämmin vastaanotto', 'Warm Welcome'), L('Sytytä länsitakka', 'Light the west fireplace')],
  fireman: () => [L('Palomies Viljo', 'Fireman Viljo'), L('Sammuta keskitakka', 'Put out the middle fireplace')],
  skater: () => [L('Skeittaa tai kuole', 'Skate or Die'), L('Laske katto skeitillä alas asti ja hyppää ajoissa pois', 'Ride the skateboard all the way down the roof and jump off in time')],
  super: () => [L('Superskeittaaja', 'Super Skater'), L('Laske katto skeitillä ensimmäisellä yrityksellä', 'Ride down the roof on the first try')],
  done: () => [L('Loppu hyvin, kaikki hyvin', 'All’s well that ends well'), L('Pelaa peli läpi', 'Play the game through')],
  run: () => [L('Speedrun läpi', 'Speedrun finished'), L('Pelaa speedrun läpi', 'Finish a speedrun')],
};
export const nameOf = (a) => WORDS[a.kind](a)[0];
const plateOf = (mode) => { const b = el('b', { className: 'plate', textContent: NAMES[mode] }); b.style.background = SKY[mode]; return b; };

/** The badges. add(award) has one wait for its turn, and step(dt, may) is called for each picture: they are seen only while they `may`. */
export function createBadges() {
  const box = document.body.appendChild(el('div', { id: 'award', hidden: true })), waiting = []; box.setAttribute('role', 'status'); let age = 0, wait = 0;
  return {
    add(a) { if (a.n || a.kind === 'room') wait = AFTER; waiting.push(a); },
    clear() { waiting.length = 0; box.hidden = true; },
    step(dt, may) {
      box.classList.toggle('away', !may); if (!may) return;
      if (!box.hidden) { age += dt; box.classList.toggle('leaves', age > SHOWN); if (age > SHOWN + LEAVES) box.hidden = true; return; }
      if (wait > 0) { wait -= dt; return; } const a = waiting.shift(); if (!a) return;
      emit('award');
      age = 0; box.classList.remove('leaves'); box.replaceChildren(iconOf('award', 52), el('div', {}, el('small', {}, `${L('Saavutus', 'Achievement')} `, plateOf(a.mode)), el('strong', { textContent: nameOf(a) }))); box.hidden = false;
    },
  };
}

const ASKS = 4; // as many lists of names are asked for at the same time
/** The page, a mode at a time: it opens at that of the game, `mode`, and left and right turn to the next. `streak`: how many rooms he has cleaned in this game since his last death.
 *  Returns step(keys, dt) as the windows of the save code do (save-window.js), and calls done() as it goes away. */
export function showAwards({ mode: own, streak }, done) {
  let mode = own, at = 0, rows = [], held = true, over = false, wait = 0; const told = new Map(); // by id, the names once they are known
  const tabs = MODES.map((m) => { const b = el('button', { className: 'tab', tabIndex: -1, onpointerdown: (e) => e.preventDefault(), onclick: () => { if (m !== mode) { emit('menu-move'); turn(m); } } }, NAMES[m], el('small', { textContent: `${inMode(m).filter((a) => has(a.id)).length}/${inMode(m).length}` })); b.style.background = SKY[m]; b.setAttribute('role', 'tab'); return b; });
  const list = el('ol'), back = el('button', { tabIndex: -1, onpointerdown: (e) => e.preventDefault(), onclick: () => { emit('menu-pick'); close(); } }, iconOf('back', 40), el('span', { textContent: L('Takaisin', 'Back') }));
  const title = L('Saavutukset', 'Achievements'), strip = el('div', { className: 'tabs' }, ...tabs), box = document.body.appendChild(el('div', { id: 'awards' }, el('h2', { textContent: title }), strip, list, back)); strip.setAttribute('role', 'tablist'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', title);
  const mark = (show = true) => { rows.forEach((q, i) => q.row.classList.toggle('at', i === at)); if (show) rows[at].row.scrollIntoView({ block: 'nearest' }); };
  function rowOf(a, next) {
    const got = has(a.id), dark = a.secret && !isKnown(a), names = el('span', { className: 'names', textContent: told.get(a.id) ?? '' }), how = dark ? L('Selviää, kun löydät sen', 'You’ll know when you find it') : WORDS[a.kind](a)[1], best = a.kind === 'run' ? bestOf(a.mode === 'penalty' ? null : a.mode) : null;
    const more = best !== null ? ` · ${timeText(best)}` : a.n && a.n === next && a.mode === own && streak ? ` · ${streak}/${a.n}` : '';
    const row = el('li', { className: got ? 'got' : '', onpointerenter: (e) => { if (e.pointerType === 'mouse') { at = rows.findIndex((q) => q.row === row); mark(false); } } }, el('div', {}, el('strong', { textContent: nameOf(a) }), el('small', { textContent: how + more }), names)); return { a, row, names };
  }
  function turn(to) {
    mode = to; at = 0; const all = inMode(mode), next = STREAKS.find((n) => all.some((a) => a.n === n && !has(a.id)));
    rows = all.map((a) => rowOf(a, next)); list.replaceChildren(...rows.map((q) => q.row)); list.scrollTop = 0; tabs.forEach((b, i) => { b.classList.toggle('at', MODES[i] === mode); b.setAttribute('aria-selected', MODES[i] === mode); }); mark(); askAll();
  }
  /** Who got each of them first, from the leaderboard. Those of a mode that was turned away from are not asked for any more. */
  function askAll() {
    const own = rows, asks = own.filter((q) => !told.has(q.a.id)), ask = async () => { for (let q; !over && rows === own && (q = asks.shift());) { const got = await firstNames(q.a); if (!got) continue; const { names, more } = got, text = `${names.join(', ')}${more ? ` + ${more} ${L('muuta', 'more')}` : ''}`; told.set(q.a.id, text); q.names.textContent = text; } };
    for (let i = 0; i < ASKS; i++) ask();
  }
  const heard = (e) => { if (!['Escape', 'Enter', 'NumpadEnter'].includes(e.code)) return; e.preventDefault(); e.stopPropagation(); if (!e.repeat) close(); }; addEventListener('keydown', heard, true); turn(own);
  function close() { if (over) return; over = true; removeEventListener('keydown', heard, true); box.remove(); done(); }
  /** How many stand side by side. */
  const across = () => { const top = rows[0].row.offsetTop; return Math.max(1, rows.findIndex((q) => q.row.offsetTop !== top)); };
  return (keys, dt) => {
    if (keys.jump) { back.click(); return; }
    if (keys.side) { emit('menu-move'); turn(MODES[(MODES.indexOf(mode) + Math.sign(keys.side) + MODES.length) % MODES.length]); held = true; return; }
    const y = Math.abs(keys.y) > .4 ? Math.sign(keys.y) : 0; wait -= dt;
    if (y && (!held || wait <= 0)) { const to = at + y * across(); if (rows[to]) { at = to; mark(); emit('menu-move'); } wait = held ? .1 : .38; } held = !!y;
  };
}
