"use strict";
/* ============================================================
   room-rules.js — pelihuoneen säännöt: paikat, vuoro, heitot, pankki,
   pisteytys ja pelin päättyminen.
   Puhdas moduuli kuten scoring.js: ei DOM:ia, ei verkkoa, ei tallennusta.
   Sama tiedosto ajaa verkkopelin palvelimella (server/rooms.js, joka
   lisää tallennuksen, historian ja tulostaulun) ja offline-pelin
   selaimessa (js/local-room.js), joten säännöt eivät voi eriytyä.

   Funktiot muuttavat huone-oliota paikallaan ja heittävät Errorin, kun
   toiminto ei ole sallittu. Kenellä on oikeus mihinkin (isäntä, pelaaja)
   ratkaisee kutsuja; tämä tarkistaa vain vuoron.

   PAIKAT: pelaaja on paikka (seat), ei tili. Tilin oma paikka on
   `u<userId>`; sama laite voi tuoda vieraita (`g…`, guest: true), joilla on
   omistajan userId. Siksi vuorotarkistus päästää laitteen pelaamaan kaikki
   omat paikkansa.

   VARIANTIT: säännöt valitaan huoneen luonnissa (room.variant), ja jokainen
   Scoring-kutsu saa `sixDice`-lipun parametrina eikä luota Scoring-moduulin
   jaettuun tilaan — palvelin ajaa useita eri sääntöjen huoneita yhtä aikaa.

   PIKAJATSI (variant.quick): vuorolla yksi heitto 10 nopalla, ei lukitusta
   eikä pankkia. Pöytäkirja on tavallinen 5 tai 6 nopan pöytäkirja, ja rivi
   lasketaan heiton parhaalla 5 (6) nopan valinnalla (ks. scoring.js).
   Pikajatsi käy myös 20 heittoon (ks. alla).

   5000 (variant.fiveK): oma pelityyppinsä 5 tai 6 nopalla, ilman
   pöytäkirjaa. Paikalla on summa (seat.total) ja pelatut vuorot
   (seat.turns), vuorolla potti (room.pot). Heiton jälkeen pelaaja siirtää
   sivuun pisteitä tuottavia noppia (hold) ja joko heittää loput (roll) tai
   vie potin summaansa (bank). room.held = sivussa olevat nopat, room.locked
   = niistä aiemmilla heitoilla siirretyt, joita ei voi enää palauttaa,
   room.batch = monennenko heiton jälkeen kukin niistä siirrettiin (nopat
   näytetään sivussa heittokohtaisina ryhminä).
   Heitto ilman pisteitä tuottavaa noppaa nollaa potin ja päättää vuoron.
   Kun kaikki nopat ovat sivussa, ne heitetään kaikki uudestaan samaan
   pottiin. Ensimmäinen pankitus vaatii FIVEK.OPEN pistettä yhdellä
   vuorolla. Kun joku on saavuttanut FIVEK.TARGET:n, kierros pelataan
   loppuun ja suurin summa voittaa.

   JÄRJESTYSJATSI (variant.ordered): tavallinen pöytäkirja ja vuoro, mutta
   tulos merkitään aina seuraavalle tyhjälle riville ykkösistä Yatzyyn
   (Scoring.nextOrdered). Yksi sarake.

   20 HEITTOA (variant.twenty): tavallinen kolmen heiton vuoro ilman
   pöytäkirjaa. Merkintä antaa vuorolle heiton parhaan yhdistelmän pisteet
   (Scoring.bestCat) paikan summaan (seat.total), ja peli päättyy, kun
   jokainen on pelannut Scoring.TWENTY_TURNS vuoroa (seat.turns).
   Heittopankki (variant.bank) toimii siinä kuten pöytäkirjapelissä:
   vuorolla käyttämättä jääneet heitot kertyvät paikan pankkiin (seat.bank),
   josta saa lisäheittoja kolmen jälkeen. Pikajatsina (variant.quick)
   vuorolla on yksi heitto QUICK_DICE nopalla, ja paras yhdistelmä lasketaan
   heiton parhaista 5 (6) nopasta; silloin pankkia ei ole.

   CEE-LO (variant.ceelo): kolme noppaa, ei pöytäkirjaa eikä lukitusta.
   Vuorossa on enintään Scoring.CEELO.ROLLS heittoa. Tuloksen
   (Scoring.ceeloHand) voi pitää (score) tai yrittää uudestaan, ja
   viimeisin heitto jää voimaan. 4-5-6, 1-2-3 ja viimeinen heitto päättävät
   vuoron itse. 4-5-6 voittaa kierroksen heti, vaikka muut eivät olisi vielä
   heittäneet. Kierroksen aloittaja vaihtuu joka kierroksella. Kun kaikki
   ovat heittäneet, paras tulos voittaa kierroksen ja saa yhden voiton (seat.total). Tasatuloksessa parhaan
   tuloksen saaneet heittävät uudestaan, kunnes voittaja selviää. Pelin
   voittaa ensimmäinen, jolla on Scoring.CEELO.TARGET voittoa.
   room.rounds on lista kierroksista, viimeinen on menossa:
     { no, alive: [seatId] yhä voitosta heittävät,
       done: [seatId] niistä jo heittäneet,
       hands: { seatId: [{ n, dice }] } tulokset, uusinnat perässä,
       winner: seatId tai null }
   ============================================================ */
