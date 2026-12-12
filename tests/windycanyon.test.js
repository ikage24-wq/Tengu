// Painted Windy Canyon (render/windycanyon/, the 2026-12-06 remake, docs/remakes/windy-canyon.md, "A, The Windiest
// Spot on the Island (closed for wind)"). Everything it paints is read from its map (layout.js layoutOf), so what's
// edited in the studio is what the game draws. These hold the canyon together: every ledge painted as what it is,
// every climb from a floor to a floor, the Kids' bellows lifting you up beside the arch, the door rules, all three
// doors joined both ways, what the game needs still there (the top you climb to for the lookout quests, the gathering
// spots, the monsters, the spirit), the canyon's states (no wind / the wind back, the rumbles before Mother Alder is
// calmed) and no position left as a number in the art's code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { QUESTS } from '../src/data/quests.js';
import { layoutOf, floorsOf, DOOR_ROOM, DOOR_CLEAR, HALF } from '../src/render/windycanyon/layout.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';

const M = MAPS.canyon;
const L = layoutOf(M);
const floors = [...M.platforms.map((p) => ({ x: p.x, y: p.y, w: p.w })), { x: 0, y: L.GY, w: L.WIDTH }];
const floorUnder = (x, y) => floors.find((f) => f.y === y && x >= f.x && x <= f.x + f.w);
const onFloor = (x, y) => !!floorUnder(x, y);

test('the canyon is all there, and every ledge is painted as what it is', () => {
  assert.equal(M.look.painted, 'windycanyon');
  for (const p of M.platforms) {
    assert.ok(p.bare, 'the canyon paints its own ledges');
    assert.ok(['butte', 'spire', 'arch', 'shelf', 'bridge'].includes(p.art), `the ledge at ${p.x},${p.y} has no painted look`);
  }
  // one Great Arch, a spire beside it; the climb rises west to east, ending highest at the Ember Crag road
  assert.equal(L.ROCKS.filter((r) => r.kind === 'arch').length, 1);
  assert.ok(L.ROCKS.some((r) => r.kind === 'spire'));
  const tops = L.ROCKS.map((r) => r.top);
  assert.equal(Math.min(...tops), L.ROCKS.at(-1).top, 'the east rock is the highest');
  // every bridge runs from rock to rock (its ends on a rock top or a shelf at its own height)
  for (const [x0, x1, y] of L.BRIDGES) {
    const holds = (x) => floorsOf(L).some(([a, b, fy]) => fy === y && x >= a - 2 && x <= b + 2);
    assert.ok(holds(x0) && holds(x1), `the bridge ${x0}-${x1} at ${y} hangs from nothing`);
  }
  // every shelf grows out of a rock on its root side
  for (const s of L.SHELVES) {
    const face = s.root === 'left' ? s.x0 : s.x1;
    assert.ok(L.ROCKS.some((r) => (s.root === 'left' ? r.x1 > s.x0 && r.x1 < s.x1 : r.x0 > s.x0 && r.x0 < s.x1) && r.top < s.y), `the shelf at ${face},${s.y} grows out of no rock`);
  }
});

test('every climb starts on a floor and ends on a floor; the bellows lifts you onto the bridge beside the arch', () => {
  assert.equal(M.look.ropes, 'painted');
  for (const r of M.ropes) {
    assert.ok(r.ladder, 'the canyon is climbed by ladders');
    assert.ok(onFloor(r.x, r.top), `the ladder at ${r.x} leans on nothing at ${r.top}`);
    assert.ok(onFloor(r.x, r.bottom), `the ladder at ${r.x} ends in the air at ${r.bottom}`);
  }
  assert.equal(L.BELLOWS.length, 1);
  for (const b of L.BELLOWS) {
    assert.ok(onFloor(b.x, b.bottom), 'the bellows stands on the riverbed');
    const over = L.BRIDGES.find(([x0, x1, y]) => b.x > x0 && b.x < x1 && b.top < y);
    assert.ok(over, "the bellows' puff carries you up past a bridge");
    assert.ok(!L.ROCKS.some((r) => b.x + b.w / 2 > r.x0 && b.x - b.w / 2 < r.x1 && r.top < b.bottom && r.top > b.top), 'the puff blows into no rock');
    // the lock leaves it where the map says (the lift is gameplay)
    assert.equal(b.x, M.updrafts[0].x);
  }
});

