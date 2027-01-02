// The quest: what he finds and does, in no particular order.
import { inRoom, attic, ground, first, second, cellar, sewer, WEST, MIDDLE, X_MIN } from './house.js';
import { KEY_LEDGE } from './rooms/sewer-west-plan.js';

// Things to pick up or do. All of `needs` must be held first, and all the trash
// of the room `clean` collected. What he can `carry` goes into the row beside the lives
// (carried.js) and from there by itself to what needs it. `up` is how high above y the
// thing is, and he gets it from the floor before it and from beside it alike. A deed
// has a `sound` of its own (sounds/common.js), and what he carries comes to it at `spotAt`: tiles aside and up. `byHand`: he does
// it himself there with what is in his hand (byhand.js). A `lever`
// A deed with `press` is done by pressing up anywhere in the room of that file (danger.js, deedAt), and all of `after`
// must have been found first: that is not used up. What it needs is
// gone from the row at once and flies nowhere. A `lever`
// is done by pressing up before it and undone by pressing down. A `lamp` lights the dark rooms (dark.js)
// and is never used up, nor is what lets him `wade` in the sludge and the flood (danger.js).
// What has a `show` he holds up as he finds it, and thinks of what is wrong with it (show.js).
// What is `worn` goes on him as he finds it, for the rest of the game, and not to the row.
export const ITEMS = [
  { id: 'cellarKey', name: 'sininen avain', en: 'blue key', carry: true, x: inRoom(3, .5), y: ground },
  { id: 'power', name: 'sähköt', en: 'electricity', lever: true, spot: 'pääkytkin', x: inRoom(5, .15), y: cellar, sound: 'power-on' },
  { id: 'libraryKey', name: 'vihreä avain', en: 'green key', carry: true, x: inRoom(3, .575), y: first - 2.8 },
  { id: 'junkKey', name: 'violetti avain', en: 'purple key', carry: true, x: inRoom(9, .5), y: cellar },
  { id: 'remote', name: 'kaukosäädin', en: 'remote control', carry: true, show: true, sound: 'found', spot: 'pisoaari', x: inRoom(8, .82375), y: ground, up: 2.3 },
  { id: 'batteries', name: 'uudet patterit', en: 'new batteries', carry: true, spot: 'lelurobotti', clean: 'nursery', x: inRoom(0, .5), y: first },
  { id: 'code', name: 'kirjojen paikat', en: 'places of the books', carry: true, spot: 'televisio', press: 'tv-room', needs: ['remote', 'batteries'], after: ['libraryKey'], x: inRoom(3, .5), y: first },
  // the matchbox is stuck in the stove and gives one match, which burns out on the way
  { id: 'flame', name: 'palava tikku', en: 'burning match', carry: true, spot: 'tikkuaski jumissa lieden raossa', x: inRoom(2, .365), y: ground },
  { id: 'fireWest', name: 'länsitakka palaa', en: 'west fireplace lit', spot: 'kylmä takka', spotAt: [0, .45], byHand: true, needs: ['flame'], x: WEST, y: first, sound: 'fire-lit' },
  { id: 'eastKey', name: 'pinkki avain', en: 'pink key', carry: true, x: X_MIN + KEY_LEDGE.key, y: sewer - KEY_LEDGE.up },
  { id: 'orangeKey', name: 'oranssi avain', en: 'orange key', carry: true, x: 139.45, y: attic - 9 }, // on the shelf of the lava lamp
  { id: 'whiteKey', name: 'valkoinen avain', en: 'white key', carry: true, x: inRoom(9, .635), y: ground - 3.5 }, // in the jaws of the car, js/rooms/garage.js
  { id: 'bowl', name: 'kultakalan malja', en: 'goldfish bowl', carry: true, x: inRoom(6, .5), y: second, up: 2.5 },
  { id: 'boots', name: 'kumisaappaat', en: 'rubber boots', carry: true, worn: true, wade: true, x: inRoom(9, .5), y: second },
  { id: 'atticKey', name: 'punainen avain', en: 'red key', carry: true, x: inRoom(1, .3), y: sewer },
  { id: 'lantern', name: 'lyhty', en: 'lantern', carry: true, lamp: true, x: inRoom(9, .625), y: ground - 9 }, // on the engine that hangs in the garage
  { id: 'fireOut', name: 'keskitakka sammui', en: 'middle fireplace out', spot: 'takka: kipinäverkko edessä', spotAt: [-.6, 2.3], needs: ['bowl'], x: MIDDLE, y: ground, sound: 'fire-out' },
];
/** Is all found that the deed asks for? */
export const isReady = (it, items) => [...it.needs ?? [], ...it.after ?? []].every((id) => items.has(id));
/** Is he, his feet at p, where he gets the thing? */
export const reaches = (it, p) => Math.abs(it.x - p.x) < .8 && p.y < it.y + 1 && p.y > it.y - (it.up ?? 0) - 1;
