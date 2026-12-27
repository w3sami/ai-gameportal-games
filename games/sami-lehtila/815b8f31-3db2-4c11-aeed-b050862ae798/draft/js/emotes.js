"use strict";
/* ============================================================
   emotes.js — emootiot: nappirivi, efektit ja äänet.
   Moduuli ei tunne peliä eikä yhteyttä. Sivu antaa sille säiliön
   (pelipöytä), lähetysfunktion ja äänikontekstin, ja kutsuu play():tä,
   kun palvelin välittää jonkun emootion (ks. mp-main.js).

   - Napautus suurentaa napin heti. Toinen napautus DOUBLE_MS:n aikana
     lähettää ison version, muuten lähtee tavallinen. Emootio, jolla ei
     ole isoa versiota (bigDur), lähtee heti.
   - Kaikki piirretään yhdelle kanvakselle, jonka läpi osoitin kulkee
     (pointer-events:none), joten nopat ovat koko ajan napautettavissa.
   - Efekti näkyy pienessä kortissa pöydän reunalla, nimilappu alla.
     Jokaisella pelaajalla on oma paikkansa (SLOTS), joten monen emootiot
     näkyvät yhtä aikaa, ja paikassa on yksi efekti kerrallaan.
   - Efektien ajat on kirjoitettu omassa kestossaan (dur, bigDur), ja ne
     toistetaan nopeutettuna kestossa SHOW_S tai BIG_S, ääni samassa tahdissa.
   - Hiukkasia on efektissä enintään MAX_PARTS.
   - Äänet syntetisoidaan WebAudiolla, äänitiedostoja ei ole.

   Emootioiden tunnukset ovat myös palvelimen sallimat (RoomRules.EMOTES).
   ============================================================ */
