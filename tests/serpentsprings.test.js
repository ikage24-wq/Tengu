// Painted Serpent Springs (render/serpentsprings/, remade from scratch 2026-12-07, docs/remakes/serpent-springs.md, "No
// Rent": Grandma's bathhouse is the whole map, a tower of bath floors by the waterfall; the Lamias moved in and pay no
// rent, every tub is OCCUPIED, and their answer on Marlo's notices is "no ♥"). Everything it paints is read from its
// map (layout.js layoutOf), so what's edited in the studio is what the game draws. These hold it together: the tower
// and its rooms in their order, the standpipe to the Grand Bath, the falls off the snowy top with the bridge and the
// rose arch behind them, every ladder from a floor to a floor and every floor reachable, the door rules, the doors
// joined both ways, what the game needs still there, its states and no position left as a number in the art's code.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { QUESTS } from '../src/data/quests.js';
import { SPOTS } from '../src/data/fishing.js';
import { layoutOf, floorsOf, floorsUp, groundY, thingsOf, DOOR_ROOM, DOOR_CLEAR, HALF, BATH, PIPE } from '../src/render/serpentsprings/layout.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';

const M = MAPS.springs;
const L = layoutOf(M);
// a floor at (x, y): a bath floor's, the roof's, the bridge's, a ledge's or the snowy top's, or the dry ground (never
// the fishing pool's bed)
const upAt = (x, y) => floorsUp(L).find((f) => Math.abs(f.y - y) <= 1 && x >= f.x0 && x <= f.x1) ?? null;
const inPool = (x) => Boolean(L.POOL) && x > L.POOL.x0 && x < L.POOL.x1;
const onGround = (x, y) => Math.abs(groundY(L, x) - y) <= 1 && !inPool(x);
const onJetty = (x, y) => Boolean(L.JETTY) && y === L.JETTY.y && x >= L.JETTY.x0 && x <= L.JETTY.x1;
const onFloor = (x, y) => !!upAt(x, y) || onGround(x, y) || onJetty(x, y);
const floorAt = (x, y) => floorsOf(L).find(([a, b, fy]) => Math.abs(fy - y) <= 1 && x >= a && x <= b) ?? null;

