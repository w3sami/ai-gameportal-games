"use strict";
/* ============================================================
   practice.js — odotushuoneen harjoituspöytä.

   Ennen pelin alkua jokainen huoneessa voi heitellä huoneen noppia omalla
   laitteellaan. Heitot ovat paikallisia: mitään ei lähetetä palvelimelle
   eikä tallenneta. Vuoro noudattaa huoneen sääntöjä noppien ja heittojen
   määrän osalta, ja sen jälkeen seuraava heitto aloittaa uuden vuoron.
   Tässä on harjoitusvuoron tila ja tekstit; nopat heittää mp-game.js.
   ============================================================ */
(function (root) {
  const S = () => root.Scoring || require('./scoring.js');
  const R = () => root.RoomRules || require('./room-rules.js');

  const fresh = () => ({ rolls: 0, dice: null, held: [], over: false });

  /* 5000:ssa heittoja ei ole rajattu: vuoro päättyy tyhjään heittoon. */
  const maxRolls = (v) => (v.fiveK ? Infinity : R().maxRollsFor(v));
  /* Voiko nopan lukita seuraavaa heittoa varten. */
  const canHold = (v, t) => !v.quick && !v.ceelo && !!t.dice && !t.over;

  /* Heiton tulos vuoroon. held[i] = noppa ei ollut mukana heitossa. */
  function settle(v, t, dice, held) {
    const next = { rolls: t.rolls + 1, dice: dice.slice(), held: held.slice(), over: false };
    const hand = v.ceelo ? S().ceeloHand(dice) : null;
    next.over = next.rolls >= maxRolls(v) || !!(hand && (hand.kind === '456' || hand.kind === '123')) ||
      (!!v.fiveK && !S().fkBest(thrown(next), dice.length).pts);
    return next;
  }
  const thrown = (t) => t.dice.filter((d, i) => !t.held[i]);

  function resultText(v, t) {
    if (!t.dice) return 'Harjoittelu: vain sinä näet nämä heitot';
    if (v.ceelo) {
      const h = S().ceeloResult(t.dice);
      return h.kind === '123' ? '1-2-3, häviö' : h.kind === '456' ? '4-5-6, voitto' : h.name;
    }
    if (v.fiveK) {
      const pts = S().fkBest(thrown(t), t.dice.length).pts;
      return pts ? `Heitosta ${pts} pistettä` : 'Tyhjä heitto';
    }
    const best = S().bestCat(t.dice, v.sixDice);
    return best && best.pts ? `${best.name} ${best.pts}` : 'Ei yhdistelmää';
  }

  function buttonText(v, t) {
    if (!t.dice) return '🎲 Kokeile heittoa';
    if (t.over) return '🎲 Uusi harjoitusvuoro';
    const left = maxRolls(v) - t.rolls;
    return left === Infinity ? '🎲 Heitä uudelleen' : `🎲 Heitä uudelleen (${left} jäljellä)`;
  }

  root.Practice = { fresh, canHold, settle, resultText, buttonText };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.Practice;
})(typeof window !== 'undefined' ? window : globalThis);
