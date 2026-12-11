// Painted Frozen Peak (render/frozenpeak/, remade from scratch 2026-12-08, docs/remakes/frozen-peak.md, "Summer, Kept
// Inside": a blizzard outside, and cut into the mountain's middle the snow women's summer holiday home, a warm room
// with a painted summer sea, grass, a warm pond, deck chairs and a gem sun made of the warmth they kept back; ice
// ladders and blizzard ledges up both faces to the flat summit, where the frozen mirror pool shows the Tail Star and a
// cloud step leads on up to the Sky Garden). Everything it paints is read from its map (layout.js layoutOf), so what's
// edited in the studio is what the game draws. These hold it together: the room and what stands in it, the two faces
// climbed ledge by ledge, the summit and its cloud step, the ice pond at the foot, the door rules, the doors joined both
// ways, what the game needs still there, the spawn rule, the lock, life and no position left as a number in the art.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { QUESTS } from '../src/data/quests.js';
import { SPOTS } from '../src/data/fishing.js';
import { layoutOf, floorsOf, floorsUp, groundY, thingsOf, DOOR_ROOM, DOOR_CLEAR, HALF, POND } from '../src/render/frozenpeak/layout.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';

const M = MAPS.peak;
const L = layoutOf(M);
const upAt = (x, y) => floorsUp(L).find((f) => Math.abs(f.y - y) <= 1 && x >= f.x0 && x <= f.x1) ?? null;
const onIce = (x) => Boolean(L.ICE) && x > L.ICE.x0 && x < L.ICE.x1;
const onGround = (x, y) => Math.abs(groundY(L, x) - y) <= 1 && !onIce(x);
const onFloor = (x, y) => !!upAt(x, y) || onGround(x, y);
const floorAt = (x, y) => floorsOf(L).find(([a, b, fy]) => Math.abs(fy - y) <= 1 && x >= a && x <= b) ?? null;
const inPond = (x) => x > L.FLOOR.b0 && x < L.FLOOR.b1;
const MID = (L.FLOOR.x0 + L.FLOOR.x1) / 2;

test('the summer room is all there: cut into the mountain, two doors, the warm pond, the gem sun and its summer things', () => {
  assert.equal(M.look.painted, 'frozenpeak');
  assert.ok(L.MOUNT && L.ROOM && L.FLOOR && L.SUMMIT && L.CLOUD && L.ICE, 'the mountain, the room, its floor, the summit, the cloud step, the ice pond');
  for (const p of M.platforms) assert.ok(p.bare, `the floor at ${p.x},${p.y} is the peak's own (bare)`);
  const R = L.ROOM;
  const F = L.FLOOR;
  assert.ok(R.x0 === F.x0 && R.x1 === F.x1 && R.y === F.y, 'the room is cut over its floor, wall to wall');
  assert.ok(R.h >= 200, `the room is ${R.h} high: no room to stand under the gem sun`);
  assert.ok(R.x0 > L.MOUNT.x0 + 300 && R.x1 < L.MOUNT.x1 - 300 && R.top > L.MOUNT.top + 600, "the room is cut into the mountain's middle");
  // a door in each wall, on the room floor; the west one SUMMER, the east one WINTER
  assert.deepEqual(L.RDOORS.map((d) => [d.side, d.x, d.y]), [[-1, R.x0, F.y], [1, R.x1, F.y]]);
  const sign = (say) => L.SIGNS.find((s) => s.say === say);
  assert.ok(sign('summer').y === F.y && sign('summer').x < R.x0 && R.x0 - sign('summer').x < 200, 'SUMMER. KEEP DOOR SHUT. stands by the west door, outside');
  assert.ok(sign('winter').y === F.y && sign('winter').x > R.x1 && sign('winter').x - R.x1 < 200, 'WINTER stands by the east door, outside');
  // the warm pond sunk in the floor, dry floor both sides of it, under the gem sun, the swim ring on it
  assert.ok(F.b0 - F.x0 >= 250 && F.x1 - F.b1 >= 250, 'dry floor both sides of the warm pond');
  assert.ok(POND.back < POND.surf && POND.surf < 0 && POND.lip > 0, 'the pond: its back rim, the water you wade in, its front lip');
  assert.ok(L.SUN.x > F.b0 && L.SUN.x < F.b1 && L.SUN.y === R.top, 'the gem sun hangs from the ceiling over the pond');
  assert.ok(L.RING.x > F.b0 + 20 && L.RING.x < F.b1 - 20 && L.RING.y === F.y, 'the swim ring floats on the pond');
  // the summer things stand on the room floor inside the walls, off the pond
  for (const [k, o] of [['PARASOL', L.PARASOL], ['FLOWERS', L.FLOWERS], ['STALL', L.STALL], ...L.CHAIRS.map((c, i) => [`CHAIR${i}`, c])]) {
    assert.ok(o, `${k} is missing`);
    assert.equal(o.y, F.y, `${k} stands on the room floor`);
    assert.ok(o.x > R.x0 + 40 && o.x < R.x1 - 40, `${k} stands inside the walls`);
    assert.ok(!inPond(o.x), `${k} stands in the pond`);
  }
  assert.equal(L.CHAIRS.length, 2, 'two deck chairs');
  assert.ok(L.CHAIRS.some((c) => c.x < F.b0) && L.CHAIRS.some((c) => c.x > F.b1 && c.flip), 'one each side of the pond, facing it');
  // the gem lamps hang under the ceiling, inside the room
  assert.ok(L.GEMS.length >= 4);
  for (const g of L.GEMS) assert.ok(g.x > R.x0 + 40 && g.x < R.x1 - 40 && g.y > R.top && g.y < R.top + 60, `the gem lamp at ${g.x},${g.y} hangs under the ceiling`);
});