test("the bathhouse is all there: three bath floors, the Grand Bath on the roof, the standpipe, the falls", () => {
  assert.equal(M.look.painted, 'serpentsprings');
  assert.ok(L.TOWER && L.ROOF && L.PIPE && L.FALLS && L.LIFT && L.GROTTO && L.POOL && L.JETTY && L.TOPL, 'the tower, its roof, the standpipe, the falls, the steam lift, the rose arch, the pool, the jetty, the snowy top');
  for (const p of M.platforms) assert.ok(p.bare, `the floor at ${p.x},${p.y} is the springs' own (bare)`);
  // the rooms from the ground up: the hall, the small baths, the games room, the sauna, each a full room high
  assert.deepEqual(L.ROOMS.map((r) => r.room), ['hall', 'tubs', 'games', 'sauna']);
  for (const r of L.ROOMS) assert.ok(r.y - r.top >= 300, `the ${r.room} room is ${r.y - r.top} high: no room to stand and jump`);
  for (const d of L.DECKS) assert.ok(d.x0 === L.TOWER.x0 && d.x1 === L.TOWER.x1, 'every bath floor runs wall to wall');
  // the roof: over the whole tower, the valve balcony out past its west wall, the Grand Bath's basin in it with a dry
  // deck either side
  const R = L.ROOF;
  assert.ok(R.x0 < L.TOWER.x0 && R.x1 === L.TOWER.x1, 'the roof covers the tower, its balcony out past the west wall');
  assert.ok(R.b0 - L.TOWER.x0 >= 120 && R.x1 - R.b1 >= 100, 'a dry deck at both ends of the Grand Bath');
  assert.ok(BATH.back < BATH.surf && BATH.surf < 0 && BATH.lip > 0, 'the bath: its back rim, the water you wade in, its front lip');
  // every thing in a room stands on that room's floor, inside the walls
  const rooms = { hall: ['FRONTDOOR', 'DESK', 'PRICES', 'SHOP'], tubs: ['BASKET', 'LINE', 'BUCKETS'], games: ['CUBBIES', 'PINGPONG', 'STAFF'], sauna: ['SCALE', 'SAUNA', 'MILK'] };
  for (const [room, keys] of Object.entries(rooms)) {
    const r = L.ROOMS.find((q) => q.room === room);
    for (const k of keys) {
      assert.ok(L[k], `${k} is missing`);
      assert.equal(L[k].y, r.y, `${k} stands on the ${room} room's floor`);
      assert.ok(L[k].x > r.x0 + 20 && L[k].x < r.x1 - 20, `${k} stands inside the walls`);
    }
  }
  // two small baths, numbered, both on the tubs floor, the washing line strung between them
  assert.deepEqual(L.TUBS.map((t) => t.n), [1, 2]);
  for (const t of L.TUBS) assert.equal(t.y, L.ROOMS[1].y, `bath No. ${t.n} stands on the tubs floor`);
  assert.ok(L.LINE.x > L.TUBS[0].x && L.LINE.x < L.TUBS[1].x, 'the washing line hangs between the two baths');
  // up on the roof: the boiler's chimney on the dry deck, the tray afloat on the bath
  assert.equal(L.CHIMNEY.y, R.y);
  assert.ok(L.CHIMNEY.x - HALF.chimney > R.b1, "the chimney stands on the dry deck east of the bath");
  assert.ok(L.TRAY.y === R.y && L.TRAY.x > R.b0 + 40 && L.TRAY.x < R.b1 - 40, 'the tray floats on the Grand Bath');
  // the paper lanterns hang in the rooms (two a room), the stone ones stand on a floor
  for (const r of L.ROOMS) assert.equal(L.PAPER.filter((l) => l.y > r.top && l.y < r.y && l.x > r.x0 && l.x < r.x1).length, 2, `two paper lanterns in the ${r.room} room`);
  for (const s of L.STONE) assert.ok(onFloor(s.x, s.foot) && s.foot - s.y < 60, `the stone lantern at ${s.x} stands on no floor`);
});

test('the serpent standpipe climbs the west wall and pours into the Grand Bath; its leaky valve is the steam lift', () => {
  const P = L.PIPE;
  const R = L.ROOF;
  assert.equal(P.foot, L.GY, 'the pipe stands in the yard');
  assert.ok(Math.abs(P.x - L.TOWER.x0) <= PIPE.wind + PIPE.r + 12, 'it winds up the west wall');
  assert.ok(P.top < R.y - 60, 'its neck rises over the roof');
  assert.ok(P.pour > R.b0 && P.pour < R.b0 + 80, "it pours into the bath's west end");
  // the lift: off the yard beside the pipe, straight up the wall to the valve balcony on the roof
  const D = L.LIFT;
  assert.ok(onGround(D.x, D.bottom), 'the steam lift rises off the yard');
  assert.ok(D.x + D.w / 2 <= L.TOWER.x0 && D.x - D.w / 2 >= R.x0, 'it rises outside the west wall, under the balcony');
  assert.ok(D.top < R.y && upAt(D.x, R.y), 'it carries you up onto the roof');
  assert.ok(L.SIGNS.some((s) => s.say === 'valve' && s.y === L.GY && Math.abs(s.x - D.x) < 110), "Grandma's STEAM sign stands by it");
  assert.ok(L.SIGNS.some((s) => s.say === 'grand' && s.y === R.y && s.x < R.b0), 'the GRAND BATH sign stands by the bath');
});

