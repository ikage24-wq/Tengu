// Painted Frozen Peak (render/frozenpeak/, remade from scratch 2026-12-16, docs/remakes/frozen-peak.md): one summer's day
// stopped in clear ice, morning at the sea, night on top, and Lady Fubuki's shut summer room in the middle where it still
// runs. Everything painted is read from the map (layout.js layoutOf), so what's edited in the studio is what the game
// draws. These hold the map's own promises: the day climbed in order, the hatch that lets it out, the room nobody gets
// into, the doors joined both ways, what the game needs still there, the spawns, the crowding and the lock.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { QUESTS } from '../src/data/quests.js';
import { SPOTS } from '../src/data/fishing.js';
import { createBody, stepBody } from '../src/world/physics.js';
import { layoutOf, floorsOf, floorsUp, groundY, thingsOf, DOOR_ROOM, DOOR_CLEAR } from '../src/render/frozenpeak/layout.js';
import { dayOn, runAt, beat, RUN } from '../src/render/frozenpeak/day.js';
import { FLOOR_ART } from '../src/render/frozenpeak/ice.js';
import { SIGN_SAYS, SIGN_WORDS } from '../src/render/frozenpeak/things.js';
import { ICE_LETTERS } from '../src/render/frozenpeak/letters.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';

const M = MAPS.peak;
const L = layoutOf(M);
const R = L.ROOM;
const inIce = (x) => Boolean(L.ICE) && x > L.ICE.x0 && x < L.ICE.x1;
const upAt = (x, y) => floorsUp(L).find((f) => Math.abs((f.pts ? y : f.y) - y) <= 1 && x >= f.x0 && x <= f.x1) ?? null;
const onFloor = (x, y) => !!upAt(x, y) || (Math.abs(groundY(L, x) - y) <= 1 && !inIce(x));
const shut = (x, y) => (M.shut ?? []).some((r) => r.y === y && x > r.x0 && x < r.x1);

test('the day is climbed in order: the morning at the sea, noon, the evening, the fireworks and the Tail Star on top', () => {
  assert.equal(M.look.painted, 'frozenpeak');
  assert.deepEqual(M.zones.map((z) => z.name), ['The Morning Swim', 'Summer, Kept Inside', 'The Long Evening', 'Fireworks Night']);
  const order = [L.WAVE && { y: L.GY }, L.P.glass, L.P.cart, L.P.badminton, L.P.campfire, L.P.rockets, L.SUMMIT];
  assert.ok(order.every(Boolean), 'the wave, the lemonade, the ice cream cart, the badminton, the campfire, the rockets, the summit');
  for (let i = 1; i < order.length; i++) assert.ok(order[i].y < order[i - 1].y, 'each hour stands over the one before it');
  const times = M.scenery.filter((s) => s.kind === 'sign').map((s) => s.say);
  assert.deepEqual([...times].sort(), [...SIGN_SAYS].sort(), 'every sign of ice stands somewhere, and has words');
  for (const p of M.platforms) assert.ok(p.bare && FLOOR_ART.includes(p.art), `the floor at ${p.x},${p.y} (${p.art}) is painted by the peak`);
  const star = L.SIGNS.find((s) => s.say === 'star');
  assert.ok(star.y === L.SUMMIT.y && star.x < L.SUMMIT.p0, 'TAIL STAR, and its arrow down, stands by its pool');
});

test('jumping on the hatch throws you up to the evening and lets the day out; then it all stops where it was', () => {
  const h = M.springs.find((s) => s.art === 'hatch');
  assert.ok(upAt(h.x, h.y)?.art === 'roof', 'the hatch is in the sunroof');
  assert.ok(h.y - h.up < L.P.campfire.y && upAt(h.x, L.P.campfire.y), "it throws you over the campfire's ledge, which is there to land on");
  const map = { ...M, springs: M.springs.map((s) => ({ ...s })) };
  const pose = (t) => beat(map, 'x', h.x + 300, h.y, 2, t);
  let t = 5;
  const go = (to, each = () => {}) => {
    for (; t < to; t += 1 / 30) {
      dayOn(map, t);
      each(pose(t));
    }
  };
  go(8, (q) => assert.equal(q.u, 0, 'everything is stopped'));
  map.springs[0].firedAt = 3;
  let moved = 0;
  go(8 + RUN - 1, (q) => (moved = Math.max(moved, q.p)));
  assert.ok(moved > RUN / 4, 'the day runs');
  assert.ok(runAt(map, h.x + 300, h.y, t) > 0.9 && runAt(map, h.x + 9000, h.y, 9) === 0, 'its warmth goes out from the hatch');
  go(8 + RUN + 8);
  assert.equal(pose(t).u, 0, 'it stops again on the moment it was stopped at, never halfway');
});

