"use strict";
/* ============================================================
   holdem-rules.js — Texas hold'em -pöydän säännöt: pakka, jako,
   panostuskierrokset, sivupotit, käsien vertailu ja turnauksen kulku.
   Puhdas moduuli kuten room-rules.js: ei DOM:ia, ei verkkoa, ei
   tallennusta. Paikat (seat) ja niiden hallinta ovat room-rules.js:n;
   tämä lisää paikalle pelimerkit ja käden.

   Peli on turnaus (sit and go): jokainen aloittaa samalla pinolla,
   blindit nousevat käsimäärän mukaan, ja pelimerkkinsä menettänyt putoaa.
   Viimeinen jäljelle jäänyt voittaa.

   KORTIT ovat merkkijonoja: arvo (23456789TJQKA) ja maa (s h d c),
   esimerkiksi 'As' tai 'Td'.

   SALAISUUS: pakka ja pelaajien kortit ovat huoneessa (palvelimen
   muistissa ja tallennuksessa), mutta publicState() antaa kortit vain
   paikan omalle laitteelle ja näytetyt kaikille.

   VUORO: room.hand.toAct on vuorossa olevan paikan seatId, ja room.current
   pidetään samassa paikassa sen indeksinä, koska huoneen yhteinen koodi
   (heiton striimaus, MCP) katsoo vuoroa siitä.

   Funktiot muuttavat huone-oliota paikallaan ja heittävät Errorin, kun
   toiminto ei ole sallittu.
   ============================================================ */