test('both faces are climbed ledge by ledge up ice ladders, every floor reachable, the summit on top', () => {
  assert.equal(M.look.ropes, 'painted');
  for (const r of M.ropes) {
    assert.ok(r.ladder, 'the peak is climbed by ice ladders');
    assert.ok(upAt(r.x, r.top), `the ladder at ${r.x} leans on no floor at ${r.top}`);
    assert.ok(onFloor(r.x, r.bottom), `the ladder at ${r.x} stands in the air at ${r.bottom}`);
    assert.ok(!floorsUp(L).some((f) => f.y > r.top && f.y < r.bottom && r.x >= f.x0 - 10 && r.x <= f.x1 + 10), `the ladder at ${r.x} runs through a floor`);
    assert.ok(!(r.top < L.ROOM.y && r.bottom > L.ROOM.top && r.x > L.ROOM.x0 - 20 && r.x < L.ROOM.x1 + 20), `the ladder at ${r.x} climbs through the summer room`);
  }
  // the ledges: each grows out of its own face (west face west of the room, east face east), the mountain on its wall
  // side; the two faces mirror each other, ledge for ledge
  const west = L.LEDGES.filter((f) => f.x1 <= MID).sort((a, b) => b.y - a.y);
  const east = L.LEDGES.filter((f) => f.x0 >= MID).sort((a, b) => b.y - a.y);
  assert.equal(west.length + east.length, L.LEDGES.length, 'every ledge is on one face');
  assert.deepEqual(west.map((f) => f.y), east.map((f) => f.y), 'the faces climb ledge for ledge');
  for (const f of west) assert.equal(f.wall, 1, `the west ledge at ${f.y} has the mountain on its east`);
  for (const f of east) assert.equal(f.wall, -1, `the east ledge at ${f.y} has the mountain on its west`);
  // up each face the ladders go floor by floor from the snow to the summit, each starting where the last one reached
  for (const [name, face] of [['west', (x) => x < MID], ['east', (x) => x > MID]]) {
    const up = M.ropes.filter((r) => face(r.x)).sort((a, b) => b.bottom - a.bottom);
    assert.equal(up[0].bottom, L.GY, `the ${name} face starts in the snow`);
    assert.equal(up[up.length - 1].top, L.SUMMIT.y, `the ${name} face ends on the summit`);
    for (let i = 1; i < up.length; i++) assert.equal(up[i].bottom, up[i - 1].top, `on the ${name} face each ladder starts on the floor the last one reached`);
  }
  // every floor can be reached from the snow: ladders, a floor's end down onto the one under it, a hop up onto one
  // whose end meets yours
  const JUMP = 90;
  const foot = L.FLATS.map(([x0, x1, y]) => ({ x0, x1, y }));
  const nodes = [...floorsUp(L), ...foot];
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
    for (const g of nodes) if (g.y <= f.y && f.y - g.y <= JUMP && (Math.abs(g.x0 - f.x1) <= 24 || Math.abs(g.x1 - f.x0) <= 24 || (g.x0 < f.x1 && g.x1 > f.x0))) link(f, g);
  }
  // (the foot is one stretch of snow: you walk down into the ice pond's dip and out)
  for (const f of foot) for (const g of foot) link(f, g);
  const seen = new Set(foot);
  const todo = [...foot];
  while (todo.length) for (const g of ways.get(todo.pop())) if (!seen.has(g)) {
    seen.add(g);
    todo.push(g);
  }
  for (const f of nodes) assert.ok(seen.has(f), `no way up onto the floor at ${f.x0},${f.y}`);
  // the room is walked straight into off the door ledges, no step
  assert.ok(L.LEDGES.some((f) => f.y === L.FLOOR.y && f.x1 === L.FLOOR.x0), 'the west door ledge runs into the room');
  assert.ok(L.LEDGES.some((f) => f.y === L.FLOOR.y && f.x0 === L.FLOOR.x1), 'the east door ledge runs out of the room');
});

