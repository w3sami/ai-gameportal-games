// the machine room of the lift: two counterweights on one rope, so that one comes down
// when the other goes up, cogwheels to climb by, and a cog that runs round the biggest
import { cable, cableAt, runner, runnerAt, spanner, spannerAt, weight, weightAt } from '../enemies/lift-second.js';
import { shaft } from '../furniture/lift-first.js';
import { beam, belts, girder, hub, bracket, oils, rails, relays, ropeway, step, toolboard, wall, wheel, winch, window } from '../furniture/lift-second.js';
import { BEAM, BIG, FAR, HUB, OILS, RELAYS, RIGHT, SHAFT, SMALL, STEP_LEFT, STEP_RIGHT, WEIGHTS, WINCH, standing } from './lift-second-plan.js';

export default {
  name: 'Hissi 3. krs', wall,
  build(room) {
    const stands = (look, [x, up, w]) => room.furniture(look, x, w, up, [up]), hangs = (look, [x, up, w]) => room.furniture(look, x, w, 0, [up], { up });
    const turns = (w, color) => room.furniture(wheel, w.x - standing(w), standing(w) * 2, 0, [w.top], { up: w.top, wheel: w, color });
    room.furniture(shaft, SHAFT[0], SHAFT[1] - SHAFT[0], 11.5, []);
    room.furniture(girder, SHAFT[0] - .36, .36, 11.5, []);
    room.furniture(girder, SHAFT[1], .36, 11.5, [], { button: true });
    room.furniture(ropeway, 0, 0, 0, []);
    room.furniture(window, 4.9, 0, 0, [], { up: 9.75 });
    room.furniture(bracket, 18.7, 0, 0, [], { up: 11.5 });
    for (const x of [WEIGHTS.left, WEIGHTS.right]) room.furniture(rails, x, 0, 0, []);
    hangs(step, STEP_LEFT);
    hangs(step, STEP_RIGHT);
    // the left side
    room.furniture(toolboard, 1.65, 0, 0, [], { up: 1.15 });
    hangs(oils, OILS);
    stands(winch, WINCH);
    // the right side
    hangs(beam, BEAM);
    stands(relays, RELAYS);
    turns(SMALL, '#b8784a'); turns(BIG, '#7f8d9c'); turns(RIGHT, '#b8784a'); turns(FAR, '#7f8d9c');
    room.furniture(belts, 0, 0, 0, []);
    room.furniture(hub, HUB.x, 0, 0, [], { up: HUB.up });
    room.trash([[1.75, SMALL.top, 'banana'], [1.05, OILS[1], 'pizza'], [7.4, STEP_LEFT[1], 'can'], [12.6, STEP_RIGHT[1], 'cup'], [18.7, FAR.top, 'sock'], [14.3, BEAM[1], 'noodles']]);

    const hold = room.knob('vastapaino', 'lepo päissä (s)', [1.6, .8, 4]), go = room.knob('vastapaino', 'matkan kesto (s)', [1.5, .8, 4]);
    for (const side of [-1, 1]) room.hazard('vastapaino', weightAt(side, hold, go), weight);
    room.hazard('karannut hammasratas', runnerAt(room.knob('karannut hammasratas', 'kierroksen kesto (s)', [4.6, 2.5, 10])), runner);
    room.hazard('irronnut vaijeri', cableAt(room.knob('irronnut vaijeri', 'lepo (s)', [1.7, .8, 5]), room.knob('irronnut vaijeri', 'viuhumisen kesto (s)', [2.6, 1.6, 6])), cable);
    room.hazard('kärrynpyöriä heittävä jakoavain', spannerAt(room.knob('kärrynpyöriä heittävä jakoavain', 'lepo heittojen välissä (s)', [.4, .15, 2])), spanner);
  },
};