(function (root) {
  const RoomRules = (typeof module !== 'undefined' && module.exports)
    ? require('./room-rules.js') : root.RoomRules;

  const RANKS = '23456789TJQKA';
  const SUITS = 'shdc';
  /* Blinditasot [pieni, iso]. Peli alkaa tasolta, jonka pieni blindi on
     config.sb, nousee portaan joka `levelHands`. käden jälkeen ja jää
     viimeiselle. Isännän tuplaukset (room.blindDoubles) kertovat tason
     arvot kahdella kukin. */
  const BLIND_LEVELS = [
    [5, 10], [10, 20], [15, 30], [25, 50], [50, 100], [75, 150], [100, 200], [150, 300],
    [200, 400], [300, 600], [500, 1000], [750, 1500], [1000, 2000], [1500, 3000], [2500, 5000],
  ];
  const STACKS = [500, 1000, 2000, 5000];
  const START_SB = [5, 10, 25, 50, 100];
  const MAX_DOUBLES = 10;
  const HAND_NAMES = ['Hai', 'Pari', 'Kaksi paria', 'Kolmoset', 'Suora', 'Väri', 'Täyskäsi', 'Neloset', 'Värisuora'];
  /* Arvot monikossa käden nimeen ("Pari: ässät"). */
  const RANK_PLURAL = { 2: 'kakkoset', 3: 'kolmoset', 4: 'neloset', 5: 'vitoset', 6: 'kutoset', 7: 'seiskat', 8: 'kasit',
    9: 'ysit', 10: 'kympit', 11: 'jätkät', 12: 'rouvat', 13: 'kuninkaat', 14: 'ässät' };
  const MIN_PLAYERS = 2;
  const MAX_PLAYERS = 9;

  /** Siivoa pyydetyt asetukset tunnettuun muotoon. */
  function sanitizeConfig(c) {
    c = c || {};
    const stack = STACKS.includes(+c.stack) ? +c.stack : 1000;
    const lh = parseInt(c.levelHands, 10);
    return {
      stack,
      sb: START_SB.includes(+c.sb) ? +c.sb : 10,
      /* 0 = blindit eivät nouse. */
      levelHands: Number.isInteger(lh) && lh >= 0 && lh <= 50 ? lh : 10,
    };
  }

  /* ---------- Pakka ---------- */
  function newDeck() {
    const d = [];
    for (const s of SUITS) for (const r of RANKS) d.push(r + s);
    return d;
  }

  /* Tasajakautunut kokonaisluku 0..n-1. Palvelimella cryptosta, selaimessa
     crypto.getRandomValuesista; testit voivat antaa oman. */
  function defaultRandInt(n) {
    if (typeof module !== 'undefined' && module.exports) return require('crypto').randomInt(n);
    const lim = Math.floor(0x100000000 / n) * n;
    const buf = new Uint32Array(1);
    do { root.crypto.getRandomValues(buf); } while (buf[0] >= lim);
    return buf[0] % n;
  }

  function shuffled(randInt) {
    const d = newDeck();
    for (let i = d.length - 1; i > 0; i--) {
      const j = randInt(i + 1);
      [d[i], d[j]] = [d[j], d[i]];
    }
    return d;
  }

  /* ---------- Käden arvo ----------
     eval5 antaa viiden kortin kädelle luvun, jossa suurempi on parempi:
     kategoria (HAND_NAMES-indeksi) ja ratkaisevat arvot 16-kantaisina
     numeroina sen perässä. */
  function rankOf(c) { return RANKS.indexOf(c[0]) + 2; }

  function eval5(cards) {
    const rs = cards.map(rankOf).sort((a, b) => b - a);
    const flush = cards.every(c => c[1] === cards[0][1]);
    const uniq = [...new Set(rs)];
    let straightTop = 0;
    if (uniq.length === 5) {
      if (rs[0] - rs[4] === 4) straightTop = rs[0];
      else if (rs[0] === 14 && rs[1] === 5) straightTop = 5; // A-2-3-4-5
    }
    const counts = new Map();
    rs.forEach(r => counts.set(r, (counts.get(r) || 0) + 1));
    const groups = [...counts.entries()].sort((a, b) => b[1] - a[1] || b[0] - a[0]);
    const shape = groups.map(g => g[1]).join('');
    const byGroup = groups.map(g => g[0]);
    let cat, keys;
    if (straightTop && flush) { cat = 8; keys = [straightTop]; }
    else if (shape === '41') { cat = 7; keys = byGroup; }
    else if (shape === '32') { cat = 6; keys = byGroup; }
    else if (flush) { cat = 5; keys = rs; }
    else if (straightTop) { cat = 4; keys = [straightTop]; }
    else if (shape === '311') { cat = 3; keys = byGroup; }
    else if (shape === '221') { cat = 2; keys = byGroup; }
    else if (shape === '2111') { cat = 1; keys = byGroup; }
    else { cat = 0; keys = rs; }
    let v = cat;
    for (let i = 0; i < 5; i++) v = v * 16 + (keys[i] || 0);
    return v;
  }

  function categoryOf(value) { return Math.floor(value / 16 ** 5); }

  /* Käden nimi ratkaisevine arvoineen arvosta (eval5). */
  function handName(value) {
    const cat = categoryOf(value);
    const k = [4, 3, 2, 1, 0].map(i => Math.floor(value / 16 ** i) % 16);
    const pl = (r) => RANK_PLURAL[r];
    switch (cat) {
      case 8: return k[0] === 14 ? 'Kuningasvärisuora' : 'Värisuora';
      case 7: return `Neloset: ${pl(k[0])}`;
      case 6: return `Täyskäsi: ${pl(k[0])} ja ${pl(k[1])}`;
      case 3: return `Kolmoset: ${pl(k[0])}`;
      case 2: return `Kaksi paria: ${pl(k[0])} ja ${pl(k[1])}`;
      case 1: return `Pari: ${pl(k[0])}`;
      default: return HAND_NAMES[cat];
    }
  }

  /** Paras viiden kortin käsi 5–7 kortista: { value, cat, name, cards }. */
  function bestHand(cards) {
    let best = null;
    const n = cards.length;
    const pick = [];
    (function rec(start) {
      if (pick.length === 5) {
        const five = pick.map(i => cards[i]);
        const value = eval5(five);
        if (!best || value > best.value) best = { value, cards: five };
        return;
      }
      for (let i = start; i <= n - (5 - pick.length); i++) { pick.push(i); rec(i + 1); pick.pop(); }
    })(0);
    if (!best) return null;
    best.cat = categoryOf(best.value);
    best.name = handName(best.value);
    return best;
  }

  /* ---------- Paikat pöydässä ---------- */
  function seatById(room, seatId) { return room.players.find(p => p.seatId === seatId) || null; }
  /* Vielä turnauksessa: pelimerkkejä, tai kaikki kesken olevassa kädessä. */
  function alive(p) { return !p.place && (p.chips > 0 || (p.dealt && !p.folded)); }
  function contesting(p) { return p.dealt && !p.folded; }
  function canAct(p) { return p.dealt && !p.folded && !p.allIn; }

  /* Ensimmäinen ehdon täyttävä paikka seatId:n jälkeen myötäpäivään
     (huoneen järjestyksessä, kiertäen). Ilman seatId:tä aloitetaan alusta. */
  function nextSeat(room, seatId, pred) {
    const ps = room.players;
    const i = ps.findIndex(p => p.seatId === seatId);
    for (let k = 1; k <= ps.length; k++) {
      const p = ps[(i + k + ps.length) % ps.length];
      if (pred(p)) return p;
    }
    return null;
  }

  function syncCurrent(room) {
    const h = room.hand;
    const i = h && h.toAct ? room.players.findIndex(p => p.seatId === h.toAct) : -1;
    room.current = i >= 0 ? i : 0;
  }

  /* ---------- Pelin kulku ---------- */
  function resetSeat(p, stack) {
    p.chips = stack;
    p.hole = [];
    p.bet = 0;
    p.committed = 0;
    p.folded = false;
    p.allIn = false;
    p.acted = false;
    p.canRaise = true;
    p.dealt = false;
    p.shown = false;
    p.place = null;
  }

  function startGame(room, randInt = defaultRandInt) {
    if (room.status !== 'open') throw new Error('Peli on jo aloitettu.');
    if (room.players.length < MIN_PLAYERS) throw new Error(`Vähintään ${MIN_PLAYERS} pelaajaa tarvitaan.`);
    room.config = sanitizeConfig(room.config);
    room.status = 'playing';
    room.played = true;
    room.finishOrder = [];
    room.blindDoubles = 0;
    room.players.forEach(p => resetSeat(p, room.config.stack));
    room.hand = null;
    startHand(room, randInt);
  }

  function resetForRematch(room, config) {
    if (room.status !== 'finished') throw new Error('Peli ei ole vielä päättynyt.');
    if (config !== undefined) room.config = sanitizeConfig(config);
    room.status = 'open';
    room.historySaved = false;
    room.lbEntries = null;
    room.hand = null;
    room.finishOrder = [];
    room.blindDoubles = 0;
    room.players.forEach(p => resetSeat(p, room.config.stack));
  }

  function blindsFor(room, handNo) {
    const lh = room.config.levelHands;
    const start = Math.max(0, BLIND_LEVELS.findIndex(l => l[0] === (room.config.sb || 10)));
    const level = Math.min(start + (lh ? Math.floor((handNo - 1) / lh) : 0), BLIND_LEVELS.length - 1);
    const m = 2 ** (room.blindDoubles || 0);
    return { level, sb: BLIND_LEVELS[level][0] * m, bb: BLIND_LEVELS[level][1] * m };
  }

  /** Isäntä tuplaa blindit; voimaan seuraavasta jaosta. Kesken käden se on
   *  seuraava käsi, käsien välissä juuri jaettava. */
  function doubleBlinds(room) {
    if (room.status !== 'playing') throw new Error('Blindit voi tuplata vain pelin aikana.');
    if ((room.blindDoubles || 0) >= MAX_DOUBLES) throw new Error('Blindit on jo tuplattu tarpeeksi monta kertaa.');
    room.blindDoubles = (room.blindDoubles || 0) + 1;
    return blindsFor(room, room.hand ? room.hand.no + 1 : 1);
  }

  /** Pelaaja näyttää korttinsa käden päätyttyä, vaikka näyttöön ei tultu:
   *  luovuttaneen tai ilman näyttöä voittaneen kortit näkyviin kaikille. */
  function showCards(room, userId, seatId) {
    const h = room.hand;
    if (!h || h.street !== 'done') throw new Error('Kortit voi näyttää, kun käsi on päättynyt.');
    const p = seatById(room, seatId);
    if (!p || p.userId !== userId) throw new Error('Paikka ei ole sinun.');
    if (!p.dealt || !p.hole || !p.hole.length) throw new Error('Sinulla ei ole kortteja tässä kädessä.');
    p.shown = true;
  }

  function pay(p, amount) {
    const a = Math.max(0, Math.min(amount, p.chips));
    p.chips -= a;
    p.bet += a;
    p.committed += a;
    if (p.chips === 0) p.allIn = true;
    return a;
  }

  function startHand(room, randInt = defaultRandInt) {
    const prev = room.hand;
    const live = room.players.filter(p => p.chips > 0);
    if (live.length < MIN_PLAYERS) return finishGame(room);
    const no = (prev ? prev.no : 0) + 1;
    const { level, sb, bb } = blindsFor(room, no);
    room.players.forEach(p => {
      p.hole = []; p.bet = 0; p.committed = 0; p.folded = false; p.allIn = false;
      p.acted = false; p.canRaise = true; p.shown = false;
      p.dealt = p.chips > 0;
      p.startChips = p.chips;
    });
    const button = prev
      ? nextSeat(room, prev.button, p => p.dealt)
      : live[randInt(live.length)];
    const heads = live.length === 2;
    const sbSeat = heads ? button : nextSeat(room, button.seatId, p => p.dealt);
    const bbSeat = nextSeat(room, sbSeat.seatId, p => p.dealt);
    const h = room.hand = {
      no, level, sb, bb,
      button: button.seatId, sbSeat: sbSeat.seatId, bbSeat: bbSeat.seatId,
      deck: shuffled(randInt),
      board: [],
      street: 'preflop',
      toAct: null,
      currentBet: 0,
      minRaise: bb,
      dead: 0,
      seq: (prev ? prev.seq : 0) + 1,
      lastAction: null,
      result: null,
    };
    pay(sbSeat, sb);
    pay(bbSeat, bb);
    h.currentBet = bb;
    h.blinds = { [sbSeat.seatId]: sbSeat.bet, [bbSeat.seatId]: bbSeat.bet };
    // Jako alkaa napista vasemmalle, kaksi kierrosta.
    for (let r = 0; r < 2; r++) {
      let p = button;
      do { p = nextSeat(room, p.seatId, q => q.dealt); p.hole.push(h.deck.pop()); } while (p !== button);
    }
    advance(room, bbSeat.seatId);
  }

  /** Vuorossa olevan paikan vaihtoehdot, tai null. */
  function options(room) {
    const h = room.hand;
    if (room.status !== 'playing' || !h || !h.toAct) return null;
    const p = seatById(room, h.toAct);
    const toCall = Math.min(h.currentBet - p.bet, p.chips);
    const maxTo = p.bet + p.chips;
    /* Korottaa voi, jos joku muu voi vielä vastata ja oma pino riittää yli
       nykyisen panoksen. */
    const opponents = room.players.some(q => q !== p && canAct(q));
    const raise = p.canRaise && opponents && maxTo > h.currentBet;
    return {
      seatId: p.seatId,
      canCheck: p.bet >= h.currentBet,
      toCall,
      canRaise: raise,
      minRaiseTo: raise ? Math.min(h.currentBet + h.minRaise, maxTo) : 0,
      maxRaiseTo: raise ? maxTo : 0,
      /* Panostus kierroksen ensimmäisenä on "bet", muuten "raise". */
      opening: h.currentBet === 0,
    };
  }

  /* Toiminto: { type: fold | check | call | raise | allin, to }.
     raise-toiminnon `to` on panos johon korotetaan (ei korotuksen määrä). */
  function act(room, userId, action, randInt = defaultRandInt) {
    const h = room.hand;
    if (room.status !== 'playing' || !h || !h.toAct) throw new Error('Nyt ei voi toimia.');
    const p = seatById(room, h.toAct);
    if (!p || p.userId !== userId) throw new Error('Ei ole vuorosi.');
    const opt = options(room);
    let type = action && action.type;
    if (type === 'allin') {
      type = opt.canRaise ? 'raise' : (opt.toCall > 0 ? 'call' : 'check');
      action = { type, to: p.bet + p.chips };
    }
    let amount = 0;
    if (type === 'fold') {
      p.folded = true;
    } else if (type === 'check') {
      if (!opt.canCheck) throw new Error(`Et voi sanoa sökö: maksettavaa on ${opt.toCall}.`);
    } else if (type === 'call') {
      if (opt.toCall <= 0) throw new Error('Ei maksettavaa — sano sökö.');
      amount = pay(p, opt.toCall);
    } else if (type === 'raise') {
      if (!opt.canRaise) throw new Error('Et voi korottaa nyt.');
      const to = Math.floor(Number(action.to));
      if (!Number.isFinite(to) || to < opt.minRaiseTo) throw new Error(`Pienin korotus on ${opt.minRaiseTo}.`);
      if (to > opt.maxRaiseTo) throw new Error(`Pelimerkkisi riittävät ${opt.maxRaiseTo}:een asti.`);
      const raiseBy = to - h.currentBet;
      const full = raiseBy >= h.minRaise;
      amount = pay(p, to - p.bet);
      room.players.forEach(q => {
        if (q === p || !canAct(q)) return;
        /* Täysi korotus avaa kierroksen kaikille. Vajaa all-in-korotus
           pakottaa vastaamaan, mutta jo toimineet saavat vain maksaa tai
           luovuttaa. */
        if (!full && q.acted) q.canRaise = false;
        if (full) q.canRaise = true;
        q.acted = false;
      });
      if (full) h.minRaise = raiseBy;
      h.currentBet = to;
    } else {
      throw new Error('Tuntematon toiminto.');
    }
    p.acted = true;
    h.seq++;
    h.lastAction = { seatId: p.seatId, type, amount, to: p.bet, allIn: p.allIn };
    advance(room, p.seatId, randInt);
  }

  /** Aikakatkaisu: sökö jos voi, muuten luovutus. */
  function timeoutAct(room) {
    const opt = options(room);
    if (!opt) return;
    const p = seatById(room, opt.seatId);
    act(room, p.userId, { type: opt.canCheck ? 'check' : 'fold' });
  }

  /* Seuraava vuoro, kierroksen vaihto tai käden loppu. */
  function advance(room, fromSeatId, randInt) {
    const h = room.hand;
    const left = room.players.filter(contesting);
    if (left.length === 1) return awardUncontested(room, left[0]);
    const next = nextSeat(room, fromSeatId, p => canAct(p) && (!p.acted || p.bet < h.currentBet));
    if (next) {
      h.toAct = next.seatId;
      syncCurrent(room);
      return;
    }
    // Panostuskierros on valmis.
    room.players.forEach(p => { p.bet = 0; p.acted = false; p.canRaise = true; });
    h.currentBet = 0;
    h.minRaise = h.bb;
    h.toAct = null;
    const actors = left.filter(canAct);
    do {
      if (h.street === 'river') return showdown(room);
      dealStreet(h);
    } while (actors.length < 2);
    h.toAct = nextSeat(room, h.button, canAct).seatId;
    syncCurrent(room);
  }

  function dealStreet(h) {
    h.deck.pop(); // poltettu kortti
    if (h.street === 'preflop') { h.board.push(h.deck.pop(), h.deck.pop(), h.deck.pop()); h.street = 'flop'; }
    else if (h.street === 'flop') { h.board.push(h.deck.pop()); h.street = 'turn'; }
    else { h.board.push(h.deck.pop()); h.street = 'river'; }
  }

  /* Potit panostasoittain: jokaisella tasolla potin saavat ne mukana
     olevat, jotka ovat panostaneet vähintään tason verran. Lähteneiden
     paikkojen rahat (dead) ovat pääpotissa. Ylin taso, jonka on maksanut
     vain yksi, on maksamaton panos ja palaa hänelle (refund). */
  function buildPots(room) {
    const h = room.hand;
    const ps = room.players.filter(p => p.committed > 0);
    const levels = [...new Set(ps.filter(contesting).map(p => p.committed))].sort((a, b) => a - b);
    const pots = [];
    let prev = 0;
    for (const lvl of levels) {
      let amount = 0;
      const payers = [];
      ps.forEach(p => {
        const part = Math.min(p.committed, lvl) - Math.min(p.committed, prev);
        if (part > 0) { amount += part; payers.push(p.seatId); }
      });
      const eligible = ps.filter(p => contesting(p) && p.committed >= lvl).map(p => p.seatId);
      if (amount > 0) pots.push({ amount, eligible, refund: payers.length === 1 });
      prev = lvl;
    }
    // Luovuttaneiden panokset yli suurimman mukana olevan tason kuuluvat ylimpään pottiin.
    let over = 0;
    ps.forEach(p => { over += Math.max(0, p.committed - prev); });
    if (pots.length) {
      pots[pots.length - 1].amount += over;
      if (over) pots[pots.length - 1].refund = false;
      pots[0].amount += h.dead || 0;
    }
    return pots;
  }

  /* Pöydällä oleva potti; päättyneen käden potti on jo jaettu. */
  function potTotal(room) {
    if (room.hand && room.hand.street === 'done') return 0;
    return room.players.reduce((s, p) => s + p.committed, 0) + (room.hand ? room.hand.dead || 0 : 0);
  }

  function showdown(room) {
    const h = room.hand;
    h.street = 'showdown';
    const left = room.players.filter(contesting);
    const hands = new Map(left.map(p => [p.seatId, bestHand(p.hole.concat(h.board))]));
    left.forEach(p => { p.shown = true; });
    const won = new Map();
    const potsOut = [];
    for (const pot of buildPots(room)) {
      const best = Math.max(...pot.eligible.map(id => hands.get(id).value));
      // Jakojärjestys napista vasemmalle: pariton pelimerkki ensimmäiselle.
      const winners = [];
      let s = h.button;
      for (let k = 0; k < room.players.length; k++) {
        const p = nextSeat(room, s, () => true);
        s = p.seatId;
        if (pot.eligible.includes(p.seatId) && hands.get(p.seatId).value === best) winners.push(p.seatId);
      }
      const share = Math.floor(pot.amount / winners.length);
      let odd = pot.amount - share * winners.length;
      winners.forEach(id => {
        const a = share + (odd > 0 ? 1 : 0);
        if (odd > 0) odd--;
        won.set(id, (won.get(id) || 0) + a);
      });
      potsOut.push({ amount: pot.amount, winners, refund: pot.refund });
    }
    won.forEach((a, id) => { seatById(room, id).chips += a; });
    h.result = {
      showdown: true,
      pots: potsOut,
      hands: left.map(p => {
        const bh = hands.get(p.seatId);
        return { seatId: p.seatId, name: bh.name, cards: bh.cards, won: won.get(p.seatId) || 0 };
      }),
    };
    endHand(room);
  }

  function awardUncontested(room, winner) {
    const h = room.hand;
    const amount = potTotal(room);
    winner.chips += amount;
    h.result = { showdown: false, pots: [{ amount, winners: [winner.seatId] }], hands: [{ seatId: winner.seatId, won: amount }] };
    endHand(room);
  }

  function endHand(room) {
    const h = room.hand;
    h.toAct = null;
    h.street = 'done';
    h.seq++;
    room.players.forEach(p => { p.bet = 0; });
    /* Samassa kädessä pudonneista paremman sijan saa se, jolla oli käden
       alussa enemmän pelimerkkejä. */
    const busted = room.players.filter(p => p.dealt && p.chips === 0 && !p.place)
      .sort((a, b) => (b.startChips || 0) - (a.startChips || 0));
    const remaining = room.players.filter(p => p.chips > 0).length;
    busted.forEach((p, i) => {
      p.place = remaining + i + 1;
      room.finishOrder.push({ seatId: p.seatId, userId: p.userId, username: p.username, color: p.color, place: p.place });
    });
    syncCurrent(room);
    if (remaining < MIN_PLAYERS) finishGame(room);
  }

  function finishGame(room) {
    const winner = room.players.find(p => p.chips > 0);
    if (winner && !winner.place) {
      winner.place = 1;
      room.finishOrder.push({ seatId: winner.seatId, userId: winner.userId, username: winner.username, color: winner.color, place: 1 });
    }
    if (room.hand) room.hand.toAct = null;
    room.status = 'finished';
  }

  /** Seuraava käsi, kun edellinen on päättynyt. */
  function nextHand(room, randInt = defaultRandInt) {
    if (room.status !== 'playing' || !room.hand || room.hand.street !== 'done') throw new Error('Käsi on vielä kesken.');
    startHand(room, randInt);
  }

  /* Paikkojen poisto kesken pelin: lähtevä luovuttaa kätensä, sen
     panokset jäävät pottiin ja se saa huonoimman jäljellä olevan sijan.
     Ennen peliä ja sen jälkeen poisto on room-rules.js:n. */
  function dropSeats(room, match) {
    if (room.status !== 'playing' || !room.hand) return RoomRules.dropSeats(room, match);
    const removed = room.players.filter(match);
    if (!removed.length) return;
    const h = room.hand;
    const live = h.street !== 'done';
    const wasToAct = removed.some(p => p.seatId === h.toAct);
    const keep = (p) => !match(p);
    const anchorFor = (id) => {
      const before = room.players.slice().reverse();
      const i = before.findIndex(p => p.seatId === id);
      for (let k = 1; k <= before.length; k++) {
        const p = before[(i + k) % before.length];
        if (keep(p)) return p.seatId;
      }
      return null;
    };
    const anchor = wasToAct ? anchorFor(h.toAct) : null;
    if (removed.some(p => p.seatId === h.button)) h.button = anchorFor(h.button);
    const remainingAfter = room.players.filter(p => keep(p) && alive(p)).length;
    removed.forEach((p, i) => {
      if (live) h.dead = (h.dead || 0) + p.committed;
      if (!p.place && alive(p)) {
        p.place = remainingAfter + (removed.length - i);
        room.finishOrder.push({ seatId: p.seatId, userId: p.userId, username: p.username, color: p.color, place: p.place, left: true });
      }
    });
    room.players = room.players.filter(keep);
    if (!room.players.length) return;
    if (!RoomRules.accountSeat(room, room.hostId)) room.hostId = (room.players.find(p => !p.guest) || room.players[0]).userId;
    if (!live) {
      syncCurrent(room);
      if (room.players.filter(p => p.chips > 0).length < MIN_PLAYERS) finishGame(room);
      return;
    }
    const left = room.players.filter(contesting);
    if (left.length <= 1) {
      if (left.length === 1) awardUncontested(room, left[0]);
      else { h.street = 'done'; h.toAct = null; finishGame(room); }
      return;
    }
    if (wasToAct) advance(room, anchor);
    else syncCurrent(room);
  }

  function rankings(room) {
    return (room.finishOrder || []).slice().sort((a, b) => a.place - b.place);
  }

  /* Huoneen tila katsojalle. viewerUserId näkee omien paikkojensa kortit;
     null (katsoja) näkee vain näytetyt. */
  function publicState(room, viewerUserId) {
    const h = room.hand;
    const opt = options(room);
    return {
      game: 'holdem',
      id: room.id,
      name: room.name,
      status: room.status,
      hostId: room.hostId,
      maxPlayers: room.maxPlayers,
      config: room.config || sanitizeConfig(),
      played: !!room.played || room.status !== 'open',
      current: room.current,
      blindDoubles: room.blindDoubles || 0,
      /* Seuraavan käden blindit, kun ne eroavat nykyisistä. */
      nextBlinds: h && room.status === 'playing' ? (() => {
        const n = blindsFor(room, h.no + 1);
        return n.sb !== h.sb ? { sb: n.sb, bb: n.bb } : null;
      })() : null,
      hand: h ? {
        no: h.no, level: h.level, sb: h.sb, bb: h.bb,
        button: h.button, sbSeat: h.sbSeat, bbSeat: h.bbSeat,
        street: h.street, toAct: h.toAct, currentBet: h.currentBet, minRaise: h.minRaise,
        board: h.board.slice(), pot: potTotal(room), seq: h.seq,
        lastAction: h.lastAction, result: h.result, blinds: h.blinds,
        /* Palvelimen ajastimen raja (ms epochista) tai null. */
        deadline: h.deadline || null,
      } : null,
      options: opt && seatById(room, opt.seatId).userId === viewerUserId ? opt : null,
      players: room.players.map(p => ({
        seatId: p.seatId, guest: !!p.guest, userId: p.userId, username: p.username, color: p.color,
        connected: p.connected !== false,
        chips: p.chips || 0, bet: p.bet || 0, committed: p.committed || 0,
        folded: !!p.folded, allIn: !!p.allIn, dealt: !!p.dealt, place: p.place || null,
        cards: p.hole ? p.hole.length : 0,
        hole: p.hole && p.hole.length && (p.shown || (viewerUserId != null && p.userId === viewerUserId)) ? p.hole.slice() : null,
        shown: !!p.shown,
      })),
      pendingGuests: (room.pendingGuests || []).map(g => ({ seatId: g.seatId, userId: g.userId, username: g.username, color: g.color })),
      rankings: room.status === 'finished' ? rankings(room) : null,
      lbEntries: room.status === 'finished' ? (room.lbEntries || null) : null,
    };
  }

  const api = {
    RANKS, SUITS, BLIND_LEVELS, STACKS, START_SB, HAND_NAMES, MIN_PLAYERS, MAX_PLAYERS,
    sanitizeConfig, newDeck, shuffled, eval5, bestHand, buildPots, potTotal,
    startGame, resetForRematch, startHand, nextHand, doubleBlinds, showCards, blindsFor, options, act, timeoutAct, dropSeats, rankings, publicState,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.HoldemRules = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