test('the summit: the frozen mirror pool and its Tail Star sign, the cloud step up to the Sky Garden', () => {
  const S = L.SUMMIT;
  assert.equal(L.TOP, Math.min(S.y, L.CLOUD.y), 'nothing stands higher than the summit and its cloud step');
  assert.ok(S.p0 - S.x0 >= 80 && S.x1 - S.p1 >= 80, 'dry snow both sides of the mirror pool');
  const star = L.SIGNS.find((s) => s.say === 'star');
  assert.ok(star && star.y === S.y && star.x < S.p0 && star.x > S.x0, 'THE TAIL STAR (look down) stands by the pool');
  // the cloud step: a hop up off the summit's east end, the Sky Garden's door on it
  const C = L.CLOUD;
  assert.ok(S.y - C.y > 30 && S.y - C.y <= 90, 'the cloud step is a hop up off the summit');
  assert.ok(C.x0 < S.x1 && C.x1 > S.x1, "it hangs over the summit's east end");
  assert.ok(M.platforms.find((p) => p.art === 'cloud').noSpawn, 'no monster on the cloud step');
  const sky = M.portals.find((p) => p.id === 'east');
  assert.ok(sky.y === C.y && sky.x > C.x0 + 60 && sky.x < C.x1 - 40, "the Sky Garden's door stands on the cloud step");
});

test('the foot: the snow road down to Serpent Springs in the west, the ice-fishing pond sunk in the snow in the east', () => {
  const W = M.water.find((w) => w.kind === 'ice');
  assert.ok(W && W.painted, 'the pond is ice, painted by the peak');
  assert.ok(L.ICE.y > L.GY && L.ICE.x0 > L.ROOM.x1, 'it lies sunk in the snow east of the room');
  const spot = SPOTS.peak?.[0];
  assert.ok(spot && spot.ice && spot.y === L.ICE.y && spot.x > L.ICE.x0 && spot.x < L.ICE.x1, 'you fish standing on its ice');
  assert.ok(L.HOLE && L.HOLE.x > spot.x && L.HOLE.x < L.ICE.x1 - 20, 'through a hole cut in it, in front of you');
  const springs = M.portals.find((p) => p.id === 'west');
  assert.ok(springs.y === L.GY && springs.x < L.MOUNT.x0 + 60, 'the road to the springs leaves from the west foot');
  assert.ok(L.SIGNS.some((s) => s.say === 'members' && s.y === L.GY && s.x < L.ROOM.x0), 'SUMMER, up (snow women only) at the foot');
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
  // the room's own doors: no ladder at them
  for (const d of L.RDOORS) for (const r of M.ropes) if (d.y >= r.top && d.y <= r.bottom) assert.ok(Math.abs(r.x - d.x) >= HALF.door + DOOR_CLEAR, `a ladder at ${r.x} crowds the room's door at ${d.x}`);
});

