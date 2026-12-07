// Painted Tanuki Tea Terraces (render/teaterraces/, remade from scratch 2026-12-07, docs/remakes/tanuki-tea-terraces.md,
// "B, Hot at the Top": the Grand Kettle's teapot hut on the summit pours tea down a chain of pools that cool as it falls,
// hot, warm, cool, into the iced pond at the bottom, where Master Sencha sells it as "iced tea, ancient recipe (new)").
// Everything it paints is read from its map (layout.js layoutOf), so what's edited in the studio is what the game
// draws. These hold the mountain together: the pools in their order and the tea running from the hut to the pond, every
// ladder from a floor to a floor, the kettle lid and the steam taking you up, the door rules, both doors joined both
// ways, what the game needs still there, the mountain's states and no position left as a number in the art's code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { QUESTS } from '../src/data/quests.js';
import { layoutOf, floorsOf, terracesOf, groundY, DOOR_ROOM, DOOR_CLEAR, HALF, HUT } from '../src/render/teaterraces/layout.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';

const M = MAPS.tea;
const L = layoutOf(M);
// a floor at (x, y): a terrace's top, or the ground (never the pond's bed)
const terraceAt = (x, y) => terracesOf(L).find((f) => Math.abs(f.y - y) <= 1 && x >= f.x0 && x <= f.x1) ?? null;
const onGround = (x, y) => Math.abs(groundY(L, x) - y) <= 1 && !(L.POND && x > L.POND.x0 && x < L.POND.x1);
const onFloor = (x, y) => !!terraceAt(x, y) || onGround(x, y);
const floorAt = (x, y) => floorsOf(L).find(([a, b, fy]) => Math.abs(fy - y) <= 1 && x >= a && x <= b) ?? null;
const ORDER = ['hot', 'warm', 'cool'];

test('the mountain is all there: the summit, the three pools hottest at the top, the tea rows on both flanks', () => {
  assert.equal(M.look.painted, 'teaterraces');
  assert.ok(L.SUMMIT && L.HUT && L.STALL && L.STRAW && L.POND, 'the summit, the teapot hut, the stall, the straw, the iced pond');
  assert.deepEqual(L.POOLS.map((p) => p.temp), ORDER, 'the pools run hot, warm, cool from the top down');
  for (const p of L.POOLS) {
    assert.ok(p.y > L.SUMMIT.y && p.y < L.GY, `the ${p.temp} pool is between the summit and the ground`);
    assert.ok(p.b0 > p.x0 && p.b1 < p.x1, `the ${p.temp} pool's basin sits inside its terrace`);
  }
  for (const p of M.platforms) assert.ok(p.bare, `the terrace at ${p.x},${p.y} is the mountain's own (bare)`);
  assert.ok(L.ROWS.some((r) => r.side < 0) && L.ROWS.some((r) => r.side > 0), 'tea rows on both flanks');
  // the hut on the summit, its spout pouring off the summit's east end; Sencha's stall on the ground by the pond
  assert.equal(L.HUT.y, L.SUMMIT.y, 'the hut stands on the summit');
  assert.ok(L.HUT.x - HALF.hut >= L.SUMMIT.x0 && L.HUT.x + HALF.hut <= L.SUMMIT.x1, 'the hut stands wholly on the summit');
  assert.ok(L.HUT.x + HUT.spout[0] > L.SUMMIT.x1, "the spout reaches past the summit's end, so its tea falls clear");
  assert.equal(L.STALL.y, L.GY, 'the stall is at the bottom');
  // the pond: the ice cubes and the lemon slice float on it, the straw stands in it, the iced sign by it
  assert.ok(L.ICE.length >= 2 && L.LEMONS.length === 1);
  for (const c of [...L.ICE, ...L.LEMONS.map((l) => ({ x: l.x + l.w / 2 }))]) assert.ok(c.x > L.POND.x0 && c.x < L.POND.x1, `something floats off the pond at ${c.x}`);
  assert.ok(L.LEMONS[0].drift, 'the lemon slice glides');
  assert.ok(L.STRAW.x > L.POND.x0 && L.STRAW.x < L.POND.x1, 'the straw stands in the pond');
  // a sign for each temper, in (or by) its own water
  assert.deepEqual(L.SIGNS.map((s) => s.temp).sort(), ['cool', 'hot', 'iced', 'warm']);
  for (const s of L.SIGNS) {
    if (s.temp === 'iced') assert.ok(s.y === L.GY && Math.abs(s.x - L.POND.x0) < 80, 'the iced sign stands by the pond');
    else {
      const p = L.POOLS.find((q) => q.temp === s.temp);
      assert.ok(s.y === p.y && s.x > p.b0 && s.x < p.b1, `the ${s.temp} sign stands in the ${s.temp} pool`);
    }
  }
});