test('the falls pour off the snowy top, past the bridge, onto the rose arch; the rill runs to the fishing pool', () => {
  const A = L.FALLS;
  assert.equal(A.top, L.TOPL.y, 'the falls start at the snowy top');
  assert.equal(A.foot, L.GY, 'and land in the yard');
  assert.ok(L.TOPL.x0 > A.x && L.TOPL.x0 <= A.x1, "they pour off the snowy top's west tip");
  // the plank bridge runs behind them, from the roof to the cliff
  const B = L.PLANKS.find((p) => p.x0 <= A.x0 && p.x1 >= A.x1);
  assert.ok(B, 'the plank bridge passes behind the falls');
  assert.equal(B.y, L.ROOF.y, 'the bridge leaves from the roof');
  assert.equal(B.x0, L.ROOF.x1, 'it starts at the roof');
  assert.ok(L.LEDGES.some((f) => f.y === B.y && f.x0 === B.x1), 'it lands on a cliff ledge');
  // the rose arch is behind them; no ledge stands in the water's way
  assert.ok(Math.abs(L.GROTTO.x - A.x) <= 10 && L.GROTTO.y === L.GY, 'the rose arch is behind the falls');
  for (const f of L.LEDGES) assert.ok(f.x0 >= A.x1 + 10, `the ledge at ${f.x0},${f.y} stands in the falls`);
  // the pool: sunk in the yard west of the falls, the jetty out over it from its west bank, the fishing spot on it
  assert.ok(L.POOL.x1 < A.x0 && L.POOL.x0 > L.TOWER.x1, 'the fishing pool lies between the bathhouse and the falls');
  assert.ok(L.JETTY.x0 <= L.POOL.x0 && L.JETTY.x1 > L.POOL.x0 + 40 && L.JETTY.x1 < L.POOL.x1, 'the jetty runs out over the pool from its bank');
  const fish = SPOTS.springs?.[0];
  assert.ok(fish && fish.x > L.POOL.x0 && fish.x <= L.JETTY.x1 && fish.x >= L.JETTY.x1 - 30, "you fish off the jetty's end");
});