test('the doors are painted, each joined both ways', () => {
  const kinds = { west: 'springs', east: 'sky' };
  assert.deepEqual(M.portals.map((p) => p.id).sort(), Object.keys(kinds).sort());
  for (const p of M.portals) {
    assert.equal(p.art?.kind, kinds[p.id], `${p.id} is painted as its own door`);
    const there = MAPS[p.to]?.portals.find((q) => q.id === p.toPortal);
    assert.ok(there, `${p.id} leads to ${p.to}'s ${p.toPortal}, which exists`);
    assert.equal(there.to, 'peak', `${p.to}'s ${p.toPortal} leads back to the peak`);
    assert.equal(there.toPortal, p.id, `${p.to}'s ${p.toPortal} comes out at the peak's ${p.id}`);
    assert.ok(p.way && p.signed && p.wipe, `${p.id} is a signed door with its own wipe`);
  }
  assert.equal(M.portals.find((p) => p.id === 'west').to, 'springs');
  assert.equal(M.portals.find((p) => p.id === 'east').to, 'sky');
});

test('what the game needs here survived the remake', () => {
  assert.equal(M.name, 'Frozen Peak');
  assert.equal(M.town, 'grove');
  const visits = Object.values(QUESTS).filter((q) => (q.objectives ?? []).some((o) => o.type === 'visit' && o.map === 'peak'));
  assert.ok(visits.length >= 1, 'the story still comes here');
  for (const q of visits) for (const o of q.objectives) if (o.type === 'visit' && o.map === 'peak') assert.ok(o.above == null || (L.SUMMIT.y < o.above && L.LEDGES.every((f) => f.y >= o.above)), `${q.id} visits above ${o.above}: only the summit should count`);
  for (const n of M.nodes) assert.ok(onFloor(n.x, n.y), `the ${n.kind} spot at ${n.x},${n.y} is on no floor`);
  for (const k of ['ore', 'fruit']) assert.ok(M.nodes.some((n) => n.kind === k), `no ${k} spot`);
  // (the peach is in recipes: while the summer room is shut, its hardy tree grows out on a door ledge, where you can
  // pick it; 2026-12-11)
  const peach = M.nodes.find((n) => n.pool?.snow_peach);
  const shut = (x, y) => (M.shut ?? []).some((r) => r.y === y && x > r.x0 && x < r.x1);
  assert.ok(peach && peach.y === L.FLOOR.y && (M.shut?.length ? !shut(peach.x, peach.y) : peach.x > L.FLOOR.x0 && peach.x < L.FLOOR.b0), 'the snow peach grows where you can pick it');
  assert.ok(M.nodes.some((n) => n.night), 'a night-only rock');
  assert.ok(M.spirit && M.lamps.length >= 8);
  assert.deepEqual((M.zones ?? []).map((z) => z.name), ['Snowdrift Foot', 'Summer, Kept Inside', 'The Blizzard Faces', 'The Summit']);
  assert.ok(M.habitats.yukionna.naps && M.habitats.yukionna.play && M.habitats.yeticub.naps);
  const home = M.habitats.yukionna.home;
  assert.ok(home.y === L.FLOOR.y && home.x > L.ROOM.x0 && home.x < L.ROOM.x1, "the snow women's home is their summer room");
});