test('the summer room is shut: Lady Fubuki lounges in it, and there is no way in, not even through the sunroof', () => {
  assert.ok(R && R.y === L.FLOOR.y && R.x0 === L.FLOOR.x0 && R.x1 === L.FLOOR.x1, 'the room is cut over its floor, wall to wall');
  assert.deepEqual(L.RDOORS.map((d) => [d.side, d.x, d.y]), [[-1, R.x0, R.y], [1, R.x1, R.y]], 'a door in each wall');
  const res = M.shut.flatMap((r) => r.residents ?? []);
  assert.ok(res.length >= 2 && res.length <= 5, `${res.length} residents: a few`);
  const her = res.find((r) => r.mob === 'fubuki' && r.lounge);
  const own = L.CHAIRS.find((c) => c.queen);
  assert.ok(her && own && Math.abs(her.x - own.x) <= 12, 'Lady Fubuki is out on her own lounger');
  // (down and jump, anywhere along the sunroof)
  for (let x = R.x0 + 20; x < R.x1; x += 60) {
    const map = { ...M, springs: [] };
    const b = createBody(x, L.ROOF.y);
    for (let i = 0; i < 120; i++) stepBody(b, map, { left: false, right: false, up: false, down: true, jump: i === 20, jumpHeld: i >= 20 && i < 30 }, 1 / 60);
    assert.ok(b.y <= L.ROOF.y + 1, `you drop through the sunroof at ${x}`);
  }
  // (and no jump from under it reaches its floor: a running jump is about a hundred high)
  for (const f of floorsUp(L)) if (f.y > R.y && f.x1 > R.x0 && f.x0 < R.x1) assert.ok(f.y - R.y >= 125, `the ${f.art} at ${f.y} is close enough to jump up into the room`);
});

test('what you climb leans on a floor at both ends and runs through none; the washing line goes from one to another', () => {
  for (const r of M.ropes) {
    assert.ok(['hose', 'kite', 'lights', 'trail'].includes(r.art), `${r.art} is painted`);
    assert.ok(upAt(r.x, r.top) && onFloor(r.x, r.bottom), `the ${r.art} at ${r.x} hangs in the air`);
    assert.ok(!floorsUp(L).some((f) => f.y > r.top && f.y < r.bottom && r.x >= f.x0 - 10 && r.x <= f.x1 + 10), `the ${r.art} at ${r.x} runs through a floor`);
  }
  const [z] = M.ziplines;
  assert.ok(upAt(z.x1, z.y1 + z.hang) && onFloor(z.x2, z.y2 + z.hang), 'the washing line has a floor at each end');
  assert.ok(z.y2 - z.y1 > 1000, "it's the quick way down: evening to sea");
});

test('the door rules, and each door painted, signed and joined both ways', () => {
  const kinds = { west: ['springs', 'springs'], east: ['sky', 'sky'] };
  assert.deepEqual(M.portals.map((p) => p.id).sort(), Object.keys(kinds).sort());
  for (const p of M.portals) {
    const y = p.y ?? L.GY;
    const fl = floorsOf(L).find(([a, b, fy]) => Math.abs(fy - y) <= 1 && p.x >= a && p.x <= b);
    assert.ok(fl, `the ${p.id} door stands on no floor`);
    if (p.x >= DOOR_ROOM) assert.ok(p.x - fl[0] >= DOOR_ROOM && fl[1] - p.x >= DOOR_ROOM, `the ${p.id} door has no room`);
    for (const r of M.ropes) if (y >= r.top && y <= r.bottom) assert.ok(Math.abs(r.x - p.x) >= DOOR_CLEAR, `a climb at ${r.x} crowds the ${p.id} door`);
    const [to, kind] = kinds[p.id];
    assert.equal(p.to, to);
    assert.equal(p.art?.kind, kind);
    const there = MAPS[p.to]?.portals.find((q) => q.id === p.toPortal);
    assert.ok(there && there.to === 'peak' && there.toPortal === p.id, `${p.id} is joined both ways`);
    assert.ok(p.way && p.signed && p.wipe, `${p.id} is a signed door with its own wipe`);
  }
});

test('what the game needs here survived the remake', () => {
  assert.equal(M.name, 'Frozen Peak');
  assert.equal(M.town, 'grove');
  const visits = Object.values(QUESTS).filter((q) => (q.objectives ?? []).some((o) => o.type === 'visit' && o.map === 'peak'));
  assert.ok(visits.length >= 1, 'the story still comes here');
  for (const q of visits) for (const o of q.objectives) if (o.type === 'visit' && o.map === 'peak' && o.above != null) {
    const up = floorsUp(L).filter((f) => f.y < o.above);
    assert.ok(up.length && up.every((f) => f.y === L.SUMMIT.y || f.y === L.CLOUD.y), `${q.id} visits above ${o.above}: only the summit should count`);
  }
  for (const n of M.nodes) assert.ok(onFloor(n.x, n.y) && !shut(n.x, n.y), `the ${n.kind} spot at ${n.x},${n.y} can't be reached`);
  assert.ok(M.nodes.some((n) => n.pool?.snow_peach), 'the snow peach');
  assert.ok(M.nodes.some((n) => n.night) && M.nodes.filter((n) => n.kind === 'ore').length >= 4, 'the rocks, one of them out at night');
  const spot = SPOTS.peak?.[0];
  assert.ok(spot?.ice && spot.y === L.ICE.y && spot.x > L.ICE.x0 && L.HOLE.x > spot.x && L.HOLE.x < L.ICE.x1, 'the hole the snow women fish through');
  for (const k of ['yukionna', 'yeticub']) assert.ok(M.habitats[k].naps, `${k} lives here`);
  assert.equal(M.habitats.yukionna.home.y, L.FLOOR.y, "the snow women's home is their summer room");
});

