// east-corridor: sizes and places that its furniture and its enemies share
export const TAU = Math.PI * 2;
export const clamp = (v) => Math.max(0, Math.min(1, v));
export const smooth = (v) => { const k = clamp(v); return k * k * (3 - 2 * k); };

// ---- the frames: left end, bottom, width, height. One stands on their flat tops
export const AUNT = { x: 2.9, up: 2.5, w: 2.3, h: 2.45 };
export const LAKE = { x: 2.9, up: 5.6, w: 2, h: 2 };
export const BOY = { x: 7.1, up: 7.15, w: 2, h: 2.15 };
export const DOG = { x: 9.4, up: 2.75, w: 1.9, h: 2.05 };
export const GENERAL = { x: 11.8, up: 4.85, w: 2.2, h: 2.35 };
export const UNCLE = { x: 14.5, up: 1.4, w: 2.4, h: 2.9 };
export const SHEEP = { x: 15.7, up: 6.7, w: 2, h: 2 };
export const topOf = (p) => p.up + p.h;
export const midOf = (p) => p.x + p.w / 2;

// ---- what stands on the floor: left end, width, height
export const DRESSER = { x: 6.5, w: 2.5, h: 2.2 };
export const LOW = { x: 11, w: 1.2, h: 1.3 };
export const TALL = { x: 17.1, w: 1.1, h: 1.6 };

// ---- the aunt's arm turns about her elbow on the frame [x, height]
export const ELBOW = [midOf(AUNT), 2.72];
// ---- the smoke rings are born at the pipe and burst against the dresser
export const PIPE = [13.6, 2.35];
export const BURST = DRESSER.x + DRESSER.w + .45;
// ---- the sabre comes out of the general's frame level with a standing man's head
export const HILT = [GENERAL.x + GENERAL.w - .15, topOf(UNCLE) + 1.14];
export const REACH = UNCLE.x + UNCLE.w + .1 - HILT[0];
// ---- where the boy's chestnut flies from and what it hits on its way [x, height]
export const FORK = [9.65, 7.85];
export const HITS = [FORK, [10.6, topOf(DOG) + .24], [GENERAL.x - .24, 6.4], [4.6, topOf(AUNT) + .24], [7.3, DRESSER.h + .24]];
