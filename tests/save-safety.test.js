// Save safety (the engine check, upgrade 5): the last good save kept beside each save, a failed save told, the save's
// version, and a whole save file written out and read back in. Plain node with a pretend storage, so it doesn't
// depend on Electron or its version.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCharacter } from '../src/core/character.js';
import { saveGame, loadGame, loadWorld, createWorldFile, deleteWorld, deleteSave, hasSave, charKey, backupKey, saveHealth, SAVE_VERSION, exportWorld, importWorld, worldChars } from '../src/core/save.js';

// A fresh pretend browser storage for each test; `full` makes every write fail as a full storage does.
function withStore(fn) {
  const store = new Map();
  const had = globalThis.localStorage;
  const ls = {
    full: false,
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => {
      if (ls.full) throw Object.assign(new Error('full'), { name: 'QuotaExceededError' });
      store.set(k, String(v));
    },
    removeItem: (k) => store.delete(k),
  };
  globalThis.localStorage = ls;
  Object.assign(saveHealth, { ok: true, fails: 0, failedAt: 0, why: null, restored: [] });
  try {
    return fn(store, ls);
  } finally {
    globalThis.localStorage = had;
  }
}
const hero = (name, file, slot) => Object.assign(createCharacter(name, {}), { file, slot });
const W0 = 'twzt-w0';

test('each save keeps the one before it as its backup', () => {
  withStore((store) => {
    createWorldFile(0, 'Snail Hollow');
    const a = hero('Ann', 0, 0);
    a.gold = 10;
    saveGame(a);
    assert.equal(store.get(backupKey(charKey(0, 0))), undefined, 'a first save has nothing before it');
    a.gold = 20;
    saveGame(a);
    assert.equal(JSON.parse(store.get(backupKey(charKey(0, 0)))).gold, 10);
    assert.equal(JSON.parse(store.get(charKey(0, 0))).gold, 20);
    assert.ok(store.has(backupKey(W0)), 'the world keeps its backup too');
  });
});

test('a save that will not read is loaded from its backup, and that is noted', () => {
  withStore((store) => {
    createWorldFile(0, 'Snail Hollow');
    const a = hero('Ann', 0, 0);
    a.gold = 10;
    saveGame(a);
    a.gold = 20;
    saveGame(a);
    store.set(charKey(0, 0), '{"name":"Ann","gold":2'); // cut off half-way
    loadWorld(0); // (the world in play is kept)
    const back = loadGame(0, 0);
    assert.equal(back.name, 'Ann');
    assert.equal(back.gold, 10);
    assert.ok(hasSave(0, 0));
    assert.deepEqual(saveHealth.restored.map((r) => r.key), [charKey(0, 0)]);
    assert.equal(store.get(`${charKey(0, 0)}-broken`), '{"name":"Ann","gold":2', 'the damaged save is kept aside');
  });
});

test('a damaged world is read from its backup', () => {
  withStore((store) => {
    createWorldFile(0, 'Snail Hollow');
    saveGame(hero('Ann', 0, 0));
    saveGame(hero('Ann', 0, 0));
    store.set(W0, 'garbage');
    globalThis.localStorage = { ...globalThis.localStorage }; // (a new storage object: the world in play is forgotten)
    assert.equal(loadWorld(0).name, 'Snail Hollow');
    assert.ok(saveHealth.restored.some((r) => r.key === W0));
  });
});

test('a deleted hero or world stays deleted: its backup goes with it', () => {
  withStore((store) => {
    createWorldFile(0, 'Snail Hollow');
    const a = hero('Ann', 0, 0);
    saveGame(a);
    saveGame(a);
    deleteSave(0, 0);
    assert.equal(hasSave(0, 0), false);
    assert.equal(loadGame(0, 0), null);
    assert.equal(store.has(backupKey(charKey(0, 0))), false);
    saveGame(hero('Bo', 0, 1));
    saveGame(hero('Bo', 0, 1));
    deleteWorld(0);
    assert.deepEqual([...store.keys()].filter((k) => k.startsWith('twzt-w0')), []);
  });
});

test('a failed save is told until the next one works, and the last good save is untouched', () => {
  withStore((store, ls) => {
    createWorldFile(0, 'Snail Hollow');
    const a = hero('Ann', 0, 0);
    a.gold = 10;
    assert.equal(saveGame(a), true);
    assert.equal(saveHealth.ok, true);
    ls.full = true;
    a.gold = 99;
    assert.equal(saveGame(a), false);
    assert.equal(saveGame(a), false);
    assert.equal(saveHealth.ok, false);
    assert.equal(saveHealth.fails, 2);
    assert.equal(saveHealth.why, 'QuotaExceededError');
    assert.ok(saveHealth.failedAt > 0);
    assert.equal(JSON.parse(store.get(charKey(0, 0))).gold, 10);
    ls.full = false;
    assert.equal(saveGame(a), true);
    assert.equal(saveHealth.ok, true);
    assert.equal(saveHealth.fails, 0);
    assert.equal(saveHealth.why, null);
  });
});

