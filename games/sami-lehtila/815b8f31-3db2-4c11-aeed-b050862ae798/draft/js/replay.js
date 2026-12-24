"use strict";
/* ============================================================
   replay.js — heittojen uusinnat.

   Laite muistaa pelin jokaisen heiton, jonka se on nähnyt: omat heitot
   lähetyksen kuittauksesta ja muiden heitot toiston nauhoituksesta
   (MpGame kutsuu addRoll). Vuoron heitot odottavat vuoron merkintää ja
   kiinnittyvät sitten merkittyyn ruutuun (onState). Peruttu merkintä
   palauttaa heitot vuorolle. Palvelin ei säilytä uusintoja, joten muisti
   tallennetaan laitteen localStorageen (ks. Tallennus): sivun päivitys
   palaa samaan peliin samoilla vuoroilla ja uusinnoilla. Uusi peli
   tyhjentää tallennuksen.

   5000:ssa, 20 heitossa ja Cee-lossa ei ole pöytäkirjaa: vuoron heitot
   kiinnittyvät vuoron loppuun (pankitus, tyhjä heitto, 20 heiton merkintä
   tai Cee-lon tulos), ja laite
   pitää näkemistään vuoroista listaa (turns). 20 heiton peruttu merkintä
   palauttaa heitot vuorolle. Tyhjän heiton viimeinen heitto saapuu
   katsojalle vasta vuoron päättävän tilan jälkeen, joten vuoro jää
   odottamaan sitä (game.await).

   Nauhoitus pakataan 16-bittisiksi kokonaisluvuiksi: sijainti
   millimetreinä (1/1000 yksikköä) ja asento kertoimella 32767. Noppa vie
   kehyksessä 14 tavua, joten viiden nopan heitto on muutama kilotavu.

   Soitin näyttää merkinnän kaikki heitot yhdellä aikajanalla
   (toisto, tauko, kelaus). Se peittää pelipöydän, ja kun pöydällä alkaa
   heitto (lataus tai toisto), soitin siirtyy pöydän viereen leveällä
   pöydällä ja alle kapealla. Soittimella on oma 3D-näkymä
   (Dice3D.createView), joka puretaan sulkiessa.
   ============================================================ */
