// The scene as the hearth in the west has caught fire: the picture goes from it up through the floors to its chimney, where a
// great puff of smoke makes the stork (roof.js) cough and fly off, and cuts back to him. A jump or a tap passes it. No DOM.
import { CHIMNEYS, FLOORS } from './house.js';
import { LIT } from './danger.js';
import { STORK } from './roof.js';
import { SQUAWK } from './enemies/roof.js';
import { emit } from './events.js';
import { DIP, atHearth, atMouth, between, cutBack, mix, mouthOf, smooth } from './pan.js';

const NEAR = .7, STAY = .4, UP = 2.8, SMOKES = .3, LEAVES = 1.7, GONE = 2.7; // seconds: to the hearth, there, up, from that to the smoke, to the stork's leaving, and to the end
const TELLS = [[0, 'smoke-puff'], [.5, 'stork-cough'], [1.1, 'stork-cough'], [LEAVES, 'stork-leaves'], [LEAVES + SQUAWK, 'stork-squawk']]; // seconds from the smoke
/** `cam`: where the picture is as it begins. `since`: from then on the hazards of the rooms are out of sight. */
export function createSmokeScene(t0, p, cam) {
  const { id, x } = CHIMNEYS[0], from = { ...cam }, top = mouthOf(x), rise = t0 + NEAR + STAY, smokes = rise + UP + SMOKES, leaves = smokes + LEAVES; let back = leaves + GONE, told = 0;
  const mind = (m) => { p.minds = { ...p.minds, [STORK]: m }; }, way = (t) => smooth((t - rise) / UP), spot = { x, y: FLOORS.first - 1 };
  LIT[id] = smokes; mind({ at: smokes - 1.6, aim: [-.5, .15], face: -1 });
  return {
    id: 'smoke', on: false, since: t0, spot,
    /** Goes on. True as it is over. */
    step(t) {
      while (told < TELLS.length && t < back && t >= smokes + TELLS[told][0]) emit(TELLS[told++][1]);
      if (t >= leaves) mind({ off: leaves, face: -1 }); else if (t >= smokes + .35) mind({ smoked: true, face: -1 });
      this.on = t < back; spot.y = mix(FLOORS.first - 1, top, way(t)); return t >= back + DIP;
    },
    /** True if it was passed now. */
    skip(t) { if (t >= back) return false; back = t; return true; },
    /** What has to be so afterwards, however short it was cut. */
    end() { mind({ off: Math.min(leaves, back - 99), face: -1 }); LIT[id] = Math.min(smokes, back - 9); },
    camera(W, H, t) {
      const c = between(between(from, atHearth(x, FLOORS.first, W, H), smooth((t - t0) / NEAR)), atMouth(x, 2.6, W, H), way(t)), k = smooth((t - leaves) / 2.2); // after the stork
      return { x: c.x - 3.4 * k, y: c.y - 1.8 * k, scale: c.scale };
    },
    draw(g, W, H, t) { cutBack(g, W, H, t, back); },
  };
}