test('every ladder starts on a floor and ends on a floor; every floor can be reached', () => {
  assert.equal(M.look.ropes, 'painted');
  for (const r of M.ropes) {
    assert.ok(r.ladder, 'the springs are climbed by ladders');
    assert.ok(upAt(r.x, r.top), `the ladder at ${r.x} leans on no floor at ${r.top}`);
    assert.ok(onFloor(r.x, r.bottom), `the ladder at ${r.x} stands in the air at ${r.bottom}`);
    assert.ok(!floorsUp(L).some((f) => f.y > r.top && f.y < r.bottom && r.x >= f.x0 - 10 && r.x <= f.x1 + 10), `the ladder at ${r.x} runs through a floor`);
    assert.ok(!(r.x > L.FALLS.x0 - 20 && r.x < L.FALLS.x1 + 20), `the ladder at ${r.x} climbs through the falls`);
  }
  // up the bathhouse the ladders alternate ends, so you walk every floor on the way up
  const inTower = M.ropes.filter((r) => r.x > L.TOWER.x0 && r.x < L.TOWER.x1).sort((a, b) => b.bottom - a.bottom);
  assert.equal(inTower.length, L.ROOMS.length, 'a ladder in every room');
  for (let i = 1; i < inTower.length; i++) {
    assert.equal(inTower[i].bottom, inTower[i - 1].top, 'each ladder starts on the floor the last one reached');
    assert.ok(Math.abs(inTower[i].x - inTower[i - 1].x) >= 400, `the ladders at ${inTower[i - 1].x} and ${inTower[i].x} stand at the same end`);
  }
  // every floor can be reached from the yard: up and down the ladders, up the steam lift, off a floor's end down onto
  // the one under it, or along onto a floor whose end meets yours
  const JUMP = 90;
  const yard = L.FLATS.filter(([, , y]) => y === L.GY).map(([x0, x1, y]) => ({ x0, x1, y }));
  const nodes = [...floorsUp(L), ...yard];
  const at = (x, y) => nodes.find((f) => Math.abs(f.y - y) <= 1 && x >= f.x0 - 1 && x <= f.x1 + 1);
  const under = (x, y) => nodes.filter((f) => f.y > y && x >= f.x0 && x <= f.x1).sort((p, q) => p.y - q.y)[0];
  const ways = new Map(nodes.map((f) => [f, new Set()]));
  const link = (f, g) => f && g && f !== g && ways.get(f).add(g);
  for (const [x, t, b] of L.LADDERS) {
    link(at(x, t), at(x, b));
    link(at(x, b), at(x, t));
  }
  link(at(L.LIFT.x, L.LIFT.bottom), at(L.LIFT.x, L.ROOF.y));
  for (const f of nodes) {
    for (const x of [f.x0 - 2, f.x1 + 2]) link(f, under(x, f.y));
    for (const g of nodes) if (g.y <= f.y && f.y - g.y <= JUMP && (Math.abs(g.x0 - f.x1) <= 24 || Math.abs(g.x1 - f.x0) <= 24 || (g.x0 < f.x1 && g.x1 > f.x0))) link(f, g);
  }
  // (the pool's two banks are one yard: you wade or hop the pool, 200 wide, the jetty reaching out over it)
  for (const f of yard) for (const g of yard) link(f, g);
  const seen = new Set(yard);
  const todo = [...yard];
  while (todo.length) for (const g of ways.get(todo.pop())) if (!seen.has(g)) {
    seen.add(g);
    todo.push(g);
  }
  for (const f of nodes) assert.ok(seen.has(f), `no way up onto the floor at ${f.x0},${f.y}`);
  // and the top is reached by ladder alone too (the lift is a shortcut, never the only way)
  const seen2 = new Set(yard);
  const todo2 = [...yard];
  const lift = [at(L.LIFT.x, L.LIFT.bottom), at(L.LIFT.x, L.ROOF.y)];
  while (todo2.length) {
    const f = todo2.pop();
    for (const g of ways.get(f)) {
      const byLift = f === lift[0] && g === lift[1] && !L.LADDERS.some(([x, t, b]) => at(x, b) === f && at(x, t) === g);
      if (!byLift && !seen2.has(g)) {
        seen2.add(g);
        todo2.push(g);
      }
    }
  }
  assert.ok(seen2.has(L.TOPL), 'the snowy top is reached by the ladders alone');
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
    const D = L.LIFT;
    if (D.bottom >= y && D.top <= y) assert.ok(Math.abs(D.x - p.x) >= DOOR_CLEAR + D.w / 2, `the steam lift crowds the ${p.id} door`);
    for (const q of M.portals) if (q !== p && (q.y ?? L.GY) === y) assert.ok(Math.abs(q.x - p.x) >= DOOR_CLEAR * 2, `the ${q.id} door crowds the ${p.id} door`);
  }
});

test('the doors are painted, each joined both ways', () => {
  const kinds = { west: 'cave', east: 'peak', volcano: 'candy', grotto: 'grotto' };
  assert.deepEqual(M.portals.map((p) => p.id).sort(), Object.keys(kinds).sort());
  for (const p of M.portals) {
    assert.equal(p.art?.kind, kinds[p.id], `${p.id} is painted as its own door`);
    const there = MAPS[p.to]?.portals.find((q) => q.id === p.toPortal);
    assert.ok(there, `${p.id} leads to ${p.to}'s ${p.toPortal}, which exists`);
    assert.equal(there.to, 'springs', `${p.to}'s ${p.toPortal} leads back to the springs`);
    assert.equal(there.toPortal, p.id, `${p.to}'s ${p.toPortal} comes out at the springs' ${p.id}`);
    // (the roads are signed doors with their own wipe; the rose arch is the queen's door, opened by the story)
    if (p.id !== 'grotto') assert.ok(p.way && p.signed && p.wipe, `${p.id} is a signed door with its own wipe`);
  }
  const at = (id) => M.portals.find((p) => p.id === id);
  assert.equal(at('west').to, 'cave');
  assert.equal(at('east').to, 'peak');
  assert.equal(at('volcano').to, 'sugar_trail');
  assert.equal(at('grotto').to, 'grotto');
  // the zones by height: in from the cave at the bottom, out to the Frozen Peak off the snowy top, the Candy Volcano's
  // road off the cliff between
  assert.equal(at('west').y, L.GY, 'the cave is at the bottom, in the yard');
  assert.equal(at('east').y, L.TOPL.y, 'the Frozen Peak is off the snowy top');
  assert.ok(L.LEDGES.some((f) => f.y === at('volcano').y), "the Candy Volcano's road is off a cliff ledge");
});

