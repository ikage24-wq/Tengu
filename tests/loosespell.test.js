// Painted Moonleaf Grove (render/loosespell/, the 2026-12-16 remake, docs/remakes/moonleaf-grove.md): a mage town where no
// spell ever quite switches off. Everything it paints is read from its map (layout.js layoutOf), so what's edited in the
// studio is what the game draws.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { SWEETHEARTS } from '../src/data/sweethearts.js';
import { TOWNSFOLK } from '../src/data/townsfolk.js';
import { layoutOf, thingsOf, ringOf, BACK, TRUNK_HALF, DOOR_ROOM, DOOR_CLEAR } from '../src/render/loosespell/layout.js';
import { CUTS } from '../src/render/loosespell/paint.js';
import { moonAt, litOf, CYCLE, broomAt, runningNow } from '../src/render/loosespell/index.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';

const M = MAPS.grove;
const L = layoutOf(M);
const DIR = new URL('../src/render/loosespell/', import.meta.url);
const onFloor = (x, y) => Math.abs(L.groundY(x) - y) <= 2 || M.platforms.some((p) => x >= p.x && x <= p.x + p.w && p.y === y);
const flat = (x, r) => Math.abs(L.groundY(x - r) - L.groundY(x + r)) < 1;

test('every ledge is painted as part of something', () => {
  assert.equal(M.look.painted, 'loosespell');
  const arts = ['book', 'shelf', 'porch', 'broom', 'bough', 'perch', 'crest', 'saucer', 'brim', 'dream', 'chime'];
  for (const p of M.platforms) assert.ok(p.bare && arts.includes(p.art), `the ledge at ${p.x},${p.y} has no painted look`);
  for (const a of arts) assert.ok(M.platforms.some((p) => p.art === a), `no ${a} to stand on`);
  for (const k of ['COUNT', 'LIBRARY', 'YUZU', 'UPHOUSE', 'STOP', 'SHOP', 'BOARD', 'DIAL', 'TREE', 'TOWER', 'GARDEN', 'CELESTE', 'CHIME', 'RACK', 'STOVE', 'BENCH', 'GACHA', 'CUSHION']) assert.ok(L[k], `the Grove has lost its ${k}`);
  assert.deepEqual(M.zones.map((z) => z.name), ['Lantern Lane', 'Moon Tree Plaza', 'Rune Garden']);
  assert.deepEqual(M.spawns, [], 'a town: no monsters');
});

test('each ledge belongs to the thing that holds it', () => {
  const on = (o, p) => o.x > p.x && o.x < p.x + p.w;
  assert.ok(on(L.LIBRARY, L.SHELF) && on(L.TREE, L.CREST) && on(L.TOWER, L.BRIM));
  assert.ok(on(L.UPHOUSE, L.PORCH) && on(L.STOP, L.PORCH) && L.UPHOUSE.y === L.PORCH.y && L.STOP.y === L.PORCH.y, 'the house that went up is off its hill');
  assert.ok(L.BOUGHS.some((b) => b.x + b.w < L.TREE.x) && L.BOUGHS.some((b) => b.x > L.TREE.x), 'a bough either side of the trunk');
  for (const p of L.PERCHES) assert.ok(Math.hypot(p.mid - L.TREE.x, p.y - (L.CREST.y + 184)) < 184, 'a perch is outside the moon');
  for (const c of L.CHIMES) assert.ok(Math.abs(c.mid - L.CHIME.x) < 140, 'a landing is off the Starchime');
});

test('the moon goes all the way round, lingers at new and at full, and never jumps', () => {
  let [lo, hi, stay, last] = [1, 0, 0, litOf(moonAt(0))];
  for (let t = 0; t < CYCLE; t += 0.1) { const k = litOf(moonAt(t)); assert.ok(Math.abs(k - last) < 0.012, `it jumps at ${t}`); last = k; lo = Math.min(lo, k); hi = Math.max(hi, k); if (k > 0.97 || k < 0.03) stay += 0.1; }
  assert.ok(lo < 0.001 && hi > 0.999);
  assert.ok(stay > 25, 'no time to look at it');
});

test('the broom line meets both its stops, and nobody waits long', () => {
  const { p } = L.BROOM;
  assert.ok(p.noSpawn && p.drift.period <= 15);
  assert.ok(p.x - (L.PORCH.x + L.PORCH.w) <= 44 && Math.min(...L.BOUGHS.map((b) => b.x)) - (p.x + p.w + p.drift.dx) <= 44, 'it misses a stop');
  assert.ok(Math.abs(broomAt({ ...M, clock: 0 }) - L.BROOM.mid) < 1 && Math.abs(broomAt({ ...M, clock: p.drift.period / 2 }) - L.BROOM.mid - p.drift.dx) < 1, "the broom isn't where you stand on it");
});

