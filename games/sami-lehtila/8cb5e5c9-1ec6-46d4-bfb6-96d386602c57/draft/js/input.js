// Keyboard and controller through the gamepad plugin, touch through the
// joystick plugin, all read as one { x, y, jump, held }.
// The plugins come from another address: the game shows itself at once and he
// starts to listen when they are here.
import { nearest, onLanguage } from './words.js';

const plugins = Promise.all([import('https://plugins.game.bigbools.fi/gamepad/v1/index.js'), import('https://plugins.game.bigbools.fi/joystick/v1/index.js'), isMaker()]);
/** The debug mode and the gizmos are the makers': on their own machine, and on the portal where the game may be changed. Nobody else has the keys (Sami 1.1.2027). */
async function isMaker() {
  const { hostname } = location; if (['localhost', '127.0.0.1'].includes(hostname)) return true;
  if (!hostname.endsWith('.bigbools.fi') || window.parent === window) return false;
  try { const { portal } = await import('https://plugins.game.bigbools.fi/portal-events/v1/index.js'); await portal.ready; return portal.canWrite; } catch { return false; }
}
// what stands in for them until then
const NO_CONTROLS = { pad: { connected: false }, isOpen: () => false, open() {}, poll() {}, pressed: () => false, held: () => false, value: () => 0 };
const NO_STICK = { active: false, x: 0, y: 0, draw() {} };

const L = (fi, en) => ({ fi, en });
const digital = (id, label, keys, pad) => ({ id, label, type: 'digital', keys, pad });
// a key or the d-pad glides towards its value, so a tap is a slow step and a
// held key gathers into a run; the stick is read as it is
const GLIDE = { rise: .4, fall: .12 };
const glide = (id, label, keys, pad) => ({ id, label, type: 'simulated', inertia: GLIDE, keys, pad });

// The share of the running speed that the walk button allows.
const WALK = .33;
const PUSH = .08; // of a push of left or right: so much up or down is a new push, or the end of one

/** `taken`: keys that are not the game's here. */
export function createInput(canvas, jumpButton, taken = []) {
  let controls = NO_CONTROLS, stick = NO_STICK;
  let maker = false;
  const setUp = ([{ createControls }, { createJoystick }, own]) => {
    maker = own;
    controls = createControls({ id: 'over-the-hangover', lang: nearest(), inputs: [
      glide('left', L('Vasen', 'Left'), ['ArrowLeft', 'KeyA'], ['LS-Left', 'Left']),
      glide('right', L('Oikea', 'Right'), ['ArrowRight', 'KeyD'], ['LS-Right', 'Right']),
      digital('up', L('Ylös', 'Up'), ['ArrowUp', 'KeyW'], ['LS-Up', 'Up']),
      digital('down', L('Alas', 'Down'), ['ArrowDown', 'KeyS'].filter((k) => !taken.includes(k)), ['LS-Down', 'Down']),
      digital('jump', L('Hyppy', 'Jump'), ['Space'], ['A']),
      digital('walk', L('Kävely (pidä)', 'Walk (hold)'), ['ShiftLeft', 'ShiftRight'], ['LB', 'X']),
      digital('map', L('Kartta', 'Map'), ['KeyM'], ['Back', 'Y']),
      digital('pause', L('Tauko', 'Pause'), ['KeyP'], ['Start']),
      digital('rec', L('Nauhoitus', 'Record'), ['KeyR'], ['RB']),
      ...(maker ? [digital('debug', L('Debug', 'Debug'), ['KeyB'], ['LT']), digital('gizmos', L('Gizmot', 'Gizmos'), ['KeyG'], ['RT'])] : []),
      digital('controls', L('Ohjaimet', 'Controls'), ['KeyC'], []),
    ] });
    onLanguage(() => controls.setLang?.(nearest())); stick = createJoystick({ target: canvas, radius: 60 });
  };
  const ready = plugins.then(setUp);
  addEventListener('keydown', (e) => { if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault(); });
  let top = 1, lastPush = 0, frameTime = 0; // top: the share of full speed allowed now
  const padMoves = () => [...navigator.getGamepads?.() ?? []].some((p) => p && (p.buttons.some((b) => b.pressed) || p.axes.some((a) => Math.abs(a) > .5)));
  let byPad = false; for (const type of ['keydown', 'pointerdown']) addEventListener(type, (e) => { if (e.isTrusted) byPad = false; }, true);
  const hidden = new Set(); let every = null; // inputs left out of the controls window, and the plugin's own list of all
  let touchHeld = false, touchPressed = false;
  jumpButton.addEventListener('pointerdown', () => { touchHeld = touchPressed = true; });
  for (const type of ['pointerup', 'pointercancel']) addEventListener(type, (e) => { if (e.target === jumpButton) touchHeld = false; });
  const pushes = { left: { on: false, mark: 0 }, right: { on: false, mark: 0 } }; // mark: the highest since the push, or the lowest since it was let go
  function pushed(id) {
    const p = pushes[id], v = controls.value(id);
    if (p.on) { p.mark = Math.max(p.mark, v); if (v < p.mark - PUSH) { p.on = false; p.mark = v; } return false; }
    p.mark = Math.min(p.mark, v); if (v < p.mark + PUSH) return false; p.on = true; p.mark = v; return true;
  }
  const sign = (v) => (Math.abs(v) > .45 ? Math.sign(v) : 0);
  return {
    ready, // rejects if the plugins did not come
    drawStick: (g) => stick.draw(g),
    isMaker: () => maker,
    hasPad: () => controls.pad.connected,
    /** Was a controller the last he played with, and the name of its button for a jump. */
    padNow: () => ({ on: byPad, jump: controls.sourcesOf?.('jump').find((q) => /^(A|B|X|Y|[LR][BTS]|Back|Start)$/.test(q)) ?? 'A' }),
    /** Is a button of a controller down, or its stick pushed? */
    padMoves,
    isOpen: () => controls.isOpen(),
    open: () => { if (controls.inputs) controls.inputs = (every ??= controls.inputs).filter((i) => !hidden.has(i.id)); controls.open(); },
    /** Whether the controls window lists an input. */
    offer(id, on) { if (on) hidden.delete(id); else hidden.add(id); },
    poll: (dt) => { frameTime = dt; controls.poll(dt); if (!byPad && controls.pad.connected && padMoves()) byPad = true; },
    pressed: (id) => !controls.isOpen() && controls.pressed(id),
    /** Was left or right pushed just now, -1, 0 or 1? Asked once a frame. They glide, and a tap never gets as far as `pressed`: a push is told by the rise. */
    side: () => pushed('right') - pushed('left'),
    read() {
      const jump = controls.pressed('jump') || touchPressed;
      touchPressed = false;
      const touch = stick.active && matchMedia('(pointer: coarse)').matches;
      const x = (controls.value('right') - controls.value('left')) || (touch ? stick.x : 0);
      // the limit rises gradually, and not while the push is fading: letting go of
      // the walk button and the arrow together must not lurch forward
      const push = Math.abs(x);
      if (controls.held('walk')) top = WALK;
      else if (push >= lastPush) top = Math.min(1, top + frameTime / GLIDE.rise);
      lastPush = push;
      return {
        x: Math.max(-top, Math.min(top, x)),
        y: (controls.held('down') - controls.held('up')) || (touch ? sign(stick.y) : 0),
        jump, held: controls.held('jump') || touchHeld,
      };
    },
  };
}