test('the spawn rule puts every monster on a floor, about three to a screen, from the foot to the summit', () => {
  assert.ok(M.spawnRule, 'the monsters are spread by the spawn rule');
  const perScreen = (M.spawns.length * (M.perSpawn ?? 1)) / ((M.width * M.height) / (640 * 360));
  assert.ok(perScreen >= 2.4 && perScreen <= 3.4, `${perScreen.toFixed(2)} monsters a screen`);
  for (const s of M.spawns) assert.ok(onFloor(s.x, s.y), `a ${s.mob} spawns in the air or on the ice at ${s.x},${s.y}`);
  for (const k of ['yukionna', 'yeticub']) assert.ok(M.spawns.some((s) => s.mob === k), `no ${k}`);
  assert.ok(M.spawns.some((s) => s.y === L.GY), 'monsters at the foot');
  // (the summer room is shut until its quest, 2026-12-11, the player: "closed for now ... should be few monsters inside
  // and fubiki laying on a beach chair with tinted glasses on": no monster spawns in it; a few residents live there,
  // drawn, out of reach, Lady Fubuki lounging; her field spawn waits for the room to open)
  const shut = (x, y) => (M.shut ?? []).some((r) => r.y === y && x > r.x0 && x < r.x1);
  if (M.shut?.length) {
    for (const s of M.spawns) assert.ok(!shut(s.x, s.y), `a ${s.mob} spawns in the shut summer room at ${s.x}`);
    const res = M.shut.flatMap((r) => r.residents ?? []);
    assert.ok(res.length >= 2 && res.length <= 5, `${res.length} residents: a few`);
    assert.ok(res.some((r) => r.mob === 'fubuki' && r.lounge), 'Lady Fubuki lounging in her summer room');
    assert.ok(!M.spawns.some((s) => s.mob === 'fubuki'), 'her field spawn waits for the room to open');
  } else assert.ok(M.spawns.some((s) => s.y === L.FLOOR.y && s.x > L.ROOM.x0 && s.x < L.ROOM.x1), 'snow women in their summer room');
  assert.ok(M.spawns.some((s) => s.y === L.SUMMIT.y), 'monsters on the summit');
  for (const y of new Set(L.LEDGES.filter((f) => f.y < L.FLOOR.y).map((f) => f.y))) assert.ok(M.spawns.some((s) => s.y === y), `no monster on the ledges at ${y}`);
  for (const s of M.spawns) {
    assert.ok(!(s.y === L.CLOUD.y), `a ${s.mob} on the cloud step`);
    assert.ok(!(s.y === L.FLOOR.y && inPond(s.x)), `a ${s.mob} spawns in the warm pond at ${s.x}`);
    for (const d of L.RDOORS) if (s.y === d.y) assert.ok(Math.abs(s.x - d.x) >= 60, `a ${s.mob} stands in the room's door at ${s.x}`);
  }
});

test('nothing at the peak overlaps, floats or stands in a doorway (the crowding check)', () => {
  const bad = crowdingOf(M).filter((c) => c.level === 'bad');
  assert.deepEqual(bad.map((c) => c.text), []);
});

test('the lock keeps every prop where the map says (within a little)', () => {
  assert.ok(L.LOCKS.length >= 18, 'every standing prop goes through the lock');
  for (const l of L.LOCKS) {
    assert.ok(!l.why, `${l.id} found no place: ${l.why}`);
    assert.ok(Math.abs(l.x - l.from) <= 4, `${l.id} was moved ${l.x - l.from} px: move it in the map`);
  }
});

test('every thing on a floor says what it is and how it lives', () => {
  const things = thingsOf(M);
  assert.ok(things.length >= 18);
  for (const t of things) {
    assert.ok(t.name && t.life && t.life.length > 20, `${t.name ?? 'a thing'} at ${t.x},${t.y} has no life of its own`);
    assert.ok(onFloor(t.x, t.y), `${t.name} at ${t.x},${t.y} stands on no floor`);
    assert.ok(!/[↑→←↓]/.test(t.name), `${t.name}: the signs' fonts have no arrows (they are painted)`);
  }
});

