// The painted Sunny Dock (render/sunnydock/, the 2026-12-16 remake, docs/remakes/sunny-dock.md): the goodbye. These hold
// its data together: every ledge painted, two ways up the masts and two up the lighthouse, the signal flags landing by the
// ferry, the pier easy to run from end to end, the goodbye and its first breeze, and only a few animals.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { layoutOf, groundY, WHEELS } from '../src/render/sunnydock/layout.js';
import { drawDockStreet } from '../src/render/sunnydock/index.js';
import { LETTERS } from '../src/render/canopydoor/carve.js';
import { createBody, stepBody, WALK_SPEED } from '../src/world/physics.js';
import { breezeFelt, playScene } from '../src/world/story.js';
import { QUESTS } from '../src/data/quests.js';
import { SCENES } from '../src/data/story.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';

const M = MAPS.dock;
const L = layoutOf(M);
const climbs = (steps, from) => {
  let y = from;
  steps.forEach((q, i) => {
    assert.ok(y - q.y > 60 && y - q.y <= 88, `step ${i}: ${y - q.y} px up`);
    if (i) {
      const p = steps[i - 1];
      assert.ok(Math.max(p.x, q.x) - Math.min(p.x + p.w, q.x + q.w) <= 34, `step ${i}: too far across`);
    }
    y = q.y;
  });
};

test('every ledge is painted by the dock itself', () => {
  for (const p of M.platforms) assert.ok(p.bare && ['cabin', 'spar', 'nest', 'bridge', 'step', 'gallery'].includes(p.art), `the ledge at ${p.x},${p.y} has no painted look`);
});
test('up the masts: by the cabin roof or by the net, and straight across the bridge', () => {
  climbs([L.CABIN, L.SPAR, L.NESTS[0]], L.GY);
  const [a, b] = L.NESTS;
  assert.equal(a.x + a.w, L.BRIDGE.x);
  assert.equal(L.BRIDGE.x + L.BRIDGE.w, b.x);
  assert.ok(a.y === L.BRIDGE.y && b.y === L.BRIDGE.y, 'one level walk');
  assert.ok(L.NET.x > b.x && L.NET.x < b.x + b.w && L.NET.top === b.y && L.NET.bottom === L.GY);
});
test('up the lighthouse: by its steps or by the rope', () => {
  climbs([...L.STEPS, L.GALLERY], L.GY);
  const s = L.STEPS[1];
  assert.ok(L.ROPE.x > s.x && L.ROPE.x < s.x + s.w && L.ROPE.top === s.y && L.ROPE.bottom === L.GY);
});
test('no rope goes through a ledge', () => {
  for (const r of M.ropes) for (const p of M.platforms) assert.ok(r.x < p.x || r.x > p.x + p.w || p.y <= r.top, `the rope at ${r.x} goes through ${p.x},${p.y}`);
});
test('the signal flags run from the gallery to the quay beside the ferry', () => {
  const z = L.LINE;
  assert.ok(z.x1 > L.GALLERY.x && z.x1 < L.GALLERY.x + L.GALLERY.w && z.y1 + z.hang === L.GALLERY.y, 'it starts on the gallery');
  assert.equal(z.y2 + z.hang, L.GY);
  assert.ok(Math.abs(z.x2 - L.BOARDING.x) < 100, 'and puts you down by the boarding arch');
});
test('the doors: back to the field, and one way to Sprout Village', () => {
  assert.ok(L.GATE.to === 'trainfield' && L.GATE.toPortal === 'east');
  assert.ok(L.BOARDING.to === 'sprout' && L.BOARDING.oneWay);
  for (const p of M.portals) assert.ok(Math.abs(p.y - groundY(L, p.x)) < 1);
  assert.deepEqual(M.spawns, []);
});
test('you run the whole pier both ways at full speed, no jump needed', () => {
  for (const [from, to] of [[60, 2440], [2440, 60]]) {
    const body = createBody(from, groundY(L, from));
    const dir = Math.sign(to - from);
    let t = 0;
    while ((to - body.x) * dir > 0 && t < 60) {
      stepBody(body, M, { left: dir < 0, right: dir > 0 }, 1 / 60);
      t += 1 / 60;
    }
    assert.ok(t < (Math.abs(to - from) / WALK_SPEED) * 1.03, `${from} to ${to} took ${t.toFixed(1)} s`);
  }
});
test('the breeze comes once Kuro has said goodbye, and comes in gently', () => {
  const map = { look: M.look };
  drawDockStreet(null, map, null, 0, 0, { x: 0, y: 0 });
  assert.equal(map.sdAir, 0);
  drawDockStreet(null, map, null, 0, 0.1, { x: 0, y: 0, breezeBack: true });
  assert.ok(map.sdAir > 0 && map.sdAir < 0.1);
  for (let t = 0.2; t < 5; t += 0.1) drawDockStreet(null, map, null, 0, t, { x: 0, y: 0, breezeBack: true });
  assert.equal(map.sdAir, 1);
  const scene = fs.readFileSync(new URL('../src/render/scene.js', import.meta.url), 'utf8');
  assert.match(scene, /breezeBack: breezeFelt\(world\)/);
});
test("the goodbye that plays is the one with the breeze, and the pinwheels wait for it", () => {
  assert.equal(QUESTS.tut_farewell.scenes.done, 'isle_farewell');
  const world = { char: { name: 'Tester', quests: { tut_farewell: { state: 'ready' } } }, map: M, npcs: [], mobs: [], fx: [], events: [], body: { x: 1350, y: 800, vx: 0, onGround: true } };
  assert.equal(breezeFelt(world), false);
  world.char.quests.tut_farewell.state = 'done';
  playScene(world, 'isle_farewell');
  assert.equal(breezeFelt(world), false, 'not while Kuro is still saying goodbye');
  world.scene.i = SCENES.isle_farewell.findIndex((s) => /Did you feel that/.test(s.text ?? ''));
  assert.equal(breezeFelt(world), true, 'on by the time Kuro asks');
  world.scene = null;
  assert.equal(breezeFelt(world), true, 'and for good after');
});
test("the pinwheels stand thickest round Kuro, none in front of Kuro's face", () => {
  const kuro = M.npcs.find((n) => n.id === 'kuro').x;
  assert.ok(WHEELS(L).filter(([x]) => Math.abs(x - kuro) < 140).length >= 6);
  for (const [x] of WHEELS(L)) assert.ok(Math.abs(x - kuro) >= 40);
});
test('nothing on the dock stands in anything else', () => {
  assert.deepEqual(crowdingOf(M).map((f) => f.what ?? JSON.stringify(f)), []);
});
test('every word on its boards has letters to be laid in rope', () => {
  for (const c of 'FIELDLATERNOWSPROUT') assert.ok(LETTERS[c], `no "${c}"`);
});
test('only a few animals: four fish and whoever lives in the teapot', () => {
  const art = fs.readFileSync(new URL('../src/render/sunnydock/index.js', import.meta.url), 'utf8');
  const fish = art.match(/const FISH = (\[\[.*?\]\]);/);
  assert.equal(JSON.parse(fish[1]).length, 4);
  assert.deepEqual(M.look.critters, []);
});
