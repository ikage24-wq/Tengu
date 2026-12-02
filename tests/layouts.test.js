// Layouts edited in Tengu Studio (docs/studio.md; data/layouts/, the Layout tool, core/layoutchecks.js): the rope
// rule and the ground line the studio shares with the map builder, the layout checks themselves (each catches
// what it's for), walk paths worked out again after an edit, every saved layout well formed and laid over its
// map, and every map in the game passing the layout checks (every floor reachable and left again, ropes that
// hang right, doors that lead somewhere, safe arrivals, spots with room).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MAPS } from '../src/data/maps.js';
import { LAYOUTS } from '../src/data/layouts/index.js';
import { groundLine, ropeFor } from '../src/data/climb.js';
import { navOf, forgetNav } from '../src/world/nav.js';
import { LAYOUT_CHECKS, layoutFindings, reachOf } from '../tools/studio/core/layoutchecks.js';

// (what the studio's Layout tool may save: tools/studio/plugins/layout.js KEYS; the World maker's place on the island and region too)
const KEYS = new Set(['width', 'height', 'groundY', 'terrain', 'platforms', 'ropes', 'portals', 'spawns', 'nodes', 'springs', 'lamps', 'scenery', 'farView', 'water', 'objects', 'storySpots', 'npcs', 'amb', 'perSpawn', 'gadgets', 'rules', 'world', 'region']);
const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data', 'layouts');
// A small test map: ground at 400, a door at the left.
const tiny = (o = {}) => ({ id: 'zz-tiny', width: 1000, height: 480, groundY: 400, platforms: [], ropes: [], portals: [{ id: 'a', x: 60, y: 400, to: 'sprout' }], spawns: [], nodes: [], springs: [], ...o });
const found = (map, check) => layoutFindings(map).filter((f) => f.check === check);

test('the ground line and the rope rule', () => {
  const at = groundLine([[0, 400], [500, 400], [500, 300], [1000, 300]], 400);
  assert.equal(at(100), 400);
  assert.equal(at(700), 300);
  const g = groundLine([[0, 400], [1000, 400]], 400);
  // a ledge 70 above the ground is a jump; 140 above needs a rope from its middle to the ground
  assert.equal(ropeFor({ x: 100, y: 330, w: 100 }, [], g), null);
  assert.deepEqual(ropeFor({ x: 100, y: 260, w: 100 }, [], g), { x: 150, top: 260, bottom: 400 });
  // ...unless another ledge within a jump sits under it, or it has its own way up
  const low = { x: 120, y: 330, w: 100 };
  assert.equal(ropeFor({ x: 100, y: 260, w: 100 }, [low], g), null);
  assert.equal(ropeFor({ x: 100, y: 260, w: 100, noRope: true }, [], g), null);
});

