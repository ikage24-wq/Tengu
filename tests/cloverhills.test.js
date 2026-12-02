// Painted Clover Hills (render/cloverhills/, the 2026-12-02 remake, docs/remakes/clover-hills.md, "A, Barn Hill").
// Everything it paints is read from its map (layout.js layoutOf: scenery, platforms by `art`, ropes, lamps, doors,
// spots), so what's edited in the studio is what the game draws. These hold the map's own data together: every ledge
// painted as what it is, every climb from a floor to a floor, the doors painted, the barn's loft under its door, the
// rooster's farm puppets, what the game needs still there, nothing overlapping or floating, and no position left as a
// number in the art's code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { SPOTS } from '../src/data/fishing.js';
import { layoutOf } from '../src/render/cloverhills/layout.js';
import { barnTall } from '../src/render/cloverhills/farm.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';

const M = MAPS.meadow2;
const L = layoutOf(M);
const floors = [...M.platforms.map((p) => ({ x: p.x, y: p.y, w: p.w })), { x: 0, y: L.GY, w: L.WIDTH }];
const onFloor = (x, y, pad = 0) => floors.some((f) => f.y === y && x >= f.x + pad && x <= f.x + f.w - pad);

test('every ledge is painted as what it is', () => {
  assert.equal(M.look.painted, 'cloverhills');
  for (const p of M.platforms) {
    assert.ok(p.bare, 'the farm paints its own ledges');
    assert.ok(['field', 'terrace', 'loft', 'shelf', 'lip'].includes(p.art), `the ledge at ${p.x},${p.y} has no painted look`);
  }
  // the fields run edge to edge but for the trapdoor holes; each terrace stands on the one below it
  assert.equal(L.FIELDS[0][0], 0);
  assert.equal(L.FIELDS.at(-1)[1], L.WIDTH);
  const T = L.TERRACES.slice().sort((a, b) => b[2] - a[2]);
  T.forEach(([a, b, y], i) => {
    const below = i === 0 ? L.FIELDS.find(([f0, f1]) => a >= f0 && b <= f1) : T[i - 1];
    assert.ok(below && a >= below[0] && b <= below[1], `the terrace at ${y} stands on the floor below it`);
  });
  for (const [s0, s1, y] of L.SHELVES) assert.ok(s0 >= L.CELLAR.x0 && s1 <= L.CELLAR.x1 && y > L.CELLAR.top + 40, `the shelf at ${s0} is inside the cellar`);
});

test('every climb starts on a floor and ends on a floor; each trapdoor has its ladder', () => {
  assert.equal(M.look.ropes, 'painted');
  for (const r of M.ropes) {
    assert.ok(onFloor(r.x, r.top), `the climb at ${r.x} hangs from nothing`);
    assert.ok(onFloor(r.x, r.bottom), `the climb at ${r.x} ends in the air`);
  }
  // (each hangs from its trapdoor's frame at the hole's west edge, so you climb on and off it from the field)
  for (const [a, b] of L.HOLES) assert.ok(M.ropes.some((r) => ((r.x >= a - 16 && r.x < a) || (r.x > b && r.x <= b + 16)) && r.top === L.FY && r.bottom === L.GY), `the trapdoor at ${a} has its ladder down`);
});

test("the barn's loft landing sits under its loft door, its ladder leaning up to it", () => {
  const [l0, l1, ly] = L.LOFT;
  const H = barnTall(L.BARN.w);
  const doorBottom = L.BARN.foot - H - L.BARN.w * 0.42 * 0.05;
  assert.ok(Math.abs(ly - doorBottom) < 6, `the landing (${ly}) is under the loft door (${Math.round(doorBottom)})`);
  assert.ok(l0 > L.BARN.x - L.BARN.w / 2 && l1 < L.BARN.x + L.BARN.w / 2, 'the landing is on the barn');
  assert.ok(M.ropes.some((r) => r.ladder && r.top === ly && r.bottom === L.BARN.foot && r.x > l0 && r.x < l1), 'a ladder leans up to it');
});

test('the doors are painted doorways (no swirls), standing on the fields', () => {
  for (const p of M.portals) {
    assert.ok(p.way && p.signed && p.wipe && p.art?.kind, `${p.id} is a painted doorway`);
    assert.ok(onFloor(p.x, p.y), `${p.id} stands on a floor`);
  }
  assert.ok(!M.portals.some((p) => p.homestone), 'no homestone');
});

test('what the game needs here survived the remake', () => {
  assert.equal(M.nest.mob, 'macgoblin');
  assert.equal(M.nest.x, L.BARN.x);
  assert.equal(M.nest.y, L.BARN.foot, 'Old MacGoblin stomps out of the barn onto the hilltop');
  const top = L.TERRACES.find(([, , y]) => y === L.BARN.foot);
  assert.ok(top[1] - top[0] >= 480, 'room for his fight on the hilltop');
  const f = SPOTS.meadow2[0];
  assert.ok(L.LIP && f.x >= L.LIP.x && f.x <= L.LIP.x + L.LIP.w && f.y === L.LIP.y, 'fishing off the spring\'s stone lip');
  assert.ok(f.bx > L.SPRING.x1 && f.bx < L.SPRING.x2);
  for (const n of M.nodes) assert.ok(onFloor(n.x, n.y, 8), `gathering spot at ${n.x},${n.y} floats`);
  for (const s of M.spawns) assert.ok(onFloor(s.x, s.y), `${s.mob} at ${s.x},${s.y} floats`);
  // the old map's monsters per screen kept (16 spots on 1700 wide; the recipe's 4b)
  assert.ok(M.spawns.length / M.width >= 16 / 1700 - 0.0005, 'as many monsters per screen as before');
  for (const k of ['sproutling', 'brownie', 'strawhog', 'pumpgob', 'lambkin', 'harvmouse']) assert.ok(M.spawns.some((s) => s.mob === k), `${k} still lives here`);
});

test('nothing on the farm overlaps, floats or blocks (the crowding check)', () => {
  assert.deepEqual(crowdingOf(M).map((f) => f.what), []);
});

test('the art keeps no positions of its own: everything placed comes from the map', () => {
  for (const f of ['index.js', 'farm.js']) {
    const src = fs.readFileSync(new URL(`../src/render/cloverhills/${f}`, import.meta.url), 'utf8');
    // (the map's places: the barn at 1300, the oak at 2140, the haystack at 2420, the cow at 360, the scarecrow at 150)
    for (const n of ['1300', '2140', '2420', '360', '1250', '2000']) assert.ok(!new RegExp(`\\b${n}\\b`).test(src), `${f} still places something at ${n}`);
  }
});

// (2026-12-02, the player: the cellar ended short of the map, so you could walk on into solid earth)
test('the painted cellar covers every bit of its floor you can walk on', () => {
  assert.ok(L.CELLAR.x0 <= 0 && L.CELLAR.x1 >= L.WIDTH, 'the cellar runs the whole floor, edge to edge');
});

// (2026-12-02, the player: "fix spawn rules in this map, spawn field monsters ... it's the whole map")
test('its monsters spawn by the field rule, on every floor', () => {
  assert.ok(M.spawnRule, 'spawned by the field rule (data/climb.js lay()), not placed by hand');
  for (const f of [...L.FIELDS, ...L.TERRACES].filter(([a, b]) => b - a >= 160)) assert.ok(M.spawns.some((s) => s.y === f[2] && s.x >= f[0] && s.x <= f[1]), `the floor ${f[0]}-${f[1]} at ${f[2]} has monsters`);
  assert.ok(M.spawns.some((s) => s.y === L.GY), 'the cellar floor has monsters');
});