test('the tea runs from the hut down to the pond, cooling all the way', () => {
  const pour = L.FALLS.find((f) => f.kind === 'pour');
  assert.ok(pour && pour.from === 'hut' && pour.to === 'hot', 'the hut pours into the hot pool');
  const chain = { hot: 'warm', warm: 'cool', cool: 'iced' };
  for (const [from, to] of Object.entries(chain)) {
    const f = L.FALLS.find((q) => q.kind === 'spill' && q.from === from);
    assert.ok(f, `the ${from} pool spills`);
    assert.equal(f.to, to, `the ${from} pool spills into the ${to} ${to === 'iced' ? 'pond' : 'pool'}`);
    assert.ok(f.bottom > f.top, 'falls fall');
  }
  // nobody's climb runs through a fall
  for (const f of L.FALLS) for (const [x, t, b] of L.LADDERS) if (t < f.bottom && b > f.top) assert.ok(Math.abs(x - f.x) >= 40, `the ladder at ${x} runs through the fall at ${f.x}`);
});

test('every ladder starts on a floor and ends on a floor; every terrace can be reached', () => {
  assert.equal(M.look.ropes, 'painted');
  for (const r of M.ropes) {
    assert.ok(r.ladder, 'the terraces are climbed by bamboo ladders');
    assert.ok(terraceAt(r.x, r.top), `the ladder at ${r.x} leans on no terrace at ${r.top}`);
    assert.ok(onFloor(r.x, r.bottom), `the ladder at ${r.x} stands in the air at ${r.bottom}`);
    assert.ok(!terracesOf(L).some((f) => f.y > r.top && f.y < r.bottom && r.x >= f.x0 - 10 && r.x <= f.x1 + 10), `the ladder at ${r.x} runs through a terrace`);
    assert.ok(!L.POOLS.some((p) => (p.y === r.top || p.y === r.bottom) && r.x > p.b0 - 20 && r.x < p.b1 + 20), `the ladder at ${r.x} stands in a pool`);
  }
  // the kettle lid on a tea row, bouncing you up onto a floor above it
  assert.equal(L.LIDS.length, 1);
  const lid = L.LIDS[0];
  assert.ok(onFloor(lid.x, lid.y), 'the lid sits on a floor');
  assert.ok(terracesOf(L).some((f) => lid.x >= f.x0 && lid.x <= f.x1 && f.y < lid.y - 60 && f.y > lid.y - lid.up), 'the lid bounces you onto a terrace above');
  // the hot pool's steam lifts you to the summit
  const s = L.STEAM;
  assert.ok(s && s.bottom === L.POOLS[0].y && s.x > L.POOLS[0].x0 && s.x < L.POOLS[0].x1, "the steam rises off the hot pool's terrace");
  assert.ok(s.top < L.SUMMIT.y && s.x > L.SUMMIT.x0 + 20 && s.x < L.SUMMIT.x1 - 20, 'it carries you up past the summit, to land on it');
  for (const sp of M.spawns) if (!sp.respawn && sp.y === s.bottom) assert.ok(Math.abs(sp.x - s.x) >= s.w, `a ${sp.mob} stands in the steam`);
  // every terrace: a ladder up onto it, the lid's bounce, or the steam
  for (const f of terracesOf(L)) {
    const up = L.LADDERS.some(([x, t]) => t === f.y && x >= f.x0 && x <= f.x1)
      || (lid.y - lid.up < f.y && f.y < lid.y && lid.x >= f.x0 && lid.x <= f.x1)
      || (f === L.SUMMIT && s.top < f.y);
    assert.ok(up, `no way up onto the terrace at ${f.x0},${f.y}`);
  }
});

