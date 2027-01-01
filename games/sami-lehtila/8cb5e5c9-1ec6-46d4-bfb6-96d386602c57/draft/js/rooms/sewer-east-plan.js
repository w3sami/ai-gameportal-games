// sewer-east: places that its furniture and its enemies share, all in the room's tiles

/** The pipe under the ceiling: left end, top edge, width, thickness. */
export const PIPE = { x: 2.2, up: 4.6, w: 20.4, thick: .5 };
/** Where the nozzles of the pipe are. Neighbours blow by turns. */
export const NOZZLES = [3.6, 7, 10.2, 13.75, 17.3, 20.5];
/** The middles of the two that lurk in the sludge, and how far to either side their paws reach. */
export const LURKERS = [8.5, 19], REACH = 2.5;
