"use strict";
/* ============================================================
   mp-ui.js — moninpelin pistetaulukko, pelaajalista ja ohjaimet.
   Lukee suoraan palvelimen auktoritatiivisen tilan, mukaan lukien
   huoneen variantti (state.variant: twoCol/sixDice/bank/quick/rollMode) —
   sama Scoring-moduuli kuin yksinpelissä, `six`-parametri välitettynä
   eksplisiittisesti (ks. js/scoring.js). Pikajatsin 10 nopasta Scoring
   valitsee itse parhaat 5 (6) jokaiselle riville.
   ============================================================ */
window.MpUI = (function () {
  const S = () => window.Scoring;
  const esc = window.UI ? window.UI.esc : (s => s);
  const replayOn = () => !!(window.MpSettings && window.MpSettings.settings.replay && window.Replay);
  const myRollActive = () => !!(window.MpGame && window.MpGame.myRollActive && window.MpGame.myRollActive());
  /* Heittoja vuorolla: säännöistä, ei state.maxRolls-kentästä, koska vanha
     palvelin ei sitä lähetä (ja silloin quick puuttuu myös → 3). */
  const maxRollsOf = (state) => window.RoomRules.maxRollsFor(state.variant || {});
  /* 20 heiton ruudukko: vuoro, jonka riville taulu on viimeksi vieritetty
     (ks. twentyScroll). */
  let twScrollKey = '';
  /* 5000:n vuorohistoria: näin lähellä loppua (px) oleva nauha lasketaan
     lopussa olevaksi (ks. histScrolls). */
  const HIST_END_SLACK = 8;

  /* Varmistusikkuna pelin omana näkymänä: confirm() ei toimi portaalin
     hiekkalaatikossa. Ilman onOk-kutsua pelkkä ilmoitus OK-napilla. */
  function dialog({ title, text, okText, danger, onOk }) {
    const ov = document.getElementById('dialogOverlay');
    document.getElementById('dialogTitle').textContent = title || '';
    document.getElementById('dialogText').textContent = text || '';
    const ok = document.getElementById('dialogOk');
    const cancel = document.getElementById('dialogCancel');
    ok.textContent = okText || 'OK';
    ok.classList.toggle('danger', !!danger);
    cancel.style.display = onOk ? '' : 'none';
    const close = () => { ov.style.display = 'none'; ok.onclick = null; cancel.onclick = null; };
    ok.onclick = () => { close(); if (onOk) onOk(); };
    cancel.onclick = close;
    ov.onclick = (ev) => { if (ev.target === ov) close(); };
    ov.style.display = 'flex';
    (onOk ? cancel : ok).focus();
  }

  function variantBadges(variant) {
    const tags = [];
    if (variant.fiveK) tags.push('5000');
    if (variant.ceelo) tags.push('Cee-lo');
    if (variant.twenty) tags.push('20 heittoa');
    if (variant.ordered) tags.push('Järjestys');
    if (variant.quick) tags.push('Pikajatsi');
    if (variant.twoCol) tags.push('Tuplasarake');
    if (variant.sixDice) tags.push('6 noppaa');
    if (variant.bank) tags.push('Pankki');
    if (variant.rollMode === 'shake') tags.push('Ravistus');
    return tags;
  }

  /* Pelin tunnus pöydän kulmassa: pisteisiin laskettavien noppien määrä,
     ⬇️ järjestys, ⚡ pikajatsi, 💰 heittopankki ja pelin nimi. */
  function modeParts(variant) {
    const v = variant || {};
    const S_ = S();
    const name = v.fiveK ? '5000' : v.ceelo ? 'Cee-lo' : v.twenty ? '20 heittoa' : v.ordered ? 'Järjestysjatsi'
      : v.twoCol ? 'Jatsi, 2 saraketta' : 'Jatsi';
    const icons = [];
    if (v.ordered) icons.push(['⬇️', 'Rivit täytetään järjestyksessä ylhäältä alas']);
    if (v.quick) icons.push(['⚡', `Pikajatsi: vuorossa yksi heitto ${S_.QUICK_DICE} nopalla`]);
    if (v.bank) icons.push(['💰', 'Heittopankki']);
    return { dice: v.ceelo ? S_.CEELO.DICE : S_.pickCount(!!v.sixDice), icons, name };
  }
  function renderMode(state) {
    const m = modeParts(state.variant);
    const el = document.getElementById('modeBadge');
    el.innerHTML = `<span title="${m.dice} noppaa">${m.dice}🎲</span>` +
      m.icons.map(([i, t]) => `<span title="${t}">${i}</span>`).join('') + `<b>${m.name}</b>`;
  }

  /* Pelin sääntöjen paras tulos tulostaululta pelin tunnuksen perään;
     best on { name, text } tai null (js/portal.js:n bestFor). */
  function renderBest(best) {
    if (!best) return;
    const s = document.createElement('span');
    s.className = 'modeBest';
    s.title = `Tulostaulun paras: ${best.name} ${best.text}`;
    s.innerHTML = `🏆 <span class="modeBestName">${esc(best.name)}</span> <b>${esc(best.text)}</b>`;
    document.getElementById('modeBadge').appendChild(s);
  }

  /* Paikan tarkenne nimen perään: oma tili, oma vieras tai toisen vieras. */
  function seatNote(p, myUserId) {
    if (p.guest) return p.userId === myUserId ? ' (tällä laitteella)' : ' (vieras)';
    return p.userId === myUserId ? ' (sinä)' : '';
  }

  /* ---------- Pelaajan puuttuvat rivit ----------
     Lista pelaajan sirun alla. Napautus mihin tahansa sulkee sen; toisen
     pelaajan siru vaihtaa listan hänen riveihinsä. Kahden sarakkeen pelissä
     rivin perässä on puuttuvat sarakkeet. Lista päivittyy pelin mukana. */
  let missing = null; // { seatId, el }
  function missingRows(state, p) {
    const two = state.variant.twoCol;
    return S().allCats(!!state.variant.sixDice).map((c) => {
      const cols = p.scs.map((sc, i) => (sc[c.id] == null ? ['I', 'II'][i] : null)).filter(Boolean);
      return cols.length ? c.name + (two ? ` <small>${cols.join(' + ')}</small>` : '') : null;
    }).filter(Boolean);
  }
  function closeMissing() { if (missing) { missing.el.remove(); missing = null; } }
  function drawMissing(state) {
    if (!missing) return;
    const p = state.players.find((x) => x.seatId === missing.seatId);
    const chip = [...document.querySelectorAll('#mpPlayers .mpPlayerChip')].find((c) => c.dataset.seat === missing.seatId);
    if (!p || !chip || window.RoomRules.turnScored(state.variant)) { closeMissing(); return; }
    const rows = missingRows(state, p), el = missing.el, r = chip.getBoundingClientRect();
    el.innerHTML = rows.length ? '<b>Puuttuu:</b>' + rows.map((t) => `<div>${t}</div>`).join('') : '<b>Kaikki rivit täynnä</b>';
    el.style.borderColor = p.color;
    el.style.top = r.bottom + 4 + 'px';
    el.style.maxHeight = Math.max(120, window.innerHeight - r.bottom - 12) + 'px';
    el.style.left = Math.max(6, Math.min(r.left, document.documentElement.clientWidth - el.offsetWidth - 6)) + 'px';
  }
  function toggleMissing(state, seatId) {
    const same = missing && missing.seatId === seatId;
    closeMissing();
    if (same) return;
    missing = { seatId, el: document.createElement('div') };
    missing.el.className = 'missingPop';
    missing.el.addEventListener('click', closeMissing);
    document.body.appendChild(missing.el);
    drawMissing(state);
  }
  /* Sirun oma napautus hoitaa sulkemisen itse, ja listaa saa vierittää. */
  document.addEventListener('pointerdown', (ev) => {
    if (missing && !missing.el.contains(ev.target) && !(ev.target.closest && ev.target.closest('.mpPlayerChip[data-seat]'))) closeMissing();
  }, true);
  window.addEventListener('resize', closeMissing);

  /* Pelaajat ja katsojat (👁) siruina. Pelaajan napautus näyttää häneltä
     puuttuvat rivit; katsojan, ja pelaajan peleissä joissa ei ole
     pöytäkirjaa, avaa henkilölistan (onOpen). */
  function renderPlayers(el, state, myUserId, onOpen) {
    el.innerHTML = '';
    const bankOn = state.variant && state.variant.bank;
    const scoreOn = !!(window.MpSettings && window.MpSettings.settings.chipScore);
    const hasCard = !window.RoomRules.turnScored(state.variant);
    const chip = (cls, html, seatId) => {
      const c = document.createElement('div');
      c.className = 'mpPlayerChip' + cls;
      c.innerHTML = html;
      if (seatId && hasCard) { c.dataset.seat = seatId; c.title = 'Näytä puuttuvat rivit'; c.classList.add('clickable'); c.addEventListener('click', () => toggleMissing(state, seatId)); }
      else if (onOpen) { c.classList.add('clickable'); c.addEventListener('click', onOpen); }
      el.appendChild(c);
    };
    state.players.forEach((p, i) => {
      const bankTag = bankOn && (p.bank || 0) > 0 ? ' 💰' + p.bank : '';
      chip((i === state.current && state.status === 'playing' ? ' cur' : '') + (p.connected === false ? ' disconnected' : ''),
        `<span class="pdot" style="background:${p.color}"></span>${esc(p.username)}` +
        (scoreOn ? ` <b class="chipScore">${window.RoomRules.seatTotal(state.variant, p)}</b>` : '') + bankTag +
        (state.local ? '' : (p.userId === state.hostId && !p.guest ? ' 👑' : '') + seatNote(p, myUserId)), p.seatId);
    });
    drawMissing(state);
    (state.spectators || []).forEach((s) => {
      chip(' spectator', `👁 ${esc(s.username)}` + (s.userId === myUserId ? ' (sinä)' : ''));
    });
    const m = lastMarkText(state);
    if (m) {
      const c = document.createElement('div');
      c.className = 'mpPlayerChip lastMark';
      c.title = 'Viimeisin merkintä';
      c.innerHTML = m;
      /* Uusinnat päällä: ▶ toistaa merkinnän heitot, kuten pöytäkirjassa. */
      const lm = state.lastMark;
      const key = !replayOn() ? null : window.RoomRules.turnScored(state.variant) ? window.Replay.lastKey(state)
        : window.Replay.has(lm.seatId, lm.col, lm.categoryId) ? 'mark' : null;
      if (key && (key === 'mark' || window.Replay.hasKey(key))) {
        c.classList.add('rp', 'clickable');
        c.title = 'Viimeisin merkintä · toista heitot';
        c.insertAdjacentHTML('beforeend', '<span class="rpMark">▶</span>');
        c.addEventListener('click', () => key === 'mark' ? window.Replay.open(lm.seatId, lm.col, lm.categoryId) : window.Replay.openKey(key));
      }
      el.appendChild(c);
    }
  }

  /* Viimeisin merkintä luettavana: "● leo: Kuutoset 24" (tuplasarakkeessa
     sarake perään, yliviivattu rivi "—"). */
  function lastMarkText(state) {
    const m = state.lastMark;
    if (!m || state.status === 'open') return '';
    const p = state.players.find((x) => x.seatId === m.seatId);
    if (state.variant.ceelo) {
      if (!p) return '';
      return `<span class="pdot" style="background:${p.color}"></span>${esc(p.username)}: <b>${S().ceeloResult(m.dice).name}</b>`;
    }
    if (state.variant.twenty) {
      const tc = S().allCats(state.variant.sixDice).find((c) => c.id === m.categoryId);
      if (!p) return '';
      return `<span class="pdot" style="background:${p.color}"></span>${esc(p.username)}: ${m.pts && tc ? esc(tc.name) + ' <b>' + m.pts + '</b>' : 'ei yhdistelmää <b>—</b>'}`;
    }
    if (state.variant.fiveK) {
      if (!p) return '';
      const what = m.bust ? `tyhjä heitto${m.lost ? ` <b>−${m.lost}</b>` : ''}` : `pankkiin <b>+${m.pts}</b>`;
      return `<span class="pdot" style="background:${p.color}"></span>${esc(p.username)}: ${what}`;
    }
    const cat = S().allCats(state.variant.sixDice).find((c) => c.id === m.categoryId);
    if (!p || !cat) return '';
    const col = state.variant.twoCol ? (m.col === 1 ? ' II' : ' I') : '';
    return `<span class="pdot" style="background:${p.color}"></span>${esc(p.username)}: ${esc(cat.name)}${col} <b>${m.pts === 0 ? '—' : m.pts}</b>`;
  }

  /* Odotushuoneen vuorojärjestys: numeroitu lista; isännälle ↑↓ ja arvonta.
     onOrder(seatIds) lähettää uuden järjestyksen. */
  function renderOrder(el, state, myUserId, onOrder, onOpen) {
    el.innerHTML = '';
    const amIHost = state.hostId === myUserId;
    const ids = state.players.map((p) => p.seatId);
    const move = (i, d) => { const n = ids.slice(); [n[i], n[i + d]] = [n[i + d], n[i]]; onOrder(n); };
    state.players.forEach((p, i) => {
      const row = document.createElement('div');
      row.className = 'mpOrderRow';
      const who = document.createElement('div');
      who.className = 'mpOrderWho';
      who.innerHTML = `<span class="mpOrderNo">${i + 1}.</span><span class="pdot" style="background:${p.color}"></span>${esc(p.username)}` +
        (p.userId === state.hostId && !p.guest ? ' 👑' : '') + seatNote(p, myUserId);
      if (onOpen) who.addEventListener('click', onOpen);
      row.appendChild(who);
      if (amIHost && state.players.length > 1) {
        [['↑', -1, i === 0], ['↓', 1, i === ids.length - 1]].forEach(([t, d, off]) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'mpOrderBtn';
          b.textContent = t;
          b.disabled = off;
          b.title = d < 0 ? 'Aiemmaksi' : 'Myöhemmäksi';
          b.addEventListener('click', () => move(i, d));
          row.appendChild(b);
        });
      }
      el.appendChild(row);
    });
    (state.spectators || []).forEach((s) => {
      const row = document.createElement('div');
      row.className = 'mpOrderRow spectator';
      row.innerHTML = `<div class="mpOrderWho">👁 ${esc(s.username)}${s.userId === myUserId ? ' (sinä)' : ''}</div>`;
      if (onOpen) row.addEventListener('click', onOpen);
      el.appendChild(row);
    });
    if (amIHost && state.players.length > 2) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'mpShuffleBtn';
      b.textContent = '🎲 Arvo järjestys';
      b.addEventListener('click', () => onOrder(shuffled(ids)));
      el.appendChild(b);
    } else if (amIHost && state.players.length === 2) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'mpShuffleBtn';
      b.textContent = '🎲 Arvo aloittaja';
      b.addEventListener('click', () => onOrder(shuffled(ids)));
      el.appendChild(b);
    }
  }

  /* Satunnainen järjestys (Fisher–Yates). */
  function shuffled(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  /* Henkilölista: pelaajat, katsojat ja (isännälle) estetyt. Isäntä näkee
     joka rivillä toiminnot; muut pelkän listan. onAction(action, person). */
  function renderPeople(el, state, myUserId, onAction) {
    el.innerHTML = '';
    const amIHost = state.hostId === myUserId;
    const playing = state.status !== 'open';
    const section = (title, people, rowFor) => {
      if (!people.length) return;
      const h = document.createElement('div');
      h.className = 'peopleHead';
      h.textContent = title;
      el.appendChild(h);
      people.forEach((p) => {
        const { label, note, actions, colors } = rowFor(p);
        const row = document.createElement('div');
        row.className = 'peopleRow';
        const who = document.createElement('div');
        who.className = 'peopleWho';
        who.innerHTML = label;
        if (note) { const n = document.createElement('div'); n.className = 'peopleNote'; n.textContent = note; who.appendChild(n); }
        if (colors) who.appendChild(colorPicker(p));
        row.appendChild(who);
        const acts = document.createElement('div');
        acts.className = 'peopleActs';
        {
          actions.forEach(([action, text, danger]) => {
            const b = document.createElement('button');
            b.textContent = text;
            if (danger) b.className = 'danger';
            b.addEventListener('click', () => onAction(action, p));
            acts.appendChild(b);
          });
        }
        row.appendChild(acts);
        el.appendChild(row);
      });
    };
    /* Toiminnot: isäntä kaikille muille tileille; vieraan voi poistaa sen
       tuoja tai isäntä. */
    const hostOn = (p) => amIHost && p.userId !== myUserId;
    const ownerName = (p) => (state.players.find((pp) => pp.userId === p.userId && !pp.guest) || {}).username;
    const me = (p) => (p.userId === myUserId ? ' (sinä)' : '');
    /* Oman paikan värivalitsin: toisten käyttämät värit eivät ole valittavissa. */
    const colorPicker = (p) => {
      const wrap = document.createElement('div');
      wrap.className = 'peopleSwatches';
      const taken = new Set(state.players.filter((o) => o.seatId !== p.seatId).map((o) => o.color));
      (window.RoomRules ? window.RoomRules.PALETTE : []).forEach((c) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'peopleSw' + (c === p.color ? ' on' : '');
        b.style.background = c;
        b.disabled = taken.has(c);
        b.title = taken.has(c) ? 'Toisella pelaajalla' : 'Nopan väri';
        if (c !== p.color && !taken.has(c)) b.addEventListener('click', () => onAction('color', Object.assign({}, p, { color: c })));
        wrap.appendChild(b);
      });
      return wrap;
    };
    if (state.local) {
      section('Pelaajat', state.players, (p) => ({
        label: `<span class="pdot" style="background:${p.color}"></span>${esc(p.username)}`,
        note: '', actions: [], colors: true,
      }));
      return;
    }
    section('Pelaajat', state.players, (p) => ({
      colors: p.userId === myUserId,
      label: `<span class="pdot" style="background:${p.color}"></span>${esc(p.username)}${p.userId === state.hostId && !p.guest ? ' 👑' : ''}${p.guest ? '' : me(p)}`,
      note: [p.guest ? (p.userId === myUserId ? 'tällä laitteella' : `vieras · laite: ${ownerName(p) || "?"}`) : '',
        p.connected === false ? 'poissa' : ''].filter(Boolean).join(' · '),
      actions: p.guest
        ? (amIHost || p.userId === myUserId ? [['removeGuest', 'Poista', true]] : [])
        : (hostOn(p) ? [['kick', 'Pois pelistä', true], ['block', 'Estä', true]] : []),
    }));
    section('Odottaa pääsyä', state.pendingGuests || [], (g) => ({
      label: `<span class="pdot" style="background:${g.color}"></span>${esc(g.username)}`,
      note: g.userId === myUserId ? 'tällä laitteella · isäntä päättää' : `laite: ${ownerName(g) || "?"}`,
      actions: [
        ...(amIHost ? [['admitGuest', 'Päästä peliin']] : []),
        ...(amIHost || g.userId === myUserId ? [['removeGuest', amIHost && g.userId !== myUserId ? 'Hylkää' : 'Peru', true]] : []),
      ],
    }));
    section('Katsojat', state.spectators || [], (s) => ({
      label: `👁 ${esc(s.username)}${me(s)}`,
      note: s.admitted ? 'pääsee seuraavaan peliin' : s.benched ? 'poistettu pelistä' : '',
      actions: hostOn(s) ? [
        s.admitted ? ['unadmit', 'Peru pääsy'] : ['admit', playing ? 'Seuraavaan peliin' : 'Päästä peliin'],
        ['block', 'Estä', true],
      ] : [],
    }));
    if (amIHost) {
      section('Estetyt', state.blocked || [], (b) => ({
        label: `⛔ ${esc(b.username)}`, note: '', actions: [['unblock', 'Poista esto']],
      }));
    }
  }

  function renderTable(state, myUserId, diceValues, onPick, devUpper, hideUsed, onToggleHideUsed, ownCols, onToggleOwnCols) {
    const S_ = S();
    const tableEl = document.getElementById('mpScoreTable');
    const six = state.variant.sixDice;
    tableEl.classList.toggle('twGrid', !!state.variant.twenty);
    tableEl.classList.toggle('fkGrid', !!state.variant.fiveK);
    tableEl.classList.toggle('ceGrid', !!state.variant.ceelo);
    if (window.RoomRules.turnScored(state.variant)) {
      /* Taulu piirretään joka tilasta uudestaan, joten 5000:n historianauhojen
         vierityskohdat otetaan talteen ja palautetaan piirron jälkeen. */
      const hist = state.variant.fiveK ? histScrolls(tableEl) : null;
      tableEl.innerHTML = state.variant.ceelo ? ceeloTable(state) : state.variant.twenty ? twentyTable(state) : fiveKTable(state);
      if (hist) restoreHistScrolls(tableEl, hist);
      tableEl.querySelectorAll('[data-rp-key]').forEach((el) => {
        el.addEventListener('click', () => window.Replay.openKey(el.dataset.rpKey));
      });
      if (state.variant.twenty) twentyScroll(state, tableEl);
      return;
    }
    const twoCol = state.variant.twoCol;
    const isMyTurn = state.status === 'playing' && state.players[state.current] && state.players[state.current].userId === myUserId;
    /* Oman heiton aikana rivit eivät ole valittavissa: tila kantaa vielä
       edellisen heiton nopat (MpGame.myRollActive). */
    const hasRolled = state.rollsUsed > 0 && !myRollActive();
    /* Järjestysjatsissa valittavissa on vain seuraava tyhjä rivi. */
    const ordered = !!state.variant.ordered;
    const pickable = (e, id) => !ordered || S_.nextOrdered(e.sc, six) === id;
    const B = S_.upperBase(six);
    const sgn = (x) => (x > 0 ? '+' : '') + x;
    const lm = state.lastMark;
    const isLast = (e, id) => !!lm && lm.seatId === e.p.seatId && lm.col === e.ci && lm.categoryId === id;
    /* Uusinnat päällä: merkinnässä, jonka heitot laite muistaa, on ▶. */
    const rp = (e, id) => replayOn() && window.Replay.has(e.p.seatId, e.ci, id);
    const rpAttr = (e, id) => rp(e, id) ? ` data-rp-seat="${esc(e.p.seatId)}" data-rp-col="${e.ci}" data-rp-cat="${id}"` : '';
    const rpMark = (e, id) => rp(e, id) ? '<span class="rpMark">▶</span>' : '';
    /* Juokseva erotus bonustahtiin: merkityt yläkerran rivit verrattuna
       upperBase-kappaleeseen kutakin (3, 6 nopalla 4). */
    const upperDiff = (sc) => {
      const done = S_.UPPER.filter((u) => sc[u.id] !== undefined);
      return done.length ? done.reduce((a, u) => a + sc[u.id] - B * u.n, 0) : null;
    };
    const diffTag = (sc) => {
      const d = upperDiff(sc);
      if (d === null) return '';
      return ` <span class="devTag ${d >= 0 ? 'pos' : 'neg'}">${d === 0 ? '±0' : sgn(d)}</span>`;
    };
    /* "Piilota käytetyt" (🙈) ja "vain omat sarakkeet" (👤) ovat tämän
       laitteen paikallisia asetuksia, ja ne koskevat laitteen omaa paikkaa:
       vuorossa olevaa, jos se on tämän laitteen (offline aina, verkossa
       myös vieras), muuten tilin omaa. Laitteella pelaava näkee siis aina
       sen pelaajan rivit, jonka vuoro on. */
    const curSeat = state.players[state.current];
    const myPlayer = (curSeat && curSeat.userId === myUserId && state.status === 'playing')
      ? curSeat : state.players.find((p) => p.userId === myUserId && !p.guest);
    const hideUsedNow = hideUsed && !!myPlayer;
    const ownMode = ownCols && !!myPlayer;
    const rowHidden = (cat) => hideUsedNow && myPlayer.scs.every((sc) => sc[cat.id] !== undefined);

    /* litistetty lista: yksi entry per pelaaja (tai kaksi jos tuplasarake) —
       ownMode-tilassa vain oman paikan sarake(et). */
    const entries = [];
    state.players.forEach((p, pi) => {
      if (ownMode && p.seatId !== myPlayer.seatId) return;
      p.scs.forEach((sc, ci) => entries.push({ p, pi, sc, ci }));
    });
    const bankTagFor = (p) => state.variant.bank && (p.bank || 0) > 0 ? ` <span class="devTag pos">💰${p.bank}</span>` : '';
    const hdrBtns = `<div class="hdrBtns">
        <button class="hdrBtn ${hideUsed ? 'on' : ''}" id="mpBtnHideUsed" title="Piilota jo täyttämäni rivit (paikallinen)">🙈</button>
        <button class="hdrBtn ${ownCols ? 'on' : ''}" id="mpBtnOwnCols" title="Näytä vain omat sarakkeeni (paikallinen)">👤</button>
      </div>`;

    let h = '<thead>';
    if (!twoCol) {
      h += `<tr><th>${hdrBtns}</th>`;
      entries.forEach((e) => {
        h += `<th class="${e.pi === state.current && state.status === 'playing' ? 'cur' : ''}"><span class="pdot" style="background:${e.p.color}"></span>${esc(e.p.username)}${bankTagFor(e.p)}</th>`;
      });
      h += '</tr>';
    } else {
      const seen = new Set();
      h += `<tr><th rowspan="2">${hdrBtns}</th>`;
      entries.forEach((e) => {
        if (seen.has(e.pi)) return; seen.add(e.pi);
        h += `<th colspan="2" class="${e.pi === state.current && state.status === 'playing' ? 'cur' : ''}"><span class="pdot" style="background:${e.p.color}"></span>${esc(e.p.username)}${bankTagFor(e.p)}</th>`;
      });
      h += '</tr><tr>';
      entries.forEach((e) => {
        h += `<th class="colHead ${e.pi === state.current && state.status === 'playing' ? 'cur' : ''}">${e.ci === 0 ? 'I' : 'II'}</th>`;
      });
      h += '</tr>';
    }
    h += '</thead><tbody>';

    const cell = (e, cat, devMode) => {
      const v = e.sc[cat.id];
      if (v !== undefined) {
        const disp = devMode ? sgn(v - B * cat.n) : (v === 0 ? '—' : v);
        const fade = hideUsedNow && e.p.seatId === myPlayer.seatId ? ' fadeUsed' : '';
        const last = isLast(e, cat.id) ? ' lastMark' : '';
        return `<td class="filled ${v === 0 && !devMode ? 'zero' : ''}${fade}${last}${rp(e, cat.id) ? ' rp' : ''}"${rpAttr(e, cat.id)}>${disp}${rpMark(e, cat.id)}</td>`;
      } else if (e.pi === state.current && state.status === 'playing' && isMyTurn && hasRolled && pickable(e, cat.id)) {
        const pot = S_.scoreCat(cat.id, diceValues, six);
        const disp = devMode ? sgn(pot - B * cat.n) : (pot > 0 ? pot : '');
        const cls = cat.n
          ? (pot - B * cat.n >= 0 ? 'avail' : 'availzero')
          : (pot >= 15 ? 'avail hot' : pot > 0 ? 'avail' : 'availzero');
        return `<td class="${cls}" data-cat="${cat.id}" data-col="${e.ci}">${disp}</td>`;
      }
      return '<td></td>';
    };
    const row = (cat) => {
      if (rowHidden(cat)) return '';
      const devMode = devUpper && !!cat.n;
      return `<tr><td>${cat.name}</td>${entries.map((e) => cell(e, cat, devMode)).join('')}</tr>`;
    };

    h += `<tr class="section"><th>Yläkerta</th>${entries.map(() => '<td></td>').join('')}</tr>`;
    if (ownMode) {
      /* Kompakti ruudukko per sarake (sama asettelu kuin yksinpelin
         ucGrid/ug-luokat, ks. js/ui.js renderTable) sen sijaan että
         yläkerran 6 riviä veisivät tilaa kun näytössä on vain 1-2 saraketta. */
      const grids = entries.map((e) => {
        const done = S_.UPPER.every((u) => e.sc[u.id] !== undefined);
        if (hideUsedNow && done) return '';
        const tag = twoCol ? `<div class="ucColTag">${e.ci === 0 ? 'I' : 'II'}</div>` : '';
        const cells = S_.UPPER.map((u) => {
          const v = e.sc[u.id];
          if (v !== undefined) {
            const t = devUpper ? sgn(v - B * u.n) : (v === 0 ? '—' : v);
            return `<div class="ug filled${hideUsedNow ? ' fadeUsed' : ''}${isLast(e, u.id) ? ' lastMark' : ''}${rp(e, u.id) ? ' rp' : ''}"${rpAttr(e, u.id)}><span class="n">${u.n}:</span><span>${t}${rpMark(e, u.id)}</span></div>`;
          } else if (e.pi === state.current && state.status === 'playing' && isMyTurn && hasRolled && pickable(e, u.id)) {
            const pot = S_.scoreCat(u.id, diceValues, six);
            const t = devUpper ? sgn(pot - B * u.n) : (pot > 0 ? pot : '');
            const cls = pot - B * u.n >= 0 ? 'avail' : 'availzero';
            return `<div class="ug ${cls}" data-cat="${u.id}" data-col="${e.ci}"><span class="n">${u.n}:</span><span>${t}</span></div>`;
          }
          return `<div class="ug dim"><span class="n">${u.n}:</span></div>`;
        }).join('');
        return tag + `<div class="ucGrid">${cells}</div>`;
      }).join('');
      if (grids) h += `<tr><td class="ucWrap" colspan="${entries.length + 1}">${grids}</td></tr>`;
    } else {
      S_.UPPER.forEach((c) => h += row(c));
    }
    h += `<tr class="sumRow"><td>Summa</td>${entries.map((e) => `<td>${S_.upperSum(e.sc)} / ${S_.bonusLimit(six)}${diffTag(e.sc)}</td>`).join('')}</tr>`;
    h += `<tr class="bonusRow"><td>Bonus (+${S_.bonusValue(six)})</td>${entries.map((e) => `<td>${S_.bonusOf(e.sc, six) || '–'}</td>`).join('')}</tr>`;
    h += `<tr class="section"><th>Alakerta</th>${entries.map(() => '<td></td>').join('')}</tr>`;
    S_.lowerCats(six).forEach((c) => h += row(c));
    h += `<tr class="totalRow"><td>YHTEENSÄ</td>${entries.map((e) => `<td>${S_.totalOf(e.sc, six)}</td>`).join('')}</tr>`;
    if (twoCol && !ownMode) {
      h += `<tr class="totalRow"><td>YHT. I+II</td>${state.players.map((p) => `<td colspan="2">${S_.playerTotal(p, six)}</td>`).join('')}</tr>`;
    }
    if (twoCol && ownMode && myPlayer) {
      h += `<tr class="totalRow"><td>YHT. I+II</td><td colspan="2">${S_.playerTotal(myPlayer, six)}</td></tr>`;
    }
    if (ownMode && state.players.length > 1) {
      /* Vaikka vain omat sarakkeet näkyvät yksityiskohtaisesti, näytetään
         silti kaikkien pelaajien kokonaispisteet yhdellä rivillä kullekin
         — muuten "kuinka paljon johdan/hävitän" -tieto katoaisi kokonaan. */
      h += `<tr class="section"><th>Kaikki pelaajat</th>${entries.map(() => '<td></td>').join('')}</tr>`;
      state.players.forEach((p) => {
        h += `<tr class="allTot"><td><span class="pdot" style="background:${p.color}"></span>${esc(p.username)}</td><td colspan="${entries.length}"><b>${S_.playerTotal(p, six)}</b>${p.seatId === state.players[state.current]?.seatId && state.status === 'playing' ? ' · vuorossa' : ''}</td></tr>`;
      });
    }
    h += '</tbody>';
    tableEl.innerHTML = h;
    tableEl.querySelectorAll('[data-cat]').forEach((el) => {
      el.addEventListener('click', () => onPick(el.dataset.cat, parseInt(el.dataset.col || '0', 10), el));
    });
    tableEl.querySelectorAll('[data-rp-seat]').forEach((el) => {
      el.addEventListener('click', () => window.Replay.open(el.dataset.rpSeat, parseInt(el.dataset.rpCol, 10), el.dataset.rpCat));
    });
    const hideBtn = document.getElementById('mpBtnHideUsed');
    if (hideBtn && onToggleHideUsed) hideBtn.addEventListener('click', onToggleHideUsed);
    const ownBtn = document.getElementById('mpBtnOwnCols');
    if (ownBtn && onToggleOwnCols) ownBtn.addEventListener('click', onToggleOwnCols);
  }

  /* 5000:n tilannetaulu (table.fkGrid, ks. css/multiplayer.css): pelaajien
     summat, vuorot ja matka tavoitteeseen, ja alla pisteytys. Pöytäkirjaa ei
     ole. Viimeisintä merkintää ei korosteta: pelaajalla on vain yksi ruutu,
     joten korostus ei kerro mitään (merkintä näkyy pelaajarivin sirussa).
     Vuorot lasketaan vuoron alusta: vuorossa olevan luvussa on mukana menossa
     oleva vuoro, joten ensimmäinen vuoro näkyy 1:nä eikä 0:na (p.turns kasvaa
     vasta vuoron päättyessä).
     Pelaajan alla on hänen vuorohistoriansa (laitteen näkemät vuorot,
     Replay.turns): pankitettu potti tai tyhjän heiton "—", ja uusinnat
     päällä ▶. Historia on yhden rivin nauha (.fkHist), jota vieritetään
     sivusuunnassa pelaajakohtaisesti, joten taulu ei kasva pelin edetessä.
     Sarakkeet ovat kiinteät (table-layout:fixed), jottei pitkä nauha levitä
     taulua näytön yli; siksi pisteytysrivit ovat yhtenä soluna. */
  function fiveKTable(state) {
    const K = S().FIVEK;
    const six = state.variant.sixDice;
    const playing = state.status === 'playing';
    const turns = window.Replay ? window.Replay.turns() : [];
    let h = '<thead><tr><th>5000</th><th>Summa</th><th>Vuorot</th></tr></thead><tbody>';
    state.players.forEach((p, i) => {
      const cur = playing && i === state.current;
      const pct = Math.min(100, Math.round((p.total || 0) / K.TARGET * 100));
      const note = !p.total ? ' <span class="devTag neg">ei avattu</span>'
        : p.total >= K.TARGET ? ' <span class="devTag pos">maalissa</span>' : '';
      h += `<tr class="fkRow${cur ? ' cur' : ''}"><td><span class="pdot" style="background:${p.color}"></span>${esc(p.username)}${cur ? ' · vuorossa' : ''}</td>` +
        `<td class="filled"><b>${p.total || 0}</b>${note}<div class="fkBar"><i style="width:${pct}%"></i></div></td>` +
        `<td>${(p.turns || 0) + (cur ? 1 : 0)}</td></tr>`;
      const mine = turns.filter((t) => t.seatId === p.seatId);
      if (mine.length) {
        h += `<tr class="fkTurns"><td colspan="3"><div class="fkHist" data-seat="${esc(p.seatId)}">${mine.map((t) => {
          const rp = replayOn() && t.replay;
          const tip = t.bust ? `Tyhjä heitto${t.lost ? ', potti ' + t.lost + ' menetettiin' : ''}` : 'Pankkiin';
          return `<span class="fkTurn${t.bust ? ' bust' : ''}${rp ? ' rp' : ''}" title="${tip}${rp ? ' · toista heitot' : ''}"` +
            `${rp ? ` data-rp-key="${esc(t.key)}"` : ''}>${t.bust ? '—' : t.pts}${rp ? '<span class="rpMark">▶</span>' : ''}</span>`;
        }).join('')}</div></td></tr>`;
      }
    });
    if (playing && state.players.some((p) => (p.total || 0) >= K.TARGET)) {
      h += '<tr class="section"><th colspan="3">Loppukierros — jokainen pelaa yhtä monta vuoroa</th></tr>';
    }
    const rule = (name, pts) => `<tr class="fkRule"><td colspan="3"><div class="fkRuleIn"><span>${name}</span><span>${pts}</span></div></td></tr>`;
    h += '<tr class="section"><th colspan="3">Pisteet</th></tr>';
    h += rule('Ykkönen', K.ONE) + rule('Vitonen', K.FIVE);
    h += rule('Kolme samaa', 'silmäluku × 100') + rule('Kolme ykköstä', 1000);
    h += rule(`Neljäs${six ? ', viides ja kuudes' : ' ja viides'} sama`, 'tuplaa');
    h += rule(`Suora ${six ? '1–6' : '1–5 tai 2–6'} yhdellä heitolla`, six ? K.STRAIGHT6 : K.STRAIGHT5);
    if (six) h += rule('Kolme paria yhdellä heitolla', K.THREE_PAIRS);
    h += rule('Avaus: ensimmäinen pankitus vähintään', K.OPEN);
    h += rule('Tyhjä heitto', 'potti nollautuu');
    return h + '</tbody>';
  }

  /* 5000:n historianauhojen vierityskohdat paikoittain ennen uutta piirtoa:
     { seatId: { left, atEnd } }. atEnd = nauha oli vieritetty loppuun. */
  function histScrolls(tableEl) {
    const out = {};
    tableEl.querySelectorAll('.fkHist').forEach((el) => {
      out[el.dataset.seat] = { left: el.scrollLeft, atEnd: el.scrollLeft + el.clientWidth >= el.scrollWidth - HIST_END_SLACK };
    });
    return out;
  }

  /* Piirron jälkeen: lopussa ollut (tai uusi) nauha seuraa loppua, jotta uusin
     vuoro näkyy; käsin taaksepäin vieritetty pysyy kohdassaan eikä hyppää. */
  function restoreHistScrolls(tableEl, prev) {
    tableEl.querySelectorAll('.fkHist').forEach((el) => {
      const p = prev[el.dataset.seat];
      el.scrollLeft = !p || p.atEnd ? el.scrollWidth : p.left;
    });
  }

  /* 20 heiton ruudukko (table.twGrid, ks. css/multiplayer.css): pelaajat
     sarakkeina ja vuorot 1–20 riveinä, jotta kapealla näytöllä mikään ei
     rivity sivusuuntaan. Otsikkorivi pysyy vieritettäessä ylhäällä, ja siinä
     on pelaajan nimi, summa ja heittojen keskiarvo (summa / pelatut heitot),
     heittopankilla myös pankin heitot (💰); pelattujen heittojen määrän näkee
     ruudukon rivinumeroista. Ruudun pisteet tulevat laitteen näkemistä
     vuoroista (Replay.turns, avain seatId|fk|n): palvelin säilyttää vain
     summan ja vuorojen määrän, joten vuoro, jota laite ei nähnyt (liittyi
     kesken, tallennus ei ollut käytössä), näkyy pisteenä "·".
     Uusinnat päällä ruudussa on ▶. Vuorossa olevan seuraava ruutu on
     kehystetty; viimeisintä merkintää ei korosteta (se näkyy pelaajarivin
     sirussa). Alarivin sääntöteksti seuraa varianttia: pikajatsina vuorossa
     on yksi heitto, heittopankilla käyttämättömät heitot säästyvät. */
  function twentyTable(state) {
    const S_ = S();
    const N = S_.TWENTY_TURNS;
    const six = state.variant.sixDice;
    const quick = !!state.variant.quick, bankOn = !!state.variant.bank;
    const playing = state.status === 'playing';
    const cats = S_.allCats(six);
    const seen = {};
    (window.Replay ? window.Replay.turns() : []).forEach((t) => { seen[t.key] = t; });
    const curSeat = playing ? state.players[state.current] : null;
    const nowN = curSeat ? (curSeat.turns || 0) + 1 : 0;
    const avg = (p) => {
      const done = p.turns || 0;
      return done ? ((p.total || 0) / done).toFixed(1).replace('.', ',') : '–';
    };
    let h = '<thead><tr><th>#</th>';
    state.players.forEach((p, i) => {
      const cur = playing && i === state.current;
      h += `<th class="${cur ? 'cur' : ''}">` +
        `<span class="twName"><span class="pdot" style="background:${p.color}"></span>${esc(p.username)}</span>` +
        `<span class="twTot">${p.total || 0}</span>` +
        `<span class="twMeta" title="Keskiarvo / heitto">⌀ <b>${avg(p)}</b></span>` +
        (bankOn ? `<span class="twMeta" title="Pankissa olevat heitot">💰 <b>${p.bank || 0}</b></span>` : '') + '</th>';
    });
    h += '</tr></thead><tbody>';
    for (let n = 1; n <= N; n++) {
      h += `<tr class="${n === nowN ? 'twNow' : ''}" data-n="${n}"><td>${n}</td>`;
      state.players.forEach((p) => {
        const done = p.turns || 0;
        if (n > done) {
          h += `<td class="${curSeat && curSeat.seatId === p.seatId && n === nowN ? 'twNext' : ''}"></td>`;
          return;
        }
        const t = seen[p.seatId + '|fk|' + n];
        if (!t) {
          h += '<td class="twCell unk" title="Tämä laite ei nähnyt vuoroa">·</td>';
          return;
        }
        const rp = replayOn() && t.replay;
        const cat = cats.find((c) => c.id === t.categoryId);
        const tip = (t.pts && cat ? cat.name : 'Ei yhdistelmää') + (rp ? ' · toista heitot' : '');
        h += `<td class="twCell${t.pts ? '' : ' bust'}${rp ? ' rp' : ''}" title="${esc(tip)}"${rp ? ` data-rp-key="${esc(t.key)}"` : ''}>` +
          `${t.pts || '—'}${rp ? '<span class="rpMark">▶</span>' : ''}</td>`;
      });
      h += '</tr>';
    }
    const how = quick
      ? `Vuorossa yksi heitto ${state.diceCount || S_.QUICK_DICE} nopalla. Vuoro saa parhaan yhdistelmän pisteet heiton parhaista ${S_.pickCount(six)} nopasta`
      : 'Vuorossa kolme heittoa. Vuoro saa heittonsa parhaan yhdistelmän pisteet';
    const bankRule = bankOn ? ' Käyttämättä jääneet heitot menevät pankkiin (💰), josta saa myöhemmin lisäheittoja.' : '';
    h += `<tr class="fkRule"><td colspan="${state.players.length + 1}">${how} (alakerran rivit ilman Sattumaa), ja samaa riviä saa käyttää monta kertaa. Heitto ilman yhdistelmää antaa 0.${bankRule} ⌀ = pisteiden keskiarvo pelattua heittoa kohti.</td></tr>`;
    return h + '</tbody>';
  }

  /* Vierittää 20 heiton ruudukon niin, että vuorossa oleva rivi on näkyvissä
     otsikon alla. Vain kun vuoro vaihtuu (twScrollKey), jottei jokainen
     tilapäivitys kumoa pelaajan omaa vieritystä. */
  function twentyScroll(state, tableEl) {
    const now = tableEl.querySelector('tr.twNow');
    const board = document.getElementById('board');
    if (!now || !board || !board.clientHeight) return;
    const key = state.id + '|' + state.current + '|' + now.dataset.n;
    if (key === twScrollKey) return;
    twScrollKey = key;
    const head = tableEl.tHead ? tableEl.tHead.offsetHeight : 0;
    board.scrollTop = Math.max(0, now.offsetTop - head - now.offsetHeight * 2);
  }

  /* 5000:n vuoron tilanne pikavalintojen paikalla: potti, valinnan pisteet
     ja pankitusnappi. Muille kuin vuorossa olevalle samat tiedot ilman
     nappia. Heiton aikana (rolling, ks. renderQuickPicks) näkyy vain potti,
     joka heittoon lähti (fkRollPot): edellinen potti ja valinta, jotka
     heitto siirtää pottiin. Palvelimen uutta tilaa ei näytetä ennen kuin
     nopat ovat pysähtyneet, koska tyhjä heitto nollaa sen potin. */
  let fkRollPot = null; /* { current, pot } */
  function fiveKPicks(state, isMyTurn, rolling, qpEl, hintEl, onPick) {
    const f = state.fiveK;
    const pill = (text, cls) => { const e = document.createElement('button'); e.className = 'qp ' + cls; e.textContent = text; qpEl.appendChild(e); return e; };
    const showHint = () => { if (hintEl) hintEl.style.display = ''; };
    if (state.status !== 'playing' || !f) { fkRollPot = null; showHint(); return; }
    if (rolling) {
      const carried = fkRollPot && fkRollPot.current === state.current ? fkRollPot.pot : 0;
      if (!carried) { showHint(); return; }
      const p = pill(`Potti ${carried}`, 'watch');
      p.disabled = true; p.tabIndex = -1;
      qpEl.classList.add('show');
      if (hintEl) hintEl.style.display = 'none';
      return;
    }
    if (state.rollsUsed === 0) { fkRollPot = null; showHint(); return; }
    fkRollPot = { current: state.current, pot: f.pot + f.sel };
    const info = pill(`Potti ${f.pot}` + (f.sel ? ` + ${f.sel}` : ''), 'watch');
    info.disabled = true; info.tabIndex = -1;
    if (f.canBank) {
      const b = pill(`💰 Pankkiin ${f.bankValue}`, isMyTurn ? 'blink' : 'watch');
      if (isMyTurn) b.addEventListener('click', () => onPick('bank', 0, b));
      else { b.disabled = true; b.tabIndex = -1; }
    } else {
      const o = pill(`Avaukseen ${f.open} · nyt ${f.bankValue}`, 'watch');
      o.disabled = true; o.tabIndex = -1;
    }
    qpEl.classList.add('show');
    if (hintEl) hintEl.style.display = 'none';
  }

  /* Cee-lon ruudukko (table.ceGrid): pelaajat sarakkeina, kierrokset riveinä
     uusin ylimpänä. Ruudussa on kierroksen tulos, uusinnoista jokainen
     allekkain; kierroksen voittaja on korostettu. Pisteen tulos on pelkkä
     silmäluku. Tulokset tulevat palvelimen tilasta, joten ne näkyvät myös
     kesken tulleelle; ▶ vain niissä, joiden heitot laite on nähnyt. */
  function ceeloTable(state) {
    const S_ = S();
    const c = state.ceelo || { target: S_.CEELO.TARGET, rounds: [] };
    const playing = state.status === 'playing';
    const curSeat = playing ? state.players[state.current] : null;
    let h = '<thead><tr><th>#</th>';
    state.players.forEach((p, i) => {
      h += `<th class="${playing && i === state.current ? 'cur' : ''}">` +
        `<span class="twName"><span class="pdot" style="background:${p.color}"></span>${esc(p.username)}</span>` +
        `<span class="twTot">${p.total || 0}<small>/${c.target}</small></span></th>`;
    });
    h += '</tr></thead><tbody>';
    c.rounds.slice().reverse().forEach((r) => {
      const open = playing && !r.winner;
      h += `<tr class="${open ? 'twNow' : ''}"><td>${r.no}</td>`;
      state.players.forEach((p) => {
        const hands = r.hands[p.seatId] || [];
        const out = open && !r.alive.includes(p.seatId);
        const next = open && curSeat && curSeat.seatId === p.seatId;
        h += `<td class="${r.winner === p.seatId ? 'ceWin' : ''}${out ? ' ceOut' : ''}${next ? ' twNext' : ''}">` + hands.map((x) => {
          const hand = S_.ceeloResult(x.dice);
          const key = p.seatId + '|fk|' + x.n;
          const rp = replayOn() && window.Replay.hasKey(key);
          return `<span class="ceHand${rp ? ' rp' : ''}" title="${hand.name} (${x.dice.join('-')})${rp ? ' · toista heitot' : ''}"` +
            `${rp ? ` data-rp-key="${esc(key)}"` : ''}>${hand.short}${rp ? '<span class="rpMark">▶</span>' : ''}</span>`;
        }).join('') + '</td>';
      });
      h += '</tr>';
    });
    const span = state.players.length + 1;
    const rule = (name, note) => `<tr class="fkRule"><td colspan="${span}"><div class="fkRuleIn"><span>${name}</span><span>${note}</span></div></td></tr>`;
    h += `<tr class="section"><th colspan="${span}">Tulokset parhaasta alkaen</th></tr>`;
    h += rule('4-5-6', 'voittaa kierroksen heti') + rule('Kolme samaa', 'suurempi voittaa') +
      rule('Pari + piste', 'irtonoppa ratkaisee') + rule('Muu heitto', 'ei tulosta') + rule('1-2-3', 'häviää, vuoro päättyy');
    h += rule('Vuorossa', `enintään ${S_.CEELO.ROLLS} heittoa`) + rule('Pidä tulos tai yritä uudestaan', 'viimeisin jää') +
      rule('Tasatulos', 'parhaat uusivat') + rule('Pelin voittaa', `${c.target} kierrosta`);
    return h + '</tbody>';
  }

  /* Cee-lon tilanne pikavalintojen paikalla: heiton tulos, jonka vuorossa
     oleva pitää napauttamalla, ja kierroksen johtaja tai uusinnan pelaajat.
     Pitämistä tarjotaan vain, kun tulos on vähintään yhtä hyvä kuin
     kierroksen paras: huonompi häviäisi varmasti. */
  function ceeloPicks(state, isMyTurn, rolling, qpEl, hintEl, onPick) {
    const S_ = S();
    const r = state.ceelo && state.ceelo.rounds[state.ceelo.rounds.length - 1];
    if (hintEl) hintEl.style.display = '';
    if (state.status !== 'playing' || rolling || !r) return;
    const name = (id) => { const p = state.players.find((x) => x.seatId === id); return p ? p.username : ''; };
    const texts = [];
    const hand = (id) => S_.ceeloResult(r.hands[id][r.hands[id].length - 1].dice);
    const best = Math.max(-1, ...r.done.map((id) => hand(id).rank));
    if (state.rollsUsed > 0) {
      const now = S_.ceeloHand(state.diceValues);
      if (now && isMyTurn && now.rank >= best) {
        const b = document.createElement('button');
        b.className = 'qp blink';
        b.textContent = `✓ Pidä: ${now.name}`;
        b.addEventListener('click', () => onPick('ceelo', 0, b));
        qpEl.appendChild(b);
      } else texts.push(now ? now.name + (now.rank < best ? ' · ei riitä' : '') : `${state.diceValues.join('-')} · ei tulosta`);
    }
    if (r.done.length) {
      const top = r.done.filter((id) => hand(id).rank === best);
      if (best >= 0) texts.push(`Johdossa ${top.map(name).join(', ')} · ${hand(top[0]).name}`);
    } else if (r.alive.length < state.players.length || Object.keys(r.hands).length) {
      texts.push(`Uusinta: ${r.alive.map(name).join(', ')}`);
    }
    if (!texts.length && !qpEl.children.length) return;
    texts.forEach((t) => {
      const e = document.createElement('button');
      e.className = 'qp watch';
      e.textContent = t;
      e.disabled = true; e.tabIndex = -1;
      qpEl.appendChild(e);
    });
    qpEl.classList.add('show');
    if (hintEl) hintEl.style.display = 'none';
  }

  /* ---------- Pikavalinnat ---------- */
  /* Sattuman hyvä tulos: summa, johon yksi heitto (parhaat k noppaa n:stä)
     yltää lähimpänä yhtä kertaa kymmenestä. Lasketaan tarkasti käymällä
     läpi jokainen silmälukujen jakauma (n = 10: 3003 kpl) ja muistetaan. */
  const CHANCE_GOOD_SHARE = 0.1;
  const chanceGoodMemo = {};
  function chanceGood(n, k) {
    const memoKey = n + '/' + k;
    if (chanceGoodMemo[memoKey]) return chanceGoodMemo[memoKey];
    const fact = [1];
    for (let i = 1; i <= n; i++) fact[i] = fact[i - 1] * i;
    const bySum = {};
    const counts = [];
    (function walk(face, left) {
      if (face === 1) {
        counts[1] = left;
        let ways = fact[n], sum = 0, take = k;
        for (let f = 6; f >= 1; f--) { ways /= fact[counts[f]]; const t = Math.min(take, counts[f]); sum += t * f; take -= t; }
        bySum[sum] = (bySum[sum] || 0) + ways;
        return;
      }
      for (let c = 0; c <= left; c++) { counts[face] = c; walk(face - 1, left - c); }
    })(6, n);
    const total = Math.pow(6, n);
    let atLeast = 0, best = 6 * k, bestGap = Infinity;
    for (let sum = 6 * k; sum >= k; sum--) {
      atLeast += (bySum[sum] || 0) / total;
      const gap = Math.abs(atLeast - CHANCE_GOOD_SHARE);
      if (gap < bestGap) { bestGap = gap; best = sum; }
    }
    return (chanceGoodMemo[memoKey] = best);
  }

  /* Pikavalinnat näkyvät myös muille kuin vuorossa olevalle (katsoville
     pelaajille ja katsojille), mutta vasta kun heiton toisto on päättynyt,
     ettei tulos paljastu ennen noppia, eikä niitä voi valita (.qp.watch).
     Jokainen pallura kantaa rivinsä (data-cat, data-col), jotta merkinnän
     animaatio löytää valitun (mp-main.js:n animateMark). */
  function renderQuickPicks(state, myUserId, diceValues, devUpper, onPick) {
    const S_ = S();
    const qpEl = document.getElementById('quickPicks');
    const hintEl = document.getElementById('hint');
    if (!qpEl) return;
    qpEl.innerHTML = '';
    qpEl.classList.remove('show');
    const isMyTurn = state.status === 'playing' && state.players[state.current] && state.players[state.current].userId === myUserId;
    /* Muille piilossa heiton toiston ajan, vuorossa olevalle oman heiton ajan. */
    const rolling = isMyTurn ? myRollActive()
      : !!(window.Dice3D && window.Dice3D.isRolling && window.Dice3D.isRolling());
    const watch = !isMyTurn;
    if (state.variant.ceelo) { ceeloPicks(state, isMyTurn, rolling, qpEl, hintEl, onPick); return; }
    if (state.variant.fiveK) { fiveKPicks(state, isMyTurn, rolling, qpEl, hintEl, onPick); return; }
    if (state.status !== 'playing' || state.rollsUsed === 0 || rolling) { if (hintEl) hintEl.style.display = ''; return; }
    const six = state.variant.sixDice;
    const p = state.players[state.current];
    /* Järjestysjatsissa ja 20 heitossa rivi valitaan automaattisesti
       (seuraava rivi tai heiton paras), joten pallura on yksi: merkitse. */
    if (state.variant.ordered || state.variant.twenty) {
      const pick = state.variant.twenty ? S_.bestCat(diceValues, six) : (() => {
        const id = S_.nextOrdered(p.scs[0], six);
        const cat = S_.allCats(six).find((c) => c.id === id);
        return cat ? { id, name: cat.name, pts: S_.scoreCat(id, diceValues, six) } : null;
      })();
      if (!pick) { if (hintEl) hintEl.style.display = ''; return; }
      const el = document.createElement('button');
      el.className = 'qp' + (watch ? ' watch' : pick.pts > 0 ? ' blink' : '');
      el.dataset.cat = pick.id;
      el.dataset.col = 0;
      el.textContent = pick.pts === 0 && state.variant.twenty ? 'Ei yhdistelmää —' : `${pick.name} ${pick.pts === 0 ? '—' : pick.pts}`;
      if (watch) { el.disabled = true; el.tabIndex = -1; }
      else el.addEventListener('click', () => onPick(pick.id, 0, el));
      qpEl.appendChild(el);
      qpEl.classList.add('show');
      if (hintEl) hintEl.style.display = 'none';
      return;
    }
    const B = S_.upperBase(six);
    const cands = [];
    const lowerOrder = {};
    S_.lowerCats(six).forEach((c, i) => lowerOrder[c.id] = 100 + i);
    const ord = (id) => id === 'yatzy6' ? 0 : id === 'yatzy' ? 1 : id === 'chance' ? 1000 : lowerOrder[id];
    S_.lowerCats(six).forEach((c) => {
      const pts = S_.scoreCat(c.id, diceValues, six);
      if (pts <= 0) return;
      p.scs.forEach((sc, ci) => {
        if (sc[c.id] !== undefined) return;
        cands.push({ id: c.id, label: c.name + ' ' + pts, pts, ci, ord: ord(c.id), blinkExtra: false });
      });
    });
    S_.UPPER.forEach((u) => {
      const pts = S_.scoreCat(u.id, diceValues, six);
      const d = pts - B * u.n;
      if (pts <= 0 || d < 0) return;
      const val = devUpper ? (d > 0 ? '+' : '') + d : pts;
      p.scs.forEach((sc, ci) => {
        if (sc[u.id] !== undefined) return;
        cands.push({ id: u.id, label: u.n + ': ' + val, pts, ci, ord: 10 + u.n, blinkExtra: d > 0 });
      });
    });
    /* Järjestys: Yatzyt ensin, sitten yläkerta silmäluvun mukaan, muut
       alakerran rivit suurimmasta pistemäärästä pienimpään (tasapisteissä
       pöytäkirjan järjestys) ja sattuma aina viimeisenä. */
    const grp = (c) => (c.ord < 10 ? 0 : c.ord < 100 ? 1 : c.ord < 1000 ? 2 : 3);
    cands.sort((a, b) => grp(a) - grp(b) || (grp(a) === 2 ? b.pts - a.pts : 0) || a.ord - b.ord || a.ci - b.ci);
    if (!cands.length) { if (hintEl) hintEl.style.display = ''; return; }
    const goodChance = chanceGood(state.diceCount || (six ? 6 : 5), six ? 6 : 5);
    const FULLUSE = new Set(['small', 'large', 'straight6', 'full', 'bighouse', 'twotriples', 'threepairs', 'yatzy', 'yatzy6']);
    cands.forEach((c) => {
      const el = document.createElement('button');
      /* Sattuma on aina tarjolla, joten se vilkkuu vain hyvällä summalla. */
      const blink = !watch && (c.id === 'chance' ? c.pts >= goodChance
        : FULLUSE.has(c.id) || c.pts >= 20 || c.blinkExtra);
      el.className = 'qp' + (blink ? ' blink' : '') + (watch ? ' watch' : '');
      el.dataset.cat = c.id;
      el.dataset.col = c.ci;
      el.textContent = c.label;
      if (state.variant.twoCol) {
        const sup = document.createElement('span');
        sup.className = 'colSup';
        sup.textContent = c.ci === 0 ? 'I' : 'II';
        el.appendChild(sup);
      }
      if (watch) { el.disabled = true; el.tabIndex = -1; }
      else el.addEventListener('click', () => onPick(c.id, c.ci, el));
      qpEl.appendChild(el);
    });
    qpEl.classList.add('show');
    if (hintEl) hintEl.style.display = 'none';
  }

  function updateControls(state, myUserId) {
    const rollBtn = document.getElementById('rollBtn');
    const rollsEl = document.getElementById('rollsLeft');
    const badge = document.getElementById('turnBadge');
    const isMyTurn = state.status === 'playing' && state.players[state.current] && state.players[state.current].userId === myUserId;
    const bank = isMyTurn && state.bankAvailable;
    const watching = !state.players.some((p) => p.userId === myUserId);
    const maxR = maxRollsOf(state);
    const quick = !!(state.variant && state.variant.quick);
    /* Sama tarkistus kuin yksinpelin updateControls (js/ui.js): nappi ei saa
       näyttää "valmiilta" kesken paikallisen heiton/latauksen animaation,
       vaikka palvelimen tila (vuoro, heittojen määrä) jo sallisi seuraavan
       heiton — muuten klikkaus ei tekisi mitään ja ulkoasu valehtelisi. */
    const busy = window.Dice3D && (window.Dice3D.isRolling() || window.Dice3D.isCharging());
    const f = state.variant && state.variant.fiveK ? (state.fiveK || {}) : null;
    if (f) {
      /* 5000: heittoja ei ole rajattu; nappi kertoo montako noppaa lähtee. */
      const first = state.rollsUsed === 0;
      const left = state.held.filter((h) => !h).length;
      rollBtn.disabled = !isMyTurn || busy || !(first || f.canRoll);
      rollBtn.textContent = watching ? 'KATSOT' : busy ? '…' : first ? 'HEITÄ NOPAT'
        : !f.canRoll ? 'SIIRRÄ NOPPIA SIVUUN' : f.hot ? 'HEITÄ KAIKKI UUDESTAAN'
        : `HEITÄ ${left} ${left === 1 ? 'NOPPA' : 'NOPPAA'}`;
    } else if (state.variant.ceelo) {
      rollBtn.disabled = !isMyTurn || busy;
      rollBtn.textContent = watching ? 'KATSOT' : busy ? '…' : state.rollsUsed === 0 ? 'HEITÄ NOPAT' : 'YRITÄ UUDESTAAN';
    } else {
    rollBtn.disabled = !isMyTurn || busy || (state.rollsUsed >= maxR && !bank);
    rollBtn.textContent = watching ? 'KATSOT' : busy ? '…' :
      state.rollsUsed === 0 ? (quick ? `HEITÄ ${state.diceCount || 10} NOPPAA` : 'HEITÄ NOPAT') :
      state.rollsUsed >= maxR ? (bank ? `PANKKIHEITTO 💰${state.players[state.current].bank}` : 'VALITSE RIVI') :
      'HEITÄ UUDELLEEN';
    }
    /* Nopat pyörivät vielä kädessä: heiton voi perua (mp-game.js, cancelMyCharge). */
    const canStop = isMyTurn && window.Dice3D && window.Dice3D.isCharging();
    rollBtn.classList.toggle('stop', !!canStop);
    if (canStop) { rollBtn.disabled = false; rollBtn.textContent = 'STOP'; }
    rollsEl.innerHTML = '';
    for (let i = 0; i < (f ? 0 : maxR); i++) {
      const dot = document.createElement('div');
      dot.className = 'rollDot' + (i < state.rollsUsed ? ' used' : '');
      rollsEl.appendChild(dot);
    }
    if (state.status === 'finished') {
      badge.textContent = 'Peli päättyi';
    } else if (state.players[state.current]) {
      const cur = state.players[state.current];
      badge.textContent = state.local ? cur.username + ' vuorossa'
        : isMyTurn && !cur.guest ? 'Sinun vuorosi'
        : isMyTurn ? cur.username + ' vuorossa · tällä laitteella'
        : cur.username + ' vuorossa';
    } else {
      badge.textContent = '–';
    }
  }

  function renderRoomList(el, rooms, myUserId, onJoin, onDelete, onForfeit, onWatch) {
    el.innerHTML = '';
    if (!rooms.length) {
      el.innerHTML = '<div class="mpEmpty">Ei avoimia pelejä juuri nyt — luo oma huone yllä.</div>';
      return;
    }
    rooms.forEach((r) => {
      const row = document.createElement('div');
      row.className = 'mpRoomRow';
      const full = r.playerCount >= r.maxPlayers;
      const amIIn = Array.isArray(r.playerIds) && r.playerIds.includes(myUserId);
      const amIHost = r.hostId === myUserId;
      const blocked = Array.isArray(r.blockedIds) && r.blockedIds.includes(myUserId);
      const benched = Array.isArray(r.benched) && r.benched.includes(myUserId);
      const statusText = r.status === 'open' ? 'odottaa' : r.status === 'playing' ? 'käynnissä' : 'päättynyt';
      const badges = variantBadges(r.variant || {});
      const badgeHtml = badges.length ? `<div class="meta">${badges.join(' · ')}</div>` : '';
      row.innerHTML = `
        <div>
          <div class="name">${esc(r.name)}</div>
          <div class="meta">${esc(r.hostUsername)} · ${r.playerCount}/${r.maxPlayers} pelaajaa${r.spectatorCount ? ' · 👁 ' + r.spectatorCount : ''} · ${statusText}</div>
          ${badgeHtml}
        </div>
      `;
      const actions = document.createElement('div');
      actions.style.display = 'flex';
      actions.style.gap = '6px';
      const btn = document.createElement('button');
      /* Huoneeseen pääsee aina. Pelaajaksi itse vain ennen ensimmäistä peliä
         ja jos tilaa on; muuten "katsojana" on päällä ja lukittu, ja isäntä
         päästää peliin henkilölistasta. */
      const canPlay = r.status === 'open' && !r.played && !full && !benched;
      let watchBox = null;
      if (amIIn) {
        // Olen jo mukana tässä huoneessa (esim. toisella laitteella/välilehdellä) —
        // liity aina suoraan takaisin riippumatta huoneen tilasta.
        btn.textContent = 'Jatka';
        btn.addEventListener('click', () => onJoin(r.id));
      } else if (blocked) {
        btn.textContent = 'Estetty'; btn.disabled = true;
      } else {
        btn.textContent = 'Liity';
        const lab = document.createElement('label');
        lab.className = 'mpWatchBox';
        lab.title = canPlay ? 'Liity katsomaan, ei pelaamaan' : 'Isäntä päästää pelaajat peliin';
        watchBox = document.createElement('input');
        watchBox.type = 'checkbox';
        watchBox.checked = !canPlay;
        watchBox.disabled = !canPlay;
        lab.append(watchBox, ' katsojana');
        actions.appendChild(lab);
        btn.addEventListener('click', () => (watchBox.checked ? onWatch : onJoin)(r.id));
      }
      actions.appendChild(btn);
      /* Kesken olevasta omasta pelistä poistutaan vain tästä, erikseen
         varmistettuna — huoneen ✕ vie aulaan mutta pitää paikan. */
      if (amIIn && r.status === 'playing' && onForfeit) {
        const quitBtn = document.createElement('button');
        quitBtn.textContent = 'Luovuta';
        quitBtn.title = 'Poistu pelistä pysyvästi';
        quitBtn.className = 'dangerBtn';
        quitBtn.addEventListener('click', () => dialog({
          title: 'Luovuta peli?', text: 'Poistut pelistä pysyvästi, ja pisteesi lähtevät. Peli jatkuu muilla.',
          okText: 'Luovuta', danger: true, onOk: () => onForfeit(r.id),
        }));
        actions.appendChild(quitBtn);
      }
      if (amIHost && onDelete) {
        const delBtn = document.createElement('button');
        delBtn.textContent = '🗑';
        delBtn.title = 'Poista huone';
        delBtn.className = 'dangerBtn';
        delBtn.addEventListener('click', () => dialog({
          title: 'Poista huone?', text: `”${r.name}” poistuu kaikilta, myös kesken olevan pelin pelaajilta.`,
          okText: 'Poista', danger: true, onOk: () => onDelete(r.id),
        }));
        actions.appendChild(delBtn);
      }
      row.appendChild(actions);
      el.appendChild(row);
    });
  }

  function renderHistory(el, games) {
    el.innerHTML = '';
    if (!games.length) {
      el.innerHTML = '<div class="mpEmpty">Ei vielä pelattuja pelejä.</div>';
      return;
    }
    games.forEach((g) => {
      const row = document.createElement('div');
      row.className = 'mpHistoryRow';
      const opponents = g.opponents.map((o) => esc(o.username) + ' (' + o.score + ')').join(', ') || '—';
      let date = g.finishedAt;
      try { date = new Date(g.finishedAt.replace(' ', 'T') + 'Z').toLocaleString('fi-FI'); } catch (e) {}
      row.innerHTML = `
        <div class="mpHistoryTop">
          <span class="result ${g.won ? 'win' : 'loss'}">${g.won ? 'VOITTO' : 'HÄVIÖ'}</span>
          <span class="meta">${date}</span>
        </div>
        <div class="name">${esc(g.roomName)} — sinä: <b>${g.myScore}</b></div>
        <div class="meta">Vastustajat: ${opponents}</div>
      `;
      el.appendChild(row);
    });
  }

  return { modeParts, renderMode, renderBest, renderPlayers, closeMissing, renderTable, renderQuickPicks, updateControls, renderRoomList, renderHistory, renderPeople, renderOrder, shuffled, dialog };
})();
