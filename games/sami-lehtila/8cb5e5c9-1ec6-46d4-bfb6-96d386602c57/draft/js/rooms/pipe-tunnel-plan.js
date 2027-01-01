// pipe-tunnel: where its pipes are, for the furniture and for the slimes that live in them

/** The pipes to walk on: x, height of the upper side, width. A slime hangs under ROUND and RIGHT as it creeps round them, over who crouches there. */
export const REST = [.8, 1.7, 3.6], ROUND = [14.4, 2.58, 4.6], LEFT = [20.4, 2.2, 3.1], RIGHT = [27, 2.58, 2.3];
/** How thick those pipes are. */
export const THICK = .6;
/** The standing pipes with open mouths: the middle and the height of each. One pipe low along the floor joins them. */
export const MOUTHS = [[6.4, 1.3], [9.6, 2.1], [12.8, 1.3]];
/** A standing pipe: how wide it is and how wide its rim, and how high the middle of the joining pipe is. */
export const STAND = { w: 1.1, rim: 1.5, low: .66 };
/** The middle of the ground of the slime that parts in two. */
export const PARTING = 21.9;
export const COPPER = '#a8653a', TEAL = '#4f7f78', RED = '#b8442e', IRON = '#66717a';
