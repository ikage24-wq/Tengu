// Painted Starfall Heights (render/starfall/, remade from scratch 2026-12-11 from the player's pick "C", The Moon, In
// for Repairs: the real moon up on two red jacks in a workshop on the clouds under the night sky, scaffold decks all
// round it and boards across its face as floors; its phases painted on by hand, half of it wet dark paint behind a
// dashed line, a monk up a ladder with the brush; pots of FULL, HALF, CRESCENT and NEW, a puddle of moon paint;
// Twinkle standing in as the bulb in an open hatch under TEMPORARY BULB; the net hook and the lantern on its crown, the
// Sky Whale swimming low over it). Everything it paints is read from its map (layout.js layoutOf), so what's edited in
// the studio is what the game draws. These hold it together: the moon and what's on it, the floors climbed ladder by
// ladder, the crown on top, the door rules, the doors joined both ways, what the game needs still there, the spawn rule,
// the lock, life and no position left as a number in the art.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { QUESTS } from '../src/data/quests.js';
import { NPCS } from '../src/data/npcs.js';
import { SPOTS } from '../src/data/fishing.js';
import { STORY_LOCKS } from '../src/data/story.js';
import { layoutOf, floorsOf, floorsUp, thingsOf, moonAt, DOOR_ROOM, DOOR_CLEAR, HATCH } from '../src/render/starfall/layout.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';

const M = MAPS.starfall;
const L = layoutOf(M);
const upAt = (x, y) => floorsUp(L).find((f) => Math.abs(f.y - y) <= 1 && x >= f.x0 && x <= f.x1) ?? null;
const onFloor = (x, y) => !!upAt(x, y) || L.FLATS.some(([a, b, fy]) => Math.abs(y - fy) <= 1 && x >= a && x <= b);
const floorAt = (x, y) => floorsOf(L).find(([a, b, fy]) => Math.abs(fy - y) <= 1 && x >= a && x <= b) ?? null;

test('the moon is in for repairs: up on its two jacks, half painted, its hatch open, the crown flat on top', () => {
  assert.equal(M.look.painted, 'starfall');
  const O = L.MOON;
  assert.ok(O && O.r >= 500, 'a big moon');
  assert.ok(O.paint > 0.3 && O.paint < 0.7, 'about half of it painted dark');
  for (const p of M.platforms) assert.ok(p.bare, `the floor at ${p.x},${p.y} is the workshop's own (bare)`);
  // the jacks stand on the floor under it, one each side of its middle, their saddles up under its rim
  assert.equal(L.JACKS.length, 2, 'two jacks');
  assert.ok(L.JACKS[0].x < O.x && L.JACKS[1].x > O.x, 'one each side of its middle');
  for (const j of L.JACKS) {
    assert.equal(j.y, L.GY, 'the jack stands on the floor');
    assert.ok(j.top > O.y && j.top < O.y + O.r, 'its saddle meets the underside of the moon');
    assert.ok(L.GY - j.top > 300, 'the moon is up off the floor: room to walk under it');
  }
  assert.ok(O.y + O.r < L.GY - 300, 'the moon hangs well clear of the floor');
  // the boards across its face hang off it on brackets; the decks stand on their posts outside its rim
  for (const f of L.BOARDS) {
    const m = moonAt(L, f.y);
    assert.ok(m && f.x0 < m[0] && f.x1 > m[1], `the board at ${f.y} runs right across the moon's face`);
  }
  for (const f of L.DECKS) {
    const m = moonAt(L, f.y - 40);
    assert.ok(!m || f.x1 <= m[0] + 40 || f.x0 >= m[1] - 40, `the deck at ${f.x0},${f.y} stands in the moon`);
  }
  // the hatch stands open on a board, on the moon's front; Twinkle in it, the bulb; nothing spawns at her
  const H = L.HATCH;
  assert.ok(H && L.BOARDS.some((f) => f.y === H.y && H.x > f.x0 && H.x < f.x1), 'the hatch opens onto a board');
  assert.ok(Math.abs(H.x - O.x) < O.r * 0.4, "it's on the moon's front");
  const tw = M.npcs.find((n) => n.id === 'twinkle');
  assert.ok(NPCS.twinkle && tw && tw.y === H.y && Math.abs(tw.x - H.x) < HATCH.w / 2, 'Twinkle stands in its hatch');
  assert.ok((M.spawnRule.quiet ?? []).some(([x, y, r]) => y === H.y && Math.abs(x - tw.x) < 20 && r >= 100), 'no monster in her hatch');
  // the crown: flat on the moon's top, the net hook and the lantern on it
  const C = L.CROWN;
  assert.ok(C && C.y >= O.y - O.r && C.y - (O.y - O.r) < 40, 'the crown is cut flat on top of the moon');
  assert.ok(C.x0 < O.x && C.x1 > O.x, 'it is the top of the moon');
  for (const [k, o] of [['HOOK', L.HOOK], ['LANTERN', L.LANTERN]]) assert.ok(o && o.y === C.y && o.x > C.x0 + 10 && o.x < C.x1 - 10, `the ${k} stands on the crown`);
  assert.ok(L.HOOK.x < L.LANTERN.x, 'the hook and the lantern, one each side');
});

