// The file of every room, floor by floor from west to east. The same name in
// enemies/, furniture/ and sounds/ belongs to that room.
export const FILES = {
  second: ['balcony-room', 'guest-room', 'studio', 'upstairs-lobby', 'dining', 'lift-second', 'bedroom', 'bathroom', 'upstairs-toilet', 'wardrobe'],
  first: ['nursery', 'reading-room', 'west-corridor', 'tv-room', 'landing', 'lift-first', 'library', 'east-corridor', 'games-room', 'east-bathroom'],
  ground: ['hall', 'upstairs-corridor', 'kitchen', 'pantry', 'lobby', 'lift-ground', 'gym', 'sauna', 'toilet', 'garage'],
  cellar: ['juice-cellar', 'potato-cellar', 'preserves', 'workshop', 'laundry', 'fuse-room', 'boiler-room', 'cellar-corridor', 'cellar-hall', 'junk-room'],
  loft: ['loft'], // 13 wide (house.js, LOFT)
  attic: ['attic'], // as long as the house
  // 30 wide each, with no walls between
  sewer: ['sewer-west', 'rat-tunnel', 'sludge-passage', 'sewer-junction', 'sewer-pools', 'pipe-tunnel', 'sewer-east', 'outfall'],
};
