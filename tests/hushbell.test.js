// Painted Whispering Glade (render/hushbell/, the 2026-12-16 remake, docs/remakes/whispering-glade.md): a glade that can't
// keep a secret. Everything it paints is read from its map (layout.js layoutOf), so what's edited in the studio is what the
// game draws.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../src/data/maps.js';
import { layoutOf, thingsOf, threadY, BACK, DOOR_ROOM, DOOR_CLEAR } from '../src/render/hushbell/layout.js';
import { gossip, tales, ROUND, SAY } from '../src/render/hushbell/gossip.js';
import { VINES } from '../src/render/hushbell/paint.js';
import { crowdingOf } from '../tools/studio/core/crowding.js';

const M = MAPS.glade;
const L = layoutOf(M);
const DIR = new URL('../src/render/hushbell/', import.meta.url);
const yOn = (p, x) => { if (!p.pts) return p.y; for (let i = 1; i < p.pts.length; i++) if (x <= p.pts[i][0]) { const [a, b] = [p.pts[i - 1], p.pts[i]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); } return p.pts.at(-1)[1]; };
const onFloor = (x, y) => Math.abs(L.groundY(x) - y) <= 2 || M.platforms.some((p) => x >= p.x && x <= p.x + p.w && Math.abs(yOn(p, x) - y) <= 3);
const flat = (x, r) => Math.abs(L.groundY(x - r) - L.groundY(x + r)) < 1;

test('every ledge is painted as part of something', () => {
  assert.equal(M.look.painted, 'hushbell');
  const arts = ['fern', 'bell', 'ear', 'gobetween', 'hushleaf', 'bough', 'loot', 'lip', 'fold', 'parasol'];
  for (const p of M.platforms) assert.ok(p.bare && arts.includes(p.art), `the ledge at ${p.x},${p.y} has no painted look`);
  for (const a of arts) assert.ok(M.platforms.some((p) => p.art === a), `no ${a} to stand on`);
  for (const k of ['POOL', 'SIGN', 'STALK', 'UP', 'TREE', 'BUD', 'PUDDLE', 'KEEPER', 'FERN', 'EAR', 'GO', 'LOOT', 'FOLD', 'COIL', 'BREATH']) assert.ok(L[k], `the glade has lost its ${k}`);
  assert.equal(L.BELLS.length, 3);
  assert.equal(L.PARASOLS.length, 3);
});

test('each ledge grows from what it belongs to', () => {
  const [w, e] = [...L.LIPS].sort((a, b) => a.x - b.x);
  assert.ok(w && e && Math.abs((w.x + e.x + e.w) / 2 - L.BUD.x) <= 2 && Math.abs(L.FOLD.mid - L.BUD.x) <= 2, "the bud's petals aren't round the bud");
  assert.ok(Math.abs(L.LOOT.mid - L.TREE.x) < 60 && L.BOUGHS.some((b) => b.x + b.w < L.TREE.x) && L.BOUGHS.some((b) => b.x > L.TREE.x), "the fairies' ledges are off their tree");
  for (const b of L.BELLS) assert.ok(b.mid < L.STALK.x && L.STALK.x - b.mid < 400, 'a bell hangs from nothing');
  assert.ok(Math.abs(L.UP.x - L.BREATH.x) <= 2, "the breath doesn't come out of its flower");
  assert.ok(L.COIL.x > L.FERN.x && L.COIL.x < L.FERN.x + L.FERN.w && L.COIL.up > 100);
});

test('a whisper starts at the bud, goes round everybody in order, and arrives wrong', () => {
  const n = L.TELLERS.length;
  assert.equal(n, 5);
  for (let i = 0; i < n; i++) assert.ok(L.TELLERS[i].x < (i ? L.TELLERS[i - 1].x : L.BUD.x), 'a flower hears it from the wrong side');
  for (const sings of [false, true]) {
    const T = tales(sings, 'Bo');
    const R = ROUND(n);
    for (let lap = 0; lap < T.length; lap++) {
      const said = [];
      for (let t = 0; t < R; t += 0.05) { const g = gossip(lap * R + t + 0.01, n, sings, 'Bo'); g.who.forEach((w, k) => { if (w.tell > 0.9 && said.at(-1) !== w.text) { assert.equal(T[lap][k], w.text); if (!said.includes(w.text)) said.push(w.text); } }); }
      assert.deepEqual(said, T[lap], 'somebody missed their turn');
      assert.notEqual(said[0], said.at(-1));
    }
  }
  assert.ok(SAY >= 2.5, 'nobody could read that');
});

test('every word said is one the vine can spell, and short enough to read', () => {
  for (const sings of [false, true]) for (const name of ['Maximilian', 'Bo', '', 'Zoë', '1234']) for (const t of tales(sings, name)) { assert.equal(t.length, 5); for (const s of t) { assert.ok(s.length <= 18, s); for (const c of s) assert.ok(VINES[c], `"${c}" in "${s}" has no vine`); } }
});

