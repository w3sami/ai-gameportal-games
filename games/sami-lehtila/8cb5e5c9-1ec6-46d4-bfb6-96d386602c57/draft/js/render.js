// Blockout drawing: coloured rectangles with a label saying what each will be.
// Outdoors the house shows its wall; indoors the wall fades away.
import { ROOM_LIST, FURNITURE, FURNISHED, ITEM_DRAW, trashIn, ACTORS, SOLIDS, ONEWAYS, HAZARDS, LADDERS, GATES, LIFT, BOOKS, CHECKPOINTS, FIREPLACES, ITEMS, TRASH, ROUTES, CHIMNEYS, SKYLIGHT, roofTop, EAVE, ROOF_T, RUNG, X_MIN, X_MAX, HOUSE_W as E, FH, ROOM, FLOORS, DEPTH } from './level.js';
import { createHero, drawHero } from './hero.js';
import { attempt, lookAt, blade, burningMatch, critter, flame, furniture, mover, ownHazard, place, roomWall, shutGate, trashPiece } from './props.js';
import { drawLift } from './lift.js';
import { drawHints } from './hints.js';
import { drawCarried, ownLook, rowAt } from './carried.js';
import { hazardAt, heldAt, smokeAt, MATCH_TIME } from './danger.js';

export const hero = createHero();
const stars = Array.from({ length: 260 }, (_, i) => ({ x: (i * 0.61803) % 1, y: (i * 0.75488) % 1, r: .5 + (i * 7 % 10) / 8 }));

const secret = GATES.find((q) => q.id === 'passage');

export const isOutside = (p) => p.y < .1 && (p.x < 0 || p.x > E || p.y <= roofTop(p.x) + .3);
export const isUnder = (p) => p.y > .6;