test('on the floor: the phase pots, the puddle of moon paint under the moon, the board, the timber', () => {
  const O = L.MOON;
  for (const [k, o] of [['POTS', L.POTS], ['PUDDLE', L.PUDDLE], ['BOARD', L.BOARD], ['TIMBER', L.TIMBER]]) assert.ok(o && o.y === L.GY, `${k} stands on the floor`);
  assert.ok(Math.abs(L.PUDDLE.x - O.x) < O.r * 0.4, 'the puddle lies right under the moon, where the paint drips');
  assert.ok(L.JACKS[0].x < L.PUDDLE.x && L.PUDDLE.x < L.JACKS[1].x, 'between the jacks');
  // the painter's ladder: a real climbable one, up the painted side; the lambs' cradle hangs off a board on the bright
  // side
  const painter = M.ropes.filter((r) => r.painter);
  assert.equal(painter.length, 1, 'one painter\'s ladder');
  const p = painter[0];
  assert.ok(p.x > O.x && moonAt(L, (p.top + p.bottom) / 2)?.[1] > p.x, 'it leans on the painted side of the moon');
  const C = L.CRADLE;
  assert.ok(C && C.x < O.x && C.from < C.top && C.top < C.bottom, 'the polishing cradle hangs on the bright side');
  // the whale passes low over the crown; the lamps hang under the floors
  assert.ok(L.WHALE && L.WHALE.y < L.CROWN.y - 150, 'the Sky Whale swims over the crown');
  assert.ok(L.LAMPS.length >= 8);
  for (const b of L.LAMPS) assert.ok(floorsUp(L).some((f) => b.x > f.x0 && b.x < f.x1 && b.y > f.y && b.y - f.y < 40), `the lamp at ${b.x},${b.y} hangs under a floor`);
});

