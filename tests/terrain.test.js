// Terrain: the ground follows a map's `terrain` line, with slopes you walk up and down, small
// steps you walk over, and cliff walls that block you until you jump or climb. Monsters, drops,
// and party members' pathfinding all follow it.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { createBody, stepBody, groundAt, surfacesOf, shutRoomOf } from '../src/world/physics.js';
import { navOf, findPath, followPath, surfaceOf } from '../src/world/nav.js';
import { spawnMob, updateMob } from '../src/world/mobs.js';
import { updateDrops } from '../src/world/drops.js';

const DT = 1 / 60;
// Flat, then a slope up, a plateau, a small step down, a cliff wall down, and a cliff wall up.
const MAP = {
  width: 1400, height: 600, groundY: 560, platforms: [{ x: 1150, y: 410, w: 120 }], ropes: [],
  terrain: [[0, 560], [300, 560], [450, 480], [700, 480], [700, 490], [800, 490], [800, 560], [1000, 560], [1000, 480], [1400, 480]],
};
const idle = { left: false, right: false, up: false, down: false, jump: false };
const walk = (body, dir, seconds) => {
  for (let i = 0; i < seconds * 60; i++) stepBody(body, MAP, { ...idle, right: dir > 0, left: dir < 0 }, DT);
};

test('the ground follows the terrain line, slopes included', () => {
  assert.equal(groundAt(MAP, 100), 560);
  assert.equal(groundAt(MAP, 375), 520);
  assert.equal(groundAt(MAP, 600), 480);
  assert.equal(groundAt(MAP, 750), 490);
  assert.equal(groundAt(MAP, 1200), 480);
  // Walls split the ground into pieces you walk along.
  assert.equal(surfacesOf(MAP).filter((s) => s.ground).length, 4);
});

test('walking keeps your feet on slopes and small steps, and walls block you', () => {
  const b = createBody(100, 560);
  walk(b, 1, 3);
  // Up the slope and along the plateau, down the small step, then off the cliff to the bottom.
  assert.ok(b.onGround);
  for (let i = 0; i < 400; i++) {
    stepBody(b, MAP, { ...idle, right: true }, DT);
    if (b.onGround) assert.ok(Math.abs(b.y - groundAt(MAP, b.x)) < 0.5, `feet on the ground at x ${b.x.toFixed(0)}`);
  }
  // The 80px wall at x 1000 stops you.
  assert.ok(b.x < 1000 && b.x > 980, `stopped at the wall (${b.x.toFixed(0)})`);
  assert.equal(b.y, 560);
  // A jump clears it.
  stepBody(b, MAP, { ...idle, right: true, jump: true }, DT);
  walk(b, 1, 1.5);
  assert.ok(b.x > 1000 && b.y === 480, 'up on the cliff');
});

test('nothing ends up inside the ground', () => {
  const b = createBody(375, 300);
  for (let i = 0; i < 120; i++) stepBody(b, MAP, idle, DT);
  assert.ok(b.onGround);
  assert.ok(Math.abs(b.y - 520) < 0.5);
});

test('party members find their way up a cliff wall and onto a ledge', () => {
  const nav = navOf(MAP);
  const b = createBody(100, 560);
  const from = surfaceOf(nav, b);
  const to = nav.surfaces.findIndex((s) => !s.ground);
  const path = findPath(nav, from, b.x, to, 1210);
  assert.ok(path, 'there is a way');
  for (let i = 0; i < 60 * 30 && surfaceOf(nav, b) !== to; i++) {
    const { intent, lost } = followPath(nav, b, path, 1210);
    if (lost) path.splice(0, path.length, ...findPath(nav, surfaceOf(nav, b), b.x, to, 1210));
    stepBody(b, MAP, intent, DT);
  }
  assert.equal(surfaceOf(nav, b), to, 'made it onto the ledge');
});

test('monsters walk up and down slopes on their piece of ground', () => {
  const m = spawnMob(MAP, { mob: 'leafling', x: 350, y: groundAt(MAP, 350) });
  for (let i = 0; i < 60 * 20; i++) {
    updateMob(m, { x: 0, y: 0 }, DT, i * DT);
    assert.ok(Math.abs(m.y - groundAt(MAP, m.x)) < 0.5);
    assert.ok(m.x >= 0 && m.x <= 700, 'stays on its piece');
  }
});

test('loot lands on sloped ground', () => {
  const drops = [{ x: 400, y: 300, vy: -200, landed: false, age: 0 }];
  for (let i = 0; i < 120; i++) updateDrops(drops, MAP, DT);
  assert.ok(drops[0].landed);
  assert.ok(Math.abs(drops[0].y - groundAt(MAP, 400)) < 0.5);
});

