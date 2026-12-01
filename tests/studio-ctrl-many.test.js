// Tengu Studio's many-legged control rig (tools/studio/core/ctrlmany.js) on the spider, crab, ladybug, scorpion,
// arachne and scorptaur bases (render/rig2/legs.js heldRel, manyCtrlInfo):
//   fits      every many-legged base gets the many-legged rig
//   feet      a foot box nudged: the held base draws that foot moved by the nudge (a leg within its reach)
//   keys      a move keyed on the controls and baked plays the nudge in the game
//   mirror    mirroring twice gives the pose back
//   hooks     nothing holds the base: heldRel changes nothing
import test from 'node:test';
import assert from 'node:assert/strict';
import { installFakeScreen } from './support/fake-screen.js';

installFakeScreen();
const { ARTS, drawMonster } = await import('../src/render/monsters.js');
const { setHd, gfx } = await import('../src/render/pixel.js');
const { BLANK_ARTS, BLANK_DEFS } = await import('../src/render/mobs/blankrigs.js');
const { heldRel } = await import('../src/render/rig2/legs.js');
const { makeCtrl, rigTypeFor } = await import('../tools/studio/core/ctrl.js');
const { newCtlMove, keyPose, withBake } = await import('../tools/studio/core/ctrlkeys.js');
Object.assign(ARTS, BLANK_ARTS);
gfx.noBudget = true;
setHd(true, 1);

const MANY = Object.keys(BLANK_ARTS).filter((id) => BLANK_ARTS[id].r2?.many).map((id) => id.slice(6));
const ctrlOf = (kind) => {
  const art = BLANK_ARTS[`blank_${kind}`];
  return makeCtrl(rigTypeFor(art.r2), { info: art.r2, spec: art.rig.spec });
};
const mob = (kind) => ({ def: BLANK_DEFS[kind], x: 0, y: 0, hp: 100, dir: 1, heading: 1, state: 'idle', flash: 0, stagger: 0, phase: 0, age: 9, dying: 0, uid: 0, aggroUntil: 0, attackAt: -99, gloatAt: -99, windup: 0, odo: 0 });
const g = globalThis.document.createElement('canvas').getContext('2d');
function drawnFeet(m, frames, { ch = null, t0 = 100 } = {}) {
  let seen = null;
  globalThis.__tenguRig = new WeakMap([[m, { exact: () => ch, seen: (info) => (seen = info.a.r2feet) }]]);
  for (let i = 0; i < frames; i++) drawMonster(g, m, 0, 0, t0 + i / 60, t0 + i / 60);
  return seen.map((f) => [...f.at]);
}
// (the last leg: a hind leg, well within its reach for a small nudge)
const lastOf = (C) => C.defs.filter((d) => d.layer === 'legs').length - 1;

test('fits: the many-legged bases get the many-legged rig', () => {
  assert.ok(MANY.length >= 14, `${MANY.length}`);
  for (const k of MANY) assert.equal(rigTypeFor(BLANK_ARTS[`blank_${k}`].r2).id, 'many', k);
});

test('feet: a nudged foot box moves the drawn foot by the nudge', () => {
  for (const k of ['orbweaver', 'crab', 'scorptaur', 'arachne', 'ladybug']) {
    const C = ctrlOf(k);
    const i = lastOf(C);
    const m0 = mob(k);
    m0.r2ctrl = true;
    const before = drawnFeet(m0, 30, { ch: C.channels() })[i];
    C.set(`foot${i}`, { x: 2, y: -3 });
    const m1 = mob(k);
    m1.r2ctrl = true;
    const after = drawnFeet(m1, 30, { ch: C.channels() })[i];
    const d = Math.hypot(after[0] - before[0] - 2, after[1] - before[1] + 3);
    assert.ok(d < 0.5, `${k}: moved ${(after[0] - before[0]).toFixed(2)}, ${(after[1] - before[1]).toFixed(2)}`);
  }
});

test('keys: a move keyed on the controls plays the nudge in the game', () => {
  const C = ctrlOf('orbweaver');
  const i = lastOf(C);
  const still = drawnFeet(mob('orbweaver'), 61, { t0: 100 })[i];
  const mv = newCtlMove(C, { len: 1 });
  C.set(`foot${i}`, { x: 2, y: -3 });
  keyPose(C, mv, 1, C.values, [`foot${i}`]);
  const m = mob('orbweaver');
  m.dataMove = { name: 'test', at: 100, data: withBake(C, mv) };
  const drawn = drawnFeet(m, 61, { t0: 100 })[i];
  assert.ok(drawn[1] < still[1] - 2, `lifted: ${drawn[1].toFixed(2)} vs ${still[1].toFixed(2)}`);
});

test('mirror: twice gives the pose back', () => {
  const C = ctrlOf('crab');
  C.set('foot0', { x: 3, y: -2 });
  C.set('foot5', { x: -1, y: -4 });
  const before = JSON.stringify(C.values);
  C.mirror('swap');
  C.mirror('swap');
  assert.equal(JSON.stringify(C.values), before);
});

test('hooks: nothing holding the base, heldRel changes nothing', () => {
  const rel = [1, 2, 3];
  const S = { qdx0: 5, qdy0: 5 };
  assert.equal(heldRel(rel, 0, S, { r2ctrlW: 0 }, false), rel);
  assert.equal(heldRel(rel, 0, S, {}, false), rel);
  assert.equal(heldRel(rel, 0, S, { r2ctrlW: 1 }, true), rel);
  assert.deepEqual(heldRel(rel, 0, S, { r2ctrlW: 1 }, false), [6, 2, 8]);
});
