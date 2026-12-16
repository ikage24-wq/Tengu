// Clover Hills (remade from scratch 2026-12-16, docs/remakes/clover-hills.md): the barn that burst with hay, the mill
// that became a washing line, the giants under the field. Everything painted is read from its map (layout.js), so these
// hold the map's own data together: every ledge painted as what it is, every climb from a floor to a floor, what hangs
// over what, what the game needs still there, and nothing overlapping or floating.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { SPOTS } from '../src/data/fishing.js';
import { surfacesOf, driftOffset } from '../src/world/physics.js';
import { layoutOf } from '../src/render/cloverhills/layout.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';

const M = MAPS.meadow2;
const L = layoutOf(M);
const S = surfacesOf(M);
const onFloor = (x, y) => S.some((s) => x >= s.x1 && x <= s.x2 && Math.abs(s.yAt(x) - y) < 2);

test('every ledge is painted as what it is', () => {
  assert.equal(M.look.painted, 'cloverhills');
  for (const p of M.platforms) {
    assert.ok(p.bare, 'the farm paints its own ledges');
    assert.ok(['roof', 'hay', 'loft', 'trolley', 'stage', 'sail', 'basket', 'crates', 'carrot', 'jetty'].includes(p.art), `the ledge at ${p.x},${p.y} has no painted look`);
  }
});

test('every climb starts on a floor and ends on a floor; each hatch is one', () => {
  assert.equal(M.look.ropes, 'painted');
  for (const r of M.ropes) {
    assert.ok(onFloor(r.x, r.top), `the climb at ${r.x} hangs from nothing`);
    assert.ok(onFloor(r.x, r.bottom), `the climb at ${r.x} ends in the air`);
  }
  assert.equal(L.HATCHES.length, 2);
});

test('the hill carries its shelves and its barn; the mill carries its sail, stage and basket', () => {
  const side = (l, y) => {
    const i = Math.max(1, l.findIndex((q) => q[1] >= y));
    const [a, b] = [l[i - 1], l[i]];
    return a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]);
  };
  for (const [a, b, y] of L.HAY) {
    if (y <= L.HILL.top + 4) continue;
    assert.ok(a > side(L.HILL.left, y) - 26 && b < side(L.HILL.right, y) + 26, `the shelf at ${y} sticks out of the hill`);
  }
  const top = L.HAY.at(-1);
  assert.equal(L.BARN.foot, top[2]);
  assert.ok(L.BARN.x - L.BARN.w / 2 > top[0] && L.BARN.x + L.BARN.w / 2 < top[1], 'the barn stands on the top of the hay');
  for (const q of [L.STAGE, L.SAIL, L.BASKET]) assert.ok(q[0] < L.MILL.x && q[1] > L.MILL.x);
  assert.equal(L.SAIL[2], L.MILL.hub);
});

test('the trolley comes within a step of the hill at one end and of the sail at the other', () => {
  const T = L.TROLLEY;
  assert.equal(Math.round(driftOffset(T, 0)), 0);
  const gap = (a, b) => Math.max(0, Math.max(a[0], b[0]) - Math.min(a[1], b[1]));
  assert.ok(L.HAY.some(([a, b, y]) => Math.abs(y - T.y) <= 86 && gap([a, b], [T.x, T.x + T.w]) <= 44));
  const far = T.x + T.drift.dx;
  assert.ok(T.y - L.SAIL[2] <= 86 && gap(L.SAIL, [far, far + T.w]) <= 44);
  // nothing stands in its way
  for (const [a, b, y] of [...L.HAY, L.STAGE, L.SAIL]) if (Math.abs(y - T.y) < 12) assert.ok(b <= T.x || a >= far + T.w);
});

test('under every little top in the field its giant hangs in the cellar, clear of the ways down and of each other', () => {
  assert.equal(L.CROPS.length, 12);
  const C = L.CELLAR;
  const q = L.CROPS.slice().sort((a, b) => a.x - b.x);
  q.forEach((c, i) => {
    assert.ok(c.x - c.r > C.x0 && c.x + c.r < C.x1, `the ${c.veg} at ${c.x} grows into the wall`);
    for (const h of L.HATCHES) assert.ok(Math.abs(h - c.x) >= c.r + 20, `the ${c.veg} at ${c.x} hangs in the hatch's way`);
    if (i) assert.ok(c.x - c.r * 0.8 >= q[i - 1].x + q[i - 1].r * 0.8, `the ${c.veg} at ${c.x} grows into the ${q[i - 1].veg}`);
  });
});

test('the doors are painted doorways (no swirls), standing on the ground', () => {
  for (const p of M.portals) {
    assert.ok(p.way && p.signed && p.wipe && p.art?.kind, `${p.id} is a painted doorway`);
    assert.ok(onFloor(p.x, p.y), `${p.id} stands on a floor`);
  }
});

test('what the game needs here survived the remake', () => {
  assert.equal(M.nest.mob, 'macgoblin');
  const top = L.HAY.find(([a, b, y]) => y === M.nest.y && M.nest.x > a && M.nest.x < b);
  assert.ok(top && top[1] - top[0] >= 480, 'Old MacGoblin has room for his fight by the barn');
  const f = SPOTS.meadow2[0];
  assert.ok(f.x >= L.JETTY[0] && f.x <= L.JETTY[1] && f.y === L.JETTY[2], 'fishing off the jetty');
  assert.ok(f.bx > L.POND.x1 && f.bx < L.POND.x2);
  for (const n of M.nodes) assert.ok(onFloor(n.x, n.y), `gathering spot at ${n.x},${n.y} floats`);
  for (const s of M.spawns) assert.ok(onFloor(s.x, s.y), `${s.mob} at ${s.x},${s.y} floats`);
  for (const k of ['sproutling', 'brownie', 'strawhog', 'pumpgob', 'lambkin', 'harvmouse']) assert.ok(M.spawns.some((s) => s.mob === k), `${k} still lives here`);
  assert.ok(M.spawnRule, 'spawned by the field rule (data/climb.js lay())');
  assert.ok(M.spawns.some((s) => s.y === L.CELLAR.floor) && M.spawns.some((s) => s.y === L.FY) && M.spawns.some((s) => s.y < 850), 'in the cellar, the field and up on the hay');
});

test('no slope in the field is too steep to run up', () => {
  for (let i = 1; i < M.terrain.length; i++) {
    const [a, b] = [M.terrain[i - 1], M.terrain[i]];
    if (a[0] !== b[0]) assert.ok(Math.abs((b[1] - a[1]) / (b[0] - a[0])) <= 0.65);
  }
});

test('nothing on the farm overlaps, floats or blocks (the crowding check)', () => {
  assert.deepEqual(crowdingOf(M).map((f) => f.what), []);
});

test('the art keeps no positions of its own: everything placed comes from the map', () => {
  const src = fs.readFileSync(new URL('../src/render/cloverhills/index.js', import.meta.url), 'utf8');
  for (const n of ['1475', '2700', '2300', '158', '1140', '2958', '1270', '1908', '2556']) assert.ok(!new RegExp(`\\b${n}\\b`).test(src), `index.js still places something at ${n}`);
});
