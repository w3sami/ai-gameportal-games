// The sliders of the dark and of the fall, shown in the debug mode when the address has ?tune, on the portal's debug-panel plugin. Saving goes to
// config/tune.json: through the portal on the game's own page, through
// serve.py on the work copy.
import { createDebugPanel } from 'https://plugins.game.bigbools.fi/debug-panel/v1/index.js';
import { portal, savePortalFile } from 'https://plugins.game.bigbools.fi/portal-events/v1/index.js';
import { DEFAULTS, TUNE, applyTune } from './tune.js';

// [group, key, label, min, max, step]
const ROWS = [
  ['dark', 'own', 'Pimeys: näkyvyys ilman lyhtyä (ruutua)', 0, 8, .1],
  ['dark', 'lantern', 'Pimeys: näkyvyys lyhdyn kanssa (ruutua)', 2, 20, .5],
  ['dark', 'times', 'Pimeys: lyhdyn valaisema ala suurimmillaan ×', 1, 3, .05],
  ['dark', 'beat', 'Pimeys: lyhdyn sykkeen kesto keskimäärin (s)', .5, 10, .1],
  ['dark', 'through', 'Pimeys: vihujen silmien näkyvyys mustan läpi', 0, 1, .05],
  ['dark', 'eyes', 'Pimeys: vihujen silmien punaisen hehku', 0, 1, .05],
  ['rope', 'push', 'Köysi: oman vauhdin voima', 2, 14, .5],
  ['rope', 'pull', 'Köysi: painovoima (nopeampi heilahdus)', 15, 50, 1],
  ['rope', 'calm', 'Köysi: heilahduksen hiipuminen', 0, 1, .05],
  ['dark', 'black', 'Pimeys: mustuus', .5, 1, .01],
  ['fall', 'push', 'Isku: sivulle (ruutua/s)', 0, 25, .5],
  ['fall', 'lift', 'Isku: ylös (ruutua/s)', 0, 25, .5],
  ['fall', 'trip', 'Kompastus: pään vauhti ×', 0, 3, .05],
  ['fall', 'tripLift', 'Kompastus: ylös (ruutua/s)', 0, 20, .5],
  ['fall', 'gravity', 'Painovoima ×', .1, 2, .05],
  ['fall', 'friction', 'Kitka lattiaan', 0, 2, .05],
  ['fall', 'bounce', 'Pomppu', 0, .9, .02],
  ['fall', 'min', 'Paluu aikaisintaan (s)', 0, 5, .1],
  ['fall', 'rest', 'Makaa paikallaan (s)', 0, 5, .05],
  ['fall', 'max', 'Paluu viimeistään (s)', .5, 10, .1],
  ['fall', 'skip', 'Hyppy ohittaa (s)', 0, 3, .1],
];

async function save(say) {
  const text = JSON.stringify(TUNE, null, 2) + '\n';
  let reason = null;
  if (portal.embedded) reason = (await savePortalFile('config/tune.json', text)).reason;
  else try {
    const r = await fetch('config/tune.json', { method: 'PUT', body: text });
    if (!r.ok) reason = `palvelin vastasi ${r.status}`;
  } catch { reason = 'palvelin ei vastaa'; }
  say(reason ? `Säädöt eivät tallentuneet: ${reason}` : 'Säädöt tallennettu', 2);
}

/** Returns show(on). `fall` knocks him over without costing a life. */
export function createTuning({ say, fall }) {
  let panel = null;
  const show = (on) => {
    panel?.destroy(); panel = null;
    document.body.classList.toggle('tuning', on);
    if (!on) return;
    panel = createDebugPanel({ enabled: true, corner: 'right', title: 'Säädöt: pimeys ja kaatuminen' });
    for (const [group, key, label, min, max, step] of ROWS) panel.slider({ label, min, max, step, value: TUNE[group][key], onInput: (v) => { TUNE[group][key] = v; } });
    panel.button('Kaada Viljo', fall).button('Tallenna', () => save(say)).button('Palauta oletukset', (e) => {
      const b = e.currentTarget, label = b.textContent;
      if (b.dataset.sure) { applyTune(DEFAULTS); show(true); return; }
      b.dataset.sure = 1; b.textContent = 'Varmasti? Säädöt häviävät';
      setTimeout(() => { delete b.dataset.sure; b.textContent = label; }, 3000);
    });
  };
  // a slider left focused would take the arrow keys, a button the jump key
  for (const type of ['pointerup', 'click', 'change']) addEventListener(type, () => { if (panel && document.activeElement?.matches('input, button')) document.activeElement.blur(); }, true);
  return show;
}
