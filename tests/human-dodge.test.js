// Can a human dodge every boss's mechanics? (2026-11-30, the player: "need to add a test where if a human can
// actually dodge the mechanics".) Each dungeon boss is fought in its own room by a found group (the game's own
// helpers), its telegraphs recorded with when each showed; then every stretch of its casts (overlapping casts
// followed as one) is checked against a human's limits (tools/studio/core/dodgecheck.js: half a second to react,
// the game's own walking speed, a jump up onto a ledge, a jump on the spot), from the usual spots round the boss
// (in close, a little back, at range, either side) and from where the group really stood. Nothing a human can't
// get out of. (The helpers' perfect dodging proves nothing about a person: this is the test for a person.)
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { MAPS } from '../src/data/maps.js';
import { MOBS } from '../src/data/mobs.js';
import { DUNGEONS } from '../src/data/dungeons.js';
import { dodgeable, survive, baitFair, HUMAN } from '../tools/studio/core/dodgecheck.js';
import { recordFight, dodgeProblems } from '../tools/studio/core/fightfair.js';
import { recordFieldFight, fieldProblems, inCheckerWords } from '../tools/studio/core/fieldfair.js';
import { navOf } from '../src/world/nav.js';


// Every dungeon room with a boss in it.
const ROOMS = Object.entries(DUNGEONS).flatMap(([d, def]) => (def.rooms ?? []).filter((r) => (MAPS[r]?.spawns ?? []).some((s) => MOBS[s.mob]?.boss && MOBS[s.mob]?.mech)).map((room) => ({ d, room })));

// (recording a fight and finding what a human can't get out of: core/fightfair.js, shared with the Fight maker)
const record = (d, room, seed, secs = 150) => recordFight(d, room, seed, { secs });
const problems = dodgeProblems;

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

// (Fights whose later phases come late, recorded longer: Astraea's rotation turns over as her health drops, and a
// group with a Mage healer, 2026-12-05, no longer the old Songbird, wears her down a little slower.)
const LONGER = { observatory6: 200 };

// (Only the dungeons up to date are held to it: the rest are outdated and get remade, the player 2026-12-06.)
const CURRENT = new Set(['hollow', 'manor']);

// The field bosses' fights (2026-12-11, core/fieldfair.js), each on its own map and floor, its room opened for it. (Held
// to it as each is remade.)
const FIELD = [
  { map: 'peak', mob: 'fubuki', at: { x: 1660, y: 1640, x1: 980, x2: 2020 } },
  { map: 'springs', mob: 'ophidia', at: { x: 950, y: 760 } },
  // (Nimbelle on the Sky Garden's flat cloud floor)
  { map: 'sky', mob: 'nimbelle', at: { x: 1200, y: 1580, x1: 700, x2: 1900 } },
];
test('a field boss\'s telegraphs in the checker\'s words: a marker fixing too late is caught, a low lane is jumped', () => {
  const rec = { seen: 0, lands: 2, cast: 'c', bx: 1500, group: [], damage: 100, kind: 'mark', follow: true, w: 70, x: 1500 };
  const late = inCheckerWords([{ ...rec, lock: 0.45 }], 1640).zones[0];
  assert.equal(baitFair(late), false, 'too late to step out');
  assert.ok(baitFair(inCheckerWords([{ ...rec, lock: 0.65 }], 1640).zones[0]), 'time to step out');
  const sun = [0, 1, 2].map((i) => ({ ...rec, kind: 'lane', low: true, flow: 1, x: 1000 + i * 100, w: 100, lands: 2 + i * 0.2 }));
  const [sweep] = inCheckerWords(sun, 1640).zones;
  assert.equal(sweep.kind, 'sweep');
  assert.equal(Math.round(sweep.speed), 500);
  const { odd } = inCheckerWords([{ ...rec, kind: 'raid' }, { ...rec, kind: 'beam' }], 1640);
  assert.deepEqual(odd, ['beam'], 'a kind it does not know is told, never skipped quietly');
});
for (const { map, mob, at } of FIELD) {
  test(`a human can dodge every one of ${MOBS[mob].name}'s mechanics (${map}, a field boss)`, () => {
    const found = [];
    for (const seed of [1, 2]) {
      const rec = recordFieldFight(map, mob, at, seed);
      assert.deepEqual(rec.odd, [], 'every telegraph put in the checker\'s words');
      assert.ok(rec.zones.some(dodgeable), 'the fight laid down something to dodge');
      found.push(...fieldProblems(rec));
    }
    assert.deepEqual([...new Set(found)], [], `a human can't get out of these in time:\n  ${[...new Set(found)].join('\n  ')}`);
  });
}

for (const { d, room } of ROOMS) {
  const names = [...new Set((MAPS[room].spawns ?? []).filter((s) => MOBS[s.mob]?.boss).map((s) => MOBS[s.mob].name))].join(' and ');
  test(`a human can dodge every one of ${names}'s mechanics (${room})`, { skip: !CURRENT.has(d) && 'an outdated dungeon, to be remade' }, () => {
    const found = [];
    for (const seed of [1, 2]) {
      const { map, zones } = record(d, room, seed, LONGER[room]);
      assert.ok(zones.some(dodgeable), 'the fight laid down something to dodge');
      found.push(...problems(map, zones));
    }
    assert.deepEqual([...new Set(found)], [], `a human can't get out of these in time:\n  ${[...new Set(found)].join('\n  ')}`);
  });
}