test('the root they share runs under the path, never out of it', () => {
  for (let x = L.TELLERS.at(-1).x; x < L.BUD.x; x += 10) if (x < L.POOL.x1 - 20 || x > L.POOL.x2 + 20) assert.ok(threadY(L, x) - L.groundY(x) > 14 && threadY(L, x) < L.H - 3, `it shows at ${x}`);
});

test('every climb goes from a floor to a floor, and the Go-Between keeps nobody long', () => {
  assert.equal(M.look.ropes, 'painted');
  for (const r of M.ropes) { assert.ok(onFloor(r.x, r.top), `the climb at ${r.x} hangs from nothing`); assert.ok(onFloor(r.x, r.bottom), `the climb at ${r.x} ends in the air`); }
  const p = L.GO.p;
  assert.ok(p.drift.period <= 15 && p.noSpawn);
  assert.ok(p.x - (L.EAR.x + L.EAR.w) <= 44 && Math.min(...L.BOUGHS.map((b) => b.x)) - (p.x + p.w + p.drift.dx) <= 44, 'it misses a stop');
});

test('slopes are easy to run on', () => {
  for (let i = 1; i < M.terrain.length; i++) { const [a, b] = [M.terrain[i - 1], M.terrain[i]]; if (b[0] > L.POOL.x1 - 20 && a[0] < L.POOL.x2 + 20) continue; assert.ok(Math.abs((b[1] - a[1]) / (b[0] - a[0])) <= 0.65, `too steep at ${a[0]}`); }
  for (const p of M.platforms.filter((q) => q.pts)) for (let i = 1; i < p.pts.length; i++) { const [a, b] = [p.pts[i - 1], p.pts[i]]; assert.ok(Math.abs((b[1] - a[1]) / (b[0] - a[0])) <= 0.65, `the ${p.art} is too steep`); }
});

// (2026-12-02, the player: "dont fuck up the portal spots")
test('the doors have room, and each is joined both ways', () => {
  assert.deepEqual(M.portals.map((p) => p.id).sort(), ['bower', 'west']);
  for (const p of M.portals) {
    assert.ok(onFloor(p.x, p.y ?? L.GY) && flat(p.x, DOOR_ROOM - 4), `the ${p.id} door is not on level ground`);
    for (const r of M.ropes) assert.ok(Math.abs(r.x - p.x) >= DOOR_CLEAR - 4, `a climb at ${r.x} crowds the ${p.id} door`);
    const there = MAPS[p.to]?.portals.find((q) => q.id === p.toPortal);
    assert.ok(there && there.to === 'glade' && there.toPortal === p.id, `${p.id} isn't joined both ways`);
  }
  assert.ok(Math.abs(M.portals.find((p) => p.id === 'bower').x - L.BUD.x) <= 2, "her door isn't in the bud");
});

test("the glade's moods: the bud is shut till the story opens it; after Chapter 3 the glade sings", async () => {
  const { gladeState } = await import('../src/render/hushbell/index.js');
  const map = { ...M };
  assert.deepEqual([gladeState(map, {}).sings, gladeState(map, {}).open], [false, false]);
  assert.deepEqual([gladeState(map, { bowerOpen: true }).sings, gladeState(map, { bowerOpen: true }).open], [false, true]);
  assert.deepEqual([gladeState(map, { gladeSings: true }).sings, gladeState(map, { gladeSings: true }).open], [true, true]);
});

test('what the game needs here survived the remake', () => {
  for (const q of M.nodes) assert.ok(onFloor(q.x, q.y ?? L.groundY(q.x)), `the ${q.kind} at ${q.x} is on no floor`);
  assert.ok(M.nodes.some((q) => q.night) && M.nodes.length >= 6);
  assert.ok(M.spirit && M.lamps.length >= 5);
  for (const m of ['puddlekid', 'blossomfairy']) assert.ok(M.spawnRule.zones.some((z) => z.mobs.includes(m)));
  assert.ok(M.spawns.some((s) => s.mob === 'sylvana' && onFloor(s.x, s.y)));
});

test('nothing overlaps or floats; everything has life; no place is a number in the art', () => {
  assert.deepEqual(crowdingOf(M).filter((c) => c.level === 'bad').map((c) => c.text), []);
  for (const t of thingsOf(M)) assert.ok(t.life, `${t.name} just stands there`);
  assert.ok(BACK.length >= 4);
  for (const f of fs.readdirSync(DIR)) assert.ok(!/\b[1-4]\d{3}\b/.test(fs.readFileSync(new URL(f, DIR), 'utf8').replace(/\/\/.*$/gm, '')), `${f} has a place in it that the map should say`);
});