test('the art keeps no positions of its own: everything placed comes from the map', () => {
  const places = new Set();
  const add = (...ns) => ns.forEach((n) => Number.isFinite(n) && n >= 300 && places.add(String(n)));
  for (const p of M.platforms) add(p.x, p.y, p.x + p.w, ...(p.basin ?? []), ...(p.pool ?? []));
  for (const r of M.ropes) add(r.x, r.top, r.bottom);
  for (const s of M.scenery) add(s.x, s.y, s.x0, s.x1, s.top);
  for (const p of M.portals) add(p.x, p.y);
  for (const l of M.lamps) add(l.x, l.y);
  for (const n of M.nodes) add(n.x);
  add(M.width, M.groundY, M.height, M.water[0].x1, M.water[0].x2, M.water[0].y);
  assert.ok(places.size >= 60);
  for (const f of fs.readdirSync(new URL('../src/render/frozenpeak/', import.meta.url))) {
    // (the layout is where the map is read; the far view is its own picture in its own frame behind the map)
    if (f === 'layout.js' || f === 'back.js') continue;
    const src = fs.readFileSync(new URL(`../src/render/frozenpeak/${f}`, import.meta.url), 'utf8').replace(/\/\/.*$/gm, '');
    for (const n of places) {
      if (TILE_SIZES[f]?.includes(n)) continue;
      assert.ok(!new RegExp(`(?<![.\\w#])${n}(?![.\\w])`).test(src), `${f} still places something at ${n}`);
    }
  }
});
// (how long a painted stretch of the snow is: a size of a picture, not a place; and
// the screen width the blizzard's flake count is scaled by)
const TILE_SIZES = { 'pieces.js': ['660'], 'index.js': ['640'] };

test('the street hook hands the painter who is walking, so things stir as you pass', async () => {
  const { drawPeakStreet } = await import('../src/render/frozenpeak/index.js');
  const map = { ...M };
  drawPeakStreet(null, map, { x: 0, y: 0 }, 640, 0, {});
  assert.equal(map.fpYou, null);
  assert.deepEqual(map.fpMobs, []);
  drawPeakStreet(null, map, { x: 0, y: 0 }, 640, 0, { x: 300, y: L.GY, mobs: [{ x: 500, y: L.GY, hp: 10 }, { x: 600, y: L.GY, hp: 0 }, { x: 700, y: 900, hp: 5, def: { fly: true } }] });
  assert.deepEqual(map.fpYou, { x: 300, y: L.GY });
  assert.deepEqual(map.fpMobs, [{ x: 500, y: L.GY }], 'the living walkers stir the things they pass');
  const town = fs.readFileSync(new URL('../src/render/town.js', import.meta.url), 'utf8');
  assert.ok(town.includes('drawPeakStreet('), 'the game calls the street hook');
});

// Planted (the player 2026-12-06: no bottom outline sitting on a floor): everything standing on a floor is drawn
// through plant(), cut at the floor line. Only what hangs, floats or is a floor itself may be drawn whole.
test('everything the peak stands on a floor is planted in it, never set down on it', () => {
  const src = fs.readFileSync(new URL('../src/render/frozenpeak/index.js', import.meta.url), 'utf8');
  const ground = ['stall', 'springsDoor', 'skyDoor', 'roomDoor', 'ladder', 'luggage', 'pine', 'chair', 'lounger', 'parasolPole', 'flowerStems', 'sign', 'iceLantern', 'doorLeaf', 'shutDoor', 'ring'];
  for (const n of ground) {
    assert.ok(src.includes(`plant(ctx, ${n}Piece(`), `${n}Piece is drawn without plant(): its bottom outline would sit on its floor`);
    assert.ok(!src.includes(`at(ctx, ${n}Piece(`) && !src.includes(`both(ctx, ${n}Piece(`), `${n}Piece is drawn whole somewhere (at/both): plant it`);
  }
  // (drawn whole: the mountain, the room, the ground, the ledges, the summit and the cloud step are the rock, snow and
  // cloud themselves; the gem sun and gem lamps hang from the ceiling; the parasol's canopy and the sunflowers' heads
  // ride on top of their planted pole and stems; the towels hang over the chairs' backs. The swim ring is cut at the water line, the door leaves at the floor)
  const whole = new Set(['mountain', 'room', 'sun', 'gemLamp', 'ledge', 'summit', 'cloud', 'ground', 'parasolCanopy', 'sunflowerHead', 'towel']);
  for (const [, n] of src.matchAll(/(?:at|both)\(ctx, (\w+)Piece\(/g)) assert.ok(whole.has(n), `${n}Piece is drawn whole: if it stands on a floor, plant it (and add it to the planted list here)`);
});
