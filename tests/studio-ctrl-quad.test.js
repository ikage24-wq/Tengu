// Tengu Studio's four-legged control rig (tools/studio/core/ctrlquad.js) on the dog/wolf/fox, cat/tiger cub/lynx and
// lamb/foal/kid goat bases (render/rig2/quadrig.js heldLegs, quadCtrlInfo):
//   fits      every four-legged base gets the four-legged rig (and no other base does)
//   rest      the controls at rest give the base's own standing pose (its paws where it puts them itself)
//   paws      a paw box moved: the base, held, draws that paw there; the body moved: the paws stay planted
//   keys      a move keyed on the controls and baked plays in the game to the posed paw
//   mirror    mirroring twice gives the pose back
//   hooks     nothing holds the base: heldLegs changes nothing
import test from 'node:test';
import assert from 'node:assert/strict';
import { installFakeScreen } from './support/fake-screen.js';

installFakeScreen();
const { ARTS, drawMonster } = await import('../src/render/monsters.js');
const { setHd, gfx } = await import('../src/render/pixel.js');
const { BLANK_ARTS, BLANK_DEFS } = await import('../src/render/mobs/blankrigs.js');
const { heldLegs } = await import('../src/render/rig2/quadrig.js');
const { makeCtrl, rigTypeFor } = await import('../tools/studio/core/ctrl.js');
const { newCtlMove, keyPose, withBake } = await import('../tools/studio/core/ctrlkeys.js');
Object.assign(ARTS, BLANK_ARTS);
gfx.noBudget = true;
setHd(true, 1);

const QUADS = Object.keys(BLANK_ARTS).filter((id) => BLANK_ARTS[id].r2?.quad).map((id) => id.slice(6));
const ctrlOf = (kind) => {
  const art = BLANK_ARTS[`blank_${kind}`];
  return makeCtrl(rigTypeFor(art.r2), { info: art.r2, spec: art.rig.spec });
};
const mob = (kind) => ({ def: BLANK_DEFS[kind], x: 0, y: 0, hp: 100, dir: 1, heading: 1, state: 'idle', flash: 0, stagger: 0, phase: 0, age: 9, dying: 0, uid: 0, aggroUntil: 0, attackAt: -99, gloatAt: -99, windup: 0, odo: 0 });
const g = globalThis.document.createElement('canvas').getContext('2d');
// (the paws as the base drew them: its skeleton's view, read off the bones after the drawing)
function drawnPaws(m, frames, { ch = null, t0 = 100 } = {}) {
  let seen = null;
  globalThis.__tenguRig = new WeakMap([[m, { exact: () => ch, seen: (info) => (seen = info.a.hk ?? info.a.bk) }]]);
  for (let i = 0; i < frames; i++) drawMonster(g, m, 0, 0, t0 + i / 60, t0 + i / 60);
  return Object.fromEntries(Object.entries(seen.legs).map(([k, v]) => [k, v.P]));
}

test('fits: the four-legged, small animal and bird bases (18) get the animal rig', () => {
  assert.equal(QUADS.length, 18);
  for (const k of QUADS) assert.equal(rigTypeFor(BLANK_ARTS[`blank_${k}`].r2).id, 'quad', k);
  assert.equal(rigTypeFor(BLANK_ARTS.blank_maiden.r2).id, 'biped');
});

test('rest: the controls at rest stand the base as it stands itself', () => {
  for (const k of QUADS) {
    const C = ctrlOf(k);
    const R = BLANK_ARTS[`blank_${k}`].r2.quad.rest();
    const z = C.solved().bones;
    for (const leg of Object.keys(R.legs)) assert.ok(Math.hypot(z.legs[leg].paw[0] - R.legs[leg].paw[0], z.legs[leg].paw[1] - R.legs[leg].paw[1]) < 1e-6, `${k} ${leg}`);
    for (const v of Object.values(C.channels())) assert.ok(Number.isFinite(v), k);
  }
});

