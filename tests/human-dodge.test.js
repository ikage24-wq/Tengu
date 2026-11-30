// Can a human dodge every boss's mechanics? (2026-11-30, the player: "need to add a test where if a human can
// actually dodge the mechanics".) Each dungeon boss is fought in its own room by a found group (the game's own
// helpers), its telegraphs recorded with when each showed; then every stretch of its casts (overlapping casts
// followed as one) is checked against a human's limits (tools/studio/core/dodgecheck.js: half a second to react,
// the game's own walking speed, a jump up onto a ledge, a jump on the spot), from the usual spots round the boss
// (in close, a little back, at range, either side) and from where the group really stood. Nothing a human can't
// get out of. (The helpers' perfect dodging proves nothing about a person: this is the test for a person.)
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { createWorld, updateWorld, loadMap } from '../src/world/world.js';
import { createBots, updateBots, makeBotCharacter } from '../src/world/bots.js';
import { startRun, groupOf } from '../src/world/dungeon.js';
import { MAPS } from '../src/data/maps.js';
import { MOBS } from '../src/data/mobs.js';
import { DUNGEONS } from '../src/data/dungeons.js';
import { failures, dodgeable, survive, HUMAN } from '../tools/studio/core/dodgecheck.js';
import { navOf } from '../src/world/nav.js';

const DT = 1 / 60;
const idle = { held: new Set(), pressed: new Set(), locked: false };
const seeded = (n) => () => ((n = (n * 1664525 + 1013904223) % 4294967296) / 4294967296);

// Every dungeon room with a boss in it.
const ROOMS = Object.entries(DUNGEONS).flatMap(([d, def]) => (def.rooms ?? []).filter((r) => (MAPS[r]?.spawns ?? []).some((s) => MOBS[s.mob]?.boss && MOBS[s.mob]?.mech)).map((room) => ({ d, room })));

// The room's fight, up to `secs`: every telegraph laid down, with when it showed, where the boss was and where
// the group stood.
function record(d, room, seed, secs = 150) {
  const mathRandom = Math.random;
  Math.random = seeded(seed * 7919 + 17);
  try {
    const rng = seeded(seed);
    const char = makeBotCharacter(rng, { name: 'Tester', pro: false, level: (DUNGEONS[d].minLevel ?? 10) + 3, jobs: ['tidemage'] });
    char.mapId = DUNGEONS[d].gate;
    const w = createWorld(char);
    w.log = () => {};
    w.bots = createBots(w, rng, { clock: () => new Date(2026, 9, 28, 20, 0) });
    assert.equal(startRun(w, d), null);
    loadMap(w, room, null);
    w.god = true;
    w.scene = null;
    w.dungeon.met ??= {};
    for (const m of w.mobs) if (m.def.boss && m.def.mech) w.dungeon.met[m.def.mech] = true;
    const bosses = w.mobs.filter((m) => m.def.boss);
    for (const b of bosses) {
      b.engaged = true;
      b.threat = { you: 1 };
    }
    const seen = new Map();
    for (let f = 0; f < secs * 60; f++) {
      updateWorld(w, DT, idle);
      updateBots(w.bots, w, DT);
      if (w.scene) w.scene = null;
      for (const z of w.dungeon?.zones ?? []) {
        if (seen.has(z)) continue;
        const boss = z.from ?? bosses[0];
        seen.set(z, { seen: w.now, lands: w.now + z.warn - z.t, cast: z.from?.cast?.name ?? z.look ?? z.kind, bx: boss?.x ?? 0, group: groupOf(w).filter((g) => g.id !== 'you' && g.body).map((g) => ({ x: g.body.x, y: g.body.y })) });
      }
      if (!w.dungeon || w.map.id !== room || bosses.every((b) => b.hp <= 0)) break;
    }
    return { map: w.map, zones: [...seen.entries()].map(([z, r]) => ({ ...z, ...r })) };
  } finally {
    Math.random = mathRandom;
  }
}

// The stretches a human can't get through: [`cast: from where`].
function problems(map, zones) {
  const groups = new Map();
  for (const r of zones) {
    const key = Math.round(r.seen * 20);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(r);
  }
  const chains = [];
  for (const g of [...groups.values()].sort((a, b) => a[0].seen - b[0].seen)) {
    const cur = chains.at(-1);
    // (a pool or a hedge that stays, or a sweep still running: till it's gone)
    if (cur && g[0].seen < Math.max(...cur.flat().map((r) => r.lands + (r.life ?? 0))) - 0.01) cur.push(g);
    else chains.push([g]);
  }
  const G = map.groundY;
  const out = [];
  for (const chain of chains) {
    const all = chain.flat();
    if (!all.some(dodgeable)) continue;
    const first = chain[0][0];
    const spots = [-260, -140, -50, 50, 140, 260].map((dx) => ({ x: Math.max(30, Math.min(map.width - 30, first.bx + dx)), y: G }));
    for (const x of failures(map, all, [...spots, ...first.group], HUMAN, first.seen)) out.push(`${x.zone.cast}: from ${Math.round(x.start.x - first.bx)} px of the boss${Math.abs(x.start.y - G) > 2 ? ' (up on a ledge)' : ''}`);
  }
  return [...new Set(out)];
}