test('every save carries its version; the hero and world in play do not', () => {
  withStore((store) => {
    createWorldFile(0, 'Snail Hollow');
    saveGame(hero('Ann', 0, 0));
    assert.equal(JSON.parse(store.get(charKey(0, 0))).saveVersion, SAVE_VERSION);
    assert.equal(JSON.parse(store.get(W0)).saveVersion, SAVE_VERSION);
    globalThis.localStorage = { ...globalThis.localStorage };
    assert.equal('saveVersion' in loadGame(0, 0), false);
    assert.equal('saveVersion' in loadWorld(0), false);
  });
});

test('a save from before versions loads as it always did', () => {
  withStore((store) => {
    createWorldFile(0, 'Snail Hollow');
    saveGame(hero('Ann', 0, 0));
    const now = loadGame(0, 0);
    // The same save without its version, as written before this change.
    const old = JSON.parse(store.get(charKey(0, 0)));
    delete old.saveVersion;
    const oldWorld = JSON.parse(store.get(W0));
    delete oldWorld.saveVersion;
    withStore((s2) => {
      s2.set('twzt-files-v1', '1');
      s2.set(W0, JSON.stringify(oldWorld));
      s2.set(charKey(0, 0), JSON.stringify(old));
      const then = loadGame(0, 0);
      assert.equal(then.name, 'Ann');
      assert.deepEqual(Object.keys(then).sort(), Object.keys(now).sort());
      assert.equal(saveHealth.restored.length, 0);
    });
  });
});

test('fields kept for later work (friend code, friends, door, towns) survive saving and loading', () => {
  withStore(() => {
    const w = createWorldFile(0, 'Snail Hollow');
    w.net = { code: 'TENGU-1234', secret: 'k', friends: [{ code: 'TENGU-9', key: 'p' }], door: 'friends' };
    const a = hero('Ann', 0, 0);
    a.towns = ['harbor', 'peak'];
    saveGame(a);
    globalThis.localStorage = { ...globalThis.localStorage };
    assert.deepEqual(loadWorld(0).net, w.net);
    assert.deepEqual(loadGame(0, 0).towns, ['harbor', 'peak']);
  });
});

test('a save file written out and read back in is the same world and heroes, secret key and all', () => {
  withStore((store) => {
    const w = createWorldFile(0, 'Snail Hollow');
    w.net = { code: 'TENGU-1234', secret: 'k' };
    const a = hero('Ann', 0, 0);
    a.gold = 77;
    a.towns = ['harbor'];
    saveGame(a);
    saveGame(hero('Bo', 0, 2));
    const text = exportWorld(0);
    const got = JSON.parse(text);
    assert.equal(got.tengu, 'save');
    assert.equal(got.version, SAVE_VERSION);
    assert.equal(got.world.net.secret, 'k');
    assert.deepEqual(importWorld(text, 1), { ok: true, why: null });
    const [x, , y] = worldChars(1);
    assert.equal(loadWorld(1).name, 'Snail Hollow');
    assert.deepEqual(loadWorld(1).net, w.net);
    assert.equal(x.name, 'Ann');
    assert.equal(x.gold, 77);
    assert.deepEqual(x.towns, ['harbor']);
    assert.equal(x.file, 1);
    assert.equal(y.name, 'Bo');
    assert.equal(worldChars(1)[1], null);
    // (The original is left as it was.)
    assert.equal(loadGame(0, 0).file, 0);
    assert.ok(store.has(W0));
  });
});

test('a file that is not a save, is from a newer game, or would overwrite a file is refused with nothing written', () => {
  withStore((store) => {
    createWorldFile(0, 'Snail Hollow');
    saveGame(hero('Ann', 0, 0));
    const text = exportWorld(0);
    const before = new Map(store);
    const newer = JSON.stringify({ ...JSON.parse(text), version: SAVE_VERSION + 1 });
    const broken = JSON.parse(text);
    broken.heroes[0].inventory = 'nope';
    broken.heroes[0].equipment = 5;
    broken.heroes[0].level = { a: 1 };
    const cases = [
      ['hello', 'not a save'],
      ['{"tengu":"save"}', 'not a save'],
      [JSON.stringify({ tengu: 'other', version: 1, world: {}, heroes: [] }), 'not a save'],
      [newer, 'newer'],
      [text, 'not empty'],
      ['x'.repeat(9 * 1024 * 1024), 'not a save'],
    ];
    for (const [t, why] of cases) assert.deepEqual(importWorld(t, why === 'not empty' ? 0 : 2), { ok: false, why });
    assert.deepEqual(new Map(store), before);
    // A world whose chest won't read is damaged: nothing of it stays.
    const bad = JSON.parse(text);
    bad.world.storage = { equip: 5 };
    assert.deepEqual(importWorld(JSON.stringify(bad), 2), { ok: false, why: 'damaged' });
    assert.deepEqual([...store.keys()].filter((k) => k.startsWith('twzt-w2')), []);
    assert.equal(loadWorld(2), null);
  });
});

test('writing a save file out with no room to save is still refused cleanly on import', () => {
  withStore((store, ls) => {
    createWorldFile(0, 'Snail Hollow');
    saveGame(hero('Ann', 0, 0));
    const text = exportWorld(0);
    ls.full = true;
    assert.deepEqual(importWorld(text, 1), { ok: false, why: 'storage' });
    ls.full = false;
    assert.deepEqual([...store.keys()].filter((k) => k.startsWith('twzt-w1')), []);
  });
});
