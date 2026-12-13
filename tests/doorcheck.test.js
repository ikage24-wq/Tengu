// The door check (tools/studio/doorcheck.cjs): its route walks real doors, new maps first, and skips the ones a door
// can't simply be walked into; its sums; the finder lists it. (Its run itself is hidden Electron: run by hand.)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { MAPS } from '../src/data/maps.js';
import { tools } from '../tools/studio/find.mjs';

const require = createRequire(import.meta.url);
const { route, median } = require('../tools/studio/doorcheck.cjs');

test("the door check's route follows real doors, mostly to maps not yet visited", () => {
  const r = route(MAPS, 'sprout', 14);
  assert.equal(r.length, 14);
  let at = 'sprout';
  for (const step of r) {
    assert.equal(step.from, at);
    const p = MAPS[at].portals.find((x) => x.id === step.portal);
    assert.equal(p.to, step.to);
    assert.ok(!p.dungeon && !MAPS[step.to].dungeon, `${step.to}: never into a dungeon, which wants a group`);
    at = step.to;
  }
  assert.ok(r.filter((s) => s.first).length >= 8, 'mostly first visits');
});

test("the door check's middle value, and the finder lists it", () => {
  assert.equal(median([3, 1, 2]), 2);
  assert.equal(median([]), null);
  assert.ok(tools().find((t) => t.run.includes('doorcheck.cjs')), 'doorcheck.cjs is in the finder');
});
