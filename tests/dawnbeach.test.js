// Painted Dawnlight Beach (render/dawnbeach/, the 2026-12-15 remake, docs/remakes/dawnlight-beach.md): the first place a
// new player sees. These hold its data together: every ledge painted, every climb between two floors with nothing in
// its way, the lookout out of reach of a jump from below, what the tutorial and the story need still there, the fluff's
// bounce landing in the crow's nest, and only a few animals (the player, 2026-12-15: "need to chill on the added
// monsters/animals/critters").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { layoutOf, groundY } from '../src/render/dawnbeach/layout.js';
import { createBody, stepBody, WALK_SPEED } from '../src/world/physics.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';

const M = MAPS.dawnbeach;
const L = layoutOf(M);
const floorsAt = (x) => [groundY(L, x), ...M.platforms.filter((p) => x >= p.x && x <= p.x + p.w).map((p) => p.y)];

test('every ledge is painted by the beach itself', () => {
  for (const p of M.platforms) {
    assert.ok(p.bare && ['jetty', 'deck', 'nest', 'shelf', 'headland', 'lookout'].includes(p.art), `the ledge at ${p.x},${p.y} has no painted look`);
  }
  for (const s of L.SHELVES) assert.ok(s.x + s.w >= L.TOP.x, 'each shelf grows out of the headland');
});
test('every climb runs from one floor to another, clear of the palms', () => {
  for (const r of M.ropes) {
    assert.ok(floorsAt(r.x).some((y) => Math.abs(y - r.top) < 3), `the climb at ${r.x} starts on a floor`);
    assert.ok(floorsAt(r.x).some((y) => Math.abs(y - r.bottom) < 3), `the climb at ${r.x} ends on a floor`);
    for (const p of L.PALMS) {
      assert.ok(Math.abs(p.x - r.x) > 30, `the palm at ${p.x} stands in the climb at ${r.x}`);
      const crown = { x: p.x + p.lean, y: groundY(L, p.x) - p.h };
      if (crown.y > r.top && crown.y < r.bottom) assert.ok(Math.abs(crown.x - r.x) > 76 * p.s, `the crown of the palm at ${p.x} hangs in the climb at ${r.x}`);
    }
  }
});
test('the way up is hops a new player can make', () => {
  const [a, b] = L.SHELVES;
  assert.ok(a.y - b.y <= 90 && b.y - L.TOP.y <= 90, 'shelf to shelf to the top');
  assert.ok(L.GY - a.y > 110, 'the first shelf needs the rope (its lesson)');
});
test('the fluff on the deck throws you into the crow\'s nest', () => {
  const [s] = M.springs;
  assert.ok(s.x > L.DECK.x && s.x < L.DECK.x + L.DECK.w && s.y === L.DECK.y, 'it is on the deck');
  assert.ok(s.y - s.up < L.NEST.y - 10, 'high enough');
});
test('what the game needs of the beach is still on it', () => {
  assert.ok(M.portals.some((p) => p.id === 'start' && p.hidden) && M.portals.some((p) => p.id === 'east' && p.to === 'trainfield' && p.art));
  assert.ok(M.npcs.some((n) => n.id === 'kuro'));
  assert.equal(M.spawns.length, 0, 'nothing here fights a new player');
  const start = M.portals.find((p) => p.id === 'start');
  assert.ok(start.x + 90 < L.BOAT + 200 && Math.abs(groundY(L, start.x) - start.y) < 1, 'you wake on the sand by your boat');
});
test('nothing on the beach stands in anything else', () => {
  assert.deepEqual(crowdingOf(M).map((f) => f.what ?? JSON.stringify(f)), []);
});
test('only a few animals', () => {
  const art = fs.readFileSync(new URL('../src/render/dawnbeach/folk.js', import.meta.url), 'utf8');
  const who = [...art.matchAll(/^export function draw(\w+)/gm)].map((m) => m[1]);
  assert.deepEqual(who.sort(), ['Anemone', 'Crab', 'Fish', 'Gull', 'Turtle']);
  assert.match(art, /crabLine\(map, time, road, you, n = 2\)/);
});

// (The player, 2026-12-16, at the dune: "hard to run on this part": the slope was read as a wall and held her to a crawl.)
test('you run the whole beach both ways at full speed, no jump needed', () => {
  for (let i = 1; i < M.terrain.length; i++) {
    const [[x0, y0], [x1, y1]] = [M.terrain[i - 1], M.terrain[i]];
    assert.ok(Math.abs(y1 - y0) / (x1 - x0) < 0.8, `the slope at ${x0} is too steep`);
  }
  const dry = { ...M, water: [] };
  for (const [from, to] of [[400, 2300], [2300, 400]]) {
    const body = createBody(from, groundY(L, from));
    const dir = Math.sign(to - from);
    let t = 0;
    while ((to - body.x) * dir > 0 && t < 60) {
      stepBody(body, dry, { left: dir < 0, right: dir > 0 }, 1 / 60);
      t += 1 / 60;
    }
    assert.ok(t < (Math.abs(to - from) / WALK_SPEED) * 1.03, `${from} to ${to} took ${t.toFixed(1)} s`);
  }
});