test('the door rules: every door on a floor with room, nothing crowding its doorway', () => {
  for (const p of M.portals) {
    const y = p.y ?? L.GY;
    const f = floorUnder(p.x, y);
    assert.ok(f, `the ${p.id} door at ${p.x},${y} stands on no floor`);
    const edgeW = p.x < DOOR_ROOM;
    const edgeE = p.x > L.WIDTH - DOOR_ROOM;
    if (!edgeW) assert.ok(p.x - f.x >= DOOR_ROOM, `the ${p.id} door has no room on its west side (${p.x - f.x})`);
    if (!edgeE) assert.ok(f.x + f.w - p.x >= DOOR_ROOM, `the ${p.id} door has no room on its east side (${f.x + f.w - p.x})`);
    for (const r of M.ropes) if (y >= r.top && y <= r.bottom) assert.ok(Math.abs(r.x - p.x) >= DOOR_CLEAR, `a ladder at ${r.x} crowds the ${p.id} door`);
    for (const u of M.updrafts ?? []) if (y >= u.top && y <= u.bottom) assert.ok(Math.abs(u.x - p.x) >= DOOR_CLEAR + u.w / 2, `the bellows crowds the ${p.id} door`);
    for (const q of M.portals) if (q !== p && Math.abs((q.y ?? L.GY) - y) < 100) assert.ok(Math.abs(q.x - p.x) >= 200, `the ${q.id} and ${p.id} doors crowd each other`);
  }
});

test('the doors are painted, each joined both ways', () => {
  const ids = M.portals.map((p) => p.id).sort();
  assert.deepEqual(ids, ['hollow', 'north', 'south']);
  const kinds = { south: 'chimes', north: 'road', hollow: 'cave' };
  for (const p of M.portals) {
    assert.ok(p.way && p.signed && p.wipe, `${p.id} is a signed door with its own wipe`);
    assert.equal(p.art?.kind, kinds[p.id], `${p.id} is painted as its own door`);
    const there = MAPS[p.to]?.portals.find((q) => q.id === p.toPortal);
    assert.ok(there, `${p.id} leads to ${p.to}'s ${p.toPortal}, which exists`);
    assert.equal(there.to, 'canyon', `${p.to}'s ${p.toPortal} leads back to the canyon`);
    assert.equal(there.toPortal, p.id, `${p.to}'s ${p.toPortal} comes out at the canyon's ${p.id}`);
  }
  const at = (id) => M.portals.find((p) => p.id === id);
  assert.equal(at('south').to, 'meadow1');
  assert.equal(at('north').to, 'crag');
  assert.equal(at('hollow').to, 'hollow_gate');
  // the meadow's chimes at the west end of the riverbed; the road at the top of the east end; the cave at its foot
  assert.equal(at('south').y, L.GY);
  assert.equal(at('hollow').y, L.GY);
  assert.equal(at('north').y, Math.min(...L.ROCKS.map((r) => r.top)));
});

test('what the game needs here survived the remake', () => {
  // the lookout quests: the top is a real floor you stand on above their line
  const tops = M.platforms.map((p) => p.y);
  for (const id of ['canyon_lookout', 'kestrel_canyon']) {
    const above = QUESTS[id].objectives.find((o) => o.type === 'visit' && o.map === 'canyon').above;
    assert.ok(Math.min(...tops) < above, `the top of the canyon is below ${id}'s line (${above})`);
  }
  // every gathering spot on a floor: copper, prickly pear, a gem seam, the high gems, the night seam
  for (const n of M.nodes) assert.ok(onFloor(n.x, n.y), `the ${n.kind} spot at ${n.x},${n.y} is on no floor`);
  assert.deepEqual(M.nodes.map((n) => n.kind).sort(), ['fruit', 'ore', 'ore', 'ore', 'ore']);
  assert.ok(M.nodes.some((n) => n.night), 'the night seam is still here');
  assert.ok(M.nodes.filter((n) => n.y < L.GY).length >= 2, 'two seams up on the rock');
  assert.ok(M.spirit && M.lamps.length >= 2);
  // the monsters: Rockhound Kids on the riverbed and the low shelves, Windwatch Meerkats up high, all on floors; the
  // riverbed no more crowded than the old canyon's floor (a point every 300 px or more, three Kids to a point), the
  // rock holding about as many as it fits
  const mobs = M.spawns.filter((s) => !s.respawn);
  assert.ok(mobs.length >= 12, `only ${mobs.length} monsters`);
  const low = mobs.filter((s) => s.y === L.GY);
  assert.ok(low.length <= L.WIDTH / 300, `${low.length} points on the riverbed: they'd herd`);
  for (const s of M.spawns) assert.ok(onFloor(s.x, s.y), `a ${s.mob} spawns in the air at ${s.x},${s.y}`);
  assert.ok(mobs.some((s) => s.mob === 'pebblet' && s.y === L.GY), 'Kids on the riverbed');
  assert.ok(mobs.filter((s) => s.mob === 'scorpip' && s.y < L.GY).length >= 5, 'Meerkats up on the rock');
});

