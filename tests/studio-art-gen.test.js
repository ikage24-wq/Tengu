// Tengu Studio's art generators (docs/studio.md, "Generators"): the Nature pieces (render/roompieces/nature.js) and
// the Art tool's skies and prop families (tools/studio/core/grow.js) draw real shapes from any seed, the same every
// time; props bred and nudged keep their settings in range; the edge detailer (tools/studio/core/detail.js) keeps
// every detail off the floors' middles, away from doors and ropes, each its own variation.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../src/data/maps.js';
import { PIECE_KINDS, paramsOf } from '../src/render/roompieces/index.js';
import { madeBox } from '../src/render/roompieces/made.js';
import { NATURE } from '../src/render/roompieces/nature.js';
import { skyPiece, propPiece, propParams, nudge, breed, FAMILIES, SKIES } from '../tools/studio/core/grow.js';
import { detailEdges } from '../tools/studio/core/detail.js';
import { navOf } from '../src/world/nav.js';
import { rngOf } from '../tools/studio/core/gen.js';
import { itemBounds } from '../src/render/roomsheet.js';

const finite = (data) => data.shapes.every((s) => (s.pts ?? []).flat().every(Number.isFinite) && (!s.e || Object.values(s.e).every(Number.isFinite)));

test('the Nature pieces are in the library and draw from any seed', () => {
  assert.ok(NATURE.length >= 10);
  for (const def of NATURE) {
    assert.equal(PIECE_KINDS[def.id], def);
    for (let seed = 1; seed <= 25; seed++) {
      const p = paramsOf(def, { seed });
      const box = def.box(p);
      assert.ok(box.every(Number.isFinite) && box[2] > box[0] && box[3] > box[1], `${def.id} ${seed}: its box`);
      assert.deepEqual(def.box(p), box, `${def.id}: the same seed, the same piece`);
    }
  }
});

test('skies and every prop family draw real shapes; bred and nudged settings stay in range', () => {
  for (const kind of Object.keys(SKIES)) for (let s = 1; s <= 15; s++) {
    const d = skyPiece(kind, s);
    assert.ok(d.shapes.length && finite(d), `${kind} ${s}`);
    assert.ok(madeBox(d).every(Number.isFinite));
  }
  for (const kind of Object.keys(FAMILIES)) {
    const r = rngOf(7);
    for (let s = 1; s <= 25; s++) {
      const q = propParams(kind, r);
      const d = propPiece(q, s);
      assert.ok(d.shapes.length >= 2 && finite(d), `${kind} ${s}: its shapes`);
      assert.deepEqual(propPiece(q, s), d, `${kind}: the same settings, the same prop`);
      for (const q2 of [nudge(q, r), breed(q, propParams(kind, r), r)]) {
        for (const [k, spec] of Object.entries(FAMILIES[kind])) {
          if (k === 'name' || k === 'rests') continue;
          if (typeof spec[0] === 'number' && spec.length === 2) assert.ok(q2[k] >= spec[0] - 1e-9 && q2[k] <= spec[1] + 1e-9, `${kind}.${k} out of range: ${q2[k]}`);
          else assert.ok(spec.includes(q2[k]), `${kind}.${k}: ${q2[k]}`);
        }
      }
    }
  }
});

