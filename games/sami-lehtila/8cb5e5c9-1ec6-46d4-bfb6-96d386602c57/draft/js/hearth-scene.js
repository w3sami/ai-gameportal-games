// The scene that up plays beside the chimney of the thick smoke (thought.js, asksWhy): the picture goes to the mouth of the chimney, down
// through the floors and to the hearth that makes the smoke, and cuts back to him. A jump or a tap passes it. The smoke and the hearth sound as they do elsewhere in the game (smoke-puff, crackle), and each is the louder the nearer the picture is to it. No DOM.
import { CHIMNEYS, FLOORS } from './house.js';
import { emit } from './events.js';
import { DIP, atHearth, atMouth, between, cutBack, mix, mouthOf, smooth } from './pan.js';

const MOUTH = .9, STAY = .5, DOWN = 3.6, LOOK = 2, HELD = .5; // seconds: to the mouth, there, down, at the hearth; HELD: no press passes it before this
const PUFFS = [.45, 1.15, 1.85, 2.55], SNAPS = 6 / 60; // seconds from the beginning; the chance of a snap at each step, as of any burning hearth (moments.js)
/** `cam`: where the picture is as it begins. `since`: from then on the hazards of the rooms are out of sight. */
export function createHearthScene(t0, cam) {
  const { x } = CHIMNEYS.find((c) => c.thick), from = { ...cam }, top = mouthOf(x), down = t0 + MOUTH + STAY; let back = down + DOWN + LOOK, puffed = 0;
  const way = (t) => smooth((t - down) / DOWN), spot = { x, y: top }, hearth = FLOORS.ground - 1;
  /** Heard as far from him as the picture is from the height y: he stands where the picture began. */
  const sound = (name, y) => emit(name, { x: from.x, y: from.y + Math.abs(y - spot.y) });
  return {
    id: 'hearth', on: false, since: t0, spot,
    /** Goes on. True as it is over. */
    step(t) {
      this.on = t < back; spot.y = mix(top, hearth, way(t));
      while (puffed < PUFFS.length && this.on && t >= t0 + PUFFS[puffed]) { puffed++; sound('smoke-puff', top); }
      if (this.on && t >= down && Math.random() < SNAPS) sound('crackle', hearth);
      return t >= back + DIP;
    },
    /** True if it was passed now. */
    skip(t) { if (t <= t0 + HELD || t >= back) return false; back = t; return true; },
    end() {},
    camera(W, H, t) { return between(between(from, atMouth(x, 1, W, H), smooth((t - t0) / MOUTH)), atHearth(x, FLOORS.ground, W, H), way(t)); },
    draw(g, W, H, t) { cutBack(g, W, H, t, back); },
  };
}