test('every floor is climbed up to ladder by ladder, from the cloud floor to the crown and the terrace deck', () => {
  assert.equal(M.look.ropes, 'painted');
  for (const r of M.ropes) {
    assert.ok(r.ladder, 'the workshop is climbed by ladders');
    assert.ok(upAt(r.x, r.top), `the ladder at ${r.x} leans on no floor at ${r.top}`);
    assert.ok(onFloor(r.x, r.bottom), `the ladder at ${r.x} stands in the air at ${r.bottom}`);
    assert.ok(!floorsUp(L).some((f) => f.y > r.top && f.y < r.bottom && r.x >= f.x0 - 10 && r.x <= f.x1 + 10), `the ladder at ${r.x} runs through a floor`);
  }
  // every floor can be reached from the cloud floor: ladders, a floor's end down onto the one under it, a hop up onto
  // one whose end meets yours
  const JUMP = 90;
  const foot = { x0: 0, x1: L.WIDTH, y: L.GY };
  const nodes = [...floorsUp(L), foot];
  // (the basin by the pier is a step down off the floor and a step back up: part of it)
  const at = (x, y) => nodes.find((f) => Math.abs(f.y - y) <= 1 && x >= f.x0 - 1 && x <= f.x1 + 1);
  const under = (x, y) => nodes.filter((f) => f.y > y && x >= f.x0 && x <= f.x1).sort((p, q) => p.y - q.y)[0];
  const ways = new Map(nodes.map((f) => [f, new Set()]));
  const link = (f, g) => f && g && f !== g && ways.get(f).add(g);
  for (const [x, t, b] of L.LADDERS) {
    link(at(x, t), at(x, b));
    link(at(x, b), at(x, t));
  }
  for (const f of nodes) {
    for (const x of [f.x0 - 2, f.x1 + 2]) link(f, under(x, f.y));
    for (const g of nodes) if (g.y <= f.y && f.y - g.y <= JUMP && (Math.abs(g.x0 - f.x1) <= 24 || Math.abs(g.x1 - f.x0) <= 24)) link(f, g);
  }
  const seen = new Set([foot]);
  const todo = [foot];
  while (todo.length) for (const g of ways.get(todo.pop())) if (!seen.has(g)) {
    seen.add(g);
    todo.push(g);
  }
  for (const f of nodes) assert.ok(seen.has(f), `no way up onto the floor at ${f.x0},${f.y}`);
  // nothing stands higher than the crown and the terrace's loading deck
  assert.equal(L.TOP, Math.min(...floorsUp(L).map((f) => f.y)));
});

test('the door rules: every door on a floor with room, nothing crowding its doorway', () => {
  for (const p of M.portals) {
    const y = p.y ?? L.GY;
    const fl = floorAt(p.x, y);
    assert.ok(fl, `the ${p.id} door at ${p.x},${y} stands on no floor`);
    if (p.x >= DOOR_ROOM) assert.ok(p.x - fl[0] >= DOOR_ROOM, `the ${p.id} door has no room on its west side (${p.x - fl[0]})`);
    if (p.x <= L.WIDTH - DOOR_ROOM) assert.ok(fl[1] - p.x >= DOOR_ROOM, `the ${p.id} door has no room on its east side (${fl[1] - p.x})`);
    for (const r of M.ropes) if (y >= r.top && y <= r.bottom) assert.ok(Math.abs(r.x - p.x) >= DOOR_CLEAR, `a ladder at ${r.x} crowds the ${p.id} door`);
    for (const q of M.portals) if (q !== p && (q.y ?? L.GY) === y) assert.ok(Math.abs(q.x - p.x) >= DOOR_CLEAR * 2, `the ${q.id} door crowds the ${p.id} door`);
  }
});

test('the doors are painted, each joined both ways; the Moon Terrace is up top and barred until its quest', () => {
  const kinds = { west: 'garden', whale: 'pier', terrace: 'terrace' };
  assert.deepEqual(M.portals.map((p) => p.id).sort(), Object.keys(kinds).sort());
  for (const p of M.portals) {
    assert.equal(p.art?.kind, kinds[p.id], `${p.id} is painted as its own door`);
    const there = MAPS[p.to]?.portals.find((q) => q.id === p.toPortal);
    assert.ok(there, `${p.id} leads to ${p.to}'s ${p.toPortal}, which exists`);
    assert.equal(there.to, 'starfall', `${p.to}'s ${p.toPortal} leads back to the Heights`);
    assert.equal(there.toPortal, p.id, `${p.to}'s ${p.toPortal} comes out at the Heights' ${p.id}`);
    assert.ok(p.way && p.signed && p.wipe, `${p.id} is a signed door with its own wipe`);
  }
  assert.equal(M.portals.find((p) => p.id === 'west').to, 'sky');
  assert.equal(M.portals.find((p) => p.id === 'whale').to, 'cloudcatch_pier');
  const T = M.portals.find((p) => p.id === 'terrace');
  assert.equal(T.to, 'terrace');
  assert.ok(T.y <= L.CROWN.y, 'the terrace door is at the very top');
  assert.equal(STORY_LOCKS['starfall.terrace']?.quest, 'story_6_3', 'it opens with the story');
  assert.ok(M.portals.find((p) => p.id === 'west').y === L.GY && M.portals.find((p) => p.id === 'whale').y === L.GY, 'the garden and the pier leave from the cloud floor');
});

