// The feel list's batch 5 helpers: lamps follow the hour (item 25), a townsperson waves once as she comes near
// (item 24), and the props stand in the same spots however often they're asked for (item 27 uses them).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lightsOf, propSpots, THEMES } from '../src/render/scenery.js';
import { noticeWave } from '../src/render/hero.js';
import { MAPS } from '../src/data/maps.js';
import { TRY } from '../src/core/tryouts.js';

test('lamps are dark by day, come on through dusk, and are always lit indoors', () => {
  assert.equal(lightsOf({ night: 0 }), 0);
  assert.ok(lightsOf({ night: 0.3 }) > 0 && lightsOf({ night: 0.3 }) < 1);
  assert.equal(lightsOf({ night: 1 }), 1);
  assert.equal(lightsOf({ night: 0, indoor: true }), 1);
});

test('a townsperson waves once as she comes near, not again till she has been away a while', () => {
  // (the wave is switched off in the game, 2026-12-13; its rule is still checked with it on)
  const was = TRY.waves;
  TRY.waves = true;
  const key = `test|${Math.random()}`;
  assert.equal(noticeWave(key, false, 1, 100), null);
  assert.equal(noticeWave(key, true, 1, 100).kind, 'wave');
  assert.ok(noticeWave(key, true, 1, 101), 'the wave plays on');
  assert.equal(noticeWave(key, true, 1, 103), null, 'and ends');
  noticeWave(key, false, 1, 104);
  assert.equal(noticeWave(key, true, 1, 106), null, 'too soon to wave again');
  noticeWave(key, false, 1, 120);
  assert.equal(noticeWave(key, true, 1, 121).kind, 'wave');
  TRY.waves = was;
});

test('the props stand where they did, asked once or again', () => {
  const map = MAPS.hollow_gate; // (one that still has the old scattered props: the painted maps have none)
  const t = { ...THEMES[map.theme], ...(map.look ?? {}) };
  const a = propSpots(map, t).map((p) => `${p.kind}@${Math.round(p.wx)}`);
  const b = propSpots(map, { ...t }).map((p) => `${p.kind}@${Math.round(p.wx)}`);
  assert.ok(a.length > 0);
  assert.deepEqual(a, b);
});
