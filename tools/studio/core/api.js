// The studio's server (tools/studio/server.mjs), from the page: save an edit into the game's data, put a
// picture or clip in the outbox, list a folder.
const json = async (r) => {
  const t = await r.text();
  try {
    return JSON.parse(t);
  } catch {
    return { ok: false, why: t };
  }
};

export const api = {
  async ping() {
    try {
      return await json(await fetch('/api/ping', { cache: 'no-store' }));
    } catch {
      return { ok: false, why: 'no studio server' };
    }
  },
  // The finish board (tools/studio/finish.mjs): the last one read, or read now (`fresh`, about 2 s).
  async finish(fresh = false) {
    try {
      return await json(await fetch('/api/finish' + (fresh ? '?fresh=1' : ''), { cache: 'no-store' }));
    } catch {
      return { ok: false, why: 'no studio server' };
    }
  },
  // The health check (tools/studio/health.mjs): { running, since, last }, and starting one.
  async health() {
    try {
      return await json(await fetch('/api/health', { cache: 'no-store' }));
    } catch {
      return { ok: false, why: 'no studio server' };
    }
  },
  async healthRun(quick = false) {
    return json(await fetch('/api/health/run' + (quick ? '?quick=1' : ''), { method: 'POST' }));
  },
  // Saves `text` to a game path the studio owns (src/data/rooms, pieces, studio; docs/studio).
  async save(path, text) {
    return json(await fetch('/api/save?path=' + encodeURIComponent(path), { method: 'POST', body: text }));
  },
  // Removes a file the studio saved there (a layout put back to the map's own).
  async remove(path) {
    return json(await fetch('/api/remove?path=' + encodeURIComponent(path), { method: 'POST' }));
  },
  // Puts a blob (a picture, a clip, a report) in the outbox, under `name` (up to two folders: studio/hollow4/x.jpg).
  async out(name, blob) {
    return json(await fetch('/api/out?name=' + encodeURIComponent(name), { method: 'POST', body: blob }));
  },
  async outls(dir) {
    return json(await fetch('/api/outls?dir=' + encodeURIComponent(dir), { cache: 'no-store' }));
  },
  async ls(dir) {
    return json(await fetch('/api/ls?dir=' + encodeURIComponent(dir), { cache: 'no-store' }));
  },
  // Where a saved outbox file can be seen from the page.
  outUrl: (name) => '/out/' + name.split('/').map(encodeURIComponent).join('/'),
};
