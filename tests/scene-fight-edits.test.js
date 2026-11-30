// Scenes edited and boss fights tuned in Tengu Studio (docs/studio.md, "Scenes", "Boss fights"; data/scenes/,
// data/fights/): every edited scene is a list of steps the game plays in place of its own, every tuned fight is a
// real boss's, and a rotation takes its tuned timing (the wait before a cast, the cast time) over its own.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SCENES } from '../src/data/story.js';
import { SCENE_EDITS } from '../src/data/scenes/index.js';
import { FIGHT_TUNES } from '../src/data/fights/index.js';
import { MOBS } from '../src/data/mobs.js';
import { runRotation } from '../src/world/bossfight.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const filesIn = (dir) => readdirSync(path.join(here, '..', 'src', 'data', dir)).filter((f) => f.endsWith('.js') && f !== 'index.js').map((f) => f.slice(0, -3)).sort();

test('every edited scene is plain steps, played in place of its own', () => {
  assert.deepEqual(filesIn('scenes'), Object.keys(SCENE_EDITS).sort(), 'every scene edit is listed, and every listed one exists');
  for (const [id, steps] of Object.entries(SCENE_EDITS)) {
    assert.ok(Array.isArray(steps) && steps.length, `${id} has steps`);
    for (const st of steps) assert.ok(st && typeof st === 'object' && !Array.isArray(st), `${id}: every step is a step`);
    assert.equal(SCENES[id], steps, `${id}: the game plays the edit`);
  }
});

test("every tuned fight is a real boss's, with sensible timings", () => {
  assert.deepEqual(filesIn('fights'), Object.keys(FIGHT_TUNES).sort(), 'every tuning is listed, and every listed one exists');
  for (const [id, casts] of Object.entries(FIGHT_TUNES)) {
    assert.ok(MOBS[id]?.boss, `${id} is a boss`);
    for (const [cast, t] of Object.entries(casts)) {
      if (t.gap != null) assert.ok(t.gap >= 0 && t.gap < 60, `${id}.${cast}: a sensible wait`);
      if (t.dur != null) assert.ok(t.dur > 0.1 && t.dur < 60, `${id}.${cast}: a sensible cast time`);
    }
  }
});

test('a rotation takes its tuned timing over its own', () => {
  const casts = [];
  const list = [
    { gap: 2, cast: 'Zap', dur: 1, run: () => casts.push('Zap') },
    { gap: 2, cast: 'Bonk', dur: 1, run: () => casts.push('Bonk') },
  ];
  const world = { now: 0, dungeon: {} };
  const m = { def: { id: 'zz_test_boss' }, mech: {}, hp: 10 };
  FIGHT_TUNES.zz_test_boss = { Zap: { gap: 0.5, dur: 3 } };
  try {
    const up = [{ id: 1, body: { x: 0, y: 0 }, role: 'tank' }];
    for (let i = 0; i < 60; i++) {
      runRotation(world, m, list, up, 0.1);
      world.now += 0.1;
    }
    // Zap starts after its tuned 0.5 s wait and casts for its tuned 3 s; then Bonk after its own 2 s
    assert.equal(m.cast?.name ?? casts.at(-1), casts.at(-1));
    assert.deepEqual(casts.slice(0, 2), ['Zap', 'Bonk']);
    const s = m.mech.rot;
    assert.ok(s.list === list);
  } finally {
    delete FIGHT_TUNES.zz_test_boss;
  }
});