test('paws: a moved paw box is where the held base draws the paw; the body moved leaves the paws planted', () => {
  for (const k of ['dog', 'cat', 'foal']) {
    const C = ctrlOf(k);
    const P = C.values.pawforeN;
    C.set('pawforeN', { x: P.x + 4, y: P.y - 6 });
    C.set('body', { y: C.values.body.y + 2 });
    const m = mob(k);
    m.r2ctrl = true;
    const drawn = drawnPaws(m, 40, { ch: C.channels() });
    const want = C.solved().bones.legs;
    for (const leg of Object.keys(want)) {
      const d = Math.hypot(drawn[leg][0] - want[leg].paw[0], drawn[leg][1] - want[leg].paw[1]);
      assert.ok(d < 0.6, `${k} ${leg} off by ${d.toFixed(3)} px`);
    }
    // (the hind paws didn't move with the body)
    const R = BLANK_ARTS[`blank_${k}`].r2.quad.rest();
    assert.ok(Math.abs(want.hindN.paw[1] - R.legs.hindN.paw[1]) < 1e-6);
  }
});

test('keys: a move keyed on the controls plays in the game to the posed paw', () => {
  const C = ctrlOf('dog');
  const mv = newCtlMove(C, { len: 1 });
  const P = C.values.pawforeN;
  C.set('pawforeN', { x: P.x + 5, y: P.y - 7 });
  keyPose(C, mv, 1, C.values, ['pawforeN']);
  const want = C.solved().bones.legs.foreN.paw;
  const m = mob('dog');
  m.dataMove = { name: 'test', at: 100, data: withBake(C, mv) };
  // (the move ends at 1 s: drawn up to then, the paw where it was keyed)
  const drawn = drawnPaws(m, 61, { t0: 100 });
  assert.ok(Math.hypot(drawn.foreN[0] - want[0], drawn.foreN[1] - want[1]) < 0.8, `${drawn.foreN} vs ${want}`);
});

test('mirror: twice gives the pose back', () => {
  const C = ctrlOf('wolf');
  C.set('pawforeN', { x: C.values.pawforeN.x + 3, y: C.values.pawforeN.y - 4 });
  C.set('pawhindF', { x: C.values.pawhindF.x - 2 });
  const before = JSON.stringify(C.values);
  C.mirror('swap');
  assert.notEqual(JSON.stringify(C.values), before);
  C.mirror('swap');
  const after = C.values;
  const b = JSON.parse(before);
  for (const [id, v] of Object.entries(b)) for (const [ch, x] of Object.entries(v)) if (typeof x === 'number') assert.ok(Math.abs(after[id][ch] - x) < 1e-9, `${id}.${ch}`);
});

test('hooks: nothing holding the base, heldLegs changes nothing', () => {
  const legs = { foreN: { paw: [1, 2], a3: 0.1, roll: 0 } };
  const S = { qxforeN: 9, qyforeN: 9 };
  assert.deepEqual(heldLegs(structuredClone(legs), S, { r2ctrlW: 0 }, false), legs);
  assert.deepEqual(heldLegs(structuredClone(legs), S, {}, false), legs);
  assert.deepEqual(heldLegs(structuredClone(legs), S, { r2ctrlW: 1 }, true), legs);
});

test('small animals and birds: a moved foot box moves the drawn foot with it', () => {
  for (const k of ['bunny', 'squirrel', 'songbird', 'owl']) {
    const C = ctrlOf(k);
    const leg = Object.keys(C.solved().bones.legs).find((n) => n.endsWith('N'));
    const m0 = mob(k);
    m0.r2ctrl = true;
    const before = drawnPaws(m0, 30, { ch: C.channels() })[leg];
    const P = C.values[`paw${leg}`];
    C.set(`paw${leg}`, { x: P.x + 2, y: P.y - 3 });
    const m1 = mob(k);
    m1.r2ctrl = true;
    const after = drawnPaws(m1, 30, { ch: C.channels() })[leg];
    const d = Math.hypot(after[0] - before[0] - 2, after[1] - before[1] + 3);
    assert.ok(d < 0.8, `${k} ${leg}: moved ${(after[0] - before[0]).toFixed(2)}, ${(after[1] - before[1]).toFixed(2)}`);
  }
});
