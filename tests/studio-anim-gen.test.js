// Tengu Studio's animation generators (docs/studio.md, "Generators"; tools/studio/core/movegen.js): a drafted
// attack winds up the other way, strikes past the rig's own attack pose and settles back to rest, timed by the
// character; idle life is a long loop of little moves at uneven times, starting and ending at rest; the loose-part
// presets are real springs; and the rig reads the studio's spring settings (data/moves/springs/).
import test from 'node:test';
import assert from 'node:assert/strict';
import { moveDraft, idleLife, TIMINGS, SPRING_PRESETS } from '../tools/studio/core/movegen.js';
import { SPRING_EDITS } from '../src/data/moves/springs/index.js';
import { MOBS } from '../src/data/mobs.js';

// a made-up rig: an arm that swings forward in its attack, a head that nods, a squash that must stay small
const idle = Array.from({ length: 60 }, (_, i) => ({ t: i / 60, ch: { armN: 0.1 + Math.sin(i / 9) * 0.02, head: Math.sin(i / 7) * 0.03, lean: 0, squash: 1 } }));
const act = Array.from({ length: 120 }, (_, i) => {
  const u = Math.sin((i / 120) * Math.PI);
  return { t: i / 60, ch: { armN: 0.1 + u * 1.4, head: u * 0.3, lean: u * 0.2, squash: 1 + u * 0.08 } };
});

test('a drafted attack winds up, strikes past its pose and settles at rest', () => {
  for (const timing of Object.keys(TIMINGS)) {
    for (const big of [false, true]) {
      const mv = moveDraft(idle, act, { exaggerate: 0.7, timing, big });
      assert.ok(mv.channels.includes('armN'));
      const ks = mv.keys;
      for (let i = 1; i < ks.length; i++) assert.ok(ks[i].t > ks[i - 1].t, `${timing}: keys in order`);
      assert.equal(ks.at(-1).t, mv.len);
      const arm = ks.map((k) => k.ch.armN);
      assert.ok(arm[1] < arm[0], `${timing}: the wind-up goes the other way`);
      assert.ok(Math.max(...arm) > 1.4, `${timing}: the strike goes past the rig's own pose`);
      assert.ok(Math.abs(arm.at(-1) - arm[0]) < 1e-9, `${timing}: it settles where it began`);
      for (const k of ks) if (k.ch.squash != null) assert.ok(Math.abs(k.ch.squash - 1) < 0.1, 'squash stays small');
    }
  }
  assert.ok(moveDraft(idle, act, { timing: 'lazy' }).len > moveDraft(idle, act, { timing: 'snappy' }).len, 'lazy is slower than snappy');
});

test('idle life is a long loop of little moves at uneven times, from rest to rest', () => {
  const mv = idleLife(idle, 3, { len: 30, amount: 0.7 });
  assert.equal(mv.loop, true);
  assert.equal(mv.len, 30);
  assert.ok(mv.keys.length >= 8);
  for (let i = 1; i < mv.keys.length; i++) assert.ok(mv.keys[i].t >= mv.keys[i - 1].t);
  assert.deepEqual(mv.keys.at(-1).ch, mv.keys[0].ch, 'the loop ends where it starts');
  const starts = mv.keys.filter((k, i) => i % 4 === 1).map((k) => k.t);
  const gaps = starts.slice(1).map((t, i) => Math.round((t - starts[i]) * 10));
  assert.ok(new Set(gaps).size > 1, 'uneven times');
  assert.notDeepEqual(idleLife(idle, 4, { len: 30 }).keys, mv.keys, 'another seed, another life');
});

test('the loose-part presets are springs, and every spring setting is for a real monster', () => {
  for (const p of Object.values(SPRING_PRESETS)) assert.ok(p.k > 0 && p.c > 0);
  for (const [id, chans] of Object.entries(SPRING_EDITS)) {
    assert.ok(MOBS[id], `${id}: a monster`);
    for (const v of Object.values(chans)) assert.ok(Array.isArray(v) && v.length === 2 && v.every((x) => x > 0));
  }
});
