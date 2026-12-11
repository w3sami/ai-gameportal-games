"use strict";
/* ============================================================
   replay.js — heittojen uusinnat.

   Laite muistaa pelin jokaisen heiton, jonka se on nähnyt: omat heitot
   lähetyksen kuittauksesta ja muiden heitot toiston nauhoituksesta
   (MpGame kutsuu addRoll). Vuoron heitot odottavat vuoron merkintää ja
   kiinnittyvät sitten merkittyyn ruutuun (onState). Peruttu merkintä
   palauttaa heitot vuorolle. Palvelin ei säilytä uusintoja, joten
   sivun päivitys tai huoneesta poistuminen tyhjentää muistin.

   5000:ssa ja 20 heitossa ei ole pöytäkirjaa: vuoron heitot kiinnittyvät
   vuoron loppuun (pankitus, tyhjä heitto tai 20 heiton merkintä), ja laite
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
  /* game: { roomId, status, filled, lastMark, seen: Set, ids: Set,
             marks: Map(avain → { seatId, col, categoryId, rolls }
                               tai vuoropeleissä { key, seatId, fk: { pts, bust, lost, categoryId }, rolls }),
             turns: 5000:n vuorot näkemisjärjestyksessä, await: vuoro joka
             odottaa tyhjän heittonsa heittoa, pending: { seatId, rolls }, state } */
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
  /* Vuoropelit (5000, 20 heittoa): ei pöytäkirjaa, vuorot ja summa. */
  const turnGame = (state) => !!(state.variant && (state.variant.fiveK || state.variant.twenty));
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

  /* Heitto talteen paikan vuorolle. id (striimin tunniste) estää saman
     heiton tallentumasta kahdesti. */
  function addRoll(seatId, trajectory, id) {
    if (!game || !seatId || !Array.isArray(trajectory) || trajectory.length < 2) return;
    if (!trajectory[0] || !Array.isArray(trajectory[0].dice) || !trajectory[0].dice.length) return;
    if (id) { if (game.ids.has(id)) return; game.ids.add(id); }
    const waiting = game.await;
    game.await = null;
    if (waiting && waiting.seatId === seatId) { waiting.rolls.push(pack(trajectory)); return; }
    if (game.pending.seatId !== seatId) game.pending = { seatId, rolls: [] };
    game.pending.rolls.push(pack(trajectory));
  }

  /* Huoneen uusi tila: uusi peli tyhjentää muistin, uusi merkintä saa
     vuoron heitot, peruttu merkintä palauttaa ne vuorolle. */
  function onState(state) {
    if (!state) return;
    const filled = filledCount(state);
    const fresh = !game || game.roomId !== state.id ||
      (state.status === 'playing' && game.status !== 'playing') || filled < game.filled - 1;
    if (fresh) {
      if (game) close();
      game = { roomId: state.id, status: state.status, filled, lastMark: null, seen: new Set(), ids: new Set(), marks: new Map(), turns: [], await: null, pending: noPending(), state };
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
  }

  /* Vuoron loppu (5000: lastMark { seatId, n, pts, bank } tai
     { seatId, n, bust, lost }; 20 heittoa: { seatId, n, categoryId, pts })
     saa vuoron heitot. Tyhjä heitto tulee katsojalle toistona vasta tämän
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
    const entry = { key, seatId: lm.seatId, n: lm.n, fk: { pts: lm.pts || 0, bust: !!lm.bust, lost: lm.lost || 0, categoryId: lm.categoryId || null }, rolls };
    game.turns.push(entry);
    game.marks.set(key, entry);
    const prev = game.state, prevCur = prev && prev.players && prev.players[prev.current];
    game.await = lm.bust && prev !== state && prevCur && prevCur.seatId === lm.seatId && rolls.length <= (prev.rollsUsed || 0) ? entry : null;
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
      const what = entry.fk.bust ? 'tyhjä heitto' + (entry.fk.lost ? ` −${entry.fk.lost}` : '') : `pankkiin +${entry.fk.pts}`;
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
