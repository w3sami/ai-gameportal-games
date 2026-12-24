import { attempt } from './guard.js';
import { moverOf } from './enemies/common.js';
import { ROOM, FH } from './house.js';
import { TUNED } from './rooms/tuned.js';

// ---- what the files in rooms/ build with. Everything is measured in the room's
// own tiles: x 0..20 from its left wall, heights up from its floor.
export const WAKE = 1, SPUTTER = .7, REST = .3;
/** The tools of one room. What they make gathers in `parts` until the room is whole. */
export function createKit({ x: x0, floor, seed, file }) {
  const parts = { solids: [], oneways: [], furniture: [], hazards: [], actors: [], minds: [], trash: [], assets: [] };
  // Everything a room places is an asset with a name of its own, `label#n`, and the
  // values that the sliders can change: [value, least, most].
  const made = {}, near = (v) => [v, v - 8, v + 8], positive = (v, k = 3) => [v, v / k, v * k];
  const asset = (kind, label, fields) => {
    made[label] = (made[label] ?? -1) + 1;
    const id = `${label}#${made[label]}`, set = TUNED[file]?.[id] ?? {}, known = Object.entries(fields).filter(([, f]) => f && Number.isFinite(f[0])), values = {};
    for (const [k, [v]] of known) values[k] = set[k] ?? v;
    parts.assets.push({ id, kind, label, fields: Object.fromEntries(known), values });
    return [id, values];
  };
  const mindKey = (name) => name && `${file}/${name}`;
  const oneway = (x, up, w, id, bounce) => parts.oneways.push({ asset: id, x: x0 + x, y: floor - up, w, h: .2, label: '', kind: 'furniture', bounce });
  const area = { x: x0, y: floor - FH, w: ROOM, h: FH }, danger = (h) => parts.hazards.push({ area, ...h, file });
  // a spot or a part of one in the house's tiles
  const box = (q) => { const x = x0 + q.x, y = floor - q.up; return q.r ? { cx: x, cy: y, radius: q.r, w: q.r * 2, h: q.r * 2, x: x - q.r, y: y - q.r } : { x: x - q.w / 2, y: y - q.h, w: q.w, h: q.h }; };
  const spot = (q) => {
    const at = { ...q, px: x0 + q.x, py: floor - q.up };
    if (!q.parts) return q.r || q.w ? Object.assign(at, box(q)) : at;
    const parts = q.parts.map(box), x = Math.min(...parts.map((b) => b.x)), y = Math.min(...parts.map((b) => b.y));
    return Object.assign(at, { parts, x, y, w: Math.max(...parts.map((b) => b.x + b.w)) - x, h: Math.max(...parts.map((b) => b.y + b.h)) - y });
  };
  // at() with its place and its time changed by the sliders. What has a mind is
  // bound to where he is and to the clock, so it is not moved.
  const placed = (kind, label, at, mind) => {
    const [id, v] = asset(kind, label, mind ? {} : { x: [0, -8, 8], up: [0, -8, 8], tempo: [1, .3, 3], offset: [0, 0, 10] });
    if (mind || (!v.x && !v.up && v.tempo === 1 && !v.offset)) return [id, at];
    const move = (q) => ({ ...q, x: q.x + v.x, up: q.up + v.up });
    return [id, (t, m) => { const q = move(at(t * v.tempo + v.offset, m)); for (const k of ['vx', 'vy']) if (q[k]) q[k] *= v.tempo; if (q.parts) q.parts = q.parts.map(move); return q; }];
  };
  let count = 0;
  const room = {
    // look: a name in furniture/common.js or a function (g, f, t, done) drawing in tiles with 0,0 at
    // the left end of what it stands on. tops: the heights one can stand on, over
    // its whole width; ledge() adds one of another width.
    // more: `up` lifts it off the floor, `solid` makes it bar the way, `mind` names
    // the mind (below) that look gets as its fifth argument, `bounce` makes the tops
    // springy: who falls on one is thrown up, his feet that many tiles above it. With
    // down held he stays on it, and he walks past under it as under any level.
    furniture(look, x, w, h, tops, more) {
      const low = more?.up ?? 0, [id, v] = asset('furniture', look.name || String(look), { x: near(x), up: near(low), w: w > 0 && positive(w), bounce: more?.bounce && positive(more.bounce) });
      parts.furniture.push({ look, decor: !tops.length && !more?.solid, x: x0 + v.x, y: floor - v.up, w: v.w ?? w, h, seed: seed + 53 * count++, file, ...more, bounce: v.bounce, asset: id, mind: mindKey(more?.mind) });
      if (more?.solid) parts.solids.push({ x: x0 + v.x, y: floor - h - (v.up - low), w: v.w ?? w, h, kind: 'furniture' });
      for (const top of tops) oneway(v.x, top + v.up - low, v.w ?? w, id, v.bounce);
    },
    // A level to stand on and nothing to see: x its left end, w its width. more: `bounce` as above.
    ledge(x, up, w, more) { const [id, v] = asset('ledge', 'taso', { x: near(x), up: near(up), w: positive(w), bounce: more?.bounce && positive(more.bounce) }); oneway(v.x, v.up, v.w, id, v.bounce); },
    // A number of the room's own that gets a slider: name in Finnish, [value, least,
    // most]. It is shown with the assets called `label`: a hazard's label, or the name
    // of the look of a piece of furniture. Gives the value to use.
    knob(label, name, range) {
      parts.knobs = { ...parts.knobs, [label]: { ...parts.knobs?.[label], [name]: range } };
      return TUNED[file]?.[`knob:${label}`]?.[name] ?? range[0];
    },
    // list of [x, height, kind, more]; kind is one of TRASHES in trash.js. more: `heldBy` is the
    // label of a hazard of this room: while its at(t) gives `holds: true`, the piece cannot
    // be picked up and is drawn behind the hazards. `look: 2` picks one of the looks of the
    // kind (LOOKS in trash.js); without it the room gets one that its neighbours do not have.
    trash: (list) => { for (const [x, up, kind, more] of list) { const [id, v] = asset('trash', kind, { x: near(x), up: near(up) }); parts.trash.push({ ...more, file, x: x0 + v.x, y: floor - v.up, kind, asset: id }); } },
    // Wakes up: sleeps on a stop, shivers for WAKE seconds, flies to the next
    // stop and sleeps again, round and round. Only the flight hurts. speed: tiles
    // a second; arc: how high it rises over the straight line, below it when
    // negative; offset: seconds into the round at the start; stops: [x, height].
    flinger(kind, color, label, speed, arc, rest, offset, stops) {
      const { w, h } = moverOf(kind), legs = [], [id, v] = asset('hazard', label, { x: [0, -8, 8], up: [0, -8, 8], speed: positive(speed), arc: [arc, arc - 5, arc + 5], rest: positive(rest), offset: [offset, 0, offset + 12] });
      ({ speed, arc, rest, offset } = v); stops = stops.map(([x, up]) => [x + v.x, up + v.up]);
      let start = 0;
      stops.forEach(([x, up], i) => {
        const [tx, tup] = stops[(i + 1) % stops.length], fly = Math.max(.6, Math.hypot(tx - x, tup - up) / speed);
        legs.push({ x: x0 + x, y: floor - up, tx: x0 + tx, ty: floor - tup, start, rest, fly }); start += rest + fly;
      });
      danger({ asset: id, kind, color, label, arc, w, h, offset, x: legs[0].x - w / 2, y: legs[0].y - h, legs, loop: start });
    },
    // A blade that spins while it goes back and forth on a straight path between
    // two points [x, height]. period: seconds there and back; speed: radians a second.
    spinner(kind, label, period, offset, [ax, ah], [bx, bh], speed = 6.5) {
      const [id, v] = asset('hazard', label, { x: [0, -8, 8], up: [0, -8, 8], period: positive(period), offset: [offset, 0, offset + period], speed: positive(speed) });
      ({ period, offset, speed } = v); ax += v.x; bx += v.x; ah += v.up; bh += v.up;
      const { w, h } = moverOf(kind), a = [x0 + ax, floor - ah], b = [x0 + bx, floor - bh];
      danger({ asset: id, kind, label, period, offset, a, b, spin: speed, w, h, x: a[0] - w / 2, y: a[1] - h / 2 });
    },
    // Burners at xs light one after another, `gap` seconds apart, and burn for `burn`
    // seconds of every `cycle`. A burner sputters for SPUTTER seconds first.
    burners(label, xs, up, high, { cycle, gap, burn }) {
      const [id, v] = asset('hazard', label, { x: [0, -8, 8], up: near(up), high: positive(high), cycle: positive(cycle), gap: positive(gap), burn: positive(burn) });
      xs.forEach((x, i) => danger({ asset: id, label, flame: true, cycle: v.cycle, burn: v.burn, offset: -i * v.gap, w: .7, h: v.high, x: x0 + x + v.x - .35, y: floor - v.up - v.high }));
    },
    // Small round things with eyes. run: tiles it runs to the right and back;
    // pop: how high it is shot, `air` seconds at a time, REST seconds between.
    round(kind, label, x, up, more) {
      const m = { offset: 0, ...more }, [id, v] = asset('hazard', label, { x: near(x), up: near(up), run: m.run && positive(m.run), period: m.period && positive(m.period), pop: m.pop && positive(m.pop), air: m.air && positive(m.air), offset: [m.offset, 0, m.offset + 8] });
      const { radius: r } = moverOf(kind), cx = x0 + v.x, cy = floor - v.up;
      more = { ...more, ...v }; delete more.x; delete more.up;
      danger({ asset: id, kind, label, radius: r, w: r * 2, h: r * 2, x: cx - r, y: cy - r, cx, cy, offset: 0, ...more });
    },
    // What notices him. react(mind, him, t) is asked at every moment he is near and
    // gives what the mind is from then on: undefined at first and when nothing is
    // up, else an object that is never changed, only replaced. It holds the times
    // at which things began, and at(t, mind) follows from them. him: { x, up,
    // crouch } in the room's tiles, outside 0..20 when he is in the next room.
    mind: (name, react) => { parts.minds.push({ key: mindKey(name), react, area, file }); },
    // Anything else. at(t) says where it is at time t: { x, up, w, h } with x its
    // middle and up its bottom, or { x, up, r } for a ball, up being its middle.
    // A shape of several pieces gives { x, up, parts: [...] } instead, each part one
    // of those two, and x, up is only where it is drawn from.
    // Add `safe: true` while it does not hurt, vx and vy (tiles a second, down
    // positive) while it moves, and whatever draw needs. draw(g, state, t) draws in tiles
    // with 0,0 at that same point, y up negative.
    // more: `mind` names the mind that at gets as its second argument. `rooms: 1` lets it go
    // on into the next room on the right, -1 on the left: it is seen and hurts there too, x
    // going on past 20 or below 0. The next room must be passable with it.
    hazard(label, at, draw, more) {
      const mind = mindKey(more?.mind), [id, own] = placed('hazard', label, at, mind); at = own;
      let last = spot(at(0));
      const place = (t, minds) => (last = attempt(at, `${file}: ${label}`, () => spot(at(t, minds?.[mind]))) ?? { ...last, safe: true });
      const { x, y, w, h } = last;
      const rooms = more?.rooms ?? 0, wide = { ...area, x: x0 + Math.min(0, rooms) * ROOM, w: ROOM * (1 + Math.abs(rooms)) };
      danger({ asset: id, label, place, draw, x, y, w, h, area: wide });
    },
    // Lives in full colour but never hurts: a face, a ladle. at(t) gives { x, up }
    // and whatever draw needs; draw as for a hazard. It is behind the hazards.
    actor(label, at, draw) {
      const [id, own] = placed('actor', label, at); at = own;
      let last = spot(at(0));
      parts.actors.push({ asset: id, label, area, file, draw, place: (t) => (last = attempt(at, `${file}: ${label}`, () => spot(at(t))) ?? last) });
    },
  };
  return { room, parts };
}
