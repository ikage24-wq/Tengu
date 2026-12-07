// The painted Mochi Garden (render/skygarden/, remade from scratch 2026-12-07, docs/remakes/mochi-garden.md, "Mind
// the Edge": a floating island; the rope bridge with the net under it, the meadow, the playground at the beanstalk's
// foot, the crater lake spilling off the edge into the rain-cloud pool, the Lookout up top, the cloud steps up to the
// Perch). Everything it paints is read from its map (layout.js layoutOf). These hold it together: the painted floors
// are the floors you walk, every door stands on one, the net bounces you back up to the bridge, the spray carries you
// out of the pool, the steps and the Perch are reachable, the lake's jetty is where you fish, and an old valley garden
// moves up onto the island.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gardenMap } from '../src/world/garden.js';
import { SKY, LAKE, POOL, SPRAY, STEPS, PERCH, NETS, GARDEN_START, LAND } from '../src/world/garden-shape.js';
import { seedGarden } from '../src/world/garden-layout.js';
import { LAUNCH } from '../src/world/garden-festival.js';
import { layoutOf, floorsOf, thingsOf, sourcesOf } from '../src/render/skygarden/layout.js';
import { createBody, stepBody, groundAt } from '../src/world/physics.js';

const { map: M, spots } = gardenMap({});
const L = layoutOf(M);
const still = { left: false, right: false, up: false, down: false, jump: false };
// (runs a body on the garden for `secs`, the intent from `want(t)`; returns its highest point, lowest y)
function run(body, secs, want = () => still) {
  let top = body.y;
  for (let t = 0; t < secs; t += 1 / 60) {
    M.clock = (M.clock ?? 0) + 1 / 60;
    stepBody(body, M, { ...still, ...want(t) }, 1 / 60, { rider: true });
    top = Math.min(top, body.y);
  }
  return top;
}

test('the painted floors are the floors you walk', () => {
  assert.equal(M.look.painted, 'skygarden');
  for (const [x0, x1, y] of floorsOf(L)) {
    for (const x of [x0 + 12, (x0 + x1) / 2, x1 - 12]) {
      const plat = M.platforms.some((p) => Math.abs(p.y - y) <= 1 && x >= p.x && x <= p.x + p.w);
      assert.ok(plat || Math.abs(groundAt(M, x) - y) <= 1, `the floor at ${Math.round(x)},${y} is painted but not walked (ground ${groundAt(M, x)})`);
    }
  }
  // the lake and the pool are water you swim in, their beds below the surface
  assert.ok(LAKE.bed - LAKE.water >= 60 && POOL.bed - POOL.water >= 60, 'deep enough to swim');
  for (const p of M.platforms) assert.ok(p.bare, `the floor at ${p.x},${p.y} is the garden's own (bare)`);
});

test('every door stands on a floor, the lift on the dock, the nursery on the island', () => {
  const floorAt = (x, y) => floorsOf(L).some(([a, b, fy]) => Math.abs(fy - y) <= 1 && x >= a && x <= b);
  for (const d of M.portals) assert.ok(floorAt(d.x, d.y), `the ${d.id} door at ${d.x},${d.y} has no floor`);
  const gate = M.portals.find((p) => p.id === 'gate');
  assert.ok(gate.x >= L.DOCK.x0 && gate.x <= L.DOCK.x1, 'the Cloud Lift is on the cloud dock');
  const nursery = M.portals.find((p) => p.id === 'nursery');
  assert.ok(nursery.x > LAND[0] && nursery.x < LAND[1], 'the nursery stands on the island');
  for (const t of thingsOf(M)) assert.ok(typeof t.life === 'string' && t.life.length > 8, `${t.name} has life`);
});