test('what the game needs here survived the remake', () => {
  assert.equal(M.name, 'Serpent Springs');
  assert.equal(M.town, 'grove');
  // the story's visit and the Lamias it asks for
  const visits = Object.values(QUESTS).filter((q) => (q.objectives ?? []).some((o) => o.type === 'visit' && o.map === 'springs'));
  assert.ok(visits.length >= 1, 'the story still comes here');
  for (const q of visits) for (const o of q.objectives) if (o.type === 'visit' && o.map === 'springs') assert.ok(o.above == null || L.TOP < o.above, `${q.id} visits above ${o.above}, where there is no floor`);
  // every gathering spot on a floor: bamboo, lotus, steam ginger, a mining rock
  for (const n of M.nodes) assert.ok(onFloor(n.x, n.y), `the ${n.kind} spot at ${n.x},${n.y} is on no floor`);
  for (const k of ['wood', 'fiber', 'herb', 'ore']) assert.ok(M.nodes.some((n) => n.kind === k), `no ${k} spot`);
  assert.ok(M.nodes.some((n) => n.item === 'steam_ginger' || n.drop === 'steam_ginger' || JSON.stringify(n).includes('steam_ginger')), 'the steam ginger still grows here');
  assert.ok(M.spirit && M.lamps.length >= 6);
  // the zones by height: the pools at the bottom, the bath floors, the Grand Bath, the snowmelt top
  assert.deepEqual((M.zones ?? []).map((z) => z.name), ['Hot Spring Pools', 'Bath Floors', 'The Grand Bath', 'Snowmelt Top']);
  // the Lamias nap, their home the Grand Bath; the Bath Hamsters play
  assert.ok(M.habitats.lamia.naps && M.habitats.shade.play);
  const home = M.habitats.lamia.home;
  assert.ok(home.y === L.ROOF.y && home.x > L.ROOF.b0 && home.x < L.ROOF.b1, "the Lamias' home is the Grand Bath");
  // Lilith comes back for rematches on her own rose ledge, by her trellis; no other monster shares it
  const lil = M.spawns.find((s) => s.mob === 'lilith');
  const rose = L.LEDGES.find((f) => f.rose);
  assert.ok(lil && lil.respawn && rose && lil.y === rose.y && lil.x > rose.x0 + 60 && lil.x < rose.x1 - 60, 'Lilith waits on her rose ledge');
  assert.ok(L.TRELLIS.y === rose.y && Math.abs(L.TRELLIS.x - lil.x) < 120, 'by her rose trellis');
  assert.ok(!M.spawns.some((s) => s.mob !== 'lilith' && s.y === rose.y && s.x >= rose.x0 && s.x <= rose.x1), 'nobody else on her ledge');
});

