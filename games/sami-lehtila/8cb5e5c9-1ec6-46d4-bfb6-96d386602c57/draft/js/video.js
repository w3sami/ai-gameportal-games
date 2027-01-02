// A video of the game with its sounds, saved as a file when it is stopped. It is of the whole tab as it is seen, also the
// lives, the clock and the makers' panels. The browser asks for leave once, and it holds until the page is loaded anew or
// the sharing is ended. A browser that cannot record a tab, as on phones, records the canvas alone. So does a start by a controller before there is leave.
import { soundTrack } from './audio.js';
import { iconOf } from './icons.js';
import { timeText } from './speedrun.js';
import { L, onLanguage } from './words.js';

const KINDS = ['video/mp4;codecs=avc1.640033,mp4a.40.2', 'video/webm;codecs=h264,opus', 'video/webm;codecs=vp9,opus', 'video/webm'];
const RATE = 60, BITS = 8e6; // pictures and bits a second

/** Makes `button` start and stop it. `named` is the beginning of the file's name. Returns { turn(): as the button, for a key,
 *  isOn(), renew(): saves the one there is and starts another, begin(): goes on with the one there is or starts one }. Both resolve to whether it records. A browser that cannot has neither. */
export function createVideo({ canvas, button, named = 'hangover' }) {
  if (!canvas.captureStream || !window.MediaRecorder) { button.hidden = true; return { turn() {}, isOn: () => false }; }
  let recorder = null, began = 0, ticking = 0, tab = null, starting = null; // tab: the picture of the tab, once there is leave
  const chrome = navigator.userAgentData?.brands.some((b) => b.brand === 'Chromium'), icons = [iconOf('rec', 46), iconOf('stop', 46)], words = document.createElement('span');
  button.append(...icons, words);
  const label = () => {
    button.title = `${L('Nauhoita video', 'Record video')} (R, RB)${chrome ? '' : L('. Toimii parhaiten Chromella', '. Works best in Chrome')}`;
    icons[0].hidden = !!recorder; icons[1].hidden = !recorder; button.classList.toggle('on', !!recorder); button.setAttribute('aria-label', recorder ? L('Lopeta nauhoitus', 'Stop recording') : L('Nauhoita video', 'Record video'));
    if (recorder) words.textContent = timeText((performance.now() - began) / 1000).slice(0, -2); else words.innerHTML = '<b>R</b>ec';
  };
  const save = (parts, type) => {
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob(parts, { type })), download: `${named}-${new Date().toLocaleString('sv').replace(/[ :]/g, '-')}.${type.includes('mp4') ? 'mp4' : 'webm'}` });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  };
  // a page that is left or loaded anew would lose it
  const hold = (e) => e.preventDefault();
  /** The picture to record, or null if he did not give leave. */
  async function picture() {
    if (!navigator.mediaDevices?.getDisplayMedia) return canvas.captureStream(RATE);
    if (tab?.readyState !== 'live') {
      if (navigator.userActivation?.isActive === false) return canvas.captureStream(RATE); // a button of a controller is no press to the browser, and it would not ask for leave
      try { [tab] = (await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: RATE }, audio: false, preferCurrentTab: true, selfBrowserSurface: 'include', surfaceSwitching: 'exclude' })).getVideoTracks(); } catch { return null; }
      tab.contentHint = 'motion'; tab.onended = () => recorder?.stop();
      await new Promise((done) => { setTimeout(done, 700); }); // the browser's own bar comes over the page and makes it lower
    }
    tab.enabled = true; return new MediaStream([tab.clone()]);
  }
  async function start() {
    const stream = await picture(); if (stream?.getVideoTracks()[0].readyState !== 'live') return;
    const sound = soundTrack(), parts = []; if (sound) stream.addTrack(sound.track);
    const own = new MediaRecorder(stream, { mimeType: KINDS.find((k) => MediaRecorder.isTypeSupported(k)), videoBitsPerSecond: BITS });
    own.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
    own.onstop = () => { for (const q of stream.getTracks()) q.stop(); if (tab) tab.enabled = false; sound?.end(); recorder = null; clearInterval(ticking); removeEventListener('beforeunload', hold); label(); if (parts.length) save(parts, own.mimeType); };
    own.onerror = (e) => console.error('video', e.error ?? e);
    own.start(1000); recorder = own; began = performance.now(); ticking = setInterval(label, 500); addEventListener('beforeunload', hold); label();
  }
  button.addEventListener('pointerdown', (e) => e.preventDefault()); // the jump key stays the game's
  const isOn = () => !!recorder;
  async function begin() { if (!recorder) await (starting ??= start().finally(() => { starting = null; })); return isOn(); }
  async function renew() { const old = recorder; if (old && old.state !== 'inactive') await new Promise((done) => { old.addEventListener('stop', done); old.stop(); }); return begin(); }
  const turn = () => { if (!recorder) begin(); else if (recorder.state !== 'inactive') recorder.stop(); };
  button.onclick = turn; onLanguage(label); return { turn, isOn, begin, renew };
}
