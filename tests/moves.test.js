// Moves made in Tengu Studio's animation editor (docs/studio.md, "Animation"; data/moves/, render/mobs/rig.js):
// a move's channels are eased between its keys (each key's ease is how it's reached), loop, hold past their
// end, and every saved move is well formed and belongs to a monster on the shared rig.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
// (the game's own order: the monsters' drawing first, then the rig it shares)
import '../src/render/monsters.js';
import { sampleMove, EASES } from '../src/render/mobs/rig.js';
import { MOVES } from '../src/data/moves/index.js';
import { MOBS } from '../src/data/mobs.js';
import { ARTS } from '../src/render/mobs/index.js';

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data', 'moves');

test("a made move's channels ease between its keys", () => {
  const mv = { len: 1, keys: [{ t: 0, ch: { arm: 0, head: 5 } }, { t: 1, ch: { arm: 10 }, ease: 'linear' }] };
  assert.equal(sampleMove(mv, 0.5).ch.arm, 5);
  assert.equal(sampleMove(mv, 0.5).ch.head, 5, 'a channel one key leaves out holds');
  assert.equal(sampleMove(mv, 3).ch.arm, 10, 'past the end it holds its last key');
  assert.equal(sampleMove({ ...mv, loop: true }, 1.25).ch.arm, 2.5, 'a loop comes round again');
  const smooth = sampleMove({ ...mv, keys: [mv.keys[0], { ...mv.keys[1], ease: 'smooth' }] }, 0.25).ch.arm;
  assert.ok(smooth > 0 && smooth < 2.5, 'smooth eases in');
  assert.equal(sampleMove({ len: 1, keys: [{ t: 0, ch: { a: 0 }, face: 'calm' }, { t: 1, ch: { a: 1 }, face: 'angry' }] }, 0.9).face, 'angry');
  for (const e of Object.values(EASES)) assert.ok(Math.abs(e(0)) < 1e-9 && Math.abs(e(1) - 1) < 1e-9, 'every ease starts at 0 and ends at 1');
});

test('every saved move is well formed, on a rigged monster', () => {
  const files = readdirSync(DIR).filter((f) => f.endsWith('.js') && f !== 'index.js').map((f) => f.slice(0, -3));
  assert.deepEqual(files.sort(), Object.keys(MOVES).sort(), 'every moves file is listed, and every listed one exists');
  for (const [id, moves] of Object.entries(MOVES)) {
    assert.ok(MOBS[id] && ARTS[MOBS[id].art]?.rig, `${id} is a monster on the shared rig`);
    for (const [name, mv] of Object.entries(moves)) {
      assert.ok(mv.len > 0, `${id}.${name} has a length`);
      assert.ok(mv.keys?.length, `${id}.${name} has keys`);
      let last = -1;
      for (const k of mv.keys) {
        assert.ok(k.t >= last && k.t >= 0 && k.t <= mv.len + 1e-6, `${id}.${name}: keys in order, within the move`);
        last = k.t;
        assert.ok(!k.ease || EASES[k.ease], `${id}.${name}: a known ease`);
        for (const v of Object.values(k.ch ?? {})) assert.ok(Number.isFinite(v), `${id}.${name}: channel goals are numbers`);
      }
    }
  }
});