test('the spawn rule puts every monster on a floor, about three to a screen, Lamias on every bath floor', () => {
  assert.ok(M.spawnRule, 'the monsters are spread by the spawn rule');
  const mobs = M.spawns.filter((s) => !s.respawn);
  const perScreen = (M.spawns.length * (M.perSpawn ?? 1)) / ((M.width * M.height) / (640 * 360));
  assert.ok(perScreen >= 2.4 && perScreen <= 3.4, `${perScreen.toFixed(2)} monsters a screen`);
  for (const s of M.spawns) assert.ok(onFloor(s.x, s.y) && !onJetty(s.x, s.y), `a ${s.mob} spawns in the air at ${s.x},${s.y}`);
  for (const k of ['lamia', 'shade']) assert.ok(mobs.some((s) => s.mob === k), `no ${k}`);
  // in the yard, on every bath floor, on the roof, up the cliff and on the snowy top
  assert.ok(mobs.some((s) => s.y === L.GY), 'monsters in the yard');
  // (any rank of the clan: the Staff, a Trainee, the Sauna Lamia, the Manager)
  const LAMIAS = ['lamia', 'lamiatrainee', 'saunalamia', 'lamiamanager'];
  for (const d of L.DECKS) assert.ok(mobs.some((s) => LAMIAS.includes(s.mob) && s.y === d.y), `no Lamia on the ${d.room} floor`);
  assert.ok(mobs.some((s) => s.y === L.ROOF.y && s.x >= L.ROOF.x0 && s.x <= L.ROOF.x1), 'monsters in the Grand Bath');
  assert.ok(mobs.some((s) => s.y === L.TOPL.y), 'monsters on the snowy top');
  assert.ok(mobs.filter((s) => s.y === L.TOPL.y).every((s) => s.mob === 'shade'), 'only the Bath Hamsters up in the snow');
  // none in the steam lift's way (its foot and the balcony it lands on), none at the rose arch, none in the pool
  const D = L.LIFT;
  for (const s of mobs) {
    if (s.y === D.bottom || s.y === L.ROOF.y) assert.ok(Math.abs(s.x - D.x) >= 50, `a ${s.mob} stands in the steam lift at ${s.x},${s.y}`);
    if (s.y === L.GY) assert.ok(Math.abs(s.x - L.GROTTO.x) >= 80, `a ${s.mob} stands in the rose arch at ${s.x}`);
    assert.ok(!(s.y >= L.GY && inPool(s.x)), `a ${s.mob} spawns in the fishing pool at ${s.x}`);
  }
});

test('nothing at the springs overlaps, floats or stands in a doorway (the crowding check)', () => {
  const bad = crowdingOf(M).filter((c) => c.level === 'bad');
  assert.deepEqual(bad.map((c) => c.text), []);
});

test('the lock keeps every prop where the map says (within a little)', () => {
  assert.ok(L.LOCKS.length >= 20, 'every standing prop goes through the lock');
  for (const l of L.LOCKS) {
    assert.ok(!l.why, `${l.id} found no place: ${l.why}`);
    assert.ok(Math.abs(l.x - l.from) <= 4, `${l.id} was moved ${l.x - l.from} px: move it in the map`);
  }
});

test('every thing on a floor says what it is and how it lives', () => {
  const things = thingsOf(M);
  assert.ok(things.length >= 24);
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
  for (const s of M.scenery) add(s.x, s.y);
  for (const p of M.portals) add(p.x, p.y);
  for (const l of M.lamps) add(l.x, l.y);
  for (const n of M.nodes) add(n.x);
  for (const u of M.updrafts) add(u.x, u.top, u.bottom);
  add(M.width, M.groundY, M.height, M.water[0].x1, M.water[0].x2, M.water[0].y);
  assert.ok(places.size >= 60);
  for (const f of fs.readdirSync(new URL('../src/render/serpentsprings/', import.meta.url))) {
    // (the layout is where the map is read; the far view is its own picture in its own frame behind the map, and
    // stands nothing in it)
    if (f === 'layout.js' || f === 'back.js') continue;
    const src = fs.readFileSync(new URL(`../src/render/serpentsprings/${f}`, import.meta.url), 'utf8').replace(/\/\/.*$/gm, '');
    for (const n of places) {
      if (TILE_SIZES[f]?.includes(n)) continue;
      assert.ok(!new RegExp(`(?<![.\\w#])${n}(?![.\\w])`).test(src), `${f} still places something at ${n}`);
    }
  }
});
// (how long a painted stretch of the cliff and of the standpipe is: sizes of a picture, not places)
const TILE_SIZES = { 'pieces.js': ['520', '400'] };

