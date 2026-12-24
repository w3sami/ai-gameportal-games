"use strict";
/* ============================================================
   scoring.js — Yatzy-pisteytys (pohjoismainen)
   Puhdas moduuli: ei DOM-riippuvuuksia, ei fysiikkaa.
   Käytössä sekä selaimessa (globaali <script>) että
   palvelimella (require()) — palvelin laskee pisteet itse
   eikä luota asiakkaan lähettämiin lukuihin.
   ============================================================ */
(function (root) {

  /* ---------- Kategoriat ---------- */
  const UPPER = [
    {id:'ones',   name:'Ykköset',  n:1},
    {id:'twos',   name:'Kakkoset', n:2},
    {id:'threes', name:'Kolmoset', n:3},
    {id:'fours',  name:'Neloset',  n:4},
    {id:'fives',  name:'Viitoset', n:5},
    {id:'sixes',  name:'Kuutoset', n:6},
  ];
  const LOWER = [
    {id:'pair',     name:'Pari'},
    {id:'twopairs', name:'Kaksi paria'},
    {id:'three',    name:'Kolme samaa'},
    {id:'four',     name:'Neljä samaa'},
    {id:'small',    name:'Pieni suora'},
    {id:'large',    name:'Suuri suora'},
    {id:'full',     name:'Mökki'},
    {id:'chance',   name:'Sattuma'},
    {id:'yatzy',    name:'YATZY'},
  ];
  /* 6 nopan variantin voittoluokat. Suorat ovat vierekkäin ja mökit
     vierekkäin, ja kaikki kuusi noppaa käyttävät 2×3 ja 3×2 tulevat niiden
     jälkeen, jotta järjestysjatsin kohteet vaikenevat alaspäin. */
  const LOWER6 = [
    {id:'pair',       name:'Pari'},
    {id:'twopairs',   name:'Kaksi paria'},
    {id:'three',      name:'Kolme samaa'},
    {id:'four',       name:'Neljä samaa'},
    {id:'small',      name:'Pieni suora'},
    {id:'large',      name:'Suuri suora'},
    {id:'straight6',  name:'Pitkä suora 1–6'},
    {id:'full',       name:'Mökki'},
    {id:'bighouse',   name:'Iso mökki (4+2)'},
    {id:'twotriples', name:'2× kolme samaa'},
    {id:'threepairs', name:'3× pari'},
    {id:'chance',     name:'Sattuma'},
    {id:'yatzy',      name:'YATZY (5)'},
    {id:'yatzy6',     name:'ISO YATZY (6)'},
  ];

  /* moduulin sisäinen tila: kumpi variantti on voimassa OLETUKSENA.
     Parametriton kutsu nojaa tähän jaettuun tilaan (setSixMode/getSixMode).
     Huoneen säännöt (room-rules.js) sen sijaan välittää `six`-parametrin EKSPLISIITTISESTI
     joka kutsussa, koska sama Node-prosessi ajaa useita huoneita YHTÄAIKAA,
     joilla voi olla eri variantti — jaettuun moduulitilaan ei silloin voi
     luottaa (se aiheuttaisi huoneiden välistä sääntövuotoa). `six ?? sixMode`
     tekee tästä taaksepäin yhteensopivan: parametri voitettaessa jaettu tila. */
  let sixMode = false;
  function setSixMode(v) { sixMode = !!v; }
  function getSixMode() { return sixMode; }

  const lowerCats = (six) => (six ?? sixMode) ? LOWER6 : LOWER;
  const allCats   = (six) => [...UPPER, ...lowerCats(six)];
  const upperBase = (six) => (six ?? sixMode) ? 4 : 3;   /* 0-pohjaisen pari: montako samaa = 0 */
  const bonusLimit= (six) => (six ?? sixMode) ? 84 : 63; /* 4×(1+…+6)=84 */

  /* PIKAJATSI: vuorolla heitetään kerran QUICK_DICE noppaa, ja rivi lasketaan
     niistä parhaalla pickCount(six) nopan valinnalla (5, tai 6 nopan säännöillä
     6). Valinta tehdään automaattisesti rivikohtaisesti — sama heitto voi siis
     antaa Suureen suoraan eri nopat kuin Kuutosiin. */
  const QUICK_DICE = 10;
  const pickCount = (six) => (six ?? sixMode) ? 6 : 5;

  function counts(d) { const c = [0,0,0,0,0,0,0]; d.forEach(v=>c[v]++); return c; }

  /* Tavallisen pelin 5 tai 6 noppaa lasketaan sellaisenaan. Vain kun noppia
     on enemmän kuin 6 (pikajatsi), käydään läpi valinnat — tämä raja eikä
     pickCount, koska vanhat kutsujat eivät välitä `six`-lippua ja 6 nopan
     tavallisessa pelissä parametriton kutsu valitsisi muuten 5 parasta. */
  function scoreCat(id, dice, six) {
    if (dice.length <= 6) return scoreDice(id, dice);
    return bestPick(id, dice, pickCount(six));
  }

  /* Paras k nopan valinta. Käydään läpi silmälukujakaumat (montako kutakin
     silmälukua otetaan), ei indeksiosajoukkoja: 10 nopasta jakaumia on
     muutama sata, ja tulos riippuu vain jakaumasta. Muistetaan, koska
     taulukko kysyy samaa heittoa jokaiselle riville ja sarakkeelle. */
  const bestCache = new Map();
  function bestPick(id, dice, k) {
    const c = counts(dice);
    const key = id + ':' + k + ':' + c.join('');
    const hit = bestCache.get(key);
    if (hit !== undefined) return hit;
    const left = [0,0,0,0,0,0,0,0]; /* left[v] = silmälukujen v…6 noppia yhteensä */
    for (let v = 6; v >= 1; v--) left[v] = left[v + 1] + c[v];
    const pick = [];
    let best = 0;
    (function rec(v, need) {
      if (need === 0) { const s = scoreDice(id, pick); if (s > best) best = s; return; }
      if (v > 6 || left[v] < need) return;
      for (let n = Math.min(c[v], need); n >= 0; n--) {
        for (let i = 0; i < n; i++) pick.push(v);
        rec(v + 1, need - n);
        pick.length -= n;
      }
    })(1, k);
    if (bestCache.size > 5000) bestCache.clear();
    bestCache.set(key, best);
    return best;
  }

  function scoreDice(id, dice) {
    const c = counts(dice), sum = dice.reduce((a,b)=>a+b,0);
    const up = UPPER.find(u=>u.id===id);
    if (up) return c[up.n]*up.n;
    switch(id){
      case 'pair': for(let v=6;v>=1;v--) if(c[v]>=2) return v*2; return 0;
      case 'twopairs': {
        const pairs=[]; for(let v=6;v>=1;v--) if(c[v]>=2) pairs.push(v);
        return pairs.length>=2 ? pairs[0]*2+pairs[1]*2 : 0;
      }
      case 'three': for(let v=6;v>=1;v--) if(c[v]>=3) return v*3; return 0;
      case 'four':  for(let v=6;v>=1;v--) if(c[v]>=4) return v*4; return 0;
      case 'small': return [1,2,3,4,5].every(v=>c[v]>=1) ? 15 : 0;
      case 'large': return [2,3,4,5,6].every(v=>c[v]>=1) ? 20 : 0;
      case 'full': {
        let t=0,p=0;
        for(let v=6;v>=1;v--){ if(c[v]>=3 && !t) t=v; }
        for(let v=6;v>=1;v--){ if(v!==t && c[v]>=2) p=v; }
        return (t&&p) ? t*3+p*2 : 0;
      }
      case 'chance': return sum;
      case 'yatzy': for(let v=1;v<=6;v++) if(c[v]>=5) return 50; return 0;
      case 'yatzy6': for(let v=1;v<=6;v++) if(c[v]===6) return 100; return 0;
      case 'straight6': return [1,2,3,4,5,6].every(v=>c[v]>=1) ? 21 : 0;
      /* Ryhmät ovat aina eri silmälukuja: neljä tai kuusi samaa ei ole kaksi
         tai kolme paria, eikä kuusi samaa ole 2× kolme samaa tai iso mökki.
         Samat nopat käyvät vain "N samaa" -luokkiin ja Yatzyyn. */
      case 'threepairs': {
        const pr=[]; for(let v=6;v>=1;v--) if(c[v]>=2) pr.push(v);
        return pr.length>=3 ? (pr[0]+pr[1]+pr[2])*2 : 0;
      }
      case 'twotriples': {
        const tr=[]; for(let v=6;v>=1;v--) if(c[v]>=3) tr.push(v);
        return tr.length>=2 ? (tr[0]+tr[1])*3 : 0;
      }
      case 'bighouse': {
        for(let f=6;f>=1;f--){
          if(c[f]>=4) for(let p=6;p>=1;p--) if(p!==f && c[p]>=2) return f*4+p*2;
        }
        return 0;
      }
    }
    return 0;
  }

  const upperSum = sc => UPPER.reduce((a,u)=>a+(sc[u.id]??0),0);
  /* 6 nopalla yläkerran raja on 84 (4 × 1…6), ja bonus on sen mukaisesti
     100 — 50 olisi suhteessa pienempi palkinto kovemmasta tavoitteesta. */
  const bonusValue= (six) => (six ?? sixMode) ? 100 : 50;
  const bonusOf  = (sc, six) => upperSum(sc)>=bonusLimit(six) ? bonusValue(six) : 0;
  const totalOf  = (sc, six) => allCats(six).reduce((a,k)=>a+(sc[k.id]??0),0) + bonusOf(sc, six);
  const scFull   = (sc, six) => allCats(six).every(c=>sc[c.id]!==undefined);
  const playerTotal = (p, six) => p.scs.reduce((a,s)=>a+totalOf(s, six),0);

  /* ---------- Järjestysjatsi ----------
     Rivit merkitään pöytäkirjan järjestyksessä: vuoron tulos menee
     ensimmäiselle tyhjälle riville ykkösistä Yatzyyn. */
  const nextOrdered = (sc, six) => { const c = allCats(six).find(k => sc[k.id] === undefined); return c ? c.id : null; };

  /* ---------- 20 heittoa ----------
     Pöytäkirjaa ei ole: TWENTY_TURNS vuoroa, ja jokainen vuoro saa
     heittonsa parhaan yhdistelmän pisteet: alakerran rivit ilman Sattumaa.
     Rivejä voi käyttää monta kertaa, ja heitto ilman yhdistelmää antaa 0.
     Tasapisteissä valitaan pöytäkirjassa ensimmäinen. */
  const TWENTY_TURNS = 20;
  const twentyCats = (six) => lowerCats(six).filter(c => c.id !== 'chance');
  function bestCat(dice, six) {
    let best = null;
    twentyCats(six).forEach(c => {
      const pts = scoreCat(c.id, dice, six);
      if (!best || pts > best.pts) best = { id: c.id, name: c.name, pts };
    });
    return best;
  }

  /* ---------- 5000 ----------
     Oma pelityyppinsä samoilla nopilla: ei pöytäkirjaa, vaan pisteitä
     tuottavia noppia siirretään sivuun ja loput heitetään uudestaan
     (ks. room-rules.js). Pisteet:
       ykkönen 100, vitonen 50
       kolme samaa silmäluku × 100 (ykköset 1000); jokainen lisänoppa tuplaa
       suora kaikilla nopilla yhdellä heitolla: 5 noppaa 500, 6 noppaa 1500
       kolme eri paria (6 noppaa, yhdellä heitolla) 750 */
  const FIVEK = { TARGET: 5000, OPEN: 350, ONE: 100, FIVE: 50, STRAIGHT5: 500, STRAIGHT6: 1500, THREE_PAIRS: 750 };
  const fkKind = (v, n) => (v === 1 ? 1000 : v * 100) * (1 << (n - 3));

  /* Koko heiton yhdistelmä (suora, kolme paria): kaikki `total` noppaa. */
  function fkFullCombo(dice, total) {
    if (dice.length !== total) return 0;
    const c = counts(dice);
    let best = 0;
    if (total === 5 && ([1,2,3,4,5].every(v=>c[v]===1) || [2,3,4,5,6].every(v=>c[v]===1))) best = FIVEK.STRAIGHT5;
    if (total === 6 && [1,2,3,4,5,6].every(v=>c[v]===1)) best = FIVEK.STRAIGHT6;
    if (total === 6 && c.filter(n=>n===2).length === 3) best = Math.max(best, FIVEK.THREE_PAIRS);
    return best;
  }

  /* Sivuun siirrettävän joukon pisteet, kun JOKAINEN sen noppa tuottaa
     pisteitä; muuten 0. total = pelin noppamäärä (5 tai 6). */
  function fkScoreSet(dice, total) {
    if (!dice.length) return 0;
    const c = counts(dice);
    let sum = 0, ok = true;
    for (let v = 1; v <= 6; v++) {
      const n = c[v];
      if (!n) continue;
      if (n >= 3) sum += fkKind(v, n);
      else if (v === 1) sum += n * FIVEK.ONE;
      else if (v === 5) sum += n * FIVEK.FIVE;
      else ok = false;
    }
    return Math.max(fkFullCombo(dice, total), ok ? sum : 0);
  }

  /* Heiton paras tulos: { pts, mask }, mask[i] = noppa i tuottaa pisteitä.
     pts 0 = tyhjä heitto. */
  function fkBest(dice, total) {
    const c = counts(dice);
    const scores = (v) => c[v] >= 3 || v === 1 || v === 5;
    const mask = dice.map(scores);
    const part = fkScoreSet(dice.filter(scores), total);
    const full = fkFullCombo(dice, total);
    return full > part ? { pts: full, mask: dice.map(() => true) } : { pts: part, mask };
  }

  /* ---------- Cee-lo ----------
     Kolme noppaa, enintään ROLLS heittoa vuorossa (ks. room-rules.js).
     Tulokset parhaasta huonoimpaan:
       4-5-6, joka voittaa kierroksen heti
       kolme samaa, suurempi silmäluku voittaa
       piste: pari ja irtonoppa, irtonopan silmäluku ratkaisee
       ei tulosta (muu heitto)
       1-2-3, joka häviää kaikille. TARGET = kierrosvoitot, joilla peli voitetaan. */
  const CEELO = { DICE: 3, ROLLS: 3, TARGET: 5 };
  const CEELO_TRIPS = ['', 'Kolme ykköstä', 'Kolme kakkosta', 'Kolme kolmosta', 'Kolme nelosta', 'Kolme viitosta', 'Kolme kuutosta'];
  /* Heiton tulos { kind, rank, name, short } tai null, kun tulosta ei tullut. */
  function ceeloHand(dice) {
    const [a, b, c] = dice.slice().sort((x, y) => x - y);
    if (a === 4 && b === 5 && c === 6) return { kind: '456', rank: 20, name: '4-5-6', short: '4-5-6' };
    if (a === 1 && b === 2 && c === 3) return { kind: '123', rank: -2, name: '1-2-3', short: '1-2-3' };
    if (a === c) return { kind: 'trips', rank: 10 + a, name: CEELO_TRIPS[a], short: `${a}-${a}-${a}` };
    if (a === b || b === c) {
      const p = a === b ? c : a;
      return { kind: 'point', rank: p, name: `Piste ${p}`, short: String(p) };
    }
    return null;
  }

  /* Vuoron lopputulos: heiton tulos tai "Ei tulosta". */
  const ceeloResult = (dice) => ceeloHand(dice) || { kind: 'none', rank: -1, name: 'Ei tulosta', short: '—' };

  const api = {
    CEELO, ceeloHand, ceeloResult,
    FIVEK, fkScoreSet, fkBest, TWENTY_TURNS, bestCat, nextOrdered,
    UPPER, LOWER, LOWER6, QUICK_DICE,
    setSixMode, getSixMode,
    lowerCats, allCats, upperBase, bonusLimit, bonusValue, pickCount,
    counts, scoreCat, upperSum, bonusOf, totalOf, scFull, playerTotal,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api; /* Node (server) */
  } else {
    root.Scoring = api;   /* selain (globaali) */
  }

})(typeof window !== 'undefined' ? window : globalThis);
