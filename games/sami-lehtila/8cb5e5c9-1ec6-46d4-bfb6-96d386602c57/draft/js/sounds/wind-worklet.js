// Runs the wind (wind.js) beside the game, in the browser's own thread for sound (audio.js, `drone`).
import { createWind } from './wind.js';

const { registerProcessor, AudioWorkletProcessor, sampleRate } = globalThis; // names of that thread only
registerProcessor('wind', class extends AudioWorkletProcessor {
  constructor() { super(); this.wind = createWind(sampleRate); this.port.onmessage = (e) => this.wind.ask(e.data); }
  process(inputs, [out]) { this.wind.fill(out); return true; }
});
