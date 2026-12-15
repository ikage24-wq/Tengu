// The painted Practice Field (render/practicefield/, the 2026-12-16 remake, docs/remakes/practice-field.md): the first
// fight. These hold its data together: every ledge painted, every step up the tree one a new player can make, the rope
// clear, Kuro's line landing on the mat by Kuro, the cubs' meadow clear to fight in, the ground easy to run over, and only
// a few animals.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { NODES } from '../src/data/gathering.js';
import { layoutOf, groundY } from '../src/render/practicefield/layout.js';
import { LETTERS } from '../src/render/canopydoor/carve.js';
import { createBody, stepBody, WALK_SPEED } from '../src/world/physics.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';

const M = MAPS.trainfield;
const L = layoutOf(M);

test('every ledge is painted by the field itself', () => {
  for (const p of M.platforms) assert.ok(p.bare && ['bough', 'roost', 'top', 'den'].includes(p.art), `the ledge at ${p.x},${p.y} has no painted look`);
});
test('the way up the tree is hops a new player can make, each over the last', () => {
  const steps = [...L.BOUGHS, L.ROOST, L.TOP];
  const [a] = steps;
  assert.ok(groundY(L, a.x + a.w - 30) - a.y <= 88, 'the first bough from the rise');
  for (let i = 1; i < steps.length; i++) {
    const [p, q] = [steps[i - 1], steps[i]];
    assert.ok(p.y - q.y > 60 && p.y - q.y <= 88, `step ${i}: ${p.y - q.y} px up`);
    assert.ok(Math.max(p.x, q.x) - Math.min(p.x + p.w, q.x + q.w) <= 34, `step ${i}: too far across`);
  }
  assert.ok(L.GY - L.DEN.y <= 88, "up on to the cubs' den");
});
test('the rope runs from the ground to the second bough, through nothing', () => {
  const b = L.BOUGHS[1];
  assert.ok(L.ROPE.x > b.x + 10 && L.ROPE.x < b.x + b.w - 10 && L.ROPE.top === b.y);
  assert.ok(Math.abs(L.ROPE.bottom - groundY(L, L.ROPE.x)) < 1, 'it ends on the ground');
  for (const p of M.platforms) if (p !== b) assert.ok(L.ROPE.x < p.x || L.ROPE.x > p.x + p.w || p.y <= b.y, `the rope goes through the ledge at ${p.x},${p.y}`);
  assert.ok(Math.abs(L.ROPE.x - L.SWING) > 60 && Math.abs(L.ROPE.x - L.TREE) > 60);
});
test("Kuro's line runs from the roost to the mat, near Kuro", () => {
  const z = L.LINE;
  assert.ok(z.x1 > L.ROOST.x && z.x1 < L.ROOST.x + L.ROOST.w && z.y1 + z.hang === L.ROOST.y, 'it starts on the roost');
  assert.ok(Math.abs(z.x2 - L.MAT) < 40 && Math.abs(z.y2 + z.hang - groundY(L, z.x2)) < 2, 'it ends at the mat');
  const kuro = M.npcs.find((n) => n.id === 'kuro');
  assert.ok(Math.abs(kuro.x - z.x2) < 160);
});
test('the cubs have their meadow: clear to fight in, away from the doors and the gathering', () => {
  assert.equal(M.spawns.length * M.perSpawn, 6); // (Kuro's first errand asks for three)
  for (const s of M.spawns) {
    assert.ok(s.x1 > L.TREE + 200 && s.x2 < M.portals.find((p) => p.id === 'east').x - 120, 'the yard and the gates stay calm');
    assert.ok(s.mob === 'puffle' && s.x > 1500 && s.x < 2100);
    for (const p of M.portals) assert.ok(Math.abs(p.x - s.x) >= 120);
    for (const g of NODES.trainfield) assert.ok(Math.abs(g.x - s.x) >= 120);
  }
  assert.ok(M.portals.some((p) => p.id === 'west' && p.to === 'dawnbeach') && M.portals.some((p) => p.id === 'east' && p.to === 'dock'));
});
test('you run the whole field both ways at full speed, no jump needed', () => {
  for (let i = 1; i < M.terrain.length; i++) assert.ok(Math.abs(M.terrain[i][1] - M.terrain[i - 1][1]) / (M.terrain[i][0] - M.terrain[i - 1][0]) < 0.65);
  for (const [from, to] of [[80, 2480], [2480, 80]]) {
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
test('nothing on the field stands in anything else', () => {
  assert.deepEqual(crowdingOf(M).map((f) => f.what ?? JSON.stringify(f)), []);
});
test('every word on its boards has letters to be tied from', () => {
  for (const c of 'BEACHDOCKDOJONO HITS') assert.ok(LETTERS[c], `no "${c}"`);
});
test('only a few animals: the cubs and two butterflies', () => {
  const art = fs.readFileSync(new URL('../src/render/practicefield/index.js', import.meta.url), 'utf8');
  assert.match(art, /of \[980, 1500\]\.entries\(\)/);
  assert.deepEqual(M.look.critters, []);
});