export function draw(g, W, H, s) {
  const { cam, player: p, world, t, facade, ground } = s;
  const S = cam.scale, X = (x) => (x - cam.x) * S + W / 2, Y = (y) => (y - cam.y) * S + H / 2;
  const box = (r, color) => { g.fillStyle = color; g.fillRect(X(r.x), Y(r.y), r.w * S + .6, r.h * S + .6); };
  const seen = (r) => X(r.x + r.w) > -60 && X(r.x) < W + 60 && Y(r.y + r.h) > -60 && Y(r.y) < H + 60;
  const text = (str, x, y, size, color = '#fff', align = 'center') => {
    if (size < 7) return;
    g.font = `600 ${size}px system-ui, sans-serif`; g.textAlign = align; g.textBaseline = 'middle';
    g.lineWidth = 3; g.strokeStyle = '#000a'; g.strokeText(str, x, y); g.fillStyle = color; g.fillText(str, x, y);
  };
  lookAt(g, X(p.x), Y(p.y - 1.1));
  const label = Math.max(9, Math.min(13, S * .33));
  const detail = S > 18;

  // night sky
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#070b20'); sky.addColorStop(1, '#273061');
  g.fillStyle = sky; g.fillRect(0, 0, W, H); g.fillStyle = '#fff';
  for (const st of stars) { g.globalAlpha = .5 + .4 * Math.sin(t * 1.5 + st.x * 90); g.fillRect(((st.x * W - cam.x * 2) % W + W) % W, st.y * H, st.r * 1.6, st.r * 1.6); }
  g.globalAlpha = 1; g.fillStyle = '#f4ecc8'; g.beginPath(); g.arc(W * .82, H * .18, 26, 0, 7); g.fill();

  // attic and rooms
  const roofShape = (d) => { g.beginPath(); for (const [x, y] of [[-EAVE, roofTop(-EAVE) + d], [E / 2, roofTop(E / 2) + d], [E + EAVE, roofTop(E + EAVE) + d]]) g.lineTo(X(x), Y(y)); };
  roofShape(0); g.lineTo(X(E), Y(FLOORS.attic)); g.lineTo(X(0), Y(FLOORS.attic)); g.closePath(); g.fillStyle = '#4b3a34'; g.fill();
  box({ x: 0, y: FLOORS.attic, w: E, h: FLOORS.cellar - FLOORS.attic }, '#5a4c40');
  for (const x of [-10, E + 10]) box({ x: x - .6, y: 0, w: 1.2, h: FLOORS.cellar + 1.5 }, '#241a14');
  const roomsUnder = [], roomsAbove = [];
  for (const r of ROOM_LIST) if (r.color && seen(r)) { box(r, r.ready ? r.color : '#17141d'); (r.y >= 0 ? roomsUnder : roomsAbove).push(r); }

  for (const r of ROOM_LIST) if (FURNISHED.has(r.name) && seen(r)) attempt(r, `${r.file}: wall`, () => place(g, X(r.x), Y(r.y + r.h), S, () => roomWall(g, r.w, r.h, FURNISHED.get(r.name))));
  for (const q of SOLIDS) if (!['edge', 'furniture'].includes(q.kind) && seen(q)) box(q, { earth: '#3a2c22', slab: '#d8c7a4', wall: '#c4b08a', chimney: '#8d4b3a' }[q.kind]);
  // fireplaces, the lift shaft and its car
  for (const f of FIREPLACES) {
    box({ x: f.x - 1.6, y: f.y - 2.8, w: 3.2, h: 2.8 }, '#7a4436'); box({ x: f.x - 1, y: f.y - 1.9, w: 2, h: 1.9 }, '#1a1210');
    if (f.lit(world.items)) box({ x: f.x - .7, y: f.y - 1 - Math.sin(t * 9) * .15, w: 1.4, h: 1 + Math.sin(t * 9) * .15 }, '#ff9a2e');
  }
  for (const f of FURNITURE) if (X(f.x + f.w) > -S * 3 && X(f.x) < W + S * 3 && Y(f.y) > -S * 5 && Y(f.y) < H + S * 9) furniture(g, X(f.x), Y(f.y), S, f, t, world.items, p.minds?.[f.mind]);
  // every level in a room has the same light edge, so that one sees where to jump
  for (const o of ONEWAYS) if (o.kind === 'furniture' && seen(o)) { box({ x: o.x, y: o.y, w: o.w, h: .1 }, '#f6e7c4'); box({ x: o.x, y: o.y + .1, w: o.w, h: .07 }, '#0c0a12a0'); }
  // library shelves, and the bookcase that hides the passage
  const books = (x, y, w, h) => {
    box({ x, y, w, h }, '#3f2718');
    for (let row = 0; row * 1.5 < h - .2; row++) for (let i = 0; i < 6; i++) box({ x: x + .15 + i * (w - .3) / 6, y: y + row * 1.5 + .3 + (i * 3 + row) % 3 * .1, w: (w - .3) / 6 - .05, h: 1.1 - (i * 3 + row) % 3 * .1 }, ['#b5493c', '#3c7a8a', '#c59a3c', '#5a7a43'][(i + row) % 4]);
  };
  BOOKS.forEach((b, i) => {
    const out = world.books.out.has(i);
    g.save(); g.translate(X(b.x), Y(b.y)); g.rotate(out ? .45 : 0);
    g.fillStyle = out ? '#ffd24a' : '#b5493c'; g.fillRect(-S * .4, -S * 1.5, S * .8, S * 1.5); g.fillStyle = '#fff3c9'; g.fillRect(-S * .4, -S * 1.2, S * .8, S * .15); g.restore();
  });
  if (detail) text('kirjat: ylös kääntää', X(BOOKS[1].x), Y(BOOKS[1].y - 2.6), label);
  books(secret.x - .6 + (world.open.has('passage') ? 2 : 0), FLOORS.first - 4.5, 2.4, 4.5);
  const picture = (x, y, z) => {
    g.fillStyle = '#10202c'; g.fillRect(x, y, z * 6, z * 4); g.strokeStyle = '#9fdcff'; g.lineWidth = 2; g.strokeRect(x, y, z * 6, z * 4);
    BOOKS.forEach((b, i) => { g.fillStyle = world.books.goal.has(i) ? '#ffd24a' : '#5d3a30'; g.fillRect(x + z * (.9 + i % 3 * 1.7), y + z * (.35 + Math.floor(i / 3) * 1.2), z * .75, z * .95); });
  };
  const tv = ITEMS.find((i) => i.id === 'code'), known = world.items.has('code');
  if (known) picture(X(tv.x) - S * 1.5, Y(tv.y - 2.6), S * .5);
  const { x: lx, w: lw, stops } = LIFT;
  g.globalAlpha = .45; box({ x: lx, y: stops[0] - 5, w: lw, h: stops[3] - stops[0] + 5 }, '#14141c'); g.globalAlpha = 1;
  drawLift(g, X, Y, S, world.lift, world.items.has('power'), t);
  for (const o of ONEWAYS) if (seen(o) && !['outside', 'furniture'].includes(o.kind) && !(Math.abs(o.x - secret.x) < .1 && o.y === secret.y && !world.open.has('passage'))) {
    box(o, '#a97c3f');
    if (detail && o.label) text(o.label, X(o.x + o.w / 2), Y(o.y + .8), label);
  }
  const ladders = (outside) => { for (const l of LADDERS) if ((!l.secret || world.open.has(l.secret)) && ((l.x < 0 || l.x > E) && l.top < 0) === outside) {
    g.strokeStyle = '#ffe2a0'; g.lineWidth = Math.max(1, S * .07); g.beginPath();
    for (const d of [-.35, .35]) { g.moveTo(X(l.x + d), Y(l.top)); g.lineTo(X(l.x + d), Y(l.bottom)); }
    if (detail) for (let y = l.top + RUNG; y < l.bottom; y += RUNG) { g.moveTo(X(l.x - .35), Y(y)); g.lineTo(X(l.x + .35), Y(y)); }
    g.stroke();
  } };
  ladders(false);
  const hazard = (h0) => { const h = hazardAt(h0, t, p.minds); if (!seen(h.draw ? h.area : h)) return; const own = h.draw ? ownHazard : h.legs ? mover : h.spin ? blade : h.flame ? flame : h.radius ? critter : null; if (own) { own(g, X, Y, S, h, t); return; } box(h, '#e8364a'); if (detail) text(h.label, X(h.x + h.w / 2), Y(h.y) - label * .7, label, '#ffb0b8'); };
  const outdoors = (h) => h.x < 0 || h.x > E || h.y < roofTop(h.x);
  const piece = (q) => { if (world.trash.has(q.id) || X(q.x) < -9 || X(q.x) > W + 9) return; if (S > 12) { trashPiece(g, X(q.x), Y(q.y), S, q.kind, t, q.n, q.look); return; } const z = Math.max(3, S * .34); g.fillStyle = '#7dff6a'; g.fillRect(X(q.x) - z / 2, Y(q.y) - z, z, z); g.strokeStyle = '#063'; g.lineWidth = 1; g.strokeRect(X(q.x) - z / 2, Y(q.y) - z, z, z); };
  const openAir = (q) => q.x < 0 || q.x > E || q.y <= roofTop(q.x) + .05;
  const thing = (it) => {
    const own = ITEM_DRAW[it.id], got = world.items.has(it.id);
    if (own && !s.overview) { if (!got || it.spot) attempt(own, `${own.file}: ${it.id}`, () => place(g, X(it.x), Y(it.y), S, () => own.look(g, t, got, trashIn(own.file, world.trash)))); return; }
    if (got) return;
    if (ownLook(it.id) && !s.overview) { place(g, X(it.x), Y(it.y), S, () => ownLook(it.id)(g, t, 1)); return; }
    box({ x: it.x - .4, y: it.y - .9, w: .8, h: .8 }, '#ffd24a'); text(it.spot ?? it.name, X(it.x), Y(it.y - 1.4), Math.max(label, 10), '#ffd24a');
  };
  ITEMS.forEach(thing);
  for (const a of ACTORS) if (seen(a.area)) ownHazard(g, X, Y, S, { ...a, ...a.place(t) }, t);
  // what a hazard holds is behind it
  const held = new Set(TRASH.filter((q) => heldAt(q, t, p.minds)));
  held.forEach(piece);
  for (const h of HAZARDS) if (h.y > 0 || !outdoors(h)) hazard(h);
  for (const q of TRASH) if (!held.has(q) && (q.y > .5 || !openAir(q))) piece(q);
  for (const r of [...roomsAbove, ...roomsUnder]) if (r.ready && (s.overview || !FURNISHED.has(r.name))) text(r.name, X(r.x + r.w / 2), Y(r.y + 1.4), Math.max(9, Math.min(22, S * 1.2)));
  if (s.overview) text('Ullakko', X(E / 2), Y(FLOORS.attic - 12), 16);

  // covers: earth over the cellar, wall and tiles over the rooms
  if (ground > .01) { g.globalAlpha = ground; box({ x: X_MIN, y: .5, w: X_MAX - X_MIN, h: DEPTH - .5 }, '#3a2c22'); g.globalAlpha = 1; }
  if (facade > .01) {
    g.globalAlpha = facade;
    roofShape(0); g.lineTo(X(E), Y(FLOORS.attic)); g.lineTo(X(0), Y(FLOORS.attic)); g.closePath(); g.fillStyle = '#5b3140'; g.fill();
    box({ x: 0, y: FLOORS.attic, w: E, h: -FLOORS.attic }, '#8b6f63');
    for (const f of [FLOORS.second, FLOORS.first, FLOORS.ground]) {
      box({ x: 0, y: f - FH, w: E, h: .4 }, '#c7ab90');
      for (let i = 0; i < 20; i++) { const x = (i + .5) * ROOM / 2; box({ x: x - 1.9, y: f - 8.4, w: 3.8, h: 5 }, '#c7ab90'); box({ x: x - 1.5, y: f - 8, w: 3, h: 4.2 }, (i * 7 - f) % 3 ? '#26304f' : '#ffd98a'); }
      for (const x of [0, E - .9]) box({ x, y: f - 3, w: .9, h: 3 }, '#3b241c');
    }
    g.globalAlpha = 1;
  }

  // outdoors, always in front of the wall
  g.beginPath();
  for (const [x, d] of [[-EAVE, 0], [E / 2, 0], [E + EAVE, 0], [E + EAVE, ROOF_T], [E / 2, ROOF_T], [-EAVE, ROOF_T]]) g.lineTo(X(x), Y(roofTop(x) + d));
  g.closePath(); g.fillStyle = '#a34a4a'; g.fill();
  box({ x: SKYLIGHT - .7, y: roofTop(SKYLIGHT) - .05, w: 1.4, h: .7 }, '#9fdcff');
  for (const [a, b] of [[X_MIN, 0], [E, X_MAX]]) box({ x: a, y: 0, w: b - a, h: .4 }, '#4fa348');
  for (const o of ONEWAYS) if (o.kind === 'outside') { box(o, '#d9d2c4'); if (detail) text(o.label, X(o.x + o.w / 2), Y(o.y + .8), label); }
  ladders(true);
  if (s.debug) for (const c of CHECKPOINTS) if (Math.abs(X(c.x) - W / 2) < W && (c.y < .1 || ground < .5) && (facade < .5 || isOutside(c))) {
    g.fillStyle = c === s.checkpoint ? '#3dff5a' : '#ffffff80'; g.strokeStyle = '#000a'; g.lineWidth = 2;
    g.beginPath(); g.arc(X(c.x), Y(c.y - .8), Math.max(3, S * .3), 0, 7); g.fill(); g.stroke();
  }
  for (const h of HAZARDS) if (h.y <= 0 && outdoors(h)) hazard(h);
  for (const q of TRASH) if (q.y <= .5 && openAir(q)) piece(q);
  for (const { x } of CHIMNEYS) if (detail) text('savupiippu', X(x), Y(roofTop(x) - 1.2), label);
  for (const f of smokeAt(t, world.items)) { g.globalAlpha = f.a * .75; g.fillStyle = '#d5d5de'; g.beginPath(); g.arc(X(f.x), Y(f.y), f.r * S, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  for (const q of GATES) if (!world.open.has(q.id) && seen(q) && (q.y < .4 || ground < .5)) {
    const hidden = q.y > roofTop(q.x) && q.x > 0 && q.x < E - 1 && facade > .5; if (hidden) continue;
    if (q.secret) { box(q, '#d8c7a4'); continue; }
    if (q.look) {
      const bats = q.look === 'bats';
      for (let i = 0; i < 26; i++) {
        const a = (i * .618 + t * (bats ? .05 : .12)) % 1, x = q.x + q.w * (.5 + .55 * Math.sin(i * 2.4 + t * (bats ? 3 : 1))), y = q.y + q.h * (1 - a);
        g.fillStyle = bats ? '#e8364a' : 'rgba(205,205,215,.6)';
        if (bats) g.fillRect(X(x) - S * .3, Y(y), S * .6, S * .35); else { g.beginPath(); g.arc(X(x), Y(y), S * (.6 + a), 0, 7); g.fill(); }
      }
    } else if (s.overview) box(q, '#c04bff'); else place(g, X(q.x), Y(q.y), S, () => shutGate(g, q, t, world.items.has('power')));
    if (s.overview) text(q.label, X(q.x + q.w / 2), Y(q.y) - 9, Math.max(9, label), '#eac2ff');
  }

  if (s.arrows) {
    g.globalAlpha = s.overview ? 1 : .8; g.lineCap = g.lineJoin = 'round';
    for (const r of ROUTES) {
      g.strokeStyle = g.fillStyle = r.color; g.lineWidth = Math.max(2, S * .1); g.setLineDash(r.short ? [7, 7] : []);
      g.beginPath(); for (const [x, y] of r.pts) g.lineTo(X(x), Y(y)); g.stroke(); g.setLineDash([]);
      for (let i = 1; i < r.pts.length; i++) {
        const [ax, ay] = r.pts[i - 1], [bx, by] = r.pts[i], len = Math.hypot(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax), z = Math.max(6, S * .32);
        const gap = s.overview ? 26 : 9, n = Math.max(1, Math.round(len / gap));
        for (let k = 1; k <= n; k++) { const f = k / n; g.save(); g.translate(X(ax + (bx - ax) * f), Y(ay + (by - ay) * f)); g.rotate(a); g.beginPath(); g.moveTo(z, 0); g.lineTo(-z * .6, -z * .8); g.lineTo(-z * .6, z * .8); g.fill(); g.restore(); }
      }
      if (!r.short) { const [x, y] = r.pts[0], z = Math.max(9, S * .4); g.beginPath(); g.arc(X(x), Y(y), z, 0, 7); g.fill(); g.font = `700 ${z * 1.3}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#111'; g.fillText(r.n, X(x), Y(y)); }
    }
    g.globalAlpha = 1;
  }

  if (known && !s.overview && !world.open.has('passage') && p.x > 6 * ROOM - 2 && p.x < 7 * ROOM && p.y <= FLOORS.first && p.y > FLOORS.second) { const top = rowAt(W).bottom; picture(16, top, 26); text('TV:n kuva', 94, top + 118, 13); }

  if (!s.overview) drawHints(g, X, Y, S, p, world, t, !!s.fall);
  if (s.safe > 0 && Math.floor(t * 12) % 2) g.globalAlpha = .35;
  const hs = s.overview ? Math.max(S, 16) : S, hand = drawHero(g, X(p.x), Y(p.y), hs, p, t, hero, world.burn > 0);
  if (world.burn > 0) {
    const part = world.burn / MATCH_TIME, hx = p.x + hand[0], hy = p.y + hand[1];
    place(g, X(hx), Y(hy), S, () => burningMatch(g, t, part));
    box({ x: p.x - 1, y: p.y - 2.8, w: 2, h: .25 }, '#000a'); box({ x: p.x - 1, y: p.y - 2.8, w: 2 * part, h: .25 }, part > .3 ? '#ffd24a' : '#ff4a3a');
  }
  g.globalAlpha = 1;
  if (s.row) drawCarried(g, W, world, t, X, Y, S);
  if (s.overview) {
    let y = rowAt(W).bottom + 12;
    for (const r of ROUTES) if (!r.short) { text(`${r.n}  ${r.name}`, 16, y, 14, r.color, 'left'); y += 20; }
    text('katkoviiva: oikaisu takaisin', 16, y, 13, '#fff', 'left');
  }
}
