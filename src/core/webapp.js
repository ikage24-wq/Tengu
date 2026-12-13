// The web version as an app (2026-12-13): it can be added to a phone's or computer's home screen
// (manifest.webmanifest), plays with no internet after the first visit and updates itself cleanly (the helper sw.js
// keeps one whole copy per version), and asks the browser to keep its saves safe from being cleared when the device
// runs short of space. Started from index.html. Only on the real site: never on localhost (the dev servers, whose
// files change all the time) and never in the desktop app (its files are on the disk already).
// The state, for checking it: globalThis.tenguWebApp = { version, state, persisted }.
import { VERSION } from '../version.js';

const info = { version: VERSION, state: 'off', persisted: null };
globalThis.tenguWebApp = info;

const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
// (plain http only on another of the computer's own addresses, such as 127.0.0.2: the hidden check tools/webapp-check.cjs)
if (location.protocol === 'https:' || (location.protocol === 'http:' && !local && /^127\./.test(location.hostname))) start();

async function start() {
  if (!('serviceWorker' in navigator)) { info.state = 'not offered by this browser'; return; }
  info.state = 'starting';
  const sw = navigator.serviceWorker;
  try {
    // (`updateViaCache: 'none'`: each start asks the server itself whether there is a new version, never a short-term
    // copy of the list)
    const reg = await sw.register('sw.js', { updateViaCache: 'none' });
    // A new version downloaded last time, waiting: switched to now, at the start, before anything is played, and the
    // page loaded again from the new copy. (During play a new version only downloads; the game you are in is never
    // swapped under you.)
    if (reg.waiting && sw.controller) {
      info.state = 'switching to the new version';
      sw.addEventListener('controllerchange', () => location.reload(), { once: true });
      reg.waiting.postMessage('tengu-switch');
      return;
    }
    info.state = sw.controller ? 'ready' : 'downloading';
    sw.addEventListener('controllerchange', () => { info.state = 'ready'; }, { once: true });
    reg.addEventListener('updatefound', () => { if (sw.controller) info.state = 'ready, new version downloading'; });
  } catch (err) {
    info.state = `failed: ${err.message}`;
  }
  // Keep the saves (and the downloaded game) from being cleared when the device needs room. Some browsers decide on
  // their own (installed to the home screen, often visited); some ask the player once.
  try {
    if (navigator.storage?.persist) info.persisted = (await navigator.storage.persisted()) || (await navigator.storage.persist());
  } catch {
    info.persisted = false;
  }
}
