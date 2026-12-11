"use strict";
/* ============================================================
   holdem-main.js — Texas hold'em -sivun näkymät ja kytkennät:
   kirjautuminen → aula → pöytä. Tunnukset, huoneet, katsojat ja isännän
   toiminnot ovat samat kuin jatsissa (MpApi, palvelimen room:*-tapahtumat,
   MpUI.dialog ja MpUI.renderPeople); pelin toiminto on poker:act.

   Pöytä piirretään tilamuutoksista: edellinen piirretty tila (shown) ja
   uusi tila vertaillaan, ja ero muutetaan Cards3D:n animaatioiksi
   (jako, panos, luovutus, pöytäkortit, näyttö, potin jako). Jos ero ei
   selity yhdellä toiminnolla (uudelleenliittyminen, katkos), pöytä
   asetetaan suoraan tilaan.

   SAMAN LAITTEEN PELAAJAT: kun laitteella on pöydässä useampi paikka
   (vieraat), sen kortit jaetaan kuva alaspäin ja napautus kääntää ne
   näkyviin ja takaisin. Kortit kääntyvät piiloon myös, kun paikka toimii,
   jotta laitteen voi antaa seuraavalle.

   TULOSTAULU: palvelin kirjoittaa voittajan rivin tauluun `voitot`
   (server/leaderboard.js); sivu lukee sen portaalin pluginilla.
   ============================================================ */
