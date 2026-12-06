// Painted Ember Crag (render/embercrag/, the 2026-12-06 remake, docs/remakes/ember-crag.md, "A, The Sword in the Crag",
// the sword a display only: the player 2026-12-06 "just leave the sword as a display looks nice no pulling"). Everything
// it paints is read from its map (layout.js layoutOf), so what's edited in the studio is what the game draws. These
// hold the town together: every ledge painted as what it is, every climb from a floor to a floor, the sword standing in
// its rock with its crossguard the lookout, the door rules, every door joined both ways, what the game needs still
// there (Brann, Posy, Tora, Rowan's house, the stove, bench and capsule machine, the three districts), the town's
// states (the forge low / the wind back, Hearthguard hung) and no position left as a number in the art's code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { SWEETHEARTS } from '../src/data/sweethearts.js';
import { layoutOf, DOOR_ROOM, DOOR_CLEAR, HALF } from '../src/render/embercrag/layout.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';
import { FORGE } from '../src/render/embercrag/pieces.js';

const M = MAPS.crag;
const L = layoutOf(M);
// a floor is a ledge (a platform) or the terrain itself (the street and the plateau)
const onFloor = (x, y) => M.platforms.some((p) => p.y === y && x >= p.x && x <= p.x + p.w) || Math.abs(L.floorAt(x) - y) < 1;
const ledgeAt = (x, y) => M.platforms.find((p) => p.y === y && x >= p.x && x <= p.x + p.w);

test('the crag is all there, and every ledge is painted as what it is', () => {
  assert.equal(M.look.painted, 'embercrag');
  for (const p of M.platforms) {
    assert.ok(p.bare, 'the crag paints its own ledges');
    assert.ok(['roof', 'rock', 'guard', 'terrace', 'chimney'].includes(p.art), `the ledge at ${p.x},${p.y} has no painted look`);
  }
  // the Training Yard on the street, the Arena Plateau a step up, Forge Row back on the street
  assert.deepEqual(M.zones.map((z) => z.name), ['Training Yard', 'Arena Plateau', 'Forge Row']);
  assert.ok(L.PLATEAU && L.PLATEAU.y < L.GY, 'the plateau stands a step up');
  for (const k of ['ARENA', 'SWORD', 'HEARTH', 'BOARD']) assert.ok(L[k].x > L.PLATEAU.x0 && L[k].x < L.PLATEAU.x1, `${k} is up on the plateau`);
  for (const k of ['TORA', 'FORGE']) assert.ok(L[k].x > L.PLATEAU.x1, `${k} is on Forge Row`);
  for (const k of ['HALL', 'RACK']) assert.ok(L[k].x < L.PLATEAU.x0, `${k} is in the Training Yard`);
  // the heart: the sword stands in its rock over the plaza's hearth, the crossguard high over the rock (the lookout)
  assert.equal(L.SWORD.x, M.plaza);
  assert.equal(L.HEARTH.x, L.SWORD.x);
  assert.ok(L.ROCK.x0 < L.SWORD.x && L.ROCK.x1 > L.SWORD.x, 'the sword stands in its rock');
  assert.ok(L.GUARD.x0 < L.SWORD.x && L.GUARD.x1 > L.SWORD.x && L.GUARD.y < L.ROCK.y - 200, 'the crossguard is the high lookout');
  // display only: no pulling, no queue, no tally (the player's pick)
  const src = fs.readdirSync(new URL('../src/render/embercrag/', import.meta.url)).map((f) => fs.readFileSync(new URL(`../src/render/embercrag/${f}`, import.meta.url), 'utf8')).join('\n');
  assert.ok(!/PULLS IT OUT|TRIED TODAY|tally/i.test(src), 'the sword is a display, never a pulling contest');
  // the Hall's roof and the forge's terrace and chimney lookout sit on what they're the top of
  assert.ok(L.ROOF.x0 <= L.HALL.x - HALF.hall + 20 && L.ROOF.x1 >= L.HALL.x + HALF.hall - 20, "the roof ledge is the Hall's roof");
  assert.ok(L.CHIMNEY.y < L.TERRACE.y, 'the chimney top stands over the terrace');
});

