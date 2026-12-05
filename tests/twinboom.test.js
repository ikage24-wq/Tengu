// Twin Boomerang, the Thief's third hotbar skill (2026-12-05, the player's pick: both daggers flung
// spinning out, cut through, curve back). world/twinboom.js, data/twinboom.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCharacter, gainExp, advanceJob } from '../src/core/character.js';
import { makeEquip } from '../src/core/items.js';
import { createWorld, updateWorld, loadMap } from '../src/world/world.js';
import { spawnMob } from '../src/world/mobs.js';
import { TWIN } from '../src/data/twinboom.js';
import { cooldownLeft, castBlocker } from '../src/world/combat.js';
import { twinAway } from '../src/world/twinboom.js';
import { moveAt } from '../src/render/moves.js';
import { SKILL_ART } from '../src/render/icons/skills.js';

const DT = 1 / 60;
const keys = (held, pressed = []) => ({ held: new Set([...held, ...pressed]), pressed: new Set(pressed), locked: false });
const idle = keys([]);
function arena(mobs = [], x0 = 600) {
  const c = createCharacter('M', {});
  gainExp(c, 4e6);
  advanceJob(c, 'moonmoth');
  c.equipment.weapon = makeEquip('dagger_0', {});
  c.skills.twinboomerang = 1;
  c.hotkeys.KeyQ = { skill: 'twinboomerang' };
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
  for (let i = 0; i < 10; i++) updateWorld(w, DT, idle);
  return w;
}

test('both daggers fly out on two loops, cut every one of them going and coming, and are caught', () => {
  const w = arena([690, 760]);
  updateWorld(w, DT, keys([], ['KeyQ']));
  assert.equal(w.pose?.kind, 'tfboom');
  assert.ok(cooldownLeft(w, 'twinboomerang') > 0, 'an attack: it has a cooldown');
  const marks = new Map();
  let away = 0;
  let high = 0;
  let low = 0;
  let caught = false;
  for (let i = 0; i < Math.round((TWIN.release + TWIN.flight) * 60) + 6; i++) {
    updateWorld(w, DT, idle);
    for (const f of w.fx) if (f.kind === 'tfhit' && f.mob) (marks.get(f.mob) ?? marks.set(f.mob, new Set()).get(f.mob)).add(f);
    if (twinAway(w)) {
      away++;
      assert.equal(castBlocker(w, 'twinboomerang'), 'busy', 'nothing to attack with till they are back');
      const [a, b] = w.twin.blades;
      high = Math.max(high, b.y - a.y);
      low = Math.max(low, a.y - b.y);
    }
    if (w.pose?.kind === 'tfcatch') caught = true;
  }
  assert.ok(away > TWIN.flight * 60 - 4, `out for the whole flight (${away})`);
  assert.ok(high > 40 && low > 40, `one high, one low, swapping on the way home (${Math.round(high)}, ${Math.round(low)})`);
  for (const m of w.mobs) assert.ok((marks.get(m)?.size ?? 0) >= 3, `each one cut going and coming (${marks.get(m)?.size})`);
  assert.ok(caught, 'caught with a twirl');
  assert.ok(!w.twin, 'back in her hands');
});

test('free to run while they are out: they come home to wherever she is', () => {
  const w = arena([]);
  updateWorld(w, DT, keys([], ['KeyQ']));
  for (let i = 0; i < Math.round(TWIN.free * 60) + 2; i++) updateWorld(w, DT, idle);
  const run = keys(['ArrowLeft']);
  let last = null;
  for (let i = 0; i < 90 && w.twin; i++) {
    updateWorld(w, DT, run);
    if (w.twin?.away) last = w.twin.blades.map((b) => [b.x, b.y]);
  }
  assert.ok(w.body.x < 560, `she ran off (${Math.round(w.body.x)})`);
  assert.ok(!w.twin, 'they came back');
  for (const [x] of last) assert.ok(Math.abs(x - w.body.x) < 30, `caught where she is (${Math.round(x)} vs ${Math.round(w.body.x)})`);
});

test('it is drawn: her throw, her catch, and its icon', () => {
  for (const kind of ['tfboom', 'tfcatch']) for (const p of [0, 0.1, 0.5, 0.8, 1]) assert.ok(Number.isFinite(moveAt(kind, p, 0.5).weapon), kind);
  assert.ok(Array.isArray(SKILL_ART.twinboomerang()), 'has its icon');
});