test('what the game needs here survived the remake', () => {
  assert.equal(M.name, 'Starfall Heights');
  assert.equal(M.town, 'grove');
  const visits = Object.values(QUESTS).filter((q) => (q.objectives ?? []).some((o) => o.type === 'visit' && o.map === 'starfall'));
  assert.ok(visits.length >= 3, 'the story and the quests still come here');
  // (Celeste's dream net and Nimbus's lantern want the very top: only the crown and the terrace's loading deck count)
  const tops = floorsUp(L).filter((f) => f.y <= 400);
  for (const q of visits) for (const o of q.objectives) if (o.type === 'visit' && o.map === 'starfall' && o.above != null) {
    assert.ok(tops.includes(L.CROWN), `${q.id}: the crown is above ${o.above}`);
    for (const f of floorsUp(L)) if (f.y <= o.above) assert.ok(f === L.CROWN || f.y <= L.CROWN.y, `${q.id}: the floor at ${f.x0},${f.y} counts as the top`);
  }
  for (const n of M.nodes) assert.ok(onFloor(n.x, n.y), `the ${n.kind} spot at ${n.x},${n.y} is on no floor`);
  for (const k of ['ore', 'wood', 'herb', 'fiber']) assert.ok(M.nodes.some((n) => n.kind === k), `no ${k} spot`);
  assert.ok(M.nodes.some((n) => n.night), 'a night-only rock');
  const spot = SPOTS.starfall?.[0];
  assert.ok(spot && spot.sky && L.BASIN && spot.y === L.BASIN.y && spot.x > L.BASIN.x0 && spot.x < L.BASIN.x1 && spot.bx > L.BASIN.x0, 'you fish in a pool of night sky in the basin sunk in the floor');
  assert.ok(L.BASIN.y - L.GY <= 24, 'a step down into it, no more');
  assert.ok(M.spirit && M.lamps.length >= 8);
  assert.deepEqual((M.zones ?? []).map((z) => z.name), ['The Workshop Floor', 'The Scaffold', "The Moon's Face", 'The Crown']);
  assert.ok(M.habitats.shepherdess.home && M.habitats.monk.home, 'the lambs and the monks keep watch round the moon');
});

test('the spawn rule puts every monster on a floor, about three to a screen, from the floor to the crown', () => {
  assert.ok(M.spawnRule, 'the monsters are spread by the spawn rule');
  const perScreen = (M.spawns.length * (M.perSpawn ?? 1)) / ((M.width * M.height) / (640 * 360));
  assert.ok(perScreen >= 2.4 && perScreen <= 3.4, `${perScreen.toFixed(2)} monsters a screen`);
  for (const s of M.spawns) assert.ok(onFloor(s.x, s.y), `a ${s.mob} spawns in the air at ${s.x},${s.y}`);
  for (const k of ['windbird', 'kiterider', 'shepherdess', 'monk', 'harpist', 'starspirit']) assert.ok(M.spawns.some((s) => s.mob === k), `no ${k}`);
  assert.ok(M.spawns.some((s) => s.y === L.GY), 'monsters on the floor');
  assert.ok(M.spawns.some((s) => s.y < 800 && s.mob === 'starspirit'), 'star spirits up top');
  for (const y of new Set(floorsUp(L).filter((f) => f !== L.CROWN && f.y > 400).map((f) => f.y))) assert.ok(M.spawns.some((s) => s.y === y), `no monster on the floors at ${y}`);
  for (const s of M.spawns) assert.ok(s.y > 400 || s.mob === 'selene', `a ${s.mob} on the crown or the terrace deck`);
});

test('nothing in the workshop overlaps, floats or stands in a doorway (the crowding check)', () => {
  const bad = crowdingOf(M).filter((c) => c.level === 'bad');
  assert.deepEqual(bad.map((c) => c.text), []);
});

test('the lock keeps every prop where the map says (within a little)', () => {
  assert.ok(L.LOCKS.length >= 6, 'every standing prop goes through the lock');
  for (const l of L.LOCKS) {
    assert.ok(!l.why, `${l.id} found no place: ${l.why}`);
    assert.ok(Math.abs(l.x - l.from) <= 4, `${l.id} was moved ${l.x - l.from} px: move it in the map`);
  }
});

