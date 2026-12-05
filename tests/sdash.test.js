// Shadow Dash, the Thief's fourth hotbar skill (2026-12-05, the player's pick: an 8-way dash, in the
// air too, after-images, no damage, no cooldown). world/sdash.js, data/sdash.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCharacter, gainExp, advanceJob } from '../src/core/character.js';
import { makeEquip } from '../src/core/items.js';
import { createWorld, updateWorld, loadMap } from '../src/world/world.js';
import { spawnMob } from '../src/world/mobs.js';
import { SDASH } from '../src/data/sdash.js';
import { cooldownLeft } from '../src/world/combat.js';
import { moveAt } from '../src/render/moves.js';
import { SKILL_ART } from '../src/render/icons/skills.js';

const DT = 1 / 60;
const keys = (held, pressed = []) => ({ held: new Set([...held, ...pressed]), pressed: new Set(pressed), locked: false });
const idle = keys([]);
const run = (w, n, input = idle) => {
  for (let i = 0; i < n; i++) updateWorld(w, DT, input);
};
function arena(mobs = [], x0 = 600) {
  const c = createCharacter('M', {});
  gainExp(c, 4e6);
  advanceJob(c, 'moonmoth');
  c.equipment.weapon = makeEquip('dagger_0', {});
  c.skills.shadowdash = 1;
  c.hotkeys.KeyQ = { skill: 'shadowdash' };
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
  run(w, 10);
  return w;
}

test('ahead along the floor: a quick zip through them without touching them, after-images, a skid, no cooldown', () => {
  const w = arena([680]);
  updateWorld(w, DT, keys([], ['KeyQ']));
  assert.equal(w.pose?.kind, 'tfsdash');
  assert.equal(cooldownLeft(w, 'shadowdash'), 0, 'no cooldown');
  const shadows = new Set();
  let safe = 0;
  for (let i = 0; i < Math.round(SDASH.dur * 60); i++) {
    updateWorld(w, DT, idle);
    for (const sh of w.shadows ?? []) shadows.add(sh);
    if (w.invuln > 0) safe++;
  }
  assert.ok(w.body.x > 600 + SDASH.side - 5, `a good way ahead (${Math.round(w.body.x)})`);
  assert.equal(shadows.size, SDASH.images, 'a row of after-images');
  assert.ok(safe >= 6, 'untouchable for a moment');
  assert.equal(w.mobs[0].hp, 1e9, 'no damage');
  assert.ok(w.body.onGround);
  // (Straight off again.)
  updateWorld(w, DT, keys([], ['KeyQ']));
  assert.equal(w.pose?.kind, 'tfsdash', 'as often as she likes');
});

test('up and ahead: out in the air with a flip, then she falls', () => {
  const w = arena([]);
  updateWorld(w, DT, keys(['ArrowUp', 'ArrowRight'], ['KeyQ']));
  assert.equal(w.pose?.kind, 'tfsdashair');
  run(w, Math.round((SDASH.go + SDASH.zip) * 60) + 1, keys(['ArrowUp']));
  assert.ok(w.body.y < w.map.groundY - 60, `up in the air (${Math.round(w.map.groundY - w.body.y)})`);
  assert.ok(w.body.x > 680, `and ahead (${Math.round(w.body.x)})`);
  run(w, 120);
  assert.ok(w.body.onGround, 'falls back down');
});

test('down from the air: straight down onto the floor with a stomp', () => {
  const w = arena([]);
  Object.assign(w.body, { y: w.map.groundY - 100, onGround: false, vy: 0 });
  updateWorld(w, DT, keys(['ArrowDown'], ['KeyQ']));
  assert.equal(w.pose?.kind, 'tfsdashdown');
  run(w, Math.round((SDASH.go + SDASH.zip) * 60) + 1);
  assert.ok(w.body.onGround && Math.abs(w.body.y - w.map.groundY) < 1, 'on the floor');
});

test('it is drawn: all three endings, and its icon', () => {
  for (const kind of ['tfsdash', 'tfsdashair', 'tfsdashdown']) for (const p of [0, 0.1, 0.4, 0.7, 1]) assert.ok(Number.isFinite(moveAt(kind, p, SDASH.dur).weapon), kind);
  assert.ok(Array.isArray(SKILL_ART.shadowdash()), 'has its icon');
});
