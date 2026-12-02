// Nothing stands on top of anyone (tools/studio/core/crowding.js; the player, 2026-12-02, after a gathering bush landed
// in Kestrel's face and a water wheel was drawn over a bridge's end): every map is clear, and the check catches each
// kind of crowding it is there for.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crowdingAll, crowdingOf } from '../tools/studio/core/crowding.js';
import { NODES } from '../src/data/gathering.js';
import { ROOMS } from '../src/data/rooms/index.js';
import { MAPS } from '../src/data/maps.js';
import { PLACES, TREES } from '../src/render/sproutvillage/layout.js';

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

test('a painted town: the check catches two things pressed together and people over a sign, a door or a prop', () => {
  const was = { ...PLACES };
  const npcs = MAPS.sprout.npcs;
  try {
    PLACES.stove = PLACES.fountain - 80;
    TREES.push([PLACES.kiosk, 0.6, 1]);
    MAPS.sprout.npcs = [...npcs, { id: '__a', x: PLACES.board }, { id: '__b', x: PLACES.malvina }, { id: '__c', x: PLACES.farm + 35 }, { id: '__d', x: PLACES.lulu }];
    const what = crowdingOf(MAPS.sprout).map((f) => f.what).join(' | ');
    assert.match(what, /the stove and the fountain press into each other/);
    assert.match(what, /a blossom tree's crown blocks Mira's kiosk/);
    assert.match(what, /__b stands in Malvina's tower's doorway/);
    assert.match(what, /__c stands on the farmhouse/);
    assert.doesNotMatch(what, /__a stands over/, "Posy's board keeps its sign up on its header");
    assert.doesNotMatch(what, /__d stands (over|in|on)/, 'a stall keeper stands at the counter, under its sign');
  } finally {
    Object.assign(PLACES, was);
    if (TREES.at(-1)?.[0] === PLACES.kiosk) TREES.pop();
    MAPS.sprout.npcs = npcs;
  }
});

test('a painted town: the check catches something hanging out past an edge or over a slope', () => {
  const was = PLACES.board;
  try {
    PLACES.board = 3640;
    const what = crowdingOf(MAPS.sprout).map((f) => f.what).join(' | ');
    assert.match(what, /Posy's party board hangs \d+ px in the air past an edge/);
  } finally {
    PLACES.board = was;
  }
});

// (2026-12-02, the player: door swirls hung high in their openings, "let it never happen again")
test('every door swirl rests on its floor', async () => {
  const { SWIRL_MOUTH_MAX } = await import('../src/render/portals.js');
  for (const m of Object.values(MAPS)) for (const p of m.portals ?? []) {
    if (p.mouth != null) assert.ok(p.mouth <= SWIRL_MOUTH_MAX, `${m.id}: the ${p.id} door's swirl hangs ${p.mouth - SWIRL_MOUTH_MAX} px over its floor`);
  }
});
