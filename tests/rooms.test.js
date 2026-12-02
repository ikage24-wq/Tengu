// Rooms dressed in Tengu Studio (docs/studio.md; data/rooms/, render/roomsheet.js, render/roompieces/): every
// room's dressing is well formed, uses real pieces with sensible settings, and passes the studio's own data
// checks (everything rests on something, no stamped copies, every light comes from something, clean floors,
// indoors is indoors); every piece in the library is complete.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../src/data/maps.js';
import { ROOMS } from '../src/data/rooms/index.js';
import { PIECE_KINDS, PIECE_CATS, paramsOf } from '../src/render/roompieces/index.js';
import { GLYPH_CHARS, PALETTES } from '../src/render/roompieces/paint.js';
import { sheetOf } from '../src/render/roomsheet.js';
import { navOf } from '../src/world/nav.js';
import { CHECKS } from '../tools/studio/core/checks.js';

const RESTS = new Set(['floor', 'shelf', 'wall', 'hang', 'ceiling', 'free']);
const LAYERS = ['back', 'mid', 'front'];

test('every piece in the library is complete', () => {
  assert.ok(Object.keys(PIECE_KINDS).length >= 20);
  for (const [id, d] of Object.entries(PIECE_KINDS)) {
    assert.equal(d.id, id);
    assert.ok(d.name && d.hint, `${id} has a name and a hint`);
    assert.ok(PIECE_CATS.includes(d.cat), `${id} has a category`);
    assert.ok(RESTS.has(d.rests), `${id} rests on something known: ${d.rests}`);
    assert.ok(LAYERS.includes(d.layer), `${id} has a layer`);
    assert.equal(typeof d.build, 'function');
    const box = d.box(paramsOf(d, {}));
    assert.ok(box.length === 4 && box.every(Number.isFinite) && box[2] > box[0] && box[3] > box[1], `${id} has a sensible box`);
    for (const [k, s] of Object.entries(d.params ?? {})) {
      assert.ok(['num', 'ramp', 'pick', 'text', 'bool', 'seed'].includes(s.type), `${id}.${k} is a known kind of setting`);
      if (s.type === 'num') assert.ok(s.def >= s.min && s.def <= s.max, `${id}.${k}'s default is in its range`);
      if (s.type === 'ramp') assert.ok(PALETTES.includes(s.def), `${id}.${k} defaults to a real colour ramp`);
      if (s.type === 'pick') assert.ok(s.options.includes(s.def), `${id}.${k} defaults to one of its options`);
    }
    if (d.rests === 'wall') assert.ok(d.mount, `${id} hangs on a wall, so it says how (nails, brackets, carved...)`);
  }
});

test('every dressed room is well formed and uses real pieces', () => {
  for (const [id, sh] of Object.entries(ROOMS)) {
    assert.ok(MAPS[id], `${id} is a map`);
    assert.equal(sh.map, id);
    assert.equal(sheetOf(MAPS[id]), sh);
    const ids = new Set();
    for (const L of LAYERS) {
      for (const it of sh.layers[L]) {
        assert.ok(!ids.has(it.id), `${id}: ${it.id} is used once`);
        ids.add(it.id);
        const d = PIECE_KINDS[it.piece];
        assert.ok(d, `${id}: ${it.id} is a real piece (${it.piece})`);
        assert.ok(Number.isFinite(it.x) && Number.isFinite(it.y), `${id}: ${it.id} has a place`);
        for (const [k, v] of Object.entries(it.p ?? {})) {
          const s = d.params?.[k];
          assert.ok(s, `${id}: ${it.id}.${k} is one of ${it.piece}'s settings`);
          if (s.type === 'num') assert.ok(v >= s.min && v <= s.max, `${id}: ${it.id}.${k} = ${v} is in range`);
          if (s.type === 'ramp') assert.ok(PALETTES.includes(v), `${id}: ${it.id}.${k} is a real colour ramp`);
          if (s.type === 'text') for (const ch of String(v).toUpperCase().replace(/\|/g, '')) assert.ok(GLYPH_CHARS.includes(ch), `${id}: ${it.id} paints "${ch}" (in the lettering)`);
        }
      }
    }
    for (const L of [...sh.lights, ...sh.life]) {
      assert.ok(!ids.has(L.id), `${id}: ${L.id} is used once`);
      ids.add(L.id);
      assert.ok(['pool', 'shade', 'shaft', 'motes'].includes(L.kind), `${id}: ${L.id} is a known kind of light or life`);
    }
  }
});

test("every dressed room passes the studio's data checks", () => {
  const data = CHECKS.filter((c) => c.kind === 'data');
  assert.ok(data.length >= 5);
  for (const [id, sheet] of Object.entries(ROOMS)) {
    const map = MAPS[id];
    const ctx = { map, sheet, surfaces: navOf(map).surfaces };
    for (const c of data) {
      const bad = c.run(ctx).filter((f) => f.sev !== 'info');
      assert.deepEqual(bad.map((f) => f.msg), [], `${id}: ${c.name}`);
    }
  }
});

test('every saved kit uses real pieces with sensible settings', async () => {
  const { KITS } = await import('../src/data/studio/kits.js');
  for (const [id, kit] of Object.entries(KITS)) {
    assert.ok(kit.name, `${id} has a name`);
    assert.ok((kit.items?.length ?? 0) + (kit.lights?.length ?? 0) + (kit.life?.length ?? 0) >= 2, `${id} holds two things or more`);
    for (const it of kit.items ?? []) {
      const d = PIECE_KINDS[it.piece];
      assert.ok(d, `${id}: ${it.piece} is a real piece`);
      assert.ok(LAYERS.includes(it.layer), `${id}: ${it.piece} is in a real layer`);
      assert.ok(Number.isFinite(it.dx) && Number.isFinite(it.dy), `${id}: ${it.piece} has a place in the kit`);
      for (const [k, v] of Object.entries(it.p ?? {})) {
        const s = d.params?.[k];
        assert.ok(s, `${id}: ${it.piece}.${k} is one of its settings`);
        if (s.type === 'num') assert.ok(v >= s.min && v <= s.max, `${id}: ${it.piece}.${k} = ${v} is in range`);
      }
    }
    for (const L of [...(kit.lights ?? []), ...(kit.life ?? [])]) assert.ok(['pool', 'shade', 'shaft', 'motes'].includes(L.kind) && Number.isFinite(L.dx), `${id}: a known light or life with a place`);
  }
});

// (2026-12-02, a pot by Malvina's tower hung out over the square's ramp; the player: "make that so it never happens
// again": a floor prop stands on both its feet, a tree on its trunk)
test('the grounded check catches a floor prop half over an edge, and lets a tree reach its crown out over it', () => {
  const grounded = CHECKS.find((c) => c.id === 'grounded');
  const map = { id: '__edge', width: 800, height: 400, groundY: 360, terrain: [[0, 360], [400, 360], [400, 600], [800, 600]], platforms: [], ropes: [], portals: [], npcs: [] };
  const surfaces = navOf(map).surfaces;
  const run = (items) => grounded.run({ map, sheet: { layers: { back: [], mid: items, front: [] } }, surfaces }).map((f) => f.msg).join(' | ');
  assert.match(run([{ id: 'pot', piece: 'dummy_pot_1', x: 396, y: 360 }]), /hangs off an edge: its right side stands on nothing/);
  assert.doesNotMatch(run([{ id: 'pot', piece: 'dummy_pot_1', x: 340, y: 360 }]), /hangs off/);
  assert.doesNotMatch(run([{ id: 'tree', piece: 'widecherry_5', x: 380, y: 360 }]), /hangs off/);
});
