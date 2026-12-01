// Tengu Studio's hoof boxes on the taurs (tools/studio/core/ctrlbiped.js withHooves; render/mobs/blankrigs.js and
// rig2/smallrig.js heldFoot on the horse legs):
//   only      the centaur and the deertaur get four hoof boxes; the other two-legged bases none
//   hooves    a hoof box moved: the held base draws that hoof moved with it
//   mirror    mirroring twice gives the pose back
import test from 'node:test';
import assert from 'node:assert/strict';
import { installFakeScreen } from './support/fake-screen.js';

installFakeScreen();
const { ARTS, drawMonster } = await import('../src/render/monsters.js');
const { setHd, gfx } = await import('../src/render/pixel.js');
const { BLANK_ARTS, BLANK_DEFS } = await import('../src/render/mobs/blankrigs.js');
const { makeCtrl, rigTypeFor } = await import('../tools/studio/core/ctrl.js');
Object.assign(ARTS, BLANK_ARTS);
gfx.noBudget = true;
setHd(true, 1);

const ctrlOf = (kind) => {
  const art = BLANK_ARTS[`blank_${kind}`];
  return makeCtrl(rigTypeFor(art.r2), { info: art.r2, spec: art.rig.spec });
};
const hoovesOf = (C) => C.defs.filter((d) => d.id.startsWith('hoof')).map((d) => d.id);

test('only: the taurs get four hoof boxes', () => {
  for (const k of ['centaur', 'deertaur']) assert.equal(hoovesOf(ctrlOf(k)).length, 4, k);
  for (const k of ['maiden', 'kid', 'serpent']) assert.equal(hoovesOf(ctrlOf(k)).length, 0, k);
});

test('hooves: a moved hoof box moves the drawn hoof with it', () => {
  for (const kind of ['centaur', 'deertaur']) {
    const C = ctrlOf(kind);
    const g = globalThis.document.createElement('canvas').getContext('2d');
    const draw = (ch) => {
      const m = { def: BLANK_DEFS[kind], x: 0, y: 0, hp: 100, dir: 1, heading: 1, state: 'idle', flash: 0, stagger: 0, phase: 0, age: 9, dying: 0, uid: 0, aggroUntil: 0, attackAt: -99, gloatAt: -99, windup: 0, odo: 0, r2ctrl: true };
      let seen = null;
      globalThis.__tenguRig = new WeakMap([[m, { exact: () => ch, seen: (i) => (seen = i.a.blHorse) }]]);
      for (let i = 0; i < 40; i++) drawMonster(g, m, 0, 0, 100 + i / 60, 100 + i / 60);
      return seen.legs.foreN.P;
    };
    const before = draw(C.channels());
    const h = C.values.hoofforeN;
    C.set('hoofforeN', { x: h.x + 3, y: h.y - 5 });
    const after = draw(C.channels());
    assert.ok(Math.hypot(after[0] - before[0] - 3, after[1] - before[1] + 5) < 0.4, `${kind}: ${after[0] - before[0]}, ${after[1] - before[1]}`);
  }
});

test('mirror: twice gives the pose back', () => {
  const C = ctrlOf('centaur');
  const h = C.values.hoofhindN;
  C.set('hoofhindN', { x: h.x - 2, y: h.y - 3 });
  const before = JSON.stringify(Object.fromEntries(hoovesOf(C).map((id) => [id, C.values[id]])));
  C.mirror('swap');
  C.mirror('swap');
  assert.equal(JSON.stringify(Object.fromEntries(hoovesOf(C).map((id) => [id, C.values[id]]))), before);
});