test('every thing on a floor says what it is and how it lives', () => {
  const things = thingsOf(M);
  assert.ok(things.length >= 10);
  for (const t of things) {
    assert.ok(t.name && t.life && t.life.length > 20, `${t.name ?? 'a thing'} at ${t.x},${t.y} has no life of its own`);
    assert.ok(onFloor(t.x, t.y), `${t.name} at ${t.x},${t.y} stands on no floor`);
  }
});

test('the art keeps no positions of its own: everything placed comes from the map', () => {
  const places = new Set();
  const add = (...ns) => ns.forEach((n) => Number.isFinite(n) && n >= 300 && places.add(String(n)));
  for (const p of M.platforms) add(p.x, p.y, p.x + p.w);
  for (const r of M.ropes) add(r.x, r.top, r.bottom);
  for (const s of M.scenery) add(s.x, s.y, s.r, s.top, s.bottom);
  for (const p of M.portals) add(p.x, p.y);
  for (const l of M.lamps) add(l.x, l.y);
  for (const n of M.nodes) add(n.x);
  add(M.width, M.groundY, M.height);
  assert.ok(places.size >= 50);
  for (const f of fs.readdirSync(new URL('../src/render/starfall/', import.meta.url))) {
    // (the layout is where the map is read; the far view is its own picture in its own frame behind the map)
    if (f === 'layout.js' || f === 'back.js') continue;
    const src = fs.readFileSync(new URL(`../src/render/starfall/${f}`, import.meta.url), 'utf8').replace(/\/\/.*$/gm, '');
    for (const n of places) {
      if (TILE_SIZES[f]?.includes(n)) continue;
      assert.ok(!new RegExp(`(?<![.\\w#])${n}(?![.\\w])`).test(src), `${f} still places something at ${n}`);
    }
  }
});
// (how long a painted stretch of the cloud floor is: a size of a picture, not a place)
const TILE_SIZES = { 'pieces.js': ['640'] };

test('the street hook hands the painter who is walking and how far the story has got', async () => {
  const { drawStarStreet } = await import('../src/render/starfall/index.js');
  const map = { ...M };
  drawStarStreet(null, map, { x: 0, y: 0 }, 640, 0, {});
  assert.equal(map.sfYou, null);
  assert.deepEqual(map.sfMobs, []);
  assert.deepEqual(map.sfStory, { terraceOpen: false, whaleAwake: false, whaleLamp: false, netHung: false });
  drawStarStreet(null, map, { x: 0, y: 0 }, 640, 0, { x: 300, y: L.GY, terraceOpen: true, mobs: [{ x: 500, y: L.GY, hp: 10 }, { x: 600, y: L.GY, hp: 0 }, { x: 700, y: 900, hp: 5, def: { fly: true } }] });
  assert.deepEqual(map.sfYou, { x: 300, y: L.GY });
  assert.deepEqual(map.sfMobs, [{ x: 500, y: L.GY }], 'the living walkers stir the things they pass');
  assert.equal(map.sfStory.terraceOpen, true);
  const town = fs.readFileSync(new URL('../src/render/town.js', import.meta.url), 'utf8');
  assert.ok(town.includes('drawStarStreet('), 'the game calls the street hook');
  const scene = fs.readFileSync(new URL('../src/render/scene.js', import.meta.url), 'utf8');
  for (const k of ['terraceOpen', 'whaleAwake', 'whaleLamp', 'netHung']) assert.ok(scene.includes(`${k}:`), `the game hands the street hook ${k}`);
});

