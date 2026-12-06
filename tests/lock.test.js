// The auto lock (src/render/lock.js; the player 2026-12-06: "Need to build a merge and auto lock and a lot a lot of
// placement fixes so it doesnt happen again"): every prop wholly on its floor, clear of what it mustn't touch and of
// each other; and the painted Glade's props, laid by it, all where it says, its own data needing no move.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lockAll, floorUnder, LOCK_GAP } from '../src/render/lock.js';
import { MAPS } from '../src/data/maps.js';
import { layoutOf, HALF, ROOT_REACH, PIT_BANK, STAGE_TOE_MIN } from '../src/render/glade/layout.js';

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

test("the Glade's props stand where the lock puts them, and its data needs no move", () => {
  const L = layoutOf(MAPS.glade);
  for (const o of L.LOCKS) if (!o.id.startsWith('chair')) {
    assert.ok(!o.why, `${o.id}: ${o.why}`);
    assert.equal(o.moved, 0, `${o.id} sits ${o.moved} px off where the lock would put it (move it in the map's data)`);
  }
  // the chairs: a seat row each, none pressed against another or a tissue box
  assert.ok(L.CHAIRS.length >= 8, `only ${L.CHAIRS.length} flower chairs left on the rows`);
  const rowOf = (x) => L.SEATS.find(([a, b]) => x >= a && x <= b)?.[2];
  const ground = [...L.CHAIRS.map((c) => [c.x, c.y, HALF.chair]), ...L.TISSUES.map((x) => [x, rowOf(x), HALF.tissues])];
  for (const c of L.CHAIRS) for (const [x, y, h] of ground) if (x !== c.x && y === c.y) assert.ok(Math.abs(x - c.x) >= HALF.chair + h, `a chair at ${c.x} presses on something at ${x}`);
  // the fog machine off the stage tree's roots; the stage's west toe off the pit's bank stones
  for (const f of L.FOG) assert.ok(f.x - HALF.fog >= L.TREE.x + ROOT_REACH, `the fog machine at ${f.x} stands on the tree's roots`);
  assert.ok(L.STAGE[0] - L.TOES[0] >= L.PIT.x2 + PIT_BANK, "the stage's west toe lies over the pit's bank");
  assert.ok(L.TOES[0] >= STAGE_TOE_MIN, "the stage's west foot still has a toe");
});
