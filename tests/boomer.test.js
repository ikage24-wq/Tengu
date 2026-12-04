// Sword Boomerang, the Warrior's ranged attack (2026-12-04, the player: "Need a ranged attack";
// picked: through everything, free to run while it's out, a cool catch that sometimes bonks her).
// world/boomer.js, data/boomer.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCharacter, gainExp, advanceJob } from '../src/core/character.js';
import { makeEquip } from '../src/core/items.js';
import { createWorld, updateWorld, loadMap } from '../src/world/world.js';
import { spawnMob } from '../src/world/mobs.js';
import { BOOMER } from '../src/data/boomer.js';
import { cooldownLeft, cast as castSkill } from '../src/world/combat.js';
import { moveAt } from '../src/render/moves.js';

const DT = 1 / 60;
const keys = (held, pressed = []) => ({ held: new Set([...held, ...pressed]), pressed: new Set(pressed), locked: false });
const idle = keys([]);
const run = (w, seconds, input = idle) => {
  for (let i = 0; i < Math.round(seconds * 60); i++) updateWorld(w, DT, input);
};
function arena(mobs = []) {
  const c = createCharacter('W', {});
  gainExp(c, 4e6);
  advanceJob(c, 'warrior');
  c.equipment.weapon = makeEquip('sword_0', {});
  c.skills.swordboomerang = 1;
  c.hotkeys.KeyQ = { skill: 'swordboomerang' };
  const w = createWorld(c);
  loadMap(w, 'woods', 'west');
  w.god = true;
  w.spawner.slots = [];
  w.mobs = [];
  w.map.springs = [];
  for (const x of mobs) {
    const m = spawnMob(w.map, { mob: 'boarlet', x, y: w.map.groundY });
    m.def = { ...m.def, hp: 1e9, eva: 0, aggro: false, speed: 0 };
    m.hp = 1e9;
    w.mobs.push(m);
  }
  Object.assign(w.body, { x: 600, y: w.map.groundY, facing: 1, onGround: true });
  c.mp = 999;
  run(w, 10 / 60);
  return w;
}
const cast = (w) => updateWorld(w, DT, keys([], ['KeyQ']));

test('thrown: it flies out ahead of her, turns and comes back into her hand; the cooldown starts', () => {
  const w = arena([]);
  cast(w);
  assert.ok(cooldownLeft(w, 'swordboomerang') > 0, 'cooldown started');
  run(w, BOOMER.release + 0.05);
  assert.ok(w.boomer?.away, 'out of her hand');
  run(w, BOOMER.out - 0.05);
  const far = w.boomer.x - w.body.x;
  assert.ok(far > 200, `well out ahead (${Math.round(far)} px)`);
  run(w, 1.6);
  assert.equal(w.boomer, null, 'caught');
  assert.ok(['wrcatch', 'wrcatchbonk', undefined].includes(w.pose?.kind));
});

test('it cuts every monster in its path, once going out and once coming back', () => {
  const w = arena([660, 720, 790]);
  const hp0 = w.mobs.map((m) => m.hp);
  cast(w);
  run(w, BOOMER.release + BOOMER.out * 0.8);
  const hp1 = w.mobs.map((m) => m.hp);
  assert.ok(w.mobs.every((m, i) => hp1[i] < hp0[i]), 'all three cut on the way out');
  run(w, 2);
  assert.ok(w.mobs.every((m, i) => m.hp < hp1[i]), 'and again on the way back');
});

test('she can run while it is out, and it comes back to wherever she is; no swinging till then', () => {
  const w = arena([]);
  cast(w);
  run(w, BOOMER.free + 0.05);
  const x0 = w.body.x;
  run(w, 0.4, keys(['ArrowLeft']));
  assert.ok(w.body.x < x0 - 40, `ran off (${Math.round(x0 - w.body.x)} px)`);
  assert.ok(w.boomer?.away);
  assert.equal(castSkill(w, null).ok, false, 'no basic attack with the sword away');
  let caughtAt = null;
  for (let i = 0; i < 200 && !caughtAt; i++) {
    updateWorld(w, DT, keys(['ArrowLeft']));
    if (!w.boomer) caughtAt = w.body.x;
  }
  assert.ok(caughtAt != null, 'caught on the run');
  assert.ok(caughtAt < x0 - 100, 'where she had got to');
});

test('the catch: now and then a bonk on the head, never stuck in it once she walks', () => {
  const kinds = new Set();
  const real = Math.random;
  try {
    for (const r of [0.05, 0.9]) {
      Math.random = () => r;
      const w = arena([]);
      cast(w);
      let k = null;
      for (let i = 0; i < 300 && !k; i++) {
        updateWorld(w, DT, idle);
        if (w.pose?.kind === 'wrcatch' || w.pose?.kind === 'wrcatchbonk') k = w.pose.kind;
      }
      kinds.add(k);
      updateWorld(w, DT, keys(['ArrowRight']));
      assert.equal(w.pose, null, 'walked straight out of it');
    }
  } finally {
    Math.random = real;
  }
  assert.deepEqual([...kinds].sort(), ['wrcatch', 'wrcatchbonk']);
});

test('the drawing: every frame finite', () => {
  for (const [k, d] of [['wrthrow', BOOMER.dur], ['wrcatch', BOOMER.catchDur], ['wrcatchbonk', BOOMER.bonkDur]]) {
    for (let f = 0; f <= d * 60; f++) {
      const mv = moveAt(k, f / 60 / d, d);
      for (const v of [mv.weapon, mv.arm, mv.tilt, mv.lift, mv.lunge, mv.squash]) assert.ok(Number.isFinite(v), `${k} frame ${f}`);
    }
  }
});
