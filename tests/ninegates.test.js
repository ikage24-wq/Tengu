// Fox Shrine Path (render/ninegates/, remade 2026-12-16, docs/remakes/fox-shrine-path.md): a foxfire lives in every gate;
// walk under all nine and take them to the shrine, and it's festival night again. The tenth gate is a fox. These hold it
// together: the nine, the thief, the festival; every climb from a floor to a floor; where the quests send you; the doors;
// the story's states; the foxes' bank; and every thing standing where its map says.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { QUESTS } from '../src/data/quests.js';
import { layoutOf, thingsOf, DOOR_ROOM, DOOR_CLEAR } from '../src/render/ninegates/layout.js';
import { FEST, tailsOf, follow, festAt, fest, drawGatesStreet, shrineIs } from '../src/render/ninegates/index.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';

const M = MAPS.shrine;
const L = layoutOf(M);
const near = (a, b, d = 3) => Math.abs(a - b) <= d;
const onFloor = (x, y) => near(y, L.groundY(x)) || M.platforms.some((p) => p.y === y && x >= p.x && x <= p.x + p.w);
const ART = new URL('../src/render/ninegates/', import.meta.url);
const base = { ...M };
const CTX = new Proxy({}, { get: () => () => {} });
drawGatesStreet(CTX, base, { x: -9000, y: 0 }, 0, 0, {});

// somebody walking along a floor from x to x1, a step at a time
function walker() {
  const map = { ...M, live: { v: {}, you: null } };
  let t = 10;
  const go = (x, x1, y) => { const d = x1 > x ? 4 : -4; for (let q = x; d > 0 ? q <= x1 : q >= x1; q += d) { map.live.you = { x: q, y: y ?? L.groundY(q) }; t += 1 / 60; follow(map, t); } };
  const wait = (s) => { for (let k = 0; k < s * 20; k++) { t += 0.05; follow(map, t); } };
  return { map, go, wait, get t() { return t; }, get q() { return tailsOf(map, t); } };
}

test('the hill is painted as its own place, ledge by ledge', () => {
  assert.equal(M.look.painted, 'ninegates');
  for (const p of M.platforms) assert.ok(p.bare && p.art, `the ledge at ${p.x},${p.y} has no painted look`);
  assert.deepEqual(M.zones.map((z) => z.name), ['The Hill Foot', 'The Bank', 'Hokora Heights']);
  for (const k of ['BOARD', 'ARROW', 'EXCHANGE', 'ROOF', 'MAPLE', 'CROWN', 'RACK', 'TEN', 'GREAT', 'STRAW', 'SEVEN', 'SHRINE', 'EAVES', 'CUPS', 'FIRE']) assert.ok(L[k], `the hill has lost its ${k}`);
  assert.equal(L.FOXES.length, 2);
});

