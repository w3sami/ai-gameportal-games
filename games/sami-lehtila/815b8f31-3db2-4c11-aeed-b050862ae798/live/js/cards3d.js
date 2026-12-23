"use strict";
/* ============================================================
   cards3d.js — pokeripöytä three.js + cannon.js. Kortit lentävät
   jakajalta liukuen lähes kohdalleen ja asettuvat siitä paikalleen.
   Pelaajan kädessä kortit ovat viuhkana ja kallellaan kohti omistajaa.
   Jokaisen pelaajan pelimerkit ovat pinoina korttien vieressä. Panos
   heitetään pinosta fysiikalla kasaksi, ja kasa pysyy koossa, koska
   karkaavia pelimerkkejä vedetään kohti sen keskustaa. Panokset kerätään
   pottiin kasaksi, ja potti lentää voittajan pinoihin.

   Pöydän tulos ei tule fysiikasta: kortit ratkaisee palvelimen pakka.
   Jokainen laite piirtää siksi samat tapahtumat omalla fysiikallaan, eikä
   heittoja striimata kuten jatsin noppia.

   Koordinaatit: pöytä on y = 0 -tasossa, katsojan oma paikka on
   kameran puolella (z > 0). Pöydän muoto seuraa ruudun muotoa: pystyssä
   pitkä akseli on z, vaakana x. Pöytä täyttää ruudun niin suurena kuin
   se mahtuu.

   Rajapinta (kaikki animaatiot jonossa, ks. queue):
     init(wrap)                 kerran
     setSeats(list, viewerSeat) paikat [{ seatId, color }] pöydän ympäri
     seatScreen(seatId)         paikan tietolaatikon kohta ruudulla
     chipsScreen(seatId)        paikan panoksen kohta ruudulla
     potScreen()                potin kohta ruudulla
     stacks({ seatId: n })      pelaajien pinot (käden alussa)
     dealHole(order, facesFor)  kaksi kierrosta korttia, order = seatId:t
     reveal(seatId, faces)      paikan kortit näkyviin pöydälle
     fold(seatId)               kortit pois
     dealBoard(cards)           uudet pöytäkortit
     bet(seatId, amount)        panos (kokonaissumma tällä kierroksella)
     collect()                  panokset pottiin
     award(splits)              potti voittajien pinoihin [{ seatId, amount }]
     reset(snapshot)            pöytä suoraan tilaan ilman animaatiota
     hitSeat(x, y)              kenen kortteja ruudun kohdassa on
     peek(seatId, faces, up)    paikan kortit kuva ylös tai alas heti
     onRelayout(cb)             pöydän muoto muuttui: piirrä tila uudelleen
   ============================================================ */