window.Emotes = (function () {
  const DOUBLE_MS = 1000; // aika painaa uudelleen
  const GROW_MS = 50;     // kasvu on nopea, jotta siihen ehtii reagoida
  const COOLDOWN_MS = 2200; // palvelimen raja on 2 s
  const MAX_PARTS = 90;
  const SLOTS = 6;
  const SHOW_S = 1.5, BIG_S = 2.4; // animaation ja äänen kesto
  const TAG_S = .8;                // nimilappu näkyy animaation jälkeen
  const TAG_H = 22;
  const VIEW_H = 240;
  const TAU = Math.PI * 2;
  const reduced = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.random() * a.length | 0];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const prog = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  const outBack = (k) => 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2);
  const smooth = (k) => k * k * (3 - 2 * k);

  /* ---------- Valmiiksi piirretyt pikkukuvat ---------- */
  const sprites = {};
  function sprite(name) {
    if (sprites[name]) return sprites[name];
    const c = document.createElement('canvas');
    c.width = c.height = 96;
    const g = c.getContext('2d');
    g.translate(48, 48);
    SPRITES[name](g);
    return (sprites[name] = c);
  }
  function puff(rgb, rim) {
    return (g) => {
      /* Tummalla savulla on vaalea reuna, jotta se erottuu tummasta pöydästä. */
      const s = g.createRadialGradient(-6, -8, 4, 0, 0, 46);
      s.addColorStop(0, `rgba(${rgb},.95)`);
      s.addColorStop(.5, `rgba(${rgb},.75)`);
      s.addColorStop(.8, `rgba(${rim},.16)`);
      s.addColorStop(1, `rgba(${rim},0)`);
      g.fillStyle = s; g.beginPath(); g.arc(0, 0, 46, 0, TAU); g.fill();
    };
  }
  function heartPath(g, s) {
    g.beginPath(); g.moveTo(0, s * .9);
    g.bezierCurveTo(-s * 1.5, -s * .15, -s * .75, -s * 1.15, 0, -s * .4);
    g.bezierCurveTo(s * .75, -s * 1.15, s * 1.5, -s * .15, 0, s * .9);
  }
  const SPRITES = {
    smoke: puff('46,41,44', '150,140,142'),
    steam: puff('246,246,250', '214,220,232'),
    clover(g) {
      g.strokeStyle = '#1d7a37'; g.lineWidth = 5; g.lineCap = 'round';
      g.beginPath(); g.moveTo(0, 4); g.quadraticCurveTo(4, 26, 16, 38); g.stroke();
      for (let i = 0; i < 4; i++) {
        g.save(); g.rotate(i * TAU / 4 + TAU / 8); g.translate(0, -19); g.rotate(Math.PI);
        g.scale(1, -1); g.fillStyle = '#3fbf5f'; heartPath(g, 16); g.fill();
        g.strokeStyle = '#23913f'; g.lineWidth = 2; g.stroke(); g.restore();
      }
    },
    coin(g) {
      const s = g.createLinearGradient(-30, -30, 30, 30);
      s.addColorStop(0, '#fff3b8'); s.addColorStop(.5, '#ffc93d'); s.addColorStop(1, '#c98713');
      g.fillStyle = s; g.beginPath(); g.arc(0, 0, 38, 0, TAU); g.fill();
      g.strokeStyle = '#a86c0c'; g.lineWidth = 4; g.stroke();
      g.beginPath(); g.arc(0, 0, 28, 0, TAU); g.lineWidth = 3; g.stroke();
      starPath(g, 17); g.fillStyle = '#a86c0c'; g.fill();
    },
    heart(g) {
      const s = g.createLinearGradient(0, -36, 0, 36);
      s.addColorStop(0, '#ff8fa8'); s.addColorStop(1, '#e8315c');
      g.fillStyle = s; heartPath(g, 34); g.fill();
      g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-15, -14, 7, 5, -.6, 0, TAU); g.fill();
    },
    bubble(g) {
      const s = g.createRadialGradient(-10, -12, 4, 0, 0, 40);
      s.addColorStop(0, 'rgba(255,255,255,.25)'); s.addColorStop(.8, 'rgba(150,215,255,.12)'); s.addColorStop(1, 'rgba(190,235,255,.7)');
      g.fillStyle = s; g.beginPath(); g.arc(0, 0, 40, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(-16, -18, 8, 5, -.7, 0, TAU); g.fill();
    },
    glow(g) {
      const s = g.createRadialGradient(0, 0, 0, 0, 0, 46);
      s.addColorStop(0, 'rgba(255,246,214,1)'); s.addColorStop(.25, 'rgba(255,205,96,.7)'); s.addColorStop(1, 'rgba(255,150,40,0)');
      g.fillStyle = s; g.fillRect(-48, -48, 96, 96);
    },
    twinkle(g) {
      g.fillStyle = '#fff6d6'; g.beginPath();
      for (let i = 0; i < 8; i++) { const a = i * TAU / 8, r = i % 2 ? 7 : 42; g.lineTo(Math.sin(a) * r, -Math.cos(a) * r); }
      g.closePath(); g.fill();
    },
  };
  function starPath(g, r) {
    g.beginPath();
    for (let i = 0; i < 10; i++) { const a = i * TAU / 10, q = i % 2 ? r * .45 : r; g.lineTo(Math.sin(a) * q, -Math.cos(a) * q); }
    g.closePath();
  }

  /* ---------- Hiukkaset ----------
     p: { k laji, x, y, vx, vy, g painovoima, d vastus, s koko, grow, r, vr,
          life, age, c väri, a läpinäkyvyys, img } — nopeudet px/s. */
  let scenes = [];
  const partCount = () => scenes.reduce((n, s) => n + s.parts.length, 0);
  function emit(s, p) {
    if (s.parts.length >= MAX_PARTS) return;
    s.parts.push(Object.assign({ vx: 0, vy: 0, g: 0, d: 0, s: 6, grow: 0, r: 0, vr: 0, life: 1, age: 0, c: '#fff', a: 1 }, p));
  }
  function burst(s, n, fn) {
    if (reduced()) n = Math.ceil(n / 4);
    for (let i = 0; i < n; i++) emit(s, fn(i / n));
  }
  /* Tasainen virta: rate kappaletta sekunnissa. */
  function flow(s, key, rate, dt, fn) {
    if (reduced()) rate /= 4;
    s.acc[key] = (s.acc[key] || 0) + rate * dt;
    while (s.acc[key] >= 1) { s.acc[key]--; emit(s, fn()); }
  }
  /* Kerran, kun efekti on kestänyt ajan at. */
  function once(s, key, t, at, fn) {
    if (t >= at && !s.did[key]) { s.did[key] = true; fn(); }
  }
  function stepParts(s, dt) {
    s.parts = s.parts.filter((p) => (p.age += dt) < p.life);
    s.parts.forEach((p) => {
      const k = Math.exp(-p.d * dt);
      p.vx *= k; p.vy = p.vy * k + p.g * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.s += p.grow * dt;
    });
  }
  function drawParts(g, s, layer) {
    s.parts.forEach((p) => {
      if ((p.back ? 'back' : 'front') !== layer) return;
      const k = p.age / p.life;
      g.save();
      g.globalAlpha = p.a * (k > .65 ? (1 - k) / .35 : 1) * (p.k === 'puff' ? Math.min(1, p.age * 8) : 1);
      if (p.k === 'spark' || p.k === 'rain') {
        const q = p.k === 'rain' ? .035 : .06;
        if (p.k === 'spark') g.globalCompositeOperation = 'lighter';
        g.strokeStyle = p.c; g.lineWidth = p.s; g.lineCap = 'round';
        g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * q, p.y - p.vy * q); g.stroke();
      } else {
        g.translate(p.x, p.y); g.rotate(p.r);
        if (p.k === 'confetti') {
          g.scale(1, Math.cos(p.age * 9 + p.s));
          g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s * .35, p.s, p.s * .7);
        } else if (p.k === 'text') {
          g.font = `900 ${p.s}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.lineWidth = p.s * .18; g.lineJoin = 'round'; g.strokeStyle = '#1a0d08'; g.strokeText(p.txt, 0, 0);
          g.fillStyle = p.c; g.fillText(p.txt, 0, 0);
        } else if (p.k === 'shard') {
          g.fillStyle = p.c; g.beginPath(); g.moveTo(-p.s, p.s * .4); g.lineTo(p.s * .2, -p.s); g.lineTo(p.s * .8, p.s * .7); g.closePath(); g.fill();
        } else {
          if (p.glow) g.globalCompositeOperation = 'lighter';
          if (p.img === 'coin') g.scale(Math.cos(p.age * 7 + p.x * .02) * .85 + .15, 1);
          g.drawImage(sprite(p.img), -p.s, -p.s, p.s * 2, p.s * 2);
        }
      }
      g.restore();
    });
  }

  const PARTY = ['#ffd66b', '#ff6b6b', '#5fd0ff', '#8be38b', '#c79bff', '#ff9ad1', '#fff2c8'];
  const confetti = (s, x, y, power) => ({ k: 'confetti', x, y, vx: rnd(-1, 1) * power, vy: -rnd(.45, 1.15) * power, g: 620, d: 1.1,
    s: rnd(8, 15), r: rnd(0, TAU), vr: rnd(-7, 7), life: rnd(1.6, 2.7), c: pick(PARTY) });
  const smokePuff = (x, y, o) => Object.assign({ k: 'puff', img: 'smoke', x: x + rnd(-8, 8), y: y + rnd(-5, 5), vx: rnd(-26, 26), vy: rnd(-95, -45), d: .7,
    s: rnd(12, 20), grow: 24, r: rnd(0, TAU), vr: rnd(-1, 1), life: rnd(.9, 1.5), a: .85 }, o);
  function firework(s, x, y, n) {
    const c = pick(PARTY), c2 = pick(PARTY), v = s.u * rnd(3.4, 4.8);
    burst(s, n, (k) => {
      const a = k * TAU + rnd(-.08, .08), q = Math.random() < .3 ? .5 : rnd(.88, 1.05);
      return { k: 'spark', x, y, vx: Math.cos(a) * v * q, vy: Math.sin(a) * v * q, d: 1.7, g: 95, s: rnd(3, 5), life: rnd(.9, 1.5), c: q === .5 ? c2 : c };
    });
    emit(s, { k: 'img', img: 'glow', x, y, s: s.u * .9, grow: s.u * 2, life: .3, glow: true });
  }

  /* ---------- Piirretyt hahmot ---------- */
  const SKIN = { yellow: ['#fff0a0', '#ffcf3f', '#e39a16'], red: ['#ff9d7a', '#ee4b2e', '#a51f12'], blue: ['#cfe6ff', '#7fb2ec', '#4676b8'], green: ['#f2f2a6', '#cfcf4d', '#93962a'] };
  function mixSkin(a, b, k) {
    const h = (c, i) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
    return a.map((c, j) => 'rgb(' + [0, 1, 2].map((i) => Math.round(h(c, i) + (h(b[j], i) - h(c, i)) * k)).join() + ')');
  }
  /* Hymiö origossa, säde r. f: { skin, eyes, mouth, brow (1 vihainen, -1 huolestunut), look, open, blush, hat, shades } */
  function face(g, r, f) {
    const skin = f.skin || SKIN.yellow;
    const s = g.createRadialGradient(-r * .3, -r * .4, r * .1, 0, 0, r);
    s.addColorStop(0, skin[0]); s.addColorStop(.6, skin[1]); s.addColorStop(1, skin[2]);
    g.save();
    g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = r * .3; g.shadowOffsetY = r * .1;
    g.fillStyle = s; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
    g.restore();
    g.save();
    const ink = '#3b2108';
    g.strokeStyle = g.fillStyle = ink; g.lineCap = g.lineJoin = 'round'; g.lineWidth = r * .09;
    if (f.blush) {
      g.fillStyle = 'rgba(255,96,96,.4)';
      [-1, 1].forEach((q) => { g.beginPath(); g.ellipse(q * r * .6, r * .16, r * .19, r * .12, 0, 0, TAU); g.fill(); });
      g.fillStyle = ink;
    }
    [-1, 1].forEach((q) => {
      g.save(); g.translate(q * r * .36, -r * .16);
      const e = f.eyes || 'dot';
      if (e === 'happy') { g.beginPath(); g.arc(0, r * .08, r * .17, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); }
      else if (e === 'tight') { g.beginPath(); g.moveTo(q * r * .15, -r * .13); g.lineTo(-q * r * .13, 0); g.lineTo(q * r * .15, r * .13); g.stroke(); }
      else if (e === 'closed') { g.beginPath(); g.arc(0, -r * .06, r * .16, Math.PI * .1, Math.PI * .9); g.stroke(); }
      else if (e === 'wide' || e === 'roll' || e === 'half') {
        const R = r * (e === 'wide' ? .27 : .22);
        g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
        const [lx, ly] = f.look || [0, 0];
        g.fillStyle = ink; g.beginPath(); g.arc(lx * R * .5, ly * R * .5, R * (e === 'wide' ? .32 : .48), 0, TAU); g.fill();
        if (e === 'half') { g.fillStyle = skin[1]; g.beginPath(); g.arc(0, 0, R * 1.12, Math.PI, TAU); g.fill(); g.lineWidth = r * .07; g.beginPath(); g.moveTo(-R * 1.1, 0); g.lineTo(R * 1.1, 0); g.stroke(); }
      } else if (e === 'wink' && q > 0) { g.beginPath(); g.arc(0, r * .06, r * .16, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
      else { g.beginPath(); g.ellipse(0, 0, r * .1, r * .14, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(-r * .03, -r * .05, r * .035, 0, TAU); g.fill(); }
      if (f.brow !== undefined) {
        g.lineWidth = r * .1; g.beginPath();
        g.moveTo(q * r * .2, -r * (.31 + f.brow * .13)); g.lineTo(-q * r * .2, -r * (.31 - f.brow * .13)); g.stroke();
      }
      g.restore();
    });
    g.strokeStyle = g.fillStyle = ink; g.lineWidth = r * .09;
    const open = f.open === undefined ? 1 : f.open;
    switch (f.mouth) {
      case 'grin':
        g.save(); g.beginPath(); g.moveTo(-r * .52, r * .2); g.quadraticCurveTo(0, r * .3, r * .52, r * .2);
        g.bezierCurveTo(r * .46, r * (.3 + .55 * open), -r * .46, r * (.3 + .55 * open), -r * .52, r * .2); g.closePath();
        g.fillStyle = '#5a1420'; g.fill(); g.clip();
        g.fillStyle = '#fff'; g.fillRect(-r * .6, r * .16, r * 1.2, r * .17);
        g.fillStyle = '#ff6f7f'; g.beginPath(); g.ellipse(0, r * (.32 + .42 * open), r * .27, r * .16, 0, 0, TAU); g.fill();
        g.restore(); break;
      case 'frown': g.beginPath(); g.arc(0, r * .72, r * .34, Math.PI * 1.18, Math.PI * 1.82); g.stroke(); break;
      case 'cry': g.beginPath(); g.ellipse(0, r * .48, r * .27, r * .2 * open + r * .03, 0, 0, TAU); g.fillStyle = '#5a1420'; g.fill(); break;
      case 'flat': g.beginPath(); g.moveTo(-r * .3, r * .46); g.quadraticCurveTo(0, r * .36, r * .32, r * .43); g.stroke(); break;
      case 'smirk': g.beginPath(); g.moveTo(-r * .3, r * .38); g.quadraticCurveTo(r * .12, r * .6, r * .44, r * .24); g.stroke(); break;
      case 'o': g.beginPath(); g.ellipse(0, r * .48, r * .2, r * .29 * open, 0, 0, TAU); g.fillStyle = '#5a1420'; g.fill(); break;
      case 'teeth': {
        const w = r * .42, y = r * .42, h = r * .13;
        g.fillStyle = '#fff'; g.beginPath(); g.rect(-w, y - h, w * 2, h * 2); g.fill();
        g.lineWidth = r * .06; g.stroke(); g.lineWidth = r * .035; g.beginPath();
        for (let i = -2; i <= 2; i++) { g.moveTo(i * w * .34, y - h); g.lineTo(i * w * .34, y + h); }
        g.moveTo(-w, y); g.lineTo(w, y); g.stroke(); break;
      }
      case 'censor':
        g.fillStyle = '#17100c'; g.beginPath(); g.rect(-r * .66, r * .24, r * 1.32, r * .4); g.fill();
        g.fillStyle = '#fff'; g.font = `900 ${r * .34}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText('#@%&!', 0, r * .45); break;
      case 'none': break;
      default: g.beginPath(); g.arc(0, r * .12, r * .44, Math.PI * .15, Math.PI * .85); g.stroke();
    }
    if (f.shades !== undefined) shades(g, r, -r * .16 - (1 - f.shades) * r * 3.4);
    if (f.hat) {
      g.save(); g.translate(r * .28, -r * .82); g.rotate(.32);
      g.beginPath(); g.moveTo(-r * .42, r * .12); g.lineTo(0, -r * .95); g.lineTo(r * .42, r * .12); g.closePath();
      g.fillStyle = '#c0398c'; g.fill(); g.clip();
      g.strokeStyle = '#ffd66b'; g.lineWidth = r * .12;
      for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-r * .6, r * .1 - i * r * .32); g.lineTo(r * .6, -r * .12 - i * r * .32); g.stroke(); }
      g.restore();
      g.save(); g.translate(r * .28 + Math.sin(.32) * r * .95, -r * .82 - Math.cos(.32) * r * .95);
      g.fillStyle = '#ffd66b'; starPath(g, r * .22); g.fill(); g.restore();
    }
    g.restore();
  }
  function shades(g, r, y) {
    g.save(); g.translate(0, y);
    g.fillStyle = '#101014'; g.strokeStyle = '#101014'; g.lineWidth = r * .1;
    g.beginPath(); g.moveTo(-r * .95, -r * .16); g.lineTo(r * .95, -r * .16); g.stroke();
    [-1, 1].forEach((q) => {
      g.beginPath(); g.moveTo(q * r * .08, -r * .18); g.lineTo(q * r * .78, -r * .18);
      g.quadraticCurveTo(q * r * .74, r * .26, q * r * .42, r * .26); g.quadraticCurveTo(q * r * .12, r * .24, q * r * .08, -r * .18); g.fill();
    });
    g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = r * .05;
    [-.55, .25].forEach((x) => { g.beginPath(); g.moveTo(x * r, r * .08); g.lineTo((x + .16) * r, -r * .1); g.stroke(); });
    g.restore();
  }
  /* Käsi kämmenselkä edessä; up on keskisormen nousu 0–1. Peukalo on
     vasemmalla, ja peilattu käsi saadaan skaalaamalla. */
  function fingerHand(g, r, up) {
    const s = g.createLinearGradient(0, -r * 1.6, 0, r);
    s.addColorStop(0, SKIN.yellow[0]); s.addColorStop(.5, SKIN.yellow[1]); s.addColorStop(1, SKIN.yellow[2]);
    const part = (x, y, w, h, q) => { g.beginPath(); g.roundRect(x * r, y * r, w * r, h * r, q * r); g.fill(); g.stroke(); };
    g.save(); g.fillStyle = s; g.strokeStyle = '#8a5a0c'; g.lineWidth = r * .06; g.lineJoin = 'round';
    g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = r * .2;
    part(-.38, .55, .76, 1.4, .1);
    const h = .45 + 1.25 * up; part(-.27, .15 - h, .32, h + .3, .16);
    g.shadowBlur = 0;
    if (up > .5) { g.save(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.roundRect(-r * .2, (.22 - h) * r, r * .18, r * .24, r * .08); g.fill(); g.restore(); }
    part(-.62, -.05, 1.24, .95, .3);
    [-.62, .05, .35].forEach((x) => part(x, -.24, .3, .52, .14));
    g.save(); g.translate(-r * .55, r * .42); g.rotate(-.5); part(-.12, -.16, .75, .3, .15); g.restore();
    g.restore();
  }
  /* Musta kissa kävelee oikealle; vaalea reuna erottaa sen pöydästä. */
  function cat(g, r, t) {
    const body = () => {
      g.beginPath(); g.ellipse(0, 0, r * .8, r * .38, 0, 0, TAU); g.fill();
      for (let i = 0; i < 4; i++) {
        const a = Math.sin(t * 9 + (i % 2) * Math.PI + (i > 1 ? .6 : 0)) * .42;
        g.save(); g.translate((i > 1 ? .5 : -.52) * r + (i % 2) * r * .14, r * .18); g.rotate(a);
        g.beginPath(); g.ellipse(0, r * .32, r * .1, r * .36, 0, 0, TAU); g.fill(); g.restore();
      }
      g.beginPath(); g.arc(r * .9, -r * .38, r * .36, 0, TAU); g.fill();
      [.68, 1.12].forEach((x, i) => { g.beginPath(); g.moveTo((x - .17) * r, -r * .58); g.lineTo((x + (i ? .1 : -.06)) * r, -r * 1.02); g.lineTo((x + .17) * r, -r * .56); g.closePath(); g.fill(); });
    };
    const tail = (w) => { g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(-r * .7, -r * .1); g.bezierCurveTo(-r * 1.3, -r * .2, -r * (1.1 + .2 * Math.sin(t * 4)), -r * .9, -r * (1.45 + .15 * Math.sin(t * 4)), -r * 1.05); g.stroke(); };
    g.save();
    g.shadowColor = 'rgba(214,196,255,.95)'; g.shadowBlur = r * .16;
    g.fillStyle = g.strokeStyle = '#17131d'; tail(r * .17); body();
    g.shadowBlur = 0; g.fillStyle = g.strokeStyle = '#211b2a'; tail(r * .13); body();
    [.8, 1.06].forEach((x) => {
      g.fillStyle = '#ffe14a'; g.beginPath(); g.ellipse(x * r, -r * .42, r * .085, r * .1, 0, 0, TAU); g.fill();
      g.fillStyle = '#111'; g.beginPath(); g.ellipse(x * r + r * .02, -r * .42, r * .026, r * .085, 0, 0, TAU); g.fill();
    });
    g.fillStyle = '#f29aa8'; g.beginPath(); g.arc(r * .95, -r * .27, r * .04, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = r * .02;
    [-1, 1].forEach((q) => [-.05, .05].forEach((d) => { g.beginPath(); g.moveTo(r * (.95 + q * .1), -r * .25); g.lineTo(r * (.95 + q * .44), -r * (.27 - d * 1.4)); g.stroke(); }));
    g.restore();
  }
  function snail(g, r, t) {
    g.save(); g.lineCap = g.lineJoin = 'round';
    g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = r * .2;
    const w = Math.sin(t * 7) * .07;
    g.fillStyle = '#c9d36a';
    g.beginPath(); g.moveTo(-r * (1.2 + w), r * .55); g.quadraticCurveTo(-r * .4, r * .2, r * .5, r * .3);
    g.quadraticCurveTo(r * .75, -r * .3, r * 1.02, -r * .32); g.quadraticCurveTo(r * 1.42, -r * .28, r * 1.28, r * .1);
    g.quadraticCurveTo(r * 1.15, r * .55, r * (.7 + w), r * .55); g.closePath(); g.fill();
    g.strokeStyle = '#c9d36a'; g.lineWidth = r * .09;
    [[1, .95], [1.2, 1.36]].forEach(([a, b], i) => {
      const s = Math.sin(t * 3 + i) * .05;
      g.beginPath(); g.moveTo(a * r, -r * .22); g.lineTo((b + s) * r, -r * .8); g.stroke();
      g.fillStyle = '#fff'; g.beginPath(); g.arc((b + s) * r, -r * .82, r * .13, 0, TAU); g.fill();
      g.fillStyle = '#222'; g.beginPath(); g.arc((b + s + .04) * r, -r * .82, r * .06, 0, TAU); g.fill();
    });
    const s = g.createRadialGradient(-r * .4, -r * .4, r * .1, -r * .15, -r * .1, r * .8);
    s.addColorStop(0, '#ffb46b'); s.addColorStop(1, '#a24e1c');
    g.fillStyle = s; g.beginPath(); g.arc(-r * .15, -r * .12, r * .68, 0, TAU); g.fill();
    g.shadowBlur = 0; g.strokeStyle = '#6e3010'; g.lineWidth = r * .08; g.beginPath();
    for (let a = 0; a < 15; a += .2) { const q = r * .62 * (1 - a / 16); g.lineTo(-r * .15 + Math.cos(a) * q, -r * .12 + Math.sin(a) * q); }
    g.stroke();
    g.strokeStyle = '#54601c'; g.lineWidth = r * .05; g.beginPath(); g.arc(r * 1.13, r * .02, r * .12, .2, 1.8); g.stroke();
    g.restore();
  }
  function clock(g, r, t, ring) {
    g.save(); if (ring) g.rotate(Math.sin(t * 60) * .13);
    g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = r * .25;
    g.fillStyle = '#d9483b'; [-1, 1].forEach((q) => { g.beginPath(); g.arc(q * r * .62, -r * .86, r * .34, 0, TAU); g.fill(); });
    g.beginPath(); g.arc(0, 0, r * 1.08, 0, TAU); g.fill();
    g.shadowBlur = 0; g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(0, 0, r * .86, 0, TAU); g.fill();
    g.strokeStyle = '#33251a'; g.lineCap = 'round'; g.lineWidth = r * .06;
    for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * TAU / 12); g.beginPath(); g.moveTo(0, -r * .76); g.lineTo(0, -r * .66); g.stroke(); g.restore(); }
    const hand = (a, l, w) => { g.save(); g.rotate(a); g.lineWidth = w; g.beginPath(); g.moveTo(0, r * .1); g.lineTo(0, -l); g.stroke(); g.restore(); };
    hand(-.9, r * .4, r * .11);
    hand(Math.floor(t * 4) * TAU / 12, r * .6, r * .08);
    g.restore();
  }
  function cloud(g, x, y, w, c1, c2) {
    g.save(); g.translate(x, y);
    const s = g.createLinearGradient(0, -w * .3, 0, w * .2);
    s.addColorStop(0, c1); s.addColorStop(1, c2); g.fillStyle = s;
    g.shadowColor = 'rgba(210,220,240,.45)'; g.shadowBlur = w * .05;
    g.beginPath();
    [[-.36, .02, .15], [-.16, -.09, .2], [.1, -.12, .22], [.33, 0, .16], [0, .05, .2]].forEach(([a, b, r]) => { g.moveTo((a + r) * w, b * w); g.arc(a * w, b * w, r * w, 0, TAU); });
    g.rect(-w * .36, 0, w * .69, w * .17); g.fill(); g.restore();
  }
  function bolt(g, b) {
    g.save(); g.lineJoin = 'round'; g.globalCompositeOperation = 'lighter';
    [[14, 'rgba(120,150,255,.35)'], [6, 'rgba(190,210,255,.8)'], [2.5, '#fff']].forEach(([w, c]) => {
      g.strokeStyle = c; g.lineWidth = w; g.beginPath(); b.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    });
    g.restore();
  }
  function makeBolt(x, y0, y1) {
    const out = []; let cx = x;
    for (let i = 0; i <= 9; i++) { out.push([cx, y0 + (y1 - y0) * i / 9]); cx += rnd(-24, 24); }
    return out;
  }
  function rays(g, x, y, R, rot, color, n) {
    g.save(); g.translate(x, y); g.rotate(rot);
    const s = g.createRadialGradient(0, 0, R * .08, 0, 0, R);
    s.addColorStop(0, color.replace('A', '.55')); s.addColorStop(1, color.replace('A', '0'));
    g.fillStyle = s; g.beginPath();
    for (let i = 0; i < n; i++) { const a = i * TAU / n; g.moveTo(0, 0); g.arc(0, 0, R, a, a + TAU / n / 2); g.closePath(); }
    g.fill(); g.restore();
  }
  function dim(g, s, color) { g.fillStyle = color; g.fillRect(0, 0, s.W, s.H); }
  function rainbow(g, s, k, alpha) {
    const R = Math.min(s.W * .46, s.H * .82), w = R * .055;
    g.save(); g.lineWidth = w + 1;
    ['#ff5a5a', '#ff9d3d', '#ffe14a', '#5fd86f', '#4fb4ff', '#8f7bff'].forEach((c, i) => {
      g.strokeStyle = c; g.globalAlpha = .8 * Math.min(1, k * 2) * alpha;
      g.beginPath(); g.arc(s.W / 2, s.H * .98, R - i * w, Math.PI, Math.PI + Math.PI * k); g.stroke();
    });
    g.restore();
  }

  /* ---------- Äänet ----------
     a = { ctx, out, t, rate }: t on efektin alkuhetki, ja rate jakaa
     efektin omat ajat toistonopeudella. */
  let noiseBuf = null;
  function tone(a, type, f0, f1, at, dur, vol, attack) {
    const o = a.ctx.createOscillator(), g = a.ctx.createGain(), t = a.t + at / a.rate;
    dur /= a.rate;
    o.type = type; o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + (attack || .012));
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(a.out); o.start(t); o.stop(t + dur + .03);
    return o;
  }
  function vibrato(a, osc, at, dur, hz, depth) {
    const l = a.ctx.createOscillator(), g = a.ctx.createGain();
    l.frequency.value = hz; g.gain.value = depth; l.connect(g); g.connect(osc.frequency);
    l.start(a.t + at / a.rate); l.stop(a.t + (at + dur) / a.rate);
  }
  function noise(a, type, f0, f1, at, dur, vol, q, attack) {
    const ctx = a.ctx;
    if (!noiseBuf || noiseBuf.sampleRate !== ctx.sampleRate) {
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = a.t + at / a.rate;
    dur /= a.rate;
    n.buffer = noiseBuf; n.loop = true;
    f.type = type; f.Q.value = q || .7; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + (attack || .008));
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    n.connect(f); f.connect(g); g.connect(a.out); n.start(t, Math.random()); n.stop(t + dur + .03);
  }
  const boom = (a, at, vol) => { noise(a, 'lowpass', 900, 60, at, .7, vol); tone(a, 'sine', 120, 38, at, .5, vol); };
  const thunder = (a, at, vol) => { noise(a, 'lowpass', 2400, 90, at, .35, vol); noise(a, 'lowpass', 320, 50, at + .08, 1.5, vol, .7, .1); };
  const rocket = (a, at) => { tone(a, 'sine', 500, 1700, at, .35, .05); boom(a, at + .36, .3); for (let i = 0; i < 6; i++) noise(a, 'highpass', 5000, 3500, at + .5 + Math.random() * .5, .04, .07); };
  const brass = (a, f, at, dur, vol) => { tone(a, 'sawtooth', f, f, at, dur, vol * .55, .03); tone(a, 'square', f * 1.003, f * 1.003, at, dur, vol * .3, .03); };
  const coin = (a, at) => { tone(a, 'square', 988, 988, at, .07, .06); tone(a, 'square', 1319, 1319, at + .07, .3, .06); };
  const ha = (a, at, f) => { tone(a, 'sawtooth', f, f * .72, at, .12, .1); noise(a, 'bandpass', 1500, 900, at, .1, .12, 1.5); };
  const guitar = (a, f, at, dur, vol) => [1, 1.5, 2].forEach((m) => { tone(a, 'sawtooth', f * m, f * m, at, dur, vol * .5); tone(a, 'square', f * m * 1.005, f * m * 1.005, at, dur, vol * .3); });
  const cymbal = (a, at, vol) => { noise(a, 'highpass', 6000, 4200, at, 1.3, vol); tone(a, 'square', 3170, 3120, at, .5, vol * .08); };
  const roll = (a, from, to) => { for (let t = from, i = 0; t < to; t += .042, i++) noise(a, 'bandpass', 260 + (i % 2) * 60, 190, t, .07, .1 + .28 * (t - from) / (to - from), 1.1); };

  /* ---------- Emootiot ----------
     step ajaa hiukkaset, back piirtyy
     hiukkasten alle ja front päälle. s: { W, H, u säde, x, y keskikohta, big }. */
  const popFace = (g, s, t, f, o) => {
    o = o || {};
    const k = outBack(prog(t, 0, .32)) * (1 - prog(t, s.dur - .3, s.dur) ** 2);
    if (k <= .01) return;
    g.save(); g.translate(s.x + (o.x || 0), s.y + (o.y || 0)); g.rotate(o.r || 0);
    g.scale(k * (o.sx || 1), k * (o.sy || 1)); face(g, s.u, f); g.restore();
  };
  const still = () => reduced();
  const EMOTES = [
    { id: 'swear', emoji: '🤬', label: 'Kiroilu', dur: 2.6, bigDur: 4.2,
      step(s, t, dt) {
        if (t < s.dur - .7) {
          flow(s, 'txt', s.big ? 13 : 9, dt, () => { const a = rnd(0, TAU); return { k: 'text', txt: pick(['#', '@', '%', '&', '!', '*', '?!']), x: s.x + Math.cos(a) * s.u, y: s.y + Math.sin(a) * s.u * .7, vx: Math.cos(a) * s.u * 2.4, vy: Math.sin(a) * s.u * 1.9 - 30, d: .8, s: rnd(.32, .56) * s.u, r: rnd(-.4, .4), vr: rnd(-3, 3), life: 1.1, c: pick(['#ff5a3c', '#ffd66b', '#fff', '#ff9a3c']) }; });
          flow(s, 'smoke', s.big ? 26 : 20, dt, () => smokePuff(s.x + rnd(-1, 1) * s.u * .9, s.y - s.u * .6, { back: true, s: s.u * .32, grow: s.u * .5 }));
          if (s.big) flow(s, 'rain', 90, dt, () => ({ k: 'rain', x: rnd(0, s.W * 1.1), y: s.H * .1, vx: -110, vy: rnd(620, 820), s: 1.8, life: s.H / 720, c: 'rgba(170,200,255,.75)' }));
        }
        const hits = s.big ? [.45, 1.2, 1.95, 2.8] : [.5, 1.35];
        hits.forEach((at, i) => once(s, 'b' + i, t, at, () => { const x = s.big ? s.W * [.2, .8, .38, .66][i] : s.x + (i ? 1 : -1) * s.u * 1.9; s.bolt = { at, pts: makeBolt(x, s.big ? s.H * .12 : 0, s.H * .85) }; if (s.big) shake(.3); }));
      },
      back(g, s, t) {
        const k = prog(t, 0, .3) * (1 - prog(t, s.dur - .4, s.dur));
        if (s.big) { dim(g, s, `rgba(10,12,28,${.5 * k})`); g.save(); g.globalAlpha = k; [.12, .5, .88, .3, .7].forEach((x, i) => cloud(g, s.W * x + Math.sin(t + i) * 8, s.H * (i > 2 ? .1 : .04), Math.max(s.W * .42, 170), '#59566a', '#2b2836')); g.restore(); }
        const q = s.bolt ? t - s.bolt.at : 9;
        if (q < .26) { if (s.big && !still()) dim(g, s, `rgba(200,215,255,${.32 * (1 - q / .26)})`); g.save(); g.globalAlpha = 1 - q / .3; bolt(g, s.bolt.pts); g.restore(); }
      },
      front(g, s, t) {
        const k = prog(t, .1, .7), j = still() ? 0 : k * s.u * .06;
        popFace(g, s, t, { skin: mixSkin(SKIN.yellow, SKIN.red, k), eyes: 'dot', brow: 1, mouth: 'censor' }, { x: rnd(-j, j), y: rnd(-j, j), r: Math.sin(t * 40) * .05 * k * (still() ? 0 : 1) });
      },
      sound(a, big) {
        const n = big ? [[.05, .16], [.26, .1], [.4, .3], [.95, .12], [1.12, .12], [1.3, .42], [2.1, .14], [2.3, .5]] : [[.05, .16], [.27, .1], [.42, .38], [1, .12], [1.18, .4]];
        n.map((x) => x.map((v) => v / a.rate)).forEach(([at, d]) => { const o = a.ctx.createOscillator(), g = a.ctx.createGain(); o.frequency.value = 1000; g.gain.setValueAtTime(.13, a.t + at); g.gain.setValueAtTime(0, a.t + at + d); o.connect(g); g.connect(a.out); o.start(a.t + at); o.stop(a.t + at + d + .02); });
        (big ? [.45, 1.2, 1.95, 2.8] : [.5, 1.35]).forEach((at) => thunder(a, at, big ? .5 : .28));
        if (big) noise(a, 'highpass', 2500, 2300, 0, 4, .05, .7, .5);
      } },

    { id: 'finger', emoji: '🖕', label: 'Keskisormi', dur: 2.6, bigDur: 4,
      POP: .75,
      hands: (s) => (s.big ? [[-1, s.u * 1.15], [1, s.u * 1.15]] : [[1, 0]]),
      step(s, t) {
        once(s, 'pop', t, this.POP, () => {
          shake(.2);
          this.hands(s).forEach(([d, x]) => burst(s, 16, () => { const a = rnd(-2.7, -.44); return { k: 'spark', x: s.x + d * x, y: s.y - s.u * .9, vx: Math.cos(a) * rnd(2, 5) * s.u, vy: Math.sin(a) * rnd(2, 5) * s.u, g: 300, d: 1.6, s: 3, life: .6, c: pick(['#ffd66b', '#fff2c8', '#ff7a3c']) }; }));
        });
      },
      back(g, s, t) {
        const k = prog(t, this.POP, this.POP + .25) * (1 - prog(t, s.dur - .4, s.dur)); if (!k) return;
        g.save(); g.globalAlpha = k * .8; this.hands(s).forEach(([d, x]) => rays(g, s.x + d * x, s.y, s.u * 2.4, d * t * .5, 'rgba(255,110,70,A)', 12)); g.restore();
      },
      front(g, s, t) {
        const rise = smooth(prog(t, 0, .4)) * (1 - smooth(prog(t, s.dur - .35, s.dur))), up = outBack(prog(t, this.POP - .1, this.POP + .15)), on = t > this.POP + .15;
        this.hands(s).forEach(([d, x]) => {
          g.save(); g.translate(s.x + d * x, s.y + s.u * .55 + (1 - rise) * s.u * 3.4 - (on ? Math.abs(Math.sin(t * 7)) * s.u * .14 : 0));
          g.rotate(d * (s.big ? .12 : 0) + (on ? Math.sin(t * 7) * .1 * d : 0)); g.scale(d, 1); fingerHand(g, s.u, up); g.restore();
        });
      },
      sound(a, big) {
        tone(a, 'sine', 320, 1250, .15, .55, .13, .05);
        (big ? [.75, .85] : [.75]).forEach((at) => { tone(a, 'square', 260, 900, at, .07, .16); noise(a, 'bandpass', 1800, 700, at, .08, .3); });
        const razz = (at, d) => { const o = tone(a, 'sawtooth', 105, 72, at, d, .2, .03); vibrato(a, o, at, d, 34, 22); noise(a, 'bandpass', 420, 260, at, d, .18, 1.2, .03); };
        razz(1.1, big ? .6 : .85); if (big) razz(1.9, 1.2);
      } },

    { id: 'congrats', emoji: '🎉', label: 'Onnea!', dur: 3, bigDur: 5,
      step(s, t) {
        once(s, 'c', t, .12, () => { burst(s, s.big ? 60 : 90, (k) => { const l = k < .5; const p = confetti(s, l ? 0 : s.W, s.H * .9, s.H * 1.5); p.vx = (l ? 1 : -1) * rnd(.1, .8) * s.W * 1.1; return p; }); });
        const f = s.big ? [.3, .7, 1.05, 1.4, 1.75, 2.05, 2.5, 2.6, 2.75, 2.95, 3.15] : [.3, .7, 1.1, 1.55, 1.95];
        f.forEach((at, i) => once(s, 'f' + i, t, at, () => { firework(s, s.W * rnd(.14, .86), s.H * rnd(.14, .5), s.big ? 40 : 42); }));
        if (s.big) once(s, 'c2', t, 2.55, () => burst(s, 90, () => confetti(s, s.x + rnd(-1, 1) * s.W * .3, s.H * .55, s.H * 1.3)));
      },
      back(g, s, t) { const k = prog(t, 0, .3) * (1 - prog(t, s.dur - .5, s.dur)); if (s.big) dim(g, s, `rgba(8,8,26,${.42 * k})`); },
      front(g, s, t) { popFace(g, s, t, { eyes: 'happy', mouth: 'grin', hat: true, blush: true, open: .8 + .2 * Math.sin(t * 12) }, { y: -Math.abs(Math.sin(t * 6)) * s.u * .22, r: Math.sin(t * 6) * .12 }); },
      sound(a, big) {
        [[523, 0, .14], [523, .15, .14], [523, .3, .14], [784, .45, .7]].forEach(([f, at, d]) => { brass(a, f, at, d, .16); brass(a, f * 1.25, at, d, .1); });
        (big ? [.1, .7, 1.3, 1.9, 2.4, 2.65, 2.9] : [.1, .9]).forEach((at) => rocket(a, at));
        if (big) [[659, 1.4, .18], [784, 1.6, .18], [1047, 1.8, .2], [784, 2.05, .18], [1047, 2.3, 1.2]].forEach(([f, at, d]) => { brass(a, f, at, d, .15); brass(a, f * .75, at, d, .09); });
      } },

    { id: 'lucky', emoji: '🍀', label: 'Onnekas', dur: 2.8, bigDur: 4.6,
      step(s, t, dt) {
        const rain = (img) => ({ k: 'img', img, x: rnd(0, s.W), y: -20, vx: rnd(-20, 20), vy: rnd(120, 220), g: 170, s: rnd(.2, .34) * s.u, r: rnd(0, TAU), vr: img === 'coin' ? rnd(-1, 1) : rnd(-3, 3), life: 2 });
        if (!s.big && t < 1.9) { flow(s, 'cl', 17, dt, () => rain('clover')); flow(s, 'co', 15, dt, () => rain('coin')); }
        if (s.big) {
          if (t < 1.6) flow(s, 'cl', 14, dt, () => Object.assign(rain('clover'), { back: true }));
          if (t > 1.75 && t < 3.9) flow(s, 'co', 60, dt, () => ({ k: 'img', img: 'coin', x: s.x + rnd(-.7, .7) * s.u, y: s.y + s.u * 1.1, vx: rnd(-1, 1) * s.W * .85, vy: -rnd(.5, 1.25) * s.H * 1.15, g: 760, s: rnd(.2, .36) * s.u, r: rnd(0, TAU), vr: rnd(-3, 3), life: 1.7 }));
          once(s, 'sp', t, 1.75, () => { firework(s, s.x, s.y, 44); shake(.2); });
        }
      },
      back(g, s, t) { const k = prog(t, 0, .3) * (1 - prog(t, s.dur - .4, s.dur)); if (s.big && t > 1.75) rays(g, s.x, s.y, Math.max(s.W, s.H) * .7, t * .6, `rgba(255,214,90,A)`, 14); else { g.save(); g.globalAlpha = k * .7; rays(g, s.x, s.y, s.u * 3, t * .5, 'rgba(120,230,130,A)', 10); g.restore(); } },
      front(g, s, t) {
        if (!s.big) { popFace(g, s, t, { eyes: 'wink', mouth: 'grin', open: .7 }, { r: Math.sin(t * 4) * .14 }); const k = prog(t, .25, .55); if (k && t < s.dur - .3) { g.save(); g.translate(s.x + s.u * .95, s.y + s.u * .5); g.rotate(Math.sin(t * 5) * .25); const q = s.u * .55 * outBack(k); g.drawImage(sprite('clover'), -q, -q, q * 2, q * 2); g.restore(); } return; }
        const k = outBack(prog(t, 0, .35)) * (1 - prog(t, s.dur - .3, s.dur));
        if (k <= .01) return;
        const u = s.u, w = u * 1.5, h = u * .8;
        g.save(); g.translate(s.x, s.y); g.scale(k, k);
        g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 16; g.fillStyle = '#b3202a'; g.beginPath(); g.roundRect(-w - u * .2, -h - u * .22, (w + u * .2) * 2, (h + u * .22) * 2, u * .25); g.fill();
        g.shadowBlur = 0; g.strokeStyle = '#ffd66b'; g.lineWidth = u * .08; g.stroke();
        for (let i = 0; i < 14; i++) { g.fillStyle = (i + Math.floor(t * 6)) % 2 ? '#fff6c8' : '#e08a20'; const q = i % 7; g.beginPath(); g.arc((q - 3) * w * .35, (i < 7 ? -1 : 1) * (h + u * .11), u * .06, 0, TAU); g.fill(); }
        for (let i = 0; i < 3; i++) {
          const stop = [.8, 1.25, 1.7][i], x = (i - 1) * w * .66, sp = t < stop;
          g.save(); g.beginPath(); g.rect(x - w * .3, -h * .86, w * .6, h * 1.72); g.fillStyle = '#fff8e8'; g.fill(); g.clip();
          const syms = ['7', '🍀', '★', '7', '♥', '🎲'], off = sp ? (t * 11 + i * .4) % 6 : 0;
          g.font = `900 ${u * .95}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
          for (let j = -1; j < 7; j++) { const y = ((j + off + 1) % 7 - 1) * u * 1.3; if (Math.abs(y) < u * 1.8) { g.fillStyle = '#d31f2f'; g.fillText(sp ? syms[(j + 6) % 6] : (j ? '' : '7'), x, y + u * .05); } }
          g.restore();
        }
        g.restore();
      },
      sound(a, big) {
        if (!big) { [0, .2, .42, .6, .85, 1.1, 1.4].forEach((at) => coin(a, at)); [784, 988, 1175, 1568].forEach((f, i) => tone(a, 'triangle', f, f, .1 + i * .09, .35, .12)); return; }
        for (let t = 0; t < 1.7; t += .075) tone(a, 'square', 420 + (t * 900 % 160), 380, t, .03, .035);
        [.8, 1.25, 1.7].forEach((at) => { tone(a, 'square', 220, 110, at, .12, .16); tone(a, 'triangle', 1320, 1320, at, .3, .12); });
        for (let i = 0; i < 16; i++) tone(a, 'square', i % 2 ? 1319 : 1047, i % 2 ? 1319 : 1047, 1.85 + i * .1, .09, .06);
        for (let i = 0; i < 18; i++) coin(a, 1.9 + i * .12);
      } },

    { id: 'unlucky', emoji: '🐈‍⬛', label: 'Epäonnekas', dur: 3.2, bigDur: 4.6,
      catX(s, t) { return -s.u * 1.6 + (s.W + s.u * 3.2) * prog(t, 0, s.dur - (s.big ? 1 : .1)); },
      catY(s) { return s.big ? s.H * .88 : s.y + s.u * .35; },
      step(s, t, dt) {
        const x = this.catX(s, t), y = this.catY(s), r = s.u * (s.big ? .62 : .95);
        flow(s, 'sm', 22, dt, () => smokePuff(x - r * 1.3, y + r * .1, { back: true, s: r * .3, vx: rnd(-60, -10), vy: rnd(-45, -5), grow: r * .4 }));
        if (s.big) once(s, 'hit', t, 1.35, () => {
          shake(.45);
          burst(s, 26, (k) => smokePuff(s.x + (k - .5) * s.u * 2.4, s.y + s.u * .8, { img: k % .12 < .06 ? 'smoke' : 'steam', vx: (k - .5) * s.u * 9, vy: rnd(-90, 0), d: 2, s: s.u * .3, life: 1.2 }));
          burst(s, 26, () => ({ k: 'shard', x: s.x, y: s.y + s.u * .4, vx: rnd(-1, 1) * s.u * 5, vy: -rnd(1, 5) * s.u, g: 620, s: rnd(5, 12), r: rnd(0, TAU), vr: rnd(-8, 8), life: 1.4, c: pick(['#cfe6f5', '#8fa9bd', '#eef8ff']) }));
        });
        if (s.big && t > 1.5 && t < s.dur - .5) flow(s, 'st', 5, dt, () => { const a = rnd(0, TAU); return { k: 'img', img: 'twinkle', x: s.x + Math.cos(a) * s.u * 1.3, y: s.y + s.u * .3 + Math.sin(a) * s.u * .3, vy: -40, s: s.u * .2, vr: 3, life: .7 }; });
      },
      back(g, s, t) { dim(g, s, `rgba(24,14,40,${.38 * prog(t, 0, .4) * (1 - prog(t, s.dur - .4, s.dur))})`); },
      front(g, s, t) {
        if (s.big) {
          const hit = t > 1.35, sq = hit ? .5 + .14 * Math.exp(-(t - 1.35) * 4) * Math.sin((t - 1.35) * 26) : 1;
          popFace(g, s, t, hit ? { eyes: 'tight', mouth: 'frown' } : { eyes: 'wide', look: [0, t > .7 ? -1 : .6], mouth: t > .7 ? 'o' : 'flat', brow: -.6 }, { y: hit ? s.u * (1 - sq) : 0, sx: hit ? 1.28 : 1, sy: sq });
          const y = hit ? s.y + s.u * (1 - 2 * sq) + s.u * .08 : -s.u * 2 + (s.y - s.u + s.u * 2) * prog(t, .95, 1.35) ** 2;
          if (t > .95 && t < s.dur - .25) {
            const u = s.u; g.save(); g.translate(s.x, y); g.fillStyle = '#5b6470'; g.strokeStyle = '#a9b6c4'; g.lineWidth = u * .05; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 12;
            g.beginPath(); g.moveTo(-u * .7, 0); g.lineTo(u * .7, 0); g.lineTo(u * .55, -u * .2); g.lineTo(u * .25, -u * .36); g.lineTo(u * .25, -u * .56); g.lineTo(u * .75, -u * .62); g.lineTo(u * .75, -u); g.lineTo(-u * .6, -u); g.quadraticCurveTo(-u * .7, -u * .85, -u * 1.25, -u * .86); g.quadraticCurveTo(-u * .9, -u * .56, -u * .25, -u * .56); g.lineTo(-u * .25, -u * .36); g.lineTo(-u * .55, -u * .2); g.closePath(); g.fill(); g.shadowBlur = 0; g.stroke();
            g.fillStyle = '#e6edf5'; g.font = `900 ${u * .28}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('100 t', u * .04, -u * .78); g.restore();
          }
        }
        g.save(); g.translate(this.catX(s, t), this.catY(s)); cat(g, s.u * (s.big ? .62 : .95), t); g.restore();
      },
      sound(a, big) {
        const meow = (at) => { const o = tone(a, 'sawtooth', 520, 780, at, .3, .09, .05); vibrato(a, o, at, .3, 7, 18); tone(a, 'sawtooth', 780, 380, at + .25, .5, .09, .04); };
        meow(.1);
        const w = big ? 2 : 1;
        if (big) { tone(a, 'sine', 1900, 380, .75, .6, .1); boom(a, 1.35, .6); tone(a, 'square', 420, 400, 1.35, .5, .12); tone(a, 'triangle', 1270, 1250, 1.35, .9, .16); for (let i = 0; i < 6; i++) tone(a, 'triangle', rnd(2500, 4800), 2400, 1.42 + i * .05, .16, .05); }
        [[311, 0, .28], [294, .33, .28], [277, .66, .28], [262, 1, .9]].forEach(([f, at, d], i) => { const o = tone(a, 'sawtooth', f, i === 3 ? f * .92 : f, w + at, d, .13, .05); vibrato(a, o, w + at, d, 6, i === 3 ? 9 : 4); });
      } },

    { id: 'sad', emoji: '😭', label: 'Masentunut', dur: 3, bigDur: 4.6,
      /* Iso: kyyneleet nostavat veden (level) hymiön yli, ja hymiö vajoaa. */
      level: (s, t) => s.H * (1.04 - .94 * smooth(prog(t, .3, 2.6))),
      sink: (t) => smooth(prog(t, 2.3, 4)),
      step(s, t, dt) {
        const y = s.big ? s.y + this.sink(t) * s.u * 1.2 : s.y;
        if (t > .2 && t < (s.big ? 2 : s.dur - .6)) {
          if (!s.big) flow(s, 'r', 60, dt, () => ({ k: 'rain', x: s.x + rnd(-1.5, 1.5) * s.u, y: s.y - s.u * 1.15, vy: rnd(420, 560), s: 2, life: s.u * 2.7 / 480, c: 'rgba(130,185,255,.8)' }));
          flow(s, 'tear', s.big ? 55 : 16, dt, () => { const q = Math.random() < .5 ? -1 : 1, v = s.big ? 2 : 1; return { k: 'rain', x: s.x + q * s.u * .5, y: s.y + s.u * .02, vx: q * rnd(60, 130) * v, vy: rnd(-120, -40) * v, g: 700, s: 6, life: .8, c: '#8fd0ff' }; });
        }
        if (s.big && t > 1.8 && t < s.dur - .4) flow(s, 'bub', 16, dt, () => ({ k: 'img', img: 'bubble', x: s.x + rnd(-.5, .5) * s.u, y: y + s.u * .4, vx: rnd(-25, 25), vy: -rnd(70, 130), s: rnd(.08, .24) * s.u, life: rnd(.6, 1.1) }));
      },
      back(g, s, t) { dim(g, s, `rgba(62,72,96,${.45 * prog(t, 0, .4) * (1 - prog(t, s.dur - .5, s.dur))})`); },
      front(g, s, t) {
        if (!s.big) {
          popFace(g, s, t, { skin: mixSkin(SKIN.yellow, SKIN.blue, prog(t, .1, .8)), eyes: 'closed', brow: -.8, mouth: 'cry', open: .7 + .3 * Math.sin(t * 9) }, { y: Math.abs(Math.sin(t * 5)) * s.u * .06 });
          g.save(); g.globalAlpha = prog(t, .05, .35) * (1 - prog(t, s.dur - .35, s.dur)); cloud(g, s.x + Math.sin(t * 2) * 5, s.y - s.u * 1.55, s.u * 2.7, '#a5b1c6', '#64708a'); g.restore();
          return;
        }
        const under = t > 1.9, k = this.sink(t), y = this.level(s, t);
        popFace(g, s, t, { skin: mixSkin(SKIN.yellow, SKIN.blue, prog(t, .1, 2)), eyes: under ? 'wide' : 'closed', look: [0, -.8], brow: -.8, mouth: under ? 'o' : 'cry', open: under ? .5 + .3 * Math.sin(t * 14) : .7 + .3 * Math.sin(t * 9) }, { y: k * s.u * 1.2, x: Math.sin(t * 3) * s.u * .15 * k, r: k * .5 + Math.sin(t * 5) * .06 });
        g.save(); g.globalAlpha = 1 - prog(t, s.dur - .4, s.dur);
        const surf = (d, h) => { g.beginPath(); for (let x = 0; x <= s.W + 8; x += 8) g.lineTo(x, y + d + Math.sin(x * .045 + t * 5 + d) * h); };
        surf(-5, 6); g.lineTo(s.W, s.H); g.lineTo(0, s.H); g.closePath(); g.fillStyle = 'rgba(120,190,255,.35)'; g.fill();
        const w = g.createLinearGradient(0, y, 0, s.H); w.addColorStop(0, 'rgba(70,150,235,.5)'); w.addColorStop(1, 'rgba(18,60,130,.8)');
        surf(3, 5); g.lineTo(s.W, s.H); g.lineTo(0, s.H); g.closePath(); g.fillStyle = w; g.fill();
        surf(3, 5); g.strokeStyle = 'rgba(225,243,255,.85)'; g.lineWidth = 3; g.stroke(); g.restore();
      },
      sound(a, big) {
        const v = (f, at, d) => { const o = tone(a, 'sawtooth', f, f, at, d, .09, .1), p = tone(a, 'triangle', f, f, at, d, .1, .1); vibrato(a, o, at, d, 5.5, f * .012); vibrato(a, p, at, d, 5.5, f * .012); };
        [[659, .1, .5], [622, .55, .5], [587, 1, .5], [494, 1.45, big ? .7 : 1.3]].forEach((n) => v(...n));
        if (!big) { noise(a, 'highpass', 3000, 2600, 0, 2.8, .05, .7, .4); return; }
        noise(a, 'bandpass', 350, 1500, .3, 2.2, .3, .8, .6);
        [2, 2.25, 2.55, 2.8, 3.15, 3.4, 3.8].forEach((at, i) => { const f = 210 - i * 14; tone(a, 'sine', f, f * 2.3, at, .16, .3); });
        noise(a, 'lowpass', 420, 160, 2, 2.2, .22, .7, .3);
      } },

    { id: 'comfort', emoji: '🤗', label: 'Lohdutus', dur: 2.8, bigDur: 4,
      step(s, t, dt) {
        if (s.big) { if (t > 1.2 && t < s.dur - .7) flow(s, 'tw', 10, dt, () => ({ k: 'img', img: 'twinkle', x: rnd(.08, .92) * s.W, y: rnd(.1, .8) * s.H, s: rnd(6, 13), vr: 2, life: .7 })); return; }
        if (t < .8) flow(s, 'tear', 9, dt, () => { const q = Math.random() < .5 ? -1 : 1; return { k: 'rain', x: s.x + s.u * .62 + q * s.u * .35, y: s.y, vx: q * rnd(30, 80), vy: rnd(-60, -10), g: 600, s: 5, life: .6, c: '#8fd0ff' }; });
        else if (t < s.dur - .8) flow(s, 'h', 9, dt, () => ({ k: 'img', img: 'heart', x: s.x + rnd(-1.6, 1.6) * s.u, y: s.y - s.u * .3, vx: rnd(-25, 25), vy: -rnd(60, 120), s: rnd(.16, .3) * s.u, r: rnd(-.3, .3), life: 1.2 }));
      },
      back(g, s, t) {
        const out = 1 - prog(t, s.dur - .5, s.dur);
        if (!s.big) { const k = prog(t, .5, 1.3) * out; if (k) { g.save(); g.globalAlpha = k * .8; rays(g, s.x, s.y, s.u * 2.8, t * .3, 'rgba(255,176,120,A)', 14); g.restore(); } return; }
        /* Iso: aurinko nousee sateenkaaren alle. */
        const up = smooth(prog(t, 0, 1.2)), y = s.H * (1.2 - .52 * up), r = s.u * .8;
        dim(g, s, `rgba(70,130,200,${.35 * up * out})`);
        g.save(); g.globalAlpha = out; rays(g, s.x, y, s.W * .7, t * .3, 'rgba(255,226,120,A)', 16); g.restore();
        const k = smooth(prog(t, .5, 1.7)); if (k) { g.save(); rainbow(g, s, k, out); g.restore(); }
        g.save(); g.globalAlpha = out; g.translate(s.x, y); g.rotate(t * .5);
        g.fillStyle = '#ffb52e'; g.beginPath(); for (let i = 0; i < 28; i++) { const q = r * (i % 2 ? 1.08 : 1.42); g.lineTo(Math.cos(i * TAU / 28) * q, Math.sin(i * TAU / 28) * q); } g.closePath(); g.fill();
        const c = g.createRadialGradient(0, 0, r * .1, 0, 0, r); c.addColorStop(0, '#fff6c0'); c.addColorStop(1, '#ffcf3f'); g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.restore();
      },
      front(g, s, t) {
        if (s.big) return;
        const u = s.u, k = smooth(prog(t, .3, .8)), c = smooth(prog(t, .8, 1.3)), sway = Math.sin(t * 4) * .07 * k;
        popFace(g, s, t, { skin: mixSkin(SKIN.blue, SKIN.yellow, c), eyes: c > .5 ? 'happy' : 'closed', brow: c > .5 ? undefined : -.8, mouth: c > .5 ? 'smile' : 'cry', open: .7, blush: c > .5 }, { x: u * .62, y: u * .1, sx: .85, sy: .85, r: .14 * k + sway });
        popFace(g, s, t, { eyes: 'happy', mouth: 'smile', blush: true }, { x: -u * (.62 + 1.9 * (1 - k)), y: -u * .05, r: .2 * k + sway });
        if (k > .8 && t < s.dur - .3) { g.fillStyle = '#ffd24a'; g.strokeStyle = '#b87812'; g.lineWidth = u * .045; g.beginPath(); g.ellipse(s.x + u * .95, s.y + u * .5, u * .24, u * .17, 0, 0, TAU); g.fill(); g.stroke(); }
      },
      sound(a, big) {
        if (!big) {
          [392, 494].forEach((f) => { const o = tone(a, 'triangle', f * 1.12, f, .4, 1.1, .13, .12); vibrato(a, o, .4, 1.1, 5, f * .008); });
          [784, 988].forEach((f, i) => tone(a, 'sine', f, f, 1.3 + i * .18, .8, .11)); return;
        }
        [[523, .1], [659, .4], [784, .7], [988, 1], [1047, 1.3], [1319, 1.6], [1568, 1.95]].forEach(([f, at]) => { tone(a, 'sine', f, f, at, 1, .15); tone(a, 'sine', f * 3, f * 3, at, .2, .03); });
        [[262, .1], [392, 1.3]].forEach(([f, at]) => tone(a, 'triangle', f, f, at, 1.3, .12));
      } },

    { id: 'displeased', emoji: '😒', label: 'Tyytymätön', dur: 2.6, bigDur: 4.4,
      step(s, t, dt) {
        const jet = (o) => { const q = Math.random() < .5 ? -1 : 1; return Object.assign(smokePuff(s.x + q * s.u * .98, s.y - s.u * .05, { img: 'steam', vx: q * rnd(2.2, 3.4) * s.u, vy: rnd(-40, 10), d: 2.4, s: s.u * .14, grow: s.u * .55, life: .8, a: .8 }), o); };
        if (!s.big && ((t > .95 && t < 1.25) || (t > 1.6 && t < 1.95))) flow(s, 'j', 80, dt, () => jet());
        if (s.big) {
          if (t > .8 && t < 3.6) flow(s, 'j', 20 + 60 * prog(t, .8, 2.4), dt, () => jet());
          once(s, 'top', t, 2.45, () => { shake(.35); burst(s, 40, () => { const a = rnd(-2.2, -.94); return { k: 'spark', x: s.x, y: s.y - s.u * .9, vx: Math.cos(a) * rnd(2, 6) * s.u, vy: Math.sin(a) * rnd(3, 7) * s.u, g: 560, d: .6, s: rnd(2.5, 5), life: rnd(.8, 1.4), c: pick(['#ff6a2a', '#ffb03a', '#ffe27a']) }; }); });
          if (t > 2.45 && t < 3.7) flow(s, 'sm', 26, dt, () => smokePuff(s.x, s.y - s.u, { back: true, s: s.u * .4, vy: -rnd(1.4, 2.6) * s.u, grow: s.u * .7 }));
        }
      },
      front(g, s, t) {
        const heat = s.big ? prog(t, .5, 2.4) : 0, boil = t > 2.45 && s.big, j = still() ? 0 : heat * s.u * .05;
        const a = -Math.PI / 2 + smooth(prog(t, .35, .95)) * TAU, rolling = t > .35 && t < .95;
        popFace(g, s, t, { skin: mixSkin(SKIN.green, SKIN.red, heat), eyes: boil ? 'tight' : heat > .4 ? 'dot' : rolling ? 'roll' : 'half', look: rolling ? [Math.cos(a), Math.sin(a)] : [.9, .1], brow: heat > .4 ? 1 : .15, mouth: heat > .4 ? 'teeth' : 'flat' }, { x: rnd(-j, j), y: rnd(-j, j), sx: 1 + heat * .1 * Math.sin(t * 22), sy: 1 - heat * .06 * Math.sin(t * 22) });
        if (s.big && t < s.dur - .3) {
          const up = boil ? s.u * (1.05 + 3.2 * Math.sin(Math.min(1, (t - 2.45) / 1.5) * Math.PI)) : s.u * (.93 + heat * .07 * Math.abs(Math.sin(t * 24))), k = prog(t, .15, .4);
          g.save(); g.globalAlpha = k; g.translate(s.x, s.y - up); g.rotate(boil ? (t - 2.45) * 4.2 * (t < 3.95 ? 1 : 0) : 0);
          g.fillStyle = '#b9c4cf'; g.strokeStyle = '#5c6772'; g.lineWidth = s.u * .05; g.beginPath(); g.ellipse(0, 0, s.u * .55, s.u * .16, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#33291f'; g.beginPath(); g.arc(0, -s.u * .2, s.u * .11, 0, TAU); g.fill(); g.restore();
        }
      },
      sound(a, big) {
        const huff = (at) => { tone(a, 'sawtooth', 130, 78, at, .38, .16, .04); noise(a, 'bandpass', 900, 350, at, .4, .28, .8, .05); };
        if (!big) { tone(a, 'sawtooth', 105, 92, .3, .55, .12, .1); huff(.95); huff(1.6); return; }
        tone(a, 'sawtooth', 90, 180, .2, 2.2, .12, .4); noise(a, 'lowpass', 300, 1100, .4, 2, .2, 3, .5);
        const w = tone(a, 'sine', 900, 2500, .9, 1.55, .12, .8); vibrato(a, w, .9, 1.55, 16, 40);
        boom(a, 2.45, .6); noise(a, 'highpass', 2200, 1400, 2.5, 1.3, .16); tone(a, 'triangle', 1500, 1400, 3.95, .35, .14); tone(a, 'triangle', 1100, 1050, 4.1, .3, .1);
      } },

    { id: 'happy', emoji: '😊', label: 'Onnellinen', dur: 2.8, bigDur: 4.6,
      step(s, t, dt) {
        const end = t < s.dur - .9;
        if (end) flow(s, 'h', s.big ? 24 : 13, dt, () => ({ k: 'img', img: 'heart', x: rnd(.05, .95) * s.W, y: s.H + 10, vx: rnd(-25, 25), vy: -rnd(.35, .65) * s.H, s: rnd(.16, .34) * s.u, r: rnd(-.3, .3), life: 1.9 }));
        if (end) flow(s, 'b', 11, dt, () => ({ k: 'img', img: 'bubble', back: true, x: rnd(0, 1) * s.W, y: s.H + 10, vx: rnd(-20, 20), vy: -rnd(.25, .5) * s.H, s: rnd(.15, .42) * s.u, life: 2.1 }));
        if (s.big) [.9, 2.3].forEach((at, i) => once(s, 'burst' + i, t, at, () => burst(s, 34, (k) => ({ k: 'img', img: 'heart', x: s.x, y: s.y, vx: Math.cos(k * TAU) * s.u * 5, vy: Math.sin(k * TAU) * s.u * 5, d: 1.6, s: rnd(.18, .32) * s.u, life: 1.4 }))));
      },
      back(g, s, t) {
        const k = outBack(prog(t, 0, .5)) * (1 - prog(t, s.dur - .4, s.dur)); if (k <= 0) return;
        rays(g, s.x, s.y, (s.big ? Math.max(s.W, s.H) * .75 : s.u * 3) * k, t * .5, 'rgba(255,214,90,A)', 14);
        g.save(); g.translate(s.x, s.y); g.rotate(t * .7); g.fillStyle = '#ffb52e'; g.beginPath();
        for (let i = 0; i < 28; i++) { const q = s.u * k * (i % 2 ? 1.05 : 1.42); g.lineTo(Math.cos(i * TAU / 28) * q, Math.sin(i * TAU / 28) * q); } g.closePath(); g.fill(); g.restore();
      },
      front(g, s, t) {
        popFace(g, s, t, { eyes: 'happy', blush: true, mouth: s.big ? 'grin' : 'smile', open: .7 }, { r: Math.sin(t * 5) * .1, y: Math.sin(t * 5) * s.u * .05 });
        if (!s.big) return;
        const n = 5, r = Math.min(s.u * .42, s.W / 13);
        for (let i = 0; i < n; i++) { const k = outBack(prog(t, .3 + i * .1, .6 + i * .1)) * (1 - prog(t, s.dur - .5, s.dur - .1)); if (k <= .01) continue; g.save(); g.translate(s.W * (i + .5) / n, s.H * .84 - Math.abs(Math.sin(t * 5 + i * .7)) * r * 1.3); g.rotate(Math.sin(t * 5 + i * .7) * .3); g.scale(k, k); face(g, r, { skin: [SKIN.yellow, ['#ffd9ec', '#ff9ccb', '#d8609a'], ['#d8ffe0', '#8fe3a3', '#4fae67']][i % 3], eyes: 'happy', mouth: 'grin', blush: true, open: .7 }); g.restore(); }
      },
      sound(a, big) {
        [523, 659, 784, 1047, 1319].forEach((f, i) => tone(a, 'sine', f, f, i * .08, .7, .13));
        [.7, 1.1, 1.5].forEach((at) => tone(a, 'sine', 500, 1300, at, .09, .08));
        if (big) [523, 659, 784, 659, 698, 880, 1047, 880, 784, 988, 1175, 1568].forEach((f, i) => { tone(a, 'triangle', f, f, .8 + i * .17, .3, .13); if (i % 2 === 0) tone(a, 'sine', f / 4, f / 4, .8 + i * .17, .22, .16); });
      } },

    { id: 'laugh', emoji: '😂', label: 'Nauru', dur: 2.8, bigDur: 4.6,
      step(s, t, dt) {
        if (!s.big) { flow(s, 't', 14, dt, () => { const q = Math.random() < .5 ? -1 : 1, x = this.x(s, t); return { k: 'rain', x: x + q * s.u * .7, y: s.y, vx: q * rnd(90, 190), vy: -rnd(60, 170), g: 720, s: 6, life: .7, c: '#8fd0ff' }; });
          if (t < 2.1) flow(s, 'ha', 7, dt, () => ({ k: 'text', txt: 'HA', x: this.x(s, t) + rnd(-1, 1) * s.u, y: s.y - s.u, vx: rnd(-60, 60), vy: rnd(-110, -60), s: rnd(.3, .55) * s.u, r: rnd(-.4, .4), life: .9, c: pick(PARTY) })); return; }
        if (t < 1.9) { flow(s, 'ha', 13, dt, () => { const a = rnd(0, TAU); return { k: 'text', txt: 'HA', x: s.x + Math.cos(a) * s.u, y: s.y + Math.sin(a) * s.u, vx: Math.cos(a) * 130, vy: Math.sin(a) * 110 - 30, s: rnd(.3, .6) * s.u, r: rnd(-.4, .4), life: .9, c: pick(PARTY) }; }); flow(s, 'sm', 24, dt, () => smokePuff(s.x + rnd(-1, 1) * s.u * 1.1, s.y + s.u * rnd(-.2, .8), { back: true, s: s.u * .4, grow: s.u * .5 })); }
        once(s, 'bang', t, 2, () => { shake(.4); burst(s, 22, (k) => smokePuff(s.x, s.y, { vx: Math.cos(k * TAU) * s.u * 4, vy: Math.sin(k * TAU) * s.u * 4, d: 2.6, s: s.u * .55, grow: s.u * .5, life: 1 })); burst(s, 130, () => { const p = confetti(s, s.x, s.y, s.H * 1.25); p.vx = rnd(-1, 1) * s.W * 1.1; return p; }); emit(s, { k: 'img', img: 'glow', x: s.x, y: s.y, s: s.u * 2, grow: s.u * 7, life: .35, glow: true }); });
      },
      x(s, t) { return s.x + Math.sin(prog(t, .5, s.dur - .5) * TAU) * Math.min(s.W * .32, s.u * 3.2); },
      front(g, s, t) {
        const f = { eyes: 'tight', mouth: 'grin', blush: true, open: .75 + .3 * Math.sin(t * 24) };
        if (!s.big) { const x = this.x(s, t) - s.x; popFace(g, s, t, f, { x, r: x / s.u, y: -Math.abs(Math.sin(t * 12)) * s.u * .08 }); return; }
        if (t < 2) { const q = 1 + .45 * smooth(prog(t, .5, 2)); popFace(g, s, t, Object.assign(f, { skin: mixSkin(SKIN.yellow, SKIN.red, prog(t, .6, 2) * .7) }), { sx: q + .06 * Math.sin(t * 24), sy: q - .06 * Math.sin(t * 24), r: Math.sin(t * 24) * .06 }); return; }
        const r = s.u * .55;
        for (let i = 0; i < 4; i++) { const k = prog(t, 2.05, 2.75), out = 1 - prog(t, s.dur - .4, s.dur), dir = i % 2 ? 1 : -1, x = s.x + dir * (k * s.W * (i < 2 ? .16 : .34)) + Math.sin(t * 5 + i) * r * .3, y = s.y + (s.H * .8 - s.y) * k ** 1.6 - Math.sin(k * Math.PI) * s.H * .2 - Math.abs(Math.sin(t * 7 + i)) * r * .5; g.save(); g.translate(x, y); g.rotate(dir * k * TAU + Math.sin(t * 9 + i) * .25); g.scale(out, out); face(g, r, f); g.restore(); }
      },
      sound(a, big) {
        const seq = big ? [0, .15, .3, .45, .7, .84, .98, 1.12, 1.26, 1.4, 1.54, 1.68, 1.82] : [.05, .2, .35, .5, .8, .95, 1.1, 1.25, 1.55, 1.7, 1.85];
        seq.forEach((at, i) => ha(a, at, 330 + (big ? i * 18 : (i % 4) * -22 + 60)));
        if (big) { tone(a, 'sine', 300, 1500, 1.1, .9, .07, .5); boom(a, 2, .6); for (let i = 0; i < 10; i++) noise(a, 'highpass', 5000, 3000, 2.1 + Math.random() * .8, .04, .09); [2.6, 2.74, 2.88, 3.02, 3.16, 3.4, 3.54, 3.68].forEach((at, i) => ha(a, at, 560 - (i % 4) * 30)); }
      } },

    { id: 'shock', emoji: '😱', label: 'Ei voi olla totta!', dur: 2.8, bigDur: 4.2,
      hits: [.12, .62, 1.12],
      step(s, t) {
        this.hits.forEach((at, i) => once(s, 'h' + i, t, at, () => { shake(i === 2 ? .45 : .2); }));
        if (s.big) once(s, 'crack', t, 1.12, () => {
          s.cracks = []; const n = 11;
          for (let i = 0; i < n; i++) { let a = i * TAU / n + rnd(-.15, .15), x = s.x, y = s.y; const pts = [[x, y]]; for (let j = 0; j < 7; j++) { a += rnd(-.35, .35); const l = Math.max(s.W, s.H) * rnd(.07, .13); x += Math.cos(a) * l; y += Math.sin(a) * l; pts.push([x, y]); } s.cracks.push(pts); }
        });
        if (s.big) once(s, 'fall', t, 2.7, () => { shake(.3); s.cracks = null; burst(s, 110, () => ({ k: 'shard', x: rnd(0, s.W), y: rnd(0, s.H * .9), vx: rnd(-70, 70), vy: rnd(-130, 60), g: 900, s: rnd(6, 20), r: rnd(0, TAU), vr: rnd(-6, 6), life: 1.3, a: .8, c: pick(['#dff2ff', '#a9cbe0', '#ffffff', '#86a9c4']) })); });
      },
      back(g, s, t) {
        dim(g, s, `rgba(30,14,60,${.4 * prog(t, 0, .2) * (1 - prog(t, s.dur - .4, s.dur))})`);
        g.save(); this.hits.forEach((at) => { const q = (t - at) / .8; if (q > 0 && q < 1) { g.globalAlpha = 1 - q; g.strokeStyle = '#d9c8ff'; g.lineWidth = s.u * .16 * (1 - q) + 1; g.beginPath(); g.arc(s.x, s.y, s.u + q * Math.max(s.W, s.H) * .55, 0, TAU); g.stroke(); } }); g.restore();
      },
      front(g, s, t) {
        const i = this.hits.filter((at) => t >= at).length, last = i ? t - this.hits[i - 1] : 0, q = 1 + .1 * i + .22 * Math.exp(-last * 9), j = still() ? 0 : s.u * .025;
        popFace(g, s, t, { skin: mixSkin(SKIN.yellow, SKIN.blue, .3 * i), eyes: 'wide', brow: -.7, mouth: 'o', open: .6 + .25 * i }, { sx: q * .96, sy: q * 1.05, x: rnd(-j, j), y: rnd(-j, j) });
        const k = prog(t, .1, .4) * (1 - prog(t, s.dur - .35, s.dur)); if (k) { g.save(); g.translate(s.x, s.y); g.scale(q, q); [-1, 1].forEach((d) => { g.save(); g.scale(d, 1); g.translate(s.u * .86, s.u * .42); g.rotate(-.25); g.globalAlpha = k; g.fillStyle = '#ffd76a'; g.strokeStyle = '#b87812'; g.lineWidth = s.u * .035; for (let f = 0; f < 4; f++) { g.beginPath(); g.roundRect(-s.u * (.26 - f * .13), -s.u * (.42 + (f === 1 || f === 2 ? .08 : 0)), s.u * .13, s.u * .5, s.u * .06); g.fill(); g.stroke(); } g.beginPath(); g.roundRect(-s.u * .27, -s.u * .08, s.u * .54, s.u * .38, s.u * .15); g.fill(); g.stroke(); g.restore(); }); g.restore(); }
        if (s.cracks) { g.save(); const m = prog(t, 1.12, 1.3); [['rgba(10,16,30,.7)', 5], ['rgba(235,248,255,.95)', 2]].forEach(([c, w]) => { g.strokeStyle = c; g.lineWidth = w; s.cracks.forEach((pts, n) => { g.beginPath(); pts.slice(0, 1 + Math.ceil(m * 7)).forEach(([x, y], z) => (z ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); if (n) { const p = s.cracks[n - 1]; [2, 4].forEach((z) => { if (m * 7 >= z) { g.beginPath(); g.moveTo(...p[z]); g.lineTo(...pts[z]); g.stroke(); } }); } }); }); g.restore(); }
      },
      sound(a, big) {
        [[196, .12, .4], [185, .62, .4], [131, 1.12, 1.5]].forEach(([f, at, d]) => { brass(a, f, at, d, .2); brass(a, f * 1.189, at, d, .14); brass(a, f * 1.414, at, d, .14); boom(a, at, .3); });
        if (big) { const crash = (at) => { noise(a, 'highpass', 3500, 5500, at, .6, .3); for (let i = 0; i < 12; i++) tone(a, 'triangle', rnd(2200, 6000), 2000, at + Math.random() * .6, .18, .05); }; crash(1.14); crash(2.7); }
      } },

    { id: 'tense', emoji: '🥁', label: 'Jännittää', dur: 3, bigDur: 4.8,
      step(s, t, dt) {
        const hit = s.big ? 3 : 2.1;
        if (t < hit) flow(s, 'sw', 5, dt, () => ({ k: 'rain', x: s.x + rnd(-.8, .8) * s.u, y: s.y - s.u * .7, vx: rnd(-60, 60), vy: -80, g: 420, s: 4, life: .7, c: '#9fd8ff' }));
        once(s, 'hit', t, hit, () => { shake(.25); if (s.big) { burst(s, 100, () => { const p = confetti(s, s.x, s.y, s.H * 1.2); p.vx = rnd(-1, 1) * s.W; p.c = pick(['#ffd66b', '#fff2c8', '#e0a93d', '#ffb347']); return p; }); [.2, .8].forEach((x) => firework(s, s.W * x, s.H * .3, 34)); } burst(s, 22, (k) => ({ k: 'spark', x: s.x, y: s.y, vx: Math.cos(k * TAU) * s.u * 5, vy: Math.sin(k * TAU) * s.u * 5, d: 2, s: 3, life: .6, c: '#ffe9a8' })); });
      },
      back(g, s, t) {
        const hit = s.big ? 3 : 2.1, k = prog(t, 0, .35) * (1 - prog(t, hit, hit + .45)); if (!k) { if (s.big) rays(g, s.x, s.y, Math.max(s.W, s.H) * .7 * (1 - prog(t, s.dur - .4, s.dur)), t * .6, 'rgba(255,214,90,A)', 14); return; }
        /* Pimennys, jossa valokeila on aukkona. */
        const sw = 1 - smooth(prog(t, .4, 1.3)), r = s.u * 1.75, spots = s.big ? [-1, 1] : [1];
        g.save(); g.fillStyle = `rgba(0,0,0,${.62 * k})`; g.beginPath(); g.rect(0, 0, s.W, s.H); g.arc(s.x, s.y, r, 0, TAU, true); g.fill(); g.restore();
        spots.forEach((d) => { const x = s.x + d * sw * s.W * .35; g.save(); const l = g.createLinearGradient(0, 0, 0, s.y + r); l.addColorStop(0, `rgba(255,248,214,${.5 * k})`); l.addColorStop(1, `rgba(255,248,214,${.1 * k})`); g.fillStyle = l; g.beginPath(); g.moveTo(s.x + d * s.W * (s.big ? .4 : .22), -10); g.lineTo(x - r, s.y + r * .2); g.arc(x, s.y, r, Math.PI, 0, true); g.closePath(); g.fill(); g.restore(); });
      },
      front(g, s, t) {
        const hit = s.big ? 3 : 2.1, on = t < hit, u = s.u, j = still() || !on ? 0 : u * .02 * (1 + 2 * prog(t, 0, hit));
        popFace(g, s, t, on ? { eyes: 'wide', look: [Math.sin(t * 7), .2], mouth: 'teeth', brow: -.6 } : { eyes: 'happy', mouth: 'grin' }, { x: rnd(-j, j), y: -u * .25 + rnd(-j, j) });
        const k = outBack(prog(t, .1, .4)) * (1 - prog(t, s.dur - .3, s.dur)); if (k <= .01) return;
        g.save(); g.translate(s.x, s.y + u * .85); g.scale(k, k);
        g.fillStyle = '#c0392b'; g.beginPath(); g.moveTo(-u * .72, 0); g.lineTo(-u * .72, u * .5); g.ellipse(0, u * .5, u * .72, u * .2, 0, Math.PI, 0, true); g.lineTo(u * .72, 0); g.fill();
        g.strokeStyle = '#ffd66b'; g.lineWidth = u * .05; g.beginPath(); for (let i = 0; i <= 8; i++) g.lineTo(-u * .7 + i * u * .175, i % 2 ? u * .6 : u * .12); g.stroke();
        g.fillStyle = '#fbf3df'; g.strokeStyle = '#ffd66b'; g.lineWidth = u * .07; g.beginPath(); g.ellipse(0, 0, u * .74, u * .21, 0, 0, TAU); g.fill(); g.stroke();
        [-1, 1].forEach((d) => { const h = on ? Math.abs(Math.sin(t * 26 + (d > 0 ? Math.PI / 2 : 0))) : .9; g.save(); g.translate(d * u * 1.02, -u * .3); g.rotate(-d * (1.05 - h * .5)); g.strokeStyle = '#e8c894'; g.lineCap = 'round'; g.lineWidth = u * .09; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, u * .77); g.stroke(); g.fillStyle = '#f7e2ba'; g.beginPath(); g.arc(0, u * .78, u * .08, 0, TAU); g.fill(); g.restore(); });
        g.restore();
      },
      sound(a, big) {
        const hit = big ? 3 : 2.1; roll(a, .1, hit - .06); cymbal(a, hit, .4); boom(a, hit, .4);
        if (big) [[392, 0], [523, .02], [659, .04], [784, .06]].forEach(([f, d]) => brass(a, f, hit + d, 1.4, .13));
      } },

    { id: 'hurry', emoji: '🐌', label: 'Heitä jo!', dur: 3, bigDur: 4.4,
      pos(s, t) { const slow = -s.u * 1.4 + (s.W * (s.big ? .42 : .75) + s.u * 1.4) * prog(t, 0, s.big ? 2.2 : s.dur); return s.big && t > 2.2 ? slow + (s.W + s.u * 3) * prog(t, 2.2, 3) ** 2 * 1.2 : slow; },
      step(s, t, dt) {
        const x = this.pos(s, t), y = s.H * .84;
        if (s.big && t > 1.5 && x < s.W + s.u * 2) {
          flow(s, 'fl', 70 * prog(t, 1.5, 2.3), dt, () => ({ k: 'spark', x: x - s.u * 1.15, y: y - s.u * .3 + rnd(-6, 6), vx: -rnd(2, 5) * s.u, vy: rnd(-40, 40), d: 2, s: rnd(3, 6), life: .35, c: pick(['#ff7a2a', '#ffc13a', '#fff0a0']) }));
          flow(s, 'sm', 48, dt, () => smokePuff(x - s.u * 1.4, y - s.u * .1, { img: Math.random() < .6 ? 'steam' : 'smoke', vx: -rnd(40, 130), vy: rnd(-40, 10), s: s.u * .28, grow: s.u * .6, life: 1.2 }));
          once(s, 'go', t, 2.2, () => shake(.35));
        }
      },
      front(g, s, t) {
        const u = s.u, ring = s.big ? t > 1.1 : t > 1.9, k = outBack(prog(t, .05, .35)) * (1 - prog(t, s.dur - .3, s.dur));
        if (k > .01) { g.save(); g.translate(s.x, s.y - u * .1); g.scale(k, k); clock(g, u * .72, t, ring && !still()); if (ring) { g.strokeStyle = '#ffd66b'; g.lineWidth = u * .07; g.lineCap = 'round'; [-1, 1].forEach((d) => [1.15, 1.4].forEach((r, i) => { g.globalAlpha = Math.floor(t * 10 + i) % 2 ? .95 : .3; g.beginPath(); const c = d > 0 ? 0 : Math.PI; g.arc(0, -u * .1, u * r, c - .45, c + .45); g.stroke(); })); } g.restore(); }
        const x = this.pos(s, t), y = s.H * .84, fast = s.big && t > 2.2;
        if (x > s.W + u * 2) return;
        g.save(); g.globalAlpha = 1 - prog(t, s.dur - .3, s.dur); g.fillStyle = 'rgba(200,220,150,.28)'; if (!fast) { g.beginPath(); g.ellipse(x - u, y + u * .45, u * 1.4, u * .06, 0, 0, TAU); g.fill(); }
        g.translate(x, y); if (fast) g.rotate(-.12);
        if (s.big && t > .9) { const q = outBack(prog(t, .9, 1.2)); g.save(); g.translate(-u * .35, -u * .32); g.scale(q, q); g.fillStyle = '#dfe6ee'; g.strokeStyle = '#6d7884'; g.lineWidth = u * .04; g.beginPath(); g.roundRect(-u * .75, -u * .55, u * 1.15, u * .36, u * .12); g.fill(); g.stroke(); g.fillStyle = '#d9483b'; g.beginPath(); g.moveTo(u * .4, -u * .55); g.quadraticCurveTo(u * .85, -u * .4, u * .4, -u * .19); g.fill(); g.beginPath(); g.moveTo(-u * .72, -u * .55); g.lineTo(-u * .95, -u * .8); g.lineTo(-u * .35, -u * .55); g.fill(); g.restore(); }
        snail(g, u * .78, fast ? 0 : t); g.restore();
      },
      sound(a, big) {
        const end = big ? 1.1 : 1.9;
        for (let t = 0, i = 0; t < end; t += .25, i++) { tone(a, 'square', i % 2 ? 1500 : 2000, 900, t, .03, .13); noise(a, 'bandpass', 3500, 2500, t, .025, .14, 2); }
        const horn = (at, d) => { brass(a, 349, at, d, .22); brass(a, 440, at, d, .18); };
        if (!big) { horn(1.95, .16); horn(2.2, .5); return; }
        for (let t = 1.1; t < 2.1; t += .055) tone(a, 'square', 1850, 1850, t, .035, .1);
        horn(1.5, .14); horn(1.75, .14); noise(a, 'lowpass', 300, 2600, 1.6, .75, .3, .8, .5); boom(a, 2.2, .5); noise(a, 'bandpass', 2600, 350, 2.2, 1.3, .4, .8); tone(a, 'sawtooth', 200, 900, 2.2, .7, .08); horn(3.2, .7);
      } },

    { id: 'boast', emoji: '😎', label: 'Leveily', dur: 2.8, bigDur: 4.6,
      step(s, t, dt) {
        if (t > .85 && t < s.dur - .6) flow(s, 'tw', s.big ? 14 : 11, dt, () => { const a = rnd(0, TAU), d = rnd(1.1, s.big ? 3 : 2); return { k: 'img', img: 'twinkle', x: s.x + Math.cos(a) * s.u * d, y: s.y + Math.sin(a) * s.u * d * .8, s: rnd(.12, .3) * s.u, vr: 2, life: .6 }; });
        once(s, 'on', t, .8, () => { shake(.12); burst(s, 16, (k) => ({ k: 'spark', x: s.x, y: s.y - s.u * .15, vx: (k < .5 ? -1 : 1) * rnd(2, 5) * s.u, vy: rnd(-90, 50), d: 2.5, s: 3, life: .5, c: '#fff2c8' })); });
        if (s.big) [[1.1, 1.75], [2, 2.65], [2.9, 3.7]].forEach(([a, b]) => { if (t > a && t < b) flow(s, 'fire', 150, dt, () => { const l = Math.random() < .5; return { k: 'img', img: 'glow', glow: true, x: s.W * (l ? .1 : .9) + rnd(-8, 8), y: s.H, vx: rnd(-28, 28), vy: -rnd(.75, 1.25) * s.H, d: .8, s: rnd(.25, .5) * s.u, grow: -s.u * .22, life: rnd(.5, .85), a: .8 }; }); });
      },
      back(g, s, t) { const k = prog(t, .8, 1) * (1 - prog(t, s.dur - .4, s.dur)); if (!k) return; if (s.big) dim(g, s, `rgba(16,6,30,${.45 * k})`); g.save(); g.globalAlpha = k; rays(g, s.x, s.y, s.big ? Math.max(s.W, s.H) * .75 : s.u * 2.8, t * .7, s.big ? 'rgba(255,120,220,A)' : 'rgba(255,214,90,A)', 12); if (s.big) rays(g, s.x, s.y, Math.max(s.W, s.H) * .75, -t * .5, 'rgba(90,200,255,A)', 9); g.restore(); },
      front(g, s, t) { const on = t > .8; popFace(g, s, t, { eyes: 'dot', mouth: 'smirk', shades: smooth(prog(t, .3, .8)) }, { r: on ? Math.sin((t - .8) * 7) * (s.big ? .16 : .07) : 0, y: on ? Math.abs(Math.sin((t - .8) * 7)) * s.u * .1 : 0 }); },
      sound(a, big) {
        tone(a, 'sine', 1400, 500, .3, .5, .06); noise(a, 'highpass', 4000, 3000, .8, .05, .2);
        const riff = big ? [[110, .85, .2], [110, 1.1, .1], [131, 1.25, .2], [147, 1.5, .35], [110, 2, .2], [110, 2.2, .1], [131, 2.35, .2], [165, 2.55, .18], [147, 2.75, .2], [110, 3, 1.4]] : [[110, .85, .18], [131, 1.08, .18], [147, 1.3, .22], [110, 1.6, 1]];
        riff.forEach(([f, at, d]) => guitar(a, f, at, d, .13));
        if (big) { for (let i = 0; i < 9; i++) { const at = .85 + i * .27; if (i % 2) noise(a, 'highpass', 1800, 1200, at, .14, .22); else tone(a, 'sine', 130, 45, at, .18, .45); } [1.1, 2, 2.9].forEach((at) => noise(a, 'lowpass', 1500, 500, at, .6, .2, .7, .06)); cymbal(a, 3, .28); }
      } },

    { id: 'thanks', emoji: '🙏', label: 'Kiitos', dur: 2.8, bigDur: 4.4,
      step(s, t, dt) {
        once(s, 'txt', t, s.big ? 1.5 : .9, () => emit(s, { k: 'text', txt: 'KIITOS!', x: s.x, y: s.y - s.u * (s.big ? 1.55 : 1.45), vy: -8, s: s.u * .6, life: s.big ? 2.4 : 1.6, c: '#ffd66b' }));
        if (!s.big && t > .9 && t < 2) flow(s, 'h', 9, dt, () => ({ k: 'img', img: 'heart', x: s.x + rnd(-1.5, 1.5) * s.u, y: s.y + s.u * .5, vx: rnd(-20, 20), vy: -rnd(60, 110), s: rnd(.15, .26) * s.u, life: 1 }));
        if (s.big && t > 1.3 && t < s.dur - .9) flow(s, 'pet', 26, dt, () => ({ k: 'confetti', back: true, x: rnd(0, s.W), y: -8, vx: rnd(-30, 30), vy: rnd(70, 130), g: 30, s: rnd(9, 15), r: rnd(0, TAU), vr: rnd(-3, 3), life: 1.8, c: pick(['#ff9ad1', '#ffc4e2', '#fff2c8', '#ff7aa8']) }));
      },
      back(g, s, t) {
        const k = prog(t, .7, 1.1) * (1 - prog(t, s.dur - .4, s.dur)); if (!k) return;
        g.save(); g.globalAlpha = k * .8; rays(g, s.x, s.y, s.big ? s.W * .7 : s.u * 2.6, t * .35, 'rgba(255,214,90,A)', 14); g.restore();
      },
      front(g, s, t) {
        const u = s.u, bow = Math.sin(prog(t, .35, 1) * Math.PI);
        popFace(g, s, t, { eyes: 'happy', mouth: s.big && t > 1.2 ? 'grin' : 'smile', open: .6, blush: true }, { y: bow * u * .35, r: bow * .32, sy: 1 - bow * .1 });
        if (!s.big) return;
        const k = outBack(prog(t, 1.1, 1.5)) * (1 - prog(t, s.dur - .3, s.dur)); if (k <= .01) return;
        const flower = (x, y, r, c) => {
          g.save(); g.translate(x, y); g.rotate(Math.sin(t * 3 + x) * .12); g.fillStyle = c; g.strokeStyle = 'rgba(80,20,50,.35)'; g.lineWidth = u * .025;
          for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * TAU / 6); g.beginPath(); g.ellipse(0, -r * .62, r * .36, r * .5, 0, 0, TAU); g.fill(); g.stroke(); g.restore(); }
          g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(0, 0, r * .34, 0, TAU); g.fill(); g.restore();
        };
        g.save(); g.translate(s.x, s.y + u * 1.3); g.scale(k, k);
        g.strokeStyle = '#2f9e4c'; g.lineWidth = u * .08; g.lineCap = 'round';
        [-.6, -.3, 0, .3, .6].forEach((x) => { g.beginPath(); g.moveTo(0, u * .7); g.lineTo(x * u, -u * .1); g.stroke(); });
        g.fillStyle = '#fbf3df'; g.strokeStyle = '#d8b98a'; g.lineWidth = u * .04; g.beginPath(); g.moveTo(-u * .55, u * .12); g.lineTo(u * .55, u * .12); g.lineTo(u * .14, u * .9); g.lineTo(-u * .14, u * .9); g.closePath(); g.fill(); g.stroke();
        [[-.62, -.12, '#ff6b9d'], [.62, -.12, '#c79bff'], [-.32, -.3, '#fff'], [.32, -.3, '#ff9d3d'], [0, -.12, '#ff5a5a']].forEach(([x, y, c]) => flower(x * u, y * u, u * .34, c));
        g.restore();
      },
      sound(a, big) {
        [[659, .35], [988, .75]].forEach(([f, at]) => { tone(a, 'triangle', f, f, at, .7, .16); tone(a, 'sine', f * 2, f * 2, at, .4, .05); });
        if (big) [523, 659, 784, 1047, 1319].forEach((f, i) => { tone(a, 'triangle', f, f, 1.4 + i * .13, .9, .13); tone(a, 'sine', f * 2, f * 2, 1.4 + i * .13, .4, .04); });
      } },
  ];
  const byId = {};
  EMOTES.forEach((e) => { byId[e.id] = e; });

  /* ---------- Kerros ja ajosilmukka ---------- */
  let opts = null, root = null, canvas = null, G = null, raf = 0, lastT = 0;
  const cfg = { enabled: true, animations: true, sounds: true };
  let available = false, soundNodes = [];

  /* Tärähdys heiluttaa vain oman efektinsä korttia. */
  let current = null;
  function shake(sec) { if (current && !reduced()) current.jolt = sec; }

  function fit() {
    const w = root.clientWidth, h = root.clientHeight, d = Math.min(2, window.devicePixelRatio || 1);
    const pw = Math.round(w * d), ph = Math.round(h * d);
    if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
    G.setTransform(d, 0, 0, d, 0, 0);
    return [w, h];
  }
  /* Kortin paikka pöydän reunalla. Paikat 0–3 ovat vasen ja oikea reuna
     (ylä- ja alarivi), 4 ylhäällä ja 5 alhaalla keskellä; dx, dy on suunta,
     josta kortti liukuu esiin. Ylälaidan napit ja alalaidan pikavalinnat
     jäävät vapaiksi. */
  function place(slot, W, H) {
    const top = Math.min(118, H * .32), row = Math.min(190, (H - 44 - top) / 2);
    const h = Math.max(40, row - TAG_H - 6), w = Math.min(W * .31, h * 1.4);
    const low = slot === 2 || slot === 3 || slot === 5;
    const y = slot === 4 ? 46 : top + (low ? row : 0);
    if (slot > 3) return { x: (W - w) / 2, y, w, h, dx: 0, dy: slot === 4 ? -1 : 1 };
    return slot % 2 ? { x: W - w - 6, y, w, h, dx: 1, dy: 0 } : { x: 6, y, w, h, dx: -1, dy: 0 };
  }
  /* Efekti piirretään VIEW_H korkeaan näkymään, joka skaalataan korttiin. */
  function layout(s, W, H) {
    s.card = place(s.slot, W, H);
    s.H = VIEW_H; s.W = VIEW_H * s.card.w / s.card.h;
    s.u = VIEW_H * (s.big ? .19 : .21); s.x = s.W / 2; s.y = VIEW_H * .5;
  }
  /* Lähettäjän nimi pelaajan värillä kortin alla. */
  function tag(g, s) {
    const c = s.card, px = 13, room = c.w - 26;
    g.textBaseline = 'middle'; g.font = `700 ${px}px system-ui, sans-serif`;
    let name = s.name;
    while (name.length > 1 && g.measureText(name).width > room) name = name.replace(/…$/, '').slice(0, -1) + '…';
    const w = g.measureText(name).width + 44;
    const x = c.dx < 0 ? c.x : c.dx > 0 ? c.x + c.w - w : c.x + (c.w - w) / 2, y = c.y + c.h + 3 + TAG_H / 2;
    g.fillStyle = 'rgba(16,11,7,.9)'; g.strokeStyle = s.color; g.lineWidth = 2;
    g.beginPath(); g.roundRect(x, y - TAG_H / 2, w, TAG_H, TAG_H / 2); g.fill(); g.stroke();
    g.fillStyle = '#efe6d4'; g.fillText(s.def.emoji, x + 8, y); g.fillText(name, x + 32, y);
  }
  function drawScene(g, s, dt) {
    const c = s.card, age = s.t / s.rate, move = reduced() ? 1 : smooth(prog(age, 0, .16));
    g.save();
    g.globalAlpha = move * (1 - prog(age, s.life - .25, s.life));
    g.translate(c.dx * (1 - move) * c.w, c.dy * (1 - move) * c.h);
    tag(g, s);
    if (!s.quiet && s.t < s.dur) {
      if (s.jolt > 0) { s.jolt -= dt; g.translate(rnd(-2, 2), rnd(-2, 2)); }
      g.beginPath(); g.roundRect(c.x, c.y, c.w, c.h, 12);
      g.fillStyle = `rgba(16,11,7,${.6 * (1 - prog(s.t, s.dur - .3, s.dur))})`; g.fill(); g.clip();
      g.translate(c.x, c.y); g.scale(c.h / VIEW_H, c.h / VIEW_H);
      current = s; s.def.step(s, s.t, dt * s.rate); current = null;
      stepParts(s, dt * s.rate);
      if (s.def.back) { g.save(); s.def.back(g, s, s.t); g.restore(); }
      drawParts(g, s, 'back');
      g.save(); s.def.front(g, s, s.t); g.restore();
      drawParts(g, s, 'front');
    }
    g.restore();
  }
  /* Taustavälilehdellä ruutuja ei piirretä, joten vanhentunut efekti
     tunnistetaan myös kellosta. */
  function dropFinished() {
    const now = performance.now();
    scenes = scenes.filter((s) => s.t < s.life * s.rate && now - s.born < s.life * 1500);
  }
  function frame(now) {
    raf = 0;
    const dt = Math.min(.05, (now - lastT) / 1000 || .016); lastT = now;
    const [W, H] = fit();
    G.clearRect(0, 0, W, H);
    if (!W || !H) { scenes = []; return; }
    scenes.forEach((s) => { s.t += dt; layout(s, W, H); });
    dropFinished();
    scenes.forEach((s) => drawScene(G, s, dt));
    if (scenes.length) raf = requestAnimationFrame(frame);
  }

  /* Ääni soi, kun selain antaa: ennen sivun ensimmäistä kosketusta
     äänikonteksti on pysäytetty, ja silloin ääni jää pois eikä jonoudu. */
  function playSound(s, others) {
    const ctx = opts.audio && opts.audio(); if (!ctx) return;
    const asked = performance.now(), show = s.big ? BIG_S : SHOW_S;
    const start = () => {
      if (performance.now() - asked > 400 || !cfg.enabled || !cfg.sounds) return;
      soundNodes.filter((n) => n.slot === s.slot).forEach(dropSound);
      const out = ctx.createGain(), comp = ctx.createDynamicsCompressor(), t = ctx.currentTime + .02;
      const vol = .5 / Math.sqrt(1 + others);
      out.gain.setValueAtTime(vol, t); out.gain.setValueAtTime(vol, t + show - .3); out.gain.linearRampToValueAtTime(0, t + show);
      out.connect(comp);
      const node = { slot: s.slot, out, comp };
      if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = s.card.dx * .6; comp.connect(p); p.connect(ctx.destination); node.pan = p; } else comp.connect(ctx.destination);
      soundNodes.push(node);
      s.def.sound({ ctx, out, t, rate: s.rate }, s.big);
      setTimeout(() => dropSound(node), show * 1000 + 200);
    };
    if (ctx.state === 'running') start(); else ctx.resume().then(start, () => {});
  }
  function dropSound(n) {
    [n.out, n.comp, n.pan].forEach((x) => x && x.disconnect());
    soundNodes = soundNodes.filter((x) => x !== n);
  }
  function stopSounds() { soundNodes.slice().forEach(dropSound); }
  function stopScenes() { scenes = []; if (G) { fit(); G.clearRect(0, 0, canvas.width, canvas.height); } }

  /* Jonkun emootio ruudulle. msg: { id, big, username, color } palvelimelta;
     slot on lähettäjän oma paikka (0–5). Uusi emootio korvaa samassa
     paikassa olevan. Ilman animaatioita näkyy vain nimilappu hymiöineen. */
  function play(msg, slot) {
    const def = msg && byId[msg.id];
    if (!def || !root || !cfg.enabled || !available || !root.clientWidth || document.hidden) return;
    const big = !!msg.big, name = String(msg.username || ''), color = /^#[0-9a-f]{6}$/i.test(msg.color) ? msg.color : '#ffffff';
    slot = ((slot | 0) % SLOTS + SLOTS) % SLOTS;
    dropFinished();
    scenes = scenes.filter((s) => s.slot !== slot);
    const dur = big ? def.bigDur : def.dur, show = big ? BIG_S : SHOW_S;
    const s = { def, big, name, color, slot, quiet: !cfg.animations, t: 0, born: performance.now(), dur, rate: dur / show, life: show + TAG_S, parts: [], acc: {}, did: {} };
    layout(s, root.clientWidth, root.clientHeight);
    if (cfg.sounds) playSound(s, scenes.length);
    scenes.push(s);
    if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(frame); }
  }

  /* ---------- Nappi ja rivi ---------- */
  let btn = null, panel = null, pending = null, grow = null, coolTimer = 0;
  const ROW_MIN = 30, PANEL_W = 56, GROW_W = 24, GROW_H = 32;
  const isOpen = () => panel.classList.contains('show');
  /* Yksi pystyrivi napin alla, joka saa jatkua säiliön alareunan yli. Matalassa
     ikkunassa napit madaltuvat ROW_MIN asti, ja sen jälkeen rivi vierii. */
  function openPanel() {
    const r = btn.getBoundingClientRect(), top = r.bottom + 6, free = window.innerHeight - top - 8;
    panel.style.top = top + 'px';
    panel.style.right = Math.max(GROW_W / 2 + 2, document.documentElement.clientWidth - (r.left + r.right + PANEL_W) / 2) + 'px';
    panel.style.maxHeight = free + 'px';
    panel.style.setProperty('--row', clamp(Math.floor((free - 32) / EMOTES.length) - 3, ROW_MIN, 40) + 'px');
    panel.classList.add('show'); btn.setAttribute('aria-expanded', 'true');
  }
  function closePanel() {
    clearTimeout(pending && pending.timer); pending = null;
    if (!panel) return;
    disarm();
    panel.classList.remove('show'); btn.setAttribute('aria-expanded', 'false');
  }
  function submit(id, big) {
    closePanel();
    if (opts.send(id, big) === false) return;
    btn.disabled = true; clearTimeout(coolTimer);
    coolTimer = setTimeout(() => { btn.disabled = false; }, COOLDOWN_MS);
  }
  /* Painettu nappi kasvaa rivissä ja työntää muita ylös ja alas. Rivi
     siirtyy puolet kasvusta, joten napin keskikohta pysyy paikallaan;
     vierivässä rivissä siirtyy vieritys. */
  function arm(el) {
    const start = performance.now(), h = el.offsetHeight, w = el.offsetWidth, font = parseFloat(getComputedStyle(el).fontSize);
    const top = parseFloat(panel.style.top), right = parseFloat(panel.style.right), max = parseFloat(panel.style.maxHeight);
    const scrolls = panel.scrollHeight > panel.clientHeight + 1, scroll = panel.scrollTop;
    el.classList.add('armed');
    const step = () => {
      const k = Math.min(1, (performance.now() - start) / GROW_MS), dh = GROW_H * k, dw = GROW_W * k;
      Object.assign(el.style, { flexBasis: h + dh + 'px', width: w + dw + 'px', fontSize: font * (1 + k) + 'px' });
      panel.style.right = right - dw / 2 + 'px';
      if (scrolls) panel.scrollTop = scroll + dh / 2;
      else { panel.style.top = top - dh / 2 + 'px'; panel.style.maxHeight = max + dh + 'px'; }
      if (k < 1) grow.raf = requestAnimationFrame(step);
    };
    grow = { raf: 0, end() {
      cancelAnimationFrame(this.raf);
      Object.assign(el.style, { flexBasis: '', width: '', fontSize: '' });
      Object.assign(panel.style, { top: top + 'px', right: right + 'px', maxHeight: max + 'px' });
      if (scrolls) panel.scrollTop = scroll;
      el.classList.remove('armed');
    } };
    step();
  }
  function disarm() { if (grow) { grow.end(); grow = null; } }
  /* Rivi pysyy auki, kunnes odotus on ohi, jotta toinen napautus osuu
     samaan nappiin. */
  function tap(id, el) {
    if (!byId[id].bigDur) { submit(id, false); return; }
    if (pending && pending.id === id) { submit(id, true); return; }
    if (pending) { clearTimeout(pending.timer); disarm(); }
    arm(el);
    pending = { id, timer: setTimeout(() => submit(id, false), DOUBLE_MS) };
  }

  /* opts: host    säiliö, jonka päälle kerros tulee (position:relative)
           send    (id, big) => false, jos lähetys ei onnistu
           audio   () => AudioContext tai null, kun äänet on mykistetty */
  function mount(o) {
    opts = o;
    root = document.createElement('div'); root.id = 'emoteLayer';
    canvas = document.createElement('canvas'); G = canvas.getContext('2d');
    btn = document.createElement('button'); btn.id = 'emoteBtn'; btn.type = 'button'; btn.title = 'Emootiot'; btn.textContent = '😀';
    btn.setAttribute('aria-expanded', 'false');
    panel = document.createElement('div'); panel.id = 'emotePanel';
    EMOTES.forEach((e) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'emotePick'; b.dataset.id = e.id;
      b.title = e.label + (e.bigDur ? ' — toinen napautus heti perään: iso' : ''); b.setAttribute('aria-label', e.label); b.textContent = e.emoji;
      b.addEventListener('click', () => tap(e.id, b));
      panel.appendChild(b);
    });
    const hint = document.createElement('div'); hint.className = 'emoteHint'; hint.textContent = '2× = iso';
    panel.appendChild(hint);
    btn.addEventListener('click', () => (isOpen() ? closePanel() : openPanel()));
    document.addEventListener('pointerdown', (ev) => { if (isOpen() && !panel.contains(ev.target) && ev.target !== btn) closePanel(); });
    document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && isOpen()) closePanel(); });
    root.append(canvas, btn, panel);
    o.host.appendChild(root);
    apply();
  }
  function apply() {
    if (!root) return;
    const on = cfg.enabled && available;
    root.classList.toggle('off', !on);
    if (!on) { closePanel(); stopScenes(); }
    if (!on || !cfg.sounds) stopSounds();
    if (!cfg.animations) { scenes = []; }
  }
  function configure(c) { Object.assign(cfg, c); apply(); }
  /* Onko emootioita tässä huoneessa (yhden laitteen pelissä ei ole). */
  function setAvailable(v) { if (available !== !!v) { available = !!v; apply(); } }
  /* Kerros koko ikkunan ylle, kun pöydän peittää jokin ikkuna. */
  function setRaised(v) { if (root) root.classList.toggle('raised', !!v); }

  return { mount, configure, setAvailable, setRaised, play, stop: () => { closePanel(); stopScenes(); stopSounds(); }, ids: EMOTES.map((e) => e.id),
    stats: () => ({ scenes: scenes.length, parts: partCount() }) };
})();