test('each layout check catches what it is for', () => {
  assert.equal(layoutFindings(tiny()).length, 0, 'a plain floor with a door is fine');
  // a ledge out of reach: nobody can get there; a rope fixes it
  const high = { x: 300, y: 260, w: 140 };
  assert.equal(found(tiny({ platforms: [high] }), 'reach')[0]?.sev, 'bad');
  assert.equal(found(tiny({ platforms: [high], ropes: [{ x: 370, top: 260, bottom: 400 }] }), 'reach').length, 0);
  // the door up on a ledge with no way back up from the ground below: the ground is a dead end
  const deck = { x: 0, y: 300, w: 200 };
  const deadEnd = found(tiny({ platforms: [deck], portals: [{ id: 'a', x: 60, y: 300, to: 'sprout' }], height: 480, groundY: 420 }), 'reach');
  assert.equal(deadEnd[0]?.sev, 'warn');
  // a monster next to where you arrive (walkers keep 440 on your floor; dungeon rooms are exempt)
  assert.equal(found(tiny({ spawns: [{ mob: 'snailbun', x: 300, y: 400 }] }), 'safe-arrival').length, 1);
  assert.equal(found(tiny({ spawns: [{ mob: 'snailbun', x: 700, y: 400 }] }), 'safe-arrival').length, 0);
  assert.equal(found(tiny({ dungeon: 'hollow', spawns: [{ mob: 'snailbun', x: 300, y: 400 }] }), 'safe-arrival').length, 0);
  // ropes that hang from nothing, or don't reach a floor
  assert.equal(found(tiny({ ropes: [{ x: 500, top: 200, bottom: 400 }] }), 'ropes-hang')[0]?.sev, 'bad');
  assert.equal(found(tiny({ platforms: [high], ropes: [{ x: 370, top: 260, bottom: 380 }] }), 'ropes-hang')[0]?.sev, 'bad');
  // doors that float or lead nowhere real
  assert.equal(found(tiny({ portals: [{ id: 'a', x: 60, y: 400, to: 'zz-nowhere' }] }), 'doors-lead')[0]?.sev, 'bad');
  assert.equal(found(tiny({ portals: [{ id: 'a', x: 60, y: 400, to: 'sprout', toPortal: 'zz-nope' }] }), 'doors-lead')[0]?.sev, 'warn');
  assert.equal(found(tiny({ portals: [{ id: 'a', x: 60, y: 300, to: 'sprout' }] }), 'doors-lead')[0]?.sev, 'warn');
  // a gathering spot crowded by a monster, a spot in the air, a monster in the air
  assert.equal(found(tiny({ spawns: [{ mob: 'snailbun', x: 800, y: 400 }], nodes: [{ kind: 'herb', x: 860, y: 400 }] }), 'spots-room').length, 1);
  assert.equal(found(tiny({ nodes: [{ kind: 'herb', x: 800, y: 340 }] }), 'stands').length, 1);
  assert.equal(found(tiny({ spawns: [{ mob: 'snailbun', x: 800, y: 340 }] }), 'stands').length, 1);
  // platforms on top of each other, or out of the map
  assert.equal(found(tiny({ platforms: [{ x: 300, y: 340, w: 100 }, { x: 350, y: 342, w: 100 }] }), 'platforms-fit').length, 1);
  assert.equal(found(tiny({ platforms: [{ x: 950, y: 340, w: 100 }] }), 'platforms-fit').length, 1);
  for (const c of LAYOUT_CHECKS) assert.ok(c.id && c.name && c.rule && typeof c.run === 'function', `${c.id} is complete`);
});

test('walk paths are worked out again after a layout edit', () => {
  const map = tiny({ platforms: [{ x: 300, y: 330, w: 140 }] });
  assert.ok(reachOf(map).reach.size === 2, 'the ledge is a jump from the ground');
  map.platforms[0].y = 200;
  assert.equal(navOf(map).surfaces.find((s) => !s.ground).y, 330, 'until forgotten, the old walk paths stand');
  forgetNav(map);
  assert.equal(navOf(map).surfaces.find((s) => !s.ground).y, 200);
  assert.equal(found(map, 'reach')[0]?.sev, 'bad', 'and now nobody can reach it');
});

test('every saved layout is well formed and laid over its map', () => {
  const files = readdirSync(DIR).filter((f) => f.endsWith('.js') && f !== 'index.js').map((f) => f.slice(0, -3));
  assert.deepEqual(files.sort(), Object.keys(LAYOUTS).sort(), 'every layout file is listed, and every listed one exists');
  for (const [id, L] of Object.entries(LAYOUTS)) {
    assert.ok(MAPS[id], `${id} is a map`);
    assert.equal(L.map, id);
    assert.equal(L.version, 1);
    for (const [k, v] of Object.entries(L.set)) {
      assert.ok(KEYS.has(k), `${id}: ${k} is something a layout may change`);
      assert.deepEqual(MAPS[id][k], v, `${id}: the game plays its edited ${k}`);
    }
    const loud = layoutFindings(MAPS[id]).filter((f) => f.sev !== 'info');
    assert.deepEqual(loud.map((f) => f.msg), [], `${id}: its edited layout passes the layout checks`);
  }
});

test('every map in the game passes the layout checks', () => {
  for (const [id, map] of Object.entries(MAPS)) {
    const bad = layoutFindings(map).filter((f) => f.sev === 'bad');
    assert.deepEqual(bad.map((f) => f.msg), [], `${id}: ${bad[0]?.name ?? ''}`);
  }
});
