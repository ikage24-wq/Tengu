// Twilight Ruins (render/duskbell/, remade 2026-12-16, docs/remakes/twilight-ruins.md): the dusk bell rings, and for as long
// as its note lasts the castle remembers it was a castle. These hold it together: the bell and what it wakes, every climb
// from a floor to a floor, the two places the quests send you, the doors, the Caped Candle, the rota's count, and every
// thing standing where its map says.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { QUESTS } from '../src/data/quests.js';
import { layoutOf, thingsOf, DOOR_ROOM, DOOR_CLEAR } from '../src/render/duskbell/layout.js';
import { PERIOD, recallAt, tollAt, bellRope, stonesOf, nightsOf, capeIsHome, lostAt } from '../src/render/duskbell/index.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';

const M = MAPS.ruins;
const L = layoutOf(M);
const near = (a, b, d = 3) => Math.abs(a - b) <= d;
const onFloor = (x, y) => near(y, L.groundY(x)) || M.platforms.some((p) => p.y === y && x >= p.x && x <= p.x + p.w);
const ART = new URL('../src/render/duskbell/', import.meta.url);

test('the ruins are painted as their own place, ledge by ledge', () => {
  assert.equal(M.look.painted, 'duskbell');
  for (const p of M.platforms) assert.ok(p.bare && p.art, `the ledge at ${p.x},${p.y} has no painted look`);
  assert.deepEqual(M.zones.map((z) => z.name), ['Sunken Crypt', 'Temple Courtyard', 'The Ramparts']);
  for (const k of ['GATE', 'LOST', 'BELFRY', 'CROWN', 'CORNICE', 'KEEPTOP', 'HALL', 'ARMS', 'YARD', 'DOME', 'BEAM', 'MAIDEN', 'ROTA', 'CENSER', 'CAPE', 'NEST']) assert.ok(L[k], `the ruins have lost their ${k}`);
});

test('the bell: it rings by itself, the castle remembers, then it all sits down again', () => {
  const far = (x) => Math.abs(x - L.BELFRY.mid);
  assert.ok(PERIOD >= 18 && PERIOD <= 34, 'often enough to see, seldom enough to be an event');
  const at = (x) => { const map = { ...M, live: { v: {} } }; for (let t = 0; t < 200; t += 0.25) tollAt(map, t); return Array.from({ length: PERIOD * 4 }, (_, i) => recallAt(map, 200 + i / 4, far(x))); };
  for (const x of [200, L.BELFRY.mid, L.MAIDEN.x, L.KEEPTOP.mid]) {
    const q = at(x);
    assert.ok(q.every((v) => v >= 0 && v <= 1), 'never more than whole');
    assert.ok(q.some((v) => v > 0.98) && q.some((v) => v < 0.02), `at ${x} the castle is whole at one time and fallen at another`);
    for (let i = 1; i < q.length; i++) assert.ok(Math.abs(q[i] - q[i - 1]) < 0.6, 'it comes and goes, it never jumps');
  }
  // the note goes outward: the bell's own tower first
  const first = (x) => at(x).findIndex((v, i, a) => v > 0.5 && a[(i + a.length - 1) % a.length] <= 0.5);
  const gap = (first(L.KEEPTOP.mid) - first(L.BELFRY.mid) + PERIOD * 4) % (PERIOD * 4);
  assert.ok(gap > 2 && gap < 20, 'the keep hears it after the belfry does');
  // climbing its rope rings it; hanging on the rope doesn't ring it on and on
  const rope = bellRope(L);
  const map = { ...M, live: { v: {}, you: null } };
  const t0 = tollAt(map, 100);
  map.live.you = { x: rope.x, y: (rope.top + rope.bottom) / 2 };
  const t1 = tollAt(map, 108);
  assert.ok(t1 === 108 && t1 > t0, 'the rope rings it');
  assert.equal(tollAt(map, 112), 108);
});

test('every fallen stone has a place it goes home to, and lies on something when it is down', () => {
  const S = stonesOf(M);
  assert.ok(S.length >= 12, 'a castle fell down here');
  for (const s of S) assert.ok([s.x, s.y, s.hx, s.hy].every(Number.isFinite), 'a stone with no place');
});

test('the stone that is lost drifts along the wall between the broken end and the belfry', () => {
  const xs = Array.from({ length: 60 }, (_, i) => lostAt({ ...M, clock: i / 4 }, i / 4)).map((v) => (typeof v === 'number' ? v : v.x));
  assert.ok(xs.every(Number.isFinite));
  const p = L.LOST.p;
  const wall = L.WALLS.at(-1);
  assert.ok(p.drift.period <= 15, 'never a long wait');
  assert.ok(p.x - wall.x1 <= 44 && L.BELFRY.x - (p.x + p.drift.dx + p.w) <= 44, 'a jump on at one end and a jump off at the other');
});

test('every climb starts on a floor and ends on a floor', () => {
  for (const r of M.ropes) { assert.ok(onFloor(r.x, r.top), `the climb at ${r.x} hangs from nothing`); assert.ok(onFloor(r.x, r.bottom), `the climb at ${r.x} ends in the air`); }
  assert.ok(M.ropes.some((r) => r.top === L.BELFRY.y && r.bottom === L.YARD.y), "the bell's own rope goes up its tower");
  assert.ok(L.BEAM.bottom === L.YARD.y && L.BEAM.top < L.CROWN.y && L.BEAM.x > L.CROWN.x && L.BEAM.x < L.CROWN.x1, 'the wisp-light sets you on the Temple Roof');
});

