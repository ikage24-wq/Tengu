// Nothing stands on top of anyone (tools/studio/core/crowding.js; the player, 2026-12-02, after a gathering bush landed
// in Kestrel's face and a water wheel was drawn over a bridge's end): every map is clear, and the check catches each
// kind of crowding it is there for.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crowdingAll, crowdingOf } from '../tools/studio/core/crowding.js';
import { NODES } from '../src/data/gathering.js';
import { ROOMS } from '../src/data/rooms/index.js';

test('every map: no spot on a person, nobody in a doorway or on each other, no prop over a person, door or bridge end', () => {
  const found = crowdingAll();
  assert.deepEqual(found.map((f) => `${f.map}: ${f.what}`), []);
});

test('the check catches a spot on a person, a person in a doorway, two people together, a prop over a bridge end', () => {
  const map = {
    id: '__crowd', width: 1000, groundY: 480, terrain: [[0, 480], [1000, 480]],
    npcs: [{ id: 'a', x: 300 }, { id: 'b', x: 315 }, { id: 'c', x: 610 }],
    portals: [{ id: 'door', x: 600, y: 480, label: 'Door' }],
    platforms: [{ x: 700, y: 480, w: 150, style: 'planks', walkOn: true }],
  };
  NODES.__crowd = [{ kind: 'herb', x: 320, y: 480 }];
  ROOMS.__crowd = { layers: { back: [], mid: [{ id: 'w', piece: 'water_wheel_1', x: 850, y: 478 }], front: [] }, lights: [], life: [] };
  try {
    const what = crowdingOf(map).map((f) => f.what).join(' | ');
    assert.match(what, /spot stands on a/);
    assert.match(what, /c stands in the Door doorway/);
    assert.match(what, /a and b stand on top of each other/);
    assert.match(what, /covers the end of a bridge/);
  } finally {
    delete NODES.__crowd;
    delete ROOMS.__crowd;
  }
});