test('the checker catches a stretch a human can\'t cross in time (Tuck In with her shelves taken away)', () => {
  // (Mother Alder's Tuck In with her at 860 in the Heart of the Hollow: the quilt over the left half to her, then
  // the right half)
  const room = MAPS.hollow6;
  const list = [
    { kind: 'band', x: 0, w: 886, damage: 200, seen: 0, lands: 2.6 },
    { kind: 'band', x: 834, w: 666, damage: 200, seen: 0, lands: 4.8 },
  ];
  const G = room.groundY;
  // (in her own room the low root shelves are a way out)
  assert.ok(survive(room, list, { x: 860 - 360, y: G }).ok, 'up onto a shelf');
  // (without them, a human far out on the first side can't get round her in time; close in, they can)
  const bare = { ...room, id: 'bare', platforms: [], ropes: [] };
  assert.equal(survive(bare, list, { x: 860 - 360, y: G }).ok, false, 'too far to cross in time');
  assert.ok(survive(bare, list, { x: 860 - 100, y: G }).ok, 'close in, they make it');
  // (a whole-floor hit is jumped; two too close together are not)
  const floor = [{ kind: 'floor', x: 0, w: 1500, damage: 50, seen: 0, lands: 2 }];
  assert.ok(survive(bare, floor, { x: 400, y: G }).ok, 'jumped');
  assert.equal(survive(bare, [...floor, { ...floor[0], lands: 2.3 }], { x: 400, y: G }).ok, false, 'no time to land and jump again');
});

test('the checker knows the mechanics library\'s kinds: sweeps jumped, cover, pools that stay, a push, the wind', () => {
  const room = MAPS.hollow6;
  const G = room.groundY;
  const bare = { ...room, id: 'bare', platforms: [], ropes: [] };
  const at = (x) => ({ x, y: G });
  // a sweep along the floor is jumped (two close together too: running with them spreads them out); one along the
  // floor and one overhead at once is not (the jump lifts them into the high one), even with shelves
  const low = { kind: 'sweep', x: 0, x0: 0, dir: 1, speed: 340, sw: 30, w: 30, damage: 160, life: 4.5, seen: 0, lands: 2.4 };
  assert.ok(survive(bare, [low], at(600)).ok, 'jumped');
  assert.ok(survive(bare, [low, { ...low, lands: 3 }], at(600)).ok, 'two, jumped one after the other');
  assert.equal(survive(bare, [low, { ...low, high: true }], at(600)).ok, false, 'low and high at once');
  assert.equal(survive(room, [low, { ...low, high: true }], at(600)).ok, false, 'low and high at once, shelves or not');
  // an overhead one hits up on a shelf, not on the floor (someone who can't move at all, to see just that)
  const shelf = navOf(room).surfaces.find((s) => !s.ground);
  const mid = (shelf.x1 + shelf.x2) / 2;
  const still = { ...HUMAN, reaction: 99 };
  assert.equal(survive(room, [{ ...low, high: true }], { x: mid, y: shelf.yAt(mid) }, still).ok, false, 'hit up on the shelf');
  assert.ok(survive(bare, [{ ...low, high: true }], at(600), still).ok, 'passes over the floor');
  // cover: a lone stone on her far side is too far to get behind; a stone on their own side is fine
  const lone = { kind: 'cover', x: 1150, dir: 1, shadow: 140, w: 1500, damage: 260, seen: 0, lands: 3.6 };
  assert.equal(survive(bare, [lone], at(560)).ok, false, 'too far round her');
  assert.ok(survive(bare, [{ ...lone, stones: [{ x: 1150, dir: 1, shadow: 140 }, { x: 570, dir: -1, shadow: 140 }] }], at(560)).ok, 'the stone on their side');
  // a pool that stays can't be walked back through; one gone once it lands can
  const pool = { kind: 'circle', x: 600, y: G, w: 200, damage: 60, life: 6, seen: 0, lands: 1 };
  const after = { kind: 'band', x: 0, w: 640, damage: 100, seen: 0, lands: 4 };
  assert.equal(survive(bare, [pool, after], at(480)).ok, false, 'no way through the pool');
  assert.ok(survive(bare, [{ ...pool, life: 0 }, after], at(480)).ok, 'through where it was');
  // a knockback throws everyone in its reach into the thorns at the walls: out of its reach in time, or caught
  const hedges = [{ kind: 'band', x: 0, w: 380, damage: 120, life: 2, seen: 0 }, { kind: 'band', x: 1340, w: 160, damage: 120, life: 2, seen: 0 }];
  const knock = (lands) => [{ kind: 'raid', damage: 0, x: 860, y: G, w: 480, push: { r: 240, dist: 500, x: 860 }, seen: 0, lands }, ...hedges.map((h) => ({ ...h, lands }))];
  assert.equal(survive(bare, knock(0.7), at(860)).ok, false, 'thrown into the thorns');
  assert.ok(survive(bare, knock(3), at(860)).ok, 'walked out of its reach first');
  // a wind toward a hedge: walked into; one stronger than they can walk against: blown in
  const wind = { kind: 'band', x: 1300, w: 200, damage: 90, life: 6, drift: 70, dir: 1, seen: 0, lands: 2 };
  assert.ok(survive(bare, [wind], at(1100)).ok, 'walks into the wind');
  assert.equal(survive(bare, [{ ...wind, drift: 300 }], at(1100)).ok, false, 'blown into the thorns');
});

for (const { d, room } of ROOMS) {
  const names = [...new Set((MAPS[room].spawns ?? []).filter((s) => MOBS[s.mob]?.boss).map((s) => MOBS[s.mob].name))].join(' and ');
  test(`a human can dodge every one of ${names}'s mechanics (${room})`, () => {
    const found = [];
    for (const seed of [1, 2]) {
      const { map, zones } = record(d, room, seed);
      assert.ok(zones.some(dodgeable), 'the fight laid down something to dodge');
      found.push(...problems(map, zones));
    }
    assert.deepEqual([...new Set(found)], [], `a human can't get out of these in time:\n  ${[...new Set(found)].join('\n  ')}`);
  });
}
