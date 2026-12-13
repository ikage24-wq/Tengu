// The web version's helper in the browser (2026-12-13), so it plays with no internet after the first visit and
// updates cleanly. It keeps one whole copy of the game per version (the cache "tengu-<version>"), from the list
// webapp-files.js names (written by tools/ship.mjs on `npm version`, with the version from src/version.js):
//   - first visit: it downloads every file on that list in the background; the game itself plays from the internet
//     meanwhile. Only when all of them are in is that version kept, so a cut-off download never leaves half a game.
//   - after that: every file of the game comes from that copy, internet or not.
//   - a new version on the server (webapp-files.js changed; the browser checks it on each start): the new copy
//     downloads beside the old one, still whole or nothing. The game you are in keeps playing the old copy to the end;
//     the next start switches to the new one (src/core/webapp.js) and the old copy is thrown away. Old and new files
//     are never mixed: each version reads only its own copy.
// Saves are not in here (they are in the browser's own storage, src/core/save.js) and nothing here touches them.
// Never on localhost or in the desktop app (src/core/webapp.js only starts it on the real site).
importScripts('webapp-files.js');

const LIST = self.TENGU_WEBAPP;
const CACHE = `tengu-${LIST.version}`;
const at = (f) => new URL(f, self.registration.scope).href;
const HOME = at('index.html');

async function fill() {
  const cache = await caches.open(CACHE);
  const have = new Set((await cache.keys()).map((r) => r.url));
  const want = LIST.files.map(at).filter((u) => !have.has(u));
  // (a few at a time, each checked with the server, never taken from the browser's short-term copies unasked, which
  // could be from the version before: a file the game has just read itself comes back as a short "still the same",
  // so the first visit doesn't download it twice)
  let next = 0;
  const one = async () => {
    while (next < want.length) {
      const url = want[next++];
      const res = await fetch(new Request(url, { cache: 'no-cache' }));
      // (a file on the list that the site no longer has, after a push between releases: left out of the copy, as it
      // is out of the game; anything else that fails stops this try, for the next start)
      if (res.status === 404) continue;
      if (!res.ok) throw new Error(`${url}: ${res.status}`);
      await cache.put(url, res);
    }
  };
  await Promise.all(Array.from({ length: 6 }, one));
}

// (A download cut off half way, or longer than the browser allows (five minutes), fails the install: the files already
// in are kept for the next try, at the next start, so a slow phone gets there in steps. The version is only used once
// whole.)
self.addEventListener('install', (e) => e.waitUntil(fill()));

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('tengu-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

// The next start asks for the new version (src/core/webapp.js), before the game has begun.
self.addEventListener('message', (e) => {
  if (e.data === 'tengu-switch') self.skipWaiting();
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // (other sites: online play's helper, the spare fonts; left to the browser)
  if (url.origin !== self.location.origin || !req.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const key = req.mode === 'navigate' || url.href === self.registration.scope ? HOME : url.origin + url.pathname;
    const hit = await cache.match(key);
    if (hit) return hit;
    // Not in this version's copy (a file added since the list was made, a push between releases): from the server,
    // and kept. Never an error of its own: with no internet it fails just as it would without the helper.
    const res = await fetch(req);
    if (res.ok && res.type === 'basic') cache.put(key, res.clone());
    return res;
  })());
});
