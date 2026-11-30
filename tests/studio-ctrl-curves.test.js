// Tengu Studio's curve editor for control moves (tools/studio/core/ctrlkeys.js curves, core/ctrlcurves.js):
//   bezier    a bezier ease starts at 0, ends at 1, a straight one is linear, handles past 1 overshoot (a bounce)
//   presets   each preset curve into a key changes how the control gets there, and only that control
//   flow      'flow' runs on through a key without stopping, and still passes exactly through every key
//   stepped   'hold' keeps the value until the key, then steps
//   bake      the curves are what the game plays: the bake follows them
//   lines     the editor's lines: every number a control's keys hold, fitted to the graph
import test from 'node:test';
import assert from 'node:assert/strict';
import { installFakeScreen } from './support/fake-screen.js';

installFakeScreen();
await import('../src/render/monsters.js');
const { BLANK_ARTS } = await import('../src/render/mobs/blankrigs.js');
const { makeCtrl, rigTypeFor } = await import('../tools/studio/core/ctrl.js');
const { newCtlMove, keyPose, valueAt, withBake, cubicBezier, setCurve, curveInto } = await import('../tools/studio/core/ctrlkeys.js');
const { curveLines, channelsOf } = await import('../tools/studio/core/ctrlcurves.js');

const ctrlOf = (kind) => {
  const art = BLANK_ARTS[`blank_${kind}`];
  return makeCtrl(rigTypeFor(art.r2), { info: art.r2, spec: art.rig.spec });
};
// a move with the body keyed at 0, 0.5 and 1 s: down, then further down (so it keeps going one way through 0.5)
function threeKeys(C) {
  const mv = newCtlMove(C, { len: 1 });
  const y0 = C.values.body.y;
  C.set('body', { y: y0 + 4 });
  keyPose(C, mv, 0.5, C.values, ['body']);
  C.set('body', { y: y0 + 8 });
  keyPose(C, mv, 1, C.values, ['body']);
  C.set('body', { y: y0 });
  return { mv, y0 };
}

test('bezier: ends fixed, a straight one is linear, handles past 1 overshoot', () => {
  const f = cubicBezier(0.42, 0, 0.58, 1);
  assert.equal(f(0), 0);
  assert.equal(f(1), 1);
  assert.ok(Math.abs(f(0.5) - 0.5) < 1e-3);
  const lin = cubicBezier(0, 0, 1, 1);
  for (const u of [0.1, 0.33, 0.7]) assert.ok(Math.abs(lin(u) - u) < 1e-3);
  const bounce = cubicBezier(0.3, 0, 0.35, 1.3);
  let max = 0;
  for (let i = 0; i <= 100; i++) max = Math.max(max, bounce(i / 100));
  assert.ok(max > 1.02, `overshoots (${max})`);
});

test('presets: a curve into a key changes that control only', () => {
  const C = ctrlOf('maiden');
  const { mv } = threeKeys(C);
  C.set('chest', { r: C.values.chest.r + 20 });
  keyPose(C, mv, 0.5, C.values, ['chest']);
  const at = (id, ch) => valueAt(mv, id, 0.2, null)[ch];
  const body0 = at('body', 'y');
  const chest0 = at('chest', 'r');
  setCurve(mv, 0.5, ['body'], { ease: 'in' });
  assert.equal(curveInto(mv.ctl.find((k) => k.t === 0.5), 'body').name, 'in');
  assert.notEqual(at('body', 'y'), body0);
  assert.equal(at('chest', 'r'), chest0);
  setCurve(mv, 0.5, ['body'], { bz: [0, 0, 1, 1] });
  const k0 = valueAt(mv, 'body', 0, null).y;
  const k1 = valueAt(mv, 'body', 0.5, null).y;
  assert.ok(Math.abs(valueAt(mv, 'body', 0.25, null).y - (k0 + k1) / 2) < 0.01, 'a straight bezier is half way at half time');
  setCurve(mv, 0.5, ['body'], null);
  assert.equal(at('body', 'y'), body0);
});

test('flow: on through the key without stopping, exactly through every key', () => {
  const C = ctrlOf('maiden');
  const { mv, y0 } = threeKeys(C);
  const speedAtKey = () => (valueAt(mv, 'body', 0.5 + 0.01, null).y - valueAt(mv, 'body', 0.5 - 0.01, null).y) / 0.02;
  const stops = speedAtKey();
  setCurve(mv, 0.5, ['body'], { ease: 'flow' });
  setCurve(mv, 1, ['body'], { ease: 'flow' });
  const flows = speedAtKey();
  assert.ok(Math.abs(stops) < 0.5, `smooth stops at the key (${stops})`);
  assert.ok(flows > 4, `flow keeps going (${flows})`);
  for (const [t, y] of [[0, y0], [0.5, y0 + 4], [1, y0 + 8]]) assert.ok(Math.abs(valueAt(mv, 'body', t, null).y - y) < 1e-6);
});

test('stepped: hold keeps the value until the key', () => {
  const C = ctrlOf('maiden');
  const { mv, y0 } = threeKeys(C);
  setCurve(mv, 0.5, ['body'], { ease: 'hold' });
  assert.ok(Math.abs(valueAt(mv, 'body', 0.49, null).y - y0) < 1e-6);
  assert.ok(Math.abs(valueAt(mv, 'body', 0.5, null).y - (y0 + 4)) < 1e-6);
});

test('bake: the game plays the curves', () => {
  const C = ctrlOf('maiden');
  const { mv } = threeKeys(C);
  const before = JSON.stringify(withBake(C, mv).bake.ch);
  setCurve(mv, 0.5, ['body'], { ease: 'flow' });
  assert.notEqual(JSON.stringify(withBake(C, mv).bake.ch), before);
});

test('lines: every number a control\'s keys hold, inside the graph', () => {
  const C = ctrlOf('maiden');
  const { mv } = threeKeys(C);
  const chans = channelsOf(mv, 'body');
  assert.deepEqual(chans.slice(0, 2), ['x', 'y']);
  const L = curveLines(mv, ['body']).find((l) => l.ch === 'y');
  assert.equal(L.keys.length, 3);
  for (const [, v] of L.pts) assert.ok(v >= L.lo && v <= L.hi);
});
