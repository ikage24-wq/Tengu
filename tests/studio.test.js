// Tengu Studio's server (tools/studio/server.mjs; docs/studio.md): it saves edits only into the studio's own
// data folders and the outbox, never anywhere else; it serves the game fresh (no caching); every tool listed in
// the studio's registry exists, with its own id.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createStudioServer, savable, outName, inside, ROOT } from '../tools/studio/server.mjs';

test('the studio saves only its own data, and only plain outbox names', () => {
  assert.ok(savable('src/data/rooms/hollow4.js'));
  assert.ok(savable('src/data/pieces/loft.js'));
  assert.ok(savable('docs/studio/notes.md'));
  assert.ok(savable('src/data/layouts/canyon.js'));
  assert.ok(savable('src/data/moves/nightquill.js'));
  assert.ok(savable('src/data/fx/soft_hit.js'));
  assert.ok(savable('src/data/scenes/hollow_nightquill.js'));
  assert.ok(savable('src/data/fights/nightquill.js'));
  assert.ok(savable('src/data/edits/items.js'));
  for (const bad of ['src/world/world.js', 'src/data/maps.js', 'src/data/rooms/../maps.js', '../x.js', 'src/data/rooms/x.exe', 'tools/studio/server.mjs', '/etc/passwd']) assert.equal(savable(bad), null, bad);
  assert.equal(outName('a.png'), 'a.png');
  assert.equal(outName('studio/hollow4/close-01.jpg'), 'studio/hollow4/close-01.jpg');
  assert.equal(outName('studio/hollow4/selfcheck/t-00.png'), 'studio/hollow4/selfcheck/t-00.png');
  for (const bad of ['../a.png', 'a/b/c/d/e.png', 'a.exe', 'studio/../../x.png']) assert.equal(outName(bad), null, bad);
  assert.equal(inside(ROOT, '../outside'), null);
});

test('the studio server serves fresh, saves where it may, refuses the rest', async () => {
  const out = await mkdtemp(path.join(os.tmpdir(), 'studio-out-'));
  const server = createStudioServer({ out });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const page = await fetch(`${base}/tools/studio/index.html`);
    assert.equal(page.status, 200);
    assert.equal(page.headers.get('cache-control'), 'no-store');
    const ok = await fetch(`${base}/api/out?name=${encodeURIComponent('studio/test/a.txt')}`, { method: 'POST', body: 'hello' });
    assert.equal(ok.status, 200);
    assert.equal(await readFile(path.join(out, 'studio', 'test', 'a.txt'), 'utf8'), 'hello');
    const no = await fetch(`${base}/api/save?path=${encodeURIComponent('src/world/world.js')}`, { method: 'POST', body: 'x' });
    assert.equal(no.status, 403);
    // (removing: only its own data; a file that isn't there is simply not there)
    const gone = await fetch(`${base}/api/remove?path=${encodeURIComponent('src/world/world.js')}`, { method: 'POST' });
    assert.equal(gone.status, 403);
    const none = await (await fetch(`${base}/api/remove?path=${encodeURIComponent('src/data/layouts/zz-not-a-map.js')}`, { method: 'POST' })).json();
    assert.equal(none.ok, true);
    assert.equal(none.removed, false);
    const ping = await (await fetch(`${base}/api/ping`)).json();
    assert.equal(ping.ok, true);
  } finally {
    server.close();
    await rm(out, { recursive: true, force: true });
  }
});

