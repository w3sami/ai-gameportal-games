// The two windows of the save code (saves.js), over the map: one shows the code of the game with a button that copies it, the other asks for a code.
// Each returns step(keys, dt), called while it is open, with keys.side for a push to the left or right just now (input.js), and calls done() as it goes away. A key or the controller moves between the buttons as in the pause.
// The code is given by typing or by rolling its letters: up and down roll, left and right go from letter to letter and on to the buttons (Sami 1.1.2027).
import { emit } from './events.js';
import { iconOf } from './icons.js';
import { L } from './words.js';

const TOLD = 1.6; // seconds that it says the code is copied
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', LENGTH = 5; // those of a code, as the server makes them (serve.py, game-saves.ts)
const WAIT = .38, AGAIN = .085; // seconds that a roll is held before it goes on by itself, and from a letter to the next then
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
/** `reel`: what is over the buttons and takes the keys first (createReel), or null. */
function open(title, middle, buttons, done, reel = null) {
  let at = 0, held = true, over = false;
  const all = buttons.map(({ icon, words, run }, i) => el('button', { tabIndex: -1, onpointerdown: (e) => e.preventDefault(), onpointerenter: () => { at = i; reel?.leave(); mark(); }, onclick: () => pick(i, run) }, iconOf(icon, 40), el('span', { textContent: words })));
  const box = document.body.appendChild(el('div', { id: 'code' }, el('h2', { textContent: title }), ...middle, el('div', { className: 'ask' }, ...all))); box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', title);
  const mark = () => all.forEach((b, i) => b.classList.toggle('at', i === at && !reel?.isOn())), pick = (i, run) => { if (over) return; at = i; mark(); emit('menu-pick'); run(); };
  const heard = (e) => { if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) close(); } else if (e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) all[at].click(); } };
  addEventListener('keydown', heard, true); mark();
  function close() { if (over) return; over = true; removeEventListener('keydown', heard, true); box.remove(); done(); }
  return { box, all, close, mark, step(keys, dt) {
    if (reel?.isOn()) { const to = reel.step(keys, dt); if (to) { at = 0; held = true; reel.leave(); mark(); emit('menu-move'); } return; }
    if (reel && !held && ((at === 0 && keys.side < 0) || keys.y < -.4)) { held = true; reel.enter(); mark(); emit('menu-move'); return; }
    const x = keys.side || Math.abs(keys.y) > .4 && Math.sign(keys.y); // side by side, or on a phone one under the other
    if (x && !held) { at = Math.max(0, Math.min(all.length - 1, at + x)); mark(); emit('menu-move'); } held = !!x; if (keys.jump) all[at].click();
  } };
}
const field = (props) => { const f = el('textarea', { rows: 3, autocomplete: 'off', spellcheck: false, ...props }); for (const type of ['keydown', 'keyup', 'keypress']) f.addEventListener(type, (e) => e.stopPropagation()); f.setAttribute('autocapitalize', 'characters'); return f; }; // the letters are not the game's keys

/** The letters of a code on drums over the field `text`, which keeps them and takes the typing. `changed()` is called when they are others. Of the keys: up and down roll the letter, left and right and a jump go to the next one,
 *  and step(keys, dt) is true when they go on to the buttons. */
function createReel(text, changed) {
  let at = 0, on = true, roll = 0, wait = 0;
  const codeOf = (s) => s.toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, LENGTH), code = () => codeOf(text.value);
  const drums = Array.from({ length: LENGTH }, () => el('span', {}, el('small'), el('b'), el('small'))), box = el('div', { className: 'reel' }, ...drums.map((d) => { d.ariaHidden = 'true'; return d; }), text);
  const next = (c, by) => { const i = c ? LETTERS.indexOf(c) : -1; return LETTERS[i < 0 ? (by > 0 ? 0 : LETTERS.length - 1) : (i + by + LETTERS.length) % LETTERS.length]; };
  const draw = () => { const now = code(); at = Math.min(at, now.length, LENGTH - 1); drums.forEach((d, i) => { const c = now[i] ?? '', lit = on && i === at; d.children[1].textContent = c || '·'; d.children[0].textContent = lit ? next(c, 1) : ''; d.children[2].textContent = lit ? next(c, -1) : ''; d.classList.toggle('at', lit); }); };
  const caret = () => { if (document.activeElement === text) text.setSelectionRange(at, at + 1); };
  const go = (i) => { at = Math.max(0, i); draw(); caret(); emit('menu-move'); };
  const turn = (by) => { const now = code(); text.value = now.slice(0, at) + next(now[at] ?? '', by) + now.slice(at + 1); draw(); caret(); changed(); emit('menu-move'); };
  /** From the letter `at` to the one beside it: true when there is none, and the buttons are next. */
  const move = (by) => { if (by > 0 && (at === LENGTH - 1 || !code()[at])) return true; if (by > 0 || at) go(at + by); return false; };
  const placeOf = (e) => { const i = drums.findIndex((d) => e.clientX < d.getBoundingClientRect().right); return i < 0 ? LENGTH - 1 : i; };
  text.addEventListener('input', () => { at = codeOf(text.value.slice(0, text.selectionStart)).length; on = true; draw(); changed(); });
  text.addEventListener('keydown', (e) => { const by = { ArrowUp: 1, ArrowDown: -1 }[e.key], to = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!by && !to || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); on = true; if (by) turn(by); else move(to); });
  text.addEventListener('click', (e) => { on = true; go(Math.min(placeOf(e), code().length)); });
  text.addEventListener('wheel', (e) => { e.preventDefault(); if (!e.deltaY) return; on = true; at = Math.min(placeOf(e), code().length); turn(e.deltaY < 0 ? 1 : -1); }, { passive: false });
  draw();
  return { box, isOn: () => on, leave() { on = false; draw(); }, enter() { on = true; roll = 0; at = Math.min(code().length, LENGTH - 1); draw(); }, step(keys, dt) {
    const y = Math.abs(keys.y) <= .4 ? 0 : -Math.sign(keys.y);
    if (y !== roll) { roll = y; wait = WAIT; if (y) turn(y); } else if (y && (wait -= dt) <= 0) { wait = AGAIN; turn(y); }
    if (keys.jump && !code()[at]) { turn(1); return false; } return keys.side ? move(keys.side) : keys.jump ? move(1) : false;
  } };
}