test('every name and number can be cut in crescents', () => {
  const said = [...Object.values(L.DOORS).map((d) => d.label.toUpperCase()), ...Array.from({ length: 60 }, (_, i) => String(runningNow(i * 2)))];
  for (const s of said) for (const c of s) assert.ok(CUTS[c], `no ${c} (in ${s})`);
});

test('every climb goes from a floor to a floor, and slopes are easy to run on', () => {
  assert.equal(M.look.ropes, 'painted');
  for (const r of M.ropes) { assert.ok(onFloor(r.x, r.top), `the climb at ${r.x} hangs from nothing`); assert.ok(onFloor(r.x, r.bottom), `the climb at ${r.x} ends in the air`); }
  for (let i = 1; i < M.terrain.length; i++) { const [a, b] = [M.terrain[i - 1], M.terrain[i]]; assert.ok(Math.abs((b[1] - a[1]) / (b[0] - a[0])) <= 0.65, `too steep at ${a[0]}`); }
});

// (2026-12-02, the player: "dont fuck up the portal spots")
test('the doors have room, and each is joined both ways', () => {
  const doors = M.portals.filter((p) => !p.hidden && !p.id.startsWith('swh_'));
  assert.deepEqual(doors.map((p) => p.id).sort(), ['east', 'observatory', 'west']);
  for (const p of doors) {
    assert.ok(onFloor(p.x, p.y ?? L.GY), `the ${p.id} door is on no floor`);
    assert.ok(p.x >= DOOR_ROOM && L.WIDTH - p.x >= DOOR_ROOM && (p.id === 'observatory' || flat(p.x, DOOR_ROOM)), `the ${p.id} door has no room`);
    for (const r of M.ropes) if (p.y >= r.top - 4 && p.y <= r.bottom + 4) assert.ok(Math.abs(r.x - p.x) >= DOOR_CLEAR, `a climb at ${r.x} crowds the ${p.id} door`);
    const there = MAPS[p.to]?.portals.find((q) => q.id === p.toPortal);
    assert.ok(there && there.to === 'grove' && there.toPortal === p.id, `${p.id} isn't joined both ways`);
  }
  const start = M.portals.find((p) => p.id === 'start');
  assert.ok(start.hidden && onFloor(start.x, start.y), 'you arrive on the plaza');
});

test("the sweethearts' doors are on their houses, on level ground", () => {
  for (const [id, kind] of [['yuzu', 'YUZU'], ['celeste', 'CELESTE']]) {
    const h = Array.isArray(SWEETHEARTS) ? SWEETHEARTS.find((s) => s.id === id) : SWEETHEARTS[id];
    assert.equal(h.house, L[kind].x, `${id}'s door isn't at their house`);
    assert.ok(flat(h.x, 20) && Math.abs(h.x - h.house) > 66 && Math.abs(h.x - h.house) < 140, `${id} doesn't stand by their house`);
  }
});

test("Fawnelle's tree: she hides round the painted trunk by day, and her place is just past it", () => {
  const read = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
  assert.ok(/=== 'loosespell' \? TRUNK_HALF/.test(read('../src/world/fawnelle.js')));
  assert.ok(read('../src/render/scene.js').includes('drawLooseTrunkOver('), 'the trunk is drawn over her as she hides');
  const n = M.npcs.find((q) => q.id === 'fawnelle');
  assert.ok(Math.abs(n.x - L.TREE.x) > TRUNK_HALF + 20 && Math.abs(n.x - L.TREE.x) < 200);
});

test('everybody who lives here stands on a floor that is there', () => {
  for (const f of TOWNSFOLK.grove) {
    const a = f.act;
    if (a.y != null) assert.ok(onFloor(a.x, a.y), `${f.id} sits at ${a.x},${a.y}, on no floor`);
    for (const x of [a.x, a.a, a.b].filter((v) => v != null)) assert.ok(x > 0 && x < L.WIDTH, `${f.id} is out of the town`);
  }
  for (const q of M.nodes) assert.ok(onFloor(q.x, q.y ?? L.groundY(q.x)), `the ${q.kind} at ${q.x} is on no floor`);
  assert.ok(ringOf(L), 'the night mushrooms have no ring');
});

test('nothing overlaps or floats; everything has life; no place is a number in the art', () => {
  assert.deepEqual(crowdingOf(M).filter((c) => c.level === 'bad').map((c) => c.text), []);
  for (const t of thingsOf(M)) assert.ok(t.life, `${t.name} just stands there`);
  assert.ok(BACK.length >= 4);
  for (const f of fs.readdirSync(DIR)) assert.ok(!/\b[1-4]\d{3}\b/.test(fs.readFileSync(new URL(f, DIR), 'utf8').replace(/\/\/.*$/gm, '')), `${f} has a place in it that the map should say`);
});

test('nothing that flies about is painted again and again', () => {
  const src = fs.readFileSync(new URL('index.js', DIR), 'utf8');
  for (const k of ['flier(mod(', 'candle(i % 3)', 'fallen(k % 3)']) assert.ok(src.includes(k), `${k}: one picture each`);
});
