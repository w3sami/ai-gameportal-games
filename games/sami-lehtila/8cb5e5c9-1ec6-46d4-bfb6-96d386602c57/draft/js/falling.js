// How far he falls at a time, for the option that a long fall kills (js/choice.js). No DOM.

export const DEADLY = .75 * 11.5; // tiles, three quarters of the height of a room; a fall of just this much he still survives
const ROLLED = 20; // tiles, what he survives on a skateboard: more than any jump on it down the roof falls
/** Call after every step. The way is counted from the highest point since he last had something under his feet or in his
 *  hands (`p.top`): the ground, a ladder, a rope, the lift, a springy level, a face he slides down. Returns whether he landed now from too high. A skateboard
 *  takes the fall for him, but not that from the roof to the yard. */
export function fallen(p) {
  const top = Math.min(p.top, p.y), on = p.ground || p.ladder || p.rope || p.behind || p.lying || p.bounced || p.slide || (p.rose >= 0 && p.vy < 0);
  p.top = on ? p.y : top; p.rose = p.vy;
  return p.ground && !p.bounced && p.y - top > (p.board?.on ? ROLLED : DEADLY) + .01;
}
