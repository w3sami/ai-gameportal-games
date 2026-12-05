"use strict";
/* ============================================================
   cards3d.js — pokeripöytä three.js + cannon.js: kortit lentävät
   jakajalta paikoilleen ja pelimerkit heitetään panokseksi fysiikalla.
   Kääntö, panosten keruu pottiin ja potin siirto voittajalle ovat
   tweenejä, koska niissä liike on ennalta tiedetty.

   Pöydän tulos ei tule fysiikasta: kortit ratkaisee palvelimen pakka.
   Jokainen laite piirtää siksi samat tapahtumat omalla fysiikallaan, eikä
   heittoja striimata kuten jatsin noppia.

   Koordinaatit: pöytä on y = 0 -tasossa, katsojan oma paikka on
   kameran puolella (z > 0). Pöydän muoto seuraa ruudun muotoa: pystyssä
   pitkä akseli on z, vaakana x.

   Rajapinta (kaikki animaatiot jonossa, ks. queue):
     init(wrap)                 kerran
     setSeats(list, viewerSeat) paikat [{ seatId, color }] pöydän ympäri
     seatScreen(seatId)         paikan tietolaatikon kohta ruudulla
     chipsScreen(seatId)        paikan panoksen kohta ruudulla
     potScreen()                potin kohta ruudulla
     dealHole(order, facesFor)  kaksi kierrosta korttia, order = seatId:t
     reveal(seatId, faces)      paikan kortit näkyviin
     fold(seatId)               kortit pois
     dealBoard(cards)           uudet pöytäkortit
     bet(seatId, amount)        panos (kokonaissumma tällä kierroksella)
     collect()                  panokset pottiin
     award(splits)              potti voittajille [{ seatId, amount }]
     reset(snapshot)            pöytä suoraan tilaan ilman animaatiota
     hitSeat(x, y)              kenen kortteja ruudun kohdassa on
     peek(seatId, faces, up)    paikan kortit kuva ylös tai alas heti
   ============================================================ */