window.Replay = (function () {
  const POS_SCALE = 1000, QUAT_SCALE = 32767, INT16_MAX = 32767;
  const GAP_MS = 700;     /* tauko heittojen välissä aikajanalla */
  const SIDE_ASPECT = 1.3; /* tätä leveämmällä pöydällä soitin menee viereen */

  /* ---------- Muisti ---------- */
  /* game: { roomId, gameKey, status, filled, lastMark, seen: Set, ids: Set,
             marks: Map(avain → { seatId, col, categoryId, rolls }
                               tai vuoropeleissä { key, seatId, n, fk: { pts, bust, lost, categoryId }, rolls }),
             turns: 5000:n vuorot näkemisjärjestyksessä, await: vuoro joka
             odottaa tyhjän heittonsa heittoa, pending: { seatId, rolls }, state,
             next: seuraavan heiton tallennustunniste }
     Pakatulla heitolla on tunniste (pk.id), jolla se on tallennuksessa. */
  let game = null;
  const keyOf = (seatId, col, categoryId) => seatId + '|' + col + '|' + categoryId;
  const clampI16 = (v) => Math.max(-INT16_MAX, Math.min(INT16_MAX, Math.round(v)));

  function pack(traj) {
    const n = traj[0].dice.length, F = traj.length;
    const t = new Uint16Array(F), d = new Int16Array(F * n * 7), s = [];
    traj.forEach((f, i) => {
      t[i] = Math.max(0, Math.min(65535, Math.round(f.t)));
      for (let k = 0; k < n; k++) {
        const die = f.dice[k];
        if (!die) continue;
        const o = (i * n + k) * 7;
        for (let j = 0; j < 3; j++) d[o + j] = clampI16(die.p[j] * POS_SCALE);
        for (let j = 0; j < 4; j++) d[o + 3 + j] = clampI16(die.q[j] * QUAT_SCALE);
      }
      if (Array.isArray(f.s)) f.s.forEach((x) => { if (Number.isFinite(x[0]) && Number.isFinite(x[1])) s.push([x[0], x[1]]); });
    });
    return { n, t, d, s };
  }

  function unpack(pk) {
    const { n, t, d } = pk;
    const frames = [];
    for (let i = 0; i < t.length; i++) {
      const dice = [];
      for (let k = 0; k < n; k++) {
        const o = (i * n + k) * 7;
        const q = [d[o + 3], d[o + 4], d[o + 5], d[o + 6]].map((v) => v / QUAT_SCALE);
        const len = Math.hypot(...q) || 1;
        dice.push({ p: [d[o] / POS_SCALE, d[o + 1] / POS_SCALE, d[o + 2] / POS_SCALE], q: q.map((v) => v / len) });
      }
      frames.push({ t: t[i], dice });
    }
    return frames;
  }

  const fkKey = (lm) => lm.seatId + '|fk|' + lm.n;
  /* Vuoropelit (5000, 20 heittoa, Cee-lo): ei pöytäkirjaa, vuorot ja summa. */
  const turnGame = (state) => !!(state.variant && window.RoomRules.turnScored(state.variant));
  /* Pelin eteneminen: merkityt rivit, vuoropeleissä pelatut vuorot. */
  function filledCount(state) {
    if (turnGame(state)) return (state.players || []).reduce((a, p) => a + (p.turns || 0), 0);
    return (state.players || []).reduce((a, p) => a + (p.scs || []).reduce((b, sc) => b + Object.keys(sc || {}).length, 0), 0);
  }
  function isFilled(state, m) {
    const p = (state.players || []).find((x) => x.seatId === m.seatId);
    return !!(p && p.scs && p.scs[m.col] && p.scs[m.col][m.categoryId] !== undefined);
  }
  const noPending = () => ({ seatId: null, rolls: [] });
  /* Offline-pelin tunniste (LocalRoom: gameKey); verkkopelissä ei ole. */
  const gameKeyOf = (state) => state.gameKey || null;

  /* ---------- Tallennus ----------
     Muisti säilyy sivun päivityksen yli laitteen localStoragessa. Pieni
     hakemisto (META_KEY: merkinnät, vuorot ja niiden heittojen tunnisteet)
     kirjoitetaan jokaisesta muutoksesta; heitot ovat kukin omalla avaimellaan
     (ROLL_PREFIX + tunniste) ja kirjoitetaan kerran, base64:nä. Heitoille on
     katto (MAX_CHARS), jottei pelin muu tallennus (offline-huone, asetukset)
     jää ilman tilaa: katon tai selaimen kiintiön täyttyessä vanhin heitto
     poistuu tallennuksesta. Se jää silti tämän istunnon muistiin, ja vuoron
     pisteet säilyvät hakemistossa aina. Ilman localStoragea (yksityinen
     selaus) kaikki toimii kuten ennen, vain muistissa. */
  const META_KEY = 'jatsi.rp.meta', ROLL_PREFIX = 'jatsi.rp.r.';
  const MAX_CHARS = 2500000;
  const MAX_IDS = 500; /* striimitunnisteita talteen (saman heiton kaksoiskappaleen esto) */
  const store = (() => {
    try {
      const s = window.localStorage;
      s.setItem('jatsi.rp.t', '1');
      s.removeItem('jatsi.rp.t');
      return s;
    } catch (e) { return null; }
  })();
  /* Tallennuksessa olevat heitot vanhimmasta uusimpaan: [{ id, size }]. */
  let kept = [], keptChars = 0;
  const rollKey = (id) => ROLL_PREFIX + id;

  function b64(arr) {
    const u = new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength);
    let s = '';
    for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
    return btoa(s);
  }
  function unb64(str, Ctor) {
    const bin = atob(str);
    if (bin.length % 2) throw new Error('pariton pituus');
    const u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return new Ctor(u.buffer);
  }

  function dropOldest() {
    const o = kept.shift();
    if (!o) return false;
    keptChars -= o.size;
    try { store.removeItem(rollKey(o.id)); } catch (e) {}
    return true;
  }

  function saveRoll(pk) {
    if (!store) return;
    let val;
    try { val = JSON.stringify({ n: pk.n, t: b64(pk.t), d: b64(pk.d), s: pk.s }); } catch (e) { return; }
    if (val.length > MAX_CHARS) return;
    while (keptChars + val.length > MAX_CHARS && dropOldest()) { /* tilaa uudelle */ }
    for (;;) {
      try {
        store.setItem(rollKey(pk.id), val);
        kept.push({ id: pk.id, size: val.length });
        keptChars += val.length;
        return;
      } catch (e) { if (!dropOldest()) return; } /* kiintiö täynnä: vanhin pois ja uudestaan */
    }
  }

  function loadRoll(id) {
    try {
      const raw = store.getItem(rollKey(id));
      if (!raw) return null;
      const o = JSON.parse(raw);
      const pk = { n: o.n, t: unb64(o.t, Uint16Array), d: unb64(o.d, Int16Array), s: Array.isArray(o.s) ? o.s : [], id };
      if (!(pk.n > 0) || pk.t.length < 2 || pk.d.length !== pk.t.length * pk.n * 7) return null;
      kept.push({ id, size: raw.length });
      keptChars += raw.length;
      return pk;
    } catch (e) { return null; }
  }

  /* Uusi peli: koko tallennus pois. */
  function purge() {
    kept = []; keptChars = 0;
    if (!store) return;
    try {
      const keys = [];
      for (let i = 0; i < store.length; i++) {
        const k = store.key(i);
        if (k && (k === META_KEY || k.indexOf(ROLL_PREFIX) === 0)) keys.push(k);
      }
      keys.forEach((k) => store.removeItem(k));
    } catch (e) {}
  }

  const rollIds = (rolls) => rolls.map((pk) => pk.id).filter((id) => id !== undefined);

  function saveMeta() {
    if (!store || !game) return;
    const strip = (e) => { const o = Object.assign({}, e, { r: rollIds(e.rolls) }); delete o.rolls; return o; };
    try {
      store.setItem(META_KEY, JSON.stringify({
        v: 1, roomId: game.roomId, gameKey: game.gameKey, status: game.status, filled: game.filled,
        lastMark: game.lastMark, seen: [...game.seen], ids: [...game.ids].slice(-MAX_IDS),
        marks: [...game.marks].map(([k, e]) => [k, strip(e)]),
        turns: game.turns.map((e) => e.key), await: game.await ? game.await.key : null,
        pending: { seatId: game.pending.seatId, r: rollIds(game.pending.rolls) }, next: game.next,
      }));
    } catch (e) {}
  }

  /* Tallennettu muisti takaisin, jos se on tämän huoneen (ja offline-pelissä
     tämän pelin). Onko se sittenkin vanhan pelin, ratkeaa onState:n
     tuoreustarkistuksessa (edistyminen, pelin alku). Merkinnät, joita tila ei
     enää tunne (peruttu toisaalla), karsitaan. */
  function restore(state) {
    if (!store) return null;
    try {
      const m = JSON.parse(store.getItem(META_KEY) || 'null');
      if (!m || m.v !== 1 || m.roomId !== state.id || (m.gameKey || null) !== gameKeyOf(state)) return null;
      kept = []; keptChars = 0;
      const rolls = (ids) => (Array.isArray(ids) ? ids : []).map(loadRoll).filter(Boolean);
      const g = {
        roomId: m.roomId, gameKey: m.gameKey || null, status: m.status, filled: m.filled || 0, lastMark: m.lastMark || null,
        seen: new Set(m.seen || []), ids: new Set(m.ids || []), marks: new Map(), turns: [], await: null,
        pending: { seatId: (m.pending && m.pending.seatId) || null, rolls: rolls(m.pending && m.pending.r) },
        state, next: m.next || 1,
      };
      (m.marks || []).forEach(([k, e]) => {
        const entry = Object.assign({}, e, { rolls: rolls(e.r) });
        delete entry.r;
        g.marks.set(k, entry);
      });
      g.turns = (m.turns || []).map((k) => g.marks.get(k)).filter(Boolean);
      g.await = m.await ? g.marks.get(m.await) || null : null;
      kept.sort((a, b) => a.id - b.id);
      const drop = (k) => { g.marks.delete(k); g.seen.delete(k); };
      if (state.variant && state.variant.twenty) {
        g.turns = g.turns.filter((e) => {
          const p = (state.players || []).find((x) => x.seatId === e.seatId);
          const ok = !!p && e.n <= (p.turns || 0);
          if (!ok) drop(e.key);
          return ok;
        });
      } else if (!turnGame(state)) {
        [...g.marks].forEach(([k, e]) => { if (!isFilled(state, e)) drop(k); });
      }
      return g;
    } catch (e) { return null; }
  }

  /* Heitto talteen paikan vuorolle. id (striimin tunniste) estää saman
     heiton tallentumasta kahdesti. */
  function addRoll(seatId, trajectory, id) {
    if (!game || !seatId || !Array.isArray(trajectory) || trajectory.length < 2) return;
    if (!trajectory[0] || !Array.isArray(trajectory[0].dice) || !trajectory[0].dice.length) return;
    if (id) { if (game.ids.has(id)) return; game.ids.add(id); }
    const pk = pack(trajectory);
    pk.id = game.next++;
    saveRoll(pk);
    const waiting = game.await;
    game.await = null;
    if (waiting && waiting.seatId === seatId) waiting.rolls.push(pk);
    else {
      if (game.pending.seatId !== seatId) game.pending = { seatId, rolls: [] };
      game.pending.rolls.push(pk);
    }
    saveMeta();
  }

  /* Huoneen uusi tila: uusi peli tyhjentää muistin, uusi merkintä saa
     vuoron heitot, peruttu merkintä palauttaa ne vuorolle. Sivun latauksen
     jälkeen ensimmäinen tila yrittää ensin palauttaa tallennetun muistin. */
  function onState(state) {
    if (!state) return;
    if (!game) game = restore(state);
    const filled = filledCount(state);
    const fresh = !game || game.roomId !== state.id || game.gameKey !== gameKeyOf(state) ||
      (state.status === 'playing' && game.status !== 'playing') || filled < game.filled - 1;
    if (fresh) {
      if (game) close();
      purge();
      game = { roomId: state.id, gameKey: gameKeyOf(state), status: state.status, filled, lastMark: null, seen: new Set(), ids: new Set(), marks: new Map(), turns: [], await: null, pending: noPending(), state, next: 1 };
    }
    const turns = turnGame(state);
    if (turns) onTurnState(state);
    const lm = !turns && state.lastMark ? state.lastMark : null;
    const lmKey = lm ? keyOf(lm.seatId, lm.col, lm.categoryId) : null;
    const prev = game.lastMark, prevKey = prev && keyOf(prev.seatId, prev.col, prev.categoryId);
    if (prev && lmKey !== prevKey && game.seen.has(prevKey) && !isFilled(state, prev)) {
      const entry = game.marks.get(prevKey);
      game.marks.delete(prevKey);
      game.seen.delete(prevKey);
      game.pending = { seatId: prev.seatId, rolls: entry ? entry.rolls : [] };
    }
    if (lm && !game.seen.has(lmKey) && isFilled(state, lm)) {
      game.seen.add(lmKey);
      if (game.pending.seatId === lm.seatId && game.pending.rolls.length) {
        game.marks.set(lmKey, { seatId: lm.seatId, col: lm.col, categoryId: lm.categoryId, rolls: game.pending.rolls });
      }
      game.pending = noPending();
    }
    const cur = state.players && state.players[state.current];
    if (state.status === 'playing' && game.pending.seatId && (!cur || cur.seatId !== game.pending.seatId)) game.pending = noPending();
    game.lastMark = lm;
    game.filled = filled;
    game.status = state.status;
    game.state = state;
    saveMeta();
  }

  /* Vuoron loppu (5000: lastMark { seatId, n, pts, bank } tai
     { seatId, n, bust, lost }; Cee-lo: { seatId, n, dice }; 20 heittoa: { seatId, n, categoryId, pts })
     saa vuoron heitot. Tyhjä heitto ja Cee-lon tulos tulevat katsojalle toistona vasta tämän
     tilan jälkeen: jos heittoja on enintään edellisen tilan rollsUsed,
     vuoro odottaa vielä yhtä. 20 heitossa n on paikan vuoron numero, joten
     paikan vuorojen putoaminen sen alle on peruttu merkintä. */
  function onTurnState(state) {
    const last = game.turns[game.turns.length - 1];
    const seat = last && (state.players || []).find((p) => p.seatId === last.seatId);
    if (state.variant.twenty && last && seat && (seat.turns || 0) < last.n) {
      game.turns.pop();
      game.marks.delete(last.key);
      game.seen.delete(last.key);
      game.pending = { seatId: last.seatId, rolls: last.rolls };
    }
    const lm = state.lastMark;
    if (!lm || lm.n === undefined || state.status === 'open') return;
    const key = fkKey(lm);
    if (game.seen.has(key)) return;
    game.seen.add(key);
    const rolls = game.pending.seatId === lm.seatId ? game.pending.rolls : [];
    const entry = { key, seatId: lm.seatId, n: lm.n, fk: { pts: lm.pts || 0, bust: !!lm.bust, lost: lm.lost || 0, categoryId: lm.categoryId || null, dice: lm.dice || null }, rolls };
    game.turns.push(entry);
    game.marks.set(key, entry);
    const prev = game.state, prevCur = prev && prev.players && prev.players[prev.current];
    game.await = (lm.bust || (lm.dice && !lm.kept)) && prev !== state && prevCur && prevCur.seatId === lm.seatId && rolls.length <= (prev.rollsUsed || 0) ? entry : null;
    game.pending = noPending();
  }

  function has(seatId, col, categoryId) {
    return hasKey(keyOf(seatId, col, categoryId));
  }
  function hasKey(key) {
    const e = game && game.marks.get(key);
    return !!(e && e.rolls.length);
  }
  /* Vuoropelin vuorot, jotka laite on nähnyt: [{ key, seatId, pts, bust, lost, categoryId, replay }]. */
  function turns() {
    return game ? game.turns.map((e) => ({ key: e.key, seatId: e.seatId, pts: e.fk.pts, bust: e.fk.bust, lost: e.fk.lost, categoryId: e.fk.categoryId, replay: e.rolls.length > 0 })) : [];
  }
  /* Vuoropelin viimeisimmän vuoron avain (lastMark), tai null. */
  function lastKey(state) {
    const lm = state && state.lastMark;
    return lm && lm.n !== undefined ? fkKey(lm) : null;
  }

  /* ---------- Soitin ---------- */
  let pane = null, view = null, tl = null, raf = 0, lastNow = 0;

  function wrapEl() { return document.getElementById('canvasWrap'); }

  function ensurePane() {
    if (pane) return;
    pane = document.createElement('div');
    pane.id = 'replayPane';
    pane.innerHTML =
      '<div class="rpView"><div class="rpLbl"></div></div>' +
      '<div class="rpBar">' +
      '<button class="rpBtn rpPlay" type="button" title="Toista / tauko">⏸</button>' +
      '<div class="rpTrack"><div class="rpTicks"></div><input class="rpScrub" type="range" min="0" max="1" step="1" value="0" aria-label="Uusinnan kohta"></div>' +
      '<span class="rpCount"></span>' +
      '<button class="rpBtn rpClose" type="button" title="Sulje uusinta">✕</button>' +
      '</div>';
    /* Soittimen napautukset eivät kuulu pöydälle (noppien lukitus, tälli). */
    ['pointerdown', 'click'].forEach((ev) => pane.addEventListener(ev, (e) => e.stopPropagation()));
    pane.querySelector('.rpPlay').addEventListener('click', togglePlay);
    pane.querySelector('.rpClose').addEventListener('click', close);
    const scrub = pane.querySelector('.rpScrub');
    /* Kelatessa aika seuraa sormea; toisto jatkuu irrotuksesta. */
    scrub.addEventListener('pointerdown', () => { if (tl) tl.dragging = true; });
    const endDrag = () => { if (tl) tl.dragging = false; };
    scrub.addEventListener('pointerup', endDrag);
    scrub.addEventListener('pointercancel', endDrag);
    scrub.addEventListener('change', endDrag);
    scrub.addEventListener('input', () => { if (tl) seek(+scrub.value); });
    const wrap = wrapEl();
    wrap.insertBefore(pane, document.getElementById('fx'));
  }

  /* Merkinnän heitot yhdelle aikajanalle. */
  function timeline(entry) {
    let start = 0;
    const segs = entry.rolls.map((pk) => {
      const frames = unpack(pk);
      const len = frames[frames.length - 1].t;
      const seg = { start, len, n: pk.n, frames, sounds: pk.s.map(([t, v]) => [start + t, v]) };
      start += len + GAP_MS;
      return seg;
    });
    return { segs, sounds: segs.flatMap((s) => s.sounds), total: Math.max(1, start - GAP_MS), t: 0, playing: true, dragging: false, soundAt: 0 };
  }
  const segAt = (t) => { let k = 0; while (k < tl.segs.length - 1 && t >= tl.segs[k + 1].start) k++; return k; };

  function open(seatId, col, categoryId) {
    openKey(keyOf(seatId, col, categoryId));
  }

  /* Soittimen otsikko: pelaaja, rivi ja pisteet; 5000:ssa vuoron tulos. */
  function label(entry, seat) {
    if (entry.fk && entry.fk.categoryId) {
      const c = window.Scoring.allCats(!!game.state.variant.sixDice).find((x) => x.id === entry.fk.categoryId);
      return [seat ? seat.username : '', entry.fk.pts && c ? `${c.name} ${entry.fk.pts}` : 'ei yhdistelmää'].filter(Boolean).join(' · ');
    }
    if (entry.fk) {
      const what = entry.fk.dice ? window.Scoring.ceeloResult(entry.fk.dice).name : entry.fk.bust ? 'tyhjä heitto' + (entry.fk.lost ? ` −${entry.fk.lost}` : '') : `pankkiin +${entry.fk.pts}`;
      return [seat ? seat.username : '', what].filter(Boolean).join(' · ');
    }
    const cat = window.Scoring.allCats(!!game.state.variant.sixDice).find((c) => c.id === entry.categoryId);
    const pts = seat && seat.scs[entry.col] ? seat.scs[entry.col][entry.categoryId] : undefined;
    return [seat ? seat.username : '', cat ? cat.name : '', pts !== undefined ? pts : ''].filter((x) => x !== '').join(' · ');
  }

  function openKey(key) {
    const entry = game && game.marks.get(key);
    if (!entry || !entry.rolls.length) return;
    const seat = game.state.players.find((p) => p.seatId === entry.seatId);
    ensurePane();
    tl = timeline(entry);
    tl.color = seat ? seat.color : '#ffffff';
    pane.querySelector('.rpLbl').textContent = label(entry, seat);
    const scrub = pane.querySelector('.rpScrub');
    scrub.max = String(Math.round(tl.total));
    pane.querySelector('.rpTicks').innerHTML = tl.segs.slice(1)
      .map((s) => `<i style="left:${(s.start - GAP_MS / 2) / tl.total * 100}%"></i>`).join('');
    if (!view) view = window.Dice3D.createView(pane.querySelector('.rpView'));
    setDock(liveRoll());
    pane.classList.add('show');
    seek(0);
    tl.playing = true;
    syncButtons();
    if (!raf) { lastNow = performance.now(); raf = requestAnimationFrame(loop); }
  }

  function close() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0; tl = null;
    if (view) { view.dispose(); view = null; }
    if (pane) pane.classList.remove('show');
    setDock(false);
  }

  function isOpen() { return !!tl; }

  function togglePlay() {
    if (!tl) return;
    if (!tl.playing && tl.t >= tl.total) seek(0);
    tl.playing = !tl.playing;
    syncButtons();
  }
  function seek(t) {
    tl.t = Math.max(0, Math.min(tl.total, t));
    tl.soundAt = tl.sounds.filter(([st]) => st <= tl.t).length;
  }
  function syncButtons() {
    if (!pane || !tl) return;
    pane.querySelector('.rpPlay').textContent = tl.playing ? '⏸' : '▶';
  }

  /* Heitto pöydällä: oma lataus tai heitto, tai muun heiton toisto. */
  function liveRoll() {
    const D = window.Dice3D;
    return !!(D && (D.isRolling() || D.isCharging()));
  }
  function setDock(on) {
    const wrap = wrapEl();
    if (!wrap) return;
    const side = on && wrap.clientWidth >= wrap.clientHeight * SIDE_ASPECT;
    const changed = wrap.classList.contains('rpSide') !== side || wrap.classList.contains('rpBelow') !== (on && !side);
    wrap.classList.toggle('rpSide', side);
    wrap.classList.toggle('rpBelow', on && !side);
    if (changed && window.Dice3D) window.Dice3D.resize(true);
  }
  const docked = () => { const w = wrapEl(); return !!w && (w.classList.contains('rpSide') || w.classList.contains('rpBelow')); };

  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min((now - lastNow) / 1000, .05);
    lastNow = now;
    if (!tl || !view) return;
    /* Telakoitu pysyy telakoituna sulkemiseen asti; suunta seuraa ruutua. */
    if (docked() || liveRoll()) setDock(true);
    if (tl.playing && !tl.dragging) {
      tl.t = Math.min(tl.total, tl.t + dt * 1000);
      while (tl.soundAt < tl.sounds.length && tl.sounds[tl.soundAt][0] <= tl.t) {
        if (window.UI) window.UI.clack(tl.sounds[tl.soundAt][1]);
        tl.soundAt++;
      }
      if (tl.t >= tl.total) { tl.playing = false; syncButtons(); }
    }
    const k = segAt(tl.t), seg = tl.segs[k];
    view.setDice(seg.n, tl.color);
    view.pose(seg.frames, tl.t - seg.start);
    view.render(dt);
    const scrub = pane.querySelector('.rpScrub');
    if (!tl.dragging) scrub.value = String(Math.round(tl.t));
    pane.querySelector('.rpCount').textContent = tl.segs.length > 1 ? `${k + 1}/${tl.segs.length}` : '';
  }

  return { addRoll, onState, has, hasKey, turns, lastKey, open, openKey, close, isOpen };
})();
