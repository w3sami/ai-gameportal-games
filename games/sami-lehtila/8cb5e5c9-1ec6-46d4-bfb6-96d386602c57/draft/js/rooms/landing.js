// the landing: a gramophone under the stairs plays a waltz, and everything here keeps
// time to it. The waves it sends along the rug are all that is in the way on the floor, as
// the burning match comes through
import { arm, armAt, moth, mothAt, rug, spring, springAt, waveAt } from '../enemies/landing.js';
import { bust, fern, glass, gramophone, lantern, mousehole, note, noteAt, rails, records, stairs, ticker, topshelf } from '../furniture/landing.js';
import { poly, rect } from '../props.js';
import { BOX, FLIGHTS, FOOT, GAP, LANTERN, RAIL, TICKER } from './landing-plan.js';

export default {
  // notes on the paper
  wall: { paper: ['#4f4a72', '#57527c', '#77719e'], panel: ['#a97a4a', '#5f3f34', '#51342b', '#74503f', '#352220'], first: 3.8,
    motif: (g, c) => { poly(g, c, -.17, .2, -.1, .11, .03, .1, .07, .19, 0, .28, -.13, .29); rect(g, c, .03, -.3, .04, .5); poly(g, c, .05, -.3, .22, -.12, .18, .04, .15, -.08, .05, -.14); } },
  build(room) {
    room.furniture(glass, 1.05, 2.5, 4.6, [], { up: 6 });
    room.furniture(stairs, 0, FOOT, 6.3, []);
    room.furniture(rails, 0, FOOT, 6.3, []);
    // the handrails are jumped through from below, but only the lowest one is dropped through: the way
    // from the stairs to the left door goes round by the floor, under the rug's wave
    FLIGHTS.forEach(([a, b, up], i) => room.ledge(a, up + RAIL, b - a, { hold: i < 2 }));
    const hidden = room.knob('vino kaide', 'läpinäkyvä', true);
    FLIGHTS.slice(1).forEach(([to, , low], i) => { const [, from, up] = FLIGHTS[i]; room.slope('vino kaide', [from, up + RAIL], [to, low + RAIL], { thick: .3, seen: !hidden, through: true, hold: true, slides: true }); });
    // the dog that listens to its master's voice
    room.furniture('portrait', 8.6, 0, 0, [], { up: 4.1, who: 'dog' });
    room.furniture(bust, 6.1, 3.35, 0, [8.75], { up: 8.75 });
    room.furniture(gramophone, BOX, 2.3, 2.2, []);
    room.furniture(fern, 12.3, 0, 0, []);
    room.furniture(records, 15.4, 2.7, 2.4, [2.4]);
    room.furniture(mousehole, 19.05, 0, 0, [], { every: room.knob('mousehole', 'silmien väli (s)', [4, 1.5, 12]) });
    room.furniture(topshelf, 16.1, 2.017, 0, [7.6], { up: 7.6 });
    const size = room.knob('ticker', 'metronomin koko', [.8, .5, 1.2]);
    room.furniture(ticker, 15.05, 3.633, 0, [TICKER.shelf], { up: TICKER.shelf, size });
    room.furniture(lantern, LANTERN.x, 0, 0, [], { up: LANTERN.top });
    room.ledge(LANTERN.x - LANTERN.half, LANTERN.top, LANTERN.half * 2);
    room.trash([[2.4, 6.3, 'bottle'], [6.1, 4.3, 'banana'], [6.8, 8.75, 'chips'], [11, LANTERN.top, 'cup'], [18.05, TICKER.shelf, 'can'], [16.7, 7.6, 'pizza'], [15.4, TICKER.shelf, 'bottle'], [15.4 + GAP, .3, 'chips']]);
    for (const n of [0, 2, 4]) room.actor('nuotti', noteAt(n), note);
    // no slower than this, or the next wave leaves before the last one is over
    const RIPPLE = 'aalto matossa', high = room.knob(RIPPLE, 'aallon korkeus', [1.35, .8, 2]), pace = room.knob(RIPPLE, 'aallon nopeus', [4.4, 3.7, 7]);
    room.hazard(RIPPLE, waveAt(high, pace), rug);
    room.hazard('portaita kävelevä vieterijousi', springAt, spring);
    room.hazard('vihainen yöperhonen', mothAt, moth);
    room.hazard('vihainen metronomi', armAt(size), arm);
  },
};