test('the door rules: every door on a floor with room, nothing crowding its doorway', () => {
  for (const p of M.portals) {
    const y = p.y ?? L.GY;
    const fl = floorAt(p.x, y);
    assert.ok(fl, `the ${p.id} door at ${p.x},${y} stands on no floor`);
    const edgeW = p.x < DOOR_ROOM;
    const edgeE = p.x > L.WIDTH - DOOR_ROOM;
    if (!edgeW) assert.ok(p.x - fl[0] >= DOOR_ROOM, `the ${p.id} door has no room on its west side (${p.x - fl[0]})`);
    if (!edgeE) assert.ok(fl[1] - p.x >= DOOR_ROOM, `the ${p.id} door has no room on its east side (${fl[1] - p.x})`);
    for (const r of M.ropes) if (y >= r.top && y <= r.bottom) assert.ok(Math.abs(r.x - p.x) >= DOOR_CLEAR, `a ladder at ${r.x} crowds the ${p.id} door`);
    for (const l of L.LIDS) if (l.y === y) assert.ok(Math.abs(l.x - p.x) >= DOOR_CLEAR + 22, `the kettle lid crowds the ${p.id} door`);
  }
  // the cave's arch wholly on the map (the camera stops at the map's edge)
  assert.ok(L.CAVE && L.CAVE.x + 52 + 18 <= L.WIDTH, "the cave's mouth runs off the map's edge");
});

test('the doors are painted, each joined both ways', () => {
  const ids = M.portals.map((p) => p.id).sort();
  assert.deepEqual(ids, ['east', 'west']);
  const kinds = { west: 'road', east: 'cave' };
  for (const p of M.portals) {
    assert.equal(p.art?.kind, kinds[p.id], `${p.id} is painted as its own door`);
    const there = MAPS[p.to]?.portals.find((q) => q.id === p.toPortal);
    assert.ok(there, `${p.id} leads to ${p.to}'s ${p.toPortal}, which exists`);
    assert.equal(there.to, 'tea', `${p.to}'s ${p.toPortal} leads back to the tea terraces`);
    assert.equal(there.toPortal, p.id, `${p.to}'s ${p.toPortal} comes out at the tea terraces' ${p.id}`);
    assert.ok(p.way && p.signed && p.wipe, `${p.id} is a signed door with its own wipe`);
  }
  const at = (id) => M.portals.find((p) => p.id === id);
  assert.equal(at('west').to, 'ruins');
  assert.equal(at('east').to, 'cave');
  // the Ruins road in at the bottom west, the Crystal Cave road off the high east row
  assert.equal(at('west').y, L.GY);
  assert.ok(at('east').y < L.POOLS[1].y && L.ROWS.some((r) => r.y === at('east').y && r.x1 >= L.WIDTH), 'the cave road leaves east off a high row');
});

test('what the game needs here survived the remake', () => {
  // the Mist Hollow (tea_lanterns visits it) is still a zone, at the bottom
  const zones = (M.spawnRule?.zones ?? []).map((z) => z.name);
  for (const q of Object.values(QUESTS)) for (const o of q.objectives ?? []) if (o.type === 'visit' && o.map === 'tea' && o.place) {
    const place = o.place.replace(/^the /, '');
    assert.ok(zones.includes(place) && (M.zones ?? []).some((z) => z.name === place), `${q.id} visits ${o.place}, which is gone`);
  }
  // every gathering spot on a floor, the summit plum and the night flowers still here
  for (const n of M.nodes) assert.ok(onFloor(n.x, n.y), `the ${n.kind} spot at ${n.x},${n.y} is on no floor`);
  assert.ok(M.nodes.some((n) => n.pool?.shrine_plum && n.y === L.SUMMIT.y), 'the plum by the hut on the summit');
  assert.ok(M.nodes.some((n) => n.night), 'the night flowers are still here');
  assert.ok(M.spirit && M.lamps.length >= 6);
  // Master Sencha at her stall at the bottom
  assert.ok(L.SENCHA && Math.abs(L.SENCHA.x - L.STALL.x) < 160, 'Sencha stands by her stall');
  // the monsters: on floors, about the other remade maps' per screen, all three kinds, spread up the mountain
  const mobs = M.spawns.filter((s) => !s.respawn);
  const perScreen = (mobs.length * (M.perSpawn ?? 1)) / ((M.width * M.height) / (640 * 360));
  assert.ok(perScreen >= 2.4 && perScreen <= 3.4, `${perScreen.toFixed(2)} monsters a screen`);
  for (const s of M.spawns) assert.ok(onFloor(s.x, s.y), `a ${s.mob} spawns in the air at ${s.x},${s.y}`);
  for (const k of ['kettletanuki', 'tanukipicker', 'lantertanuki']) assert.ok(mobs.some((s) => s.mob === k), `no ${k}`);
  assert.ok(mobs.filter((s) => s.y < L.GY).length >= mobs.length / 2, 'at least half of them up the mountain');
  // the Grand Kettle's fight at the bottom of the falls (his fight's moves keep to the ground)
  assert.ok(M.nest && M.nest.mob === 'grandkettle' && M.nest.y === L.GY && onGround(M.nest.x, M.nest.y), "the Grand Kettle's fight is on the ground");
});

