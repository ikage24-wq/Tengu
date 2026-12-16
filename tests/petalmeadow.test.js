// Painted Petal Meadow (render/petalmeadow/, remade from scratch 2026-12-16, docs/remakes/petal-meadow.md). Everything
// it paints is read from its map (layout.js layoutOf: scenery, platforms by `art`, ropes, lamps, doors, spots), so what's
// edited in the studio is what the game draws (the player: "the props and legit everything needs to be controlled by
// the studio"). These hold the map's own data together: every ledge painted and grown from something, every climb
// starting and ending on a floor, the bells close enough to jump, the Sleeper's face clear, the doors painted, what the
// game needs still there, nothing overlapping or floating, and no position left as a number in the art's code.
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
const onGround = (x, y) => Math.abs(L.groundY(x) - y) < 1.5;
const onLedge = (x, y, pad = 0) => M.platforms.some((p) => p.y === y && x >= p.x + pad && x <= p.x + p.w - pad);

test('every ledge is painted as something it grows out of', () => {
  for (const p of M.platforms) {
    assert.ok(p.bare, 'the meadow paints its own ledges');
    assert.ok(['cup', 'leaf', 'bell', 'lookout', 'pad'].includes(p.art), `the ledge at ${p.x},${p.y} has no painted look`);
  }
  for (const [x0, x1, y] of L.LEAVES) assert.ok(Math.min(Math.abs(L.stemX(y) - x0), Math.abs(L.stemX(y) - x1)) < 70, `the leaf at ${y} reaches the Sleeper's stem`);
  for (const [x0, x1, y] of L.BELLS) assert.ok(Math.min(Math.abs(L.FOX - x0), Math.abs(L.FOX - x1)) < 46, `the bell at ${y} reaches the foxglove's stem`);
  for (const [x0, x1, y] of L.CUPS) assert.ok(L.groundY((x0 + x1) / 2) - y > 70, `the poppy at ${y} has room for its stem`);
  const [l0, l1] = L.LOOKOUT;
  assert.ok(Math.abs(L.FOX - (l0 + l1) / 2) < 40, 'the deck sits on the foxglove');
});

test('the bells climb to the deck: each a held jump from the last', () => {
  const steps = [[M.terrain[0][0], M.width, L.groundY(L.FOX)], ...L.BELLS, L.LOOKOUT].sort((a, b) => b[2] - a[2]);
  for (let i = 1; i < steps.length; i++) {
    const [a, b] = [steps[i - 1], steps[i]];
    assert.ok(a[2] - b[2] <= 90, `from ${a[2]} up to ${b[2]} is within a jump`);
    assert.ok(Math.max(0, b[0] - a[1], a[0] - b[1]) <= 44, `from ${a[2]} across to ${b[2]} is within a jump`);
  }
});

test("nothing stands in front of the Sleeper's face", () => {
  const { x, y } = L.HEAD;
  const r = 52;
  for (const [x0, x1, ly] of L.LEAVES) assert.ok(ly > y + r + 60 || ly < y - r || x1 < x - r || x0 > x + r, `the leaf at ${ly} is clear of her face`);
  const z = L.THREAD;
  const at = z.y1 + ((z.y2 - z.y1) * (x - z.x1)) / (z.x2 - z.x1);
  assert.ok(at > y + r, 'the thread runs under her chin');
  assert.ok(onLedge(z.x1, z.y1 + z.hang) && onLedge(z.x2, z.y2 + z.hang), 'and from a floor to a floor');
});

test('every climb starts on a ledge and ends on a floor', () => {
  assert.equal(M.look.ropes, 'painted');
  for (const r of M.ropes) {
    assert.ok(onLedge(r.x, r.top, 4), `the climb at ${r.x} hangs from nothing`);
    assert.ok(onLedge(r.x, r.bottom, 4) || onGround(r.x, r.bottom), `the climb at ${r.x} ends in the air`);
  }
  const u = L.WARM;
  assert.ok(onLedge(u.x, u.bottom) && M.platforms.some((p) => p.art === 'leaf' && p.y > u.top && p.y < u.top + 40 && u.x > p.x && u.x < p.x + p.w), 'the warm air lifts you from one leaf to the next');
  assert.equal(u.x, L.HIVE.x, 'and it comes up out of the hive');
});

test('the petals are easy to run on: no slope steeper than 0.65, but for the pond', () => {
  for (let i = 1; i < M.terrain.length; i++) {
    const [[a, y], [b, z]] = [M.terrain[i - 1], M.terrain[i]];
    if (a >= L.POND.x1 - 4 && b <= L.POND.x2 + 4) continue;
    assert.ok(Math.abs(z - y) / (b - a) <= 0.65, `the slope at ${a} is too steep`);
  }
});

test('the doors are painted doorways (no swirls), their names only up close', () => {
  for (const p of M.portals) assert.ok(p.way && p.signed && p.wipe && p.art?.kind, `${p.id} is a painted doorway`);
  assert.ok(!M.portals.some((p) => p.homestone), 'no homestone');
  const [l0, l1, ly] = L.LOOKOUT;
  const north = M.portals.find((p) => p.id === 'north');
  assert.ok(north.y === ly && north.x > l0 + 30 && north.x < l1 - 30, 'the canyon gate stands on the deck');
});

test('what the game needs here survived the remake', () => {
  assert.equal(M.nest.x, L.HIVE.x);
  assert.ok(onGround(M.nest.x, M.nest.y), 'the Queen Bee bursts out onto the petals');
  assert.ok(L.HIVE.bottom <= L.groundY(L.HIVE.x) - 60, 'a player walks under the hive');
  assert.equal(ESCORTS.story_1_baby.hide.x, L.BUSH, 'the shy Mochi hides behind the bush');
  const f = SPOTS.meadow1[0];
  assert.ok(f.x >= L.PAD[0] && f.x <= L.PAD[1] && f.y === L.PAD[2], 'fishing off the lily pad');
  assert.ok(f.bx > L.PAD[1] && f.bx < L.POND.x2, 'into open water');
  for (const n of NODES.meadow1) assert.ok(onLedge(n.x, n.y, 8) || onGround(n.x, n.y), `gathering spot at ${n.x},${n.y} floats`);
  for (const s of M.spawns) assert.ok(onLedge(s.x, s.y) || onGround(s.x, s.y), `${s.mob} at ${s.x},${s.y} floats`);
});

test('nothing in the meadow overlaps, floats or blocks (the crowding check)', () => {
  assert.deepEqual(crowdingOf(M).map((f) => f.what), []);
});

test('the art keeps no positions of its own: everything placed comes from the map', () => {
  const src = ['index.js', 'flowers.js', 'ground.js', 'back.js'].map((f) => fs.readFileSync(new URL(`../src/render/petalmeadow/${f}`, import.meta.url), 'utf8')).join('\n');
  const placed = [...M.scenery.map((s) => s.x), ...M.platforms.map((p) => p.x), ...M.lamps.map((l) => l.x), ...M.portals.map((p) => p.x), M.nest.x, L.HEAD.x].filter((n) => n > 400);
  for (const n of new Set(placed)) assert.ok(!new RegExp(`\\b${n}\\b`).test(src), `the art still places something at ${n}`);
});