(function () {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => window.UI.esc(String(s));
  const api = window.MpApi;
  const C3 = window.Cards3D;
  const TURN_MS = 60 * 1000; // palvelimen vuoron aikaraja (server/index.js)

  let socket = null;
  let me = null;
  let roomId = null;
  let state = null;     // viimeisin tila palvelimelta
  let shown = null;     // tila, johon pöydän animaatiot on jonotettu
  let clockOffset = 0;  // palvelimen kello − oma kello
  let seatsKey = '';
  let tableReady = false;
  let announced = null; // päättynyt peli, jonka tulokset on jo näytetty
  let prevDoubles = null; // blindien tuplaukset viimeksi nähdyssä tilassa
  const peekOpen = new Set(); // saman laitteen paikat, joiden kortit ovat nyt näkyvissä
  const seatEls = new Map();
  let potEl = null;
  const handNameEls = [];

  function showView(v) {
    $('authView').style.display = v === 'auth' ? 'flex' : 'none';
    $('lobbyView').style.display = v === 'lobby' ? 'flex' : 'none';
    $('roomView').style.display = v === 'room' ? 'flex' : 'none';
    if (v === 'room' && tableReady) C3.resize(true);
  }

  /* ---------- Kirjautuminen ---------- */
  async function boot() {
    try {
      const r = await api.me();
      if (r && r.user) return enterLobby(r.user);
    } catch (e) { /* ei istuntoa */ }
    showView('auth');
  }
  async function signIn(register) {
    const u = $('authUsername').value.trim(), p = $('authPassword').value;
    $('authError').textContent = '';
    try {
      const r = register ? await api.register(u, p) : await api.login(u, p);
      enterLobby(r.user);
    } catch (e) { $('authError').textContent = e.message; }
  }
  $('loginBtn').addEventListener('click', () => signIn(false));
  $('registerBtn').addEventListener('click', () => signIn(true));
  $('authPassword').addEventListener('keydown', (e) => { if (e.key === 'Enter') signIn(false); });
  $('logoutBtn').addEventListener('click', async () => {
    if (socket) { socket.disconnect(); socket = null; }
    try { await api.logout(); } catch (e) {}
    me = null;
    showView('auth');
  });

  function enterLobby(user) {
    me = user;
    $('lobbyUsername').textContent = user.username;
    if (!socket) connect();
    showView('lobby');
  }

  /* ---------- Yhteys ---------- */
  function connect() {
    const opts = { auth: { game: 'holdem' } };
    if (api.base) opts.auth.token = api.token();
    socket = api.base ? io(api.base, opts) : io(opts);
    socket.on('lobby:update', renderLobby);
    socket.on('room:state', (st) => onState(st));
    socket.on('room:rejoin', (st) => { roomId = st.id; enterRoom(); onState(st, true); });
    socket.on('room:deleted', () => toLobby('Isäntä poisti pöydän.'));
    socket.on('room:blocked', () => toLobby('Isäntä esti sinut tästä pöydästä.'));
    socket.on('room:notice', ({ message } = {}) => window.MpUI.dialog({ title: 'Ilmoitus', text: message }));
    socket.on('connect_error', (e) => {
      if (e.message === 'AUTH_REQUIRED') {
        api.clearToken();
        socket.disconnect(); socket = null;
        $('authError').textContent = 'Istunto vanhentui — kirjaudu uudelleen.';
        showView('auth');
      }
    });
  }
  function emit(ev, payload) {
    return new Promise((resolve) => {
      if (!socket) return resolve({ ok: false, error: 'Ei yhteyttä.' });
      socket.emit(ev, Object.assign({ roomId }, payload), (res) => resolve(res || { ok: false }));
    });
  }
  function fail(res) { if (res && !res.ok && res.error) window.MpUI.dialog({ title: 'Ei onnistunut', text: res.error }); }

  /* ---------- Aula ---------- */
  function configText(c) {
    if (!c) return '';
    const sb = c.sb || 10;
    return `pino ${c.stack} · blindit ${sb}/${sb * 2}, ${c.levelHands ? `nousevat ${c.levelHands} käden välein` : 'eivät nouse'}`;
  }
  function renderLobby(rooms) {
    const el = $('roomList');
    el.innerHTML = '';
    if (!rooms.length) { el.innerHTML = '<div class="mpEmpty">Ei pöytiä — luo ensimmäinen.</div>'; return; }
    rooms.forEach((r) => {
      const row = document.createElement('div');
      row.className = 'mpRoomRow';
      const mine = me && r.playerIds.includes(me.id);
      const status = r.status === 'open' ? 'odottaa' : r.status === 'playing' ? 'käynnissä' : 'päättynyt';
      row.innerHTML = `<div><div class="name">${esc(r.name)}</div>
        <div class="meta">${r.playerCount}/${r.maxPlayers} · ${status} · ${esc(r.hostUsername)} · ${configText(r.config)}</div></div>`;
      const btn = document.createElement('button');
      const canSit = r.status === 'open' && !r.played && r.playerCount < r.maxPlayers;
      btn.textContent = mine ? 'Jatka' : canSit ? 'Istu' : 'Katso';
      btn.addEventListener('click', async () => {
        $('lobbyError').textContent = '';
        roomId = r.id;
        if (mine || canSit) {
          const res = await emit('room:join', {});
          if (!res.ok) { roomId = null; $('lobbyError').textContent = res.error; return; }
          enterRoom();
        } else {
          const res = await emit('room:watch', {});
          if (!res.ok) { roomId = null; $('lobbyError').textContent = res.error; return; }
          enterRoom();
          onState(res.state, true);
        }
      });
      row.appendChild(btn);
      el.appendChild(row);
    });
  }
  $('createRoomBtn').addEventListener('click', async () => {
    $('lobbyError').textContent = '';
    roomId = null;
    const res = await new Promise((resolve) => socket.emit('room:create', {
      name: $('roomNameInput').value.trim() || `${me.username}n pöytä`,
      maxPlayers: +$('roomMaxInput').value,
      config: { stack: +$('stackInput').value, sb: +$('sbInput').value, levelHands: +$('levelInput').value },
    }, resolve));
    if (!res || !res.ok) { $('lobbyError').textContent = (res && res.error) || 'Pöydän luonti epäonnistui.'; return; }
    roomId = res.roomId;
    enterRoom();
  });

  /* ---------- Pöytä ---------- */
  function enterRoom() {
    showView('room');
    if (!tableReady) {
      C3.init($('tableWrap'));
      C3.onFrame(positionHud);
      /* Pöydän mitat muuttuivat: paikat siirtyivät, joten tila piirretään uudelleen. */
      C3.onRelayout(() => { if (shown && shown.hand && shown.status !== 'open') C3.reset(snapshot(shown)); });
      C3.onIdle(() => { maybeAnnounce(); if (state) renderActions(state); });
      tableReady = true;
    }
    C3.resize(true);
  }
  function toLobby(message) {
    roomId = null; state = null; shown = null; seatsKey = ''; prevDoubles = null;
    if (tableReady) C3.reset(null);
    clearHud();
    $('winnerOverlay').style.display = 'none';
    $('peopleOverlay').style.display = 'none';
    $('showRow').style.display = 'none';
    $('resultsRow').style.display = 'none';
    showView(me ? 'lobby' : 'auth');
    if (message) window.MpUI.dialog({ title: 'Pöytä suljettiin', text: message });
  }
  $('leaveRoomBtn').addEventListener('click', () => {
    const playing = state && state.status === 'playing' && state.players.some(p => p.userId === me.id && p.chips + p.committed > 0);
    const go = async () => { await emit('room:leave', {}); toLobby(); };
    if (!playing) return go();
    window.MpUI.dialog({
      title: 'Poistu pöydästä?', text: 'Kesken pelin poistuminen luovuttaa kätesi ja pudottaa sinut turnauksesta.',
      okText: 'Poistu', danger: true, onOk: go,
    });
  });
  let soundOn = true;
  try { soundOn = localStorage.getItem('holdem.sound') !== '0'; } catch (e) {}
  const syncSound = () => { $('soundBtn').textContent = soundOn ? '🔊' : '🔇'; C3.setSound(soundOn); };
  $('soundBtn').addEventListener('click', () => {
    soundOn = !soundOn;
    try { localStorage.setItem('holdem.sound', soundOn ? '1' : '0'); } catch (e) {}
    syncSound();
  });
  syncSound();

  document.querySelectorAll('.fsToggle').forEach((b) => b.addEventListener('click', () => {
    const el = document.documentElement;
    if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else (el.requestFullscreen || el.webkitRequestFullscreen || (() => {})).call(el);
  }));
  if (!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen)) {
    document.querySelectorAll('.fsToggle').forEach((b) => { b.style.display = 'none'; });
  }

  const seatOf = (st, seatId) => st.players.find(p => p.seatId === seatId);
  const isMine = (p) => me && p.userId === me.id;
  function holeOf(st, seatId) { const p = seatOf(st, seatId); return p && p.hole ? p.hole : null; }
  /* Laitteen omat paikat tässä kädessä, kun niitä on useampi: niiden kortit
     ovat piilossa, kunnes niitä napautetaan. */
  function peekSeats(st) {
    const mine = st.players.filter(p => isMine(p) && p.dealt);
    return new Set(mine.length >= 2 ? mine.map(p => p.seatId) : []);
  }
  /* Kortit jotka pöytä näyttää kuvapuoli ylöspäin. */
  function visibleHole(st, seatId) {
    const p = seatOf(st, seatId);
    if (!p || !p.hole) return null;
    return p.shown || !peekSeats(st).has(seatId) ? p.hole : null;
  }

  function onState(st, force) {
    if (!st || st.game !== 'holdem') return;
    if (roomId && st.id !== roomId) return;
    roomId = st.id;
    if (st.serverNow) clockOffset = st.serverNow - Date.now();
    state = st;
    if (st.status !== 'finished') $('winnerOverlay').style.display = 'none';
    renderPreGame(st);
    if ($('peopleOverlay').style.display !== 'none') renderPeople();
    if (st.status === 'open' || !st.hand) {
      if (shown) { C3.reset(null); shown = null; }
      clearHud();
      renderActions(st);
      return;
    }
    const key = st.players.map(p => p.seatId + p.color).join('|') + '#' + viewerSeat(st);
    if (key !== seatsKey) {
      seatsKey = key;
      C3.setSeats(st.players.map(p => ({ seatId: p.seatId, color: p.color })), viewerSeat(st));
      buildHud(st);
      force = true;
    }
    animate(st, force);
    /* Isäntä tuplasi blindit: ilmoitus kaikille. */
    if (prevDoubles != null && st.blindDoubles > prevDoubles && st.nextBlinds) {
      banner(`Blindit tuplattiin`, `${st.hand.street === 'done' ? 'tästä jaosta' : 'seuraavasta kädestä'} ${st.nextBlinds.sb}/${st.nextBlinds.bb}`);
    }
    prevDoubles = st.blindDoubles;
    renderHud(st);
    renderActions(st);
    if (st.status === 'finished') maybeAnnounce();
    /* Tulostaulun rivi tulee palvelimelta pelin päätyttyä erikseen. */
    const entry = st.status === 'finished' ? winnerEntry(st) : null;
    if (entry && entry !== onState.lbShown && $('winnerOverlay').style.display !== 'none') {
      onState.lbShown = entry;
      renderBoard($('lbFinal'), (st.rankings || []).length, entry);
    }
  }

  /* Katsojan oma paikka: oma tili, muuten ensimmäinen pelaaja. */
  function viewerSeat(st) {
    const mine = st.players.find(p => isMine(p) && !p.guest) || st.players.find(isMine);
    return (mine || st.players[0] || {}).seatId;
  }

  /* ---------- Animaatiot tilaerosta ---------- */
  function snapshot(st) {
    const h = st.hand;
    const bets = st.players.reduce((s, p) => s + p.bet, 0);
    return {
      board: h.board,
      pot: h.street === 'done' ? 0 : Math.max(0, h.pot - bets),
      seats: st.players.map(p => ({ seatId: p.seatId, cards: p.dealt ? p.cards : 0, faces: visibleHole(st, p.seatId), up: h.street === 'done' && !!p.shown, folded: p.folded && !p.shown, bet: p.bet, chips: p.chips })),
    };
  }
  function animate(st, force) {
    const h = st.hand, s = shown && shown.hand;
    if (force || !s) { peekOpen.clear(); C3.reset(snapshot(st)); shown = st; return; }
    if (h.no === s.no) {
      if (h.street === 'done' && s.street === 'done') revealShown(shown, st);
      if (h.seq === s.seq) { shown = st; return; }
      if (h.seq - s.seq > 2 || h.seq < s.seq) { C3.reset(snapshot(st)); shown = st; return; }
      playDiff(shown, st);
    } else if (h.no === s.no + 1) {
      newHand(st);
    } else {
      C3.reset(snapshot(st));
    }
    shown = st;
  }

  function newHand(st) {
    const h = st.hand;
    C3.enqueue((next) => { clearHandNames(); peekOpen.clear(); next(); });
    C3.clear();
    /* Pinot käden alussa: nykyiset pelimerkit ja blindeihin menneet. */
    C3.stacks(Object.fromEntries(st.players.map(p => [p.seatId, p.chips + p.bet])));
    Object.entries(h.blinds || {}).forEach(([seatId, amount]) => C3.bet(seatId, amount));
    const order = [];
    const ps = st.players;
    const bi = ps.findIndex(p => p.seatId === h.button);
    for (let k = 1; k <= ps.length; k++) {
      const p = ps[(bi + k) % ps.length];
      if (p.dealt) order.push(p.seatId);
    }
    C3.dealHole(order, (seatId) => visibleHole(st, seatId));
    // Käsi voi päättyä heti (blindit all-iniä): loppu samalla tavalla.
    const start = {
      hand: { no: h.no, seq: h.seq, board: [], street: 'preflop', lastAction: null },
      players: st.players,
    };
    if (h.board.length || h.street === 'done') playDiff(start, st);
  }

  /* Iso panos on yli puolet aloituspinosta. Iso korotus heitetään
     hidastettuna, iso maksu samalla kaarella täydellä nopeudella. */
  function betFx(st, la) {
    const stack = st.config && st.config.stack;
    if (!stack || la.amount <= stack / 2) return null;
    return la.type === 'raise' ? 'slow' : 'arc';
  }

  function playDiff(a, b) {
    const ha = a.hand, hb = b.hand;
    const la = hb.lastAction;
    if (la && hb.seq !== ha.seq) {
      if (peekOpen.has(la.seatId)) {
        peekOpen.delete(la.seatId);
        if (la.type !== 'fold') C3.peek(la.seatId, null, false);
      }
      if (la.type === 'fold') C3.fold(la.seatId);
      else if (la.type === 'call' || la.type === 'raise') C3.bet(la.seatId, la.to, betFx(b, la));
      C3.enqueue((next) => { flashAction(la); next(); });
    }
    const grew = hb.board.length > ha.board.length;
    const streetEnded = grew || (hb.street !== ha.street && (hb.street === 'done' || hb.street === 'showdown'));
    if (streetEnded) C3.collect();
    if (grew) {
      let i = ha.board.length;
      const chunks = [];
      if (i < 3 && hb.board.length >= 3) { chunks.push([0, 3]); i = 3; }
      while (i < hb.board.length) { chunks.push([i, i + 1]); i++; }
      chunks.forEach(([from, to], k) => {
        if (k > 0) C3.wait(700);
        C3.dealBoard(hb.board.slice(from, to), from);
      });
    }
    if (hb.street === 'done') endHand(b);
  }

  /* Käden jälkeen näytetyt kortit: kääntyvät pöydälle ja saavat käden nimen. */
  function revealShown(a, b) {
    b.players.forEach((p) => {
      const before = seatOf(a, p.seatId);
      if (!p.shown || !p.hole || (before && before.shown)) return;
      C3.reveal(p.seatId, p.hole);
      const best = b.hand.board.length >= 3 ? window.HoldemRules.bestHand(p.hole.concat(b.hand.board)) : null;
      C3.enqueue((next) => { addHandName(p.seatId, best ? best.name : 'Näytti kortit'); next(); });
    });
  }

  function endHand(st) {
    const res = st.hand.result;
    if (!res) return;
    if (res.showdown) {
      C3.wait(300);
      res.hands.forEach((x) => {
        const faces = holeOf(st, x.seatId);
        const p = seatOf(st, x.seatId);
        if (faces && !(p && isMine(p) && !peekSeats(st).has(x.seatId))) C3.reveal(x.seatId, faces);
      });
      C3.enqueue((next) => { showHandNames(st); next(); });
      C3.wait(900);
    }
    const splits = res.hands.filter(x => x.won > 0).map(x => ({ seatId: x.seatId, amount: x.won }));
    C3.award(splits);
    C3.enqueue((next) => { showResult(st); next(); });
  }

  /* Taustalla selain ei piirrä, joten jono ei etene. Palatessa pöytä
     asetetaan suoraan nykyiseen tilaan eikä vanhoja tapahtumia toisteta. */
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && state && state.hand && state.status !== 'open' && C3.busy()) {
      clearHandNames();
      C3.reset(snapshot(state));
      shown = state;
    }
  });

  /* Napautus omiin kortteihin kääntää ne (vain saman laitteen paikat). */
  $('tableWrap').addEventListener('pointerdown', (e) => {
    if (!state || !state.hand || state.hand.street === 'done' || e.target.closest('button')) return;
    const seatId = C3.hitSeat(e.clientX, e.clientY);
    if (!seatId || !peekSeats(state).has(seatId)) return;
    const p = seatOf(state, seatId);
    if (!p || p.folded || !p.hole) return;
    const up = !peekOpen.has(seatId);
    if (up) peekOpen.add(seatId); else peekOpen.delete(seatId);
    C3.peek(seatId, p.hole, up);
    renderActions(state);
  });

  /* ---------- Paikkojen tietolaatikot ---------- */
  function clearHud() {
    $('doubleBtn').style.display = 'none';
    $('hud').innerHTML = '';
    seatEls.clear();
    potEl = null;
    handNameEls.length = 0;
    $('handInfo').textContent = '';
  }
  function buildHud(st) {
    clearHud();
    st.players.forEach((p) => {
      const box = document.createElement('div');
      box.className = 'hmSeat';
      box.innerHTML = '<div class="nm"></div><div class="ch"></div><div class="st"></div><div class="timer" style="display:none"><i></i></div>';
      const bet = document.createElement('div');
      bet.className = 'hmBet';
      $('hud').appendChild(bet);
      $('hud').appendChild(box);
      seatEls.set(p.seatId, { box, bet, flash: null });
    });
    potEl = document.createElement('div');
    potEl.className = 'hmPot';
    $('hud').appendChild(potEl);
  }
  function renderHud(st) {
    const h = st.hand;
    const nb = st.nextBlinds;
    $('handInfo').textContent = `Käsi ${h.no} · blindit ${h.sb}/${h.bb}` + (nb ? ` → ${nb.sb}/${nb.bb} seuraavasta` : '');
    $('doubleBtn').style.display = me && st.hostId === me.id && st.status === 'playing' ? '' : 'none';
    st.players.forEach((p) => {
      const el = seatEls.get(p.seatId);
      if (!el) return;
      const { box, bet } = el;
      box.style.setProperty('--seat', p.color);
      box.querySelector('.nm').textContent = p.username + (isMine(p) && !p.guest ? ' (sinä)' : '');
      box.querySelector('.ch').textContent = p.place && p.chips === 0 ? `${p.place}.` : p.chips;
      const status = p.place && p.chips === 0 ? 'pudonnut'
        : p.folded ? 'luovutti' : p.allIn ? 'ALL-IN' : '';
      if (!el.flash) box.querySelector('.st').textContent = status;
      el.status = status;
      box.classList.toggle('turn', h.toAct === p.seatId);
      box.classList.toggle('folded', !!p.folded && h.street !== 'done');
      box.classList.toggle('out', !!p.place && p.chips === 0);
      box.classList.toggle('away', !p.connected);
      box.classList.toggle('won', h.street === 'done' && !!h.result && h.result.hands.some(x => x.seatId === p.seatId && x.won > 0));
      let badge = box.querySelector('.hmBadge.btn');
      if (h.button === p.seatId) {
        if (!badge) { badge = document.createElement('div'); badge.className = 'hmBadge btn'; badge.textContent = 'D'; box.appendChild(badge); }
      } else if (badge) badge.remove();
      bet.textContent = p.bet > 0 ? p.bet : '';
    });
    potEl.textContent = h.pot > 0 ? `Potti ${h.pot}` : '';
  }
  function flashAction(la) {
    const el = seatEls.get(la.seatId);
    if (!el) return;
    const txt = la.type === 'fold' ? 'Luovuttaa' : la.type === 'check' ? 'Sökö'
      : la.type === 'call' ? (la.allIn ? `All-in ${la.to}` : `Maksaa ${la.amount}`)
      : la.allIn ? `All-in ${la.to}` : `Korottaa ${la.to}`;
    const st = el.box.querySelector('.st');
    st.textContent = txt;
    st.style.color = 'var(--gold-bright)';
    clearTimeout(el.flash);
    el.flash = setTimeout(() => { el.flash = null; st.style.color = ''; st.textContent = el.status || ''; }, 1600);
  }
  function showHandNames(st) {
    clearHandNames();
    st.hand.result.hands.forEach((x) => {
      if (!x.name) return;
      const d = document.createElement('div');
      d.className = 'hmHandName';
      d.dataset.seat = x.seatId;
      d.textContent = x.name;
      $('hud').appendChild(d);
      handNameEls.push(d);
    });
  }
  function addHandName(seatId, name) {
    const d = document.createElement('div');
    d.className = 'hmHandName';
    d.dataset.seat = seatId;
    d.textContent = name;
    $('hud').appendChild(d);
    handNameEls.push(d);
  }
  function clearHandNames() { handNameEls.splice(0).forEach(d => d.remove()); }
  function showResult(st) {
    const res = st.hand.result;
    const winners = res.hands.filter(x => x.won > 0 && !(res.pots.length === 1 && res.pots[0].refund));
    if (!winners.length) return;
    const names = winners.map(x => `${esc((seatOf(st, x.seatId) || {}).username || '?')} +${x.won}`).join(', ');
    const hand = res.showdown ? (winners[0].name || '') : 'muut luovuttivat';
    banner(names, hand, true);
  }
  /* Ilmoitus pöydän päällä; html: otsikko on jo escapattu. */
  function banner(title, small, html) {
    const b = $('resultBanner');
    b.innerHTML = `${html ? title : esc(title)}<small>${esc(small)}</small>`;
    b.classList.add('show');
    clearTimeout(banner.t);
    banner.t = setTimeout(() => b.classList.remove('show'), 3200);
  }

  /* Joka ruudulla: laatikot 3D-paikkojen kohdalle ja vuoron ajastin. */
  const TOP_BAR = 48; // pyöreät napit ja käden tiedot pöydän yläreunassa
  function positionHud() {
    if (!state || !state.hand) return;
    const wrapW = $('tableWrap').clientWidth, wrapH = $('tableWrap').clientHeight;
    seatEls.forEach((el, seatId) => {
      const p = C3.seatScreen(seatId), b = C3.chipsScreen(seatId);
      if (p) {
        /* Laatikko on reunuksen päällä; ruudun reunalla se siirtyy sisään. */
        /* Laatikko pysyy kokonaan ruudulla ja yläreunan nappirivin alla. */
        const hw = el.box.offsetWidth / 2 + 4, hh = el.box.offsetHeight / 2 + 4;
        el.box.style.left = Math.max(hw, Math.min(wrapW - hw, p.x)) + 'px';
        el.box.style.top = Math.max(hh + TOP_BAR, Math.min(wrapH - hh, p.y)) + 'px';
      }
      if (b) { el.bet.style.left = b.x + 'px'; el.bet.style.top = b.y + 'px'; }
      const timer = el.box.querySelector('.timer');
      const h = state.hand;
      const on = h.toAct === seatId && h.deadline && state.status === 'playing';
      timer.style.display = on ? '' : 'none';
      if (on) {
        const left = h.deadline - (Date.now() + clockOffset);
        timer.firstChild.style.transform = `scaleX(${Math.max(0, Math.min(1, left / TURN_MS))})`;
        timer.classList.toggle('low', left < 10000);
      }
    });
    const pl = C3.potLabelScreen();
    if (pl && potEl) { potEl.style.left = pl.x + 'px'; potEl.style.top = pl.y + 'px'; potEl.classList.toggle('below', pl.below); }
    const q = C3.potScreen();
    /* Käden tulos potin kohdalla: potti on silloin jo jaettu, ja ylärivin
       kortit jäävät näkyviin. */
    if (q) { $('resultBanner').style.left = q.x + 'px'; $('resultBanner').style.top = q.y + 'px'; }
    handNameEls.forEach((d) => {
      const q = C3.labelScreen(d.dataset.seat);
      if (q) { d.style.left = q.x + 'px'; d.style.top = q.y + 'px'; }
    });
  }

  /* ---------- Toiminnot ---------- */
  let raiseTo = 0;
  /* Napit tulevat näkyviin vasta, kun pöytä on piirtänyt tilanteen
     (jako, pöytäkortit), ettei päätöstä tehdä ennen kuin kortit näkyvät. */
  function renderActions(st) {
    const o = st.status === 'playing' && !(tableReady && C3.busy()) && !(st.hand && st.hand.seq === actedSeq) ? st.options : null;
    $('actionButtons').style.display = o ? '' : 'none';
    $('actionWait').style.display = o ? 'none' : '';
    renderShow(st);
    $('resultsRow').style.display = st.status === 'finished' && $('winnerOverlay').style.display === 'none' && announced ? '' : 'none';
    if (!o) {
      const h = st.hand;
      const actor = h && h.toAct ? seatOf(st, h.toAct) : null;
      const spectator = !st.players.some(isMine);
      $('actionWait').textContent = st.status === 'open' ? ''
        : st.status === 'finished' ? 'Peli päättyi.'
        : actor ? `Vuorossa: ${actor.username}` + (spectator ? ' · katsot pöytää' : '')
        : 'Seuraava käsi jaetaan pian…';
      return;
    }
    const mine = seatOf(st, o.seatId);
    const multi = peekSeats(st).size > 0;
    $('actionWho').style.display = multi ? '' : 'none';
    if (multi) {
      $('actionWho').textContent = `Vuorossa ${mine.username}` +
        (peekOpen.has(o.seatId) ? '' : ' — napauta kortteja nähdäksesi ne');
    }
    $('callBtn').textContent = o.canCheck ? 'SÖKÖ' : (o.toCall >= mine.chips ? `ALL-IN ${o.toCall}` : `MAKSA ${o.toCall}`);
    $('raiseRow').style.display = o.canRaise ? '' : 'none';
    $('quickRow').style.display = o.canRaise ? '' : 'none';
    if (o.canRaise) renderQuick(st, o);
    $('raiseBtn').style.display = o.canRaise ? '' : 'none';
    if (o.canRaise) {
      const sl = $('raiseSlider');
      sl.min = o.minRaiseTo; sl.max = o.maxRaiseTo; sl.step = 1;
      if (!(raiseTo >= o.minRaiseTo && raiseTo <= o.maxRaiseTo) || renderActions.seq !== st.hand.seq) raiseTo = o.minRaiseTo;
      sl.value = raiseTo;
      syncRaise(o);
    }
    renderActions.seq = st.hand.seq;
  }
  /* Käden päätyttyä omat piilossa olevat kortit voi näyttää kaikille. Nappi
     tulee heti eikä odota animaatioita, koska seuraava käsi jaetaan pian. */
  function renderShow(st) {
    const h = st.hand;
    const can = st.status === 'playing' && h && h.street === 'done'
      ? st.players.filter(p => isMine(p) && p.dealt && p.hole && !p.shown) : [];
    const row = $('showRow');
    row.style.display = can.length ? '' : 'none';
    const key = can.map(p => p.seatId).join('|') + '#' + (h ? h.no : '');
    if (row.dataset.key === key) return;
    row.dataset.key = key;
    row.innerHTML = '';
    can.forEach((p) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'hmAct hmCall';
      b.textContent = can.length > 1 ? `NÄYTÄ: ${p.username}` : 'NÄYTÄ KORTIT';
      b.addEventListener('click', async () => {
        b.disabled = true;
        const res = await emit('poker:show', { seatId: p.seatId });
        if (!res || !res.ok) b.disabled = false;
        fail(res);
      });
      row.appendChild(b);
    });
  }
  /* Pikakorotukset: yksi painallus korottaa heti. Kiinteät summat ovat
     5 ja 10 isoa blindiä; potin osuudet rajataan sallittuun väliin. */
  function quickAmounts(st, o) {
    const h = st.hand, potAfterCall = h.pot + o.toCall;
    const clamp = v => Math.max(o.minRaiseTo, Math.min(o.maxRaiseTo, v));
    return {
      bb5: h.bb * 5, bb10: h.bb * 10,
      half: clamp(h.currentBet + Math.round(potAfterCall / 2)), pot: clamp(h.currentBet + potAfterCall),
      all: o.maxRaiseTo,
    };
  }
  function renderQuick(st, o) {
    const v = quickAmounts(st, o);
    const word = o.opening ? 'panosta' : 'korota';
    document.querySelectorAll('#quickRow [data-quick]').forEach((b) => {
      const k = b.dataset.quick, to = v[k];
      const label = to >= o.maxRaiseTo ? 'all-in' : { bb5: word, bb10: word, half: '½ potti', pot: 'potti' }[k];
      // Muut napit eivät toista all-iniä: siihen on oma nappinsa.
      if (k !== 'all' && to >= o.maxRaiseTo) { b.innerHTML = `<small>${label}</small>${to}`; b.dataset.to = to; b.disabled = true; return; }
      b.innerHTML = `<small>${label}</small>${to}`;
      b.dataset.to = to;
      b.disabled = to < o.minRaiseTo || to > o.maxRaiseTo;
    });
    /* Pikanapit pienimmästä suurimpaan: liukusäätimen nappi alkaa
       pienimmästä korotuksesta ja on ensin, all-in viimeisenä. */
    const order = ['bb5', 'bb10', 'half', 'pot'];
    order.slice().sort((a, b) => v[a] - v[b] || order.indexOf(a) - order.indexOf(b))
      .forEach((k, i) => { document.querySelector(`#quickRow [data-quick="${k}"]`).style.order = i + 1; });
    document.querySelector('#quickRow [data-quick="all"]').style.order = order.length + 1;
  }
  document.querySelectorAll('#quickRow [data-quick]').forEach((b) => b.addEventListener('click', () => {
    const o = state && state.options; if (!o || b.disabled) return;
    act('raise', +b.dataset.to);
  }));
  function syncRaise(o) {
    o = o || state.options;
    if (!o) return;
    const word = o.opening ? 'panosta' : 'korota';
    $('raiseBtn').innerHTML = `<small>${raiseTo >= o.maxRaiseTo ? 'all-in' : word}</small>${raiseTo}`;
  }
  function roundTo(v, step) { return Math.round(v / step) * step; }
  $('raiseSlider').addEventListener('input', (e) => {
    const o = state.options; if (!o) return;
    let v = +e.target.value;
    // Liukusäädin pyöristää pienimpään blindiin, paitsi ääripäissä.
    if (v > o.minRaiseTo && v < o.maxRaiseTo) v = Math.min(o.maxRaiseTo, Math.max(o.minRaiseTo, roundTo(v, state.hand.sb)));
    raiseTo = v;
    syncRaise(o);
  });
  let acting = false;
  /* Toiminnon jälkeen napit pysyvät piilossa, kunnes tila muuttuu, ettei
     tuplanapautus lähetä samaa vuoroa kahdesti. */
  let actedSeq = null;
  async function act(type, to) {
    if (acting) return;
    acting = true;
    actedSeq = state && state.hand ? state.hand.seq : null;
    renderActions(state);
    const res = await emit('poker:act', { type, to });
    acting = false;
    if (!res || !res.ok) { actedSeq = null; renderActions(state); }
    fail(res);
  }
  $('foldBtn').addEventListener('click', () => {
    const o = state && state.options;
    if (o && o.canCheck) {
      window.MpUI.dialog({ title: 'Luovuta?', text: 'Voisit sanoa sökö ilmaiseksi.', okText: 'Luovuta', danger: true, onOk: () => act('fold') });
      return;
    }
    act('fold');
  });
  $('callBtn').addEventListener('click', () => {
    const o = state && state.options; if (!o) return;
    act(o.canCheck ? 'check' : 'call');
  });
  $('raiseBtn').addEventListener('click', () => {
    const o = state && state.options; if (!o) return;
    act('raise', raiseTo);
  });

  /* ---------- Odotushuone ---------- */
  function renderPreGame(st) {
    const open = st.status === 'open';
    $('preGame').style.display = open ? 'flex' : 'none';
    if (!open) return;
    const amIn = st.players.some(isMine);
    const amHost = me && st.hostId === me.id;
    $('preTitle').textContent = st.name;
    $('preConfig').textContent = `${configText(st.config)} · ${st.players.length}/${st.maxPlayers} pelaajaa`;
    $('prePlayers').innerHTML = st.players.map(p =>
      `<div class="p" style="--seat:${p.color}">${esc(p.username)}${p.userId === st.hostId && !p.guest ? ' 👑' : ''}</div>`).join('');
    $('guestRow').style.display = amIn ? 'flex' : 'none';
    $('startBtn').style.display = amHost ? '' : 'none';
    $('startBtn').disabled = st.players.length < 2;
    const canSit = !amIn && !st.played && st.players.length < st.maxPlayers;
    $('joinBtn').style.display = canSit ? '' : 'none';
    $('deleteRoomBtn').style.display = amHost ? '' : 'none';
    $('preWait').textContent = amHost
      ? (st.players.length < 2 ? 'Odotetaan pelaajia — vähintään kaksi.' : '')
      : amIn ? 'Odotetaan isäntää aloittamaan peli…' : canSit ? '' : 'Katsot pöytää.';
  }
  /* Vieras pelaa tältä laitteelta (paikat, ks. room-rules.js); kortit
     käännetään napauttamalla. */
  async function addGuest() {
    const name = $('guestName').value.trim();
    if (!name) return;
    const res = await emit('room:guest', { action: 'add', name });
    if (res.ok) $('guestName').value = '';
    fail(res);
  }
  $('guestAdd').addEventListener('click', addGuest);
  $('guestName').addEventListener('keydown', (e) => { if (e.key === 'Enter') addGuest(); });
  $('doubleBtn').addEventListener('click', () => {
    const h = state && state.hand;
    if (!h) return;
    const base = state.nextBlinds || { sb: h.sb, bb: h.bb };
    window.MpUI.dialog({
      title: 'Tuplaa blindit?',
      text: `Blindit ovat ${h.street === 'done' ? 'tästä jaosta' : 'seuraavasta kädestä'} alkaen ${base.sb * 2}/${base.bb * 2}, ja tuplaus pysyy myös myöhemmissä nousuissa.`,
      okText: 'Tuplaa',
      onOk: async () => fail(await emit('poker:doubleBlinds', {})),
    });
  });
  $('startBtn').addEventListener('click', async () => fail(await emit('room:start', {})));
  $('joinBtn').addEventListener('click', async () => fail(await emit('room:join', {})));
  $('deleteRoomBtn').addEventListener('click', () => window.MpUI.dialog({
    title: 'Poista pöytä?', text: 'Pöytä poistuu kaikilta.', okText: 'Poista', danger: true,
    onOk: async () => { const id = roomId; const res = await emit('room:delete', { roomId: id }); if (res.ok) toLobby(); else fail(res); },
  }));

  /* ---------- Pöydän ihmiset ---------- */
  function renderPeople() {
    if (!state) return;
    window.MpUI.renderPeople($('peopleList'), state, me.id, peopleAction);
  }
  function peopleAction(action, person) {
    const done = (res) => fail(res);
    if (action === 'color') return emit('room:color', { seatId: person.seatId, color: person.color }).then(done);
    if (action === 'removeGuest') return emit('room:guest', { action: 'remove', seatId: person.seatId }).then(done);
    if (action === 'admitGuest') return emit('room:admin', { action, seatId: person.seatId }).then(done);
    const run = () => emit('room:admin', { action, userId: person.userId }).then(done);
    if (action === 'kick' || action === 'block') {
      return window.MpUI.dialog({
        title: action === 'kick' ? 'Poista pelistä?' : 'Estä?',
        text: `${person.username} ${action === 'kick' ? 'siirtyy katsojaksi' : 'poistuu pöydästä'}. Kesken pelin se luovuttaa.`,
        okText: action === 'kick' ? 'Poista' : 'Estä', danger: true, onOk: run,
      });
    }
    run();
  }
  $('peopleBtn').addEventListener('click', () => { renderPeople(); $('peopleOverlay').style.display = 'flex'; });
  $('closePeople').addEventListener('click', () => { $('peopleOverlay').style.display = 'none'; });

  /* ---------- Tulokset ---------- */
  function maybeAnnounce() {
    const st = state;
    if (!st || st.status !== 'finished' || C3.busy()) return;
    const key = st.id + ':' + (st.hand ? st.hand.no : 0);
    if (announced === key) return;
    announced = key;
    const rk = st.rankings || [];
    const w = rk[0];
    $('winnerName').innerHTML = w ? `<span style="color:${w.color}">●</span> ${esc(w.username)}` : '';
    renderBoard($('lbFinal'), rk.length, winnerEntry(st));
    $('finalList').innerHTML = rk.map(r => `<div class="row"><span><b>${r.place}.</b> ${esc(r.username)}</span><span class="hmDim">${r.left ? 'poistui' : r.place === 1 ? 'voittaja' : ''}</span></div>`).join('');
    const amHost = me && st.hostId === me.id;
    $('rematchBtn').style.display = amHost ? '' : 'none';
    $('rematchNewBtn').style.display = amHost ? '' : 'none';
    $('waitRematch').style.display = amHost ? 'none' : '';
    $('winnerOverlay').style.display = 'flex';
  }
  /* ---------- Tulostaulu ---------- */
  const ON_PORTAL = /\.game\.bigbools\.fi$/.test(location.hostname);
  const LB_URL = 'https://plugins.game.bigbools.fi/leaderboard/v1/index.js';
  let lbModule = null;
  function lb() {
    if (!ON_PORTAL) return Promise.resolve(null);
    if (!lbModule) lbModule = import(LB_URL).catch(() => null);
    return lbModule;
  }
  if (ON_PORTAL) $('lbOpenBtn').style.display = '';
  function winnerEntry(st) {
    const w = (st.rankings || []).find(r => r.place === 1);
    return w && st.lbEntries ? st.lbEntries[w.seatId] || null : null;
  }
  async function renderBoard(el, level, highlightId) {
    el.textContent = '';
    const mod = await lb();
    if (!mod) return;
    const { entries } = await mod.top({ board: 'voitot', level: String(level), limit: 10 });
    el.textContent = '';
    if (!entries.length) {
      const d = document.createElement('div'); d.className = 'hmDim'; d.textContent = 'Ei vielä voittoja tämän kokoisessa pöydässä.';
      el.appendChild(d);
      return;
    }
    entries.forEach((e) => {
      const row = document.createElement('div');
      row.className = 'lbRow' + (e.id === highlightId ? ' you' : '');
      const d = e.data || {};
      const speed = d.levelHands ? `blindit ${d.levelHands} k.` : 'blindit eivät nouse';
      [['lbRank', e.rank + '.'], ['lbName', e.name], ['lbScore', `${e.score} kättä`],
        ['lbMeta', [d.stack ? `pino ${d.stack}` : '', speed, (d.game || []).filter(g => g.p > 1).map(g => g.n).join(', ')].filter(Boolean).join(' · ')]]
        .forEach(([cls, text]) => { const s = document.createElement('span'); s.className = cls; s.textContent = text; row.appendChild(s); });
      el.appendChild(row);
    });
  }
  $('lbOpenBtn').addEventListener('click', () => {
    $('lbOverlay').style.display = 'flex';
    renderBoard($('lbList'), $('lbLevel').value);
  });
  $('lbLevel').addEventListener('change', () => renderBoard($('lbList'), $('lbLevel').value));
  $('closeLb').addEventListener('click', () => { $('lbOverlay').style.display = 'none'; });

  /* Suljetun tulosikkunan saa takaisin toimintapalkin napista: uuden pelin
     napit ovat vain siinä ikkunassa. */
  $('closeWin').addEventListener('click', () => { $('winnerOverlay').style.display = 'none'; if (state) renderActions(state); });
  $('resultsBtn').addEventListener('click', () => {
    announced = null;
    maybeAnnounce();
    if (state) renderActions(state);
  });
  async function rematch(start) {
    const res = await emit('room:rematch', { config: state.config, start });
    if (res.ok) $('winnerOverlay').style.display = 'none';
    fail(res);
  }
  $('rematchBtn').addEventListener('click', () => rematch(true));
  $('rematchNewBtn').addEventListener('click', () => rematch(false));
  boot();
})();
