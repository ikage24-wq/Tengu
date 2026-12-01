// Tengu Studio's face control rig (tools/studio/core/ctrl.js `withFace`; the Animation tool's Face section): every
// control rig gets the face gear holding all of rig2/face.js's controls:
//   every     each rig type has the gear, every face control on it at its rest, its layer hidden at first
//   bake      the face keyed (an expression's preset) is baked as f_<control> channels the game can read
//   mirror    a swap trades the face's left and right controls; twice gives the face back
import test from 'node:test';
import assert from 'node:assert/strict';
import { installFakeScreen } from './support/fake-screen.js';

installFakeScreen();
const { ARTS } = await import('../src/render/monsters.js');
const { BLANK_ARTS } = await import('../src/render/mobs/blankrigs.js');
const { FACE, FACE_DEFAULTS, EXPRESSIONS } = await import('../src/render/rig2/face.js');
const { makeCtrl, rigTypeFor, FACE_LAYER } = await import('../tools/studio/core/ctrl.js');
const { newCtlMove, keyPose, withBake } = await import('../tools/studio/core/ctrlkeys.js');
Object.assign(ARTS, BLANK_ARTS);

const ctrlOf = (kind) => {
  const art = BLANK_ARTS[`blank_${kind}`];
  return makeCtrl(rigTypeFor(art.r2), { info: art.r2, spec: art.rig.spec });
};

test('every: each rig type has the face gear with every face control at rest', () => {
  for (const k of ['maiden', 'dog', 'orbweaver', 'octopus']) {
    const C = ctrlOf(k);
    const d = C.byId.face;
    assert.ok(d, k);
    for (const [id] of FACE) assert.ok(d.attrs.some((a) => a[0] === id), `${k} ${id}`);
    for (const [id, v] of Object.entries(FACE_DEFAULTS)) assert.equal(C.values.face[id], v, `${k} ${id}`);
    assert.equal(C.layers[FACE_LAYER.id], false);
  }
});

test('bake: a keyed expression is baked as f_ channels', () => {
  const C = ctrlOf('maiden');
  const mv = newCtlMove(C, { len: 0.5 });
  C.set('face', { ...EXPRESSIONS.happy });
  keyPose(C, mv, 0.5, C.values, ['face']);
  const ch = withBake(C, mv).bake.ch;
  const end = (v) => (Array.isArray(v) ? v[v.length - 1] : v);
  assert.ok(Math.abs(end(ch.f_eyeSmileL) - EXPRESSIONS.happy.eyeSmileL) < 0.01);
  assert.ok(Math.abs(end(ch.f_mouthForm) - EXPRESSIONS.happy.mouthForm) < 0.01);
});

test('mirror: a swap trades left and right; twice gives the face back', () => {
  const C = ctrlOf('maiden');
  C.set('face', { eyeOpenL: 0.2, eyeOpenR: 1, browLY: 0.8 });
  const before = JSON.stringify(C.values.face);
  C.mirror('swap');
  assert.equal(C.values.face.eyeOpenR, 0.2);
  assert.equal(C.values.face.eyeOpenL, 1);
  assert.equal(C.values.face.browRY, 0.8);
  C.mirror('swap');
  assert.equal(JSON.stringify(C.values.face), before);
});