// Planted (the player 2026-12-06: no bottom outline sitting on a floor): everything standing on a floor is drawn
// through plant(), cut at the floor line. Only what hangs, floats or is a floor itself may be drawn whole.
test('everything the workshop stands on a floor is planted in it, never set down on it', () => {
  const src = fs.readFileSync(new URL('../src/render/starfall/index.js', import.meta.url), 'utf8');
  const ground = ['jack', 'post', 'ladder', 'gardenDoor', 'pierDoor', 'terraceDoor', 'puddle', 'pots', 'easel', 'timber', 'hook', 'lanternPost', 'hatchLeaf'];
  for (const n of ground) {
    assert.ok(src.includes(`plant(ctx, ${n}Piece(`), `${n}Piece is drawn without plant(): its bottom outline would sit on its floor`);
    assert.ok(!src.includes(`at(ctx, ${n}Piece(`) && !src.includes(`both(ctx, ${n}Piece(`), `${n}Piece is drawn whole somewhere (at/both): plant it`);
  }
  // (drawn whole: the decks, the boards and the cloud floor are floors themselves; the whale swims; the jack handles
  // sit in their sockets; the TEMPORARY BULB board, the work lamps, the pier lamp, the cradle and the lantern hang; the
  // notice and the loose plank ride on top of the board and the timber; the pool's water over the waders is water,
  // no outline of its own (the pool itself is painted with the cloud floor))
  const whole = new Set(['whale', 'whaleTail', 'whaleFin', 'jackHandle', 'deck', 'board', 'bulbSign', 'bulb', 'ground', 'pierLamp', 'notice', 'plank', 'lantern', 'cradle', 'poolWater']);
  for (const [, n] of src.matchAll(/(?:at|both)\(ctx, (\w+)Piece\(/g)) assert.ok(whole.has(n), `${n}Piece is drawn whole: if it stands on a floor, plant it (and add it to the planted list here)`);
});

// The front layer (drawStarFront, the player's audit 2026-12-11: every remade map has one, like the Springs' and the
// Cave's): the pool of night sky in the basin by the pier (the fishing spot) lies in the floor where you stand to fish,
// its water over whoever wades only down to the floor (their name under their feet stays clear), and the game draws it.
test('the front layer: the pool of night sky lies in the basin, under the fishing spot, and the game draws it', async () => {
  const map = MAPS.starfall;
  const L = layoutOf(map);
  const { poolOf, poolWaterPiece, POOL } = await import('../src/render/starfall/pieces.js');
  const Q = poolOf(L);
  assert.ok(Q, 'the basin has its pool');
  assert.equal(Q.bed, L.BASIN.y);
  assert.ok(Q.x0 < L.BASIN.x0 && Q.x1 > L.BASIN.x1 && Q.x0 > L.BASIN.x0 - 20 && Q.x1 < L.BASIN.x1 + 20, 'its ends are where the basin\'s slopes cross its surface');
  for (const f of SPOTS.starfall) {
    assert.ok(f.bx > Q.x0 && f.bx < Q.x1 && f.x > Q.x0 && f.x < Q.x1, 'you fish from in the pool, into the pool');
    assert.ok(Math.abs(f.by - Q.y) <= 2, `the float sits on the pool's surface (${f.by} vs ${Q.y})`);
  }
  assert.ok(Q.bed - Q.y === POOL.surf && POOL.surf <= 10, 'you wade in it no deeper than your shins');
  assert.ok(poolWaterPiece(L).box[3] <= Q.bed + 2, 'its water over the waders stops at the floor they stand on');
  const scenery = fs.readFileSync(new URL('../src/render/scenery.js', import.meta.url), 'utf8');
  assert.ok(scenery.includes("t.painted === 'starfall') drawStarFront("), 'the game draws the front layer');
});

// What's underfoot (audio/listen.js groundOf): the workshop's floor is cloud, the scaffold's decks and boards wood, the
// moon's crown moon rock.
test('footsteps: cloud on the floor, wood on the scaffold, stone on the crown', async () => {
  await import('../src/world/world.js');
  const { groundOf } = await import('../src/audio/listen.js');
  const { surfacesOf } = await import('../src/world/physics.js');
  const map = MAPS.starfall;
  const on = (x, y) => groundOf({ map, body: { x, y, surface: surfacesOf(map).find((s) => x >= s.x1 && x <= s.x2 && Math.abs(s.yAt(x) - y) < 2) } });
  assert.equal(on(200, map.groundY), 'cloud');
  for (const p of map.platforms) assert.equal(on(p.x + p.w / 2, p.y), p.art === 'crown' ? 'stone' : 'wood', `${p.art} at ${p.x}, ${p.y}`);
});
