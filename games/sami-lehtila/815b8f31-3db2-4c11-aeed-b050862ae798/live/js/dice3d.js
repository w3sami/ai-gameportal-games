"use strict";
/* ============================================================
   dice3d.js — Three.js (grafiikka) + cannon.js (fysiikka)
   Vastaa vain nopan 3D-esityksestä ja fysiikkasimulaatiosta.
   Ei tiedä pisteytyksestä eikä vuoroista — MpGame ohjaa sitä
   julkisen window.Dice3D-rajapinnan kautta.

   Moninpelitila: heittävä pelaaja pyörittää oman fysiikkansa
   normaalisti (throwDice/releaseCharge `record=true`) ja TALLENTAA
   sen samalla — jokaisen aktiivisen nopan sijainti+kiertymä kiinteällä
   ~30Hz aikavälillä (ks. captureFrame/loop). Kun heitto asettuu, koko
   nauhoitus lähetetään palvelimen kautta muille pelaajille, jotka
   TOISTAVAT sen (playTrajectory) sellaisenaan sen sijaan että
   ajaisivat omaa, väistämättä eri näköistä fysiikkaa kohti samaa
   lopputulosta (fysiikkasimulaatiot ovat kaoottisen herkkiä
   alkuarvoille — kaksi eri simulaatiota jotka päätyvät samaan
   silmälukuun näyttävät silti aivan erilaiselta pyörimiseltä matkalla).
   Näin kaikki huoneessa näkevät KIRJAIMELLISESTI saman heiton, eivät
   vain saman lopputuloksen.
   ============================================================ */