(function (root) {
  const Scoring = (typeof module !== 'undefined' && module.exports)
    ? require('./scoring.js') : root.Scoring;

  /* Sama 8 värin paletti kuin tilin värivalinnassa (server/auth.js). */
  const PALETTE = ['#ffffff', '#ff6b5e', '#ffab4d', '#ffd94d', '#7fd98f', '#5fd6d0', '#6ea8ff', '#c58bff'];
  const MAX_PLAYERS = 6;
  const ROLL_MODES = ['charge', 'shake'];
  /* Emootiot, jotka palvelin välittää. Ulkoasu ja äänet: js/emotes.js. */
  const EMOTES = ['swear', 'finger', 'congrats', 'lucky', 'unlucky', 'sad', 'comfort', 'displeased', 'happy', 'laugh', 'shock', 'tense', 'hurry', 'boast', 'thanks'];

  /** Siivoa/rajaa pyydetty variantti turvalliseksi, tunnetuksi muodoksi. */
  function sanitizeVariant(v) {
    v = v || {};
    const fiveK = !!v.fiveK;
    /* Pelityyppi on yksi: 5000, Cee-lo, 20 heittoa, järjestysjatsi tai tavallinen.
       Pikajatsi on heittotapa, joka käy tavalliseen peliin ja 20 heittoon. */
    const ceelo = !!v.ceelo && !fiveK;
    if (ceelo) {
      /* Cee-lossa nopat ja vuoro ovat kiinteät; valittavissa on vain heittotapa. */
      return {
        ceelo, fiveK: false, twenty: false, ordered: false, twoCol: false, sixDice: false, bank: false, quick: false,
        rollMode: ROLL_MODES.includes(v.rollMode) ? v.rollMode : 'charge',
      };
    }
    const twenty = !!v.twenty && !fiveK;
    const ordered = !!v.ordered && !fiveK && !twenty;
    const quick = !!v.quick && !fiveK && !ordered;
    return {
      ceelo,
      /* 5000:ssa ei ole pöytäkirjaa eikä heittomäärää, joten pikajatsi,
         sarakkeet ja heittopankki eivät koske sitä. */
      fiveK,
      twenty,
      ordered,
      /* Kaksi saraketta on vain pöytäkirjallisessa vapaassa pelissä. */
      twoCol: !!v.twoCol && !fiveK && !twenty && !ordered,
      sixDice: !!v.sixDice,
      /* Pikajatsissa on vuorolla yksi heitto, joten pankkiin ei kertyisi mitään. */
      bank: !!v.bank && !quick && !fiveK,
      quick,
      rollMode: ROLL_MODES.includes(v.rollMode) ? v.rollMode : 'charge',
    };
  }

  function diceCountFor(variant) { return variant.ceelo ? Scoring.CEELO.DICE : variant.quick ? Scoring.QUICK_DICE : variant.sixDice ? 6 : 5; }
  /* Heittoja vuorolla ennen pankkia. Vanhat tallennetut huoneet ilman
     quick-kenttää ovat tavallisia (3). */
  function maxRollsFor(variant) { return variant.ceelo ? Scoring.CEELO.ROLLS : variant.quick ? 1 : 3; }
  /* Pelit ilman pöytäkirjaa: paikalla on summa (total) ja pelatut vuorot (turns). */
  const turnScored = (variant) => !!(variant.fiveK || variant.twenty || variant.ceelo);
  /* Vähimmäismäärä pelaajia: Cee-lossa kierros on aina toista vastaan. */
  const minPlayersFor = (variant) => (variant.ceelo ? 2 : 1);
  /* Paikan pisteet: 5000:ssa ja 20 heitossa summa, Cee-lossa kierrosvoitot, muuten pöytäkirjan loppusumma. */
  function seatTotal(variant, p) {
    return turnScored(variant) ? (p.total || 0) : Scoring.playerTotal(p, variant.sixDice);
  }
  /* Paikka on pelannut kaikki vuoronsa (pöytäkirja täynnä, 20 heitossa 20 vuoroa). */
  function seatDone(variant, p) {
    if (variant.fiveK || variant.ceelo) return false;
    if (variant.twenty) return (p.turns || 0) >= Scoring.TWENTY_TURNS;
    return p.scs.every(sc => Scoring.scFull(sc, variant.sixDice));
  }
  function colsFor(variant) { return variant.twoCol ? 2 : 1; }
  function emptyScs(variant) { return Array.from({ length: colsFor(variant) }, () => ({})); }

  /* ---------- Paikat ---------- */
  function accountSeatId(userId) { return 'u' + userId; }
  function accountSeat(room, userId) { return room.players.find(p => p.userId === userId && !p.guest); }
  function seatsOf(room, userId) { return room.players.filter(p => p.userId === userId); }
  function nameTaken(room, name) {
    const n = name.toLowerCase();
    return room.players.some(p => p.username.toLowerCase() === n) ||
      (room.pendingGuests || []).some(g => g.username.toLowerCase() === n);
  }
  function freeColor(room) {
    const used = new Set(room.players.map(p => p.color));
    return PALETTE.find(c => !used.has(c)) || PALETTE[room.players.length % PALETTE.length];
  }

  /** Uusi paikka; seatId annetaan vieraalle, tilin paikka johdetaan userId:stä. */
  function newSeat(room, { userId, username, color, guest, seatId }) {
    return {
      seatId: guest ? seatId : accountSeatId(userId),
      guest: !!guest,
      userId,
      username,
      color: PALETTE.includes(color) ? color : freeColor(room),
      socketId: null,
      connected: true,
      disconnectedAt: null,
      scs: emptyScs(room.variant),
      bank: 0,
      total: 0,
      turns: 0,
    };
  }

  /* Paikan väri (nopat piirretään vuorossa olevan paikan värillä). Laite
     vaihtaa vain omien paikkojensa värin, milloin tahansa, ja väri on
     huoneessa yksilöllinen. */
  function setSeatColor(room, userId, seatId, color) {
    const seat = room.players.find(p => p.seatId === seatId);
    if (!seat || seat.userId !== userId) throw new Error('Voit vaihtaa vain omien pelaajiesi värin.');
    if (!PALETTE.includes(color)) throw new Error('Tuntematon väri.');
    if (room.players.some(p => p !== seat && p.color === color)) throw new Error('Väri on jo toisella pelaajalla.');
    seat.color = color;
    return seat;
  }

  /* Vuorojärjestys ennen peliä: seatIds on huoneen paikat uudessa
     järjestyksessä. Kesken pelin järjestystä ei muuteta, koska vuoro
     (room.current) on indeksi tähän listaan. */
  function reorderSeats(room, seatIds) {
    if (room.status !== 'open') throw new Error('Järjestystä voi muuttaa vain ennen peliä.');
    const byId = new Map(room.players.map(p => [p.seatId, p]));
    if (!Array.isArray(seatIds) || seatIds.length !== byId.size || new Set(seatIds).size !== byId.size ||
        !seatIds.every(id => byId.has(id))) {
      throw new Error('Järjestys ei vastaa huoneen pelaajia.');
    }
    room.players = seatIds.map(id => byId.get(id));
  }

  /* Poistaa ehdon täyttävät paikat ja korjaa vuoron. Isäntyys siirtyy, jos
     isännän tilille ei jää paikkaa. Tyhjäksi jäänyt huone jää kutsujan
     hoidettavaksi (room.players.length === 0). */
  function dropSeats(room, match) {
    if (!room.players.some(match)) return;
    const playing = room.status === 'playing';
    const cur = room.players[room.current];
    const curRemoved = !!cur && match(cur);
    /* Ennen vuorossa olevaa istuneiden poisto siirtää tätä listassa alemmas;
       jos vuorossa oleva itse poistuu, vuoro siirtyy seuraavalle puhtaalta
       pöydältä. */
    const before = room.players.slice(0, room.current).filter(match).length;
    room.players = room.players.filter(p => !match(p));
    room.lastScore = null;
    if (room.players.length === 0) return;
    if (!accountSeat(room, room.hostId)) room.hostId = (room.players.find(p => !p.guest) || room.players[0]).userId;
    if (!playing) return;
    room.current -= before;
    if (curRemoved) {
      room.current = room.current % room.players.length;
      resetTurn(room);
    }
    advanceIfCurrentFinished(room);
    checkTurnOrder(room, 'leave');
  }

  /* ---------- Pelin kulku ---------- */
  function clearBoard(room) {
    const diceCount = diceCountFor(room.variant);
    room.current = 0;
    room.rollsUsed = 0;
    room.diceValues = new Array(diceCount).fill(0);
    room.held = new Array(diceCount).fill(false);
    room.lastScore = null;
    room.lastMark = null;
    room.pot = 0;
    room.locked = new Array(diceCount).fill(false);
    room.batch = new Array(diceCount).fill(0);
    room.rollSeq = 0;
    room.rounds = room.variant.ceelo ? [newRound(1, room.players)] : [];
    room.players.forEach(p => { p.scs = emptyScs(room.variant); p.bank = 0; p.total = 0; p.turns = 0; });
  }

  function startGame(room, minPlayers) {
    if (room.status !== 'open') throw new Error('Peli on jo aloitettu.');
    const need = Math.max(minPlayers, minPlayersFor(room.variant));
    if (room.players.length < need) throw new Error(`Vähintään ${need} pelaajaa tarvitaan.`);
    room.status = 'playing';
    /* Ensimmäisen pelin jälkeen pelaajaksi pääsee vain isännän päästämänä. */
    room.played = true;
    clearBoard(room);
  }

  /* Päättynyt huone takaisin odottamaan samoilla pelaajilla. Säännöt voi
     vaihtaa samalla; ilman variant-arvoa ne säilyvät. */
  function resetForRematch(room, variant) {
    if (room.status !== 'finished') throw new Error('Peli ei ole vielä päättynyt.');
    if (variant !== undefined) room.variant = sanitizeVariant(variant);
    room.status = 'open';
    room.historySaved = false;
    room.lbEntries = null;
    clearBoard(room);
  }

  function currentPlayer(room) { return room.players[room.current]; }

  function requireTurn(room, userId) {
    const cur = currentPlayer(room);
    if (!cur || cur.userId !== userId) throw new Error('Ei ole vuorosi.');
  }

  function bankAvailable(room) {
    const cur = currentPlayer(room);
    return room.variant.bank && !!cur && (cur.bank || 0) > 0;
  }

  /* Nopan ARVOT tulevat heittävän laitteen omalta fysiikalta — huijaus ei
     ole tämän rennon kaveripelin huolenaihe. Kaikki muu tarkistetaan: vuoro,
     heittoja jäljellä (tai pankki), ja että arvot ovat muodollisesti
     järkeviä, ettei rikkinäinen data kaada pisteytystä myöhemmin. */
  /* lock: heittäjän kesken heiton lukitsemat nopat (pysähtyneet, ks.
     dice3d.js:n lockResting). Ne vain lisäävät lukittuja, eivät vapauta,
     ja vain kun vuorossa on vielä heitettävää; pikajatsissa ei lukita. */
  function roll(room, userId, diceValues, lock) {
    if (room.status !== 'playing') throw new Error('Peli ei ole käynnissä.');
    requireTurn(room, userId);
    if (room.variant.fiveK) return rollFiveK(room, diceValues);
    if (room.variant.ceelo) return rollCeelo(room, diceValues);
    const diceCount = diceCountFor(room.variant);
    const useBank = room.rollsUsed >= maxRollsFor(room.variant);
    if (useBank && !bankAvailable(room)) throw new Error('Heitot käytetty — valitse rivi.');
    if (
      !Array.isArray(diceValues) ||
      diceValues.length !== diceCount ||
      !diceValues.every((v) => Number.isInteger(v) && v >= 1 && v <= 6)
    ) {
      throw new Error('Virheelliset noppien arvot.');
    }
    room.diceValues = diceValues.slice();
    room.lastScore = null;
    if (useBank) currentPlayer(room).bank--;
    else room.rollsUsed++;
    if (Array.isArray(lock) && !room.variant.quick &&
        (room.rollsUsed < maxRollsFor(room.variant) || bankAvailable(room))) {
      lock.slice(0, diceCount).forEach((h, i) => { if (h === true) room.held[i] = true; });
    }
    return room.diceValues;
  }

  function hold(room, userId, index) {
    if (room.status !== 'playing') throw new Error('Peli ei ole käynnissä.');
    requireTurn(room, userId);
    if (room.variant.fiveK) return holdFiveK(room, index);
    if (room.variant.ceelo) throw new Error('Cee-lossa heitetään aina kaikki nopat.');
    if (room.variant.quick) throw new Error('Pikajatsissa nopat heitetään kerran — lukitusta ei ole.');
    const diceCount = diceCountFor(room.variant);
    if (!Number.isInteger(index) || index < 0 || index >= diceCount) throw new Error('Virheellinen noppa.');
    if (room.rollsUsed === 0) throw new Error('Heitä ensin.');
    if (room.rollsUsed >= maxRollsFor(room.variant) && !bankAvailable(room)) throw new Error('Ei enää heittoja tällä vuorolla.');
    room.held[index] = !room.held[index];
  }

  function resetTurn(room) {
    const diceCount = diceCountFor(room.variant);
    room.rollsUsed = 0;
    room.held = new Array(diceCount).fill(false);
    room.diceValues = new Array(diceCount).fill(0);
    room.pot = 0;
    room.locked = new Array(diceCount).fill(false);
    room.batch = new Array(diceCount).fill(0);
  }

  function filledCount(p) {
    return p.scs.reduce((n, sc) => n + Object.keys(sc).length, 0);
  }

  /* ---------- 5000 ---------- */
  const FK = Scoring.FIVEK;
  const isValues = (dv, n) => Array.isArray(dv) && dv.length === n && dv.every(v => Number.isInteger(v) && v >= 1 && v <= 6);
  /* Viimeisimmän heiton nopat (ei aiemmin sivuun siirretyt) ja niistä nyt
     sivuun valitut. */
  function fkThrown(room) { return room.diceValues.filter((v, i) => !room.locked[i]); }
  function fkSelected(room) { return room.diceValues.filter((v, i) => room.held[i] && !room.locked[i]); }

  /* Vuoron tilanne: mitä valinta tuottaa ja mitä pelaaja saa tehdä. Ilman
     valintaa koko heitto siirtyy sivuun, jos sen jokainen noppa tuottaa
     pisteitä (auto). hot = seuraava heitto heittää kaikki nopat. */
  function fkTurn(room) {
    const n = diceCountFor(room.variant);
    const p = currentPlayer(room);
    const out = { pot: room.pot || 0, sel: 0, auto: false, hot: false, canRoll: true, bankValue: 0, canBank: false };
    if (room.status !== 'playing' || !p || room.rollsUsed === 0) return out;
    const sel = fkSelected(room);
    const thrown = fkThrown(room);
    out.sel = Scoring.fkScoreSet(sel, n);
    if (!sel.length) { out.sel = Scoring.fkScoreSet(thrown, n); out.auto = out.sel > 0; }
    out.canRoll = out.sel > 0;
    out.hot = out.auto || (out.sel > 0 && room.held.every(Boolean));
    out.bankValue = out.pot + Scoring.fkBest(thrown, n).pts;
    out.canBank = (p.total || 0) > 0 || out.bankValue >= FK.OPEN;
    return out;
  }

  function fkGameOver(room) {
    const t = room.players[0].turns || 0;
    return room.players.some(p => (p.total || 0) >= FK.TARGET) && room.players.every(p => (p.turns || 0) === t);
  }

  /* Vuoro päättyy pankitukseen tai tyhjään heittoon. Silmäluvut jäävät
     näkyviin seuraavaan heittoon asti. */
  function fkEndTurn(room, mark) {
    const n = diceCountFor(room.variant);
    const p = currentPlayer(room);
    p.turns = (p.turns || 0) + 1;
    room.lastMark = Object.assign({ seatId: p.seatId, n: room.rollSeq }, mark);
    room.pot = 0;
    room.rollsUsed = 0;
    room.held = new Array(n).fill(false);
    room.locked = new Array(n).fill(false);
    room.batch = new Array(n).fill(0);
    room.current = (room.current + 1) % room.players.length;
    advanceIfCurrentFinished(room);
    checkTurnOrder(room, '5000');
  }

  function rollFiveK(room, diceValues) {
    const n = diceCountFor(room.variant);
    if (!isValues(diceValues, n)) throw new Error('Virheelliset noppien arvot.');
    if (room.rollsUsed > 0) {
      const t = fkTurn(room);
      if (!t.canRoll) throw new Error('Siirrä ensin sivuun pisteitä tuottavia noppia.');
      room.pot = t.pot + t.sel;
      if (t.hot) { room.held.fill(false); room.locked.fill(false); room.batch = new Array(n).fill(0); }
      else {
        if (!Array.isArray(room.batch)) room.batch = new Array(n).fill(0);
        room.held.forEach((h, i) => { if (h && !room.locked[i]) room.batch[i] = room.rollsUsed; });
        room.locked = room.held.slice();
      }
    }
    room.diceValues = diceValues.map((v, i) => (room.locked[i] ? room.diceValues[i] : v));
    room.rollsUsed++;
    room.rollSeq = (room.rollSeq || 0) + 1;
    room.lastScore = null;
    if (Scoring.fkBest(fkThrown(room), n).pts === 0) fkEndTurn(room, { bust: true, pts: 0, lost: room.pot });
    return room.diceValues;
  }

  /* Nopan siirto sivuun tai takaisin. Ykkönen ja vitonen siirtyvät aina
     yksin, myös kun niitä on kolme tai useampi: pelaaja voi ottaa yhden ja
     heittää loput. Muu silmäluku tuottaa pisteitä vain ryhmänä (kolme tai
     useampi samaa), joten se siirtyy ryhmänä, ja noppa joka tuottaa pisteitä
     vain koko heiton yhdistelmässä (suora, kolme paria) vie mukanaan koko
     heiton. */
  function holdFiveK(room, index) {
    const n = diceCountFor(room.variant);
    if (!Number.isInteger(index) || index < 0 || index >= n) throw new Error('Virheellinen noppa.');
    if (room.rollsUsed === 0) throw new Error('Heitä ensin.');
    if (room.locked[index]) throw new Error('Noppa on siirretty sivuun jo aiemmalla heitolla.');
    const on = !room.held[index];
    const v = room.diceValues[index];
    const free = room.diceValues.map((x, i) => !room.locked[i]);
    const same = room.diceValues.filter((x, i) => free[i] && x === v).length;
    const thrownIdx = room.diceValues.map((x, i) => i).filter(i => free[i]);
    const best = Scoring.fkBest(thrownIdx.map(i => room.diceValues[i]), n);
    if (on && !best.mask[thrownIdx.indexOf(index)]) throw new Error('Tämä noppa ei tuota pisteitä.');
    const group = v === 1 || v === 5 ? (i) => i === index
      : same >= 3 ? (i) => room.diceValues[i] === v
      : () => true;
    for (let i = 0; i < n; i++) if (free[i] && group(i)) room.held[i] = on;
  }

  function bank(room, userId) {
    if (room.status !== 'playing') throw new Error('Peli ei ole käynnissä.');
    requireTurn(room, userId);
    if (!room.variant.fiveK) throw new Error('Pankitus kuuluu vain 5000-peliin.');
    if (room.rollsUsed === 0) throw new Error('Heitä ensin.');
    const t = fkTurn(room);
    if (!t.canBank) throw new Error(`Avaukseen tarvitaan vähintään ${FK.OPEN} pistettä yhdellä vuorolla.`);
    const p = currentPlayer(room);
    p.total = (p.total || 0) + t.bankValue;
    fkEndTurn(room, { bank: true, pts: t.bankValue });
    return t.bankValue;
  }

  /* ---------- Cee-lo ---------- */
  function newRound(no, players) {
    return { no, alive: players.map(p => p.seatId), done: [], hands: {}, winner: null };
  }
  const curRound = (room) => room.rounds[room.rounds.length - 1];
  const lastHand = (r, seatId) => { const h = r.hands[seatId]; return h[h.length - 1]; };

  /* Seuraava heittäjä: kierroksen aloittajasta alkaen ensimmäinen mukana
     oleva, joka ei ole vielä heittänyt. Aloittaja vaihtuu joka kierroksella,
     koska myöhemmin heittävä tietää, mikä tulos pitää voittaa. */
  function ceNext(room) {
    const r = curRound(room);
    const n = room.players.length;
    for (let k = 0; k < n; k++) {
      const i = (r.no - 1 + k) % n;
      const id = room.players[i].seatId;
      if (r.alive.includes(id) && !r.done.includes(id)) return i;
    }
    return -1;
  }

  /* Kierroksen ratkaisu, kun joku on heittänyt 4-5-6:n tai kaikki mukana
     olevat ovat heittäneet. 4-5-6 ei odota muita: se tasoittaa myöhemmin
     heittävän etua, kun hän tietää voitettavan tuloksen.
     { round, winner } tai tasatuloksessa { round, tie: [seatId] }; null, kun
     kierros on kesken. */
  function ceSettle(room) {
    const r = curRound(room);
    const instant = r.alive.filter(id => r.done.includes(id) && Scoring.ceeloResult(lastHand(r, id).dice).kind === '456');
    if (!instant.length && r.alive.length > 1 && r.alive.some(id => !r.done.includes(id))) return null;
    let top = instant.length ? instant.slice(0, 1) : r.alive;
    if (top.length > 1) {
      const rank = (id) => Scoring.ceeloResult(lastHand(r, id).dice).rank;
      const best = Math.max(...top.map(rank));
      top = top.filter(id => rank(id) === best);
    }
    if (top.length > 1) {
      r.alive = top;
      r.done = [];
      return { round: r.no, tie: top.slice() };
    }
    r.winner = top[0];
    const w = room.players.find(p => p.seatId === r.winner);
    w.total = (w.total || 0) + 1;
    if (w.total >= Scoring.CEELO.TARGET) room.status = 'finished';
    else room.rounds.push(newRound(r.no + 1, room.players));
    return { round: r.no, winner: r.winner };
  }

  function rollCeelo(room, diceValues) {
    const n = diceCountFor(room.variant);
    if (!isValues(diceValues, n)) throw new Error('Virheelliset noppien arvot.');
    room.diceValues = diceValues.slice();
    room.rollsUsed++;
    room.rollSeq = (room.rollSeq || 0) + 1;
    room.lastScore = null;
    const hand = Scoring.ceeloHand(diceValues);
    if (room.rollsUsed >= Scoring.CEELO.ROLLS || (hand && (hand.kind === '456' || hand.kind === '123'))) ceEndTurn(room, false);
    return room.diceValues;
  }

  /* Vuoron loppu viimeisimmän heiton tulokseen. kept = pelaaja piti
     tuloksen itse. Silmäluvut jäävät näkyviin seuraavaan heittoon. */
  function ceEndTurn(room, kept) {
    const p = currentPlayer(room);
    const r = curRound(room);
    const dice = room.diceValues.slice().sort((a, b) => a - b);
    (r.hands[p.seatId] = r.hands[p.seatId] || []).push({ n: room.rollSeq, dice });
    r.done.push(p.seatId);
    p.turns = (p.turns || 0) + 1;
    room.lastMark = { seatId: p.seatId, n: room.rollSeq, dice, kept, rolls: room.rollsUsed, end: ceSettle(room) };
    room.rollsUsed = 0;
    if (room.status === 'playing') room.current = ceNext(room);
  }

  function keepCeelo(room) {
    if (!Scoring.ceeloHand(room.diceValues)) throw new Error('Heitossa ei ole tulosta — heitä uudestaan.');
    ceEndTurn(room, true);
    return 0;
  }

  /* Pelaajan lähdettyä: hän ei ole enää mukana kierroksella, ja viimeinen
     mukana oleva voittaa sen. Jos kaikki uusinnassa olleet lähtivät, kierros
     alkaa alusta. Yksin jäänyt pelaaja voittaa pelin. */
  function ceAfterLeave(room) {
    if (room.players.length < 2) { room.status = 'finished'; return; }
    const here = new Set(room.players.map(p => p.seatId));
    const r = curRound(room);
    r.alive = r.alive.filter(id => here.has(id));
    r.done = r.done.filter(id => here.has(id));
    if (!r.alive.length) room.rounds[room.rounds.length - 1] = newRound(r.no, room.players);
    ceSettle(room);
    if (room.status !== 'playing') return;
    const want = ceNext(room);
    if (want !== room.current) { room.current = want; resetTurn(room); }
  }

  /* Vuorojärjestyksen tarkistus. Jokainen vuoro merkitsee tasan yhden rivin,
     joten kierroksen aikana pelaajilla on merkittyjä rivejä [k+1, …, k+1, k, …, k]
     ja vuorossa on ensimmäinen jolla on k. Toisin sanoen: kaikki ennen vuorossa
     olevaa ovat heittäneet ja merkinneet tuloksensa tällä kierroksella. Jos tila
     on jostain syystä muuta, vuoro korjataan sille jonka kuuluu pelata — ja
     kesken jäänyt vuoro alkaa alusta, koska sen heitot eivät ole hänen. */
  function expectedCurrent(room) {
    if (room.variant.ceelo) return ceNext(room);
    const byTurns = turnScored(room.variant);
    let best = -1, min = Infinity;
    room.players.forEach((p, i) => {
      if (seatDone(room.variant, p)) return;
      const n = byTurns ? (p.turns || 0) : filledCount(p);
      if (n < min) { min = n; best = i; }
    });
    return best;
  }

  function checkTurnOrder(room, where) {
    if (room.status !== 'playing') return;
    const want = expectedCurrent(room);
    if (want === -1 || want === room.current) return;
    console.warn(`[vuoro] ${where}: huone ${room.id} vuorossa ${room.current}, kuuluisi ${want} — korjataan`);
    room.current = want;
    resetTurn(room);
  }

  /* Peli päättyy kun jokaisen kaikki sarakkeet ovat täynnä; muuten vuoro
     ohittaa ne jotka ovat jo valmiita. */
  function advanceIfCurrentFinished(room) {
    if (room.players.length === 0) return;
    if (room.variant.fiveK) {
      if (fkGameOver(room)) room.status = 'finished';
      return;
    }
    if (room.variant.ceelo) { ceAfterLeave(room); return; }
    if (room.players.every(p => seatDone(room.variant, p))) {
      room.status = 'finished';
      return;
    }
    let guard = 0;
    while (seatDone(room.variant, room.players[room.current]) && guard++ < room.players.length + 1) {
      room.current = (room.current + 1) % room.players.length;
    }
  }

  function score(room, userId, categoryId, col) {
    if (room.status !== 'playing') throw new Error('Peli ei ole käynnissä.');
    requireTurn(room, userId);
    if (room.variant.fiveK) throw new Error('5000-pelissä ei merkitä rivejä.');
    if (room.rollsUsed === 0) throw new Error('Heitä ensin.');
    if (room.variant.ceelo) return keepCeelo(room);
    const six = room.variant.sixDice;
    const p = currentPlayer(room);
    if (room.variant.twenty) return scoreTwenty(room, p);
    /* Järjestysjatsissa rivi on aina seuraava tyhjä; pyydetty rivi saa
       puuttua, mutta muu rivi on virhe. */
    if (room.variant.ordered) {
      const next = Scoring.nextOrdered(p.scs[0], six);
      if (categoryId && categoryId !== next) {
        const cat = Scoring.allCats(six).find(c => c.id === next);
        throw new Error(`Järjestysjatsissa merkitään seuraava rivi: ${cat ? cat.name : next}.`);
      }
      categoryId = next;
    }
    const validId = Scoring.allCats(six).some(c => c.id === categoryId);
    if (!validId) throw new Error('Tuntematon kategoria.');
    const colIdx = room.variant.twoCol ? (col === 1 ? 1 : 0) : 0;
    if (!p.scs[colIdx]) throw new Error('Virheellinen sarake.');
    if (p.scs[colIdx][categoryId] !== undefined) throw new Error('Rivi on jo merkitty.');
    const pts = Scoring.scoreCat(categoryId, room.diceValues, six);
    const undo = {
      userId: p.userId, seatId: p.seatId, col: colIdx, categoryId, bank: p.bank || 0,
      current: room.current, rollsUsed: room.rollsUsed,
      diceValues: room.diceValues.slice(), held: room.held.slice(),
      seats: room.players.map(x => x.seatId).join(','),
      prevMark: room.lastMark || null,
    };
    p.scs[colIdx][categoryId] = pts;
    /* Viimeisin merkintä kaikille näkyviin seuraavaan merkintään asti. */
    room.lastMark = { seatId: p.seatId, col: colIdx, categoryId, pts };
    if (room.variant.bank) p.bank = (p.bank || 0) + Math.max(0, maxRollsFor(room.variant) - room.rollsUsed);
    resetTurn(room);
    room.current = (room.current + 1) % room.players.length;
    advanceIfCurrentFinished(room);
    checkTurnOrder(room, 'score');
    /* Pelin päättänyttä merkintää ei voi perua: tulos on jo historiassa ja
       tulostaulussa. */
    room.lastScore = room.status === 'playing' ? undo : null;
    return pts;
  }

  /* 20 heittoa: vuoro saa heiton parhaan rivin pisteet. Viimeisin
     merkintä on { seatId, n, categoryId, pts }, jossa n on paikan vuoron
     numero. Heittopankilla käyttämättä jääneet heitot menevät pankkiin
     kuten pöytäkirjapelissä. */
  function scoreTwenty(room, p) {
    const best = Scoring.bestCat(room.diceValues, room.variant.sixDice);
    const undo = {
      userId: p.userId, seatId: p.seatId, total: p.total || 0, turns: p.turns || 0, bank: p.bank || 0,
      current: room.current, rollsUsed: room.rollsUsed,
      diceValues: room.diceValues.slice(), held: room.held.slice(),
      seats: room.players.map(x => x.seatId).join(','),
      prevMark: room.lastMark || null,
    };
    p.total = (p.total || 0) + best.pts;
    p.turns = (p.turns || 0) + 1;
    room.lastMark = { seatId: p.seatId, n: p.turns, categoryId: best.id, pts: best.pts };
    if (room.variant.bank) p.bank = (p.bank || 0) + Math.max(0, maxRollsFor(room.variant) - room.rollsUsed);
    resetTurn(room);
    room.current = (room.current + 1) % room.players.length;
    advanceIfCurrentFinished(room);
    checkTurnOrder(room, 'score');
    room.lastScore = room.status === 'playing' ? undo : null;
    return best.pts;
  }

  /* PERUMINEN: merkinnän tehnyt laite (userId; laitteen kaikki paikat) voi
     perua viimeisimmän merkinnän, kunnes seuraava heitto tehdään. Vuoro
     palaa samoihin noppiin, heittoihin ja pankkiin, joten vuoroa voi jatkaa
     heittämällä (myös pankista) tai merkitä toisen rivin. Pelaajien
     muuttuminen välissä (poistuminen, poisto) estää perumisen, koska vuoro
     on indeksi pelaajalistaan. */
  function undoScore(room, userId) {
    const u = room.lastScore;
    if (room.status !== 'playing' || !u) throw new Error('Ei peruttavaa.');
    if (u.userId !== userId) throw new Error('Vain merkinnän tehnyt voi perua sen.');
    const p = room.players.find(x => x.seatId === u.seatId);
    if (!p || room.players.map(x => x.seatId).join(',') !== u.seats) {
      room.lastScore = null;
      throw new Error('Pelaajat ovat vaihtuneet, joten merkintää ei voi enää perua.');
    }
    if (room.variant.twenty) {
      p.total = u.total; p.turns = u.turns;
      /* Ennen heittopankkia tallennetussa merkinnässä pankkia ei ole. */
      if (u.bank !== undefined) p.bank = u.bank;
    } else { delete p.scs[u.col][u.categoryId]; p.bank = u.bank; }
    room.current = u.current;
    room.rollsUsed = u.rollsUsed;
    room.diceValues = u.diceValues.slice();
    room.held = u.held.slice();
    room.lastMark = u.prevMark || null;
    room.lastScore = null;
  }

  function rankings(room) {
    return [...room.players]
      .map(p => ({
        seatId: p.seatId, userId: p.userId, username: p.username, guest: !!p.guest,
        total: seatTotal(room.variant, p), turns: p.turns || 0,
      }))
      .sort((a, b) => b.total - a.total);
  }

  /** Huoneen tila asiakkaalle; palvelin lisää katsojat ja estetyt. */
  function publicState(room) {
    return {
      id: room.id,
      name: room.name,
      status: room.status,
      hostId: room.hostId,
      maxPlayers: room.maxPlayers,
      variant: room.variant,
      diceCount: diceCountFor(room.variant),
      /* 5000:ssa heittoja ei ole rajattu (0); vuoron tilanne on fiveK-kentässä. */
      maxRolls: room.variant.fiveK ? 0 : maxRollsFor(room.variant),
      fiveK: room.variant.fiveK ? Object.assign(fkTurn(room), {
        locked: room.locked || [], batch: room.batch || [], target: FK.TARGET, open: FK.OPEN, rollSeq: room.rollSeq || 0,
      }) : null,
      ceelo: room.variant.ceelo ? { target: Scoring.CEELO.TARGET, rollSeq: room.rollSeq || 0, rounds: room.rounds || [] } : null,
      current: room.current,
      rollsUsed: room.rollsUsed,
      diceValues: room.diceValues,
      held: room.held,
      bankAvailable: bankAvailable(room),
      /* Laite (userId), joka voi perua viimeisimmän merkinnän. */
      undoBy: room.status === 'playing' && room.lastScore ? room.lastScore.userId : null,
      /* Viimeisin merkintä: { seatId, col, categoryId, pts } tai null.
         5000:ssa vuoron loppu: { seatId, n, pts, bank } tai { seatId, n, bust, lost }.
         20 heitossa { seatId, n, categoryId, pts }, n = paikan vuoron numero.
         Cee-lossa { seatId, n, dice, kept, rolls, end }, end = ceSettle:n tulos. */
      lastMark: room.lastMark || null,
      players: room.players.map(p => ({
        seatId: p.seatId, guest: !!p.guest,
        userId: p.userId, username: p.username, color: p.color,
        scs: p.scs, bank: p.bank || 0, total: p.total || 0, turns: p.turns || 0, connected: p.connected !== false,
      })),
      pendingGuests: (room.pendingGuests || []).map(g => ({ seatId: g.seatId, userId: g.userId, username: g.username, color: g.color })),
      played: !!room.played || room.status !== 'open',
      rankings: room.status === 'finished' ? rankings(room) : null,
      lbEntries: room.status === 'finished' ? (room.lbEntries || null) : null,
    };
  }

  const api = {
    PALETTE, MAX_PLAYERS, ROLL_MODES, EMOTES,
    sanitizeVariant, diceCountFor, maxRollsFor, minPlayersFor, seatTotal, turnScored, seatDone, colsFor, emptyScs,
    accountSeatId, accountSeat, seatsOf, nameTaken, freeColor, newSeat, dropSeats, setSeatColor, reorderSeats,
    startGame, resetForRematch, currentPlayer, requireTurn, bankAvailable,
    roll, hold, bank, resetTurn, score, undoScore, rankings, publicState,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api; /* Node (palvelin) */
  } else {
    root.RoomRules = api;  /* selain (globaali) */
  }

})(typeof window !== 'undefined' ? window : globalThis);