test('the spawn rule: about three to a screen, on every height, none shut in, on a small step or the cloud', () => {
  const perScreen = (M.spawns.length * (M.perSpawn ?? 1)) / ((M.width * M.height) / (640 * 360));
  assert.ok(M.spawnRule && perScreen >= 2.4 && perScreen <= 3.4, `${perScreen.toFixed(2)} monsters a screen`);
  for (const s of M.spawns) {
    assert.ok(onFloor(s.x, s.y) && !shut(s.x, s.y), `a ${s.mob} spawns in the air or in the shut room at ${s.x},${s.y}`);
    const p = M.platforms.find((q) => q.y === s.y && s.x >= q.x && s.x <= q.x + q.w);
    assert.ok(!p?.noSpawn, `a ${s.mob} on the small ${p?.art} at ${s.x},${s.y}`);
  }
  for (const mob of ['yukionna', 'yeticub', 'snowgirl', 'ermine']) assert.ok(M.spawns.some((s) => s.mob === mob), `no ${mob}`);
  for (const f of [L.ROOF, L.SUMMIT, ...L.BLOCKS, ...L.LEDGES.filter((q) => q.x1 - q.x0 > 400)]) assert.ok(M.spawns.some((s) => s.y === f.y), `no monster at ${f.y}`);
});

test('nothing overlaps, floats or stands in a doorway; the lock leaves every prop where the map says', () => {
  assert.deepEqual(crowdingOf(M).filter((c) => c.level === 'bad').map((c) => c.text), []);
  for (const l of L.LOCKS) assert.ok(!l.why && Math.abs(l.x - l.from) <= 8, `${l.id}: ${l.why ?? `moved ${l.x - l.from} px: move it in the map`}`);
  const things = thingsOf(M);
  assert.ok(things.length >= 18);
  for (const t of things) {
    assert.ok(t.name && t.life?.length > 12, `${t.name ?? 'a thing'} at ${t.x},${t.y} has no life of its own`);
    assert.ok(onFloor(t.x, t.y), `${t.name} at ${t.x},${t.y} stands on no floor`);
  }
});

test('Yuzu is by her star only once she knows why her tail grew', async () => {
  const { drawPeakStreet } = await import('../src/render/frozenpeak/index.js');
  const map = { ...M };
  drawPeakStreet(null, map, { x: 0, y: 0 }, 640, 1, { x: 300, y: L.GY });
  assert.equal(map.live.home, false);
  drawPeakStreet(null, map, { x: 0, y: 0 }, 640, 2, { x: 300, y: L.GY, tailHome: true });
  assert.equal(map.live.home, true);
  assert.ok(fs.readFileSync(new URL('../src/render/scene.js', import.meta.url), 'utf8').includes('tailHome: world.char.quests?.yuzu_loved'), 'the game tells the map');
});

test("the signs are written in the peak's own letters, each one drawn, and no made-up people are left on it", () => {
  for (const [say, rows] of Object.entries(SIGN_WORDS)) for (const c of rows.join('')) assert.ok(ICE_LETTERS.includes(c), `${say}: no "${c}" in letters.js`);
  for (const f of fs.readdirSync(new URL('../src/render/frozenpeak/', import.meta.url))) {
    const src = fs.readFileSync(new URL(`../src/render/frozenpeak/${f}`, import.meta.url), 'utf8');
    assert.ok(!/letterWords|fillText/.test(src), `${f} writes in a font`);
    assert.ok(!/fp:folk|duckling|butterfly/.test(src), `${f} has a made-up somebody in it`);
  }
});

test('a ride on the line or a jump on the hatch is the same map: nothing of it is painted again', () => {
  const map = { ...M, springs: M.springs.map((s) => ({ ...s })), ziplines: M.ziplines.map((z) => ({ ...z })) };
  const was = layoutOf(map);
  const b = createBody(map.ziplines[0].x1, map.ziplines[0].y1 + map.ziplines[0].hang);
  for (let i = 0; i < 300; i++) {
    stepBody(b, map, { left: false, right: false, up: i === 5, down: false, jump: false, jumpHeld: false }, 1 / 60);
    assert.equal(layoutOf(map), was, `the line's ride made it another map at step ${i}`);
  }
  Object.assign(map.springs[0], { firedAt: 3, firedX: 1180 });
  Object.assign(map.ziplines[0], { usedAt: 3, at: 0.4 });
  assert.equal(layoutOf(map), was);
  map.springs[0].x += 10;
  assert.notEqual(layoutOf(map), was, 'moved in the studio, it is');
});
