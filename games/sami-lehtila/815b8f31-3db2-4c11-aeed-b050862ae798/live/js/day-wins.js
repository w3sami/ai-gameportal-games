"use strict";
/* ============================================================
   day-wins.js — päivän voitot: taulukko siitä, kuka on voittanut
   montako peliä tänään siinä ringissä, jonka kanssa on pelattu. Palvelin
   laskee luvut (server/day-wins.js); täällä ne haetaan ja piirretään.

   Taulukko on kahdessa paikassa: omassa ikkunassaan (🏅 aulassa ja
   huoneessa), jossa mittarin voi nollata ja päiviä selata, ja voittoikkunassa
   pelin päätyttyä. Offline-pelissä sitä ei ole, koska pelit eivät tallennu
   palvelimelle.
   ============================================================ */
window.DayWins = (function () {
  const overlay = document.getElementById('dayWinsOverlay');
  const viewEl = document.getElementById('dayWinsView');
  const boxEl = document.getElementById('dayWinsBox');
  const roomBtn = document.getElementById('dayWinsRoomBtn');
  const esc = window.UI.esc;
  let date = null;     // selattava päivä, null = kuluva
  let wonKey = null;   // päättynyt peli, jonka taulukko on voittoikkunassa
  let viewSeq = 0, boxSeq = 0; // myöhässä saapuva vanhempi vastaus ohitetaan

  const TZ = 'Europe/Helsinki';
  const time = (ms) => new Date(ms).toLocaleTimeString('fi-FI', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });
  const dayName = (d) => new Date(d + 'T12:00:00Z').toLocaleDateString('fi-FI',
    { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'numeric', year: 'numeric' });
  const gamesText = (n) => (n === 1 ? '1 peli' : n + ' peliä');

  function cell(t, cls) {
    return `<td class="${cls}">` + (t ? `<b>${t.wins}</b><span> / ${t.games}</span>` : '<span>–</span>') + '</td>';
  }
  function tableHtml(d) {
    const m = d.meter;
    const from = m && (m.reset ? m.reset.at : m.sessionStart);
    return `<table class="dwTable"><thead><tr><th>Voitot / pelit</th>` +
      (m ? `<th>Mittari<small>klo ${time(from)} →</small></th>` : '') +
      `<th>Koko päivä<small>${gamesText(d.games)}</small></th></tr></thead><tbody>` +
      d.rows.map((r) => `<tr${r.me ? ' class="me"' : ''}><td>` +
        `<span class="pdot"${r.color ? ` style="background:${esc(r.color)}"` : ''}></span>${esc(r.username)}` +
        (r.me ? '<small>sinä</small>' : r.guest ? '<small>vieras</small>' : '') + '</td>' +
        (m ? cell(r.meter, 'dwMeter') : '') + cell(r.day, 'dwDay') + '</tr>').join('') +
      '</tbody></table>' +
      (m && m.reset ? `<div class="dwNote">${esc(m.reset.username)} nollasi mittarin klo ${time(m.reset.at)}</div>` : '');
  }

  function navBtn(text, title, target, off) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'hdrBtn';
    b.textContent = text;
    b.title = title;
    b.disabled = off;
    b.addEventListener('click', () => { date = target; load(); });
    return b;
  }

  function render(d) {
    date = d.current ? null : d.date;
    viewEl.innerHTML = '';
    const nav = document.createElement('div');
    nav.className = 'dwNav';
    const label = document.createElement('div');
    label.innerHTML = `<b>${dayName(d.date)}</b>` +
      (d.current ? `<small>${d.lateNight ? 'Sessio jatkuu yli puolenyön' : 'Tänään'}</small>` : '');
    nav.append(navBtn('◀', 'Edellinen pelipäivä', d.prev, !d.prev), label,
      navBtn('▶', 'Seuraava pelipäivä', d.next, !d.next));
    viewEl.appendChild(nav);
    const body = document.createElement('div');
    body.innerHTML = d.rows.length ? tableHtml(d)
      : '<div class="mpEmpty">Ei vielä päättyneitä verkkopelejä tänään.</div>';
    viewEl.appendChild(body);
    if (d.meter && d.meter.games) {
      const reset = document.createElement('button');
      reset.type = 'button';
      reset.className = 'dwReset';
      reset.textContent = 'Nollaa mittari';
      reset.addEventListener('click', askReset);
      viewEl.appendChild(reset);
    }
  }

  function askReset() {
    window.MpUI.dialog({
      title: 'Nollataanko mittari?',
      text: 'Mittari alkaa alusta koko ringiltä, ja muut näkevät, kuka nollasi. Koko päivän luvut säilyvät.',
      okText: 'Nollaa', danger: true,
      onOk: async () => {
        const seq = ++viewSeq;
        try {
          const d = await window.MpApi.resetDayWins();
          if (seq === viewSeq) render(d);
        } catch (e) { window.MpUI.dialog({ title: 'Ei onnistunut', text: e.message }); }
      },
    });
  }

  async function load() {
    const seq = ++viewSeq;
    try {
      const d = await window.MpApi.dayWins(date);
      if (seq === viewSeq) render(d);
    } catch (e) {
      if (seq === viewSeq) viewEl.innerHTML = `<div class="mpError">${esc(e.message)}</div>`;
    }
  }

  /* Voittoikkunan taulukko; ilman rivejä (katsoja ringin ulkopuolelta)
     tai virheen sattuessa sitä ei näytetä. */
  async function loadBox() {
    const seq = ++boxSeq;
    let d = null;
    try { d = await window.MpApi.dayWins(); } catch (e) {}
    if (seq !== boxSeq) return;
    boxEl.style.display = d && d.rows.length ? 'block' : 'none';
    boxEl.innerHTML = d && d.rows.length ? '<div class="dwHead">🏅 Päivän voitot</div>' + tableHtml(d) : '';
  }

  function open() {
    date = null;
    viewEl.innerHTML = '';
    overlay.style.display = 'flex';
    load();
  }
  function close() { overlay.style.display = 'none'; viewSeq++; }

  /** Palvelin: luvut muuttuivat (peli päättyi tai mittari nollattiin). */
  function changed() {
    if (overlay.style.display !== 'none') load();
    if (wonKey) loadBox();
  }

  /** Huoneen uusi tila: nappi vain verkkohuoneessa, ja päättyneen pelin
   *  taulukko kerran voittoikkunaan. */
  function onRoomState(state) {
    roomBtn.style.display = state.local ? 'none' : '';
    const key = !state.local && state.status === 'finished' ? state.id : null;
    if (key === wonKey) return;
    wonKey = key;
    boxSeq++;
    boxEl.style.display = 'none';
    if (key) loadBox();
  }

  document.querySelectorAll('.dayWinsBtn').forEach((b) => b.addEventListener('click', open));
  document.getElementById('closeDayWins').addEventListener('click', close);
  overlay.addEventListener('click', (ev) => { if (ev.target === overlay) close(); });

  return { onRoomState, changed };
})();
