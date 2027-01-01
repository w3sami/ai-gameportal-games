// What the places are called. A place has a letter or a number for its floor, and its number from the west: 1-3, B-9.
// `name` is for the makers: the lists, the log and the tools. `shown` is for the player, over the keys under the map (pause.js). No DOM.
import { FILES } from './rooms/index.js';
import { L } from './words.js';

const FLOOR = { second: '3', first: '2', ground: '1', cellar: 'B', sewer: 'S', attic: 'A', loft: 'A' };
const FOR_PLAYER = { second: '3-', first: '2-', ground: '1-', cellar: 'K-' }; // the others are one place each to him, without a number
// file: [the makers' name, the name before it, by which it is found too, the player's name if it is another; null: he is told none]
const NAMES = {
  'balcony-room': ['Talvipuutarha', 'Parvekehuone'], 'guest-room': ['Vierashuone'], studio: ['Ateljee'], 'upstairs-lobby': ['Flyygelisali', 'Yläaula'], dining: ['Ruokasali'],
  'lift-second': ['Hissi', 'Hissi 3. krs'], bedroom: ['Päämakuuhuone'], bathroom: ['Kylpyhuone'], 'upstairs-toilet': ['Valtaistuin', 'Yläkerran WC'], wardrobe: ['Ompelimo', 'Vaatehuone'],

  nursery: ['Lastenhuone'], 'reading-room': ['Lukusali'], 'west-corridor': ['Laivakäytävä', 'Käytävä länsi', 'Käytävä länsi'], 'tv-room': ['TV-huone'], landing: ['Gramofoniportaikko', 'Välitasanne', 'Portaikko'],
  'lift-first': ['Museo', 'Hissi 2. krs', 'Hissi'], library: ['Kirjasto'], 'east-corridor': ['Muotokuvagalleria', 'Käytävä itä'], 'games-room': ['Pelihuone'], 'east-bathroom': ['Suihkuhuone', 'Itäkylpyhuone', 'Kylpyhuone'],

  hall: ['Eteinen'], 'upstairs-corridor': ['Siivouskomero', 'Yläkäytävä'], kitchen: ['Keittiö'], pantry: ['Ruokakomero'], lobby: ['Aula'],
  'lift-ground': ['Hissi', 'Hissi 1. krs'], gym: ['Kuntosali'], sauna: ['Sauna'], toilet: ['WC', 'Alakerran WC'], garage: ['Autotalli'],

  'juice-cellar': ['Mehukellari'], 'potato-cellar': ['Perunakellari'], preserves: ['Säilykevarasto'], workshop: ['Verstas'], laundry: ['Pyykkitupa', 'Pesuhuone'],
  'fuse-room': ['Sulakehuone'], 'boiler-room': ['Pannuhuone'], 'cellar-corridor': ['Kellarikäytävä', '', 'Käytävä'], 'cellar-hall': ['Koira', 'Kellarin eteinen', 'Kellarin eteinen'], 'junk-room': ['Romuvarasto'],

  'sewer-west': ['Krokotiiliviemäri', 'Länsiviemäri', 'Viemäri'], 'rat-tunnel': ['Kolotunneli', '', null], 'sludge-passage': ['Lieteputous', 'Lietekäytävä', null], 'sewer-junction': ['Hämähäkkihaara', 'Päähaara', null],
  'sewer-pools': ['Rottien altaat', 'Altaat', null], 'pipe-tunnel': ['Limaputki', 'Putkitunneli', null], 'sewer-east': ['Höyryviemäri', 'Itäviemäri', null], outfall: ['Purkuputki', '', null],

  attic: ['Ullakko'], loft: ['Mancave'], roof: ['Katto'], west: ['Etupiha', 'Länsipiha'], east: ['Takapiha', 'Itäpiha'],
};
const ENGLISH = {
  'balcony-room': 'Winter garden', 'guest-room': 'Guest room', studio: 'Studio', 'upstairs-lobby': 'Grand piano hall', dining: 'Dining room', 'lift-second': 'Elevator', bedroom: 'Master bedroom', bathroom: 'Bathroom', 'upstairs-toilet': 'Throne room', wardrobe: 'Sewing room',
  nursery: 'Nursery', 'reading-room': 'Reading room', 'west-corridor': 'West corridor', 'tv-room': 'TV room', landing: 'Staircase', 'lift-first': 'Elevator', library: 'Library', 'east-corridor': 'East corridor', 'games-room': 'Games room', 'east-bathroom': 'Bathroom',
  hall: 'Entrance hall', 'upstairs-corridor': 'Broom closet', kitchen: 'Kitchen', pantry: 'Pantry', lobby: 'Lobby', 'lift-ground': 'Elevator', gym: 'Gym', sauna: 'Sauna', toilet: 'Toilet', garage: 'Garage',
  'juice-cellar': 'Juice cellar', 'potato-cellar': 'Potato cellar', preserves: 'Preserves', workshop: 'Workshop', laundry: 'Laundry room', 'fuse-room': 'Fuse room', 'boiler-room': 'Boiler room', 'cellar-corridor': 'Corridor', 'cellar-hall': 'Cellar hall', 'junk-room': 'Junk room',
  'sewer-west': 'Sewer', attic: 'Attic', loft: 'Mancave', roof: 'Roof', west: 'Front yard', east: 'Back yard',
}; // the player's names
const CODES = { roof: 'R-1', west: 'Y-1', east: 'Y-2', loft: 'A-2' };
for (const [floor, files] of Object.entries(FILES)) files.forEach((file, i) => { CODES[file] ??= `${FLOOR[floor]}-${i + 1}`; });

/** { name, was, shown } of a room, a yard or the roof, by its file. */
export function namesOf(file) {
  const [own, was = '', other = own] = NAMES[file], floor = Object.keys(FILES).find((key) => FILES[key].includes(file)), before = floor === 'cellar' ? L('K-', 'B-') : FOR_PLAYER[floor], seen = L(other, ENGLISH[file]);
  return { name: `${CODES[file]} ${own}`, was, shown: other === null ? null : before ? `${before}${FILES[floor].indexOf(file) + 1} ${seen}` : seen };
}