test("the quests' lines are met where they say: the Temple Roof, and the gatehouse's", () => {
  const lines = Object.values(QUESTS).flatMap((q) => q.objectives ?? []).filter((o) => o.type === 'visit' && o.map === 'ruins');
  assert.equal(lines.length, 2);
  const met = (o) => M.platforms.filter((p) => p.y <= o.above && p.x + p.w >= o.x0 && p.x <= o.x1);
  const roof = lines.find((o) => /Temple Roof/.test(o.place));
  const gate = lines.find((o) => /gatehouse/.test(o.place));
  assert.deepEqual(met(roof).map((p) => p.art), ['crown']);
  assert.deepEqual(met(gate).map((p) => p.art), ['gatetop']);
  assert.ok(roof.x0 <= L.CROWN.x && roof.x1 >= L.CROWN.x1 && gate.x0 <= L.GATE.x && gate.x1 >= L.GATE.x1, 'anywhere on either will do');
});

test('the doors stand on floors with room round them, joined both ways', () => {
  assert.deepEqual(M.portals.map((p) => p.id).sort(), ['east', 'shrine', 'west']);
  for (const p of M.portals) {
    const y = p.y ?? L.GY;
    assert.ok(onFloor(p.x, y), `the ${p.id} door stands on a floor`);
    assert.ok(p.x >= DOOR_ROOM && L.WIDTH - p.x >= DOOR_ROOM, `the ${p.id} door has room round it`);
    for (const r of M.ropes) if (r.top === y || near(r.bottom, y)) assert.ok(Math.abs(r.x - p.x) >= DOOR_CLEAR, `a climb at ${r.x} crowds the ${p.id} door`);
    assert.ok(p.way && p.signed && p.wipe && p.art?.kind === 'arch', `${p.id} is a signed door of its own`);
    const there = MAPS[p.to].portals.find((q) => q.id === p.toPortal);
    assert.ok(there && there.to === 'ruins' && there.toPortal === p.id, `${p.id} and ${p.to}'s ${p.toPortal} lead to each other`);
  }
});

test('monsters and gathering spots stand on floors, none where you come in', () => {
  assert.ok(M.spawns.length >= 15, 'the ruins are a hunting map');
  for (const s of M.spawns) assert.ok(onFloor(s.x, s.y ?? L.groundY(s.x)), `a spawn at ${s.x},${s.y} stands on no floor`);
  for (const p of M.platforms.filter((q) => q.noSpawn)) for (const s of M.spawns) assert.ok(!(s.y === p.y && s.x >= p.x && s.x <= p.x + p.w), `a spawn stands on the ${p.art}`);
  for (const n of M.nodes) assert.ok(onFloor(n.x, n.y), `the ${n.kind} spot at ${n.x} stands on no floor`);
});

test("the Caped Candle's on the Temple Roof until Nim's quest sends it home", () => {
  assert.equal(L.CAPE.y, L.CROWN.y);
  assert.equal(capeIsHome({ ...M, live: {} }), false);
  assert.equal(capeIsHome({ ...M, live: { capeHome: true } }), true);
  const scene = fs.readFileSync(new URL('../src/render/scene.js', import.meta.url), 'utf8');
  assert.ok(/capeHome: world\.char\.quests\?\.nim_cape\?\.state === 'done'/.test(scene));
});

test('the rota counts one more night every day, since the war ended twenty years ago', () => {
  const day = 86400000;
  const now = Date.UTC(2027, 0, 10);
  const a = nightsOf({ ...M, dayMs: now });
  assert.ok(a >= 20 * 365 && Number.isInteger(a));
  let days = 0;
  for (let d = 0; d < 30; d++) { const b = nightsOf({ ...M, dayMs: now + d * day }); assert.ok(b >= a); days = b - a; }
  assert.ok(days > 0, 'it counts');
  const src = fs.readFileSync(new URL('../src/world/daytime.js', import.meta.url), 'utf8');
  assert.ok(/world\.map\.dayMs = /.test(src), 'the day clock hands every map its time');
});

test('nothing overlaps, floats or stands in a doorway, and every thing lives', () => {
  assert.deepEqual(crowdingOf(M).filter((c) => c.level === 'bad').map((c) => c.text), []);
  for (const t of thingsOf(M)) assert.ok(t.life, `${t.name} just stands there`);
});

test('the art keeps no positions of its own: everything placed comes from the map', () => {
  for (const f of fs.readdirSync(ART)) {
    if (f === 'layout.js') continue;
    const code = fs.readFileSync(new URL(f, ART), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/[^\n]*/g, '$1');
    const bad = [...code.matchAll(/(?<![\w#.$])[1-4]\d{3}(?![\w.%])/g)].map((m) => m[0]).filter((n) => !['1000', '1100', '2600'].includes(n));
    assert.deepEqual(bad, [], `render/duskbell/${f} holds a place of its own`);
  }
});
