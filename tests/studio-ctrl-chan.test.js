// Tengu Studio's slider control rig (tools/studio/core/ctrlchan.js) on the curvy bases (fish, whale, seahorse,
// octopus, jellyfish, starfish, mermaid, merkid, snail, tortoise, sea turtle, root, mushroom, sprout, bee,
// caterpillar):
//   fits      each gets the slider rig (and the bases with a rig of their own keep it)
//   ranges    every slider's range holds its rest and runs over what the creature does itself
//   keys      a slider keyed and baked plays its channel in the game exactly
import test from 'node:test';
import assert from 'node:assert/strict';
import { installFakeScreen } from './support/fake-screen.js';

installFakeScreen();
const { ARTS, drawMonster } = await import('../src/render/monsters.js');
const { setHd, gfx } = await import('../src/render/pixel.js');
const { BLANK_ARTS, BLANK_DEFS } = await import('../src/render/mobs/blankrigs.js');
const { makeCtrl, rigTypeFor } = await import('../tools/studio/core/ctrl.js');
const { newCtlMove, keyPose, withBake } = await import('../tools/studio/core/ctrlkeys.js');
Object.assign(ARTS, BLANK_ARTS);
gfx.noBudget = true;
setHd(true, 1);

const KINDS = ['octopus', 'jellyfish', 'starfish', 'roundfish', 'seahorse', 'whale', 'snail', 'tortoise', 'seaturtle', 'root', 'mushroom', 'sprout', 'bee', 'caterpillar', 'mermaid', 'merkid'];
const ctrlOf = (kind) => {
  const art = BLANK_ARTS[`blank_${kind}`];
  return makeCtrl(rigTypeFor(art.r2), { info: art.r2, spec: art.rig.spec });
};

test('fits: the curvy bases get the slider rig; the others keep theirs', () => {
  for (const k of KINDS) assert.equal(rigTypeFor(BLANK_ARTS[`blank_${k}`].r2)?.id, 'chan', k);
  assert.equal(rigTypeFor(BLANK_ARTS.blank_ladybug.r2).id, 'many');
  assert.equal(rigTypeFor(BLANK_ARTS.blank_dog.r2).id, 'quad');
});

test('ranges: each slider holds its rest, low below high', () => {
  for (const k of KINDS) {
    const C = ctrlOf(k);
    for (const d of C.defs) for (const [c, , lo, hi, , def] of d.attrs ?? []) {
      assert.ok(lo < hi, `${k} ${c}`);
      assert.ok(def >= lo - 1e-9 && def <= hi + 1e-9, `${k} ${c}: ${def} in ${lo}..${hi}`);
    }
    for (const v of Object.values(C.channels())) assert.ok(Number.isFinite(v), k);
  }
});

test('keys: a slider keyed and baked plays in the game', () => {
  for (const k of ['octopus', 'mermaid', 'snail']) {
    const C = ctrlOf(k);
    const [c, , lo, hi] = C.byId.shape.attrs[0];
    const mv = newCtlMove(C, { len: 1 });
    const want = lo + (hi - lo) * 0.8;
    C.set('shape', { [c]: want });
    keyPose(C, mv, 1, C.values, ['shape']);
    const m = { def: BLANK_DEFS[k], x: 0, y: 0, hp: 100, dir: 1, heading: 1, state: 'idle', flash: 0, stagger: 0, phase: 0, age: 9, dying: 0, uid: 0, aggroUntil: 0, attackAt: -99, gloatAt: -99, windup: 0, odo: 0 };
    m.dataMove = { name: 'test', at: 100, data: withBake(C, mv) };
    let S = null;
    globalThis.__tenguRig = new WeakMap([[m, { seen: (info) => (S = info.S) }]]);
    const g = globalThis.document.createElement('canvas').getContext('2d');
    for (let i = 0; i <= 60; i++) drawMonster(g, m, 0, 0, 100 + i / 60, 100 + i / 60);
    assert.ok(Math.abs(S[c] - want) < Math.max(0.02, (hi - lo) * 0.01), `${k} ${c}: ${S[c]} vs ${want}`);
  }
});
