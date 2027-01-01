// The sound of the wind, made as it is heard, so it never comes round again. It is made as in Andy Farnell's Designing Sound: one wavering
// speed of the air drives everything. A wide low body of noise, most of it between 180 and 700 Hz and little over 1400, gets louder and
// higher with the speed; the howl round the corners of the house comes with the strong gusts only; a deep buffeting lies under them.
// A weak wind is another wind and not the strong one turned down: lower, smoother and slower. wind-worklet.js runs it. No DOM.
const TURN = 64; // samples between two settings of the filters
const FOLLOWS = .8, FORGETS = 4; // seconds: how slowly it follows what is asked; without being asked for this long it falls silent
const LOUD = 1.9; // brings the strongest near the loudest that fits

const noise = () => Math.random() * 2 - 1;
/** A state variable filter; `set(hz, narrow)`, then `run(x)` gives its low output and leaves the band in `band`. */
function filter(rate) {
  let low = 0, was = 0, g = 0, k = 1, d = 1;
  return { band: 0, set(hz, narrow) { g = Math.tan(Math.PI * Math.min(hz, rate * .4) / rate); k = 1 / narrow; d = 1 / (1 + g * (g + k)); },
    run(x) { const v = d * (g * (x - low) + was), l = low + g * v; was = 2 * v - was; low = 2 * l - low; this.band = v * k; return l; } };
}
/** Wavers about 0, mostly within -1..1, no quicker than hz, which may change. dt: seconds from one call to the next. */
function waver(dt) { let u = 0, v = 0; return (hz) => { const a = 1 - Math.exp(-2 * Math.PI * hz * dt); u += a * (noise() - u); v += a * (u - v); return v * Math.sqrt(3 / a); }; }
function ear(rate, dt) {
  const near = 1 - Math.exp(-2 * Math.PI * 110 / rate);
  return { body: filter(rate), steep: filter(rate), howl: filter(rate), high: filter(rate), near, deep: 0, deeper: 0, own: waver(dt), bend: waver(dt), loud: 0, gust: 0, step: 0, lift: 0 };
}

export function createWind(rate) {
  const dt = TURN / rate, ears = [ear(rate, dt), ear(rate, dt)], slow = waver(dt), gust = waver(dt), squall = waver(dt);
  const asked = { strength: 0, pace: .5, howl: 1, pitch: 1 }, now = { ...asked };
  let left = 0, since = 0;
  function turn() {
    since += dt; const k = 1 - Math.exp(-dt / FOLLOWS);
    for (const key of Object.keys(now)) now[key] += ((key === 'strength' && since > FORGETS ? 0 : asked[key]) - now[key]) * k;
    const s = now.strength, wild = .3 + .7 * s, pace = now.pace * (.4 + .6 * s), calm = Math.min(1, s * 6);
    const base = .46 * (.4 + .6 * s) + (slow(.16 * pace) * .2 + gust(.5 * pace) * .16) * wild, air = base + squall(2.4 * pace) * .14 * wild * Math.max(0, base - .25);
    for (const e of ears) {
      const v = Math.max(.04, Math.min(1, air + e.own(.9 * pace) * .09 * wild)), bend = e.bend(.35 * pace), p = now.pitch, howl = Math.max(0, v - .38) * 1.6;
      e.body.set((230 + 420 * v) * p, .75); e.steep.set((520 + 800 * v) * p, .7); e.howl.set((430 + 420 * v + 60 * bend) * p, 11); e.high.set((760 + 620 * v - 90 * bend) * p, 16);
      // to the new loudness little by little, or the steps would be heard
      e.step = (calm * (.25 + .75 * v) * (.3 + .7 * s) * LOUD - e.loud) / TURN; e.lift = (calm * howl * howl * now.howl * LOUD - e.gust) / TURN;
    }
  }
  return {
    /** strength: 0 is silent, 1 the strongest; pace: how quickly it wavers; howl: how much it howls; pitch: times as high. */
    ask(q) { Object.assign(asked, q); since = 0; },
    /** Fills both ears' next samples. */
    fill(out) {
      if (since > FORGETS && now.strength < 1e-4) { for (const o of out) o.fill(0); return; }
      for (let i = 0; i < out[0].length; i++) {
        if (!left) { turn(); left = TURN; } left--;
        for (let c = 0; c < out.length; c++) {
          const e = ears[c], x = noise(); e.loud += e.step; e.gust += e.lift;
          e.body.run(x); e.howl.run(x); e.high.run(x); e.deep += e.near * (x - e.deep); e.deeper += e.near * (e.deep - e.deeper);
          out[c][i] = e.steep.run(e.body.band) * e.loud * 1.5 + e.howl.band * e.gust * 1.6 + e.high.band * e.gust * .7 + e.deeper * e.loud * e.loud * .9;
        }
      }
    },
  };
}
