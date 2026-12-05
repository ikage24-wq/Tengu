// Lightning Rod, the Mage's third hotbar skill (2026-12-05, the player picked it, then: it stays at
// the rod, chains to 3, planted with a thunk). world/rod.js, data/rod.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCharacter, gainExp, advanceJob } from '../src/core/character.js';
import { makeEquip } from '../src/core/items.js';
import { createWorld, updateWorld, loadMap } from '../src/world/world.js';
import { spawnMob } from '../src/world/mobs.js';
import { ROD } from '../src/data/rod.js';
import { cooldownLeft } from '../src/world/combat.js';
import { moveAt } from '../src/render/moves.js';
import { drawMageFx } from '../src/render/mage-fx.js';
import { SKILL_ART } from '../src/render/icons/skills.js';

const DT = 1 / 60;
const keys = (held, pressed = []) => ({ held: new Set([...held, ...pressed]), pressed: new Set(pressed), locked: false });
const idle = keys([]);
const run = (w, seconds, input = idle) => {
  for (let i = 0; i < Math.round(seconds * 60); i++) updateWorld(w, DT, input);
};
function arena(mobs = [], x0 = 600) {
  const c = createCharacter('M', {});
  gainExp(c, 4e6);
  advanceJob(c, 'tidemage');
  c.equipment.weapon = makeEquip('staff_0', {});
  c.skills.lightningrod = 1;
  c.hotkeys.KeyQ = { skill: 'lightningrod' };
  const w = createWorld(c);
  loadMap(w, 'woods', 'west');
  w.god = true;
  w.spawner.slots = [];
  w.mobs = [];
  w.map = { ...w.map, springs: [] };
  for (const x of mobs) {
    const m = spawnMob(w.map, { mob: 'boarlet', x, y: w.map.groundY });
    m.def = { ...m.def, hp: 1e9, eva: 0, aggro: false, speed: 0 };
    m.hp = 1e9;
    w.mobs.push(m);
  }
  Object.assign(w.body, { x: x0, y: w.map.groundY, facing: 1, onGround: true });
  c.mp = 999;
  run(w, 10 / 60);
  return w;
}
const tap = (w) => updateWorld(w, DT, keys([], ['KeyQ']));
function counting(w) {
  const was = w.mobs.map((m) => m.hp);
  const hits = w.mobs.map(() => 0);
  return {
    hits,
    step() {
      w.mobs.forEach((m, j) => {
        if (m.hp < was[j]) hits[j]++;
        was[j] = m.hp;
      });
    },
  };
}

test('THUNK: the rod springs up ahead of her, the cloud gathers, then it zaps the nearest and chains on to two more', () => {
  const rodX = 600 + ROD.ahead;
  const w = arena([rodX + 60, rodX + 120, rodX + 170, rodX + 240]);
  tap(w);
  assert.equal(w.pose?.kind, 'mgrod');
  assert.ok(cooldownLeft(w, 'lightningrod') > 0, 'cooldown started');
  run(w, ROD.plant + 0.02);
  const rod = w.fx.find((f) => f.kind === 'mgrod');
  assert.ok(rod, 'the rod and its cloud');
  assert.ok(Math.abs(rod.x - rodX) < 1, 'standing just ahead of her');
  const c = counting(w);
  for (let i = 0; i < Math.round((ROD.gather - 0.05) * 60); i++) {
    updateWorld(w, DT, idle);
    c.step();
  }
  assert.deepEqual(c.hits, [0, 0, 0, 0], 'nothing while the cloud gathers');
  for (let i = 0; i < 20; i++) {
    updateWorld(w, DT, idle);
    c.step();
  }
  assert.ok(c.hits[0] === 1 && c.hits[1] === 1 && c.hits[2] === 1, `the first and two jumps on (${c.hits})`);
  assert.equal(c.hits[3], 0, 'no more than three');
});

test('it keeps zapping for its life where it stands, while she walks away, then goes', () => {
  const w = arena([600 + ROD.ahead + 80]);
  tap(w);
  run(w, ROD.free + 0.02);
  const c = counting(w);
  for (let i = 0; i < 60; i++) {
    updateWorld(w, DT, keys(['ArrowLeft']));
    c.step();
  }
  assert.ok(w.body.x < 560, 'she walked off');
  for (let i = 0; i < Math.round(ROD.life * 60); i++) {
    updateWorld(w, DT, idle);
    c.step();
  }
  const n = Math.floor(ROD.life / ROD.every);
  assert.ok(c.hits[0] >= n - 1 && c.hits[0] <= n + 1, `zapped about every ${ROD.every} s (${c.hits[0]})`);
  assert.equal(w.rod, null, 'spent');
  run(w, 1);
  assert.ok(!w.fx.some((f) => f.kind === 'mgrod'), 'the rod and cloud gone');
});

test('nothing in reach: no zap; out of reach of the rod it leaves them be', () => {
  const w = arena([600 + ROD.ahead + 400]);
  tap(w);
  const c = counting(w);
  for (let i = 0; i < 180; i++) {
    updateWorld(w, DT, idle);
    c.step();
  }
  assert.equal(c.hits[0], 0);
  assert.equal(w.fx.find((f) => f.kind === 'mgrod')?.zaps.length, 0);
});

test('knocked out of it before the staff comes down, nothing is planted', () => {
  const w = arena([]);
  tap(w);
  run(w, 0.1);
  w.pose = null;
  run(w, 1);
  assert.ok(!w.fx.some((f) => f.kind === 'mgrod'));
  assert.equal(w.rod, null);
});

test('the pose draws every frame, staff up overhead then planted, and the effects and icon draw', () => {
  const d = ROD.dur;
  for (let f = 0; f <= d * 60; f++) {
    const mv = moveAt('mgrod', f / 60 / d, d);
    for (const v of [mv.weapon, mv.arm, mv.tilt, mv.lift, mv.lunge, mv.squash]) assert.ok(Number.isFinite(v), `frame ${f}`);
    assert.ok((mv.lift ?? 0) >= 0, `never sinks into the floor (frame ${f})`);
  }
  const at = (s) => moveAt('mgrod', s / d, d);
  assert.ok(at(ROD.lift).arm > 150, 'the staff up overhead');
  assert.ok(Math.abs(at(ROD.plant + 0.05).weapon) < 15 && at(ROD.plant + 0.05).sink, 'planted upright on its foot');
  assert.ok(at(ROD.lift).both > 0.9, 'both hands on it to swing it up');
  const ctx = new Proxy({}, { get: (t, k) => (/create.*Gradient/.test(k) ? () => ({ addColorStop() {} }) : () => {}), set: () => true });
  const f = { kind: 'mgrod', x: 0, y: 0, dir: 1, from: -34, fy: 0, dur: 7, seed: 0.3, zaps: [{ t: 1, pts: [[0, -30], [60, -15], [120, -15]], seed: 0.4 }] };
  for (let u = 0; u <= 7; u += 0.05) assert.equal(drawMageFx(ctx, { ...f, t: u }, 0, 0, u / 7), true);
  assert.ok(Array.isArray(SKILL_ART.lightningrod()), 'has its icon');
});