window.Cards3D = (function () {
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CARD_W = 1.0, CARD_H = 1.4, CARD_T = .03;
  const CHIP_R = .27, CHIP_H = .09;
  const GRAVITY = 30;
  const RIM = .6;          // reunuksen leveys
  /* Pöytäkorttien rivi on keskustasta katsojaa kohti, jotta potti mahtuu sen
     yläpuolelle. Vaakaruudulla tilaa on vähemmän, koska katsojan käsi on lähellä. */
  const OWN_TILT = Math.PI / 3; // katsojan omien korttien kallistus pöydästä (60°)
  /* Muiden kädessä pidettyjen korttien kallistus: kaukana pystympi, jotta
     selkä näkyy kameraan; lähellä loivempi samasta syystä. */
  const oppTilt = (seat) => 1.1 - .15 * Math.sin(seat.angle);
  const HOLD_Y = .4;       // käsikorttien alareuna reunuksen yläpinnan päällä
  const CARD_BODY_T = .06;      // kortin törmäyslaatikon puolipaksuus: ohut laatikko päästäisi pelimerkin läpi
  const HAND_FAN = .2;     // viuhkan kortin kierto (rad)
  let ownScale = 1.3;      // katsojan omat kortit kädessä; pystyruudulla suurempi
  const HEAP_R = .38;      // panoskasan säde, jonka ulkopuolelta vedetään
  /* Pelimerkkien arvot ja värit; panos piirretään suurimmista alkaen. */
  const DENOMS = [
    [1000, '#e8c547', '#7a5a10'], [500, '#8b5bd6', '#f2e9ff'], [100, '#262626', '#f5efe0'],
    [25, '#2f9e56', '#f5efe0'], [5, '#d23b33', '#f5efe0'], [1, '#f2efe6', '#3a6bd1'],
  ];
  const AX_X = new THREE.Vector3(1, 0, 0), AX_Y = new THREE.Vector3(0, 1, 0), AX_Z = new THREE.Vector3(0, 0, 1);

  let wrap, renderer, scene, camera, world;
  let matFelt, matChip, matCard;
  let tableGroup;
  let rx = 6.2, rz = 3.8; // pöydän säteet
  let seats = []; // { seatId, color, angle, viewer, pos, cardAt, holdAt, betAt, stackAt, stackSide, betAmt }
  const seatMap = new Map();
  let cards = [];  // { mesh, face, faceMat, owner: seatId|'board'|'muck', index, flying }
  let chips = [];  // { mesh, body|null, owner: 'pile:<seatId>'|seatId|'pot'|'won:<seatId>', v, herd, tilt }
  const texCache = new Map();
  let backTex, blankTex, edgeMat, cardGeo, chipGeo;
  const chipMats = new Map();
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
  /* Tuntemattoman kortin kuvapuoli: tyhjä valkoinen. Kädessä pidetyn
     kortin kuvapuoli näkyy kameraan alapuolen paikoilta, eikä siinä
     kuulu näkyä selkäkuviota. */
  function blankTexture() {
    const W = 256, H = 358;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.fillStyle = '#fbf8f0'; roundRect(g, 0, 0, W, H, 22); g.fill();
    g.strokeStyle = '#d8cfbd'; g.lineWidth = 4; roundRect(g, 2, 2, W - 4, H - 4, 20); g.stroke();
    const t = new THREE.CanvasTexture(c);
    t.anisotropy = 4;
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
    key.shadow.bias = -.0006; key.shadow.normalBias = .02; // ei raitoja varjon vastaanottajille
    Object.assign(key.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10 });
    scene.add(key);
    const fill = new THREE.DirectionalLight(0x88aaff, .2);
    fill.position.set(-5, 6, -4); scene.add(fill);

    backTex = backTexture();
    blankTex = blankTexture();
    edgeMat = new THREE.MeshStandardMaterial({ color: 0xf2ece0, roughness: .6 });

    world = new CANNON.World();
    world.gravity.set(0, -GRAVITY, 0);
    world.broadphase = new CANNON.NaiveBroadphase();
    world.solver.iterations = 10;
    world.allowSleep = true;
    matFelt = new CANNON.Material('felt');
    matChip = new CANNON.Material('chip');
    matCard = new CANNON.Material('card');
    world.addContactMaterial(new CANNON.ContactMaterial(matCard, matChip, { friction: .4, restitution: .15 }));
    world.addContactMaterial(new CANNON.ContactMaterial(matFelt, matChip, { friction: .5, restitution: .25 }));
    world.addContactMaterial(new CANNON.ContactMaterial(matChip, matChip, { friction: .4, restitution: .2 }));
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
  /* Pöytä: soikea huopa ja puinen reunus. Rakennetaan uudelleen, kun
     pöydän mitat muuttuvat. */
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
    ring.absellipse(0, 0, rx + RIM, rz + RIM, 0, Math.PI * 2, false, 0);
    const hole = new THREE.Path();
    hole.absellipse(0, 0, rx, rz, 0, Math.PI * 2, true, 0);
    ring.holes.push(hole);
    const rim = new THREE.Mesh(new THREE.ExtrudeGeometry(ring, { depth: .3, bevelEnabled: true, bevelSize: .08, bevelThickness: .1, curveSegments: 64 }),
      new THREE.MeshStandardMaterial({ color: 0x5c4331, roughness: .6 }));
    rim.rotation.x = -Math.PI / 2;
    rim.position.y = -.05;
    rim.castShadow = rim.receiveShadow = true;
    tableGroup.add(rim);
    // Pöytäkorttien paikat ohuina viivoina.
    const lineMat = new THREE.LineBasicMaterial({ color: 0x7fc9a0, transparent: true, opacity: .25 });
    for (let i = 0; i < 5; i++) {
      const p = boardSlot(i);
      const h = boardHalf();
      const g = new THREE.EdgesGeometry(new THREE.PlaneGeometry(h.x * 2.12, h.z * 2.12));
      const l = new THREE.LineSegments(g, lineMat);
      l.rotation.x = -Math.PI / 2; l.position.set(p.x, .005, p.z);
      tableGroup.add(l);
    }
    scene.add(tableGroup);
  }

  /* ---------- Paikat ---------- */
  /* Pöytäkortit pöydän pitkällä akselilla: vaakaruudulla rivinä, pitkällä
     pystyruudulla sarakkeena ylhäältä alas, kuin pöytää katsottaisiin sen
     päädystä. Sarakkeen kortit ovat kyljellään ja kooltaan sen mukaan, mitä
     pöydän pituus sallii (enintään BOARD_SCALE_P). Jos täysikokoiset eivät
     mahdu, kuten lähes neliön muotoisella ruudulla, kortit ovat rivinä. */
  const BOARD_SCALE_P = 1.3, BOARD_GAP = 1.1;
  function columnGap() { return (2 * rz - 5.2) / 4; }
  function boardColumn() { return portrait() && columnGap() >= CARD_W * BOARD_GAP; }
  function boardScale() { return boardColumn() ? Math.min(BOARD_SCALE_P, columnGap() / (CARD_W * BOARD_GAP)) : 1; }
  function boardYaw() { return boardColumn() ? -Math.PI / 2 : 0; }
  function boardZ() { return boardColumn() ? .8 : portrait() ? 1.0 : .35; }
  function boardHalf() {
    const s = boardScale();
    return boardColumn() ? { x: CARD_H * s / 2, z: CARD_W * s / 2 } : { x: CARD_W / 2, z: CARD_H / 2 };
  }
  function boardSlot(i) {
    if (boardColumn()) return new THREE.Vector3(0, 0, boardZ() + (i - 2) * CARD_W * boardScale() * BOARD_GAP);
    return new THREE.Vector3((i - 2) * CARD_W * 1.15 * (portrait() ? .92 : 1), 0, boardZ());
  }
  /* Potti on pöytäkorttien takana: rivin yläpuolella, ja pystysarakkeen
     vasemmalla puolella pitkittäin, jolloin pystynäkymä on vaakanäkymä
     käännettynä 90 astetta. */
  function potSpot() {
    if (boardColumn()) return new THREE.Vector3(-(boardHalf().x + .3 + HEAP_AZ), 0, boardZ());
    return new THREE.Vector3(0, 0, portrait() ? -.6 : -1.0);
  }
  function potTurned() { return boardColumn(); }
  function portrait() { return rz > rx; }

  /* Paikat soikiolla: katsojan paikka kameran puolella, muut myötäpäivään. */
  function setSeats(list, viewerSeatId) {
    chips.filter(c => String(c.owner).startsWith('pile:')).forEach(removeChip);
    seats = [];
    seatMap.clear();
    const n = list.length;
    const vi = Math.max(0, list.findIndex(s => s.seatId === viewerSeatId));
    list.forEach((s, i) => {
      const k = (i - vi + n) % n;
      const angle = Math.PI / 2 + (2 * Math.PI * k) / n;
      const seat = { seatId: s.seatId, color: s.color, angle, viewer: k === 0, betAmt: 0 };
      seats.push(seat);
      seatMap.set(s.seatId, seat);
    });
    placeSeats();
  }
  /* Paikan kohdat ulkoa sisään: tietolaatikko reunuksella, kortit kädessä,
     pino korttien vieressä omistajan oikealla puolella ja panos kohti keskustaa. */
  function placeSeats() {
    seats.forEach(s => {
      const c = Math.cos(s.angle), si = Math.sin(s.angle);
      s.pos = new THREE.Vector3(c * (rx + RIM * .55), 0, si * (rz + RIM * .55));
      const cIn = s.viewer ? .8 : .85;
      s.cardAt = new THREE.Vector3(c * (rx - cIn), 0, si * (rz - cIn));
      /* Käsikortit pidetään reunuksen yllä, missä pelaajan kädet olisivat;
         cardAt on korttien paikka pöydällä (jako, näyttö). */
      s.holdAt = new THREE.Vector3(c * (rx + RIM * .5), 0, si * (rz + RIM * .5));
      s.facing = Math.atan2(-c, -si);
      s.yaw = s.facing + Math.PI; // kortin yläreuna kohti keskustaa: omistaja lukee sen
      s.side = new THREE.Vector3(Math.cos(s.yaw), 0, -Math.sin(s.yaw)); // omistajan oikea
      s.inward = new THREE.Vector3(-c * rx, 0, -si * rz).normalize();
      /* Pino on pöydän reunassa korttien vieressä kamerasta kauempana
         olevalla puolella: korkea pino peittää vain sen, mikä on sen takana,
         joten kortit jäävät näkyviin. Ylärivin paikoilla puolet ovat yhtä
         kaukana, ja pino on omistajan oikealla. */
      const stackSide = s.side.z > .3 ? s.side.clone().negate() : s.side;
      s.stackAt = onEdge(s.cardAt.clone().addScaledVector(stackSide, s.viewer ? .5 + ownScale : 1.85), .5);
      s.stackSide = stackSide;
      /* Panos on korttien vieressä pinoa vastapäätä, joten korttien ja
         kameran välissä ei ole pelimerkkejä. Muiden tietolaatikko on panoksen
         takana reunuksella. */
      if (s.viewer) {
        s.betAt = onEdge(s.cardAt.clone().addScaledVector(s.side, -(.7 + ownScale)), 1.2);
        /* Tietolaatikko korttien edestä oikealle reunukselle; vasemmalla
           on viereisen paikan laatikko. */
        s.pos.addScaledVector(s.side, 1 + ownScale);
      } else {
        /* Panos pöydän keskustaa kohti, jos se on ruudulla sivusuunta: kasa
           ei silloin nouse korttien eteen. Ylä- ja alarivillä keskusta on
           kameran suunnassa, joten panos on korttien toisella puolella. */
        let dir = Math.abs(s.inward.x) > .45 ? s.inward : stackSide.clone().negate(), reach = 1.8;
        /* Alaviistossa suoraan keskustaa kohti osuttaisiin pöytäkorttien
           kulmaan: suunta kääntyy ylemmäs niiden ohi. */
        if (dir === s.inward && s.inward.z < -.2) { dir = s.inward.clone().add(new THREE.Vector3(0, 0, -.6)).normalize(); reach = 2.2; }
        /* Pöytäkorttien ja potin päälle panos ei mene. Kapeassa pöydässä se on silloin
           korttien vieressä reunaa pitkin; viimeisenä keinona matkaa
           lyhennetään, kunnes kasa on pöytäkorttien ulkopuolella. */
        if (blocked(inside(s.cardAt.clone().addScaledVector(dir, reach), 1.5))) {
          const along = stackSide.clone().negate();
          if (!blocked(inside(s.cardAt.clone().addScaledVector(along, 1.8), 1.5))) { dir = along; reach = 1.8; }
        }
        let d = reach;
        while (d > 1.1 && blocked(s.cardAt.clone().addScaledVector(dir, d))) d -= .1;
        s.betAt = inside(s.cardAt.clone().addScaledVector(dir, d), 1.5);
        s.pos.addScaledVector(stackSide, -2.6);
      }
      layoutPile(s, 0);
    });
  }
  function blocked(p) { return onBoard(p) || onPot(p); }
  /* Onko panoskasa pitkittäisen potin alueella. Rivin yläpuolinen potti on
     panosten ulottumattomissa. */
  function onPot(p) {
    if (!potTurned()) return false;
    const c = potSpot(), m = HEAP_R + .15;
    return Math.abs(p.x - c.x) < HEAP_AZ + m && Math.abs(p.z - c.z) < HEAP_AX + m;
  }
  /* Onko panoskasa (säde HEAP_R, tai r) pöytäkorttien alueella. */
  function onBoard(p, r) {
    const a = boardSlot(0), b = boardSlot(4), m = (r || HEAP_R) + .15, h = boardHalf();
    return p.x > Math.min(a.x, b.x) - h.x - m && p.x < Math.max(a.x, b.x) + h.x + m
      && p.z > Math.min(a.z, b.z) - h.z - m && p.z < Math.max(a.z, b.z) + h.z + m;
  }
  /* Piste soikion sisällä: ulkopuolinen siirtyy säteen suunnassa soikiolle. */
  function inside(p, inset) {
    const k = Math.hypot(p.x / (rx - inset), p.z / (rz - inset));
    return k > 1 ? new THREE.Vector3(p.x / k, 0, p.z / k) : p;
  }
  /* Piste säteen suunnassa soikiolle, joka on matkan inset pöydän reunasta. */
  function onEdge(p, inset) {
    const k = Math.hypot(p.x / (rx - inset), p.z / (rz - inset));
    return k > 0 ? new THREE.Vector3(p.x / k, 0, p.z / k) : p;
  }
  function seatScreen(seatId) { const s = seatMap.get(seatId); return s ? toScreen(s.pos) : null; }
  function chipsScreen(seatId) { const s = seatMap.get(seatId); return s ? toScreen(s.betAt) : null; }
  function potScreen() { return toScreen(potSpot()); }
  /* Potin summa: rivin potin oikealla, pitkittäisen potin alla. */
  function potLabelScreen() {
    if (!potTurned()) { const q = potScreen(); return q && { x: q.x, y: q.y, below: false }; }
    const q = toScreen(potSpot().add(new THREE.Vector3(0, 0, HEAP_AX + .15)));
    return q && { x: q.x, y: q.y, below: true };
  }
  function cardsScreen(seatId) { const s = seatMap.get(seatId); return s ? toScreen(s.cardAt) : null; }
  /* Käden nimen paikka: näytettyjen korttien alareunan alla, ei korttien päällä. */
  function labelScreen(seatId) {
    const s = seatMap.get(seatId);
    if (!s) return null;
    if (s.viewer) { const q = toScreen(s.cardAt); return q && { x: q.x, y: q.y + 22 }; }
    return toScreen(shownAt(s).add(new THREE.Vector3(0, 0, CARD_H * SHOWN_SCALE / 2 + .2)));
  }
  function toScreen(v) {
    if (!camera || !wrap) return null;
    const p = v.clone().project(camera);
    return { x: (p.x + 1) / 2 * wrap.clientWidth, y: (1 - p.y) / 2 * wrap.clientHeight };
  }
  function dealerFrom() { return new THREE.Vector3(0, 1.2, portrait() ? -rz * .55 : -rz * .6); }

  /* ---------- Kortit ---------- */
  /* Kortin muoto: pyöristetty suorakulmio paksuudeltaan CARD_T, kulmat samat
     kuin tekstuurissa. Kuvapuoli on +y (ryhmä 2), selkä -y (ryhmä 0) ja
     reuna ryhmä 1; yläreuna osoittaa -z:aan. Kansien UV kattaa kortin. */
  function cardGeometry() {
    const w = CARD_W / 2, h = CARD_H / 2, r = CARD_W * 22 / 256;
    const shape = new THREE.Shape();
    shape.moveTo(-w + r, -h);
    shape.lineTo(w - r, -h); shape.quadraticCurveTo(w, -h, w, -h + r);
    shape.lineTo(w, h - r); shape.quadraticCurveTo(w, h, w - r, h);
    shape.lineTo(-w + r, h); shape.quadraticCurveTo(-w, h, -w, h - r);
    shape.lineTo(-w, -h + r); shape.quadraticCurveTo(-w, -h, -w + r, -h);
    const uv = {
      generateTopUV: (g, v, a, b, c) => [a, b, c].map(i => new THREE.Vector2(v[i * 3] / CARD_W + .5, v[i * 3 + 1] / CARD_H + .5)),
      generateSideWallUV: (g, v, a, b, c, d) => [a, b, c, d].map(() => new THREE.Vector2(0, 0)),
    };
    const geo = new THREE.ExtrudeGeometry(shape, { depth: CARD_T, bevelEnabled: false, curveSegments: 4, UVGenerator: uv });
    // Kannet ovat yksi ryhmä: ensin pohja (selkä), sitten kansi (kuvapuoli).
    const caps = geo.groups.find(g => g.materialIndex === 0);
    const half = caps.count / 2;
    geo.groups = geo.groups.filter(g => g !== caps);
    geo.addGroup(caps.start, half, 0);
    geo.addGroup(caps.start + half, half, 2);
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, -CARD_T / 2, 0);
    return geo;
  }
  function makeCard(face) {
    if (!cardGeo) cardGeo = cardGeometry();
    /* Tekstuurin pyöristettyjen kulmien ulkopuoli on läpinäkyvä: alphaTest
       leikkaa sen pois, jottei kortti näytä suorakulmaiselta pahvilta. */
    const faceMat = new THREE.MeshStandardMaterial({ map: face ? faceTexture(face) : blankTex, roughness: .5, alphaTest: .5 });
    const backMat = new THREE.MeshStandardMaterial({ map: backTex, roughness: .5, alphaTest: .5 });
    const mesh = new THREE.Mesh(cardGeo, [backMat, edgeMat, faceMat]);
    mesh.castShadow = true; mesh.receiveShadow = true;
    scene.add(mesh);
    /* Kortti liikkuu tweeneillä, mutta pelimerkit törmäävät siihen: sen
       kinemaattinen kappale seuraa mallia joka askeleella (ks. loop). */
    const body = new CANNON.Body({ mass: 0, type: CANNON.Body.KINEMATIC, material: matCard,
      shape: new CANNON.Box(new CANNON.Vec3(CARD_W / 2, CARD_BODY_T, CARD_H / 2)) });
    world.addBody(body);
    const card = { mesh, face: face || null, faceMat, backMat, owner: null, body, bodyScale: 1 };
    cards.push(card);
    return card;
  }
  function setFace(card, face) {
    if (card.face === (face || null)) return;
    card.face = face || null;
    card.faceMat.map = face ? faceTexture(face) : blankTex;
    card.faceMat.needsUpdate = true;
  }
  function removeCard(card) {
    scene.remove(card.mesh);
    if (card.body.world) world.removeBody(card.body);
    card.faceMat.dispose(); card.backMat.dispose();
    cards = cards.filter(c => c !== card);
  }
  /* Kortin asento: kuvapuoli ylös (up) tai alas, kierto y-akselin ympäri. */
  function cardQuat(yaw, up) {
    const q = new THREE.Quaternion().setFromAxisAngle(AX_Y, yaw);
    if (!up) q.multiply(new THREE.Quaternion().setFromAxisAngle(AX_Z, Math.PI));
    return q;
  }
  /* Asento { pos, quat, scale }: pos on kortin keskipiste. */
  /* shadow: varjo pöytään; katsojan oman käden varjo jäisi tummaksi laatikoksi. */
  function pose(pos, quat, scale, shadow) { return { pos, quat, scale: scale || 1, shadow: shadow !== false }; }

  /* Kortit kädessä: kaksi korttia viuhkana alareunan ympäri, jälkimmäinen
     päällä. Katsojan omat kortit ovat pystyssä kallellaan, alareuna pöydällä
     ja kuvapuoli kohti katsojaa. Muiden kortit ovat viuhkana
     pöydällä selkä ylöspäin, koska kamera katsoo pöytää ylhäältä ja
     pystyssä olevat kortit näkyisivät siitä syrjittäin. */
  /* Käsikortit viuhkana reunuksen yllä, kallistettuina omistajaa kohti:
     omistaja näkee kuvapuolen, muut selän. */
  function handPose(seat, i) {
    const s = seat.viewer ? ownScale : 1;
    const q = new THREE.Quaternion().setFromAxisAngle(AX_Y, seat.yaw)
      .multiply(new THREE.Quaternion().setFromAxisAngle(AX_X, seat.viewer ? OWN_TILT : oppTilt(seat)))
      .multiply(new THREE.Quaternion().setFromAxisAngle(AX_Y, i ? -HAND_FAN : HAND_FAN));
    const base = seat.holdAt.clone().addScaledVector(seat.side, (i - .5) * .24 * s);
    base.y = HOLD_Y;
    const pos = base.add(new THREE.Vector3(0, i * CARD_T * 1.6, -CARD_H / 2 * s).applyQuaternion(q));
    /* Viuhka kiertää korttia alareunan ympäri, jolloin sen alakulma
       painuisi reunukseen: kortti nostetaan alimman kulmansa verran. */
    let low = Infinity;
    for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
      low = Math.min(low, new THREE.Vector3(x * CARD_W / 2 * s, -CARD_T / 2, z * CARD_H / 2 * s).applyQuaternion(q).y);
    }
    pos.y += Math.max(0, HOLD_Y - (pos.y + low));
    return pose(pos, q, s, !seat.viewer);
  }
  /* Kortti pöydällä paikan kohdalla. readable: katsojan suuntaan luettava
     ja vierekkäin, muuten omistajan suuntaan ja limittäin. */
  function flatPose(seat, i, up, readable) {
    const yaw = readable ? 0 : seat.yaw;
    const side = readable ? AX_X : seat.side;
    const sc = readable ? shownScale(seat) : 1;
    const pos = (readable ? shownAt(seat) : seat.cardAt.clone()).addScaledVector(side, (i - .5) * CARD_W * (readable ? 1.08 * sc : .62));
    pos.y = CARD_T / 2 + i * CARD_T;
    return pose(pos, cardQuat(yaw, up), sc);
  }
  /* Näytetyt kortit: muiden kortit isompina pöydän keskemmällä, irti
     pinoista ja panoksista. */
  const SHOWN_IN = 1.0, SHOWN_SCALE = 1.25;
  function shownScale(seat) { return seat.viewer ? 1 : SHOWN_SCALE; }
  function shownAt(seat) { return seat.viewer ? seat.cardAt.clone() : seat.cardAt.clone().addScaledVector(seat.inward, SHOWN_IN); }
  function boardPose(i, up) {
    const p = boardSlot(i); p.y = CARD_T / 2;
    return pose(p, cardQuat(boardYaw(), up), boardScale());
  }
  function setPose(card, p) {
    card.mesh.position.copy(p.pos);
    card.mesh.quaternion.copy(p.quat);
    card.mesh.scale.setScalar(p.scale);
    card.mesh.castShadow = p.shadow;
  }
  function tweenPose(card, to, dur, done, lift) {
    const fp = card.mesh.position.clone(), fq = card.mesh.quaternion.clone(), fs = card.mesh.scale.x;
    card.mesh.castShadow = to.shadow;
    addTween(dur, (k) => {
      const e = k * k * (3 - 2 * k);
      card.mesh.position.lerpVectors(fp, to.pos, e);
      if (lift) card.mesh.position.y += Math.sin(Math.PI * k) * lift;
      card.mesh.quaternion.copy(fq).slerp(to.quat, e);
      card.mesh.scale.setScalar(fs + (to.scale - fs) * e);
    }, done);
  }

  /* Heitto: kortti lähtee jakajalta pyörien, osuu huopaan reilusti ennen
     kohdetta ja liukuu hidastuen lähes kohdalleen. Pieni heitto jää
     näkyviin; kutsuja asettaa kortin siitä lopulliseen asentoonsa. */
  function throwCard(card, land, done) {
    const from = dealerFrom();
    const to = land.pos.clone().add(new THREE.Vector3((Math.random() - .5) * .12, 0, (Math.random() - .5) * .12));
    const endQ = land.quat.clone().premultiply(new THREE.Quaternion().setFromAxisAngle(AX_Y, (Math.random() - .5) * .14));
    const spin = (Math.random() < .5 ? -1 : 1) * (2.2 + Math.random() * 2.4);
    const dist = Math.hypot(to.x - from.x, to.z - from.z);
    const spinQ = new THREE.Quaternion();
    card.mesh.position.copy(from);
    card.mesh.scale.setScalar(1);
    card.flying = true;
    sound('card');
    addTween(.3 + dist * .04, (k) => {
      const e = 1 - Math.pow(1 - k, 3);
      const drop = Math.min(1, k * 1.8);
      card.mesh.position.set(from.x + (to.x - from.x) * e, from.y + (to.y - from.y) * drop + Math.sin(Math.PI * drop) * .3, from.z + (to.z - from.z) * e);
      spinQ.setFromAxisAngle(AX_Y, spin * (1 - e));
      card.mesh.quaternion.copy(endQ).premultiply(spinQ);
    }, () => { card.flying = false; done(); });
  }

  /* ---------- Pelimerkit ----------
     Pelimerkit ovat samoja kappaleita koko pelin ajan: ne liikkuvat pinosta
     panokseksi, panoksesta pottiin ja potista voittajan pinoon. Omistaja
     kertoo, missä pelimerkki on: 'pile:<seatId>' pino, <seatId> panos,
     'pot' potti, 'won:<seatId>' matkalla voittajalle. Kun maksuun tarvitaan
     pienempiä, yksi pelimerkki vaihdetaan pienemmiksi paikallaan. */
  function chipMat(d) {
    if (!chipMats.has(d.v)) {
      const top = new THREE.MeshStandardMaterial({ map: chipTexture(d.col, d.stripe), roughness: .4 });
      const side = new THREE.MeshStandardMaterial({ color: d.col, roughness: .4 });
      chipMats.set(d.v, [side, top, top]);
    }
    return chipMats.get(d.v);
  }
  function chipMesh(d) {
    if (!chipGeo) chipGeo = new THREE.CylinderGeometry(CHIP_R, CHIP_R, CHIP_H, 24);
    const mesh = new THREE.Mesh(chipGeo, chipMat(d));
    mesh.castShadow = true; mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
  }
  const denom = (v) => { const x = DENOMS.find(e => e[0] === v); return { v, col: x[1], stripe: x[2] }; };
  /* Summa pelimerkeiksi suurimmista alkaen, enintään arvoon max asti. */
  function breakdown(amount, max) {
    const out = [];
    let rest = Math.max(0, Math.round(amount));
    for (const [v] of DENOMS) {
      if (max && v > max) continue;
      while (rest >= v) { out.push(denom(v)); rest -= v; }
    }
    return out;
  }
  /* Pinon pelimerkit: suurin arvo, jota tulee vähintään kahdeksan, ja siitä
     pienempiin, jotta pino näyttää pinolta eikä yhdeltä kultaiselta. */
  function pileBreakdown(amount) {
    const top = DENOMS.find(([v]) => amount / v >= 8);
    return breakdown(amount, top ? top[0] : 1);
  }
  function chipBody() {
    const body = new CANNON.Body({ mass: .02, material: matChip, shape: new CANNON.Cylinder(CHIP_R, CHIP_R, CHIP_H, 10) });
    /* cannon.js:n sylinterin akseli on z; three.js:n y. Muoto käännetään. */
    const sq = new CANNON.Quaternion(); sq.setFromAxisAngle(new CANNON.Vec3(1, 0, 0), -Math.PI / 2);
    body.shapeOrientations[0] = sq;
    body.updateBoundingRadius && body.updateBoundingRadius();
    body.sleepSpeedLimit = .25;
    body.linearDamping = .45; body.angularDamping = .5;
    body.addEventListener('collide', (e) => {
      const v = Math.abs(e.contact.getImpactVelocityAlongNormal());
      if (v > 1.5) sound('chip', v);
    });
    return body;
  }
  let chipSerial = 0;
  function makeChip(d, owner) {
    const k = ++chipSerial;
    const tilt = new THREE.Quaternion().setFromEuler(new THREE.Euler((noise(k, 4) - .5) * .14, noise(k, 5) * 6.28, (noise(k, 6) - .5) * .14));
    const chip = { mesh: chipMesh(d), body: null, owner, v: d.v, d, herd: null, tilt, jx: (noise(k, 7) - .5) * .07, jz: (noise(k, 8) - .5) * .07 };
    chips.push(chip);
    return chip;
  }
  function dropBody(ch) {
    if (ch.body && ch.body.world) world.removeBody(ch.body);
    ch.body = null; ch.herd = null;
  }
  function removeChip(ch) {
    scene.remove(ch.mesh);
    dropBody(ch);
    chips = chips.filter(c => c !== ch);
  }
  function chipsOf(owner) { return chips.filter(c => c.owner === owner); }
  const sumOf = (list) => list.reduce((s, c) => s + c.v, 0);
  /* Pelimerkki vaihdetaan pienemmiksi samaan kohtaan päällekkäin. */
  function breakChip(c) {
    breakdown(c.v, c.v - 1).forEach((d, i) => {
      const n = makeChip(d, c.owner);
      n.mesh.position.copy(c.mesh.position);
      n.mesh.position.y += i * CHIP_H;
      n.mesh.quaternion.copy(c.mesh.quaternion);
    });
    removeChip(c);
  }
  /* Omistajan pelimerkeistä tasan summa: suurimmat ensin, ja kun mikään ei
     sovi, pienin liian suuri vaihdetaan pienemmiksi. Jos pelimerkit eivät
     riitä (tila ja pöytä eivät täsmää), puuttuva osa syntyy kohtaan at. */
  function takeChips(owner, amount, at) {
    const out = [];
    let rest = Math.round(amount);
    for (let guard = 0; rest > 0 && guard < 400; guard++) {
      const pool = chipsOf(owner).filter(c => !out.includes(c)).sort((a, b) => b.v - a.v);
      const fit = pool.find(c => c.v <= rest);
      if (fit) { out.push(fit); rest -= fit.v; continue; }
      const big = pool.filter(c => c.v > rest).sort((a, b) => a.v - b.v)[0];
      if (!big) break;
      breakChip(big);
    }
    if (rest > 0) breakdown(rest).forEach(d => {
      const c = makeChip(d, owner);
      c.mesh.position.copy(at); c.mesh.position.y = CHIP_H / 2;
      out.push(c);
    });
    return out;
  }

  /* Pinon pelimerkin pieni heitto ja kierto tulevat sen paikasta pinossa,
     joten sama pino piirtyy aina samannäköisenä. */
  function noise(k, salt) {
    const x = Math.sin(k * 12.9898 + salt * 78.233) * 43758.5453;
    return x - Math.floor(x);
  }
  /* Pino: sarakkeet arvoittain (enintään 10), kolme rinnakkain ja lisärivit
     pöydän reunasta sisäänpäin. dur > 0: pelimerkit liukuvat uusille paikoilleen. */
  function layoutPile(seat, dur) {
    const list = chipsOf('pile:' + seat.seatId).sort((a, b) => b.v - a.v);
    const cols = [];
    list.forEach(c => {
      let col = cols.find(x => x.v === c.v && x.items.length < 10);
      if (!col) { col = { v: c.v, items: [] }; cols.push(col); }
      col.items.push(c);
    });
    const per = 3, gap = CHIP_R * 2.15;
    cols.forEach((col, ci) => {
      const r = Math.floor(ci / per), k = ci % per;
      const n = Math.min(cols.length - r * per, per);
      const p = seat.stackAt.clone().addScaledVector(seat.stackSide, (k - (n - 1) / 2) * gap).addScaledVector(seat.inward, r * gap);
      col.items.forEach((c, i) => {
        const key = ci * 16 + i;
        const to = new THREE.Vector3(p.x + (noise(key, 1) - .5) * .025, CHIP_H / 2 + i * CHIP_H, p.z + (noise(key, 2) - .5) * .025);
        const q = new THREE.Quaternion().setFromAxisAngle(AX_Y, noise(key, 3) * 6.28);
        dropBody(c);
        if (!dur || c.mesh.position.distanceTo(to) < .01) { c.mesh.position.copy(to); c.mesh.quaternion.copy(q); return; }
        const from = c.mesh.position.clone(), fq = c.mesh.quaternion.clone();
        const lift = from.distanceTo(to) > .3 ? .3 : 0;
        addTween(dur, (t) => {
          const e = t * t * (3 - 2 * t);
          c.mesh.position.lerpVectors(from, to, e);
          c.mesh.position.y += Math.sin(Math.PI * t) * lift;
          c.mesh.quaternion.copy(fq).slerp(q, e);
        });
      });
    });
  }
  /* Pino summaan: pidetään pelimerkit, jos summa jo täsmää. */
  /* Pino rakennetaan uudelleen, kun summa ei täsmää tai vaihtorahaksi
     rikotut pikkumerkit ovat kasvattaneet sen leveäksi (vaihto isompiin). */
  const PILE_MAX_CHIPS = 36;
  function syncPile(seat, amount) {
    const own = chipsOf('pile:' + seat.seatId);
    const fresh = pileBreakdown(amount);
    if (sumOf(own) !== Math.round(amount) || own.length > Math.max(PILE_MAX_CHIPS, fresh.length)) {
      own.forEach(removeChip);
      fresh.forEach(d => makeChip(d, 'pile:' + seat.seatId));
    }
    layoutPile(seat, 0);
  }
  function pileTopY(seat) {
    return chipsOf('pile:' + seat.seatId).reduce((y, c) => Math.max(y, c.mesh.position.y), 0);
  }

  /* Kasa: pelimerkit sarakkeisiin keskustan ympärille niin, että keskellä
     on korkein ja kasa kasvaa ennemmin korkeutta kuin leveyttä. Jokaisella pelimerkillä on oma pieni heitto ja kallistus,
     joten kasa ei näytä pinolta eikä hyppää, kun siihen lisätään. */
  /* Sarakkeiden paikat kuusikulmaisessa ruudukossa soikion sisällä
     (leveä x:n, matala z:n suunnassa) ja kunkin etäisyys keskustasta
     soikion mittana: kasa leviää sivuille eikä pöytäkorttien päälle. */
  const HEAP_AX = 1.7, HEAP_AZ = .55;
  const HEAP_COLS = (() => {
    const out = [];
    const g = CHIP_R * 2.08;
    for (let row = -3; row <= 3; row++) {
      for (let col = -8; col <= 8; col++) {
        const x = (col + (row & 1 ? .5 : 0)) * g, z = row * g * .866;
        const e = Math.hypot(x / HEAP_AX, z / HEAP_AZ);
        if (e <= 1.15) out.push([x, z, e]);
      }
    }
    return out.sort((a, b) => a[2] - b[2]);
  })();
  /* spread: montako pelimerkkiä sarake kasvaa ennen kuin kasa leviää
     seuraavaan; panoksella isompi, jotta kasa pysyy kapeana. */
  const POT_SPREAD = 7, BET_SPREAD = 24;
  /* turned: soikio pitkittäin z-akselin suuntaan. */
  function heapLayout(list, center, spread, turned) {
    const k = spread || POT_SPREAD;
    const h = HEAP_COLS.map(() => 0);
    return list.map((c) => {
      let best = 0;
      for (let i = 1; i < HEAP_COLS.length; i++) if (h[i] + HEAP_COLS[i][2] * k < h[best] + HEAP_COLS[best][2] * k) best = i;
      const [x, z] = turned ? [HEAP_COLS[best][1], HEAP_COLS[best][0]] : HEAP_COLS[best];
      const y = CHIP_H / 2 + h[best] * CHIP_H * 1.04;
      h[best]++;
      return [c, new THREE.Vector3(center.x + x + c.jx, y, center.z + z + c.jz)];
    });
  }
  /* Pelimerkit lentävät kaarena kasaan; viive porrastaa lennot. */
  function tweenHeap(list, center, dur, done, spread, turned) {
    const lay = heapLayout(list, center, spread, turned);
    if (!lay.length) { if (done) done(); return; }
    let left = lay.length;
    lay.forEach(([c, to], i) => {
      dropBody(c);
      const from = c.mesh.position.clone(), fq = c.mesh.quaternion.clone();
      const delay = Math.min(i * .012, .25);
      addTween(dur, (k) => {
        const e = k * k * (3 - 2 * k);
        c.mesh.position.lerpVectors(from, to, e);
        c.mesh.position.y += Math.sin(Math.PI * k) * .35;
        c.mesh.quaternion.copy(fq).slerp(c.tilt, e);
      }, () => { if (--left === 0 && done) done(); }, delay);
    });
  }

  /* Panos: pinosta otetaan pelimerkit, jotka puuttuvat uudesta summasta, ja
     ne heitetään kasaan. Heitto tähdätään kasan keskelle; silmukka vetää
     karkaavia takaisin, kunnes ne nukahtavat. */
  function tossChips(seat, amount, done, fx) {
    const add = amount - seat.betAmt;
    if (add <= 0) { if (done) done(); return; }
    const epic = !!fx && !REDUCED;
    seat.betAmt = amount;
    const top = pileTopY(seat);
    const list = takeChips('pile:' + seat.seatId, add, seat.stackAt).sort((a, b) => b.v - a.v);
    list.forEach((ch, i) => {
      ch.owner = seat.seatId;
      ch.herd = seat.betAt;
      const b = ch.body = chipBody();
      const p = ch.mesh.position;
      b.position.set(p.x, top + .25 + i * .1, p.z);
      const q = new CANNON.Quaternion(); q.setFromEuler((noise(i, 9) - .5) * .8, noise(i, 10) * 6, (noise(i, 11) - .5) * .8);
      b.quaternion = q;
      const tx = seat.betAt.x + (Math.random() - .5) * .25, tz = seat.betAt.z + (Math.random() - .5) * .25;
      const T = (epic ? .8 : .42) + Math.min(i, 12) * .025;
      const ty = CHIP_H + Math.min(i, 12) * CHIP_H * .5;
      b.velocity.set((tx - b.position.x) / T, (ty - b.position.y + GRAVITY * T * T / 2) / T, (tz - b.position.z) / T);
      b.angularVelocity.set((Math.random() - .5) * 8, (Math.random() - .5) * 8, (Math.random() - .5) * 8);
      world.addBody(b);
      ch.mesh.position.copy(b.position);
      if (epic) ch.trail = true;
    });
    layoutPile(seat, .25);
    if (!epic) { setTimeout(() => neatenBet(seat, done), REDUCED ? 0 : 750); return; }
    /* Iso panos: korkea kaari, kipinävana ja kipinäsuihku kasan kohdalla
       laskeutuessa. 'slow' hidastaa lisäksi pöydän ajan lennon ajaksi. */
    if (fx === 'slow') startSlow(EPIC_SLOW);
    sparkBurst(seat.stackAt, 24, 2.5);
    afterSim(.85, () => { sparkBurst(seat.betAt, 70, 4.5); sound('chip'); });
    afterSim(1.3, () => { list.forEach(c => { c.trail = false; }); neatenBet(seat, done); });
  }

  /* ---------- Hidastus ja kipinät ----------
     slow kertoo, kuinka nopeasti pöydän aika kulkee. Hidastus kestää
     EPIC_SLOW todellista sekuntia: aika hidastuu lennon huipulla ja palaa
     normaaliksi laskeutumiseen mennessä. */
  const EPIC_SLOW = 2.2, SLOW_MIN = .3;
  let slowFx = null, simClock = 0;
  const simTimers = [];
  function startSlow(dur) { slowFx = { t: 0, dur }; }
  function slowFactor(realDt) {
    if (!slowFx) return 1;
    slowFx.t += realDt;
    const k = slowFx.t / slowFx.dur;
    if (k >= 1) { slowFx = null; return 1; }
    return 1 - (1 - SLOW_MIN) * Math.sin(Math.PI * Math.min(1, k * 1.3)) ** 2;
  }
  /* Ajastin pöydän ajassa, jotta se seuraa hidastusta. */
  function afterSim(sec, fn) { simTimers.push({ at: simClock + sec, fn }); }
  function runSimTimers() {
    for (let i = simTimers.length - 1; i >= 0; i--) {
      if (simTimers[i].at <= simClock) { const t = simTimers.splice(i, 1)[0]; t.fn(); }
    }
  }
  const SPARK_MAX = 600;
  let sparks = null;
  function sparkSystem() {
    if (sparks) return sparks;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(SPARK_MAX * 3), col = new Float32Array(SPARK_MAX * 3);
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const cv = document.createElement('canvas'); cv.width = cv.height = 32;
    const g = cv.getContext('2d'), grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, 'rgba(255,255,255,1)'); grad.addColorStop(.3, 'rgba(255,220,120,.8)'); grad.addColorStop(1, 'rgba(255,160,40,0)');
    g.fillStyle = grad; g.fillRect(0, 0, 32, 32);
    const mat = new THREE.PointsMaterial({
      size: .22, map: new THREE.CanvasTexture(cv), vertexColors: true, transparent: true,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    scene.add(points);
    sparks = { points, pos, col, list: [] };
    return sparks;
  }
  function addSpark(p, v, life) {
    const sp = sparkSystem();
    if (sp.list.length >= SPARK_MAX) sp.list.shift();
    sp.list.push({ p: p.clone(), v, life, age: 0, hue: .75 + Math.random() * .25 });
  }
  function sparkBurst(at, n, speed) {
    if (REDUCED) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, up = .4 + Math.random() * .8, r = speed * (.3 + Math.random() * .7);
      addSpark(new THREE.Vector3(at.x, .15, at.z), new THREE.Vector3(Math.cos(a) * r, up * speed, Math.sin(a) * r), .6 + Math.random() * .6);
    }
  }
  function stepSparks(dt) {
    chips.forEach((c) => {
      if (!c.trail || !c.body || c.body.position.y < .3 || Math.random() > .5) return;
      const v = new THREE.Vector3((Math.random() - .5) * .6, Math.random() * .4, (Math.random() - .5) * .6);
      addSpark(c.mesh.position, v, .35 + Math.random() * .35);
    });
    if (!sparks) return;
    const { list, pos, col, points } = sparks;
    for (let i = list.length - 1; i >= 0; i--) {
      const s = list[i];
      s.age += dt;
      if (s.age >= s.life) { list.splice(i, 1); continue; }
      s.v.y -= 9 * dt;
      s.p.addScaledVector(s.v, dt);
      if (s.p.y < .02) { s.p.y = .02; s.v.y *= -.3; s.v.x *= .6; s.v.z *= .6; }
    }
    for (let i = 0; i < SPARK_MAX; i++) {
      const s = list[i];
      if (!s) { col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = 0; pos[i * 3 + 1] = -10; continue; }
      const f = 1 - s.age / s.life;
      pos[i * 3] = s.p.x; pos[i * 3 + 1] = s.p.y; pos[i * 3 + 2] = s.p.z;
      col[i * 3] = f; col[i * 3 + 1] = f * s.hue; col[i * 3 + 2] = f * s.hue * .45;
    }
    points.geometry.attributes.position.needsUpdate = true;
    points.geometry.attributes.color.needsUpdate = true;
  }
  /* Iso panos leviäisi fysiikalla korttien päälle: heiton jälkeen se kootaan
     kapeaksi kasaksi. Kappaleet palaavat nukkuvina, jotta seuraava heitto
     osuu niihin. */
  const NEAT_FROM = 9;
  function neatenBet(seat, done) {
    const mine = chipsOf(seat.seatId);
    if (mine.length < NEAT_FROM) { if (done) done(); return; }
    tweenHeap(mine, seat.betAt, .3, () => {
      mine.forEach((c) => {
        if (c.owner !== seat.seatId || c.body) return;
        const b = c.body = chipBody();
        b.position.set(c.mesh.position.x, c.mesh.position.y, c.mesh.position.z);
        b.quaternion.set(c.mesh.quaternion.x, c.mesh.quaternion.y, c.mesh.quaternion.z, c.mesh.quaternion.w);
        world.addBody(b);
        b.sleep();
      });
      if (done) done();
    }, BET_SPREAD);
  }
  /* Panos suoraan kasaksi (palautus tilasta). Kappaleet nukkuvat, jotta
     seuraava heitto osuu niihin. */
  function placeBet(seat, amount) {
    const list = breakdown(amount).map(d => makeChip(d, seat.seatId));
    heapLayout(list, seat.betAt, BET_SPREAD).forEach(([c, p]) => {
      c.mesh.position.copy(p);
      c.mesh.quaternion.identity();
      const b = c.body = chipBody();
      b.position.set(p.x, p.y, p.z);
      world.addBody(b);
      b.sleep();
    });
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
  function stacks(map) {
    enqueue((next) => {
      seats.forEach(s => {
        if (!(s.seatId in map)) return;
        s.betAmt = 0;
        syncPile(s, map[s.seatId]);
      });
      next();
    });
  }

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
            const card = makeCard(null);
            card.owner = seatId; card.index = r;
            throwCard(card, flatPose(seat, r, false, false), () => {
              if (faces) setFace(card, faces[r]);
              tweenPose(card, handPose(seat, r), .22, () => { if (++n === total) next(); }, .15);
            });
          }, delay);
        });
      }
    });
    enqueue(wait(150));
  }

  function reveal(seatId, faces) {
    enqueue((next) => {
      const seat = seatMap.get(seatId);
      /* Luovutetut kortit nousevat paikan edestä näytettäviksi. */
      const own = cards.filter(c => c.owner === seatId || (c.owner === 'muck' && c.foldedBy === seatId))
        .sort((a, b) => a.index - b.index);
      if (!seat || !own.length) return next();
      own.forEach((c, i) => {
        c.owner = seatId;
        setFace(c, faces[i]);
        tweenPose(c, flatPose(seat, i, true, true), .4, i === own.length - 1 ? next : null, .5);
      });
      sound('flip');
    });
  }

  /* Luovutetut kortit heitetään kuvapuoli alaspäin omalle paikalle
     pöydälle, vinoon kasaan. Pöytäkorttien kohdalta kasa siirtyy reunaa
     kohti. */
  function foldAt(seat) {
    const p = seat.cardAt.clone();
    for (let k = 0; k < 15 && onBoard(p, CARD_H * .5); k++) p.addScaledVector(seat.inward, -.1);
    return p;
  }
  function fold(seatId) {
    enqueue((next) => {
      const seat = seatMap.get(seatId);
      const own = cards.filter(c => c.owner === seatId);
      if (!seat || !own.length) return next();
      own.forEach((c, i) => {
        c.owner = 'muck';
        c.foldedBy = seatId;
        const to = foldAt(seat).add(new THREE.Vector3((Math.random() - .5) * .3, CARD_T / 2 + i * CARD_T, (Math.random() - .5) * .3));
        const yaw = seat.yaw + (Math.random() - .5) * .9;
        tweenPose(c, pose(to, cardQuat(yaw, false)), .35, i === own.length - 1 ? next : null, .6);
      });
      sound('card');
    });
  }

  function dealBoard(newCards, startIndex) {
    newCards.forEach((face, i) => {
      enqueue((next) => {
        const card = makeCard(null);
        card.owner = 'board';
        const slot = startIndex + i;
        throwCard(card, boardPose(slot, false), () => {
          setFace(card, face);
          tweenPose(card, boardPose(slot, true), .32, next, .45);
          sound('flip');
        });
      });
      if (i < newCards.length - 1) enqueue(wait(60));
    });
    enqueue(wait(250));
  }

  /* fx: 'arc' heittää ison panoksen korkealla kaarella kipinöiden kanssa,
     'slow' lisäksi hidastettuna. */
  function bet(seatId, amount, fx) {
    enqueue((next) => {
      const seat = seatMap.get(seatId);
      if (!seat || amount <= 0) return next();
      tossChips(seat, amount, next, fx);
    });
  }

  function collect() {
    enqueue((next) => {
      const moving = chips.filter(c => seatMap.has(c.owner));
      seats.forEach(s => { s.betAmt = 0; });
      if (!moving.length) return next();
      moving.forEach(c => { c.owner = 'pot'; });
      sound('chip', 3);
      tweenHeap(chipsOf('pot'), potSpot(), .45, next, POT_SPREAD, potTurned());
    });
    enqueue(wait(120));
  }

  /* Potti voittajille: kullekin otetaan potista tasan sen summa, ja
     pelimerkit lentävät kaarena voittajan pinon päälle ja asettuvat
     sen sarakkeisiin. */
  function award(splits) {
    enqueue((next) => {
      const groups = splits.map((s) => {
        const seat = seatMap.get(s.seatId);
        const g = takeChips('pot', s.amount, potSpot());
        g.forEach(c => { c.owner = 'won:' + s.seatId; });
        return [seat, g];
      }).filter(([seat]) => seat);
      chipsOf('pot').forEach(c => { c.owner = groups.length ? 'won:' + groups[0][0].seatId : 'pot'; if (groups.length) groups[0][1].push(c); });
      if (!groups.length) return next();
      let left = groups.length;
      groups.forEach(([seat, g]) => {
        const finish = () => {
          g.forEach(c => { c.owner = 'pile:' + seat.seatId; });
          layoutPile(seat, .3);
          sound('chip', 3);
          if (--left === 0) setTimeout(next, REDUCED ? 0 : 320);
        };
        if (!g.length) return finish();
        const top = pileTopY(seat);
        let n = g.length;
        g.forEach((c, k) => {
          dropBody(c);
          const from = c.mesh.position.clone(), fq = c.mesh.quaternion.clone();
          const to = seat.stackAt.clone().add(new THREE.Vector3((noise(k, 12) - .5) * .4, top + CHIP_H * (1 + k * .5), (noise(k, 13) - .5) * .4));
          addTween(.55, (t) => {
            const e = t * t * (3 - 2 * t);
            c.mesh.position.lerpVectors(from, to, e);
            c.mesh.position.y += Math.sin(Math.PI * t) * .9;
            c.mesh.quaternion.copy(fq).slerp(c.tilt, e);
          }, () => { if (--n === 0) finish(); }, Math.min(k * .03, .6));
        });
      });
      sound('chip', 4);
    });
    enqueue(wait(200));
  }

  /* Pöytä tyhjäksi: kortit ja panokset pois. Pinot jäävät, ellei all. */
  function clearTable(all) {
    cards.slice().forEach(removeCard);
    chips.filter(c => all || !String(c.owner).startsWith('pile:')).forEach(removeChip);
  }
  /* Pöytä tyhjäksi jonossa (uusi käsi); reset() tyhjentää myös jonon. */
  function clear() { enqueue((next) => { clearTable(false); next(); }); }

  /* Pöytä suoraan tilaan:
     { board, seats: [{ seatId, cards, faces, up, folded, bet, chips }], pot }.
     up: kortit kuvapuoli ylöspäin pöydällä (näytetty käden päätyttyä).
     Pino, jonka summa jo täsmää, pysyy samoina pelimerkkeinä. */
  function reset(snap) {
    queue.length = 0;
    tweens.clear();
    running = false;
    clearTable(!snap);
    if (!snap) return;
    (snap.board || []).forEach((face, i) => {
      const c = makeCard(face); c.owner = 'board';
      setPose(c, boardPose(i, true));
    });
    (snap.seats || []).forEach(s => {
      const seat = seatMap.get(s.seatId);
      if (!seat) return;
      if (s.cards && !s.folded) {
        for (let i = 0; i < s.cards; i++) {
          const c = makeCard(s.faces ? s.faces[i] : null);
          c.owner = s.seatId; c.index = i;
          setPose(c, s.up ? flatPose(seat, i, true, true) : handPose(seat, i));
        }
      } else if (s.cards) {
        for (let i = 0; i < s.cards; i++) {
          const c = makeCard(null);
          c.owner = 'muck'; c.foldedBy = s.seatId; c.index = i;
          const to = foldAt(seat).add(new THREE.Vector3((i - .5) * .15, CARD_T / 2 + i * CARD_T, 0));
          setPose(c, pose(to, cardQuat(seat.yaw + (i - .5) * .5, false)));
        }
      }
      syncPile(seat, s.chips || 0);
      seat.betAmt = s.bet || 0;
      if (s.bet > 0) placeBet(seat, s.bet);
    });
    if (snap.pot > 0) {
      const list = breakdown(snap.pot).map(d => makeChip(d, 'pot'));
      heapLayout(list, potSpot(), POT_SPREAD, potTurned()).forEach(([c, p]) => { c.mesh.position.copy(p); c.mesh.quaternion.copy(c.tilt); });
    }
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
     napautus on paikallinen eikä palvelimen tapahtuma. Näkyviin käännetyt
     kortit laskeutuvat pöydälle vierekkäin ja luettaviksi ruudun
     alareunasta, koska laitetta pitelee se jonka vuoro on. Piiloon
     käännetyt palaavat käteen selkä näkyvissä. */
  function peek(seatId, faces, up) {
    const seat = seatMap.get(seatId);
    const own = cards.filter(c => c.owner === seatId && !c.flying).sort((a, b) => a.index - b.index);
    if (!seat || !own.length) return;
    own.forEach((c, i) => {
      if (up && faces) setFace(c, faces[i]);
      if (!up) setFace(c, null);
      tweenPose(c, up ? flatPose(seat, i, true, true) : handPose(seat, i), .3, null, .4);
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
  function addTween(dur, step, done, delay) {
    const tw = { t: REDUCED ? 0 : -(delay || 0), dur: REDUCED ? 0.001 : dur, step, done };
    tweens.add(tw);
  }
  function loop(now) {
    requestAnimationFrame(loop);
    if (lostAt && document.visibilityState === 'visible' && performance.now() - lostAt > 1500) rebuildRenderer();
    const realDt = Math.min((now - last) / 1000, .05); last = now;
    const dt = realDt * slowFactor(realDt);
    simClock += dt;
    runSimTimers();
    /* Panoskasa pysyy koossa: kasan ulkopuolelle liukuva pelimerkki saa
       vauhtia keskustaa kohti ja jarrutuksen, kunnes se nukahtaa. */
    chips.forEach(c => {
      const b = c.body;
      if (!b || !c.herd || b.sleepState === CANNON.Body.SLEEPING || b.position.y > .6) return;
      const dx = c.herd.x - b.position.x, dz = c.herd.z - b.position.z;
      const d = Math.hypot(dx, dz);
      if (d < HEAP_R) return;
      b.velocity.x = (b.velocity.x + dx / d * 22 * dt) * (1 - 3 * dt);
      b.velocity.z = (b.velocity.z + dz / d * 22 * dt) * (1 - 3 * dt);
    });
    cards.forEach(syncCardBody);
    world.step(1 / 60, dt, 4);
    chips.forEach(c => { if (c.body && c.body.world) { c.mesh.position.copy(c.body.position); c.mesh.quaternion.copy(c.body.quaternion); } });
    for (const tw of [...tweens]) {
      tw.t += dt;
      if (tw.t < 0) continue;
      const k = Math.min(1, tw.t / tw.dur);
      tw.step(k);
      if (k >= 1) { tweens.delete(tw); if (tw.done) tw.done(); }
    }
    stepSparks(dt);
    if (frameCb) frameCb();
    renderer.render(scene, camera);
  }
  /* Kortin kappale mallin kohtaan ja kokoon. Pöydällä makaavan kortin
     laatikko ulottuu pöydän alle, jotta sen yläpinta on kortin pinnassa. */
  function syncCardBody(c) {
    const m = c.mesh, b = c.body;
    const sc = m.scale.x;
    if (Math.abs(sc - c.bodyScale) > .02) {
      const box = b.shapes[0];
      box.halfExtents.set(CARD_W / 2 * sc, CARD_BODY_T, CARD_H / 2 * sc);
      box.updateConvexPolyhedronRepresentation();
      box.updateBoundingSphereRadius();
      b.updateBoundingRadius();
      c.bodyScale = sc;
    }
    const down = new THREE.Vector3(0, CARD_T / 2 - CARD_BODY_T, 0).applyQuaternion(m.quaternion);
    if (down.y > 0) down.negate();
    b.position.set(m.position.x + down.x, m.position.y + down.y, m.position.z + down.z);
    b.quaternion.set(m.quaternion.x, m.quaternion.y, m.quaternion.z, m.quaternion.w);
  }
  let frameCb = null;
  function onFrame(cb) { frameCb = cb; }
  let relayoutCb = null;
  function onRelayout(cb) { relayoutCb = cb; }

  /* Kamera katsoo pöytää vinosti katsojan puolelta. Pystyruudulla pöydän
     leveys on kiinteä ja pituus kasvaa niin pitkäksi kuin ruudun korkeus
     antaa; vaakaruudulla päinvastoin. Etäisyys valitaan niin, että reunus
     juuri mahtuu ruutuun. Tietolaatikot ovat reunuksen päällä. */
  let appliedW = 0, appliedH = 0;
  function resize(force) {
    if (!wrap || !renderer) return;
    const w = wrap.clientWidth, h = wrap.clientHeight;
    if (!w || !h) return;
    if (!force && w === appliedW && h === appliedH) return;
    appliedW = w; appliedH = h;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.fov = 42;
    camera.updateProjectionMatrix();
    const nowPortrait = h > w * 1.05;
    const tilt = nowPortrait ? .32 : .5; // kallistus pystysuorasta
    const fwd = new THREE.Vector3(0, -Math.cos(tilt), -Math.sin(tilt)).normalize();
    const target = new THREE.Vector3(0, 0, nowPortrait ? .3 : .45);
    const tanV = Math.tan(camera.fov * Math.PI / 360) * .97, tanH = tanV * camera.aspect;
    const right = new THREE.Vector3().crossVectors(fwd, AX_Y).normalize();
    const up = new THREE.Vector3().crossVectors(right, fwd);
    /* Pystyruudulla leveys on niukka: reunus saa jäädä sivuilta osin
       ruudun ulkopuolelle, jotta huopa on leveämpi. */
    const RX = nowPortrait ? .2 : RIM + .1, RZ = RIM + .1;
    ownScale = nowPortrait ? 1.6 : 1.3;
    const fit = (ax, az) => {
      let dist = 0;
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 24) {
        const p = new THREE.Vector3(Math.cos(a) * (ax + RX), .35, Math.sin(a) * (az + RZ)).sub(target);
        const along = p.dot(fwd), x = Math.abs(p.dot(right)), y = Math.abs(p.dot(up));
        dist = Math.max(dist, x / tanH - along, y / tanV - along);
      }
      return dist;
    };
    /* Pitkä akseli puolen yksikön askelin, ettei osoiterivin liike muuta
       pöytää kesken käden. */
    let nrx, nrz;
    if (nowPortrait) {
      nrx = 4.3; nrz = 4.5;
      const base = fit(nrx, nrz);
      for (let z = 5; z <= 7; z += .5) { if (fit(nrx, z) <= base * 1.01) nrz = z; else break; }
    } else {
      nrz = 4.2; nrx = 5.5;
      const base = fit(nrx, nrz);
      for (let x = 6; x <= 11; x += .5) { if (fit(x, nrz) <= base * 1.01) nrx = x; else break; }
    }
    const changed = nrx !== rx || nrz !== rz || !tableGroup;
    rx = nrx; rz = nrz;
    if (changed) { buildTable(); placeSeats(); }
    camera.position.copy(target).addScaledVector(fwd, -fit(rx, rz));
    camera.lookAt(target);
    if (changed && relayoutCb) relayoutCb();
  }

  return {
    init, setSeats, seatScreen, chipsScreen, potScreen, potLabelScreen, cardsScreen, labelScreen,
    stacks, dealHole, reveal, fold, dealBoard, bet, collect, award, reset, clear, hitSeat, peek, wait: (ms) => enqueue(wait(ms)),
    enqueue, busy, onIdle, onFrame, onRelayout, setSound, resize,
    /* Testeille: pöytäkorttien määrä ja pelimerkkien summat omistajittain. */
    boardCount: () => cards.filter(c => c.owner === 'board').length,
    chipTotals: () => chips.reduce((m, c) => { m[c.owner] = (m[c.owner] || 0) + c.v; return m; }, {}),
  };
})();
