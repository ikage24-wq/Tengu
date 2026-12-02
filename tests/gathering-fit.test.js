// Gathering and fishing spots sit where they belong (2026-12-02, the player: "place gathering spots, trees, ores,
// fishing in a fitting place, not just placing them randomly"). A painted map says where each kind may sit
// (render/<map>/layout.js sourcesOf: ore and herbs on the open field, wood under a cherry, honey under the hive,
// fruit on a cherry's bough, fish at the jetty's end) and draws each spot's own place where it is (the boulders, the
// fallen bough, the clover patch), so a spot moved in the studio brings its place along, and must stay where it fits.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PAINTED_LAYOUTS } from '../tools/studio/core/crowding.js';
import { MAPS } from '../src/data/maps.js';
import { NODES } from '../src/data/gathering.js';
import { SPOTS } from '../src/data/fishing.js';

// Painted maps made before this rule, whose spots still need their own places (a follow-up; may only shrink).
const NOT_YET = ['sprout'];

test('every gathering and fishing spot on a painted map sits where its kind belongs', () => {
  for (const [paint, lay] of Object.entries(PAINTED_LAYOUTS)) {
    const map = Object.values(MAPS).find((m) => m.look?.painted === paint);
    if (NOT_YET.includes(map.id)) continue;
    assert.ok(lay.sourcesOf, `${map.id} says where each kind of spot belongs`);
    const places = lay.sourcesOf(map);
    const spots = [...(NODES[map.id] ?? []).map((n) => ({ kind: n.kind, x: n.x, y: n.y })), ...(SPOTS[map.id] ?? []).map((f) => ({ kind: 'fish', x: f.x, y: f.y }))];
    for (const s of spots) {
      const home = places.find((q) => q.kind === s.kind && s.x >= q.x0 && s.x <= q.x1 && Math.abs(q.y - s.y) <= 4);
      assert.ok(home, `${map.id}: the ${s.kind} spot at ${s.x},${s.y} isn't where a ${s.kind} spot belongs (${places.filter((q) => q.kind === s.kind).map((q) => q.name).join(', ') || 'nowhere on this map'})`);
    }
  }
});

test('the maps still waiting only get fewer', () => {
  assert.ok(NOT_YET.length <= 1);
});