// (a shut room, data/maps.js `shut`, is closed to everyone until it opens: the floors inside and out are two worlds)
test('on every field map, party members can travel between any two surfaces open to each other', async () => {
  const { MAPS } = await import('../src/data/maps.js');
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const map of Object.values(MAPS).filter((m) => !m.isTown && !m.dungeon)) {
    const surfaces = surfacesOf(map);
    const nav = navOf(map);
    const ride = { ...map, springs: [] };
    for (let trial = 0; trial < 12; trial++) {
      const a = Math.floor(rnd() * surfaces.length);
      const b = Math.floor(rnd() * surfaces.length);
      const sa = surfaces[a];
      const sb = surfaces[b];
      // (a ledge that goes up and down is a shortcut nobody plans on: world/nav.js)
      if (sa.lift || sb.lift) continue;
      if (shutRoomOf(map, sa) !== shutRoomOf(map, sb)) {
        assert.equal(findPath(nav, a, sa.x1 + 1, b, sb.x1 + 1), null, `${map.id}: a way into its shut room, from ${a} to ${b}`);
        continue;
      }
      const x0 = sa.x1 + 12 + rnd() * (sa.x2 - sa.x1 - 24);
      const tx = sb.x1 + 12 + rnd() * (sb.x2 - sb.x1 - 24);
      const body = createBody(x0, sa.yAt(x0));
      body.surface = sa;
      let path = findPath(nav, a, x0, b, tx);
      assert.ok(path, `${map.id}: a way from ${a} to ${b}`);
      let t = 0;
      // (The map's clock runs as in the game, so its drifting clouds glide and can be waited for.)
      map.clock = 0;
      // (Onto a drifting cloud anywhere counts: the spot on it moves with it.)
      // (a minute: Windy Canyon's way round by the tower and the glider takes 46 s, most of it waiting for the glider)
      for (; t < 60 * 60 && !(surfaceOf(nav, body) === b && (sb.drift || Math.abs(body.x - tx) < 8)); t++) {
        const { intent, lost } = followPath(nav, body, path, tx);
        if (lost && surfaceOf(nav, body) >= 0) path = findPath(nav, surfaceOf(nav, body), body.x, b, tx) ?? [];
        // (a rider, as party members are: each moves through her own fighter world, world/companions/twin.js, stepped
        // like yours, so updrafts lift her and drifting clouds carry her; bounce flowers left out, as this test always
        // has: one crossed on the floor on the way to a rope still bounces her in place, a known follow-up)
        ride.clock = map.clock;
        stepBody(body, ride, intent, DT, { rider: true });
        map.clock += DT;
      }
      map.clock = 0;
      assert.ok(t < 60 * 60, `${map.id}: from (${Math.round(x0)}, ${sa.yAt(x0)}) to (${Math.round(tx)}, ${sb.yAt(tx)}), stuck at (${Math.round(body.x)}, ${Math.round(body.y)})`);
    }
  }
});

// (2026-12-16: the dozen at random above missed 24 ways that went round and round for good, off the Tea Terraces' steps,
// onto the Crystal Cave's chandelier, by Clover Hills' trolley and the Carnival's ponies. So: every one, middle to middle.)
test('no way between any two floors, on any map, goes round and round', async () => {
  const { MAPS } = await import('../src/data/maps.js');
  const stuck = [];
  const mid = (s) => (s.x1 + s.x2) / 2;
  for (const map of Object.values(MAPS)) {
    const S = surfacesOf(map);
    const nav = navOf(map);
    const ride = { ...map, springs: [] };
    for (let i = 0; i < S.length; i++) for (let j = 0; j < S.length; j++) {
      if (i === j || S[i].lift || S[j].lift) continue;
      const tx = mid(S[j]);
      const body = createBody(mid(S[i]), S[i].yAt(mid(S[i])));
      body.surface = S[i];
      let path = findPath(nav, i, body.x, j, tx);
      if (!path) continue;
      let t = 0;
      for (map.clock = 0; t < 7200 && !(surfaceOf(nav, body) === j && (S[j].drift || Math.abs(body.x - tx) < 8)); t++) {
        const { intent, lost } = followPath(nav, body, path, tx);
        const here = surfaceOf(nav, body);
        if (lost && here >= 0) path = findPath(nav, here, body.x, j, tx) ?? [];
        ride.clock = map.clock;
        stepBody(body, ride, intent, DT, { rider: true });
        map.clock += DT;
      }
      map.clock = 0;
      if (t >= 7200) stuck.push(`${map.id}: ${Math.round(mid(S[i]))},${Math.round(S[i].yAt(mid(S[i])))} to ${Math.round(tx)},${Math.round(S[j].yAt(tx))}`);
    }
  }
  assert.deepEqual(stuck, []);
});

// (2026-12-16, the beach's old dune: a slope read a few px ahead passed for a wall, and held her to a tenth of her speed.)
test('a steep slope is walked at full speed, at any speed; a cliff still stops you', async () => {
  const { createBody: body0, stepBody: go, WALK_SPEED: V } = await import('../src/world/physics.js');
  const hill = { width: 1000, height: 400, groundY: 300, platforms: [], ropes: [], terrain: [[0, 300], [400, 300], [422, 254], [520, 254], [542, 300], [800, 300], [800, 200], [1000, 200]] };
  for (const speed of [100, 160]) for (const dt of [1 / 60, 1 / 30]) for (const [from, to] of [[300, 640], [640, 300]]) {
    const b = body0(from, 300);
    const dir = Math.sign(to - from);
    let t = 0;
    while ((to - b.x) * dir > 0 && t < 30) {
      go(b, hill, { left: dir < 0, right: dir > 0 }, dt, { speed });
      t += dt;
    }
    assert.ok(t < 340 / ((V * speed) / 100) + 0.35, `${from} to ${to} at ${speed}%, ${Math.round(1 / dt)} frames: ${t.toFixed(2)} s`);
  }
  const b = body0(700, 300);
  for (let i = 0; i < 180; i++) go(b, hill, { right: true }, 1 / 60);
  assert.ok(b.x < 800 && b.y === 300, 'the cliff stops you');
});