test('the studio server hands out the finish board and the health check, and a dry one starts no check', async () => {
  const out = await mkdtemp(path.join(os.tmpdir(), 'studio-board-'));
  const server = createStudioServer({ out, dry: true });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    // (read by a child process, so never a stale copy; it leaves the board in the outbox, and that one is handed out next)
    const b = await (await fetch(`${base}/api/finish`)).json();
    assert.ok(b.overall.total > 300 && b.overall.done > 0 && b.areas.length > 20, JSON.stringify(b.overall ?? b));
    assert.ok(existsSync(path.join(out, 'studio', 'finish', 'board.json')));
    assert.equal((await (await fetch(`${base}/api/finish`)).json()).made, b.made, 'the kept board, not a new reading');
    const h = await (await fetch(`${base}/api/health`)).json();
    assert.deepEqual([h.ok, h.running, h.last], [true, false, null]);
    const run = await (await fetch(`${base}/api/health/run`, { method: 'POST' })).json();
    assert.equal(run.ok, false);
    assert.match(run.why, /try-out/);
    assert.equal((await (await fetch(`${base}/api/health`)).json()).running, false);
  } finally {
    await new Promise((r) => server.close(r));
    await rm(out, { recursive: true, force: true });
  }
});

test('a dry studio server answers every save and writes nothing into the game', async () => {
  const out = await mkdtemp(path.join(os.tmpdir(), 'studio-dry-'));
  const server = createStudioServer({ out, dry: true });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const rel = 'src/data/layouts/zz-dry-run.js';
  // (a file that is there stays there: one of the game's own rooms, asked to be removed)
  const real = 'src/data/rooms/hollow4.js';
  const before = readFileSync(path.join(ROOT, real), 'utf8');
  try {
    assert.equal((await (await fetch(`${base}/api/ping`)).json()).dry, true);
    const saved = await (await fetch(`${base}/api/save?path=${encodeURIComponent(rel)}`, { method: 'POST', body: 'export default 1;' })).json();
    assert.deepEqual([saved.ok, saved.dry, saved.path, saved.bytes], [true, true, rel, 17]);
    assert.equal(existsSync(path.join(ROOT, rel)), false, 'nothing was written');
    const gone = await (await fetch(`${base}/api/remove?path=${encodeURIComponent(real)}`, { method: 'POST' })).json();
    assert.deepEqual([gone.ok, gone.dry, gone.removed], [true, true, false]);
    assert.equal(readFileSync(path.join(ROOT, real), 'utf8'), before, 'nothing was removed');
    const lib = await (await fetch(`${base}/api/library/save?path=${encodeURIComponent('src/data/library/alpine/props/zz_dry_run.js')}`, { method: 'POST', body: 'x' })).json();
    assert.deepEqual([lib.ok, lib.dry], [true, true]);
    assert.equal(existsSync(path.join(ROOT, 'src/data/library/alpine/props/zz_dry_run.js')), false, 'the Library wrote nothing');
    // (what it may never save is still refused, dry or not; the outbox is written as ever)
    assert.equal((await fetch(`${base}/api/save?path=${encodeURIComponent('src/world/world.js')}`, { method: 'POST', body: 'x' })).status, 403);
    assert.equal((await fetch(`${base}/api/out?name=${encodeURIComponent('studio/test/a.txt')}`, { method: 'POST', body: 'hello' })).status, 200);
    assert.equal(await readFile(path.join(out, 'studio', 'test', 'a.txt'), 'utf8'), 'hello');
    assert.deepEqual(server.dry.map((d) => d.what), ['save', 'remove', 'library save']);
  } finally {
    server.close();
    await rm(out, { recursive: true, force: true });
  }
});

test("every tool in the studio's registry exists, with its own id", () => {
  const dir = path.join(ROOT, 'tools', 'studio', 'plugins');
  const reg = readFileSync(path.join(dir, 'index.js'), 'utf8');
  const files = [...reg.matchAll(/from '\.\/([\w-]+)\.js'/g)].map((m) => m[1]);
  assert.ok(files.length >= 5);
  const ids = new Set();
  for (const f of files) {
    const p = path.join(dir, `${f}.js`);
    assert.ok(existsSync(p), `${f}.js exists`);
    const src = readFileSync(p, 'utf8');
    const id = src.match(/\bid: '([\w-]+)'/)?.[1];
    assert.ok(id, `${f}.js has an id`);
    assert.ok(!ids.has(id), `${id} is used once`);
    ids.add(id);
    assert.match(src, /\bname: '/, `${f}.js has a name`);
  }
});