window.Cards3D = (function () {
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CARD_W = 1.0, CARD_H = 1.4, CARD_T = .03;
  const CHIP_R = .27, CHIP_H = .09;
  const GRAVITY = 30;
  /* Pelimerkkien arvot ja värit; panos piirretään suurimmista alkaen. */
  const DENOMS = [
    [1000, '#e8c547', '#7a5a10'], [500, '#8b5bd6', '#f2e9ff'], [100, '#262626', '#f5efe0'],
    [25, '#2f9e56', '#f5efe0'], [5, '#d23b33', '#f5efe0'], [1, '#f2efe6', '#3a6bd1'],
  ];
  const MAX_CHIPS_PER_BET = 14;

  let wrap, renderer, scene, camera, world;
  let matFelt, matCard, matChip;
  let tableGroup;
  let rx = 6.2, rz = 3.8; // pöydän säteet
  let seats = []; // { seatId, color, angle, pos: Vector3 (laatikko), cardAt, betAt }
  const seatMap = new Map();
  let cards = [];  // { mesh, body, seatId|'board'|'muck', faceUp, tween }
  let chips = [];  // { mesh, body, seatId|'pot', tween }
  const texCache = new Map();
  let backTex, edgeMat;
  let last = performance.now();
  let lostAt = 0;
  const tweens = new Set();

  /* ---------- Tekstuurit ---------- */
  const SUIT_CHAR = { s: '♠', h: '♥', d: '♦', c: '♣' };
  const RANK_TXT = { T: '10', J: 'J', Q: 'Q', K: 'K', A: 'A' };
  function rankText(r) { return RANK_TXT[r] || r; }
  function faceTexture(card) {
    if (texCache.has(card)) return texCache.get(card);
    const W = 256, H = 358;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.fillStyle = '#fbf8f0'; roundRect(g, 0, 0, W, H, 22); g.fill();
    g.strokeStyle = '#d8cfbd'; g.lineWidth = 4; roundRect(g, 2, 2, W - 4, H - 4, 20); g.stroke();
    const red = card[1] === 'h' || card[1] === 'd';
    g.fillStyle = red ? '#c8261e' : '#1d1a17';
    const rt = rankText(card[0]), st = SUIT_CHAR[card[1]];
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `bold ${rt.length > 1 ? 70 : 82}px Georgia, serif`;
    g.fillText(rt, 50, 56);
    g.font = '58px serif'; g.fillText(st, 50, 122);
    g.save(); g.translate(W - 50, H - 56); g.rotate(Math.PI);
    g.font = `bold ${rt.length > 1 ? 70 : 82}px Georgia, serif`; g.fillText(rt, 0, 0);
    g.font = '58px serif'; g.fillText(st, 0, -66); g.restore();
    g.font = '150px serif'; g.fillText(st, W / 2 + 14, H / 2 + 8);
    const t = new THREE.CanvasTexture(c);
    t.anisotropy = 4;
    texCache.set(card, t);
    return t;
  }
  function backTexture() {
    const W = 256, H = 358;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.fillStyle = '#fbf8f0'; roundRect(g, 0, 0, W, H, 22); g.fill();
    g.fillStyle = '#8f2a24'; roundRect(g, 14, 14, W - 28, H - 28, 14); g.fill();
    g.strokeStyle = 'rgba(255,220,170,.35)'; g.lineWidth = 3;
    for (let i = -H; i < W + H; i += 18) {
      g.beginPath(); g.moveTo(i, 14); g.lineTo(i + H, H); g.stroke();
      g.beginPath(); g.moveTo(i + H, 14); g.lineTo(i, H); g.stroke();
    }
    g.strokeStyle = '#e0a93d'; g.lineWidth = 5; roundRect(g, 24, 24, W - 48, H - 48, 10); g.stroke();
    const t = new THREE.CanvasTexture(c);
    t.anisotropy = 4;
    return t;
  }
  function roundRect(g, x, y, w, h, r) {
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }
  function feltTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#1e5b45'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = `rgba(${10 + Math.random() * 30 | 0},${60 + Math.random() * 40 | 0},${40 + Math.random() * 25 | 0},.25)`;
      g.fillRect(Math.random() * 256, Math.random() * 256, 1.4, 1.4);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 4);
    return t;
  }
  function chipTexture(color, stripe) {
    const key = 'chip' + color;
    if (texCache.has(key)) return texCache.get(key);
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = color; g.beginPath(); g.arc(64, 64, 64, 0, Math.PI * 2); g.fill();
    g.fillStyle = stripe;
    for (let i = 0; i < 6; i++) {
      g.save(); g.translate(64, 64); g.rotate(i * Math.PI / 3); g.fillRect(-9, -64, 18, 22); g.restore();
    }
    g.strokeStyle = stripe; g.lineWidth = 4; g.beginPath(); g.arc(64, 64, 38, 0, Math.PI * 2); g.stroke();
    const t = new THREE.CanvasTexture(c);
    texCache.set(key, t);
    return t;
  }

  /* ---------- Renderöijä ja maailma ---------- */
  function makeRenderer() {
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    r.setPixelRatio(Math.min(devicePixelRatio, 2));
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.domElement.addEventListener('webglcontextlost', () => { lostAt = performance.now(); });
    r.domElement.addEventListener('webglcontextrestored', () => { if (r === renderer) rebuildRenderer(); });
    return r;
  }
  function rebuildRenderer() {
    const old = renderer;
    renderer = makeRenderer();
    wrap.replaceChild(renderer.domElement, old.domElement);
    try { old.dispose(); } catch (e) {}
    lostAt = 0;
    resize(true);
  }

  function init(wrapEl) {
    if (renderer) return;
    wrap = wrapEl;
    renderer = makeRenderer();
    wrap.insertBefore(renderer.domElement, wrap.firstChild);
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(42, 1, .1, 200);

    scene.add(new THREE.AmbientLight(0xfff2dd, .55));
    const key = new THREE.DirectionalLight(0xffe8c0, .9);
    key.position.set(3, 14, 6);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    Object.assign(key.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10 });
    scene.add(key);
    const fill = new THREE.DirectionalLight(0x88aaff, .2);
    fill.position.set(-5, 6, -4); scene.add(fill);

    backTex = backTexture();
    edgeMat = new THREE.MeshStandardMaterial({ color: 0xf2ece0, roughness: .6 });

    world = new CANNON.World();
    world.gravity.set(0, -GRAVITY, 0);
    world.broadphase = new CANNON.NaiveBroadphase();
    world.solver.iterations = 10;
    world.allowSleep = true;
    matFelt = new CANNON.Material('felt');
    matCard = new CANNON.Material('card');
    matChip = new CANNON.Material('chip');
    world.addContactMaterial(new CANNON.ContactMaterial(matFelt, matCard, { friction: .5, restitution: .05 }));
    world.addContactMaterial(new CANNON.ContactMaterial(matCard, matCard, { friction: .3, restitution: .05 }));
    world.addContactMaterial(new CANNON.ContactMaterial(matFelt, matChip, { friction: .5, restitution: .25 }));
    world.addContactMaterial(new CANNON.ContactMaterial(matChip, matChip, { friction: .4, restitution: .2 }));
    world.addContactMaterial(new CANNON.ContactMaterial(matCard, matChip, { friction: .4, restitution: .15 }));
    const floor = new CANNON.Body({ mass: 0, material: matFelt, shape: new CANNON.Plane() });
    floor.quaternion.setFromAxisAngle(new CANNON.Vec3(1, 0, 0), -Math.PI / 2);
    world.addBody(floor);

    buildTable();
    addEventListener('resize', () => resize());
    if (window.ResizeObserver) new ResizeObserver(() => resize()).observe(wrap);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') return;
      if (lostAt) lostAt = performance.now();
      resize(true);
    });
    resize(true);
    requestAnimationFrame(loop);
  }

  /* Pöytä: soikea huopa ja puinen reunus. Rakennetaan uudelleen, kun
     ruudun muoto kääntää pöydän. */
  function buildTable() {
    if (tableGroup) scene.remove(tableGroup);
    tableGroup = new THREE.Group();
    const shape = new THREE.Shape();
    shape.absellipse(0, 0, rx, rz, 0, Math.PI * 2, false, 0);
    const felt = new THREE.Mesh(new THREE.ShapeGeometry(shape, 64),
      new THREE.MeshStandardMaterial({ map: feltTexture(), roughness: .95 }));
    felt.rotation.x = -Math.PI / 2;
    felt.receiveShadow = true;
    tableGroup.add(felt);
    const ring = new THREE.Shape();
    ring.absellipse(0, 0, rx + .9, rz + .9, 0, Math.PI * 2, false, 0);
    const hole = new THREE.Path();
    hole.absellipse(0, 0, rx, rz, 0, Math.PI * 2, true, 0);
    ring.holes.push(hole);
    const rim = new THREE.Mesh(new THREE.ExtrudeGeometry(ring, { depth: .35, bevelEnabled: true, bevelSize: .12, bevelThickness: .12, curveSegments: 64 }),
      new THREE.MeshStandardMaterial({ color: 0x5c4331, roughness: .6 }));
    rim.rotation.x = -Math.PI / 2;
    rim.position.y = -.05;
    rim.castShadow = rim.receiveShadow = true;
    tableGroup.add(rim);
    // Pöytäkorttien paikat ohuina viivoina.
    const lineMat = new THREE.LineBasicMaterial({ color: 0x7fc9a0, transparent: true, opacity: .25 });
    for (let i = 0; i < 5; i++) {
      const p = boardSlot(i);
      const g = new THREE.EdgesGeometry(new THREE.PlaneGeometry(CARD_W * 1.06, CARD_H * 1.06));
      const l = new THREE.LineSegments(g, lineMat);
      l.rotation.x = -Math.PI / 2; l.position.set(p.x, .005, p.z);
      tableGroup.add(l);
    }
    scene.add(tableGroup);
  }

  /* ---------- Paikat ---------- */
  function boardSlot(i) {
    const gap = CARD_W * 1.15;
    const along = (i - 2) * gap;
    return new THREE.Vector3(portrait() ? along * .92 : along, 0, -.1);
  }
  function potSpot() { return new THREE.Vector3(0, 0, -1.45); }
  function portrait() { return rz > rx; }

  /* Paikat soikiolla: katsojan paikka kameran puolella, muut myötäpäivään. */
  function setSeats(list, viewerSeatId) {
    seats = [];
    seatMap.clear();
    const n = list.length;
    const vi = Math.max(0, list.findIndex(s => s.seatId === viewerSeatId));
    list.forEach((s, i) => {
      const k = (i - vi + n) % n;
      const angle = Math.PI / 2 + (2 * Math.PI * k) / n;
      const seat = { seatId: s.seatId, color: s.color, angle };
      seats.push(seat);
      seatMap.set(s.seatId, seat);
    });
    placeSeats();
  }
  function placeSeats() {
    seats.forEach(s => {
      const c = Math.cos(s.angle), si = Math.sin(s.angle);
      s.pos = new THREE.Vector3(c * (rx + .5), 0, si * (rz + .5));
      s.cardAt = new THREE.Vector3(c * (rx - 1.25), 0, si * (rz - 1.25));
      s.betAt = new THREE.Vector3(c * (rx - 2.45), 0, si * (rz - 2.45));
      s.facing = Math.atan2(-c, -si); // kortin yläreuna kohti keskustaa
    });
  }
  function seatScreen(seatId) { const s = seatMap.get(seatId); return s ? toScreen(s.pos) : null; }
  function chipsScreen(seatId) { const s = seatMap.get(seatId); return s ? toScreen(s.betAt) : null; }
  function potScreen() { return toScreen(potSpot()); }
  function cardsScreen(seatId) { const s = seatMap.get(seatId); return s ? toScreen(s.cardAt) : null; }
  function toScreen(v) {
    if (!camera || !wrap) return null;
    const p = v.clone().project(camera);
    return { x: (p.x + 1) / 2 * wrap.clientWidth, y: (1 - p.y) / 2 * wrap.clientHeight };
  }
  function dealerFrom() { return new THREE.Vector3(0, 1.2, portrait() ? -rz * .55 : -rz * .6); }

  /* ---------- Kortit ---------- */
  function makeCard(face) {
    const faceMat = new THREE.MeshStandardMaterial({ map: face ? faceTexture(face) : backTex, roughness: .5 });
    const backMat = new THREE.MeshStandardMaterial({ map: backTex, roughness: .5 });
    // BoxGeometry: +y (indeksi 2) on kuvapuoli, -y (3) selkä.
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(CARD_W, CARD_T, CARD_H), [edgeMat, edgeMat, faceMat, backMat, edgeMat, edgeMat]);
    mesh.castShadow = true; mesh.receiveShadow = true;
    scene.add(mesh);
    const body = new CANNON.Body({ mass: .05, material: matCard, shape: new CANNON.Box(new CANNON.Vec3(CARD_W / 2, CARD_T, CARD_H / 2)) });
    body.linearDamping = .25; body.angularDamping = .5;
    body.sleepSpeedLimit = .15;
    const card = { mesh, body, face: face || null, faceMat, owner: null };
    cards.push(card);
    return card;
  }
  function setFace(card, face) {
    card.face = face;
    card.faceMat.map = face ? faceTexture(face) : backTex;
    card.faceMat.needsUpdate = true;
  }
  function removeCard(card) {
    scene.remove(card.mesh);
    if (card.body.world) world.removeBody(card.body);
    cards = cards.filter(c => c !== card);
  }
  /* Kortin asento: kuvapuoli ylös (up) tai alas, kierto y-akselin ympäri. */
  function cardQuat(yaw, up) {
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
    if (!up) q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI));
    return q;
  }

  /* Heitto: kortti lähtee jakajalta kohti kohdetta liukuen, ja kun se on
     pysähtynyt (tai ajan loputtua), se asettuu siististi paikalleen. */
  function throwCard(card, target, yaw, faceUp, done) {
    const from = dealerFrom();
    const b = card.body;
    b.position.set(from.x, from.y, from.z);
    const q = cardQuat(yaw + (Math.random() - .5) * 2.5, false);
    b.quaternion.set(q.x, q.y, q.z, q.w);
    const dx = target.x - from.x, dz = target.z - from.z;
    const dist = Math.hypot(dx, dz);
    const T = .32 + dist * .035;
    // Lentoaika T, loppuvauhti hidastuu kitkassa (likimääräinen).
    b.velocity.set(dx / T * .82, 2.2, dz / T * .82);
    b.angularVelocity.set(0, (Math.random() < .5 ? -1 : 1) * (8 + Math.random() * 6), 0);
    b.wakeUp();
    world.addBody(b);
    card.flying = true;
    sound('card');
    setTimeout(() => {
      card.flying = false;
      if (b.world) world.removeBody(b);
      tweenCard(card, target, cardQuat(yaw, faceUp), .22, done);
    }, REDUCED ? 0 : 650 + dist * 20);
  }

  function tweenCard(card, toPos, toQuat, dur, done, lift) {
    const fromPos = card.mesh.position.clone();
    const fromQuat = card.mesh.quaternion.clone();
    addTween(dur, (k) => {
      const e = k * k * (3 - 2 * k);
      card.mesh.position.lerpVectors(fromPos, toPos, e);
      card.mesh.position.y = CARD_T / 2 + (lift ? Math.sin(Math.PI * k) * lift : 0) + (toPos.y || 0) * e;
      card.mesh.quaternion.copy(fromQuat).slerp(toQuat, e);
    }, done);
  }

  function holeTarget(seat, i, stack, wide) {
    const side = new THREE.Vector3(Math.cos(seat.facing), 0, -Math.sin(seat.facing));
    const off = (i - .5) * CARD_W * (wide || seat.angle === Math.PI / 2 ? 1.08 : .62); // oma paikka vierekkäin
    const p = seat.cardAt.clone().addScaledVector(side, off);
    p.y = (stack || 0) * CARD_T;
    return p;
  }

  /* ---------- Pelimerkit ---------- */
  function chipBreakdown(amount) {
    const out = [];
    let rest = amount;
    for (const [v, col, stripe] of DENOMS) {
      while (rest >= v && out.length < MAX_CHIPS_PER_BET) { out.push({ v, col, stripe }); rest -= v; }
    }
    return out;
  }
  function makeChip(d) {
    const top = new THREE.MeshStandardMaterial({ map: chipTexture(d.col, d.stripe), roughness: .4 });
    const side = new THREE.MeshStandardMaterial({ color: d.col, roughness: .4 });
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(CHIP_R, CHIP_R, CHIP_H, 24), [side, top, top]);
    mesh.castShadow = true; mesh.receiveShadow = true;
    scene.add(mesh);
    const body = new CANNON.Body({ mass: .02, material: matChip, shape: new CANNON.Cylinder(CHIP_R, CHIP_R, CHIP_H, 10) });
    /* cannon.js:n sylinterin akseli on z; three.js:n y. Muoto käännetään. */
    const sq = new CANNON.Quaternion(); sq.setFromAxisAngle(new CANNON.Vec3(1, 0, 0), -Math.PI / 2);
    body.shapeOrientations[0] = sq;
    body.updateBoundingRadius && body.updateBoundingRadius();
    body.sleepSpeedLimit = .2;
    body.linearDamping = .2; body.angularDamping = .4;
    body.addEventListener('collide', (e) => {
      const v = Math.abs(e.contact.getImpactVelocityAlongNormal());
      if (v > 1.5) sound('chip', v);
    });
    const chip = { mesh, body, owner: null, v: d.v };
    chips.push(chip);
    return chip;
  }
  function removeChip(ch) {
    scene.remove(ch.mesh);
    if (ch.body.world) world.removeBody(ch.body);
    chips = chips.filter(c => c !== ch);
  }
  function chipsOf(owner) { return chips.filter(c => c.owner === owner); }
  /* Siisti pino: pelimerkit suurimmasta pienimpään, enintään 8 pinossa ja
     pinot vierekkäin. */
  function stackLayout(list, center) {
    const sorted = list.slice().sort((a, b) => b.v - a.v);
    const stacks = [];
    sorted.forEach(c => {
      let s = stacks.find(st => st.v === c.v && st.items.length < 8);
      if (!s) { s = { v: c.v, items: [] }; stacks.push(s); }
      s.items.push(c);
    });
    const out = [];
    const per = 3;
    stacks.forEach((s, si) => {
      const col = si % per, row = Math.floor(si / per);
      const cx = center.x + (col - (Math.min(stacks.length, per) - 1) / 2) * CHIP_R * 2.15;
      const cz = center.z + row * CHIP_R * 2.15;
      s.items.forEach((c, i) => out.push([c, new THREE.Vector3(cx, CHIP_H / 2 + i * CHIP_H, cz)]));
    });
    return out;
  }
  function tidyChips(owner, center, dur, done) {
    const lay = stackLayout(chipsOf(owner), center);
    if (!lay.length) { if (done) done(); return; }
    lay.forEach(([c, to], i) => {
      if (c.body.world) world.removeBody(c.body);
      const from = c.mesh.position.clone();
      const fq = c.mesh.quaternion.clone();
      addTween(dur, (k) => {
        const e = k * k * (3 - 2 * k);
        c.mesh.position.lerpVectors(from, to, e);
        c.mesh.position.y += Math.sin(Math.PI * k) * .25;
        c.mesh.quaternion.copy(fq).slerp(new THREE.Quaternion(), e);
      }, i === lay.length - 1 ? done : null);
    });
  }
  /* Panos: lisätään paikan panokseen pelimerkit, jotka puuttuvat uudesta
     summasta, ja ne heitetään paikalta panoksen kohdalle. */
  function tossChips(seat, amount, done) {
    const have = chipsOf(seat.seatId).reduce((s, c) => s + c.v, 0);
    const add = amount - have;
    if (add <= 0) { if (done) done(); return; }
    const list = chipBreakdown(add);
    list.forEach((d, i) => {
      const ch = makeChip(d);
      ch.owner = seat.seatId;
      const from = seat.pos.clone().lerp(seat.betAt, .35);
      const b = ch.body;
      b.position.set(from.x + (Math.random() - .5) * .3, 1 + i * .12, from.z + (Math.random() - .5) * .3);
      const q = new CANNON.Quaternion(); q.setFromEuler(Math.random() - .5, Math.random() * 6, Math.random() - .5);
      b.quaternion = q;
      const dx = seat.betAt.x - b.position.x + (Math.random() - .5) * .5, dz = seat.betAt.z - b.position.z + (Math.random() - .5) * .5;
      const T = .45;
      b.velocity.set(dx / T, 3 + Math.random(), dz / T);
      b.angularVelocity.set((Math.random() - .5) * 10, (Math.random() - .5) * 10, (Math.random() - .5) * 10);
      world.addBody(b);
    });
    setTimeout(() => tidyChips(seat.seatId, seat.betAt, .3, done), REDUCED ? 0 : 1300);
  }

  /* Pelimerkit suoraan pinoksi (palautus tilasta). */
  function placeChips(owner, amount, center) {
    chipBreakdown(amount).forEach(d => { const c = makeChip(d); c.owner = owner; });
    stackLayout(chipsOf(owner), center).forEach(([c, p]) => { c.mesh.position.copy(p); c.mesh.quaternion.identity(); });
  }

  /* ---------- Jono ----------
     Tapahtumat piirretään yksi kerrallaan: jokainen vaihe kutsuu next():iä
     valmistuttuaan. Jonon pituus kertoo, onko pöytä vielä animoimassa. */
  const queue = [];
  let running = false;
  function enqueue(fn) {
    queue.push(fn);
    if (!running) runNext();
  }
  function runNext() {
    const fn = queue.shift();
    if (!fn) { running = false; if (idleCb) idleCb(); return; }
    running = true;
    let called = false;
    const next = () => { if (!called) { called = true; runNext(); } };
    try { fn(next); } catch (e) { console.error(e); next(); }
  }
  let idleCb = null;
  function onIdle(cb) { idleCb = cb; }
  function busy() { return running || queue.length > 0; }
  const wait = (ms) => (next) => setTimeout(next, REDUCED ? 0 : ms);

  /* ---------- Tapahtumat ---------- */
  function dealHole(order, facesFor) {
    enqueue((next) => {
      let n = 0;
      const total = order.length * 2;
      if (!total) return next();
      for (let r = 0; r < 2; r++) {
        order.forEach((seatId, i) => {
          const seat = seatMap.get(seatId);
          const delay = (r * order.length + i) * (REDUCED ? 0 : 140);
          setTimeout(() => {
            if (!seat) { if (++n === total) next(); return; }
            const faces = facesFor(seatId);
            const card = makeCard(faces ? faces[r] : null);
            card.owner = seatId; card.index = r;
            throwCard(card, holeTarget(seat, r, r), seat.facing, !!faces, () => { if (++n === total) next(); });
          }, delay);
        });
      }
    });
    enqueue(wait(150));
  }

  function reveal(seatId, faces) {
    enqueue((next) => {
      const seat = seatMap.get(seatId);
      const own = cards.filter(c => c.owner === seatId).sort((a, b) => a.index - b.index);
      if (!seat || !own.length) return next();
      own.forEach((c, i) => {
        setFace(c, faces[i]);
        tweenCard(c, holeTarget(seat, i, 0), cardQuat(seat.facing, true), .4, i === own.length - 1 ? next : null, .5);
      });
      sound('flip');
    });
  }

  function fold(seatId) {
    enqueue((next) => {
      const own = cards.filter(c => c.owner === seatId);
      if (!own.length) return next();
      const muck = new THREE.Vector3((Math.random() - .5) * 1.2, 0, potSpot().z - .9);
      own.forEach((c, i) => {
        c.owner = 'muck';
        const q = cardQuat(Math.random() * 6, false);
        const to = muck.clone().add(new THREE.Vector3((Math.random() - .5) * .4, cards.filter(x => x.owner === 'muck').length * CARD_T, (Math.random() - .5) * .3));
        tweenCard(c, to, q, .35, i === own.length - 1 ? next : null, .6);
      });
      sound('card');
    });
  }

  function dealBoard(newCards, startIndex) {
    newCards.forEach((face, i) => {
      enqueue((next) => {
        const card = makeCard(null);
        card.owner = 'board';
        const slot = boardSlot(startIndex + i);
        throwCard(card, slot, 0, false, () => {
          setFace(card, face);
          tweenCard(card, slot, cardQuat(0, true), .32, next, .45);
          sound('flip');
        });
      });
      if (i < newCards.length - 1) enqueue(wait(60));
    });
    enqueue(wait(250));
  }

  function bet(seatId, amount) {
    enqueue((next) => {
      const seat = seatMap.get(seatId);
      if (!seat || amount <= 0) return next();
      tossChips(seat, amount, next);
    });
  }

  function collect() {
    enqueue((next) => {
      const moving = chips.filter(c => c.owner !== 'pot');
      if (!moving.length) return next();
      moving.forEach(c => { c.owner = 'pot'; });
      sound('chip', 3);
      tidyChips('pot', potSpot(), .45, next);
    });
    enqueue(wait(120));
  }

  /* Potti voittajille: summat paikoittain, pelimerkit jaetaan suhteessa. */
  function award(splits) {
    enqueue((next) => {
      const pot = chipsOf('pot');
      const total = splits.reduce((s, x) => s + x.amount, 0);
      if (!pot.length || !total) { pot.forEach(removeChip); return next(); }
      let i = 0;
      const groups = splits.map((s) => {
        const n = Math.max(1, Math.round(pot.length * s.amount / total));
        const g = pot.slice(i, i + n); i += n; return [s.seatId, g];
      });
      pot.slice(i).forEach(c => groups[0][1].push(c));
      let left = groups.length;
      groups.forEach(([seatId, g]) => {
        const seat = seatMap.get(seatId);
        const to = seat ? seat.pos.clone().lerp(new THREE.Vector3(), .12) : new THREE.Vector3();
        g.forEach(c => { c.owner = 'won:' + seatId; });
        tidyChips('won:' + seatId, to, .6, () => { if (--left === 0) next(); });
      });
      sound('chip', 4);
    });
    enqueue(wait(900));
    enqueue((next) => { chips.filter(c => String(c.owner).startsWith('won:')).forEach(removeChip); next(); });
  }

  function clearTable() {
    cards.slice().forEach(removeCard);
    chips.slice().forEach(removeChip);
  }
  /* Pöytä tyhjäksi jonossa (uusi käsi); reset() tyhjentää myös jonon. */
  function clear() { enqueue((next) => { clearTable(); next(); }); }

  /* Pöytä suoraan tilaan: { board, seats: [{ seatId, cards, faces, folded, bet }], pot }. */
  function reset(snap) {
    queue.length = 0;
    tweens.clear();
    running = false;
    clearTable();
    if (!snap) return;
    (snap.board || []).forEach((face, i) => {
      const c = makeCard(face); c.owner = 'board';
      c.mesh.position.copy(boardSlot(i)); c.mesh.position.y = CARD_T / 2;
      c.mesh.quaternion.copy(cardQuat(0, true));
    });
    (snap.seats || []).forEach(s => {
      const seat = seatMap.get(s.seatId);
      if (!seat) return;
      if (s.cards && !s.folded) {
        for (let i = 0; i < s.cards; i++) {
          const c = makeCard(s.faces ? s.faces[i] : null);
          c.owner = s.seatId; c.index = i;
          c.mesh.position.copy(holeTarget(seat, i, s.faces ? 0 : i)); c.mesh.position.y += CARD_T / 2;
          c.mesh.quaternion.copy(cardQuat(seat.facing, !!s.faces));
        }
      }
      if (s.bet > 0) placeChips(s.seatId, s.bet, seat.betAt);
    });
    if (snap.pot > 0) placeChips('pot', snap.pot, potSpot());
  }

  /* ---------- Napautus ---------- */
  const ray = new THREE.Raycaster();
  function hitSeat(clientX, clientY) {
    if (!renderer) return null;
    const r = renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const held = cards.filter(c => seatMap.has(c.owner) && !c.flying);
    const hit = ray.intersectObjects(held.map(c => c.mesh))[0];
    return hit ? held.find(c => c.mesh === hit.object).owner : null;
  }

  /* Saman laitteen pelaajan kortit: käännetään heti eikä jonossa, koska
     napautus on paikallinen eikä palvelimen tapahtuma. */
  function peek(seatId, faces, up) {
    const seat = seatMap.get(seatId);
    const own = cards.filter(c => c.owner === seatId && !c.flying).sort((a, b) => a.index - b.index);
    if (!seat || !own.length) return;
    /* Näkyviin käännetyt kortit ovat vierekkäin ja luettavissa ruudun
       alareunasta, koska laitetta pitelee se jonka vuoro on. */
    own.forEach((c, i) => {
      if (up && faces) setFace(c, faces[i]);
      const p = holeTarget(seat, up ? 1 - i : i, up ? 0 : i, up);
      tweenCard(c, p, cardQuat(up ? 0 : seat.facing, up), .3, null, .4);
    });
    sound('flip');
  }

  /* ---------- Äänet ---------- */
  let AC = null;
  let soundOn = true;
  function setSound(v) { soundOn = !!v; }
  function audio() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } return AC; }
  let lastSound = 0;
  function sound(kind, strength) {
    if (!soundOn) return;
    const ctx = audio(); if (!ctx) return;
    const now = performance.now();
    if (now - lastSound < 30) return;
    lastSound = now;
    const t = ctx.currentTime;
    if (kind === 'chip') {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'square'; o.frequency.value = 2400 + Math.random() * 900;
      const v = Math.min(.05, .012 * (strength || 2));
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .05);
      o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + .06);
      return;
    }
    // Kortti: lyhyt suhahdus kohinasta.
    const len = kind === 'flip' ? .06 : .12;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * len), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = kind === 'flip' ? 2500 : 1600;
    const g = ctx.createGain(); g.gain.value = .08;
    src.connect(f); f.connect(g); g.connect(ctx.destination); src.start(t);
  }

  /* ---------- Silmukka ---------- */
  function addTween(dur, step, done) {
    const tw = { t: 0, dur: REDUCED ? 0.001 : dur, step, done };
    tweens.add(tw);
  }
  function loop(now) {
    requestAnimationFrame(loop);
    if (lostAt && document.visibilityState === 'visible' && performance.now() - lostAt > 1500) rebuildRenderer();
    const dt = Math.min((now - last) / 1000, .05); last = now;
    world.step(1 / 60, dt, 4);
    cards.forEach(c => { if (c.flying) { c.mesh.position.copy(c.body.position); c.mesh.quaternion.copy(c.body.quaternion); } });
    chips.forEach(c => { if (c.body.world) { c.mesh.position.copy(c.body.position); c.mesh.quaternion.copy(c.body.quaternion); } });
    for (const tw of [...tweens]) {
      tw.t += dt;
      const k = Math.min(1, tw.t / tw.dur);
      tw.step(k);
      if (k >= 1) { tweens.delete(tw); if (tw.done) tw.done(); }
    }
    if (frameCb) frameCb();
    renderer.render(scene, camera);
  }
  let frameCb = null;
  function onFrame(cb) { frameCb = cb; }

  /* Kamera katsoo pöytää vinosti katsojan puolelta. Pöydän muoto valitaan
     ruudun muodon mukaan, ja etäisyys niin, että reunus ja paikkojen
     tietolaatikot mahtuvat ruutuun. */
  let appliedW = 0, appliedH = 0;
  function resize(force) {
    if (!wrap || !renderer) return;
    const w = wrap.clientWidth, h = wrap.clientHeight;
    if (!w || !h) return;
    if (!force && w === appliedW && h === appliedH) return;
    appliedW = w; appliedH = h;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    const wasPortrait = portrait();
    const nowPortrait = h > w * 1.05;
    if (nowPortrait) { rx = 4.0; rz = 5.8; } else { rx = 6.8; rz = 4.4; }
    if (nowPortrait !== wasPortrait || !tableGroup) buildTable();
    placeSeats();
    const tilt = nowPortrait ? .32 : .5; // kallistus pystysuorasta
    const fwd = new THREE.Vector3(0, -Math.cos(tilt), -Math.sin(tilt)).normalize();
    const target = new THREE.Vector3(0, 0, nowPortrait ? .3 : .45);
    camera.fov = 42;
    camera.updateProjectionMatrix();
    const tanV = Math.tan(camera.fov * Math.PI / 360) * .9, tanH = tanV * camera.aspect;
    const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
    const up = new THREE.Vector3().crossVectors(right, fwd);
    let dist = 8;
    const pad = 1.6; // tietolaatikoiden tila reunuksen ulkopuolella
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 16) {
      const p = new THREE.Vector3(Math.cos(a) * (rx + pad), 0, Math.sin(a) * (rz + pad)).sub(target);
      const along = p.dot(fwd), x = Math.abs(p.dot(right)), y = Math.abs(p.dot(up));
      dist = Math.max(dist, x / tanH - along, y / tanV - along);
    }
    camera.position.copy(target).addScaledVector(fwd, -dist);
    camera.lookAt(target);
  }

  return {
    init, setSeats, seatScreen, chipsScreen, potScreen, cardsScreen,
    dealHole, reveal, fold, dealBoard, bet, collect, award, reset, clear, hitSeat, peek, wait: (ms) => enqueue(wait(ms)),
    enqueue, busy, onIdle, onFrame, setSound, resize,
  };
})();
