// Phantom Rush, the Thief's first hotbar skill (2026-12-05, the player's pick: zig-zags back and
// forth through the group, cutting on every pass). world/phantom.js, data/phantom.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCharacter, gainExp, advanceJob } from '../src/core/character.js';
import { makeEquip } from '../src/core/items.js';
import { createWorld, updateWorld, loadMap } from '../src/world/world.js';
import { spawnMob } from '../src/world/mobs.js';
import { PHANTOM, PHANTOM_DUR, PHANTOM_RUN } from '../src/data/phantom.js';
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
  c.skills.phantomrush = 1;
  c.hotkeys.KeyQ = { skill: 'phantomrush' };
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

test('she zips through them, back, and through again, cutting each on every pass, and ends past them', () => {
  const w = arena([680, 740, 800]);
  const marks = new Set();
  tap(w);
  assert.equal(w.pose?.kind, 'tfphantom');
  assert.ok(cooldownLeft(w, 'phantomrush') > 0, 'an attack: it has a cooldown');
  assert.ok(w.invuln >= PHANTOM_RUN, 'untouchable while she runs');
  const xs = [];
  for (let i = 0; i < Math.round(PHANTOM_DUR * 60) + 4; i++) {
    updateWorld(w, DT, idle);
    for (const f of w.fx) if (f.kind === 'tfhit' || f.kind === 'tfhitbig') marks.add(f);
    xs.push(w.body.x);
  }
  // (Each cut leaves her mark on the one it cut.)
  const hits = new Map();
  for (const f of marks) hits.set(f.mob, (hits.get(f.mob) ?? 0) + 1);
  for (const m of w.mobs) assert.equal(hits.get(m), PHANTOM.passes, `each one cut once a pass (${hits.get(m)})`);
  assert.ok(Math.max(...xs) > 800 + PHANTOM.past - 4, 'out past the far one');
  assert.ok(Math.min(...xs.slice(10)) < 680, 'back past the near one');
  assert.ok(w.body.x > 800, `ends past them (${Math.round(w.body.x)})`);
  assert.ok(w.body.onGround, 'on her feet');
});

test('with nobody there she still zips out and back and out again; never off a ledge', () => {
  const w = arena([]);
  tap(w);
  run(w, PHANTOM_DUR + 0.1);
  assert.ok(Math.abs(w.body.x - (600 + PHANTOM.span)) < 4, `ends a pass's length ahead (${Math.round(w.body.x)})`);
  assert.ok(w.body.onGround);
});

test('it is drawn: her move, and its icon', () => {
  for (const p of [0, 0.2, 0.5, 0.8, 1]) assert.ok(Number.isFinite(moveAt('tfphantom', p, PHANTOM_DUR).weapon));
  assert.ok(Array.isArray(SKILL_ART.phantomrush()), 'has its icon');
});
