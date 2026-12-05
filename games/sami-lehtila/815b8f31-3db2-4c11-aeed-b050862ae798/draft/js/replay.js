"use strict";
/* ============================================================
   replay.js — heittojen uusinnat.

   Laite muistaa pelin jokaisen heiton, jonka se on nähnyt: omat heitot
   lähetyksen kuittauksesta ja muiden heitot toiston nauhoituksesta
   (MpGame kutsuu addRoll). Vuoron heitot odottavat vuoron merkintää ja
   kiinnittyvät sitten merkittyyn ruutuun (onState). Peruttu merkintä
   palauttaa heitot vuorolle. Palvelin ei säilytä uusintoja, joten
   sivun päivitys tai huoneesta poistuminen tyhjentää muistin.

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
             marks: Map(avain → { seatId, col, categoryId, rolls }),
             pending: { seatId, rolls }, state } */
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

  function filledCount(state) {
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
      game = { roomId: state.id, status: state.status, filled, lastMark: null, seen: new Set(), ids: new Set(), marks: new Map(), pending: noPending(), state };
    }
    const fiveK = !!(state.variant && state.variant.fiveK);
    const lm = !fiveK && state.lastMark ? state.lastMark : null;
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

  function has(seatId, col, categoryId) {
    return !!(game && game.marks.has(keyOf(seatId, col, categoryId)));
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
    const entry = game && game.marks.get(keyOf(seatId, col, categoryId));
    if (!entry) return;
    const st = game.state;
    const seat = st.players.find((p) => p.seatId === seatId);
    const cat = window.Scoring.allCats(!!st.variant.sixDice).find((c) => c.id === categoryId);
    const pts = seat && seat.scs[col] ? seat.scs[col][categoryId] : undefined;
    ensurePane();
    tl = timeline(entry);
    tl.color = seat ? seat.color : '#ffffff';
    pane.querySelector('.rpLbl').textContent = [seat ? seat.username : '', cat ? cat.name : '', pts !== undefined ? pts : ''].filter((x) => x !== '').join(' · ');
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

  return { addRoll, onState, has, open, close, isOpen };
})();