test('every climb starts on a floor and ends on a floor', () => {
  assert.equal(M.look.ropes, 'painted');
  for (const r of M.ropes) {
    assert.ok(r.ladder, 'the crag is climbed by ladders');
    assert.ok(onFloor(r.x, r.top), `the ladder at ${r.x} leans on nothing at ${r.top}`);
    assert.ok(onFloor(r.x, r.bottom), `the ladder at ${r.x} ends in the air at ${r.bottom}`);
  }
  // every ledge can be reached by a climb
  for (const p of M.platforms) assert.ok(M.ropes.some((r) => r.top === p.y && r.x >= p.x && r.x <= p.x + p.w), `nothing climbs to the ${p.art} ledge`);
  // the rope ladder hangs off the crossguard down to the rock
  const g = M.ropes.find((r) => r.top === L.GUARD.y);
  assert.ok(g && ledgeAt(g.x, g.bottom)?.art === 'rock');
});

test('the door rules: every door on a floor with room, nothing crowding its doorway', () => {
  for (const p of M.portals.filter((q) => !q.hidden)) {
    const y = p.y ?? L.GY;
    assert.ok(onFloor(p.x, y), `the ${p.id} door at ${p.x},${y} stands on no floor`);
    const flat = L.FLATS.find(([a, b, fy]) => fy === y && p.x >= a && p.x <= b);
    assert.ok(flat, `the ${p.id} door stands on a slope`);
    if (p.x >= DOOR_ROOM) assert.ok(p.x - flat[0] >= DOOR_ROOM, `the ${p.id} door has no room on its west side`);
    if (p.x <= L.WIDTH - DOOR_ROOM) assert.ok(flat[1] - p.x >= DOOR_ROOM, `the ${p.id} door has no room on its east side`);
    for (const r of M.ropes) if (y >= r.top && y <= r.bottom) assert.ok(Math.abs(r.x - p.x) >= DOOR_CLEAR, `a ladder at ${r.x} crowds the ${p.id} door`);
    for (const q of M.portals) if (q !== p && !q.hidden && Math.abs((q.y ?? L.GY) - y) < 100) assert.ok(Math.abs(q.x - p.x) >= 200, `the ${q.id} and ${p.id} doors crowd each other`);
  }
});

test('the doors are painted, each joined both ways', () => {
  const ids = M.portals.map((p) => p.id).sort();
  assert.deepEqual(ids, ['ridge', 'south', 'start', 'swh_rowan']);
  const kinds = { south: 'canyonroad', ridge: 'ridgeroad' };
  for (const p of M.portals.filter((q) => !q.hidden)) {
    if (kinds[p.id]) {
      assert.ok(p.way && p.signed && p.wipe, `${p.id} is a signed door with its own wipe`);
      assert.equal(p.art?.kind, kinds[p.id], `${p.id} is painted as its own door`);
    }
    const there = MAPS[p.to]?.portals.find((q) => q.id === p.toPortal);
    assert.ok(there, `${p.id} leads to ${p.to}'s ${p.toPortal}, which exists`);
    assert.equal(there.to, 'crag', `${p.to}'s ${p.toPortal} leads back to the crag`);
    assert.equal(there.toPortal, p.id, `${p.to}'s ${p.toPortal} comes out at the crag's ${p.id}`);
  }
  const at = (id) => M.portals.find((p) => p.id === id);
  assert.equal(at('south').to, 'canyon');
  assert.equal(at('ridge').to, 'ridge');
  assert.ok(at('south').x < L.HALL.x && at('ridge').x > L.FORGE.x, 'the canyon road at the west end, the ridge road at the east');
  // Rowan's door is the door of the house painted for him
  const rowan = SWEETHEARTS.rowan;
  assert.equal(rowan.map, 'crag');
  assert.equal(at('swh_rowan').x, L.ROWAN.x);
});

