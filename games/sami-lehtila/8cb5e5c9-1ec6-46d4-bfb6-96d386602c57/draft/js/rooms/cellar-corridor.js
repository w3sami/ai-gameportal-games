// the cellar corridor: one pipe winds through it, and a lump of steam travels along the
// pipe. Where the lump goes by, a valve blows; the low ones are ducked
import { drop, dropAt, lurker, pliers, pliersAt, spider, spiderAt, steamAt, valve } from '../enemies/cellar-corridor.js';
import { bucket, duct, gauges, hose, lamp, pipe, rack, straps, tank, toolbox, wall, web, window_ } from '../furniture/cellar-corridor.js';
import { DUCT, LEAKS, LEVELS, RACK, TANK, VALVES } from './cellar-corridor-plan.js';

export default {
  wall,
  build(room) {
    const steam = (name, range) => room.knob('kiukkuinen venttiili', name, range);
    const cycle = steam('pullistuman kierros (s)', [7, 4.5, 14]), blow = steam('puhallus (s)', [1.2, .4, 3]);
    room.furniture(window_, 13.1, 1.9, 1.5, [], { up: 8.3 });
    room.furniture(lamp, 6.6, 0, 0, [], { up: 10.6 });
    room.furniture(lamp, 15.95, 0, 0, [], { up: 10.55 });
    room.furniture(hose, 2.2, 0, 0, [], { up: 7.2 });
    room.furniture(gauges(cycle), 9.2, 2.9, 1.5, [], { up: 3.6 });
    room.furniture(toolbox, 14.3, 1.7, .8, []);
    room.furniture(bucket, 17.3, .8, .75, []);
    room.furniture(straps, 0, 20, 0, []);
    room.furniture(web, 13.4, 1.5, 0, [], { up: 4.4 });
    room.furniture(duct, DUCT[0], DUCT[2], 0, [DUCT[1]], { up: DUCT[1] });
    room.furniture(tank, TANK[0], TANK[2], 0, [TANK[1]], { up: TANK[1] });
    room.furniture(rack, RACK[0], RACK[2], 0, [RACK[1]], { up: RACK[1] });
    // as wide as the room: what has no width is left undrawn once its left end is off the screen
    room.furniture(pipe(cycle), 0, 20, 0, []);
    for (const level of LEVELS) room.ledge(...level);
    room.trash([[1.2, 5.2, 'can'], [2.7, 9.4, 'noodles'], [8.6, 7.9, 'fish'], [12.5, 2.6, 'sardines'], [18.6, 5.2, 'bottle'], [17.8, 7.8, 'sock']]);
    const drops = (name, range) => room.knob('vihainen vesipisara', name, range), round = drops('pisaran väli (s)', [4.4, 3, 9]), grow = drops('kasvu (s)', [1.7, .5, 2]), aside = drops('puolikkaiden matka', [1.2, .3, 2.5]);
    LEAKS.forEach((leak, i) => room.hazard('vihainen vesipisara', dropAt(leak, i / LEAKS.length, round, grow, aside), drop));
    room.hazard('kävelevät putkipihdit', pliersAt(room.knob('kävelevät putkipihdit', 'kävelyvauhti', [1.7, .5, 5])), pliers);
    room.mind('spider', lurker(room.knob('nälkäinen hämähäkki', 'aika alhaalla (s)', [.9, .3, 3])));
    room.hazard('nälkäinen hämähäkki', spiderAt, spider, { mind: 'spider' });
    for (const v of VALVES) room.hazard('kiukkuinen venttiili', steamAt(v, cycle, blow), valve);
  },
};