test('the edge detailer keeps off the floors, the doors and the ropes', () => {
  const rooms = ['hollow1', 'hollow5', 'manor1', 'meadow1', 'cave', 'canyon'].map((id) => MAPS[id]).filter(Boolean);
  for (const map of rooms) {
    const surfaces = navOf(map).surfaces;
    for (let seed = 1; seed <= 8; seed++) {
      const sh = detailEdges(map, surfaces, seed, { full: 1 });
      const items = sh.layers.mid;
      assert.ok(items.length > 0, `${map.id}: something added`);
      const seeds = items.map((it) => `${it.piece}|${it.p.seed}|${it.p.size}`);
      assert.equal(new Set(seeds).size, seeds.length, `${map.id}: a stamped copy`);
      for (const it of items) {
        const def = PIECE_KINDS[it.piece];
        // (on a floor only at a ledge's very tip, or in a corner by the side walls)
        if (def.rests === 'floor') {
          const W = map.width ?? 640;
          const corner = it.x < 120 || it.x > W - 120;
          const tip = (map.platforms ?? []).some((q) => Math.abs(q.y - it.y) < 2 && (it.x - q.x < 16 || q.x + q.w - it.x < 16));
          assert.ok(corner || tip, `${map.id}: ${it.piece} at ${it.x},${it.y} stands on a fight floor`);
        }
        for (const d of (map.portals ?? []).filter((q) => q.x != null)) assert.ok(!(Math.abs(d.x - it.x) < 70 && Math.abs((d.y ?? map.groundY) - it.y) < 90), `${map.id}: ${it.piece} at a door`);
        if (def.rests === 'hang') for (const q of map.ropes ?? []) assert.ok(!(Math.abs(q.x - it.x) < 28 && q.bottom >= it.y - 10 && q.top <= it.y + 100), `${map.id}: ${it.piece} over a rope`);
      }
      // (nothing on top of anything)
      const boxes = items.map((it) => itemBounds(it));
      for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
        const [a, b, c, d] = boxes[i];
        const [e, f, g, h] = boxes[j];
        assert.ok(!(a < g && c > e && b < h && d > f), `${map.id}: ${items[i].piece} and ${items[j].piece} overlap`);
      }
    }
  }
});

test('an area palette is six ramps that step darker, with soft ink, never near-black', async () => {
  const { areaFamily, luma, ROLES } = await import('../tools/studio/core/palettes.js');
  for (const base of ['#8ac662', '#f4a8bc', '#5c94c4', '#e8a848', '#7c62b4', '#a8998e', '#c8966a']) {
    for (let seed = 1; seed <= 3; seed++) {
      const fam = areaFamily(base, seed);
      assert.deepEqual(fam.map((f) => f.role), ROLES);
      for (const { role, ramp } of fam) {
        assert.equal(ramp.length, 5);
        for (const c of ramp) assert.match(c, /^#[0-9a-f]{6}$/);
        const L = ramp.map(luma);
        for (let i = 1; i < 5; i++) assert.ok(L[i] < L[i - 1], `${base} ${role}: step ${i} isn't darker`);
        assert.ok(L[4] > 0.06, `${base} ${role}: its ink is near-black`);
      }
    }
  }
});

test('every effect recipe and particle preset is made of known layers with real numbers', async () => {
  const { fxRecipe, particlePreset, ELEMENTS, SIZES, SHAPES, PARTICLES } = await import('../tools/studio/core/fxgen.js');
  const { FX_KINDS } = await import('../src/render/madefx.js');
  const check = (fx, what) => {
    assert.ok(fx.dur > 0 && fx.layers.length >= 2, `${what}: its layers`);
    for (const L of fx.layers) {
      assert.ok(FX_KINDS.includes(L.kind), `${what}: ${L.kind}`);
      for (const [k, v] of Object.entries(L)) if (typeof v === 'number') assert.ok(Number.isFinite(v), `${what}: ${L.id}.${k}`);
      assert.ok(L.t1 > L.t0 && L.t1 <= fx.dur + 1e-9, `${what}: ${L.id} times`);
    }
  };
  for (const e of Object.keys(ELEMENTS)) for (const s of Object.keys(SIZES)) for (const sh of Object.keys(SHAPES)) {
    check(fxRecipe(e, s, sh, 1), `${e} ${s} ${sh}`);
    assert.deepEqual(fxRecipe(e, s, sh, 4), fxRecipe(e, s, sh, 4), 'the same seed, the same effect');
  }
  for (const p of Object.keys(PARTICLES)) for (let seed = 1; seed <= 4; seed++) check(particlePreset(p, seed), `${p} ${seed}`);
});