test('what the game needs here survived the remake', () => {
  for (const id of ['brann', 'posy', 'tora']) {
    const n = M.npcs.find((q) => q.id === id);
    assert.ok(n, `${id} lives here`);
    assert.ok(onFloor(n.x, L.floorAt(n.x)) && !L.RAMPS.some((r) => n.x > r.x0 - 20 && n.x < r.x1 + 20), `${id} stands on a ramp`);
  }
  // Brann by his Hall, Posy by her board, Tora by her forge
  assert.ok(Math.abs(M.npcs.find((n) => n.id === 'brann').x - L.HALL.x) < 260);
  assert.ok(Math.abs(M.npcs.find((n) => n.id === 'posy').x - L.BOARD.x) < 120);
  assert.ok(Math.abs(M.npcs.find((n) => n.id === 'tora').x - L.TORA.x) < 160);
  // the stove, the craft bench by Tora's forge, the capsule machine; the town's job and music
  for (const k of ['stove', 'bench', 'gacha']) assert.ok(onFloor(M[k], L.floorAt(M[k])), `the ${k} stands on a floor`);
  assert.ok(Math.abs(M.bench - L.TORA.x) < 400, 'the craft bench is on Forge Row by Tora');
  assert.equal(M.job, 'warrior');
  assert.equal(M.isTown, true);
  assert.ok(M.lamps.length >= 5);
  assert.equal((M.spawns ?? []).length, 0, 'no monsters in town');
  // nobody idles in the Great Forge's fire mouth; the lamplighter's round skips the fires that burn day and night
  const [m0, m1] = FORGE.mouth;
  assert.ok(M.standClear.some(([a, b]) => a <= L.FORGE.x + m0 - 10 && b >= L.FORGE.x + m1 + 10), 'the forge mouth is kept clear');
  for (const l of M.lamps.filter((q) => ['hearth', 'forge'].includes(q.art))) assert.ok(l.fire, `the ${l.art} is a fire, not a lamp to light`);
});

test("the town's scenes are staged where things now stand", async () => {
  const { SIDE_SCENES: SCENES } = await import('../src/data/scenes.js');
  const walksTo = (id, who) => SCENES[id].flatMap((s) => s.together ?? [s]).filter((s) => s.walk === who && typeof s.to === 'number').map((s) => s.to);
  // Tora pumps the Great Forge's bellows with you by its fire: both at the forge
  for (const id of ['tora_bellows_done', 'cores_done']) {
    for (const x of walksTo(id, 'tora')) assert.ok(Math.abs(x - (L.FORGE.x + 270)) < 60, `${id}: Tora pumps the bellows at ${x}`);
    for (const x of walksTo(id, 'player')) assert.ok(x > L.FORGE.x - 100 && x < L.FORGE.x + 150, `${id}: you stand by the fire at ${x}`);
  }
  // looking over at the bellows from Tora's shop
  const look = SCENES.tora_handles_done.flatMap((s) => s.together ?? [s]).find((s) => s.cam && s.cam.x != null);
  assert.ok(Math.abs(look.cam.x - (L.FORGE.x + 160)) < 120 && Math.abs(look.cam.y - (L.GY - 100)) < 40, 'the camera looks at the bellows');
  // Tora runs in to Brann from just off-screen, not from the far end of town
  const placed = SCENES.brann_howl_done.flatMap((s) => s.together ?? [s]).find((s) => s.place === 'tora');
  assert.ok(placed && Math.abs(placed.x - M.npcs.find((n) => n.id === 'brann').x) < 500, 'Tora comes in near Brann');
});

test('nothing in the crag overlaps, floats or stands in a doorway (the crowding check)', () => {
  const bad = crowdingOf(M).filter((c) => c.level === 'bad');
  assert.deepEqual(bad.map((c) => c.text), []);
});

