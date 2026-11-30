// Rig 2's cloth and hair drawers (rig2/cloth.js drawCloth, rig2/strand.js drawLock and drawBraid, 2026-11-30):
// every coordinate they hand the canvas is a real number, in both passes (outline, then fill), at rest and
// after being shaken hard, for a lock with one, two or three guides; and the outline pass only strokes ink,
// never fills (the rigs' two passes: every outline first, then every fill).
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeCloth, drawCloth } from '../src/render/rig2/cloth.js';
import { makeStrands, drawLock, drawBraid } from '../src/render/rig2/strand.js';

// (a canvas that only remembers what it was asked to do)
function recorder() {
  const calls = [];
  const ctx = new Proxy(
    {},
    {
      get: (t, k) => (k in t ? t[k] : (...args) => calls.push([k, args])),
      set: (t, k, v) => {
        t[k] = v;
        calls.push([`=${String(k)}`, [v]]);
        return true;
      },
    },
  );
  return { ctx, calls };
}
const finite = (calls, label) => {
  for (const [k, args] of calls) for (const a of args) if (typeof a === 'number') assert.ok(Number.isFinite(a), `${label}: ${k} got ${a}`);
};
const LOOK = { fill: '#cdbfee', shade: '#b4a3e2', deep: '#9a86d2', light: '#e7dff8', ink: '#7e5ca0', line: 1, fold: 0.85, pleats: 0.3, far: 'first', hem: 0.9, rim: 0.75 };
const HAIR = { fill: '#d8cbef', shade: '#b9a8dc', light: '#eee6fb', ink: '#8b74b8', tie: '#a68fd0', line: 1 };
const shake = (t) => ({ bones: { chest: [Math.cos(t * 3), Math.sin(t * 3), -Math.sin(t * 3), Math.cos(t * 3), Math.sin(t * 13) * 3, 0] }, origin: [Math.sin(t * 38) * 30, 0], sx: t > 1 ? -1 : 1, wind: 500 * Math.sin(t * 2) });

test('drawCloth draws real numbers in both passes, at rest and shaken, and its outline pass only inks', () => {
  const cl = makeCloth({ rows: 5, cols: 7, rest: (r, c) => [(c - 3) * (1.6 + r * 0.2), -14 + r * 1.5], bone: () => 'chest', pin: (r) => [1, 0.6, 0.3, 0.1, 0][r] });
  cl.bind(shake(0));
  for (let k = 0; k <= 90; k++) {
    if (k) cl.step(1 / 60, shake(k / 60));
    if (k % 30) continue;
    for (const mode of ['line', 'fill', 'both']) {
      const { ctx, calls } = recorder();
      drawCloth(ctx, cl, LOOK, { mode });
      finite(calls, `frame ${k} ${mode}`);
      assert.ok(calls.some(([n]) => n === (mode === 'line' ? 'stroke' : 'fill')), `${mode} draws`);
      if (mode === 'line') assert.ok(!calls.some(([n]) => n === 'fill'), 'the outline pass never fills');
    }
  }
});

test('drawLock (one, two or three guides) and drawBraid draw real numbers, at rest and shaken', () => {
  const mid = Array.from({ length: 8 }, (_, i) => [-4 - i * 0.6, -32 + i * 2]);
  const side = (s) => mid.map(([x, y], i) => [x + s * 0.8 * (1 - i / 10), y]);
  for (const guides of [[mid], [side(1), side(-1)], [side(1), mid, side(-1)]]) {
    const st = makeStrands({ guides, bone: 'head', fixed: guides.length === 1 ? 2 : 1 });
    st.bind({ bones: { head: [1, 0, 0, 1, 0, 0] } });
    for (let k = 0; k <= 90; k++) {
      const t = k / 60;
      if (k) st.step(1 / 60, { bones: { head: [Math.cos(t * 4) , Math.sin(t * 4), -Math.sin(t * 4), Math.cos(t * 4), 0, Math.sin(t * 9)] }, origin: [Math.sin(t * 30) * 20, 0], sx: 1, wind: -400 });
      if (k % 30) continue;
      for (const mode of ['line', 'fill', 'both']) {
        const { ctx, calls } = recorder();
        drawLock(ctx, st, HAIR, { width: 3.6, mode });
        if (guides.length === 1) drawBraid(ctx, st, HAIR, { width: 3.2, mode });
        finite(calls, `${guides.length} guides, frame ${k} ${mode}`);
        if (mode === 'line') assert.ok(!calls.some(([n]) => n === 'fill'), 'the outline pass never fills');
      }
    }
  }
});
