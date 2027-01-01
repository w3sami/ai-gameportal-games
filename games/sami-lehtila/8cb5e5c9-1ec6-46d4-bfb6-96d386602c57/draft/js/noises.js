// How far a hazard is heard, and the gizmos (G) that show it: a ball lights up on a hazard as it makes a sound, and a ring
// round it is as wide as the sound reaches. The ring of a sound of the whole room is dashed, and half way to its edge.
// They are dimmer for a hazard that is silent now (solo.js).
// A thin orange ring is round a hazard that makes a sound when he passes it: that near he has to be.
import { HAZARDS } from './registry.js';
import { hazardAt } from './danger.js';
import { BY, heardAt } from './moments.js';
import { isSilent } from './solo.js';

/** At this many tiles a sound of no hazard is a third as loud as close by. */
export const HEARD = 14;
/** The greatest reach, which is the whole room. */
export const WHOLE = 30;
const STAYS = 1.2, SHOWN = 2500; // tiles; seconds a gizmo is seen; milliseconds a ring is seen as its slider moves
const EDGE = .4, FADE = 1.5; // the part of a sound left at the edge of its reach (Sami 31.12.2026); tiles in which it goes silent outside it, or a quarter of a short reach
/** The part of a hazard's sound left at dx, dy tiles from his feet: all of it at the hazard, evenly down to EDGE at its reach, and soon nothing outside. */
export function within(reach, dx, dy) {
  const far = Math.hypot(dx, dy + 1); return far <= reach ? 1 - (1 - EDGE) * far / reach : EDGE * Math.max(0, 1 - (far - reach) / Math.min(FADE, reach / 4));
}
/** What has sounds, by its room's file / its label: { reach(), passes }. */
export const SOUNDING = new Map();
const made = new WeakMap(); let shown = { key: null, until: 0 };
/** Hazard h, as its room made it, makes a sound at the hazards' time t. */
export const noise = (h, t) => made.set(h, t);
/** Shows how far these are heard, also without the gizmos. */
export const showReach = (key) => { shown = { key, until: performance.now() + SHOWN }; };

export function drawNoises(g, X, Y, S, p, t, gizmos) {
  const sliding = performance.now() < shown.until ? shown.key : null; if (!gizmos && !sliding) return;
  g.save(); g.lineCap = 'round';
  for (const h of HAZARDS) {
    const key = `${h.file}/${h.label}`, own = SOUNDING.get(key); if (!own || (key !== sliding && !heardAt(h, p))) continue;
    const age = t - (made.get(h) ?? -Infinity), fresh = gizmos && age >= 0 && age < STAYS ? (1 - age / STAYS) * (isSilent(key) ? .3 : 1) : 0, k = key === sliding ? 1 : fresh;
    if (!k && !(gizmos && own.passes)) continue;
    const now = hazardAt(h, t, p.minds), x = X(now.x + now.w / 2), y = Y(now.y + now.h / 2), reach = own.reach();
    const ring = (r, colour, wide, dash = []) => { g.beginPath(); g.arc(x, y, r * S, 0, 7); g.setLineDash(dash.map((d) => d * S)); g.lineWidth = wide + 2; g.strokeStyle = '#0008'; g.stroke(); g.lineWidth = wide; g.strokeStyle = colour; g.stroke(); };
    if (gizmos && own.passes) { g.globalAlpha = .35; ring(BY, '#ff9a3d', 1.5); }
    if (!k) continue;
    g.globalAlpha = k; if (reach < WHOLE) { ring(reach, '#4fe0ff', 3); g.globalAlpha = k * .07; g.fillStyle = '#4fe0ff'; g.fill(); } else { g.globalAlpha = k * .4; ring(WHOLE / 2, '#4fe0ff', 1.5, [.35, .35]); }
    if (fresh) { g.globalAlpha = fresh; g.setLineDash([]); g.beginPath(); g.arc(x, y, Math.max(5, S * (.22 + .12 * fresh)), 0, 7); g.fillStyle = '#ff9a3d'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#000a'; g.stroke(); }
  }
  g.restore();
}
