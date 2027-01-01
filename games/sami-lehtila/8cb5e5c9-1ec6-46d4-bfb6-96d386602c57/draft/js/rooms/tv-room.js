// the TV room: whatever is on the television comes out of it. It shares its power with the
// popcorn maker, so they take turns. Landing on the back of the recliner throws its
// footrest out, and that kicks the football through the hoop on the wall, which frees a
// key. The key falls on the television and knocks it out, until the remote control brings
// the picture of the books. In a clean room that has calmed down the last ball waits for its kick
import { CACTUS_TIME, CORNS, FLAKES, airing, ball, ballAt, ballPath, blizzard, blizzardAt, cactus, cactusAt, corn, cornAt, dazed, dazedAt, flake, flakeAt, hoop, hoopAt, libraryKey, net, sitter, snowTime, surge, surgeAt } from '../enemies/tv-room.js';
import { archLamp, cable, poster, recliner, rug, shelf, sofa, television } from '../furniture/tv-room.js';
import { poly, ring } from '../props.js';
import { CHAIR, LEVELS, SOFA, TV, programme } from './tv-room-plan.js';

// Whether the picture of the books is known. The look of the quest item is told that, and
// the television, which is drawn as a hazard so that it can be picked by a click, is not.
let known = false;
export default {
  items: { libraryKey, code: (g, t, got) => { known = got; } },
  // rings within rings on the paper
  wall: { paper: ['#7a4a34', '#86543a', '#b9804c'], panel: ['#d09a55', '#5a3524', '#4b2a1c', '#70452e', '#2f1a12'], first: 3.8,
    motif: (g, c) => { poly(g, c, ...ring(10, .3)); poly(g, '#7a4a34', ...ring(10, .22)); poly(g, c, ...ring(8, .13)); } },
  build(room) {
    const SET = 'televisio', SNOW = 'lumihiutale', BALL = 'jalkapallo', CACTUS = 'karannut kaktus', CORN = 'poksuva popcorn', mind = { mind: 'sitter' };
    const only = room.knob(SET, 'ohjelma: 0 kaikki, 1 lumi, 2 pallo, 3 kaktus', [0, 0, 3]), speed = room.knob(SNOW, 'putoamisnopeus', [2.7, 1.5, 6]);
    const path = ballPath(room.knob(BALL, 'lentokorkeus', [10.2, 6, 10.8]), room.knob(BALL, 'ensimmäisen pompun korkeus', [4.9, 1, 6]));
    const air = airing(programme(only, { snow: snowTime(speed), football: path.time, desert: CACTUS_TIME }));
    room.mind('sitter', sitter(air, path, room.knob(BALL, 'potkun kaaren korkeus', [7.2, 6.4, 8.2])), { stays: true }); // the television stays knocked out as long as the key is loose
    room.furniture(rug, 6.6, 7, 0, []);
    room.furniture(poster, 1.6, 1.8, 0, [], { up: 7.9, film: 'saucer' });
    room.furniture(archLamp, 18.1, 0, 0, []);
    const [back] = LEVELS.map(([a, b, up], i) => room.ledge(a, up, b - a, i ? undefined : { sink: .14 }));
    room.furniture(recliner, CHAIR, 2.45, 2.6, [], { ...mind, back });
    room.ledge(TV.x - TV.left, TV.top, TV.left + TV.right);
    room.furniture(sofa, SOFA.x, SOFA.w, SOFA.top, [SOFA.top], { ...mind, air });
    room.furniture(cable, 0, 0, 0, []);
    room.furniture(shelf, 4.6, 2.8, 0, [5.3], { up: 5.3, holds: 'tapes' });
    room.furniture(shelf, 12.9, 2.5, 0, [5.4], { up: 5.4, holds: 'speaker' });
    room.furniture(shelf, 8.5, 3, 0, [8], { up: 8, holds: 'projector' });
    room.furniture(shelf, 15.9, 2.2, 0, [8.1], { up: 8.1, holds: 'lava' });
    room.trash([[3.3, 2.6, 'banana'], [5.1, 5.3, 'pizza'], [10.65, TV.top, 'can'], [14.75, 5.4, 'chips'], [9.1, 8, 'bottle'], [17.4, 8.1, 'sock']]);

    room.hazard(SET, dazedAt, (g, s, t) => { television(g, t, known, (at) => air(at, s), s.over); if (!known) dazed(g, s, t); }, mind);
    room.hazard('lumipyry', blizzardAt(air), blizzard, mind);
    room.hazard('koripallokori', hoopAt, hoop, mind);
    room.hazard('sähkö johdossa', surgeAt(air), surge, mind);
    for (const f of FLAKES) room.hazard(SNOW, flakeAt(air, f, speed), flake, mind);
    room.hazard(CACTUS, cactusAt(air, room.knob(CACTUS, 'hypyn korkeus', [.3, .1, 1.5])), cactus, mind);
    const high = room.knob(CORN, 'lennon korkeus', [4.1, 1.5, 7]), higher = room.knob(CORN, 'korkeimpien lennon korkeus', [8.4, 4, 9]);
    for (const c of CORNS) room.hazard(CORN, cornAt(air, c, c[2] ? higher : high), corn, mind);
    room.hazard(BALL, ballAt(air, path), ball, mind);
    room.hazard('korin verkko', hoopAt, net, mind);
  },
};
