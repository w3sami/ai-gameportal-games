// The start of a new game: four pictures of Viljo to choose the difficulty from, by
// arrows and jump, controller or touch, and under them a switch: does a long fall kill (falling.js). When the game has been played through there is another beside it, for the speedrun (speedrun.js), and
// while that is on, another picture before the four: the speedrun with the penalty, in which no difficulty counts. The easiest comes first. The last switch records the game (video.js). Over each picture is the fastest speedrun of everybody and whose it is (records.js). aria-label tells the rules of a level.
import { emit } from './events.js';
import { COMES, H, LOW, W, WIDE, card, createRecSwitch, createRunSwitch, createSwitch } from './choice-art.js';
import { LEVELS } from './difficulty.js';
import { L, language } from './words.js';
import { iconOf } from './icons.js';
import { bestOf, timeText } from './speedrun.js';
import { fastestOf, loadFastest } from './records.js';

export const NAMES = { noob: 'EZ', easy: 'MID', mid: 'HARD', hard: "80's", penalty: '+5 s' };
export const wordsOf = (level) => ({
  noob: L('siivottu huone täyttää kaikki kymmenen elämää', 'cleaning a room refills all ten lives'), easy: L('siivottu huone antaa yhden elämän takaisin', 'cleaning a room gives back one life'),
  mid: L('taloon piilotetut naamat antavat yhden elämän takaisin', 'faces hidden in the house give back one life'), hard: L('kymmenen elämää koko peliin', 'ten lives for the whole game'),
  penalty: L('elämät eivät kulu, ja kuolemasta tulee viisi sekuntia lisää aikaan', 'endless lives, and each death adds five seconds to the time'),
})[level];
const REC = 'hangover.rec'; // whether the last new game was to be recorded
const recWished = () => { try { return localStorage.getItem(REC) === '1'; } catch { return false; } };
const keepRec = (on) => { try { localStorage.setItem(REC, on ? '1' : '0'); } catch { /* asked for again */ } };
const nearest = (list, far) => list.reduce((a, b) => (a && far(a) <= far(b) ? a : b), null);
/** Shows the pictures over the game. `at` is the level offered first and `falls` and `run` how the switches are, `run` undefined when there is none, and `penalty` whether its picture was chosen last; `done(level, falls, run, penalty)` gets
 *  the chosen ones. `video` is that of video.js, or null for no switch: the game begins once it records, and if it does not, its switch goes off and the choice goes on.
 *  `load(back)` opens the window for the code of a saved game, and back() tells that it is gone; null for no button.
 *  Returns step(keys, t), called while the choice is open. step.close() takes it away. */