test('the net under the bridge bounces you back up onto it, wherever you land', () => {
  const sp = M.springs.find((s) => s.kind === 'net');
  assert.ok(sp && sp.w >= NETS.x1 - NETS.x0 - 40, 'the whole net is springy');
  for (const x of [NETS.x0 + 30, sp.x, NETS.x1 - 30]) {
    const b = createBody(x, groundAt(M, x) - 40);
    const top = run(b, 2.5);
    assert.ok(top < SKY.TOP, `landing at ${x}: bounced up to ${Math.round(top)}, over the bridge at ${SKY.TOP}`);
  }
});

test("the falls' spray carries you up out of the pool, from its bed too", () => {
  const b = createBody(SPRAY.x, POOL.bed);
  b.onGround = true;
  const top = run(b, 4, () => ({ up: true }));
  assert.ok(top < SKY.RIM - 40, `carried up to ${Math.round(top)}, over the rim at ${SKY.RIM}`);
});

test('the cloud steps climb to the Perch: each a jump above the one before', () => {
  const rise = 96;
  let y = SKY.RIM;
  for (const s of STEPS) {
    assert.ok(y - s.y > 0 && y - s.y <= rise - 16, `the step at ${s.x} is ${y - s.y} up (a jump rises ${rise})`);
    y = s.y;
  }
  assert.ok(y - PERCH.y <= rise - 16, `the Perch is ${y - PERCH.y} up from the last step`);
  assert.ok(M.platforms.some((p) => p.y === PERCH.y && p.x === PERCH.x0), 'the Perch is a floor');
});

test("the lake: fishing off the jetty's end, the lantern boats launched from its shore", () => {
  const jetty = M.platforms.find((p) => p.art === 'jetty');
  assert.ok(jetty.x + jetty.w > LAKE.x1 + 40, 'the jetty runs out over the water');
  const home = sourcesOf(M).filter((s) => s.kind === 'fish');
  for (const s of spots) assert.ok(home.some((q) => s.x >= q.x0 && s.x <= q.x1 && Math.abs(q.y - s.y) <= 4), `the fish spot at ${s.x} is on the jetty's end`);
  assert.ok(LAUNCH > LAND[0] && LAUNCH <= LAND[1] && LAKE.x1 - LAUNCH < 40, 'the boats are set down on the shore, where a Mochi can stand');
  assert.equal(groundAt(M, LAUNCH), SKY.TOP, 'the shore is dry grass');
});

test('an old valley garden moves up onto the island: its own pieces where the new garden has them, bought ones along the grass', () => {
  const g = { pieces: 1, placed: [
    { uid: 1, id: 'garden_well', map: 'garden', x: 640, y: 0 },
    { uid: 2, id: 'garden_seesaw', map: 'garden', x: 2100, y: 0 },
    { uid: 3, id: 'deco_bench_bought', map: 'garden', x: 1200, y: 0, bought: true },
    { uid: 4, id: 'garden_well', map: 'island', x: 77, y: 5 },
  ] };
  assert.equal(seedGarden(g, () => SKY.TOP), true);
  const start = new Map(GARDEN_START);
  assert.equal(g.placed[0].x, start.get('garden_well'));
  assert.equal(g.placed[1].x, start.get('garden_seesaw'));
  assert.ok(g.placed[2].x > LAND[0] && g.placed[2].x < LAND[1], 'a bought piece lands on the grass');
  for (const p of g.placed.slice(0, 3)) assert.equal(p.y, SKY.TOP);
  assert.deepEqual([g.placed[3].x, g.placed[3].y], [77, 5], "another map's piece is left alone");
  assert.equal(g.sky, 1);
  // (and only once)
  const again = g.placed.map((p) => p.x);
  assert.equal(seedGarden(g, () => SKY.TOP), false);
  assert.deepEqual(g.placed.map((p) => p.x), again);
  // a new garden starts on the island
  const n = {};
  seedGarden(n, () => SKY.TOP);
  assert.equal(n.sky, 1);
  for (const p of n.placed) assert.ok(p.x > LAND[0] - 1 && p.x < LAND[1], `${p.id} starts on the island`);
});
