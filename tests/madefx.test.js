// Effects made in Tengu Studio's effects editor (docs/studio.md, "Effects"; data/fx/, render/madefx.js): every
// kind of layer draws (against a stand-in canvas), every ease runs 0 to 1, a made effect joins the world's
// effects when played, and every saved effect is well formed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FX_KINDS, FX_EASES, drawMadeFx } from '../src/render/madefx.js';
import { MADE_FX } from '../src/data/fx/index.js';
import { playMadeFx } from '../src/world/madefx.js';

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data', 'fx');
// A canvas that takes every call and counts them.
function standIn() {
  let calls = 0;
  const grad = { addColorStop() {} };
  return new Proxy({ canvas: { width: 1280, height: 720 } }, {
    get(t, k) {
      if (k in t) return t[k];
      if (k === 'calls') return calls;
      if (k === 'createRadialGradient' || k === 'createLinearGradient') return () => grad;
      return () => {
        calls++;
      };
    },
    set(t, k, v) {
      t[k] = v;
      return true;
    },
  });
}

test('every kind of made-effect layer draws, and every ease runs from 0 to 1', () => {
  for (const kind of FX_KINDS) {
    const ctx = standIn();
    const data = { dur: 1, layers: [{ kind, t0: 0, t1: 1, s0: 10, s1: 20, a0: 1, a1: 0.5, n: 5, seed: 2 }] };
    for (const t of [0, 0.3, 0.7, 1]) drawMadeFx(ctx, { kind: 'made', data, t, dir: t > 0.5 ? -1 : 1 }, 100, 100);
    assert.ok(ctx.calls > 0, `${kind} draws something`);
  }
  for (const [name, e] of Object.entries(FX_EASES)) assert.ok(Math.abs(e(0)) < 1e-9 && Math.abs(e(1) - 1) < 1e-9, `${name} runs 0 to 1`);
});

test('a made-effect layer out of its time draws nothing', () => {
  const ctx = standIn();
  drawMadeFx(ctx, { kind: 'made', data: { dur: 1, layers: [{ kind: 'glow', t0: 0.5, t1: 0.8 }] }, t: 0.2 }, 0, 0);
  assert.equal(ctx.calls, 0);
});

test('every saved made effect is well formed, and plays', () => {
  const files = readdirSync(DIR).filter((f) => f.endsWith('.js') && f !== 'index.js').map((f) => f.slice(0, -3));
  assert.deepEqual(files.sort(), Object.keys(MADE_FX).sort(), 'every effect file is listed, and every listed one exists');
  for (const [id, fx] of Object.entries(MADE_FX)) {
    assert.equal(fx.id, id);
    assert.ok(fx.name && fx.dur > 0 && fx.layers?.length, `${id} has a name, a length and layers`);
    const ids = new Set();
    for (const L of fx.layers) {
      assert.ok(L.id && !ids.has(L.id), `${id}: layer ${L.id} has its own id`);
      ids.add(L.id);
      assert.ok(FX_KINDS.includes(L.kind), `${id}: ${L.id} is a known kind`);
      assert.ok((L.t0 ?? 0) >= 0 && (L.t1 ?? fx.dur) <= fx.dur + 1e-6 && (L.t0 ?? 0) < (L.t1 ?? fx.dur), `${id}: ${L.id} within the effect`);
      if (L.ease) assert.ok(FX_EASES[L.ease], `${id}: ${L.id}'s ease is a known one`);
      for (const k of ['color', 'core']) if (L[k]) assert.match(L[k], /^#[0-9a-f]{6}$/i, `${id}: ${L.id}.${k} is a colour`);
    }
    const world = { fx: [] };
    playMadeFx(world, id, 10, 20, -1);
    assert.equal(world.fx[0]?.kind, 'made', `${id} plays`);
  }
});
