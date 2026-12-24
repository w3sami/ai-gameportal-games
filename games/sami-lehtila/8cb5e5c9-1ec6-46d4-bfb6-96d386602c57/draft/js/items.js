// The quest: what he finds and does, in no particular order.
import { inRoom, ground, first, second, cellar, sewer, WEST, MIDDLE } from './house.js';

// Things to pick up or do. All of `needs` must be held first, and all the trash
// of the room `clean` collected. What he can `carry` goes into the row beside the lives
// (carried.js) and from there by itself to what needs it. `up` is how high above y the
// thing is, and he gets it from the floor before it and from beside it alike. A deed
// shows `say`, and what he carries comes to it at `spotAt`: tiles aside and up. A `lever`
// is done by pressing up before it and undone by pressing down.
export const ITEMS = [
  { id: 'cellarKey', name: 'kellarin avain', carry: true, x: inRoom(3, .5), y: ground },
  { id: 'power', name: 'sähköt', lever: true, spot: 'pääkytkin', x: inRoom(5, .15), y: cellar, say: 'Sähköt päällä: hissi ja televisio heräävät' },
  { id: 'crowbar', name: 'sorkkarauta', carry: true, x: inRoom(9, .5), y: cellar },
  { id: 'remote', name: 'kaukosäädin', carry: true, spot: 'vessanpönttö', x: inRoom(2, .5), y: second, up: 2.5 },
  { id: 'batteries', name: 'uudet patterit', carry: true, spot: 'lelurobotti', clean: 'nursery', x: inRoom(0, .5), y: first },
  { id: 'code', name: 'kirjojen paikat', spot: 'televisio', spotAt: [0, 1.6], needs: ['power', 'remote', 'batteries'], x: inRoom(3, .5), y: first, say: 'Televisiossa joku kääntää kirjastossa kolmea kirjaa' },
  // the matchbox is stuck in the stove and gives one match, which burns out on the way
  { id: 'flame', name: 'palava tikku', carry: true, spot: 'tikkuaski jumissa lieden raossa', x: inRoom(2, .365), y: ground },
  { id: 'fireWest', name: 'länsitakka palaa', spot: 'kylmä takka', spotAt: [0, 1], needs: ['flame'], x: WEST, y: first, say: 'Takka syttyi. Savu häätää lepakot ullakolta' },
  { id: 'bowl', name: 'kultakalan malja', carry: true, x: inRoom(6, .5), y: second, up: 2.5 },
  { id: 'boots', name: 'kumisaappaat', carry: true, x: inRoom(7, .5), y: second },
  { id: 'atticKey', name: 'ullakon avain', carry: true, x: inRoom(1, .3), y: sewer },
  { id: 'fireOut', name: 'keskitakka sammui', spot: 'takka: kipinäverkko edessä', spotAt: [-.6, 2.3], needs: ['bowl'], x: MIDDLE, y: ground, say: 'Takka sammui. Savu hälvenee katolta' },
];
/** Is he, his feet at p, where he gets the thing? */
export const reaches = (it, p) => Math.abs(it.x - p.x) < .8 && p.y < it.y + 1 && p.y > it.y - (it.up ?? 0) - 1;
