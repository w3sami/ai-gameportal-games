// Keyboard and controller through the gamepad plugin, touch through the
// joystick plugin, all read as one { x, y, jump, held }.
// The plugins come from another address: the game shows itself at once and he
// starts to listen when they are here.
const plugins = Promise.all([import('https://plugins.game.bigbools.fi/gamepad/v1/index.js'), import('https://plugins.game.bigbools.fi/joystick/v1/index.js')]);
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

export function createInput(canvas, jumpButton) {
  let controls = NO_CONTROLS, stick = NO_STICK;
  const setUp = ([{ createControls }, { createJoystick }]) => {
    controls = createControls({ id: 'over-the-hangover', lang: 'fi', inputs: [
      glide('left', L('Vasen', 'Left'), ['ArrowLeft', 'KeyA'], ['LS-Left', 'Left']),
      glide('right', L('Oikea', 'Right'), ['ArrowRight', 'KeyD'], ['LS-Right', 'Right']),
      digital('up', L('Ylös', 'Up'), ['ArrowUp', 'KeyW'], ['LS-Up', 'Up']),
      digital('down', L('Alas', 'Down'), ['ArrowDown', 'KeyS'], ['LS-Down', 'Down']),
      digital('jump', L('Hyppy', 'Jump'), ['Space'], ['A']),
      digital('walk', L('Kävely (pidä)', 'Walk (hold)'), ['ShiftLeft', 'ShiftRight'], ['LB']),
      digital('map', L('Koko talo', 'Whole house'), ['KeyM'], ['Back', 'Y']),
      digital('arrows', L('Reittinuolet', 'Route arrows'), ['KeyN'], ['X']),
      digital('debug', L('Debug', 'Debug'), ['KeyB'], []),
      digital('controls', L('Ohjaimet', 'Controls'), ['KeyC'], ['Start']),
    ] });
    stick = createJoystick({ target: canvas, radius: 60 });
  };
  const ready = plugins.then(setUp);
  addEventListener('keydown', (e) => { if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault(); });
  let top = 1, lastPush = 0, frameTime = 0; // top: the share of full speed allowed now
  let touchHeld = false, touchPressed = false;
  jumpButton.addEventListener('pointerdown', () => { touchHeld = touchPressed = true; });
  for (const type of ['pointerup', 'pointercancel']) addEventListener(type, (e) => { if (e.target === jumpButton) touchHeld = false; });
  const sign = (v) => (Math.abs(v) > .45 ? Math.sign(v) : 0);
  return {
    ready, // rejects if the plugins did not come
    drawStick: (g) => stick.draw(g),
    hasPad: () => controls.pad.connected,
    isOpen: () => controls.isOpen(),
    open: () => controls.open(),
    poll: (dt) => { frameTime = dt; controls.poll(dt); },
    pressed: (id) => !controls.isOpen() && controls.pressed(id),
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
