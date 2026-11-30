// Tengu Studio's map generators (docs/studio.md, "Generators"): drafted layouts follow the map rules (every floor
// reached, ropes hung from something to a floor, nobody arriving next to a monster), a shaped ground stays walkable
// (cliffs a jump high), flat at the doors and clear of the ledges; placed packs keep the room's own cast (its
// disguises and key carriers) clear of the doors; and every door in the world leads to a map and a door that are
// there. Backdrops draw from any seed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../src/data/maps.js';
import { layoutDraft, groundDraft } from '../tools/studio/core/mapgen.js';
import { layoutFindings } from '../tools/studio/core/layoutchecks.js';
import { packDraft } from '../tools/studio/core/packs.js';
import { doorFindings } from '../tools/studio/core/doors.js';
import { backdropPiece, BACKDROPS } from '../tools/studio/core/grow.js';
import { madeBox } from '../src/render/roompieces/made.js';
import { groundLine } from '../src/data/climb.js';

test('drafted layouts follow the map rules', () => {
  const base = MAPS.meadow1;
  const mobs = [...new Set((base.spawns ?? []).map((s) => s.mob))];
  const descs = [
    { width: base.width, ground: base.groundY, zones: [{ rows: 2, style: 'long', mobs }, { rows: 2, style: 'split', mobs }], portals: base.portals, nodes: [] },
    { width: 2400, ground: 900, zones: [{ rows: 3, style: 'stairs', mobs }, { rows: 2, style: 'islands', mobs }, { rows: 2, style: 'mixed', mobs }], lookout: true, portals: [{ id: 'west', x: 40, y: 900, to: 'meadow1', toPortal: 'east' }], nodes: [] },
  ];
  for (const desc of descs) {
    for (let seed = 1; seed <= 12; seed++) {
      const d = layoutDraft(desc, seed);
      const map = { ...base, id: 'zz_draft', ...d };
      for (const p of d.platforms) {
        assert.ok(p.x >= 0 && p.x + p.w <= d.width && p.w >= 60, `seed ${seed}: a platform out of the map`);
        assert.equal((desc.ground - p.y) % 80 === 0 || d.portals.some((q) => Math.abs((q.y ?? desc.ground) - p.y) < 3), true, `seed ${seed}: a floor off the 80 px rows`);
      }
      const bad = layoutFindings(map).filter((f) => f.sev === 'bad');
      assert.deepEqual(bad.map((f) => f.msg), [], `seed ${seed}: ${bad.map((f) => f.msg).join('; ')}`);
    }
  }
});

test('a shaped ground stays walkable, flat at the doors and clear of the ledges', () => {
  const ledges = [{ x: 300, y: 560, w: 300 }, { x: 900, y: 520, w: 240 }];
  for (let seed = 1; seed <= 20; seed++) {
    const g = groundDraft({ width: 1600, ground: 600, hills: 0.8, rough: 0.6, cliffs: 3, flat: [40, 1560], ledges }, seed);
    for (let i = 1; i < g.length; i++) {
      if (g[i][0] === g[i - 1][0]) assert.ok(Math.abs(g[i][1] - g[i - 1][1]) <= 60, `seed ${seed}: a cliff too high to jump`);
      else assert.ok(g[i][0] > g[i - 1][0], 'the line runs left to right');
    }
    const at = groundLine(g, 600);
    // (level round each door, whatever height a cliff along the way has put it at)
    for (const x of [40, 1560]) assert.ok(Math.abs(at(Math.max(0, x - 60)) - at(Math.min(1600, x + 60))) < 6, `seed ${seed}: not level at the door at ${x}`);
    for (const q of ledges) for (let x = q.x; x <= q.x + q.w; x += 20) assert.ok(at(x) >= q.y + 60, `seed ${seed}: the ground rises into a ledge`);
  }
});

test('placed packs keep the room’s own cast, clear of the doors', () => {
  const rooms = Object.values(MAPS).filter((m) => m.dungeon && (m.spawns ?? []).length >= 4);
  assert.ok(rooms.length >= 8);
  const tally = (list) => list.map((s) => `${s.mob}|${s.lurk ?? ''}`).sort().join(',');
  for (const m of rooms) {
    const d = packDraft(m, 3);
    if (!d) continue;
    assert.equal(tally(d.spawns), tally(m.spawns), `${m.id}: the same monsters, the same disguises`);
    assert.equal(d.spawns.filter((s) => s.key).length, m.spawns.filter((s) => s.key).length, `${m.id}: the key carriers`);
    const keyPacks = d.spawns.filter((s) => s.key).map((s) => s.pack);
    if (keyPacks.length <= d.packs) assert.equal(new Set(keyPacks).size, keyPacks.length, `${m.id}: one key to a pack`);
    for (const s of d.spawns) for (const p of (m.portals ?? []).filter((q) => q.x != null)) assert.ok(!(Math.abs(p.x - s.x) < 240 && Math.abs((p.y ?? m.groundY) - s.y) < 60), `${m.id}: ${s.mob} by the door ${p.id}`);
  }
});

test('every door leads to a map and a door that are there', () => {
  const bad = doorFindings(MAPS).filter((f) => f.sev === 'bad');
  assert.deepEqual(bad.map((f) => f.msg), []);
});

test('backdrops draw from any seed', () => {
  for (const kind of Object.keys(BACKDROPS)) {
    for (let s = 1; s <= 10; s++) {
      const d = backdropPiece(kind, s);
      assert.ok(d.shapes.length >= 2, `${kind} ${s}`);
      for (const sh of d.shapes) for (const [x, y] of sh.pts ?? []) assert.ok(Number.isFinite(x) && Number.isFinite(y), `${kind} ${s}: ${sh.name}`);
      assert.ok(madeBox(d).every(Number.isFinite));
    }
  }
});

test('drafted ledges take the look of the map’s own ledge nearest them, never a painted one’s', async () => {
  const { dressLedges } = await import('../tools/studio/core/ledgeart.js');
  const made = [
    { x: 100, y: 500, w: 200, style: 'gbBalcony', noRope: true },
    { x: 100, y: 300, w: 200, style: 'nqPerch' },
    { x: 600, y: 420, w: 160, bare: true },
  ];
  const drafted = [{ x: 400, y: 490, w: 300 }, { x: 80, y: 310, w: 120 }, { x: 620, y: 420, w: 160 }, { x: 0, y: 200, w: 90, style: 'planks' }];
  const { platforms, dressed } = dressLedges(made, drafted);
  assert.equal(platforms[0].style, 'gbBalcony', 'by height first');
  assert.equal(platforms[1].style, 'nqPerch');
  assert.ok(!platforms[2].bare, 'a painted one’s look is never copied: nothing would draw it');
  assert.equal(platforms[3].style, 'planks', 'a ledge with its own look keeps it');
  assert.equal(dressed, 3);
  assert.ok(!('noRope' in platforms[0]), 'only its look, not its rules');
  const again = dressLedges(made, [{ x: 600, y: 420, w: 160, bare: true }], { unbare: [0] });
  assert.ok(!again.platforms[0].bare && again.platforms[0].style, 'a painted floor with nothing painted under it takes a look');
});
