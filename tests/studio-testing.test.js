// Tengu Studio's testing generators (docs/studio.md, "Generators"): the task placer (tools/studio/core/tasks.js)
// reads every dungeon room's task, finds nothing broken in how they stand now, and drafts placements that can all be
// got to, keep clear of doors and stay apart (the Endless Hallway's levers each before its own door); the shaken
// replays (tools/studio/core/shake.js) change a playtest's keys only a little, and the same way for the same seed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../src/data/maps.js';
import { taskOf, taskFindings, placeTasks, taskNow } from '../tools/studio/core/tasks.js';
import { reachOf, floorUnder } from '../tools/studio/core/layoutchecks.js';
import { shakeFrames, SHAKES } from '../tools/studio/core/shake.js';
import { rngOf, search } from '../tools/studio/core/gen.js';

const ROOMS = Object.values(MAPS).filter((m) => m.task);

test('every dungeon task is read, and none is broken where it stands', () => {
  assert.ok(ROOMS.length >= 15);
  for (const m of ROOMS) {
    const t = taskOf(m);
    assert.ok(t && t.count > 0, `${m.id}: its task`);
    if (t.kind === 'objects') assert.ok(t.object, `${m.id}: what its task is made of`);
    const bad = taskFindings(m).filter((f) => f.sev === 'bad');
    assert.deepEqual(bad.map((f) => f.msg), [], `${m.id}: ${bad.map((f) => f.msg).join('; ')}`);
    assert.ok(taskNow(m), `${m.id}: scored as it stands`);
  }
});

test('drafted placements can all be got to, keep clear of doors, and stay apart', () => {
  for (const m of ROOMS) {
    const best = search(40, (s) => placeTasks(m, s), (o) => o.score, { keep: 1 })[0];
    assert.ok(best, `${m.id}: a placement drafted`);
    const { reach, nav } = reachOf(m);
    for (const p of best.o.spots) assert.ok(p.floor >= 0 && reach.has(p.floor), `${m.id}: a place nobody can get to`);
    if (best.o.objects) {
      const task = taskOf(m);
      const things = best.o.objects.filter((o) => o.kind === task.object);
      assert.equal(things.length, task.count, `${m.id}: as many as the task wants`);
      for (const o of things) {
        const i = floorUnder(nav, o.x, o.y - 2);
        assert.ok(i >= 0, `${m.id}: a ${o.kind} with no floor under it`);
        for (const d of (m.portals ?? []).filter((q) => q.x != null && Math.abs((q.y ?? m.groundY) - nav.surfaces[i].yAt(o.x)) < 60)) assert.ok(Math.abs(d.x - o.x) >= 90, `${m.id}: a ${o.kind} at a door`);
      }
      // (each hallway lever stays before the door it opens)
      for (const d of m.doors ?? []) if (d.lever != null) assert.ok(best.o.objects[d.lever].x < d.x, `${m.id}: a lever past its door`);
    }
    if (best.o.keys) assert.equal(new Set(best.o.keys).size, taskOf(m).count, `${m.id}: as many key carriers as keys`);
  }
});

test('shaken replays change a playtest only a little, and the same way every time', () => {
  // a made-up playtest: walk right, jump, walk left, swing
  const frames = [];
  for (let i = 0; i < 600; i++) {
    const h = [];
    if (i < 200) h.push('ArrowRight');
    if (i >= 120 && i < 130) h.push('Space');
    if (i >= 300 && i < 450) h.push('ArrowLeft');
    if (i >= 500 && i < 520) h.push('KeyZ');
    frames.push({ h, p: h.filter((k) => !frames[i - 1]?.h.includes(k)) });
  }
  const count = (fs, k) => fs.filter((f) => f.h.includes(k)).length;
  for (const sh of SHAKES) {
    const a = shakeFrames(frames, sh.id, rngOf(5));
    assert.deepEqual(a, shakeFrames(frames, sh.id, rngOf(5)), `${sh.id}: the same seed, the same shake`);
    assert.ok(a.length >= frames.length && a.length <= frames.length + 90, `${sh.id}: about as long`);
    for (const k of ['ArrowRight', 'ArrowLeft', 'Space', 'KeyZ']) assert.ok(Math.abs(count(a, k) - count(frames, k)) <= 60, `${sh.id}: ${k} held about as long`);
  }
  assert.deepEqual(shakeFrames(frames, 'luck', rngOf(1)), frames.map((f) => ({ h: [...f.h], p: [...f.p] })), 'other luck keeps the keys');
});