test("the springs' states: cold while their warmth is stolen, the bathhouse open after Spa Day, the rose arch opened", async () => {
  const { drawSpringsStreet, springsState } = await import('../src/render/serpentsprings/index.js');
  const map = { ...M };
  drawSpringsStreet(null, map, { x: 0, y: 0 }, 640, 0, {});
  assert.equal(map.spCold, false);
  assert.equal(map.spaOpen, false);
  assert.equal(map.grottoOpen, false);
  assert.equal(map.spYou, null);
  assert.deepEqual(map.spMobs, []);
  drawSpringsStreet(null, map, { x: 0, y: 0 }, 640, 0, { x: 300, y: L.GY, springsCold: true, mobs: [{ x: 500, y: L.GY, hp: 10 }, { x: 600, y: L.GY, hp: 0 }, { x: 700, y: 900, hp: 5, def: { fly: true } }] });
  assert.equal(map.spCold, true);
  assert.deepEqual(map.spYou, { x: 300, y: L.GY });
  assert.deepEqual(map.spMobs, [{ x: 500, y: L.GY }], 'the living walkers stir the things they pass');
  springsState(map, { spaOpen: true, grottoOpen: true });
  assert.equal(map.spCold, false);
  assert.equal(map.spaOpen, true);
  assert.equal(map.grottoOpen, true);
  // the game hands them over from the story: cold from Cold Springs until Lilith's fight is won, open after Spa Day
  const scene = fs.readFileSync(new URL('../src/render/scene.js', import.meta.url), 'utf8');
  for (const k of ['springsCold', 'spaOpen', 'grottoOpen']) assert.ok(scene.includes(`${k}:`), `the game never tells the springs about ${k}`);
  assert.ok(QUESTS.story_5_1 && QUESTS.story_5_3 && QUESTS.marlo_spa, 'the quests those states follow');
});

// Planted (the player 2026-12-06: no bottom outline sitting on a floor): everything standing on a floor is drawn
// through plant(), cut at the floor line. Only what hangs, floats or is a floor itself may be drawn whole.
test('everything the springs stand on a floor is planted in it, never set down on it', () => {
  const src = fs.readFileSync(new URL('../src/render/serpentsprings/index.js', import.meta.url), 'utf8');
  const ground = ['bathBack', 'frontDoor', 'desk', 'shop', 'tub', 'basket', 'buckets', 'cubbies', 'pingpong', 'staff', 'scale', 'sauna', 'milk', 'chimney', 'trellis', 'sign', 'stoneLantern', 'ladder', 'jetty', 'caveDoor', 'peakDoor', 'candyDoor', 'grotto'];
  for (const n of ground) {
    assert.ok(src.includes(`plant(ctx, ${n}Piece(`), `${n}Piece is drawn without plant(): its bottom outline would sit on its floor`);
    assert.ok(!src.includes(`at(ctx, ${n}Piece(`) && !src.includes(`both(ctx, ${n}Piece(`), `${n}Piece is drawn whole somewhere (at/both): plant it`);
  }
  // (drawn whole: the cliff, the ground, the pool, the walls, floors, ledges, bridge and balcony are the rock and the
  // building themselves; the falls and their rill are water; the price
  // board, the washing line and its veils, the OCCUPIED plaques, the staff card and the paper lanterns hang; the tray
  // floats. The standpipe and its neck are cut at their floors row by row: drawPieceRows)
  const whole = new Set(['cliff', 'ground', 'pool', 'roomWall', 'deck', 'balcony', 'ledge', 'plank', 'falls', 'rill', 'prices', 'line', 'veil', 'occupied', 'staffCard', 'paperLantern', 'tray']);
  for (const [, n] of src.matchAll(/(?:at|both)\(ctx, (\w+)Piece\(/g)) assert.ok(whole.has(n), `${n}Piece is drawn whole: if it stands on a floor, plant it (and add it to the planted list here)`);
});
