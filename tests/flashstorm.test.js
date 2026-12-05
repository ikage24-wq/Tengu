// Flash Storm, the Thief's second hotbar skill (2026-12-05, the player's pick: she vanishes, a storm
// of cuts flashes in from every side, she comes back in the middle sliding her daggers home).
// world/flashstorm.js, data/flashstorm.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCharacter, gainExp, advanceJob } from '../src/core/character.js';
import { makeEquip } from '../src/core/items.js';
import { createWorld, updateWorld, loadMap } from '../src/world/world.js';
import { spawnMob } from '../src/world/mobs.js';
import { FLASH } from '../src/data/flashstorm.js';
import { cooldownLeft } from '../src/world/combat.js';
import { moveAt } from '../src/render/moves.js';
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
  advanceJob(c, 'moonmoth');
  c.equipment.weapon = makeEquip('dagger_0', {});
  c.skills.flashstorm = 1;
  c.hotkeys.KeyQ = { skill: 'flashstorm' };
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

test('she vanishes, shadows cut every one of them from both sides, she comes back in the middle, and the click cuts them all', () => {
  const w = arena([680, 740, 800]);
  tap(w);
  assert.equal(w.pose?.kind, 'tfstorm');
  assert.ok(cooldownLeft(w, 'flashstorm') > 0, 'an attack: it has a cooldown');
  const marks = new Set();
  const shadows = new Set();
  let hidden = 0;
  for (let i = 0; i < Math.round(FLASH.dur * 60) + 4; i++) {
    updateWorld(w, DT, idle);
    for (const f of w.fx) if (f.kind === 'tfhit' || f.kind === 'tfhitbig') marks.add(f);
    for (const sh of w.shadows ?? []) shadows.add(sh);
    if (w.vanish && w.now > w.vanish.since && w.now < w.vanish.until) {
      hidden++;
      assert.ok(w.invuln > 0, 'untouchable while she is gone');
    }
  }
  assert.ok(hidden > (FLASH.appear - FLASH.vanish) * 60 - 4, 'gone through the storm');
  assert.equal(shadows.size, FLASH.cuts, 'a shadow for every cut');
  const sides = new Set([...shadows].map((sh) => sh.facing));
  assert.equal(sides.size, 2, 'from both sides');
  const hits = new Map();
  for (const f of marks) hits.set(f.mob, (hits.get(f.mob) ?? 0) + 1);
  for (const m of w.mobs) assert.ok(hits.get(m) >= 3, `each one cut through the storm and on the click (${hits.get(m)})`);
  assert.equal([...marks].filter((f) => f.kind === 'tfhitbig').length, 3, 'the click cuts all three');
  assert.ok(Math.abs(w.body.x - 740) < 30, `back in the middle of them (${Math.round(w.body.x)})`);
});

test('with nobody there she comes back a little ahead', () => {
  const w = arena([]);
  tap(w);
  run(w, FLASH.dur + 0.1);
  assert.ok(Math.abs(w.body.x - (600 + FLASH.ahead)) < 4, `a little ahead (${Math.round(w.body.x)})`);
  assert.ok(w.body.onGround);
});

test('it is drawn: her move, and its icon', () => {
  for (const p of [0, 0.1, 0.5, 0.8, 1]) assert.ok(Number.isFinite(moveAt('tfstorm', p, FLASH.dur).weapon));
  assert.ok(Array.isArray(SKILL_ART.flashstorm()), 'has its icon');
});
