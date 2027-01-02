// A sound as a list of its parts: what a sound function asks of its tools (sounds/README.md), written down. A sound changed in the editor
// (devtools/sound-editor.js) is kept so in config/tune.json. A part is { kind: 'tone', 'noise' or 'file', and the values of that tool }. No DOM.

/** The parts of a sound function, or null if it goes on by itself (a drone). `late`: seconds that all of it waits. */
export function written(fn, late = 0) {
  const parts = []; let endless = false; const tool = (kind) => (how) => { parts.push({ kind, ...how, wait: (how.wait ?? 0) + late }); };
  fn({ tone: tool('tone'), noise: tool('noise'), drone() { endless = true; }, file(name, how = {}) { parts.push({ kind: 'file', name, ...how, wait: (how.wait ?? 0) + late }); } }, { speed: 14 });
  return endless ? null : parts;
}
const LOWEST = 10, SHORTEST = .005; // hertz and seconds
/** Plays them with the tools s, a little differently each time. `dice` holds the limits, [least, most], between which each time is drawn: of the whole sound `pitch`, `loud` and
 *  `pace` (how many times as high, as loud and as long), and in a part's own `dice` its `pitch`, `loud` and `wait` (seconds later). A third number is the die: parts with the same one are drawn together. */
export function playParts(s, parts, dice = {}) {
  const thrown = new Map(), draw = (limits, plain = 1) => {
    if (!limits) return plain; const [least, most, die] = limits; let u = thrown.get(die); if (u === undefined || die === undefined) { u = Math.random(); if (die !== undefined) thrown.set(die, u); } return least + (most - least) * u;
  };
  const high = draw(dice.pitch), loud = draw(dice.loud), pace = draw(dice.pace);
  for (const { kind, name, dice: own = {}, ...how } of parts) {
    const k = high * draw(own.pitch), all = { ...how, gain: (how.gain ?? (kind === 'file' ? .6 : .3)) * loud * draw(own.loud), wait: Math.max(0, (how.wait ?? 0) + draw(own.wait, 0)) * pace };
    if (kind === 'file') { s.file(name, { ...all, rate: (how.rate ?? 1) * k, share: Math.min(1, (how.share ?? 1) * pace) }); continue; } // it ends sooner, and cannot be longer than it is
    s[kind]({ ...all, from: Math.max(LOWEST, how.from * k), to: Math.max(LOWEST, (how.to ?? how.from) * k), time: Math.max(SHORTEST, how.time * pace), ...(how.rise !== undefined && { rise: how.rise * pace }) });
  }
}
const ROLLS = 200, SAME = 1e-6, USUAL = [.95, 1.05]; // as many times a sound is tried; dice whose throws differ less than this are one; the limits of what never varies by itself in the same parts
const neat = (v) => +v.toPrecision(4), cent = (v) => +v.toFixed(2);
/** The parts of a sound function and how it varies: { parts, dice }, or null if it goes on by itself. It is tried many times, and what changes from one time to the next gets its limits. */
export function measured(fn) {
  const rolls = []; for (let i = 0; i < ROLLS; i++) { const parts = written(fn); if (!parts) return null; rolls.push(parts); }
  const one = rolls[0], alike = rolls.every((r) => r.length === one.length && r.every((q, i) => q.kind === one[i].kind)), tidy = (q) => Object.fromEntries(Object.entries(q).map(([k, v]) => [k, typeof v === 'number' ? neat(v) : v]));
  if (!alike) return { parts: one.map(tidy), dice: { pitch: USUAL } };
  const found = []; // the dice so far: how each fell
  const dieOf = (falls) => { let n = found.findIndex((f) => f.every((v, i) => Math.abs(v - falls[i]) < SAME)); if (n < 0) n = found.push(falls) - 1; return n; };
  const parts = one.map((q, i) => {
    const part = { ...q }, own = {}, all = rolls.map((r) => r[i]);
    for (const [key, of] of q.kind === 'file' ? [['pitch', 'rate'], ['loud', 'gain']] : [['pitch', 'from'], ['loud', 'gain']]) {
      const v = all.map((a) => a[of] ?? 1), least = Math.min(...v), most = Math.max(...v); if (!(least > 0) || most / least < 1.002) continue;
      const mid = (least + most) / 2; own[key] = [cent(least / mid), cent(most / mid), dieOf(v.map((a) => (a - least) / (most - least)))]; part[of] = mid;
      if (of === 'from' && q.to !== undefined) part.to = all.reduce((m, a) => m + a.to / a.from, 0) / ROLLS * mid;
    }
    const waits = all.map((a) => a.wait ?? 0), least = Math.min(...waits), most = Math.max(...waits); if (most - least > .001) { own.wait = [0, +(most - least).toFixed(3), dieOf(waits.map((a) => (a - least) / (most - least)))]; part.wait = least; }
    if (q.time !== undefined) part.time = all.reduce((m, a) => m + a.time, 0) / ROLLS;
    return { ...tidy(part), ...(Object.keys(own).length && { dice: own }) };
  });
  // what is the same in every part belongs to the whole sound
  const dice = {}; for (const key of ['pitch', 'loud']) { const first = parts[0]?.dice?.[key]; if (first && parts.every((q) => q.dice?.[key]?.[2] === first[2])) { dice[key] = first.slice(0, 2); for (const q of parts) { delete q.dice[key]; if (!Object.keys(q.dice).length) delete q.dice; } } }
  if (parts.length && parts.every((q) => !q.dice) && !dice.pitch) dice.pitch = USUAL;
  return { parts, dice };
}
/** How many seconds they sound. `long(name)` tells the length of a file. */
export const lengthOf = (parts, long) => parts.reduce((m, q) => Math.max(m, (q.wait ?? 0) + (q.kind === 'file' ? long(q.name) / (q.rate ?? 1) * (q.share ?? 1) + (q.reverb ? q.tail ?? 1 : 0) : q.time)), .05);