/** Shows the code. `send()` resolves to it, or to null when there is no connection, and then it can be tried again. `costs`: the first save of a speedrun, after which its time is no record: that is told first, and it is saved by the button. */
export function showCode({ send, costs }, done) {
  let code = null, back = null, busy = false;
  const text = field({ rows: 1, readOnly: true, className: 'big', onclick: () => text.select() }), note = el('p'); text.setAttribute('aria-label', L('Tallennuskoodi', 'Save code')); note.setAttribute('role', 'status');
  const name = (words) => { w.all[0].lastChild.textContent = words; };
  const save = async () => {
    if (busy) return; busy = true; text.value = '·····'; note.textContent = L('Tallennetaan…', 'Saving…'); code = await send(); busy = false; text.value = code ?? '–––––'; name(code ? L('Kopioi', 'Copy') : L('Yritä uudelleen', 'Try again'));
    note.textContent = code ? L('Jatka peliä tällä koodilla millä tahansa laitteella.', 'Go on with this code on any device.') : L('Ei yhteyttä. Peli on tallessa tällä laitteella.', 'No connection. The game is kept on this device.');
  };
  const copy = async () => {
    if (!code) { save(); return; }
    let went = false; try { await navigator.clipboard.writeText(code); went = true; } catch { text.focus({ preventScroll: true }); text.select(); try { went = document.execCommand('copy'); } catch { /* he copies it by hand: it is chosen already */ } } // a page in a frame may not have the clipboard
    if (went) { name(L('Kopioitu', 'Copied')); clearTimeout(back); back = setTimeout(() => name(L('Kopioi', 'Copy')), TOLD * 1000); }
  };
  const w = open(L('Tallennuskoodi', 'Save code'), [text, note], [{ icon: 'save', words: L('Kopioi', 'Copy'), run: copy }, { icon: 'back', words: L('Takaisin', 'Back'), run: () => w.close() }], done);
  if (costs) { text.value = '·····'; note.textContent = L('Jos tallennat, tämä speedrun ei pääse tulostaululle.', 'If you save, this speedrun won’t count for the leaderboard.'); name(L('Tallenna', 'Save')); } else save();
  return w.step;
}
/** Asks for a code. `read(text)` resolves to { game } or { fault } (saves.js, fetchGame); `take(game)` gets it as the window has gone. `asks`: the game being played would be lost, so a second press is asked for. */
export function askCode({ read, take, asks }, done) {
  let game = null, sure = false, busy = false;
  const text = field({ rows: 1, className: 'big', enterKeyHint: 'done', maxLength: 12 }), told = el('p', { textContent: '\u00a0' }); text.setAttribute('aria-label', L('Anna koodi', 'Enter the code')); told.setAttribute('role', 'status');
  const say = (words, bad) => { told.textContent = words || '\u00a0'; told.classList.toggle('bad', !!bad); }, name = (words) => { w.all[0].lastChild.textContent = words; w.all[0].classList.toggle('sure', sure); };
  const reel = createReel(text, () => { game = null; sure = false; name(L('Lataa', 'Load')); say(''); w.mark(); });
  const load = async () => {
    if (busy) return; if (!sure) { busy = true; const typed = text.value; say(L('Haetaan…', 'Loading…')); const got = await read(typed); busy = false; if (typed !== text.value || !w.box.isConnected) return; game = got.game ?? null; say(''); if (!game) { say(got.fault === 'net' ? L('Ei yhteyttä. Yritä uudelleen.', 'No connection. Try again.') : L('Koodi ei kelpaa. Tarkista merkit.', 'This code doesn’t work. Check the letters.'), true); return; } }
    if (asks && !sure) { sure = true; name(L('Korvaa nykyinen peli', 'Replace this game')); say(L('nykyinen peli hylätään', 'this game is lost')); return; }
    const chosen = game; w.close(); take(chosen);
  };
  const w = open(L('Anna koodi', 'Enter the code'), [reel.box, told], [{ icon: 'load', words: L('Lataa', 'Load'), run: load }, { icon: 'back', words: L('Takaisin', 'Back'), run: () => w.close() }], done, reel);
  if (matchMedia('(pointer: fine)').matches) text.focus();
  return w.step;
}
