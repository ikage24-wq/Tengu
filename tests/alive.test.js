// Nothing painted is dead (2026-12-02, the player: "there is almost 0 life to the map, i told u clearly to add life,
// why did rules and check ignore it"). Every thing a painted map's layout lists (render/<map>/layout.js THINGS) says
// how it lives, `life`: what moves on it or what it does as you come, and the map's art does it. The only exceptions
// are the old gaps named below, which may only shrink (give one life, then take it off the list), and things still
// on purpose for the story (their `life` says so). The life probe (tools/field-stage.html `lifeProbe`) measures the
// result on screen; the map remake recipe in CLAUDE.md holds every screen to it before the player sees the map.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PAINTED_LAYOUTS } from '../tools/studio/core/crowding.js';
import { MAPS } from '../src/data/maps.js';

// Sprout Village's things painted before this rule, still waiting for their life (a follow-up).
const STILL_GAPS = { sprout: ["Mira's kiosk", "Kestrel's lodge", 'the watchtower', 'the bow rack', 'the hay bale', 'a target'] };

test('every thing on a painted map has life', () => {
  for (const [paint, lay] of Object.entries(PAINTED_LAYOUTS)) {
    const map = Object.values(MAPS).find((m) => m.look?.painted === paint);
    const gaps = STILL_GAPS[map.id] ?? [];
    for (const t of lay.thingsOf ? lay.thingsOf(map) : lay.THINGS) {
      if (gaps.includes(t.name)) continue;
      assert.ok(typeof t.life === 'string' && t.life.length > 8, `${map.id}: ${t.name} has no life`);
    }
    for (const g of gaps) assert.ok((lay.thingsOf ? lay.thingsOf(map) : lay.THINGS).some((t) => t.name === g && !t.life), `${map.id}: "${g}" has life now (or is gone): take it off STILL_GAPS`);
  }
});

test('the list of old still things only shrinks', () => {
  assert.ok(Object.values(STILL_GAPS).flat().length <= 6);
});

test('Petal Meadow has no still gaps at all', () => {
  assert.ok(!STILL_GAPS.meadow1);
  assert.ok(PAINTED_LAYOUTS.petalmeadow.thingsOf(MAPS.meadow1).every((t) => t.life));
});

// The far view counts (2026-12-02, the player: "background looks so plain and bad, with no life, please add that into
// rules and checks"): a painted map's far view (layout.js BACK) has at least four layers at their own depths, and life
// in at least three of them. Maps painted before this rule wait on the list below (may only shrink).
const BACK_GAPS = ['sprout'];
test('every painted far view has depth and life', () => {
  for (const [paint, lay] of Object.entries(PAINTED_LAYOUTS)) {
    const map = Object.values(MAPS).find((m) => m.look?.painted === paint);
    if (BACK_GAPS.includes(map.id)) continue;
    assert.ok(lay.BACK?.length >= 4, `${map.id}: its far view has ${lay.BACK?.length ?? 0} layers (four at least)`);
    assert.equal(new Set(lay.BACK.map((b) => b.f)).size, lay.BACK.length, `${map.id}: each layer at its own depth`);
    assert.ok(lay.BACK.filter((b) => b.life).length >= 3, `${map.id}: life in three far layers at least`);
  }
  assert.ok(BACK_GAPS.length <= 1);
});
