// Every sound is synthesised. Nothing plays before the first tap, because
// browsers keep an audio context silent until then.
let ctx = null, master = null, muted = localStorage.getItem("joulukortti.muted") === "1", musicTimer = null;

export function unlock() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  if (!ctx) {
    ctx = new Ctx();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.6;
    master.connect(ctx.destination);
  }
  if (ctx.state !== "running") ctx.resume();
}

export const isMuted = () => muted;
export function setMuted(on) {
  muted = on;
  localStorage.setItem("joulukortti.muted", on ? "1" : "0");
  if (ctx) master.gain.setTargetAtTime(on ? 0 : 0.6, ctx.currentTime, 0.05);
}

const freq = (midi) => 440 * 2 ** ((midi - 69) / 12);
const ready = () => ctx && ctx.state === "running";

export function bell(midi, at = 0, volume = 0.25, length = 1.6) {
  if (!ready()) return;
  const start = ctx.currentTime + at;
  for (const [ratio, level] of [[1, 1], [2, 0.35], [4.1, 0.12]]) {
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.frequency.value = freq(midi) * ratio;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume * level, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length / Math.sqrt(ratio));
    osc.connect(gain).connect(master);
    osc.start(start); osc.stop(start + length);
  }
}

function pad(midi, at, length) {
  const start = ctx.currentTime + at, osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = "triangle"; osc.frequency.value = freq(midi);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(0.045, start + length * 0.4);
  gain.gain.linearRampToValueAtTime(0, start + length * 1.15);
  osc.connect(gain).connect(master);
  osc.start(start); osc.stop(start + length * 1.2);
}

export function noise(length = 0.08, volume = 0.2, tone = 3000) {
  if (!ready()) return;
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate), d = buffer.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
  source.buffer = buffer; filter.type = "bandpass"; filter.frequency.value = tone; gain.gain.value = volume;
  source.connect(filter).connect(gain).connect(master); source.start();
}

export const pop = () => { noise(0.22, 0.9, 900); noise(0.05, 0.6, 4000); };
export const fanfare = () => [72, 76, 79, 84, 88].forEach((n, i) => bell(n, i * 0.11, 0.28, 2.2));

// Silent Night (F. X. Gruber, 1818): [midi, beats] and one chord per 3/4 bar.
const PHRASE = [[67, 1.5], [69, .5], [67, 1], [64, 3]];
const MIDDLE = [[69, 2], [69, 1], [72, 1.5], [71, .5], [69, 1], ...PHRASE];
const TUNE = [...PHRASE, ...PHRASE, [74, 2], [74, 1], [71, 3], [72, 2], [72, 1], [67, 3], ...MIDDLE, ...MIDDLE,
  [74, 2], [74, 1], [77, 1.5], [74, .5], [71, 1], [72, 3], [76, 3],
  [72, 1.5], [67, .5], [64, 1], [67, 1.5], [65, .5], [62, 1], [60, 6]];
const CHORDS = "C C C C G G C C F F C C F F C C G G C C C G C C".split(" ");
const NOTES = { C: [48, 55, 64], F: [53, 57, 60], G: [43, 55, 59] };

/** Plays the tune over and over, with a pause between the rounds. */
export function startMusic() {
  if (musicTimer) return;
  const beat = 0.72;
  const round = () => {
    // A tap may still be missing; look again soon rather than skip a round.
    if (!ready()) { musicTimer = setTimeout(round, 1000); return; }
    let t = 0.2;
    for (const [midi, beats] of TUNE) { bell(midi + 12, t, 0.13, 2.4); t += beats * beat; }
    CHORDS.forEach((c, bar) => NOTES[c].forEach((n) => pad(n, 0.2 + bar * 3 * beat, 3 * beat)));
    musicTimer = setTimeout(round, (t + 8) * 1000);
  };
  round();
}