test('nine gates, one of each number, and a tenth that is not one of them', () => {
  assert.deepEqual(L.GATES.map((g) => g.n), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  for (const g of L.GATES) assert.ok(onFloor(g.x, g.y), `gate ${g.n} stands on nothing`);
  assert.equal(L.SEVEN.each.length, 9, 'the gate called SEVEN is nine gates');
});

test("under a gate its flame comes with you; over the top of it, it doesn't; and only once", () => {
  const w = walker();
  const one = L.GATES[0];
  w.go(one.x - 60, one.x + 60);
  assert.deepEqual(w.q.has, [1]);
  w.go(one.x + 60, one.x - 60);
  assert.deepEqual(w.q.has, [1]);
  const b = walker();
  b.go(one.x - 60, one.x + 60, one.top);
  assert.deepEqual(b.q.has, []);
});

test('gate TEN has one of your flames off you, and gives it back', () => {
  const w = walker();
  w.go(L.GATES[0].x - 60, L.GATES[0].x + 60);
  w.go(L.GATES[1].x - 60, L.GATES[1].x + 60);
  w.go(L.TEN.x - 60, L.TEN.x + 60);
  assert.deepEqual([w.q.has, w.q.lost], [[1], 2]);
  // (its own gate doesn't have another to give you)
  w.go(L.GATES[1].x - 60, L.GATES[1].x + 60);
  assert.deepEqual(w.q.has, [1]);
  w.wait(3);
  w.go(L.TEN.x + 60, L.TEN.x - 60);
  assert.deepEqual([w.q.has, w.q.lost], [[1, 2], null]);
  // with nothing to take, it takes nothing
  const p = walker();
  p.go(L.TEN.x - 60, L.TEN.x + 60);
  assert.deepEqual([p.q.has, p.q.lost], [[], null]);
});

test("nine flames at the shrine: it's festival night for a while, and then they all go home", () => {
  const w = walker();
  for (const g of L.GATES.slice(0, 8)) w.go(g.x - 60, g.x + 60, g.y === L.groundY(g.x) ? undefined : g.y);
  w.go(L.SHRINE.x - 100, L.SHRINE.x);
  assert.equal(festAt(w.map, w.t), null, 'eight is not nine');
  w.go(L.GATES[8].x - 60, L.SHRINE.x - 100);
  assert.equal(w.q.has.length, 9);
  w.go(L.SHRINE.x - 100, L.SHRINE.x);
  assert.ok(festAt(w.map, w.t) != null, 'and with nine it begins');
  w.wait(10);
  assert.ok(fest(w.map, w.t) > 0.98);
  w.wait(FEST.long + FEST.rest);
  assert.equal(festAt(w.map, w.t), null);
  assert.deepEqual(w.q.has, [], 'you can go and do it again');
  assert.ok(FEST.long >= 18 && FEST.long <= 40, 'long enough to enjoy, no longer');
});

test('every climb starts on a floor and ends on a floor, and the foxfire sets you on the cedar', () => {
  for (const r of M.ropes) { assert.ok(onFloor(r.x, r.top), `the climb at ${r.x} hangs from nothing`); assert.ok(onFloor(r.x, r.bottom), `the climb at ${r.x} ends in the air`); }
  const u = L.FIRE;
  const c = L.CEDARS[0].top;
  assert.ok(u.bottom === L.groundY(u.x) && u.top < c.y && c.x - u.x > 0 && c.x - u.x <= 44, 'off the stream, up, and over onto the first cedar');
  for (const p of M.platforms) if (p.drift) assert.ok(p.drift.period <= 15, 'never a long wait');
});

test('the quests send you up to the shrine, and nowhere lower counts', () => {
  const seen = Object.values(QUESTS).flatMap((q) => q.objectives ?? []).filter((o) => o.type === 'visit' && o.map === 'shrine' && o.above != null);
  assert.ok(seen.length >= 1);
  for (const o of seen) {
    assert.ok(L.SHRINE.y <= o.above && L.SHRINE.x >= (o.x0 ?? 0) && L.SHRINE.x <= (o.x1 ?? L.WIDTH), 'at the shrine it counts');
    assert.ok(!(L.CROWN.y <= o.above && L.CROWN.x1 >= (o.x0 ?? 0)), 'up the Great Maple is not the shrine');
  }
});

test('the doors stand on floors with room round them, joined both ways', () => {
  assert.deepEqual(M.portals.map((p) => p.id).sort(), ['carnival', 'sanctum', 'west']);
  for (const p of M.portals) {
    const y = p.y ?? L.groundY(p.x);
    assert.ok(onFloor(p.x, y), `the ${p.id} door stands on a floor`);
    assert.ok(p.x >= DOOR_ROOM && L.WIDTH - p.x >= DOOR_ROOM, `the ${p.id} door has room round it`);
    for (const r of M.ropes) if (near(r.top, y) || near(r.bottom, y)) assert.ok(Math.abs(r.x - p.x) >= DOOR_CLEAR, `a climb at ${r.x} crowds the ${p.id} door`);
    assert.ok(p.way && p.signed && p.wipe && ['screen', 'shrine'].includes(p.art?.kind), `${p.id} is a signed door of its own`);
    const there = MAPS[p.to].portals.find((q) => q.id === p.toPortal);
    assert.ok(there && there.to === 'shrine' && there.toPortal === p.id, `${p.id} and ${p.to}'s ${p.toPortal} lead to each other`);
  }
});

test('monsters and gathering spots stand on floors, none where you come in', () => {
  assert.ok(M.spawns.length >= 15, 'the hill is a hunting map');
  for (const s of M.spawns) assert.ok(onFloor(s.x, s.y ?? L.groundY(s.x)), `a spawn at ${s.x},${s.y} stands on no floor`);
  for (const p of M.platforms.filter((q) => q.noSpawn)) for (const s of M.spawns) assert.ok(!(s.y === p.y && s.x >= p.x && s.x <= p.x + p.w), `a spawn stands on the ${p.art}`);
  for (const n of M.nodes) assert.ok(onFloor(n.x, n.y), `the ${n.kind} spot at ${n.x} stands on no floor`);
  assert.ok(M.nodes.some((n) => n.pool?.shrine_plum) && M.nodes.some((n) => n.night));
  assert.ok(M.spawns.some((s) => s.mob === 'tamamo' && s.respawn), 'she still walks her hill');
});

test("the shrine's lanterns, bells and door go by the story", () => {
  assert.deepEqual(shrineIs(base), { lit: false, bells: false, open: false });
  const map = { ...M };
  drawGatesStreet(CTX, map, { x: -9000, y: 0 }, 0, 0, { shrineLit: true, bellsHung: true, sanctumOpen: true });
  assert.deepEqual(shrineIs(map), { lit: true, bells: true, open: true });
});

test('nothing overlaps, floats or stands in a doorway, and every thing lives', () => {
  assert.deepEqual(crowdingOf(M).filter((c) => c.level === 'bad').map((c) => c.text), []);
  for (const t of thingsOf(M)) assert.ok(t.life, `${t.name} just stands there`);
});

test('the art keeps no positions of its own: everything placed comes from the map', () => {
  for (const f of fs.readdirSync(ART)) {
    if (f === 'layout.js') continue;
    const code = fs.readFileSync(new URL(f, ART), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/[^\n]*/g, '$1');
    const bad = [...code.matchAll(/(?<![\w#.$])[1-4]\d{3}(?![\w.%])/g)].map((m) => m[0]).filter((n) => n !== '1000');
    assert.deepEqual(bad, [], `render/ninegates/${f} holds a place of its own`);
  }
});
