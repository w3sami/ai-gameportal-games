// The language of the texts that the player sees. The makers' tools are in Finnish only.
// Every text is written where it is used, as L(Finnish, English), and read again when the language changes. The other languages are in languages.js.
import { LANGUAGES, ORDER, TEXTS } from './languages.js';

const KEPT = 'hangover.lang', HERE = globalThis.location;
const PORTAL = !!HERE?.hostname.endsWith('.bigbools.fi'), PORTALS = ['fi', 'en']; // there the page round the game has a language too, one of these
const listeners = new Set();
const known = (v) => (Object.hasOwn(LANGUAGES, v ?? '') ? v : null);
const kept = () => { try { return known(localStorage.getItem(KEPT)); } catch { return null; } };
const keep = () => { try { localStorage.setItem(KEPT, now); } catch { /* asked for again */ } };
/** The first of the browser's languages that the game has. */
const browsers = () => { for (const tag of globalThis.navigator?.languages ?? []) { const v = known(tag.toLowerCase().split('-')[0]); if (v) return v; } return 'en'; };
/** That of the address (?lang=en), of the player, or of the browser. */
let now = known(new URLSearchParams(HERE?.search).get('lang')) ?? kept() ?? browsers();
const mark = () => { if (globalThis.document) document.documentElement.lang = now === 'zh' ? 'zh-CN' : now; }; // the checks read the house without a page
mark();
let page = null;

export const language = () => now;
export function L(fi, en) { return now === 'fi' ? fi : now === 'en' ? en : TEXTS[en]?.[ORDER.indexOf(now)] ?? en; }
/** Finnish or English, for a plugin that has only these. */
export const nearest = () => (now === 'fi' ? 'fi' : 'en');
/** Calls `tell` now and after every change. */
export function onLanguage(tell) { listeners.add(tell); tell(now); }
function change(to) { if (!known(to) || to === now) return; now = to; mark(); for (const tell of listeners) tell(to); }
/** The player chooses: [{ id, name, on, choose() }]. */
export const languages = () => Object.entries(LANGUAGES).map(([id, name]) => ({ id, name, on: id === now, choose() { change(id); keep(); if (PORTALS.includes(id)) page?.setPortal('lang', id); } }));
/** `plugin` is portal-events: the portal's switch changes the game's language, and at the start it has it unless the player has chosen one in the game. */
export async function followPortal(plugin) {
  if (!PORTAL || !plugin.portal.embedded) return;
  await plugin.portal.ready; page = plugin; let first = !!kept();
  plugin.onPortal('lang', (to) => { if (first) { first = false; return; } if (to !== now) { change(to); keep(); } });
}
