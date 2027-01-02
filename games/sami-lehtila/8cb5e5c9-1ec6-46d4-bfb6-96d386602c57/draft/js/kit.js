import { attempt } from './guard.js';
import { moverOf } from './enemies/common.js';
import { ROOM, FH, FLOORS } from './house.js';
import { hangRope } from './rope.js';
import { TUNED } from './rooms/tuned.js';

// ---- what the files in rooms/ build with. Everything is measured in the room's
// own tiles: x 0..20 from its left wall, heights up from its floor.
export const WAKE = 1, SPUTTER = .7, REST = .3;
/** The tools of one room. What they make gathers in `parts` until the room is whole. */
export function createKit({ x: x0, floor, seed, file, w: roomW = ROOM, h: roomH = FH }) {
  const parts = { solids: [], oneways: [], furniture: [], hazards: [], actors: [], minds: [], trash: [], backs: [], things: [], slopes: [], presses: [], rests: [], lights: [], music: [], ropes: [], dances: [], shuts: [], pits: [], lamps: [], boards: [], kickers: [], checkpoints: [], assets: [] };
  // Everything a room places is an asset with a name of its own, `label#n`, and the
  // values that the sliders can change: [value, least, most].
  const made = {}, near = (v) => [v, v - 8, v + 8], positive = (v, k = 3) => [v, v / k, v * k];
  const asset = (kind, label, fields, p) => {
    if (kind !== 'anchor') made[label] = (made[label] ?? -1) + 1;
    const id = kind === 'anchor' ? `anchor:${label}` : `${label}#${made[label]}`, set = TUNED[file]?.[id] ?? {}, known = Object.entries(fields).filter(([, f]) => f && Number.isFinite(f[0])), values = {};
    for (const [k, [v]] of known) values[k] = set[k] ?? v;
    parts.assets.push({ id, kind, label, fields: Object.fromEntries(known), values, parent: p?.id, from: { x: p?.x ?? 0, up: p?.up ?? 0 } });
    return [id, values];
  };
  // What a piece hangs from, as its `more` says: anchor `id` now at x, up. dx, dup turn the piece's
  // own numbers into the room's, and rel turns them into the way from the anchor.
  const anchors = {}, FREE = { x: 0, up: 0, dx: 0, dup: 0, rel: (x, up) => [x, up] };
  const owner = (more) => {
    const name = more?.parent ?? more?.partOf; if (name === undefined) return FREE;
    const a = anchors[name]; if (!a) throw new Error(`no anchor '${name}' has been made before its part`);
    const exact = (v) => +v.toFixed(6);
    return more.parent === undefined ? { ...a, dx: 0, dup: 0, rel: (x, up) => [exact(x - a.x), exact(up - a.up)] } : { ...a, dx: a.x, dup: a.up, rel: (x, up) => [x, up] };
  };
  // the parts' width is the anchor's when it is the same
  const width = (w, p) => w > 0 && w !== p.w && positive(w);
  const mindKey = (name) => name && `${file}/${name}`;
  // `rest` is its height with nobody on it and `sunk` how far it is pressed down now: js/player.js moves it
  const oneway = (x, up, w, id, { bounce, drop, sink }, { hold = false, teach = false, nojump = false, flungBy } = {}) => { const o = { asset: id, x: x0 + x, y: floor - up, w, h: .2, label: '', kind: 'furniture', bounce, drop, sink, hold: !!hold, teach: !!teach, nojump: !!nojump, flungBy, file, rest: floor - up, sunk: 0 }; parts.oneways.push(o); return o; };
  // a level that cannot be passed from below: a slab `thick` tiles down from its upper edge
  const slab = (x, up, w, thick, id, nojump) => parts.solids.push({ asset: id, x: x0 + x, y: floor - up, w, h: thick, kind: 'level', nojump: !!nojump });
  // the sliders of a level that gives; no fall is faster than one of 4 tiles
  const springy = (more) => ({ bounce: more?.bounce && positive(more.bounce), drop: more?.drop && [more.drop, more.drop / 3, Math.max(4, more.drop)], sink: more?.sink && [more.sink, 0, .4] });
  const area = { x: x0, y: floor - roomH, w: roomW, h: roomH }, danger = (h) => parts.hazards.push({ area, ...h, file });
  // a spot or a part of one in the house's tiles
  const box = (q) => { const x = x0 + q.x, y = floor - q.up; return q.r ? { cx: x, cy: y, radius: q.r, w: q.r * 2, h: q.r * 2, x: x - q.r, y: y - q.r } : { x: x - q.w / 2, y: y - q.h, w: q.w, h: q.h }; };
  const spot = (q) => {
    const at = { ...q, px: x0 + q.x, py: floor - q.up };
    if (q.slides) { const [a, b] = [...q.slides].sort((m, n) => m[0] - n[0]); at.slides = b[0] - a[0] > .05 ? { x0: x0 + a[0], y0: floor - a[1], x1: x0 + b[0], y1: floor - b[1] } : undefined; }
    if (!q.parts) return q.r || q.w ? Object.assign(at, box(q)) : at;
    const parts = q.parts.map(box), x = Math.min(...parts.map((b) => b.x)), y = Math.min(...parts.map((b) => b.y));
    return Object.assign(at, { parts, x, y, w: Math.max(...parts.map((b) => b.x + b.w)) - x, h: Math.max(...parts.map((b) => b.y + b.h)) - y });
  };
  // at() with its place and its time changed by the sliders. What has a mind is
  // bound to where he is and to the clock, so it is not moved.
  const placed = (kind, label, at, mind, more) => {
    const p = owner(more), [id, v] = asset(kind, label, mind ? {} : { x: [0, -8, 8], up: [0, -8, 8], tempo: [1, .3, 3], offset: [0, 0, 10] }, p);
    const { x = 0, up = 0, tempo = 1, offset = 0 } = v, dx = x + p.dx, dup = up + p.dup;
    if (!dx && !dup && tempo === 1 && !offset) return [id, at];
    const move = (q) => ({ ...q, x: q.x + dx, up: q.up + dup });
    return [id, (t, m) => { const q = move(at(t * tempo + offset, m)); for (const k of ['vx', 'vy']) if (q[k]) q[k] *= tempo; if (q.parts) q.parts = q.parts.map(move); if (q.slides) q.slides = q.slides.map(([a, b]) => [a + dx, b + dup]); return q; }];
  };
  let count = 0;
  const room = {
    // A place in the room that several pieces hang from. In the wishes view it is dragged as one
    // thing and its pieces go along. at: [x, height] or [x, height, width]. Gives the same numbers
    // as the sliders have set them, for the room to measure the rest from: make the anchors first.
    // A piece is hung from it in its `more`, in one of two ways:
    //   parent: 'name'   the piece's x and height are counted from the anchor
    //   partOf: 'name'   they are the room's as always, worked out from the anchor's numbers
    // Either way what the sliders set for the piece itself is its distance from the anchor.
    anchor(label, [x, up, w]) {
      if (anchors[label]) throw new Error(`two anchors are called '${label}'`);
      const [id, v] = asset('anchor', label, { x: near(x), up: near(up), w: w > 0 && positive(w) });
      anchors[label] = { id, ...v }; return w === undefined ? [v.x, v.up] : [v.x, v.up, v.w ?? w];
    },
    // look: a name in furniture/common.js or a function (g, f, t, done) drawing in tiles with 0,0 at
    // the left end of what it stands on. tops: the heights one can stand on, over
    // its whole width; ledge() adds one of another width.
    // more: `up` lifts it off the floor, `solid: true` makes it bar the way from the floor to its
    // height h, `solid: .4` makes each of its tops a slab that thick, hit by the head from below and
    // reached only round its end (without tops the slab is at `up`); render.js draws the slab. `mind` names
    // the mind (below) that look gets as its fifth argument, `bounce` makes the tops
    // springy: who falls on one is thrown up, his feet that many tiles above it. With
    // down held he stays on it, and he walks past under it as under any level. `drop` is
    // the fall in tiles it takes to be thrown; one who comes down from less only rocks a little.
    // `sink: .12` makes the tops go down that many tiles in a moment while he stands on them. The
    // look finds them in f.levels: g.translate(0, f.levels[0].sunk) takes the drawing along.
    // `hold: true` keeps him on the tops: down and jump is there a plain jump, as on the floor, and from below he jumps through as ever.
    // `nojump: true`: no jump works on the tops, nor just after he has walked off them.
    // `teach: true` shows the keys down and jump over his head while he stands on the tops.
    // `flungBy` is the label of a hazard of this room: while its at(t) gives `flings: { high, angle, way }`, who stands on the tops is
    // thrown into the air, his feet `high` tiles up, `angle` degrees from the level towards `way`, -1 left or 1 right (danger.js, `flingAt`).
    // `sees: true` gives look Viljo himself as its sixth argument, for a mirror or a screen: { x, up, vx, vy, face, ground,
    // crouch, ladder, lying, limp, … } in the room's tiles, as he is in this very picture, also while he falls dead. It
    // goes as it is to drawHero(g, x, y, size, him, t, hero), hero being a createHero() of its own. null in the story.
    furniture(look, x, w, h, tops, more) {
      const p = owner(more), low = more?.up ?? 0, [rx, rup] = p.rel(x, low), [id, v] = asset('furniture', look.name || String(look), { x: near(rx), up: near(rup), w: width(w, p), ...springy(more) }, p);
      v.x += p.x; v.up += p.up;
      parts.furniture.push({ look, decor: !tops.length && !more?.solid, x: x0 + v.x, y: floor - v.up, w: v.w ?? w, h, seed: seed + 53 * count++, file, ...more, bounce: v.bounce, drop: v.drop, asset: id, mind: mindKey(more?.mind), sees: more?.sees && { x: x0, floor }, levels: [] });
      const { levels } = parts.furniture.at(-1);
      if (typeof more?.solid === 'number') for (const top of tops.length ? tops : [low]) slab(v.x, top + (v.up - low), v.w ?? w, more.solid, id, more.nojump);
      else if (more?.solid) parts.solids.push({ x: x0 + v.x, y: floor - h - (v.up - low), w: v.w ?? w, h, kind: 'furniture', nojump: !!more.nojump });
      if (typeof more?.solid !== 'number') for (const top of tops) levels.push(oneway(v.x, top + v.up - low, v.w ?? w, id, v, more));
    },
    // A level to stand on and nothing to see: x its left end, w its width. more: `bounce`, `drop`, `sink`, `hold`, `teach`, `nojump`, `flungBy` and `solid: .4` as above.
    // Gives the level, whose `sunk` a piece of furniture can be given to draw itself by: const back = room.ledge(…, { sink: .12 }); room.furniture(chair, …, { back }).
    ledge(x, up, w, more) {
      const p = owner(more), [rx, rup] = p.rel(x, up), [id, v] = asset('ledge', 'taso', { x: near(rx), up: near(rup), w: width(w, p), ...springy(more) }, p), at = [v.x + p.x, v.up + p.up, v.w ?? w];
      if (more?.solid) slab(...at, more.solid, id, more.nojump); else return oneway(...at, id, v, more);
    },
    // A slanting bar between two points [x, height] of its upper edge, which nobody gets through: not from
    // the side, from below or from above. Its upside is walked like stairs. thick: tiles across the bar. Nothing is
    // drawn of it unless `seen` is true: the room draws what is there, and `seen` shows whether the two agree.
    // `through: true` makes it like a thin level: he jumps through it from below, walks past under it, stands and walks
    // on it, and gets down through it with down and jump, but not with `hold: true`. Then it has no strips: player.js knows its line from SLOPES.
    // `slides: true` beside `through`: he slides down it and may jump on the way (slide.js), and with uphill held he walks up it.
    slope(label, [ax, aup], [bx, bup], { thick = .3, seen = false, through = false, hold = false, slides = false, ...more } = {}) {
      if (ax > bx) [ax, aup, bx, bup] = [bx, bup, ax, aup];
      const wide = bx - ax, rise = bup - aup; if (!(wide >= .2)) throw new Error(`slope '${label}' is upright: use a solid piece of furniture`);
      const p = owner(more), [rx, rup] = p.rel(ax, aup), [id, v] = asset('slope', label, { x: near(rx), up: near(rup) }, p), left = x0 + v.x + p.x, top = floor - v.up - p.up;
      // made of upright strips, so narrow that a step between two is small; the first and the last are as high as its ends
      const deep = thick * Math.hypot(wide, rise) / wide, n = Math.ceil(Math.max(wide / .15, Math.abs(rise) / .15)), w = wide / n;
      if (!through) for (let i = 0; i < n; i++) parts.solids.push({ asset: id, x: left + i * w, y: top - rise * i / (n - 1), w, h: deep, kind: 'slope' });
      parts.slopes.push({ asset: id, file, x: left, y: Math.min(top, top - rise), w: wide, h: Math.abs(rise) + deep, from: top, to: top - rise, deep, seen, through, hold, face: through && slides && { id: `${file}/${id}`, bar: true, x0: left, y0: top, x1: left + wide, y1: top - rise } });
    },
    // A number of the room's own that gets a slider: name in Finnish, [value, least,
    // most]. `true` or `false` instead of these three gets a box to tick. It is shown with the assets called `label`: a hazard's label, or the name
    // of the look of a piece of furniture. Gives the value to use.
    knob(label, name, range) {
      parts.knobs = { ...parts.knobs, [label]: { ...parts.knobs?.[label], [name]: range } };
      const set = TUNED[file]?.[`knob:${label}`]?.[name];
      return typeof range === 'boolean' ? !!(set ?? range) : set ?? range[0]; // a tick is saved as 1 or 0
    },
    // list of [x, height, kind, more], more also `parent` or `partOf`; kind is one of TRASHES in trash.js. more: `heldBy` is the
    // label of a hazard of this room: while its at(t) gives `holds: true`, the piece cannot
    // be picked up and is drawn behind the hazards. `under: true`: always drawn behind the
    // hazards, and picked up as any other. `look: 2` picks one of the looks of the
    // kind (LOOKS in trash.js); without it the room gets one that its neighbours do not have.
    trash: (list) => { for (const [x, up, kind, more] of list) { const p = owner(more), [rx, rup] = p.rel(x, up), [id, v] = asset('trash', kind, { x: near(rx), up: near(rup) }, p); parts.trash.push({ ...more, file, x: x0 + v.x + p.x, y: floor - v.up - p.up, kind, asset: id }); } },
    // An opening on the floor through which he goes behind the wall (js/behind.js). x, w, h: the opening,
    // as in what draws it. from: how far he gets behind the wall, to its left or to its right. walk: where he is
    // led to, by itself the edge of the opening, where half of him is covered. The arrow up shows
    // over his head in the opening. Behind the wall he is drawn after the furniture and before the hazards, only
    // where the opening is, no hazard hits him, and the minds are told `him.behind`, the opening's name.
    // He comes out by walking away from the wall he is behind, from the middle of the opening on. Behind, he walks to the other
    // edge of the opening and no farther, and is drawn a little darker.
    // open(t): may he go in and come out at time t? While it is false up does not take him in, and he stays behind. One already on
    // his way in by himself gets there.
    behind(name, { x, w, h, from, walk = from < x ? x : x + w, open }, more) {
      const p = owner(more), [rx, rup] = p.rel(x, 0), dx = rx + p.x - x, up = rup + p.up;
      if (![x, w, h, from, walk].every(Number.isFinite) || (from >= x && from <= x + w)) throw new Error(`behind '${name}': from is to be beside the opening`);
      parts.backs.push({ name, file, x: x0 + x + dx, y: floor - up, w, h, from: x0 + from + dx, walk: x0 + walk + dx, open });
    },
    // A thing he can hold in this room only: he picks it up like trash, it flies beside the lives and is seen in
    // his hand, and is back in its place when he leaves the room or dies. He holds one at a time. name: also the
    // key of its look in the room's `items`, drawn as that of a quest item. more: `behind` is the
    // name of an opening: it lies behind that wall. The minds are told `him.holds`, its name.
    // `to: [x, height]` is where he leaves it: it drops there from his hand as he comes to it. Then the
    // room draws it, the minds are told `him.left`, its name, also in his next life, and he gets
    // it again only after he has left the room.
    thing(name, x, up, more) {
      const p = owner(more), [rx, rup] = p.rel(x, up), [id, v] = asset('thing', name, { x: near(rx), up: near(rup) }, p);
      parts.things.push({ id: name, behind: more?.behind, file, asset: id, x: x0 + v.x + p.x, y: floor - v.up - p.up, to: more?.to && { x: x0 + more.to[0] + p.dx, y: floor - more.to[1] - p.dup } });
    },
    // Wakes up: sleeps on a stop, shivers for WAKE seconds, flies to the next
    // stop and sleeps again, round and round. Only the flight hurts. speed: tiles
    // a second; arc: how high it rises over the straight line, below it when
    // negative; offset: seconds into the round at the start; stops: [x, height].
    flinger(kind, color, label, speed, arc, rest, offset, stops, more) {
      const { w, h } = moverOf(kind), legs = [], p = owner(more), [id, v] = asset('hazard', label, { x: [0, -8, 8], up: [0, -8, 8], speed: positive(speed), arc: [arc, arc - 5, arc + 5], rest: positive(rest), offset: [offset, 0, offset + 12] }, p);
      ({ speed, arc, rest, offset } = v); stops = stops.map(([x, up]) => [x + v.x + p.dx, up + v.up + p.dup]);
      let start = 0;
      stops.forEach(([x, up], i) => {
        const [tx, tup] = stops[(i + 1) % stops.length], fly = Math.max(.6, Math.hypot(tx - x, tup - up) / speed);
        legs.push({ x: x0 + x, y: floor - up, tx: x0 + tx, ty: floor - tup, start, rest, fly }); start += rest + fly;
      });
      danger({ asset: id, kind, color, label, arc, w, h, offset, x: legs[0].x - w / 2, y: legs[0].y - h, legs, loop: start });
    },
    // A blade that spins while it goes back and forth on a straight path between
    // two points [x, height]. period: seconds there and back; speed: radians a second.
    spinner(kind, label, period, offset, [ax, ah], [bx, bh], speed = 6.5, more = undefined) {
      const p = owner(more), [id, v] = asset('hazard', label, { x: [0, -8, 8], up: [0, -8, 8], period: positive(period), offset: [offset, 0, offset + period], speed: positive(speed) }, p);
      ({ period, offset, speed } = v); ax += v.x + p.dx; bx += v.x + p.dx; ah += v.up + p.dup; bh += v.up + p.dup;
      const { w, h } = moverOf(kind), a = [x0 + ax, floor - ah], b = [x0 + bx, floor - bh];
      danger({ asset: id, kind, label, period, offset, a, b, spin: speed, w, h, x: a[0] - w / 2, y: a[1] - h / 2 });
    },
    // Burners at xs light one after another, `gap` seconds apart, and burn for `burn`
    // seconds of every `cycle`. A burner sputters for SPUTTER seconds first.
    burners(label, xs, up, high, { cycle, gap, burn, ...more }) {
      const p = owner(more), [, rup] = p.rel(0, up), [id, v] = asset('hazard', label, { x: [0, -8, 8], up: near(rup), high: positive(high), cycle: positive(cycle), gap: positive(gap), burn: positive(burn) }, p);
      xs.forEach((x, i) => danger({ asset: id, label, flame: true, cycle: v.cycle, burn: v.burn, offset: -i * v.gap, w: .7, h: v.high, x: x0 + x + v.x + p.dx - .35, y: floor - v.up - p.up - v.high }));
    },
    // Small round things with eyes. run: tiles it runs to the right and back;
    // pop: how high it is shot, `air` seconds at a time, REST seconds between.
    round(kind, label, x, up, more) {
      const m = { offset: 0, ...more }, p = owner(more), [rx, rup] = p.rel(x, up), [id, v] = asset('hazard', label, { x: near(rx), up: near(rup), run: m.run && positive(m.run), period: m.period && positive(m.period), pop: m.pop && positive(m.pop), air: m.air && positive(m.air), offset: [m.offset, 0, m.offset + 8] }, p);
      const { radius: r } = moverOf(kind), cx = x0 + v.x + p.x, cy = floor - v.up - p.up;
      more = { ...more, ...v }; delete more.x; delete more.up;
      danger({ asset: id, kind, label, radius: r, w: r * 2, h: r * 2, x: cx - r, y: cy - r, cx, cy, offset: 0, ...more });
    },
    // A place where a press of up does something: a switch, a button. The arrow up shows over his head there, and in the
    // moment he presses, the minds are told `him.press`, its name. x: its middle, w: how wide the place is. The room draws it.
    // `open(state)` tells whether it works now, `mind` naming the mind whose state that is: { mind: 'valo', open: (s) => s?.on }.
    press(name, x, { up = 0, w = 1.2, open, mind, ...more } = {}) {
      const p = owner(more), [rx, rup] = p.rel(x, up);
      parts.presses.push({ name, file, x: x0 + rx + p.x, y: floor - rup - p.up, w, open, mind: mindKey(mind) });
    },
    // A place where a press of down lays him on his back, on a bed: the arrow down shows over his head there. He lies until
    // left, right, up or jump. x: the middle of his body, up: the height he stands at there, a level that sinks being at
    // rest, w: from how wide a place he gets down, head: the end where his head is, 1 right, -1 left. While he lies the
    // minds are told `him.lying`, its name.
    lie(name, x, { up = 0, w = 2, head = 1, ...more } = {}) {
      const p = owner(more), [rx, rup] = p.rel(x, up);
      parts.rests.push({ name, file, x: x0 + rx + p.x, y: floor - rup - p.up, w, head });
    },
    // A skateboard that waits at x, `up` tiles high, until he touches it. It takes him along to the right, or to the left with way: -1, over
    // edges and down slopes, until something bars its way. On the ground the way it goes speeds it up while held and the other slows it down
    // (js/board.js, BOARD). A jump on it is an ollie, a second one in the air an ordinary jump, and steering in the air takes him off it. One
    // that rolls up to him from behind on the ground takes him along too. On it he takes no checkpoint but those of closed rooms. It is drawn by itself.
    board(name, x, up, { way = 1, ...more } = {}) {
      const p = owner(more), [rx, rup] = p.rel(x, up);
      parts.boards.push({ id: `${file}/${name}`, file, x: x0 + rx + p.x, y: floor - rup - p.up, way });
    },
    // A ramp for a skateboard that goes `way`. x, up: the ground under its lip, w: how long and h: how high it is. Who rides over the lip is
    // thrown `roll` tiles up, and who jumps at it `air` tiles (BOARD.air unless given), at `least` tiles a second. The press may come a little
    // before the ramp or after the lip. The board flies along, and the second jump is still to be had. It does nothing to him on foot, to a
    // board without him or to one that comes from the other side. It draws nothing: the file that places it draws the ramp.
    kicker(x, up, { way = 1, w = 1.3, h = .5, roll = 1.5, air, least = 10, ...more } = {}) {
      const p = owner(more), [rx, rup] = p.rel(x, up);
      parts.kickers.push({ file, x: x0 + rx + p.x, y: floor - rup - p.up, way, w, h, roll, air, least });
    },
    // A checkpoint of the room's own. In a closed room it is one of those of which the nearest is taken as he comes in; in the attic, the sewer
    // and outdoors he takes it as he passes it, or in the area [x, up, w, h], up being the area's lower edge.
    // `back`: [from, to], the part of the roof whose trash is there again with each life that begins here.
    checkpoint(x, up, area, back) {
      parts.checkpoints.push({ back: back && back.map((v) => x0 + v), x: x0 + x, y: floor - up, own: true, area: area && { x: x0 + area[0], y: floor - area[1] - area[3], w: area[2], h: area[3] } });
    },
    // A rope that hangs still until he takes hold of it by touching it in the air with his hands; the speed he comes with sets it swinging.
    // He climbs along it with up and down and swings himself with left and right, faster when they go with the swing and slower
    // when against it. A jump throws him off with the speed he has just then, down and jump only lets go. x, up: where it hangs
    // from, long: its length. His feet are 1.5 below his hands, and they clasp
    // the rope too when it reaches them; else they kick in the air and only his hands climb. Nothing stops him while he swings, so keep walls and levels out of
    // its way: it goes `most` to either side.
    // How this rope swings, each left out being as on the others: most: how far to either side, radians (1.15 = 66 degrees; .5..1.4, but no more than 1.25 under the slanting roof),
    // push: how fast he gathers speed (tune.js, 6; 3..14), climb: tiles a second down (3.6; 1.5..8); up it is
    // .7 of that with his feet on the rope and .5 without.
    // From rope to rope, long 6 to 11.5 and their ends at one height: with 8 tiles between them he gets over from a standstill after a
    // swing of a second, with 9..10 after two or three swings to and fro, four to five seconds. Who keeps the speed he comes
    // with goes on at once, up to 11 apart. How they swing is in tune.js, `rope`.
    // look(g, f, t) draws it from 0,0 down, f.rope being the rope for ropeAt(f.rope, t, d) of rope.js, which gives the point d tiles down it as it bends just then.
    swing(name, x, { up, long, look, most, push, climb, ...more }) {
      const rope = { name, file, long, most, push, climb, chain: null };
      room.furniture(look ?? hangRope, x, 0, 0, [], { ...more, up, rope });
      const f = parts.furniture.at(-1); Object.assign(rope, { x: f.x, y: f.y }); parts.ropes.push(rope);
    },
    // Moves he is asked to dance. pick(state, t) gives null, or { keys, from, until, move, time }: between the times from and
    // until the first of `keys` ('jump', 'up', 'down', 'left', 'right') makes him dance instead of what it does otherwise, and
    // of several each in its turn. Given before `from`, the keys are seen over his head, dimmer, but do not work yet. One ask is
    // danced once: the next has another `from`. move: 'split', 'hat', 'eyes' or 'alive' (hero.js); time: seconds the last pose is
    // held, .5 unless told. beat: seconds between the beats that the keys over his head pulse to, counted from `from`.
    // While he dances the minds are told him.dance: { move, at, done, of, hit }, hit true once every key is done.
    dance(pick, more) { parts.dances.push({ file, pick, mind: mindKey(more?.mind) }); },
    // Shuts the secret passage's opening in this room from this side while shut(state) is true: no arrow, and no way in. Who
    // comes from behind the wall gets out as always.
    shutPassage(shut, more) { parts.shuts.push({ file, shut, mind: mindKey(more?.mind) }); },
    // The tune heard in this room: pick(state) gives a name in sounds/music.js, or null for silence. more: `mind` names
    // the mind whose state it is given. It stops as he leaves or falls, and goes on from there as he is back.
    music(pick, more) { parts.music.push({ file, pick, mind: mindKey(more?.mind) }); },
    // A pit in the floor of the sewer, x its middle and w its width: the sludge runs down into it from both sides, and who
    // falls in it dies, wellingtons or not. It is drawn as it is. A sideways jump carries 5 to 6 tiles. Give it before the room's `sludge`
    // or after it, in any order. It stays inside the room, and it may not be under a ladder or at a checkpoint (checks.mjs tells).
    pit(x, w = 2.2) {
      if (floor !== FLOORS.sewer) throw new Error('a pit is dug only in the floor of the sewer');
      const [id, v] = asset('pit', 'kolo', { x: near(x), w: positive(w, 2) }), wide = Math.min(v.w, roomW), left = Math.max(0, Math.min(roomW - wide, v.x - wide / 2));
      parts.pits.push({ asset: id, file, x: x0 + left, y: floor, w: wide });
    },
    // A dark room is seen round x, up as far as `reach` tiles, in light of this colour (dark.js). Its bulb glows at x, up; the lamp itself is furniture
    lamp(x, up, reach, color) { parts.lamps.push({ file, x: x0 + x, y: floor - up, reach, color }); },
    // Light over the whole room, him too: look(g, { w, h }, t, state) paints it last of all, 0,0 at the left end of the
    // floor. The room's walls and ceiling cut it. more: `mind` names the mind that look gets as `state`.
    light(name, look, more) { parts.lights.push({ name, file, look, mind: mindKey(more?.mind) }); },
    // What notices him. react(mind, him, t) is asked at every moment he is near and
    // gives what the mind is from then on: undefined at first and when nothing is
    // up, else an object that is never changed, only replaced. It holds the times
    // at which things began, and at(t, mind) follows from them. him: { x, up,
    // crouch, sunk, behind, rides, holds, left, done, press, lying, tune, dance } in the room's tiles, x outside 0..20 when he is in the next room.
    // On a level that sinks `up` is the height of the level at rest, and `sunk` how far it is down.
    // `rides` is true while he is on a skateboard.
    // `tune` is { name, at }, the tune of the room and how many seconds of it have been played, also with the sound off.
    // `done` is the set of the quest items (items.js) he has or has done: him.done.has('fireWest').
    // It ends as he goes away from the room, and with his life. more: `keeps: true` makes it go on over his death, and
    // `stays: true` over both, such as a light he has switched on.
    mind: (name, react, more) => { parts.minds.push({ key: mindKey(name), react, area, file, keeps: !!(more?.keeps || more?.stays), stays: !!more?.stays }); },
    // Anything else. at(t) says where it is at time t: { x, up, w, h } with x its
    // middle and up its bottom, or { x, up, r } for a ball, up being its middle.
    // A shape of several pieces gives { x, up, parts: [...] } instead, each part one
    // of those two, and x, up is only where it is drawn from.
    // Add `safe: true` while it does not hurt, vx and vy (tiles a second, down
    // positive) while it moves, and whatever draw needs. draw(g, state, t) draws in tiles
    // with 0,0 at that same point, y up negative.
    // more: `mind` names the mind that at gets as its second argument. `rooms: 1` lets it go
    // on into the next room on the right, -1 on the left: it is seen and hurts there too, x
    // going on past 20 or below 0. The next room must be passable with it. `wade: true`: water on the floor, harmless in wellingtons.
    // `slides: [[x, up], [x, up]]` of at(t) is a slanting face between two points, for as long as it is given: who comes down on it
    // slides to its lower end and may jump on the way, but not climb it. From below he passes through. It may turn (slide.js).
    hazard(label, at, draw, more) {
      const mind = mindKey(more?.mind), [id, own] = placed('hazard', label, at, mind, more); at = own;
      let last = spot(at(0));
      const place = (t, minds) => (last = attempt(at, `${file}: ${label}`, () => spot(at(t, minds?.[mind]))) ?? { ...last, safe: true });
      const { x, y, w, h } = last;
      const rooms = more?.rooms ?? 0, wide = { ...area, x: x0 + Math.min(0, rooms) * roomW, w: roomW * (1 + Math.abs(rooms)) };
      danger({ asset: id, label, place, draw, x, y, w, h, area: wide, wade: !!more?.wade });
    },
    // Lives in full colour but never hurts: a face, a ladle. at(t) gives { x, up }
    // and whatever draw needs; draw as for a hazard. It is behind the hazards. more: `parent` or `partOf`.
    actor(label, at, draw, more) {
      const [id, own] = placed('actor', label, at, undefined, more); at = own;
      let last = spot(at(0));
      parts.actors.push({ asset: id, label, area, file, draw, place: (t) => (last = attempt(at, `${file}: ${label}`, () => spot(at(t))) ?? last) });
    },
  };
  return { room, parts };
}
