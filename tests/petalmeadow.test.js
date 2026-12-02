// Painted Petal Meadow (render/petalmeadow/, the 2026-12-02 remake, docs/remakes/petal-meadow.md). Everything it
// paints is read from its map (layout.js layoutOf: scenery, platforms by `art`, ropes, lamps, doors, spots), so what's
// edited in the studio is what the game draws (the player: "the props and legit everything needs to be controlled by
// the studio"). These hold the map's own data together: every ledge painted and grown from something, every climb
// starting and ending on a floor, the doors painted, the head clear of the top leaf, what the game needs still there,
// nothing overlapping or floating, and no position left as a number in the art's code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { NODES } from '../src/data/gathering.js';
import { SPOTS } from '../src/data/fishing.js';
import { ESCORTS } from '../src/world/escort.js';
import { layoutOf } from '../src/render/petalmeadow/layout.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';

const M = MAPS.meadow1;
const L = layoutOf(M);
const ledges = [...L.LEAVES, ...L.BOUGHS, L.LOOKOUT].map(([x0, x1, y]) => ({ x: x0, y, w: x1 - x0 }));

test('every ledge is painted as something it grows out of', () => {
  for (const p of M.platforms) {
    assert.ok(p.bare, 'the meadow paints its own ledges');
    assert.ok(['bough', 'leaf', 'lookout', 'jetty'].includes(p.art), `the ledge at ${p.x},${p.y} has no painted look`);
  }
  for (const [x0, x1, y] of L.LEAVES) assert.ok(Math.min(Math.abs(L.stemX(y) - x0), Math.abs(L.stemX(y) - x1)) < 70, `the leaf at ${y} reaches the flower's stem`);
  for (const [x0, x1] of L.BOUGHS) assert.ok(L.TREES.some(([tx]) => Math.min(Math.abs(tx - x0), Math.abs(tx - x1)) < 60), `the bough at ${x0} reaches a cherry's trunk`);
  const [l0, l1] = L.LOOKOUT;
  assert.ok(Math.abs(L.PLACES.eastTree - (l0 + l1) / 2) < 120, 'the lookout sits on the east cherry');
});

test('the sleeping head hangs clear above the top leaf', () => {
  const top = Math.min(...L.LEAVES.map(([, , y]) => y));
  assert.ok(L.HEAD.y + 190 * 0.74 * 0.62 < top - 56);
});

test('every climb starts on a ledge and ends on a floor', () => {
  assert.equal(M.look.ropes, 'painted');
  const floors = [...ledges, { x: 0, y: L.GY, w: L.WIDTH }];
  for (const r of M.ropes) {
    assert.ok(floors.some((f) => f.y === r.top && r.x > f.x && r.x < f.x + f.w), `the climb at ${r.x} hangs from nothing`);
    assert.ok(floors.some((f) => f.y === r.bottom && r.x > f.x && r.x < f.x + f.w), `the climb at ${r.x} ends in the air`);
  }
});

test('the doors are painted doorways (no swirls), their names only up close', () => {
  for (const p of M.portals) assert.ok(p.way && p.signed && p.wipe && p.art?.kind, `${p.id} is a painted doorway`);
  assert.ok(!M.portals.some((p) => p.homestone), 'no homestone');
  const [l0, l1, ly] = L.LOOKOUT;
  const north = M.portals.find((p) => p.id === 'north');
  assert.ok(north.y === ly && north.x > l0 + 30 && north.x < l1 - 30, 'the canyon gate stands on the lookout');
});

test('what the game needs here survived the remake', () => {
  assert.equal(M.nest.x, L.HIVE.x);
  assert.equal(M.nest.y, L.GY);
  assert.ok(L.HIVE.bottom < L.GY - 60, 'a player walks under the hive');
  assert.equal(ESCORTS.story_1_baby.hide.x, L.PLACES.bush, 'the shy Mochi hides behind the bush');
  const f = SPOTS.meadow1[0];
  assert.ok(f.x >= L.POND.jetty[0] && f.x <= L.POND.jetty[1] && f.y === L.GY - 8, 'fishing off the jetty');
  assert.ok(f.bx > L.POND.x1 && f.bx < L.POND.x2);
  const floors = [...ledges, { x: 0, y: L.GY, w: L.POND.lip0 }];
  for (const n of NODES.meadow1) assert.ok(floors.some((fl) => fl.y === n.y && n.x > fl.x + 8 && n.x < fl.x + fl.w - 8), `gathering spot at ${n.x},${n.y} floats`);
  for (const s of M.spawns) assert.ok(floors.some((fl) => fl.y === s.y && s.x >= fl.x && s.x <= fl.x + fl.w), `${s.mob} at ${s.x},${s.y} floats`);
});

test('nothing in the meadow overlaps, floats or blocks (the crowding check)', () => {
  assert.deepEqual(crowdingOf(M).map((f) => f.what), []);
});

test('the art keeps no positions of its own: everything placed comes from the map', () => {
  const src = fs.readFileSync(new URL('../src/render/petalmeadow/index.js', import.meta.url), 'utf8');
  // (the old fixed places: the flower at 1300, the hive at 1560, the cherries at 380 and 2050, the stake, the bush)
  for (const n of ['1300', '1560', '2050', '1276', '2250', '1452']) assert.ok(!new RegExp(`\\b${n}\\b`).test(src), `index.js still places something at ${n}`);
});