test('nothing on the mountain overlaps, floats or stands in a doorway (the crowding check)', () => {
  const bad = crowdingOf(M).filter((c) => c.level === 'bad');
  assert.deepEqual(bad.map((c) => c.text), []);
});

test('the lock keeps every prop where the map says (within a little)', () => {
  for (const l of L.LOCKS) {
    assert.ok(!l.why, `${l.id} found no place: ${l.why}`);
    assert.ok(Math.abs(l.x - l.from) <= 4, `${l.id} was moved ${l.x - l.from} px: move it in the map`);
  }
  // each lamp's light where its lantern hangs: the stall's on its eave, a stone lantern's in its fire box
  for (const l of L.STALL_LAMPS) assert.ok(Math.abs(l.x - L.STALL.x) < HALF.stall, 'the stall lamp hangs off the stall');
  for (const l of L.TORO_LAMPS) assert.ok(L.TOROS.some((t) => Math.abs(t.x - l.x) <= 2), `the stone lantern light at ${l.x} has no stone lantern`);
});

test('the art keeps no positions of its own: everything placed comes from the map', () => {
  for (const f of fs.readdirSync(new URL('../src/render/teaterraces/', import.meta.url))) {
    if (f === 'layout.js') continue;
    const src = fs.readFileSync(new URL(`../src/render/teaterraces/${f}`, import.meta.url), 'utf8');
    for (const n of ['1474', '2515', '1080', '1420', '1640', '868', '978', '1298', '1398', '904', '1556', '2440', '1735', '1825', '1860', '1925', '1980', '1760', '1520', '1040', '2000', '2600']) assert.ok(!new RegExp(`\\b${n}\\b`).test(src), `${f} still places something at ${n}`);
  }
});

test("the mountain's states: the Grand Kettle asleep until his fight is won, awake after; no wind before the finale", async () => {
  const { drawTeaStreet } = await import('../src/render/teaterraces/index.js');
  const map = { ...M };
  drawTeaStreet(null, map, { x: 0, y: 0 }, 640, 0, {});
  assert.equal(map.spAwake, false);
  assert.equal(map.spWind, false);
  assert.equal(map.spYou, null);
  drawTeaStreet(null, map, { x: 0, y: 0 }, 640, 0, { x: 300, y: L.GY, kettleAwake: true, wind: true });
  assert.equal(map.spAwake, true);
  assert.equal(map.spWind, true);
  assert.deepEqual(map.spYou, { x: 300, y: L.GY });
});

// Planted (the player 2026-12-06: no bottom outline sitting on a floor): everything the mountain stands on a floor is
// drawn through plant(), cut at the floor line. Only what hangs, floats, bounces or lies on top of something else may be
// drawn whole.
test('everything the mountain stands on a floor is planted in it, never set down on it', () => {
  const src = fs.readFileSync(new URL('../src/render/teaterraces/index.js', import.meta.url), 'utf8');
  // (the straw too, though it stands in the pond's water: its flat end once showed on the bed's pebbles, the player
  // 2026-12-07: "not merged". Water is no excuse: a thing standing on a bed under water is pushed into it)
  const ground = ['hut', 'stall', 'sign', 'toro', 'ladder', 'post', 'hedge', 'roadDoor', 'caveDoor', 'straw', 'kettleLid'];
  for (const n of ground) {
    assert.ok(src.includes(`plant(ctx, ${n}Piece(`), `${n}Piece is drawn without plant(): its bottom outline would sit on its floor`);
    assert.ok(!src.includes(`at(ctx, ${n}Piece(`) && !src.includes(`both(ctx, ${n}Piece(`), `${n}Piece is drawn whole somewhere (at/both): plant it`);
  }
  // (drawn whole: the face, ground, terraces, pools, summit and pond are the floors themselves; the hut's lid sits on the
  // hut; the lanterns hang; the ice and the lemon float; the loose flowers fall, cut at the grass once down)
  const whole = new Set(['face', 'ground', 'rows', 'pool', 'summit', 'pond', 'lid', 'lantern', 'ice', 'lemon']);
  for (const [, n] of src.matchAll(/(?:at|both)\(ctx, (\w+)Piece\(/g)) assert.ok(whole.has(n), `${n}Piece is drawn whole: if it stands on a floor, plant it (and add it to the planted list here)`);
});