test('the lock keeps every prop where the map says (within a little)', () => {
  assert.ok(L.LOCKS.length >= 10);
  for (const l of L.LOCKS) {
    assert.ok(!l.why, `${l.id} found no place: ${l.why}`);
    assert.ok(Math.abs(l.x - l.from) <= 4, `${l.id} was moved ${l.x - l.from} px: move it in the map`);
  }
});

test('the art keeps no positions of its own: everything placed comes from the map', () => {
  for (const f of fs.readdirSync(new URL('../src/render/embercrag/', import.meta.url))) {
    if (f === 'layout.js') continue;
    const src = fs.readFileSync(new URL(`../src/render/embercrag/${f}`, import.meta.url), 'utf8');
    for (const n of ['834', '1200', '1700', '2290', '2640', '2840', '3270', '3990', '4440', '3100', '3530', '3620', '2130', '3750', '4050', '2150', '3760', '4064', '1420', '1980', '3390', '1330', '1390', '2960', '3020', '4640']) assert.ok(!new RegExp(`\\b${n}\\b`).test(src), `${f} still places something at ${n}`);
  }
});

test("the crag's states: the forge low, lit by the cores, roaring with the wind back; Hearthguard hung once Brann has it", async () => {
  const { cragState } = await import('../src/render/embercrag/index.js');
  const map = { ...M };
  cragState(map, {});
  assert.equal(map.ecWind, false);
  assert.equal(map.ecShield, false);
  assert.equal(map.ecCores, false);
  cragState(map, { wind: true, shieldHung: true, coresLit: true, x: 400 });
  assert.equal(map.ecWind, true);
  assert.equal(map.ecShield, true);
  assert.equal(map.ecCores, true);
  assert.equal(map.ecYou.y, L.GY);
  // the game hands the town its states: the hero's wind and Hearthguard from Brann's quest
  const scene = fs.readFileSync(new URL('../src/render/scene.js', import.meta.url), 'utf8');
  assert.ok(/shieldHung: world\.char\.quests\?\.brann_howl\?\.state === 'done'/.test(scene));
  assert.ok(/coresLit: world\.char\.quests\?\.tora_cores\?\.state === 'done'/.test(scene));
});

// Planted (the player 2026-12-06: no bottom outline sitting on a floor): everything the crag stands on a floor is drawn
// through plant(), cut at the floor line. Only what hangs, swings, turns or lies on top of something else is drawn whole.
test('everything the crag stands on a floor is planted in it, never set down on it', () => {
  const src = fs.readFileSync(new URL('../src/render/embercrag/index.js', import.meta.url), 'utf8');
  const ground = ['dummy', 'rack', 'hall', 'rowan', 'arena', 'knuckle', 'hearth', 'partyBoard', 'house', 'tora', 'dome', 'chimney', 'bellowsFrame', 'ladder', 'stove', 'bench', 'gacha', 'canyonRoad', 'ridgeRoad'];
  for (const n of ground) {
    assert.ok(src.includes(`plant(ctx, ${n}Piece(`), `${n}Piece is drawn without plant(): its bottom outline would sit on its floor`);
    assert.ok(!src.includes(`at(ctx, ${n}Piece(`) && !src.includes(`both(ctx, ${n}Piece(`), `${n}Piece is drawn whole somewhere (at/both): plant it`);
  }
  // (drawn whole: the ground and the steps are the floor itself; the sword stands in its rock, the terrace sits on the
  // dome, the rock's lip lies over the blade's foot; the bellows, banners, shield, washing, notes, pennants, rope ladder, lanterns and their brackets hang;
  // the pot sits on the stove and its lid rattles)
  const whole = new Set(['ground', 'steps', 'sword', 'knuckleLip', 'terrace', 'bellows', 'banner', 'shield', 'washing', 'note', 'pennant', 'ropeLadder', 'lantern', 'bracket', 'pot', 'lid']);
  for (const [, n] of src.matchAll(/(?:at|both)\(ctx, (\w+)Piece\(/g)) assert.ok(whole.has(n), `${n}Piece is drawn whole: if it stands on a floor, plant it (and add it to the planted list here)`);
});
