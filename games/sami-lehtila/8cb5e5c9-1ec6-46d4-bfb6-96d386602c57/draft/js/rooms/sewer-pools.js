// a part of the sewer, 30 wide, from x 100 of the house on. Nothing to climb on: the trash floats on the
// sludge, crocodiles and rats keep one stretch of it each, and a spider drops beside the last of them
import { croc, hanger, lurker, lurkerAt, ratAt, rider, riderAt, runner, swimmerAt, yoyoAt } from '../enemies/sewer-pools.js';
import { drainpipe } from '../furniture/outfall.js';
import { sewerWall, sludge } from '../furniture/sewer.js';
import { web } from '../furniture/sewer-junction.js';
import { CEILING } from './sewer-junction-plan.js';

const AFLOAT = .36, WEB = 2.4;

export default {
  dark: true, wall: sewerWall({ part: 4, arches: [[14.5, 1.6, 2]] }),
  build(room) {
    const [thread] = room.anchor('hämähäkki seitteineen', [23.3, CEILING]), hung = { partOf: 'hämähäkki seitteineen' }; // it stays at the ceiling: only x counts
    room.furniture(web, thread - WEB / 2, WEB, 0, [], { up: CEILING, ...hung });
    for (const x of [9, 27.85]) room.furniture(drainpipe, x - .8, 1.6, 0, [], { up: 3.1 }); // only to look at
    room.trash([[4.4, 'bottle'], [10.5, 'pizza'], [16.4, 'fish'], [24.6, 'apple'], [29.3, 'cup']].map(([x, kind]) => [x, AFLOAT, kind, { under: true }]));
    const swims = (name, range) => room.knob('uiva krokotiili', name, range), lurks = (name, range) => room.knob('väijyvä krokotiili', name, range);
    const runs = (name, range) => room.knob('viemärirotta', name, range), rides = (name, range) => room.knob('rotta krokotiilin selässä', name, range);
    room.hazard('uiva krokotiili', swimmerAt(swims('uintivauhti', [1.7, .6, 5]), swims('loikan korkeus', [3, 1.5, 4.8])), croc);
    room.hazard('viemärirotta', ratAt(runs('juoksuvauhti', [3.6, 1.5, 7]), runs('loikan korkeus', [.55, .1, 1.2])), runner);
    room.hazard('väijyvä krokotiili', lurkerAt(lurks('tauko loikkien välissä (s)', [.4, 0, 3]), lurks('loikan korkeus', [3.6, 1.5, 4.8])), lurker);
    room.hazard('rotta krokotiilin selässä', riderAt(rides('uintivauhti', [1.3, .5, 4]), rides('rotan hypyn korkeus', [.45, 0, 1])), rider);
    const drops = (name, range) => room.knob('pudottautuva hämähäkki', name, range);
    room.hazard('pudottautuva hämähäkki', yoyoAt(thread, drops('aika ylhäällä (s)', [1, .2, 4]), drops('aika alhaalla (s)', [.8, .2, 3])), hanger, hung);
    room.light('liejuvesi', sludge({ part: 4 }));
  },
};
