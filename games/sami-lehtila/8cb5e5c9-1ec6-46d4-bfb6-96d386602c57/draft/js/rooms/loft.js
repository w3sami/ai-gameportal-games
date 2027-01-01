// the loft: Viljo's secret den in the attic, which only the passage leads to. Nobody has to clean it, so it has no trash.
// Three buttons choose its mood and a fourth asks for a dance while the disco is on, the mirror ball has a switch of its own, and the waterbed gives way under him
import { ballSwitch, bedFrame, guitar, lavaShelf, light, mattress, mattressAt, mirrorBall, moodSwitches, neonMug, poster, speaker, tape, television, wall } from '../furniture/loft.js';
import { BALL, BALL_SWITCH, BED, DANCE, LAVA, MOODS, NEON, REACH, SHELF, SPEAKER, TAPE, TV, splash, switched } from './loft-plan.js';

export default {
  wall, still: true,
  build(room) {
    const mood = { mind: 'valaistus' };
    room.mind('valaistus', switched, { stays: true }); room.mind('vesisänky', splash);
    room.furniture(guitar, 1.55, 0, 0, [], { up: 6.1 });
    room.furniture(neonMug, NEON.x, 0, 0, [], { up: NEON.up });
    room.furniture(poster, 5.65, 1.9, 1.95, [], { up: 3.85, of: 'car' });
    room.furniture(poster, 10.35, 1.95, 2.5, [], { up: 4.1, of: 'band' });
    room.furniture(television, TV.x, TV.w, TV.h, [TV.up + TV.h], { ...mood, up: TV.up });
    room.furniture(speaker, SPEAKER.x, SPEAKER.w, SPEAKER.h, [SPEAKER.h], mood);
    room.furniture(lavaShelf, SHELF.x, SHELF.w, 0, [SHELF.up], { ...mood, up: SHELF.up, lamp: LAVA - SHELF.x });
    room.furniture(bedFrame, BED.x, BED.w, BED.h, []);
    room.hazard('vesipatja', mattressAt(room.ledge(BED.x + .14, BED.feet, BED.soft - .28, { sink: BED.sink })), mattress, { mind: 'vesisänky' }); // harmless; drawn over the straight edge of its level
    room.furniture(mirrorBall, BALL.x, 0, 0, [], { ...mood, up: BALL.up });
    room.furniture(moodSwitches, MOODS[0][1], 3.05, 0, [], { ...mood, up: REACH });
    room.furniture(ballSwitch, BALL_SWITCH, 0, 0, [], { ...mood, up: REACH });
    for (const [name, x] of MOODS) room.press(name, x, { w: .75 });
    room.press(DANCE.name, DANCE.x, { w: .75, ...mood, open: (s) => s?.mood === 'disco' });
    room.dance((s) => s?.ask, mood); room.shutPassage((s) => s?.dance, mood);
    room.furniture(tape, TAPE.x, TAPE.w, 0, [], mood);
    room.press('diskopallo', BALL_SWITCH, { w: .75 });
    room.lie('vesisänky', BED.x + 1.75, { up: BED.feet, w: BED.soft - .2 });
    room.music((s) => ({ chill: 'chill', disco: 'disco' })[s?.mood] ?? null, mood);
    room.light('tunnelma', light, mood);
  },
};
