// Rootwood Hollow's repainted rooms: each one's list of what stands where (its layout.js) holds to the room itself, so
// nothing is drawn off its floor and everything in it lives.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import hollow1 from '../src/data/maps/hollow1.js';
import * as CD from '../src/render/canopydoor/layout.js';

test('the Canopy Door: everything stands on a floor, the doors and veins match the room, and everything lives', () => {
  const on = (x, y) => y === CD.GROUND || hollow1.platforms.some((p) => p.y === y && !p.drift && x >= p.x + 8 && x <= p.x + p.w - 8);
  for (const [name, list] of Object.entries({ CAPS: CD.CAPS, FERNS: CD.FERNS, BELLS: CD.BELLS })) {
    for (const [x, y] of list) assert.ok(on(x, y), `${name} at ${x},${y} stands on nothing`);
  }
  assert.ok(on(CD.NEST.x, CD.NEST.y), 'the nest stands on a limb');
  const portal = (id) => hollow1.portals.find((p) => p.id === id);
  assert.equal(portal('out').x, CD.DOOR.x);
  assert.deepEqual([portal('east').x, portal('east').y], [CD.OUT.x, CD.OUT.y]);
  // a vein of sap to every trumpet
  assert.deepEqual(hollow1.objects.map((o) => o.x).sort(), CD.VEINS.map((v) => v.to).sort());
  // no vine hangs across the root door or through the sap well
  for (const r of hollow1.ropes) {
    assert.ok(Math.abs(r.x - CD.OUT.x) > 76, `the vine at ${r.x} crosses the root door`);
    if (r.bottom === CD.GROUND) assert.ok(Math.abs(r.x - CD.WELL.x) > CD.WELL.rx, `the vine at ${r.x} hangs in the well`);
  }
  for (const thing of [CD.DOOR, CD.OUT, CD.NEST, CD.WELL, ...CD.HOLES, ...CD.RINGS]) assert.ok(thing.life, `${thing.word ?? thing.id ?? 'a thing'} says how it lives`);
  assert.equal(CD.RINGS.map((r) => r.word.slice(1)).join(' '), 'the rain was nice today');
});