test('nothing in the canyon overlaps, floats or stands in a doorway (the crowding check)', () => {
  const bad = crowdingOf(M).filter((c) => c.level === 'bad');
  assert.deepEqual(bad.map((c) => c.text), []);
});

test('the lock keeps every prop where the map says (within a little)', () => {
  for (const l of L.LOCKS) {
    assert.ok(!l.why, `${l.id} found no place: ${l.why}`);
    assert.ok(Math.abs(l.x - l.from) <= 4, `${l.id} was moved ${l.x - l.from} px: move it in the map`);
  }
  // the windmill's wheel stands clear of the ladder up and the road door
  assert.ok(L.WINDMILL.x - HALF.windmill > Math.max(...M.ropes.filter((r) => r.top === L.WINDMILL.y).map((r) => r.x)));
});

test('the art keeps no positions of its own: everything placed comes from the map', () => {
  for (const f of fs.readdirSync(new URL('../src/render/windycanyon/', import.meta.url))) {
    if (f === 'layout.js') continue;
    const src = fs.readFileSync(new URL(`../src/render/windycanyon/${f}`, import.meta.url), 'utf8');
    for (const n of ['2120', '1660', '730', '1030', '2720', '2760', '2955', '1260', '2560', '2370', '1960', '1610']) assert.ok(!new RegExp(`\\b${n}\\b`).test(src), `${f} still places something at ${n}`);
  }
});

test("the canyon's states: no wind before the finale, the wind back after; the rumbles stop once Mother Alder is calmed", async () => {
  const { drawWindyStreet } = await import('../src/render/windycanyon/index.js');
  const map = { ...M };
  drawWindyStreet(null, map, { x: 0, y: 0 }, 640, 0, {});
  assert.equal(map.wcWind, false);
  assert.equal(map.wcCalm, false);
  drawWindyStreet(null, map, { x: 0, y: 0 }, 640, 0, { wind: true, alderCalm: true });
  assert.equal(map.wcWind, true);
  assert.equal(map.wcCalm, true);
});

// Planted (the player 2026-12-06: no bottom outline sitting on a floor): everything the canyon stands on a floor is
// drawn through plant(), cut at the floor line. Only what hangs, swings, turns or lies on top of something else may be
// drawn whole.
test('everything the canyon stands on a floor is planted in it, never set down on it', () => {
  const src = fs.readFileSync(new URL('../src/render/windycanyon/index.js', import.meta.url), 'utf8');
  const ground = ['rock', 'post', 'ladder', 'cradle', 'stall', 'forecast', 'sockPole', 'tower', 'chimesGate', 'cave', 'road', 'pear'];
  for (const n of ground) {
    assert.ok(src.includes(`plant(ctx, ${n}Piece(`), `${n}Piece is drawn without plant(): its bottom outline would sit on its floor`);
    assert.ok(!src.includes(`at(ctx, ${n}Piece(`) && !src.includes(`both(ctx, ${n}Piece(`), `${n}Piece is drawn whole somewhere (at/both): plant it`);
  }
  // (drawn whole: the shelves grow out of the rock face, the bridges hang between posts, the bellows' squeezing parts sit
  // in its cradle, the jars on the counter, the awning, banner, card, lamp, chimes, sock, sails and wheel hang or turn)
  const whole = new Set(['shelf', 'bridge', 'earth', 'leather', 'board', 'handle', 'jar', 'awning', 'banner', 'card', 'stallLamp', 'chime', 'sock', 'sails', 'wheel', 'meadowPeek']);
  for (const [, n] of src.matchAll(/(?:at|both)\(ctx, (\w+)Piece\(/g)) assert.ok(whole.has(n), `${n}Piece is drawn whole: if it stands on a floor, plant it (and add it to the planted list here)`);
});
