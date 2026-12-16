// The auto lock (src/render/lock.js; the player 2026-12-06: "Need to build a merge and auto lock and a lot a lot of
// placement fixes so it doesnt happen again"): every prop wholly on its floor, clear of what it mustn't touch and of
// each other.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lockAll, floorUnder, LOCK_GAP } from '../src/render/lock.js';

test('the lock slides a prop clear of a block and of the prop before it, and keeps it on its floor', () => {
  const floors = [[0, 300, 100], [300, 600, 140]];
  const got = lockAll(
    [
      { id: 'a', x: 150, half: 20 },
      { id: 'b', x: 160, half: 20 },
      { id: 'edge', x: 296, half: 20 },
      { id: 'door', x: 450, half: 20 },
    ],
    floors,
    [{ x0: 420, x1: 480, y: 140, why: 'a doorway' }],
  );
  const at = Object.fromEntries(got.map((o) => [o.id, o]));
  assert.equal(at.a.x, 150, 'the first one keeps its place');
  assert.ok(at.b.x - 20 >= at.a.x + 20 + LOCK_GAP, `the second slides clear of the first (${at.b.x})`);
  assert.ok(at.edge.x + 20 <= 300 - LOCK_GAP, `nothing hangs over its floor's edge (${at.edge.x})`);
  assert.ok(at.door.x + 20 <= 420 - LOCK_GAP || at.door.x - 20 >= 480 + LOCK_GAP, `nothing stands in a doorway (${at.door.x})`);
  for (const o of got) assert.ok(!o.why, `${o.id}: ${o.why}`);
});

test('the lock leaves out what has no room near its place, and finds the ground under a prop', () => {
  const got = lockAll([{ id: 'a', x: 50, half: 20 }, { id: 'b', x: 60, half: 20, most: 10 }], [[0, 100, 0]]);
  assert.ok(got[1].why, 'a prop with no room within its reach takes none');
  assert.deepEqual(floorUnder([[0, 100, 50], [0, 100, 200]], 40), [0, 100, 200], 'the ground is the lowest floor under it');
  assert.deepEqual(floorUnder([[0, 100, 50], [0, 100, 200]], 40, 51), [0, 100, 50], 'or the one at its own height');
});