export function createChoice(at, falls, run, penalty, done, video = null, load = null) {
  const box = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'choice' })); box.setAttribute('role', 'group');
  const own = LEVELS.indexOf(at) + 1; // the number of its card: 0 is that of the penalty, and those of the difficulties come after it
  let chosen = run && penalty ? 0 : own, held = true, over = false, low = false, last = null, lever = 0, rec = !!video && (video.isOn() || recWished()); // low: he is at the switches, `lever` which of them
  /** The card i was chosen. A video that is being made already goes on, or he begins a new one: that is asked first. */
  const finish = (i) => { if (over) return; if (video?.isOn()) ask(i); else go(i, rec ? video.begin : null); };
  async function go(i, film) {
    over = true;
    if (film && !await film().catch(() => false)) { rec = over = false; box.classList.remove('asking'); asked?.row.remove(); asked = null; return; }
    removeEventListener('keydown', enter, true); box.remove(); done(LEVELS[i - 1] ?? at, falls, !!run, i === 0);
  }
  let asked = null; // the question of the video while it is open: { row, all: its buttons, n: which of them }
  function ask(i) {
    const row = box.appendChild(Object.assign(document.createElement('div'), { className: 'ask' })); box.classList.add('asking');
    asked = { row, n: 0, all: [['rec', L('Uusi nauhoitus', 'New recording'), video.renew], ['play', L('Jatka samaa', 'Keep recording'), video.begin]].map(([icon, words, film], n) => {
      const b = row.appendChild(document.createElement('button')); b.append(iconOf(icon, 84), words); b.tabIndex = -1; b.onpointerdown = (e) => e.preventDefault(); b.onpointerenter = () => { asked.n = n; };
      b.onclick = () => { if (!over) { go(i, film); emit('menu-pick'); } }; return b;
    }) };
  }
  const press = () => { if (over) return; if (asked) { asked.all[asked.n].click(); return; } if (low) levers[lever].turn(); else finish(chosen); emit('menu-pick'); };
  const enter = (e) => { if (!box.hidden && (e.code === 'Enter' || e.code === 'NumpadEnter')) { e.preventDefault(); if (!e.repeat) press(); } };
  addEventListener('keydown', enter, true);
  const ratio = Math.min(2, devicePixelRatio || 1);
  const cards = ['penalty', ...LEVELS].map((level, i) => {
    const slot = box.appendChild(Object.assign(document.createElement('div'), { className: 'slot' })), top = slot.appendChild(Object.assign(document.createElement('div'), { className: 'top' }));
    const b = slot.appendChild(document.createElement('button')), c = b.appendChild(document.createElement('canvas')); c.width = W * ratio; c.height = H * ratio;
    b.tabIndex = -1; b.onpointerdown = (e) => { e.preventDefault(); chosen = i; low = false; }; b.onpointerenter = () => { chosen = i; low = false; }; b.onclick = () => { finish(i); emit('menu-pick'); };
    const best = bestOf(level === 'penalty' ? null : level);
    return { slot, top, b, g: c.getContext('2d'), level, lit: 0, best: best === null ? '' : timeText(best) };
  });
  /** The fastest of everybody over each: a dash where nobody has one yet, and nothing where it is not known. */
  function tellFastest() {
    for (const { top, level } of cards) {
      const q = fastestOf(level); if (q === undefined) continue; const line = document.createElement('div'), who = document.createElement('small'); line.append(iconOf('clock', 30), q ? timeText(q.time) : '–:––'); who.textContent = q?.name ?? ''; top.replaceChildren(line, who); top.classList.toggle('none', !q);
      top.setAttribute('aria-label', q ? `${L('Nopein speedrun', 'Fastest speedrun')} ${timeText(q.time)}, ${q.name}` : L('Ei vielä speedrunia', 'No speedrun yet'));
    }
  }
  tellFastest(); loadFastest().then(tellFastest);
  const row2 = box.appendChild(Object.assign(document.createElement('div'), { className: 'option' }));
  const levers = [{ words: () => L('Pitkä pudotus tappaa', 'Long falls kill'), on: () => falls, turn: () => { falls = !falls; }, draw: createSwitch(falls) }];
  if (run !== undefined) levers.push({ words: () => L('Speedrun: peli on kellotettu', 'Speedrun: the game is timed'), on: () => run, turn: () => { run = !run; suit(); }, draw: createRunSwitch(run) });
  if (video) levers.push({ words: () => L('Nauhoita peli videoksi', 'Record the game as a video'), on: () => rec, turn: () => { rec = !rec; keepRec(rec); }, draw: createRecSwitch(rec) });
  levers.forEach((l, i) => {
    const b = l.b = row2.appendChild(document.createElement('button')), pic = b.appendChild(document.createElement('canvas')); l.g = pic.getContext('2d'); pic.width = WIDE * ratio; pic.height = LOW * ratio;
    b.setAttribute('role', 'switch'); b.tabIndex = -1; b.onpointerdown = (e) => e.preventDefault(); b.onpointerenter = () => { low = true; lever = i; }; b.onclick = () => { if (over) return; l.turn(); emit('menu-pick'); };
  });
  /** The pictures that go with how the switches are. */
  function suit() {
    if (!run && !chosen) chosen = own; cards[0].b.hidden = cards[0].slot.hidden = !run; box.classList.toggle('five', !!run);
  }
  suit(); row2.dataset.many = levers.length;
  const saved = load && box.appendChild(Object.assign(document.createElement('button'), { className: 'saved', tabIndex: -1, onpointerdown: (e) => e.preventDefault(), onclick: () => { if (over || asked) return; emit('menu-pick'); box.hidden = true; load(() => { box.hidden = false; }); } })), word = document.createElement('span'); saved?.append(iconOf('load', 32), word);
  let spoken = null; // the language that the labels are in
  function label() {
    spoken = language(); word.textContent = L('Lataa', 'Load'); box.setAttribute('aria-label', L('Vaikeustaso', 'Difficulty')); tellFastest();
    for (const { b, level } of cards) b.setAttribute('aria-label', `${NAMES[level]}: ${wordsOf(level)}`); for (const l of levers) l.b.setAttribute('aria-label', l.words());
  }
  const step = (keys, t) => {
    if (spoken !== language()) label();
    const seen = cards.filter(({ b }) => !b.hidden); // a narrow screen has them in rows of two, so up and down go to the nearest there is
    const x = Math.abs(keys.x) > .2 ? Math.sign(keys.x) : 0, y = !x && Math.abs(keys.y) > .4 ? Math.sign(keys.y) : 0;
    if (asked) { if (x && !held) { emit('menu-move'); asked.n = Math.max(0, Math.min(1, asked.n + x)); } held = !!(x || y); asked.all.forEach((b, i) => b.classList.toggle('at', i === asked.n)); if (keys.jump) press(); return; }
    if ((x || y) && !held) { emit('menu-move'); if (low) { if (y < 0) low = false; else if (levers[lever + x]) lever += x; } else { const spot = (c) => [c.b.offsetLeft + c.b.offsetWidth / 2, c.b.offsetTop], [cx, cy] = spot(cards[chosen]), to = x ? cards[chosen + x] : nearest(seen.filter((c) => (spot(c)[1] - cy) * y > 9), (c) => Math.abs(spot(c)[1] - cy) * 9 + Math.abs(spot(c)[0] - cx)); if (to && !to.b.hidden) chosen = cards.indexOf(to); else if (y > 0) { low = true; lever = levers.length > 1 && cx > box.offsetWidth / 2 ? 1 : 0; } } }
    held = !!(x || y); const dt = Math.min(.05, t - (last ?? t)); last = t;
    levers.forEach(({ b, g, on, draw }, i) => { b.classList.toggle('at', low && lever === i); b.setAttribute('aria-checked', on()); g.setTransform(ratio, 0, 0, ratio, 0, 0); draw(g, on(), t, dt); });
    cards.forEach((c, i) => {
      const { b, g, level } = c; c.lit = Math.max(0, Math.min(1, c.lit + (i === chosen ? dt / (COMES[level] ?? .7) : -dt / .25)));
      b.setAttribute('aria-pressed', i === chosen && !low); g.setTransform(ratio, 0, 0, ratio, 0, 0);
      card(g, level, NAMES[level], i === chosen ? t : 0, c.lit, run ? c.best : '');
    });
    if (keys.jump) press();
  };
  step.close = () => { over = true; removeEventListener('keydown', enter, true); box.remove(); };
  return step;
}
