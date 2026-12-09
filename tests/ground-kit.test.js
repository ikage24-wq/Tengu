// The ground kit (src/render/groundkit.js) on every painted map's own data: the Frozen Peak's joins are where its art
// needs them, and on every map the floor-variety spots sit inside their floor, off the ways out and the climbs' feet,
// never on water, never on each other.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../src/data/maps.js';
import { surfaces, joinsOf, dressing } from '../src/render/groundkit.js';

const has = (J, type, x, y) => J.some((j) => j.type === type && Math.abs(j.x - x) < 2 && Math.abs(j.y - y) < 30);

test("the Frozen Peak: its pond's banks, the warm pond's rims, its mirror pool, its ledges' tips and walls, its ladders", () => {
  const J = joinsOf(MAPS.peak);
  assert.ok(has(J, 'step', 2716, 2000) && has(J, 'step', 2884, 2000), 'the frozen pond banks');
  assert.ok(has(J, 'meet', 1270, 1640) && has(J, 'meet', 1530, 1640), "the warm pond's rims");
  assert.ok(has(J, 'meet', 1420, 400) && has(J, 'meet', 1580, 400), "the mirror pool's rims");
  // (a ledge on the west face has the mountain to its east: its east end is a wall, its west end its tip)
  assert.ok(has(J, 'end', 480, 1360) && has(J, 'wall', 860, 1360), 'the lowest west ledge');
  assert.ok(has(J, 'wall', 2140, 1360) && has(J, 'end', 2520, 1360), 'the lowest east ledge');
  for (const r of MAPS.peak.ropes) assert.ok(has(J, 'foot', r.x, r.bottom) && has(J, 'top', r.x, r.top), `the ladder at ${r.x}`);
});

test('on every painted map: variety spots inside their floor, off water, doors, climbs and each other', () => {
  const kinds = [{ kind: 'mat', w: 40 }, { kind: 'rut', w: 60 }, { kind: 'puddle', w: 24 }];
  let n = 0;
  for (const [id, map] of Object.entries(MAPS)) {
    if (!map.look?.painted) continue;
    const all = [];
    for (const s of surfaces(map)) {
      const D = dressing(map, s, { kinds });
      if (s.from === 'water') assert.equal(D.length, 0, `${id}: dressed its water`);
      for (const d of D) {
        assert.ok(d.x - d.w / 2 >= s.x0 && d.x + d.w / 2 <= s.x1, `${id}: ${d.kind} at ${d.x} hangs off its floor`);
        for (const p of map.portals ?? []) if (Math.abs(p.y - s.y) <= 30) assert.ok(Math.abs(d.x - p.x) >= 40 + d.w / 2, `${id}: ${d.kind} at ${d.x} in a doorway`);
        for (const r of map.ropes ?? []) if (Math.abs(r.bottom - s.y) <= 30) assert.ok(Math.abs(d.x - r.x) >= 24 + d.w / 2, `${id}: ${d.kind} at ${d.x} at a climb's foot`);
        all.push(d);
      }
    }
    for (const a of all) for (const b of all) if (a !== b && Math.abs(a.y - b.y) < 10) assert.ok(Math.abs(a.x - b.x) >= (a.w + b.w) / 2, `${id}: two spots overlap at ${a.x}`);
    assert.ok(joinsOf(map).length > 0, `${id}: no joins found`);
    n++;
  }
  assert.ok(n >= 10, `only ${n} painted maps`);
});

test("the Manor gate's ramps: a toe at each foot, a brow at each top", () => {
  const J = joinsOf(MAPS.manor_gate).filter((j) => j.type === 'bend');
  const at = (x) => J.find((j) => j.x === x)?.over;
  assert.equal(at(620), -1);
  assert.equal(at(820), 1);
  assert.equal(at(1220), -1);
  assert.equal(at(1440), 1);
});