window.Dice3D = (function () {
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let renderer, scene, camera, world, wrap, fxC, fxG;
  const CAM_POS = new THREE.Vector3(0, 11.5, 7.2);
  const dice = [];
  /* Noppia luodaan kerran tämän verran; peli käyttää niistä gameDiceCount
     ensimmäistä (5, 6 tai pikajatsin 10). */
  const MAX_DICE = 10;
  let gameDiceCount = 5;
  let settleCb = null;
  let recordTickCb = null;
  let streamStallCb = null;
  let cfg = { nudge:false, parkHeld:true, sound:true };

  /* ---------- tila ---------- */
  let rolling = false, settled = false, charging = false, chargeT = 0;
  let diceValues = [0,0,0,0,0,0];
  /* settleT, rollT ja nopan stuckT ovat SIMULOITUA aikaa (sekunteja, jotka
     fysiikka on edennyt), eivät seinäkelloa: hitaalla laitteella ruutu kestää
     pidempään kuin fysiikka sen aikana etenee (dt on rajattu, ks. loop), joten
     seinäkellolla hidastumisraja tulisi vastaan noppien vielä pyöriessä. */
  let nudgeAvailable = false, settleT = 0, rollT = 0;
  let shakeT = 0, shakeAmp = 0;
  let last = performance.now();

  /* physicsActive: onko TÄMÄ asiakas se jonka pitäisi ajaa cannon.js-fysiikkaa
     juuri nyt. Yksinpelissä aina true (oma vuoro on aina "oma"). Moninpelissä
     mp-game.js asettaa tämän vuoron mukaan (setPhysicsActive(isMyTurn)) —
     vain vuorossa oleva pelaaja simuloi oikeaa fysiikkaa; muut ovat aina
     puhtaassa toistotilassa (ks. playTrajectory/updatePlayback, jotka eivät
     tarvitse world.step:iä koska liikuttavat noppia suoraan tallennetuista
     kehyksistä). Tämä pitää kaksi tilaa (simulointi vs. toisto) selkeästi
     erillään eivätkä ne voi häiritä toisiaan. */
  let physicsActive = true;
  function setPhysicsActive(active) { physicsActive = !!active; }

  /* ---------- Nauhoitus (heittävä asiakas) ja toisto (muut asiakkaat) ----------
     RECORD_HZ säätää kuinka usein nopan sijainti+kiertymä otetaan talteen heiton
     aikana (kiinteä aikaväli, ei sidottu ruudunpäivitysnopeuteen). Pienempi arvo
     = pienempi tiedonsiirto mutta karkeampi liike toisilla asiakkailla (ne
     interpoloivat pehmeästi näytteiden välillä joka tapauksessa) — säädettävissä
     tästä yhdestä kohdasta jos toisto näyttää nykiseltä tai liian raskaalta.

     Heitolla ei ole aikarajaa, joten pitkä heitto harvennetaan eikä katkaista:
     REC_FULL kehyksen jälkeen väli kaksinkertaistuu aina, kun edellisen
     tahdin kehyksiä on kertynyt puolet edellisestä määrästä (30 s
     kullakin tahdilla), kunnes väli on REC_MAX_DT. Kehykset vain lisätään
     loppuun, joten striimin järjestysnumerot pysyvät ennallaan. REC_MAX_DT
     pysyy katsojan STREAM_STALL_MS:n alla. */
  const RECORD_HZ = 10, RECORD_DT = 1 / RECORD_HZ;
  const REC_FULL = 300, REC_MAX_DT = 1.6;
  function recordInterval(n) {
    let dt = RECORD_DT, lim = REC_FULL, step = REC_FULL / 2;
    while (n >= lim && dt < REC_MAX_DT) { dt *= 2; lim += step; step /= 2; }
    return dt;
  }
  let recording = false, recFrames = [], recStart = 0, recAccum = 0;
  /* Nauhoituksen äänet: nopan kolahdukset [aika ms nauhoituksen alusta,
     voimakkuus] edellisen kehyksen jälkeen. Ne kulkevat seuraavan kehyksen
     mukana (kehyksen kenttä `s`), ja toisto soittaa ne samalla hetkellä. */
  let recSounds = [], lastRecSound = 0;
  const SOUND_GAP_MS = 40; /* sama harvennus kuin UI.clackissa */
  function clack(strength) {
    if (window.UI) window.UI.clack(strength);
    if (!recording) return;
    const t = performance.now() - recStart;
    if (t - lastRecSound < SOUND_GAP_MS) return;
    lastRecSound = t;
    recSounds.push([Math.round(t), Math.round(strength * 10) / 10]);
  }
  let playback = null; /* {frames, startTime, diceValues, heldMask, live, streamId, lastChunkAt} */
  /* Striimattu toisto: heittäjä lähettää kehyksiä heiton aikana, ja toisto
     alkaa kun puskurissa on STREAM_LEAD_MS heittoa — noin sekunti heiton
     alusta, kun mukaan lasketaan lähetysväli ja verkko. Jos kehykset
     loppuvat kesken, toiston kello odottaa viimeisellä kehyksellä. Jos
     uusia ei tule STREAM_STALL_MS:ään (heittäjä katosi), toisto päättyy
     siihen ja palvelimen tila näyttää nopat. */
  const STREAM_LEAD_MS = 700, STREAM_STALL_MS = 4000;

  function configure(c) { Object.assign(cfg, c); }

  const DIE = 1.15, HALF = DIE/2;
  const TRAY_W = 11, TRAY_D = 7.6, WALL_H = 1.6;
  /* Suurin mahdollinen heittoteho — sama yläraja paina&pidä-heitolle
     (releaseCharge, ladataan chargeT:n mukaan), suoralle heitolle
     (throwDice, rajataan tähän) ja jumiutuneen/pinossa olevan nopan
     korjausheilautukselle (checkSettle) — pidetty yhdessä paikassa jotta
     korjausheilautus voi käyttää TÄSMÄLLEEN samaa "täysin ladattu heitto"
     -kierrettä eikä kolme kohtaa ajaudu erilleen jos jompaakumpaa säädetään. */
  const MAX_THROW_POWER = 2.2;
  const GRAVITY_Y = 24; /* world.gravity.set(0,-GRAVITY_Y,0) — sama arvo, nimettynä koska
    jumiutuneen nopan korjausheilautus laskee tarvittavan pystynopeuden tästä (ks. checkSettle). */

  /* Nopan paikka lepo-, lataus- ja heittoriveissä. Enintään 6 noppaa on
     yhdessä rivissä kuten ennenkin; pikajatsin 10 noppaa kahdessa rivissä,
     joista jälkimmäinen on 1.4 kauempana kamerasta (dz < 0). n = noppien
     määrä rivistössä, slot = nopan järjestysnumero siinä. */
  function slotXZ(slot, n) {
    if (n < 5) return { x: -(n - 1) * .75 + slot * 1.5, dz: 0 };
    if (n <= 6) return { x: -3.75 + slot * 1.5, dz: 0 };
    const perRow = Math.ceil(n / 2);
    const row = Math.floor(slot / perRow), col = slot % perRow;
    return { x: -(perRow - 1) * .75 + col * 1.5, dz: -row * 1.4 };
  }

  function feltTexture() {
    const c = document.createElement('canvas'); c.width=c.height=256;
    const g = c.getContext('2d');
    g.fillStyle='#1e5b45'; g.fillRect(0,0,256,256);
    for(let i=0;i<2600;i++){
      g.fillStyle=`rgba(${10+Math.random()*30|0},${60+Math.random()*40|0},${40+Math.random()*25|0},.25)`;
      g.fillRect(Math.random()*256,Math.random()*256,1.4,1.4);
    }
    const t=new THREE.CanvasTexture(c);
    t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(3,2);
    return t;
  }

  function pipTexture(n) {
    const c=document.createElement('canvas'); c.width=c.height=256;
    const g=c.getContext('2d');
    const grad=g.createLinearGradient(0,0,256,256);
    grad.addColorStop(0,'#faf5e8'); grad.addColorStop(1,'#eee5cf');
    g.fillStyle=grad; g.fillRect(0,0,256,256);
    g.strokeStyle='rgba(120,100,70,.35)'; g.lineWidth=8; g.strokeRect(4,4,248,248);
    const P={1:[[.5,.5]],2:[[.26,.26],[.74,.74]],3:[[.24,.24],[.5,.5],[.76,.76]],
             4:[[.27,.27],[.73,.27],[.27,.73],[.73,.73]],
             5:[[.25,.25],[.75,.25],[.5,.5],[.25,.75],[.75,.75]],
             6:[[.27,.22],[.73,.22],[.27,.5],[.73,.5],[.27,.78],[.73,.78]]};
    g.fillStyle='#2b241c';
    P[n].forEach(([x,y])=>{
      g.beginPath(); g.arc(x*256,y*256,26,0,Math.PI*2); g.fill();
      g.fillStyle='rgba(255,255,255,.25)';
      g.beginPath(); g.arc(x*256-7,y*256-7,8,0,Math.PI*2); g.fill();
      g.fillStyle='#2b241c';
    });
    return new THREE.CanvasTexture(c);
  }

  /* BoxGeometry-materiaalijärjestys: +x,-x,+y,-y,+z,-z  → arvot 3,4,1,6,2,5 (vastakkaiset = 7) */
  const FACE_AXES = [
    [new THREE.Vector3( 1,0,0),3],[new THREE.Vector3(-1,0,0),4],
    [new THREE.Vector3(0, 1,0),1],[new THREE.Vector3(0,-1,0),6],
    [new THREE.Vector3(0,0, 1),2],[new THREE.Vector3(0,0,-1),5],
  ];

  function topFace(mesh) {
    const up=new THREE.Vector3(0,1,0);
    let best=-2, val=1;
    for(const [axis,v] of FACE_AXES){
      const d=axis.clone().applyQuaternion(mesh.quaternion).dot(up);
      if(d>best){best=d; val=v;}
    }
    return {val, dot:best};
  }

  /* Aseta nopan orientaatio niin että haluttu arvo osoittaa ylös, välittömästi
     ilman animaatiota. Käytetään enää harvinaisena varatapauksena
     playTrajectory:ssä, jos toistodataa ei jostain syystä ole saatavilla
     (esim. myöhässä liittynyt/uudelleenyhdistynyt pelaaja, joka ei ollut
     paikalla heiton tapahtuessa) — silloin näytetään suoraan lopputulos
     ilman että kukaan yrittää arvata miltä tuntematon tumppaus näytti. */
  /* spin: satunnainen kierto pystyakselin ympäri, ettei jokainen heitto näytä
     identtiseltä. Lukittu noppa asetetaan ilman sitä, suoraan reunojen
     suuntaan. */
  function forceFaceUp(d, value, spin = true) {
    const target = FACE_AXES.find(([,v])=>v===value)[0];
    const from = target.clone();
    const to = new THREE.Vector3(0,1,0);
    const q = new THREE.Quaternion().setFromUnitVectors(from, to);
    if (spin) q.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0), Math.random()*Math.PI*2));
    d.body.quaternion.set(q.x,q.y,q.z,q.w);
    d.body.position.y = HALF;
    d.body.velocity.setZero(); d.body.angularVelocity.setZero();
  }

  /* ---------- Tyhjä kanvas -vahti ----------
     Kaksi tapaa joilla pöytä katosi ja palasi vasta ikkunan koon
     muutoksella (puhelimessa vasta uudelleenlatauksella):
     1) Säiliön koko muuttuu ilman window-resize-tapahtumaa (näkymä
        piilotetaan/näytetään, asettelu elää) — piirtoalue jäi vanhaan
        kokoonsa. ResizeObserver mittaa aina kun säiliö oikeasti muuttuu.
     2) Selain heittää WebGL-kontekstin pois (puhelin kun käydään toisessa
        sovelluksessa, GPU:n nollaus). Silloin luodaan uusi renderöijä samalle
        scenelle — heti kun selain palauttaa kontekstin, tai 3 s kuluttua
        siitä kun sivu on taas näkyvissä jos se ei palauta. three.js:n oliot
        eivät ole sidottuja yhteen renderöijään. */
  const LOST_REBUILD_MS = 3000;
  let lostAt = 0;
  function makeRenderer() {
    const r = new THREE.WebGLRenderer({antialias:true, alpha:true});
    r.setPixelRatio(Math.min(devicePixelRatio,2));
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.domElement.addEventListener('webglcontextlost', () => { lostAt = performance.now(); });
    /* Palautukseen ei luoteta: puhelimessa (toisessa sovelluksessa käynnin
       jälkeen) palautettu konteksti on jäänyt tyhjäksi. Tuore renderöijä
       lataa kaiken GPU:lle alusta, joten se toimii aina. */
    r.domElement.addEventListener('webglcontextrestored', () => { if (r === renderer) rebuildRenderer(); });
    if (window.ResizeObserver) new ResizeObserver(() => { if (r === renderer) resize(); }).observe(r.domElement);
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
  function watchContext(now) {
    if (!lostAt || document.visibilityState !== 'visible') return;
    if (now - lostAt > LOST_REBUILD_MS) rebuildRenderer();
  }

  /* Pöytä, valot ja MAX_DICE noppaa renkaineen ilman fysiikkaa. Pelin
     näkymä lisää nopille rungot; uusinnan näkymä (createView) käyttää
     pelkkää kohtausta. */
  function buildScene() {
    const scene = new THREE.Scene();
    scene.add(new THREE.AmbientLight(0xfff2dd,.55));
    const key = new THREE.DirectionalLight(0xffe8c0,.95);
    key.position.set(4,12,5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024,1024);
    key.shadow.camera.left=-8; key.shadow.camera.right=8;
    key.shadow.camera.top=8; key.shadow.camera.bottom=-8;
    scene.add(key);
    const fill = new THREE.DirectionalLight(0x88aaff,.25);
    fill.position.set(-5,6,-4); scene.add(fill);

    const floorMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(TRAY_W,TRAY_D),
      new THREE.MeshStandardMaterial({map:feltTexture(), roughness:.95})
    );
    floorMesh.rotation.x=-Math.PI/2; floorMesh.receiveShadow=true;
    scene.add(floorMesh);

    const woodMat = new THREE.MeshStandardMaterial({color:0x5c4331, roughness:.7});
    function rim(w,d,x,z){
      const m=new THREE.Mesh(new THREE.BoxGeometry(w,WALL_H,d), woodMat);
      m.position.set(x,WALL_H/2-.05,z); m.castShadow=m.receiveShadow=true;
      scene.add(m);
    }
    rim(TRAY_W+1,.5,0,-TRAY_D/2-.25);
    rim(TRAY_W+1,.5,0, TRAY_D/2+.25);
    rim(.5,TRAY_D,-TRAY_W/2-.25,0);
    rim(.5,TRAY_D, TRAY_W/2+.25,0);

    const dieMats = [3,4,1,6,2,5].map(n=>new THREE.MeshStandardMaterial({map:pipTexture(n), roughness:.35, metalness:.05}));
    const meshes = [];
    for(let i=0;i<MAX_DICE;i++){
      const mesh=new THREE.Mesh(new THREE.BoxGeometry(DIE,DIE,DIE), dieMats.map(m=>m.clone()));
      mesh.castShadow=mesh.receiveShadow=true;
      scene.add(mesh);
      const ring=new THREE.Mesh(
        new THREE.RingGeometry(.78,.98,40),
        new THREE.MeshBasicMaterial({color:0xffd66b, transparent:true, opacity:.9, side:THREE.DoubleSide})
      );
      ring.rotation.x=-Math.PI/2; ring.position.y=.02; ring.visible=false;
      scene.add(ring);
      meshes.push({mesh, ring});
    }
    return { scene, meshes };
  }

  function init(wrapEl) {
    wrap = wrapEl;
    renderer = makeRenderer();
    wrap.insertBefore(renderer.domElement, wrap.firstChild);

    const built = buildScene();
    scene = built.scene;
    camera = new THREE.PerspectiveCamera(46, 1, .1, 100);
    camera.position.copy(CAM_POS);
    camera.lookAt(CAM_TARGET);

    world = new CANNON.World();
    world.gravity.set(0,-GRAVITY_Y,0);
    world.broadphase = new CANNON.NaiveBroadphase();
    world.solver.iterations = 12;

    const matFloor = new CANNON.Material('floor');
    const matDie   = new CANNON.Material('die');
    world.addContactMaterial(new CANNON.ContactMaterial(matFloor, matDie, {friction:.15, restitution:.42}));
    world.addContactMaterial(new CANNON.ContactMaterial(matDie, matDie, {friction:.08, restitution:.5}));

    const floorBody = new CANNON.Body({mass:0, material:matFloor, shape:new CANNON.Plane()});
    floorBody.quaternion.setFromAxisAngle(new CANNON.Vec3(1,0,0), -Math.PI/2);
    world.addBody(floorBody);
    function wallBody(nx,nz,dist){
      const b=new CANNON.Body({mass:0, material:matFloor, shape:new CANNON.Plane()});
      const angle = Math.atan2(nx,nz);
      b.quaternion.setFromAxisAngle(new CANNON.Vec3(0,1,0), angle);
      b.position.set(-nx*dist,0,-nz*dist);
      world.addBody(b);
    }
    wallBody(0, 1, TRAY_D/2);
    wallBody(0,-1, TRAY_D/2);
    wallBody( 1,0, TRAY_W/2);
    wallBody(-1,0, TRAY_W/2);

    built.meshes.forEach(({mesh, ring}, i)=>{
      const body=new CANNON.Body({mass:1, material:matDie,
        shape:new CANNON.Box(new CANNON.Vec3(HALF,HALF,HALF))});
      body.position.set(-4+i*2, HALF, 2.4);
      body.sleepSpeedLimit=.12;
      body.addEventListener('collide', e=>{
        const v=e.contact.getImpactVelocityAlongNormal();
        if(Math.abs(v)>1.2 && rolling) clack(Math.abs(v));
      });
      world.addBody(body);
      dice.push({mesh, body, ring, held:false, value:0});
    });
    setActiveDiceCount(5);

    fxC = document.getElementById('fx'); fxG = fxC.getContext('2d');

    addEventListener('resize', () => resize());
    if (window.ResizeObserver) new ResizeObserver(() => resize()).observe(wrap);
    /* Taustalta palatessa kontekstin menetyksen kello alkaa vasta nyt —
       selaimelle annetaan reilu mahdollisuus palauttaa se itse. */
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') return;
      if (lostAt) lostAt = performance.now();
      resize(true);
    });
    addEventListener('pageshow', () => resize(true));
    resize();
    requestAnimationFrame(loop);
  }

  const activeDice = () => dice.slice(0, gameDiceCount);

  function setActiveDiceCount(n) {
    n = Math.max(1, Math.min(n, MAX_DICE));
    gameDiceCount = n;
    dice.forEach((d,i)=>{
      const on=i<n;
      d.mesh.visible=on; d.ring.visible=false;
      d.held=false; d.value=0; d.parkTarget=null; delete d.hover;
      const b=d.body;
      b.velocity.setZero(); b.angularVelocity.setZero();
      if(on){
        const s=slotXZ(i,n);
        b.type=CANNON.Body.DYNAMIC; b.mass=1; b.updateMassProperties();
        b.position.set(s.x, HALF, 2.4+s.dz);
        b.quaternion.set(0,0,0,1);
      } else {
        b.type=CANNON.Body.STATIC; b.mass=0; b.updateMassProperties();
        b.position.set(0,-10,0);
      }
    });
    diceValues = new Array(n).fill(0);
  }

  function applyColor(hex) {
    dice.forEach(d=>d.mesh.material.forEach(m=>m.color.set(hex||'#ffffff')));
  }

  function resetHeld() {
    activeDice().forEach(d=>{
      d.held=false; d.ring.visible=false; d.parkTarget=null;
      d.body.type=CANNON.Body.DYNAMIC; d.body.mass=1; d.body.updateMassProperties();
    });
  }

  function getHeld(i) { return !!(dice[i] && dice[i].held); }
  function setHeld(i, held) { if (getHeld(i) !== !!held) toggleHeld(i); }
  function getValues() { return diceValues.slice(0, gameDiceCount); }
  function isRolling() { return rolling; }
  function isSettled() { return settled; }
  function isCharging() { return charging; }
  function onSettle(cb) { settleCb = cb; }

  /* Palauttaa noppien NÄKYVÄN tilan (silmäluvut + pito) suoraan palvelimen
     lähettämästä tilasta, ilman fysiikkaa tai toistoa. Käytetään VAIN kun
     asiakas liittyy takaisin kesken olevaan peliin (room:rejoin — esim.
     sivun päivitys), koska sillä ei ole mitään nauhoitusta tai fysiikkaa
     josta johtaa nykyinen asento: se ei ollut paikalla kun heitto tapahtui.
     Ei animaatiota — nopat "ilmestyvät" suoraan oikeaan asentoonsa, mikä on
     odotettavaa juuri uudelleenliittymisessä (ks. forceFaceUp-kommentti,
     samaa käytetään playTrajectoryn varatapauksessa myöhässä liittyneelle). */
  function restoreDisplay(values, heldArr) {
    playback = null; rolling = false; charging = false; settled = true; releasePending = null;
    activeDice().forEach((d, i) => {
      d.held = !!(heldArr && heldArr[i]);
      d.parkTarget = null; delete d.hover;
      const b = d.body;
      b.velocity.setZero(); b.angularVelocity.setZero(); b.wakeUp();
      b.type = d.held ? CANNON.Body.STATIC : CANNON.Body.DYNAMIC;
      b.mass = d.held ? 0 : 1;
      b.updateMassProperties();
      const v = values && values[i];
      if (v) { forceFaceUp(d, v, !d.held); d.value = v; } else { d.value = 0; }
      d.mesh.position.copy(b.position);
      d.mesh.quaternion.copy(b.quaternion);
      d.ring.visible = d.held;
    });
    diceValues = activeDice().map(d => d.value);
  }

  /* Jatkaa KESKENERÄISTÄ omaa heittoa täsmälleen siitä tilasta mihin se jäi
     ennen sivun päivitystä — reilun pelin vuoksi (ks. mp-game.js:n
     talteenotto onRecordTick:illa/localStorage): jos pelaaja päivittää
     sivun juuri ennen kuin nopat asettuvat (koska tulos ei näytä hyvältä),
     tämä EI anna heittää uudelleen tyhjästä, vaan fysiikka jatkaa samasta
     nauhoitetusta tilanteesta ja päätyy (deterministisenä jatkumona) samaan
     lopputulokseen kuin ilman päivitystä olisi tullut.
     `snapshot.frames` on sama nauhoitusdata joka lopulta lähetetään
     palvelimelle muiden toistettavaksi — jatketaan SAMAA taulukkoa (ei
     aloiteta tyhjästä) jotta lopullinen trajectory kattaa koko heiton alusta
     asti, ei vain uudelleenlatauksen jälkeistä osaa. */
  function resumeFrom(snapshot) {
    if (!snapshot || !Array.isArray(snapshot.dice)) return false;
    playback = null; charging = false; settled = false; rolling = true; releasePending = null;
    activeDice().forEach((d, i) => {
      const s = snapshot.dice[i];
      if (!s) return;
      d.held = !!s.held;
      d.value = s.value || 0;
      d.parkTarget = null; delete d.hover;
      const b = d.body;
      b.type = d.held ? CANNON.Body.STATIC : CANNON.Body.DYNAMIC;
      b.mass = d.held ? 0 : 1;
      b.updateMassProperties();
      b.position.set(s.p[0], s.p[1], s.p[2]);
      b.quaternion.set(s.q[0], s.q[1], s.q[2], s.q[3]);
      b.velocity.set(s.v[0], s.v[1], s.v[2]);
      b.angularVelocity.set(s.av[0], s.av[1], s.av[2]);
      b.wakeUp();
      d.mesh.position.copy(b.position);
      d.mesh.quaternion.copy(b.quaternion);
      d.ring.visible = d.held;
    });
    diceValues = activeDice().map(d => d.value);
    settleT = 0; rollT = 0; activeDice().forEach(d => { d.stuckT = 0; });
    /* Jatka SAMAA nauhoitusta (recFrames) alkuperäisestä taulukosta —
       recStart siirretään taaksepäin niin että seuraava captureFrame
       laskee ajan jatkuvasti siitä mihin viimeinen tallennettu kehys jäi. */
    recording = true;
    recFrames = Array.isArray(snapshot.frames) ? snapshot.frames.slice() : [];
    const lastT = recFrames.length ? recFrames[recFrames.length - 1].t : 0;
    recStart = performance.now() - lastT;
    recAccum = 0;
    return true;
  }

  /* Keskeyttää OMAN käynnissä olevan heiton tai latauksen: nauhoitus loppuu,
     nopat pysähtyvät paikoilleen eikä onSettle laukea. Muiden heiton toistoon
     ei kosketa. Kutsuja asettaa nopat haluamaansa tilaan restoreDisplay:llä.
     Palauttaa true, jos jotain keskeytettiin. */
  function stopRoll() {
    recording = false; recFrames = []; recAccum = 0;
    if (playback || (!rolling && !charging)) return false;
    charging = false; rolling = false; settled = true; nudgeAvailable = false; releasePending = null;
    activeDice().forEach(d => {
      delete d.hover; d.parkTarget = null;
      const b = d.body;
      b.velocity.setZero(); b.angularVelocity.setZero();
      if (!d.held) { b.type = CANNON.Body.DYNAMIC; b.mass = 1; b.updateMassProperties(); }
    });
    return true;
  }

  /* Lukittu noppa jää asentoonsa: sitä ei käännetä, joten näkyvä silmäluku
     pysyy samana kuin lukitessa. Lukita voi vain suoraan pöytään
     pysähtyneen nopan (checkSettle, lockResting). */
  function holdInPlace(d) {
    if(d.body.position.y<DIE) d.body.position.y=HALF;
    d.body.velocity.setZero(); d.body.angularVelocity.setZero();
  }

  function randSpin(b,P) {
    let wx=Math.random()-.5, wy=Math.random()-.5, wz=Math.random()-.5;
    const wl=Math.sqrt(wx*wx+wy*wy+wz*wz)||1;
    const wm=(18+Math.random()*24)*P;
    b.angularVelocity.set(wx/wl*wm, wy/wl*wm, wz/wl*wm);
  }

  /* toggleHeld: palauttaa true jos nyt lukittu.
     Jos tämä noppa on PARHAILLAAN toiston (playTrajectory) kohteena —
     eli joku muu pelaaja heitti ja tämä asiakas on kesken sen tumpun
     toistoa — pito-LIPPU (ja rengasnäkyvyys) päivitetään heti, mutta
     fysiikkarunkoon (STATIC/DYNAMIC, holdInPlace) ei kosketa ennen kuin
     toisto päättyy. Muuten noppa jäätyisi kesken tumpun väärään
     asentoon eikä koskaan saisi oikeaa silmälukua (ks. updatePlayback:n
     finalize, joka soveltaa lopullisen pito-tilan vasta kun toisto on
     valmis). Tämä oli aiemman "jäi jumiin" -vian juurisyy: pito saapui
     kesken toisen pelaajan toiston ja rikkoi sen tilakoneen. */
  function toggleHeld(i) {
    const d = dice[i]; if(!d) return false;
    d.held=!d.held;
    d.parkTarget=null;
    const midPlayback = playback && !playback.heldMask[i];
    if (midPlayback) return d.held;
    if(d.held){
      holdInPlace(d);
      d.body.type=CANNON.Body.STATIC; d.body.mass=0; d.body.updateMassProperties();
    } else {
      d.body.type=CANNON.Body.DYNAMIC; d.body.mass=1; d.body.updateMassProperties();
    }
    return d.held;
  }

  const raycaster=new THREE.Raycaster(), pointer=new THREE.Vector2();
  function hitTestDie(clientX, clientY) {
    const r=renderer.domElement.getBoundingClientRect();
    pointer.x=((clientX-r.left)/r.width)*2-1;
    pointer.y=-((clientY-r.top)/r.height)*2+1;
    raycaster.setFromCamera(pointer,camera);
    const hit=raycaster.intersectObjects(activeDice().map(d=>d.mesh))[0];
    if(!hit) return -1;
    return dice.findIndex(d=>d.mesh===hit.object);
  }

  /* Kesken OMAN heiton (oma fysiikka, ei toisto): napautettu noppa, joka on
     jo pysähtynyt suoraan pöytään, lukittuu heti. Lukittu noppa on staattinen,
     joten muiden noppien korjaustönäisyt eivät kaada sitä. Palauttaa nopan
     indeksin tai -1. */
  function lockResting(clientX, clientY) {
    if (!rolling || playback || charging) return -1;
    const i = hitTestDie(clientX, clientY);
    const d = dice[i];
    if (!d || d.held) return -1;
    const b = d.body;
    if (b.velocity.length() > .12 || b.angularVelocity.length() > .15) return -1;
    if (b.position.y > HALF + 0.06 || topFace(d.mesh).dot < .98) return -1;
    toggleHeld(i);
    d.value = topFace(d.mesh).val;
    return i;
  }
  /* Lukitut nopat (aktiiviset), heiton tuloksen mukana palvelimelle. */
  function heldMask() { return activeDice().map(d => !!d.held); }

  function nudgeAt(clientX, clientY) {
    if(!cfg.nudge || !nudgeAvailable) return false;
    nudgeAvailable=false;
    const r=renderer.domElement.getBoundingClientRect();
    pointer.x=((clientX-r.left)/r.width)*2-1;
    pointer.y=-((clientY-r.top)/r.height)*2+1;
    raycaster.setFromCamera(pointer,camera);
    const o=raycaster.ray.origin, dir=raycaster.ray.direction;
    const t=-o.y/dir.y;
    const px=o.x+dir.x*t, pz=o.z+dir.z*t;
    activeDice().forEach(d=>{
      if(d.held) return;
      d.body.wakeUp();
      let dx=d.body.position.x-px, dz=d.body.position.z-pz;
      const len=Math.sqrt(dx*dx+dz*dz)||1;
      const f=3.5/Math.max(len,.8);
      d.body.applyImpulse(new CANNON.Vec3(dx/len*f, 3.2+Math.random(), dz/len*f), d.body.position);
    });
    settleT=0;
    return true;
  }
  function isNudgeAvailable() { return nudgeAvailable; }

  /* ---------- Nauhoitus ----------
     Kehyksen luvut pyöristetään (sijainti 0,001, kiertymä 0,0001), jotta
     pitkäkin nauhoitus mahtuu yhteen viestiin. */
  const r3 = (x) => Math.round(x * 1e3) / 1e3, r4 = (x) => Math.round(x * 1e4) / 1e4;
  function captureFrame(t) {
    const frame = {
      t: Math.round(t),
      dice: activeDice().map(d => ({
        p: [r3(d.body.position.x), r3(d.body.position.y), r3(d.body.position.z)],
        q: [r4(d.body.quaternion.x), r4(d.body.quaternion.y), r4(d.body.quaternion.z), r4(d.body.quaternion.w)],
      })),
    };
    if (recSounds.length) { frame.s = recSounds; recSounds = []; }
    recFrames.push(frame);
    /* Sama ~10Hz nauhoitustahti kelpaa myös "keskeneräisen heiton" tilan
       jatkuvaan talteenottoon (localStorage) reilun heiton varmistamiseksi —
       ks. mp-game.js:n onRecordTick-käyttö. Ei uutta erillistä ajastinta,
       vain kutsu tässä jo olemassa olevassa nauhoituskohdassa. Nopeus (v/av)
       EI kuulu palvelimelle lähetettävään trajectory-dataan (vain p/q, koska
       muut asiakkaat pelkästään interpoloivat sijainteja) mutta TARVITAAN
       paikallisen fysiikan jatkamiseen sivun päivityksen jälkeen. */
    if (recordTickCb) {
      recordTickCb({
        frames: recFrames,
        dice: activeDice().map(d => ({
          p: [d.body.position.x, d.body.position.y, d.body.position.z],
          q: [d.body.quaternion.x, d.body.quaternion.y, d.body.quaternion.z, d.body.quaternion.w],
          v: [d.body.velocity.x, d.body.velocity.y, d.body.velocity.z],
          av: [d.body.angularVelocity.x, d.body.angularVelocity.y, d.body.angularVelocity.z],
          held: d.held,
          value: d.value,
        })),
      });
    }
  }
  function onRecordTick(cb) { recordTickCb = cb; }
  function onStreamStall(cb) { streamStallCb = cb; }
  /* Striimattu toisto käynnissä eikä lopputulos ole vielä tullut. */
  function isStreaming() { return !!(playback && playback.live); }
  function beginRecording() {
    recording = true; recFrames = []; recStart = performance.now(); recAccum = 0;
    recSounds = []; lastRecSound = 0;
    captureFrame(0);
  }

  /* Lukitut nopat alareunaan vasemmalta oikealle. Ilman ryhmiä ne ovat
     yhdessä rivissä suuruusjärjestyksessä. Ryhmien kanssa (setParkGroups:
     nopan indeksi → ryhmän numero) saman ryhmän nopat ovat vierekkäin
     suuruusjärjestyksessä, ryhmät numerojärjestyksessä ja ryhmien välissä
     on PARK_GAP.

     Siirtyessään noppa kiertyy pystyakselin ympäri lähimpään 90 asteeseen,
     jolloin reunat ovat pöydän suuntaiset (parkYaw). Pystyakselin ympäri
     kiertäminen ei muuta ylintä sivua. */
  const PARK_STEP = 1.5, PARK_GAP = .45;
  let parkGroups = null;
  function setParkGroups(groups) { parkGroups = Array.isArray(groups) ? groups.slice() : null; }
  function parkHeldDice() {
    const groupOf = (d) => (parkGroups ? (parkGroups[dice.indexOf(d)] ?? 0) : 0);
    const held = activeDice().filter(d=>d.held).sort((a,b)=>groupOf(a)-groupOf(b) || a.value-b.value);
    const xs = []; let x = 0;
    held.forEach((d,i)=>{
      if(i) x += PARK_STEP + (groupOf(d)!==groupOf(held[i-1]) ? PARK_GAP : 0);
      xs.push(x);
    });
    held.forEach((d,i)=>{ d.parkTarget={x: xs[i]-x/2, y:HALF, z:TRAY_D/2-.85, q:parkYaw(d)}; });
  }
  const UP = new THREE.Vector3(0,1,0);
  function parkYaw(d) {
    const q=new THREE.Quaternion().copy(d.body.quaternion).normalize();
    let side=null;
    for(const [axis] of FACE_AXES){ const w=axis.clone().applyQuaternion(q); if(!side || Math.abs(w.y)<Math.abs(side.y)) side=w; }
    const ang=Math.atan2(side.z, side.x), s=Math.PI/2;
    return new THREE.Quaternion().setFromAxisAngle(UP, ang-Math.round(ang/s)*s).multiply(q);
  }

  /* ---------- Heitto ----------
     `record`: true kun TÄMÄ asiakas on vuorossa oleva heittäjä — silloin
     fysiikka nauhoitetaan (ks. beginRecording/captureFrame) ja lopullinen
     nauhoitus palautetaan onSettle-kutsun toisena parametrina, jotta
     mp-game.js voi lähettää sen palvelimelle muiden toistettavaksi. */
  function throwDice(power, record) {
    if(rolling) return;
    rolling=true; settled=false;
    nudgeAvailable = cfg.nudge;
    const P=Number.isFinite(power)?Math.min(Math.max(power,1),MAX_THROW_POWER):1;
    if(cfg.parkHeld) parkHeldDice();
    let slot=0;
    activeDice().forEach(d=>{
      if(d.held) return;
      d.value=0;
      const b=d.body;
      const s=slotXZ(slot, gameDiceCount);
      b.type=CANNON.Body.DYNAMIC; b.mass=1; b.updateMassProperties();
      b.wakeUp();
      b.position.set(s.x+(Math.random()-.5)*.5, 4.5+Math.random()*1.5, TRAY_D/2-1.2+s.dz);
      slot++;
      b.quaternion.setFromEuler(Math.random()*6.3,Math.random()*6.3,Math.random()*6.3);
      b.velocity.set((Math.random()-.5)*4*P, -1-Math.random()*2, (-7-Math.random()*4)*P);
      randSpin(b,P);
    });
    settleT=0; rollT=0; activeDice().forEach(d=>{ d.stuckT=0; });
    if (record) beginRecording(); else recording = false;
  }

  /* record: nauhoitus alkaa jo latauksesta, jotta muut näkevät noppien
     nousun käteen ja pyörityksen; releaseCharge jatkaa samaa nauhoitusta. */
  function startCharge(record) {
    if(charging || rolling) return;
    charging=true; chargeT=0; releasePending=null;
    chargeFrom = savePoses();
    if (record) beginRecording();
    if(cfg.parkHeld) parkHeldDice();
    let slot=0;
    activeDice().forEach(d=>{
      if(d.held) return;
      d.value=0;
      const b=d.body;
      const s=slotXZ(slot, gameDiceCount);
      b.type=CANNON.Body.KINEMATIC;
      b.velocity.setZero(); b.angularVelocity.setZero(); b.wakeUp();
      d.hover={
        ax:s.x, ay:3.1, az:.4+s.dz,
        p1:Math.random()*6.3, p2:Math.random()*6.3,
        sx:Math.random()-.5+.05, sy:Math.random()-.5, sz:Math.random()-.5
      };
      slot++;
    });
  }

  /* Lataus kestää vähintään MIN_CHARGE_S: nopea napautus jättää nopat
     pyörimään kädessä siihen asti, jotta ne ehtivät saada vauhtia, ja heitto
     lähtee itsestään (releasePending, ks. loop). */
  const MIN_CHARGE_S = .8;
  let releasePending = null;
  function releaseCharge(record) {
    if(!charging) return;
    if(chargeT < MIN_CHARGE_S){ releasePending = { record }; return; }
    releasePending = null;
    charging=false;
    rolling=true; settled=false;
    nudgeAvailable = cfg.nudge;
    const P=Math.min(1+chargeT*.6, MAX_THROW_POWER);
    activeDice().forEach(d=>{
      if(d.held) return;
      delete d.hover;
      d.value=0;
      const b=d.body;
      b.type=CANNON.Body.DYNAMIC; b.mass=1; b.updateMassProperties(); b.wakeUp();
      b.velocity.set((Math.random()-.5)*4*P, -1-Math.random()*2, (-6-Math.random()*4)*P);
      randSpin(b,P);
    });
    settleT=0; rollT=0; activeDice().forEach(d=>{ d.stuckT=0; });
    if (!record) recording = false;
    else if (!recording) beginRecording();
  }

  /* Lataus perutaan: nopat palaavat täsmälleen siihen, mistä ne nousivat
     käteen, eikä onSettle laukea. Lentoon lähtenyttä heittoa ei voi perua.
     Palauttaa true, jos lataus oli käynnissä. */
  let chargeFrom = [];
  function savePoses() {
    return activeDice().map(d => ({ p: d.body.position.clone(), q: d.body.quaternion.clone(), value: d.value }));
  }
  function restorePose(d, from) {
    if (!from) return;
    d.body.position.copy(from.p); d.body.quaternion.copy(from.q); d.value = from.value;
  }
  function cancelCharge() {
    if (!charging) return false;
    charging=false; releasePending=null;
    recording=false; recFrames=[]; recAccum=0;
    activeDice().forEach((d, i) => {
      delete d.hover; d.parkTarget=null;
      const b=d.body;
      restorePose(d, chargeFrom[i]);
      b.type = d.held ? CANNON.Body.STATIC : CANNON.Body.DYNAMIC;
      b.mass = d.held ? 0 : 1;
      b.updateMassProperties();
      b.velocity.setZero(); b.angularVelocity.setZero(); b.wakeUp();
    });
    return true;
  }
  /* Kutsutaan, kun nopean napautuksen heitto lähtee itsestään latauksen
     vähimmäisajan täytyttyä. */
  let autoReleaseCb = null;
  function onAutoRelease(cb) { autoReleaseCb = cb; }

  /* Heiton asettuminen. Heitolla ei ole aikarajaa: heitto päättyy vasta, kun
     jokainen vapaa noppa on pysähtynyt ja makaa suorassa lattialla.
     Liikkuvaa noppaa odotetaan. Vauhdikasta noppaa ei pysäytetä eikä
     mitään noppaa oikaista. Väliintuloja on kaksi:

     - Jumiutunut noppa saa lisävauhtia (nudgeStuck), kun se on liikkunut
       vain vähän STUCK_NUDGE_S yhtäjaksoisesti, vaikka muut nopat tai se
       itse värisisi yli pysähtymisrajan (REST_V/REST_AV). Jumiutunut noppa
       on toisen nopan päällä, tai se on vinossa (yläpinta ei vaakatasossa)
       ja nojaa seinään tai toiseen noppaan (needsNudge). Yksin vinossa
       olevaa noppaa odotetaan, vaikka se olisi hidas: fysiikka kaataa sen
       itse. Tönäisyjä annetaan niin monta kuin tarvitaan.
     - SLOW_AFTER_S:n jälkeen pysähtymiseksi riittää hidas liike, alle
       STUCK_V/STUCK_AV: seinää vasten väräjävä tai hiljaa valuva noppa ei
       pidä heittoa auki. Heiton päättyessä tällaisen nopan jäljellä oleva
       liike nollataan, jotta heittäjän ruudulla ei tapahdu mitään, mitä
       nauhoituksessa ei ole.

     Rajat STUCK_V/STUCK_AV ovat väljemmät kuin pysähtymisen: jumissa olevan
     nopan värinä on mitattuna 0,02–0,3. Tönäisy aloittaa SLOW_AFTER_S:n
     alusta (rollT). */
  const STUCK_NUDGE_S = 1, STUCK_V = 0.45, STUCK_AV = 0.6, SLOW_AFTER_S = 6.5;
  const REST_V = .12, REST_AV = .15;
  /* Heitto on asettunut, kun mikään vapaa noppa ei ole liikkunut tähän aikaan. */
  const SETTLE_REST_S = 25/60;
  const REST_Y = HALF + 0.06;
  /* Noppa ei makaa suorassa lattialla: heitto ei voi päättyä. */
  function isStuckPose(d) {
    return topFace(d.mesh).dot < .98 || d.body.position.y > REST_Y;
  }
  /* Toisen nopan päällä: keskipiste on lepokorkeuden yläpuolella ja noppa
     koskee toiseen noppaan. Yksin särmällään olevan nopan keskipiste on myös
     korkealla, mutta se ei koske mihinkään. */
  function isOnDie(d) {
    return d.body.position.y > REST_Y && touchesDie(d);
  }
  function needsNudge(d) {
    return isOnDie(d) || (topFace(d.mesh).dot < .98 && touchesSomething(d));
  }
  /* Kosketus mitataan nopan pinnan pisteistä (kulmat ja särmien pisteet):
     piste on seinän tasossa tai toisen nopan sisällä TOUCH_EPS:n tarkkuudella.
     Mittaus on geometrinen eikä fysiikan kosketuslistasta, joten se toimii
     myös nukkuvalle kappaleelle. */
  const TOUCH_EPS = 0.07;
  const TOUCH_PTS = (function () {
    const pts = [], s = [-1, 1];
    s.forEach(x => s.forEach(y => s.forEach(z => pts.push(new CANNON.Vec3(x*HALF, y*HALF, z*HALF)))));
    [-.25, 0, .25].forEach(t => s.forEach(a => s.forEach(b => {
      pts.push(new CANNON.Vec3(t*DIE, a*HALF, b*HALF), new CANNON.Vec3(a*HALF, t*DIE, b*HALF), new CANNON.Vec3(a*HALF, b*HALF, t*DIE));
    })));
    return pts;
  })();
  function touchPts(d) {
    return TOUCH_PTS.map(l => { const w = d.body.quaternion.vmult(l); w.vadd(d.body.position, w); return w; });
  }
  function insideDie(o, w) {
    const l = o.body.quaternion.conjugate().vmult(w.vsub(o.body.position));
    const m = HALF + TOUCH_EPS;
    return Math.abs(l.x) <= m && Math.abs(l.y) <= m && Math.abs(l.z) <= m;
  }
  function touchesWall(d) {
    return touchPts(d).some(w => Math.abs(w.x) >= TRAY_W/2 - TOUCH_EPS || Math.abs(w.z) >= TRAY_D/2 - TOUCH_EPS);
  }
  function touchesDie(d) {
    const mine = touchPts(d);
    return activeDice().some(o => {
      if (o === d) return false;
      if (o.body.position.distanceTo(d.body.position) > DIE*1.75 + TOUCH_EPS) return false;
      return mine.some(w => insideDie(o, w)) || touchPts(o).some(w => insideDie(d, w));
    });
  }
  function touchesSomething(d) {
    return touchesWall(d) || touchesDie(d);
  }

  function checkSettle(dt) {
    if(!rolling) return;
    const free = activeDice().filter(d=>!d.held);
    rollT += dt;
    const slowOk = rollT > SLOW_AFTER_S;
    const limV = slowOk ? STUCK_V : REST_V, limAV = slowOk ? STUCK_AV : REST_AV;
    const moving = free.some(d=>
      d.body.velocity.length()>limV || d.body.angularVelocity.length()>limAV
    );
    settleT = moving ? 0 : settleT + dt;
    free.forEach(d=>{
      const slow = d.body.velocity.length()<STUCK_V && d.body.angularVelocity.length()<STUCK_AV;
      d.stuckT = slow && isStuckPose(d) && needsNudge(d) ? (d.stuckT||0)+dt : 0;
    });
    const stuck = free.filter(d=>d.stuckT>=STUCK_NUDGE_S);
    if(stuck.length){
      nudgeStuck(stuck);
      return;
    }
    if(settleT<SETTLE_REST_S) return;
    const bad = free.filter(isStuckPose);
    if(bad.length){
      const push = bad.filter(needsNudge);
      if(push.length) nudgeStuck(push);
      return;
    }
    rolling=false; settled=true;
    free.forEach(d=>{ d.body.velocity.setZero(); d.body.angularVelocity.setZero(); });
    activeDice().forEach(d=>{ d.value = topFace(d.mesh).val; });
    diceValues = activeDice().map(d=>d.value);
    let trajectory = null;
    if (recording) {
      captureFrame(performance.now() - recStart); // viimeinen kehys tarkasti pysähtymishetkellä
      trajectory = recFrames;
      recording = false; recFrames = [];
    }
    if(settleCb) settleCb(diceValues.slice(), trajectory);
  }

  function nudgeStuck(bad) {
    rollT=0;
    /* Jumiutuneen (pinossa/vinossa levänneen) nopan korjausheilautus —
       vaakasuora "tönäisy" on n. 10x aiempaa vahvempi (aiempi versio oli
       liian heikko näyttämään tarkoitukselliselta) PLUS sama maksimikierre
       kuin täydellä ladatulla heitolla (randSpin MAX_THROW_POWER:lla, ks.
       releaseCharge/throwDice) sen sijaan että noppa vain pomppaisi ilman
       kunnon pyörimistä — näyttää siltä että noppa oikeasti heitetään
       uudelleen, ei että sitä vain nykäistään.
       PYSTYSUORA nopeus: tavoite on että noppa hyppää n. 3-4x OMAN
       särmänsä (DIE) korkeudelle ilmaan — ei mielivaltainen kerroin vaan
       laskettu suoraan tästä tavoitekorkeudesta putoamisliikkeen kaavalla
       v=√(2·g·h) (g=GRAVITY_Y, sama kuin world.gravity). Kokeiltiin ensin
       suoraa 10x-kerrointa pystynopeuteenkin, mutta se lensi mitattuna
       ~28 yksikköä pöydän yläpuolelle asti eli reilusti kameran
       (CAM_POS.y=11.5) yläpuolelle — näytti rikkinäiseltä "avaruuteen
       ampumiselta", ei tönäisyltä. */
    bad.forEach(d=>{
      d.body.wakeUp();
      d.stuckT = 0;
      const onTop=isOnDie(d);
      const h=(onTop?3:1.8)*10;
      const hopHeight = DIE * (3 + Math.random()); // 3x-4x nopan särmän pituus
      const up = Math.sqrt(2 * GRAVITY_Y * hopHeight);
      let kx, kz;
      if(onTop){
        const ang=Math.random()*Math.PI*2;
        kx=Math.cos(ang)*h; kz=Math.sin(ang)*h;
      } else {
        const px=d.body.position.x, pz=d.body.position.z;
        const len=Math.sqrt(px*px+pz*pz)||1;
        kx=(-px/len + (Math.random()-.5)*.5)*h;
        kz=(-pz/len + (Math.random()-.5)*.5)*h;
      }
      d.body.applyImpulse(new CANNON.Vec3(kx, up, kz), d.body.position);
      randSpin(d.body, MAX_THROW_POWER);
      d.stuckT = 0;
      if(onTop) clack(4);
    });
    settleT=0;
  }

  /* ---------- Toisto (muut asiakkaat kuin heittäjä) ----------
     Ei omaa fysiikkaa lainkaan tälle heitolle — nopat asetetaan suoraan
     nauhoitetuista kehyksistä (interpoloiden niiden välillä) niin että
     kaikki huoneessa näkevät saman tumpun, ei vain saman lopputuloksen.

     heldMask otetaan kiinteäksi TALTEEN toiston alkaessa eikä siihen
     kosketa enää toiston aikana, VAIKKA d.held-lippu muuttuisi kesken
     toiston (pelaaja merkitsee jonkin nopan pidettäväksi SEURAAVAA
     heittoa varten heti nähtyään tuloksen, ennen kuin muiden ruudulla
     ehtii edes näkyä koko tumppu). Ilman tätä pysyvää tilannekuvaa
     pito-tapahtuma kesken toiston jäädyttäisi kyseisen nopan väärään
     kohtaan tumppua eikä se koskaan saisi oikeaa silmälukua — se oli
     aiemman "jäi jumiin" -vian juurisyy. Live d.held-lippua käytetään
     silti LOPULLISEN fysiikkatilan (STATIC/DYNAMIC) asettamiseen kun
     toisto päättyy, jotta mahdollinen kesken toiston tullut pito
     tulee oikein voimaan heti toiston valmistuttua. */
  function playTrajectory(trajectory, values, streamId) {
    /* Striimattu toisto on jo käynnissä tälle heitolle: lopullinen nauhoitus
       korvaa kertyneet kehykset (samat kehykset, vähintään yhtä monta), ja
       toisto saa päättyä kun se ehtii loppuun. Palvelimen harventama
       nauhoitus (server/roll-memory.js, thinFrames) on striimiä lyhyempi:
       silloin striimin perään otetaan sen jälkeiset kehykset, jotta toisto
       päättyy noppien loppuasentoon. Vanha palvelin ei välitä streamId:tä,
       joten sen puuttuessa käynnissä oleva striimi on tämä. */
    if (playback && playback.live && (streamId === undefined || streamId === playback.streamId)) {
      if (Array.isArray(trajectory) && trajectory.length >= playback.frames.length) playback.frames = trajectory;
      else if (Array.isArray(trajectory) && trajectory.length) {
        const lastT = playback.frames[playback.frames.length - 1].t;
        playback.frames.push(...trajectory.filter(f => f.t > lastT));
      }
      playback.diceValues = values.slice();
      playback.live = false;
      return;
    }
    if (!Array.isArray(trajectory) || !trajectory.length) {
      /* ei nauhoitusta saatavilla (esim. myöhässä liittynyt pelaaja) —
         näytä lopputulos suoraan ilman animaatiota */
      activeDice().forEach((d, i) => {
        if (d.held || values[i] === undefined) return;
        forceFaceUp(d, values[i]);
        d.value = values[i];
      });
      diceValues = activeDice().map(d => d.value);
      rolling = false; settled = true;
      if (settleCb) settleCb(diceValues.slice());
      return;
    }
    rolling = true; settled = false;
    const heldMask = activeDice().map(d => d.held);
    beginPlayback({ frames: trajectory, startTime: performance.now(), diceValues: values.slice(), heldMask, live: false });
  }
  function beginPlayback(pb) {
    /* Lähtöasennot keskeytyvän toiston varalle. Toisen kesken jääneen
       striimin perään alkava toisto perii sen lähtöasennot. */
    pb.poses = playback && playback.live ? playback.poses : savePoses();
    playback = pb;
    activeDice().forEach((d, idx) => {
      if (pb.heldMask[idx]) return;
      d.body.type = CANNON.Body.KINEMATIC;
      d.body.velocity.setZero(); d.body.angularVelocity.setZero();
      d.body.wakeUp();
    });
  }

  /* Heiton aikana saapuva pala kehyksiä: `from` on palan ensimmäisen kehyksen
     järjestysnumero heitossa. from 0 aloittaa uuden toiston; saman heiton
     (streamId) myöhemmät palat jatkavat, ja päällekkäiset kehykset (heittäjä
     lähettää kaiken alusta sivun päivityksen jälkeen) ohitetaan. Aukon jälkeen
     tuleva pala hylätään — lopullinen nauhoitus (playTrajectory) korjaa. */
  function streamFrames(streamId, from, frames) {
    if (!Array.isArray(frames) || !frames.length || !Number.isInteger(from) || from < 0) return;
    if (playback && playback.live && playback.streamId === streamId) {
      const have = playback.frames.length;
      if (from > have) return;
      const tail = frames.slice(have - from);
      if (tail.length) playback.frames.push(...tail);
      playback.lastChunkAt = performance.now();
      return;
    }
    if (from !== 0) return;
    /* Edellisen heiton toisto voi olla vielä kesken, kun heittäjä jo heittää
       uudestaan (katsoja on ~0,7 s jäljessä): se päätetään lopputulokseensa. */
    if (playback && !playback.live) finishPlayback(playback.diceValues);
    rolling = true; settled = false;
    beginPlayback({
      frames: frames.slice(), startTime: null, diceValues: null,
      heldMask: activeDice().map(d => d.held), live: true, streamId,
      lastChunkAt: performance.now(),
    });
  }

  /* Heittäjä perui latauksen: nopat palaavat siihen, mistä ne nousivat. */
  function cancelStream(streamId) {
    if (!playback || !playback.live || playback.streamId !== streamId) return;
    finishPlayback(null);
  }

  /* Nauhoituksen kohta hetkellä elapsed (ms): ympäröivät kehykset ja
     osuus niiden välillä. Nauhoituksen jälkeen viimeinen kehys. */
  function frameAt(frames, elapsed) {
    let i = 0;
    while (i < frames.length - 1 && frames[i + 1].t <= elapsed) i++;
    const fa = frames[i], fb = frames[Math.min(i + 1, frames.length - 1)];
    const span = fb.t - fa.t;
    const frac = span > 0 ? Math.min(1, Math.max(0, (elapsed - fa.t) / span)) : 1;
    return { i, fa, fb, frac };
  }
  /* Nopan asento kahden kehyksen välissä; pos ja quat ovat three.js:n tai
     cannon.js:n olioita (kummallakin set). */
  const lerpA = new THREE.Quaternion(), lerpB = new THREE.Quaternion();
  function lerpPose(a, b, frac, pos, quat) {
    pos.set(
      a.p[0] + (b.p[0] - a.p[0]) * frac,
      a.p[1] + (b.p[1] - a.p[1]) * frac,
      a.p[2] + (b.p[2] - a.p[2]) * frac
    );
    lerpA.set(a.q[0], a.q[1], a.q[2], a.q[3]);
    lerpB.set(b.q[0], b.q[1], b.q[2], b.q[3]);
    lerpA.slerp(lerpB, frac);
    quat.set(lerpA.x, lerpA.y, lerpA.z, lerpA.w);
  }

  function updatePlayback() {
    if (!playback) return;
    const now = performance.now();
    const frames = playback.frames;
    const lastT = frames[frames.length - 1].t;
    if (playback.live && now - playback.lastChunkAt > STREAM_STALL_MS) {
      finishPlayback(null);
      if (streamStallCb) streamStallCb();
      return;
    }
    if (playback.startTime === null) {
      if (playback.live && lastT < STREAM_LEAD_MS) return;
      playback.startTime = now;
    }
    let elapsed = now - playback.startTime;
    if (playback.live && elapsed > lastT) {
      /* Puskuri loppui: kello odottaa, jottei seuraava pala hyppää eteenpäin. */
      playback.startTime += elapsed - lastT;
      elapsed = lastT;
    }
    const { i, fa, fb, frac } = frameAt(frames, elapsed);
    /* Äänet: kehyksen `s` kantaa sitä edeltäneen välin kolahdukset, joten
       seuraavan kehyksen äänet otetaan jonoon heti kun kehys on saatavilla
       ja soitetaan, kun toiston kello ohittaa niiden hetken. */
    const upTo = Math.min(i + 1, frames.length - 1);
    for (let k = playback.soundFrame || 0; k <= upTo; k++) {
      if (Array.isArray(frames[k].s)) (playback.sounds = playback.sounds || []).push(...frames[k].s.slice(0, 8));
    }
    playback.soundFrame = upTo + 1;
    while (playback.sounds && playback.sounds.length && playback.sounds[0][0] <= elapsed) {
      const snd = playback.sounds.shift();
      if (window.UI && Number.isFinite(snd[1])) window.UI.clack(snd[1]);
    }
    activeDice().forEach((d, idx) => {
      /* HUOM: myös ennen tätä heittoa pidetyt (heldMask[idx]===true) nopat
         animoidaan nauhoituksesta — jos heittäjällä oli "lukitut nopat
         reunalle" (parkHeld) päällä, ne liikkuivat heiton alkaessa reunaan,
         ja se liike ON osa nauhoitettua tumppua (captureFrame tallentaa
         KAIKKI aktiiviset nopat joka näytteellä, ei vain heitettäviä).
         Aiemmin tämä ohitettiin täysin, jolloin muiden ruuduilla lukitut
         nopat jäivät paikoilleen ja menivät päällekkäin uuden heiton kanssa. */
      const a = fa.dice[idx], b = fb.dice[idx];
      if (!a || !b) return;
      lerpPose(a, b, frac, d.body.position, d.body.quaternion);
      d.mesh.position.copy(d.body.position);
      d.mesh.quaternion.copy(d.body.quaternion);
    });
    if (!playback.live && elapsed >= lastT) finishPlayback(playback.diceValues);
  }

  /* Toiston loppu: nopat nauhoituksen loppuasentoon. finalValues null =
     striimi katkesi tai lataus peruttiin ennen lopputulosta: nopat palaavat
     lähtöasentoihinsa, ja katkoksen jälkeen onStreamStall-kuuntelija asettaa
     ne vielä palvelimen tilaan. Jos heitto vielä valmistuu, se toistetaan alusta. */
  function finishPlayback(finalValues) {
    const heldMask = playback.heldMask, poses = playback.poses;
    const last = playback.frames[playback.frames.length - 1];
    activeDice().forEach((d, idx) => {
      const end = last && last.dice[idx];
      if (!finalValues) restorePose(d, poses[idx]);
      else if (end) { d.body.position.set(...end.p); d.body.quaternion.set(...end.q); }
      if (!heldMask[idx] && finalValues) d.value = finalValues[idx] !== undefined ? finalValues[idx] : d.value;
      /* lopullinen fysiikkatila LIVE d.held-lipun mukaan — voi olla eri
         kuin heldMask[idx] jos pelaaja piti tämän nopan kesken toiston */
      if (d.held) {
        holdInPlace(d);
        d.body.type = CANNON.Body.STATIC; d.body.mass = 0; d.body.updateMassProperties();
      } else {
        d.body.type = CANNON.Body.DYNAMIC; d.body.mass = 1; d.body.updateMassProperties();
        d.body.velocity.setZero(); d.body.angularVelocity.setZero();
      }
    });
    diceValues = activeDice().map(d => d.value);
    rolling = false; settled = true;
    playback = null;
    if (settleCb) settleCb(diceValues.slice());
  }

  function shakeCamera(a) { if(REDUCED) return; shakeAmp=a*.02; shakeT=.6; }

  /* ---------- Kameran etäisyys ----------
     Kamera katsoo aina samasta suunnasta (CAM_POS → CAM_TARGET); vain
     etäisyys muuttuu. Kaksi vaatimusta, kumpikin laskettu kameran
     koordinaatistossa (syvyys katselusuuntaan, sivu ja pysty sitä vastaan):
     piste näkyy, kun |sivu| ≤ syvyys·tanH ja |pysty| ≤ syvyys·tanV, ja
     kameran siirto taaksepäin kasvattaa vain syvyyttä.

     1) Pöytä mahtuu ruutuun: perusetäisyys on vähintään CAM_POS:n etäisyys
        ja niin paljon enemmän kuin kapea ruutu vaatii (fitDistance).
     2) Noppia seurataan: kamera vetäytyy, jotta jokainen noppa pysyisi
        ruudussa ja vähintään MIN_DIE_DIST päässä kamerasta — korkealle
        lentävä noppa tulee kohti kameraa. Liike on vaimennettu ja rajattu
        (followExtra). */
  const CAM_TARGET = new THREE.Vector3(0, 0, .4);
  const CAM_FWD = CAM_TARGET.clone().sub(CAM_POS).normalize();
  const CAM_RIGHT = new THREE.Vector3().crossVectors(CAM_FWD, new THREE.Vector3(0, 1, 0)).normalize();
  const CAM_UP = new THREE.Vector3().crossVectors(CAM_RIGHT, CAM_FWD);
  const CAM_DIST = CAM_POS.distanceTo(CAM_TARGET);
  const FIT_MARGIN = .96;      /* osuus ruudun puolikkaasta, jonka sisään kohde mahtuu */
  const DIE_PAD = DIE * .9;    /* nopan säde kulmasta kulmaan, pyöristettynä ylös */
  const MIN_DIE_DIST = 6.5;    /* lähimmillään noppa kamerasta */
  let baseDist = CAM_DIST, followDist = 0;
  const camTmp = new THREE.Vector3();

  /* Pienin etäisyys CAM_TARGETista, jolta piste p (säde pad) näkyy ja on
     vähintään minDist päässä kamerasta. */
  function distanceFor(p, pad, minDist, cam) {
    camTmp.copy(p).sub(CAM_TARGET);
    const along = camTmp.dot(CAM_FWD), x = Math.abs(camTmp.dot(CAM_RIGHT)) + pad, y = Math.abs(camTmp.dot(CAM_UP)) + pad;
    const tanV = Math.tan(cam.fov * Math.PI / 360) * FIT_MARGIN, tanH = tanV * cam.aspect;
    const side = x - pad, lift = y - pad;
    const near = minDist > 0 ? Math.sqrt(Math.max(0, minDist * minDist - side * side - lift * lift)) : 0;
    return Math.max(x / tanH, y / tanV, near) - along;
  }

  /* Pöydän sisälaidat (pelialueen kulmat pöydän ja kehyksen yläreunan tasolla).
     Kehyksen ulkoreuna saa rajautua pois: kapealla ruudulla sen mahduttaminen
     vei kameran turhan kauas ja pöytä jäi pieneksi. */
  const TRAY_CORNERS = [];
  [0, WALL_H].forEach(y => [-1, 1].forEach(sx => [-1, 1].forEach(sz =>
    TRAY_CORNERS.push(new THREE.Vector3(sx * (TRAY_W / 2), y, sz * (TRAY_D / 2))))));
  function fitDistance(cam) {
    return Math.max(CAM_DIST, ...TRAY_CORNERS.map(c => distanceFor(c, 0, 0, cam)));
  }

  /* Noppien vaatima lisäetäisyys. Kamera nousee pehmeästi ja enintään
     FOLLOW_MAX-kertaiseksi perusetäisyydestä, joten hyvin korkealle lentävä
     noppa käy hetken ruudun ulkopuolella. Alas kamera laskeutuu hitaasti
     omaa tahtiaan eikä nopan mukana. */
  const FOLLOW_MAX = 2, FOLLOW_RISE = 4, FOLLOW_FALL = .6;
  function followStep(meshes, base, cur, cam, dt) {
    let need = 0;
    meshes.forEach(m => {
      /* Pelialueella laitojen korkeuden alapuolella oleva noppa näkyy jo
         perusetäisyydeltä (fitDistance), joten se ei vedä kameraa kauemmas. */
      const p = m.position;
      if (Math.abs(p.x) <= TRAY_W / 2 && Math.abs(p.z) <= TRAY_D / 2 && p.y + HALF <= WALL_H) return;
      need = Math.max(need, distanceFor(p, DIE_PAD, MIN_DIE_DIST, cam) - base);
    });
    need = Math.min(need, base * (FOLLOW_MAX - 1));
    cur += (need - cur) * Math.min(1, dt * (need > cur ? FOLLOW_RISE : FOLLOW_FALL));
    return cur < .001 ? 0 : cur;
  }
  function followExtra(dt) {
    followDist = followStep(activeDice().map(d => d.mesh), baseDist, followDist, camera, dt);
    return followDist;
  }

  function loop(now) {
    requestAnimationFrame(loop);
    watchContext(performance.now());
    const dt=Math.min((now-last)/1000,.05); last=now;
    /* Toiston aikana nopat liikkuvat suoraan tallennetuista kehyksistä
       (KINEMATIC-rungot, ei voimia) — world.step ei tee siinä mitään
       hyödyllistä. Kun ei ole oma vuoro eikä toistoa käynnissä, nopat
       lepäävät paikallaan eikä simulaatiota tarvita ollenkaan. */
    if (physicsActive && !playback) world.step(1/60, dt, 4);
    if(charging && releasePending && chargeT >= MIN_CHARGE_S) {
      releaseCharge(releasePending.record);
      if (autoReleaseCb) autoReleaseCb();
    }
    if(charging){
      chargeT+=dt;
      const t=now/1000;
      const spinSpeed=Math.min(5+chargeT*7, 18);
      dice.forEach(d=>{
        if(!d.hover) return;
        const b=d.body, hv=d.hover;
        b.position.set(
          hv.ax + Math.sin(t*5.1+hv.p1)*.32,
          hv.ay + Math.sin(t*7.3+hv.p2)*.24,
          hv.az + Math.cos(t*4.4+hv.p1)*.3
        );
        const axis=new CANNON.Vec3(hv.sx,hv.sy,hv.sz);
        axis.normalize();
        const dq=new CANNON.Quaternion();
        dq.setFromAxisAngle(axis, spinSpeed*dt);
        b.quaternion = dq.mult(b.quaternion);
      });
    }
    dice.forEach(d=>{
      if(d.held && d.parkTarget){
        const b=d.body, t=d.parkTarget, k=Math.min(1, dt*7);
        b.position.x+=(t.x-b.position.x)*k;
        b.position.y+=(t.y-b.position.y)*k;
        b.position.z+=(t.z-b.position.z)*k;
        const q=new THREE.Quaternion().copy(b.quaternion).slerp(t.q, k);
        b.quaternion.set(q.x,q.y,q.z,q.w);
      }
      d.mesh.position.copy(d.body.position);
      d.mesh.quaternion.copy(d.body.quaternion);
      d.ring.visible=d.held;
      if(d.held){ d.ring.position.set(d.body.position.x,.03,d.body.position.z);
        d.ring.rotation.z+=dt*1.5; }
    });
    if (recording) {
      recAccum += dt;
      const interval = recordInterval(recFrames.length);
      if (recAccum >= interval) {
        recAccum -= interval;
        captureFrame(performance.now() - recStart);
      }
    }
    if (playback) updatePlayback(); else checkSettle(dt);
    camera.position.copy(CAM_TARGET).addScaledVector(CAM_FWD, -(baseDist + followExtra(dt)));
    if(shakeT>0){
      shakeT-=dt;
      camera.position.x+=(Math.random()-.5)*shakeAmp*shakeT*20;
      camera.position.y+=(Math.random()-.5)*shakeAmp*shakeT*20;
      camera.position.z+=(Math.random()-.5)*shakeAmp*shakeT*20;
    }
    camera.lookAt(CAM_TARGET);
    if(window.UI) window.UI.drawFx();
    renderer.render(scene,camera);
  }

  /* ---------- Uusinnan näkymä ----------
     Oma piirtäjä, kohtaus ja kamera säiliöön el: sama pöytä ja samat nopat
     kuin pelissä, mutta ilman fysiikkaa. Nopat asetetaan nauhoituksesta
     (pose), ja kamera sovittaa pöydän ja seuraa noppia kuten pelin näkymä. */
  function createView(el) {
    const r = new THREE.WebGLRenderer({antialias:true, alpha:true});
    r.setPixelRatio(Math.min(devicePixelRatio,2));
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(r.domElement);
    const built = buildScene();
    const cam = new THREE.PerspectiveCamera(46, 1, .1, 100);
    let count = 0, base = CAM_DIST, follow = 0, w = 0, h = 0;
    const shown = () => built.meshes.slice(0, count).map(m => m.mesh);
    function setDice(n, color) {
      count = Math.max(0, Math.min(n, MAX_DICE));
      built.meshes.forEach((m, i) => {
        m.mesh.visible = i < count;
        m.mesh.material.forEach(mat => mat.color.set(color || '#ffffff'));
      });
    }
    function pose(frames, elapsed) {
      const { fa, fb, frac } = frameAt(frames, elapsed);
      built.meshes.slice(0, count).forEach((m, idx) => {
        const a = fa.dice[idx], b = fb.dice[idx];
        if (a && b) lerpPose(a, b, frac, m.mesh.position, m.mesh.quaternion);
      });
    }
    function resize() {
      const cw = r.domElement.clientWidth, ch = r.domElement.clientHeight;
      if (!cw || !ch || (cw === w && ch === h)) return;
      w = cw; h = ch;
      r.setSize(w, h, false);
      cam.aspect = w / h; cam.updateProjectionMatrix();
      base = fitDistance(cam);
    }
    function render(dt) {
      resize();
      follow = followStep(shown(), base, follow, cam, dt);
      cam.position.copy(CAM_TARGET).addScaledVector(CAM_FWD, -(base + follow));
      cam.lookAt(CAM_TARGET);
      r.render(built.scene, cam);
    }
    function dispose() {
      built.scene.traverse(o => {
        if (o.geometry) o.geometry.dispose();
        (Array.isArray(o.material) ? o.material : o.material ? [o.material] : []).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); });
      });
      r.dispose();
      if (r.forceContextLoss) r.forceContextLoss();
      r.domElement.remove();
    }
    return { setDice, pose, render, dispose };
  }

  let appliedW = 0, appliedH = 0;
  function resize(force) {
    /* wrap/renderer voivat olla alustamattomia jos init() ei ole vielä
       ajettu (esim. huoneen odotusnäkymä ennen pelin alkua) — ei tehdä
       mitään silloin sen sijaan että kaadutaan. Myös suojaa tilannetta
       jossa säiliö on juuri nyt display:none (esim. uudelleenliittymisen
       aikana ennen kuin näkymä on vaihdettu näkyväksi) — koko klassinen
       "canvas tyhjä kunnes ikkunaa koon muuttaa" -bugi johtuu siitä että
       renderer alustetaan nollakokoiseksi eikä kukaan pakota uutta mittausta
       kun säiliö lopulta tulee näkyviin; siksi mp-main.js kutsuu tätä
       eksplisiittisesti heti kun huonenäkymä näytetään uudelleenliittymisen
       jälkeen sen sijaan että luotettaisiin pelkkään window-resize-tapahtumaan. */
    if (!wrap || !renderer) return;
    /* Kanvaksen koko tulee tyylistä (koko säiliö, tai osa siitä kun
       uusinnan soitin on telakoitu viereen), piirtopuskuri seuraa sitä. */
    const w=renderer.domElement.clientWidth, h=renderer.domElement.clientHeight;
    if (!w || !h) return;
    if (!force && w === appliedW && h === appliedH) return;
    appliedW = w; appliedH = h;
    renderer.setSize(w,h,false);
    camera.aspect=w/h; camera.updateProjectionMatrix();
    baseDist = fitDistance(camera);
    if(fxC){ fxC.width=wrap.clientWidth; fxC.height=wrap.clientHeight; }
  }

  return {
    init, configure, setActiveDiceCount, applyColor, resetHeld,
    getHeld, setHeld, toggleHeld, hitTestDie, nudgeAt, isNudgeAvailable,
    getValues, isRolling, isSettled, isCharging, onSettle, restoreDisplay, resumeFrom, stopRoll, onRecordTick,
    throwDice, startCharge, releaseCharge, cancelCharge, onAutoRelease, setParkGroups,
    playTrajectory, streamFrames, cancelStream, isStreaming, onStreamStall, setPhysicsActive, lockResting, heldMask,
    shakeCamera, resize, createView,
  };
})();
