// Whirl Dance, the Thief's fifth hotbar skill (2026-12-05, the player's pick, then "whirl dance is a
// hold down skill": spinning on the spot throwing daggers all round, a ring at release; the daggers
// track monsters and bosses).
// world/whirldance.js, data/whirldance.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCharacter, gainExp, advanceJob } from '../src/core/character.js';
import { makeEquip } from '../src/core/items.js';
import { createWorld, updateWorld, loadMap } from '../src/world/world.js';
import { spawnMob } from '../src/world/mobs.js';
import { WDANCE } from '../src/data/whirldance.js';
import { cooldownLeft } from '../src/world/combat.js';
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
  c.skills.whirldance = 1;
  c.hotkeys.KeyQ = { skill: 'whirldance' };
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

test('held, she spins on the spot throwing daggers all round her; let go, a ring of them hits everything round her', () => {
  const w = arena([480, 700, 740]);
  updateWorld(w, DT, keys(['KeyQ'], ['KeyQ']));
  assert.equal(w.pose?.kind, 'tfwhirl');
  assert.ok(cooldownLeft(w, 'whirldance') > 0, 'an attack: it has a cooldown');
  const hold = keys(['KeyQ']);
  const marks = new Map();
  const ups = new Set();
  const count = () => {
    for (const f of w.fx) if ((f.kind === 'tfhit' || f.kind === 'tfhitbig') && f.mob) (marks.get(f.mob) ?? marks.set(f.mob, new Set()).get(f.mob)).add(f);
    for (const k of w.wdance?.knives ?? []) if (k.vy < -100) ups.add(k);
  };
  for (let i = 0; i < 90; i++) {
    updateWorld(w, DT, hold);
    count();
  }
  assert.equal(w.pose?.kind, 'tfwhirl', 'still spinning while held');
  assert.ok(Math.abs(w.body.x - 600) < 2, `on the spot (${Math.round(w.body.x)})`);
  assert.ok(ups.size > 3, 'some thrown up on the slant');
  let flung = 0;
  for (let i = 0; i < Math.round((WDANCE.fin + WDANCE.end) * 60) + 30; i++) {
    updateWorld(w, DT, idle);
    count();
    flung = Math.max(flung, ...w.mobs.map((m) => m.air ?? 0));
  }
  for (const m of w.mobs) assert.ok((marks.get(m)?.size ?? 0) >= 3, `cut over and over, either side of her (${m.x < 600 ? 'behind' : 'ahead'}: ${marks.get(m)?.size})`);
  for (const m of w.mobs) assert.ok([...(marks.get(m) ?? [])].some((f) => f.kind === 'tfhitbig'), 'the ring reaches every one');
  // (2026-12-12, the player: monsters only flinch, never knocked up. world/mobs.js onlyFlinches.)
  assert.equal(flung, 0, `on their feet (${Math.round(flung)})`);
  assert.ok(!w.wdance, 'over, every dagger gone');
});

test('the daggers track monsters and bosses: out of straight reach, on either side, they curve in', () => {
  const w = arena([330]);
  const boss = spawnMob(w.map, { mob: 'boarlet', x: 830, y: w.map.groundY });
  boss.def = { ...boss.def, hp: 1e9, eva: 0, aggro: false, speed: 0, boss: true, h: 30 };
  boss.hp = 1e9;
  w.mobs.push(boss);
  updateWorld(w, DT, keys(['KeyQ'], ['KeyQ']));
  const marks = new Map();
  let turned = 0;
  let stops = 0;
  for (let i = 0; i < 200 && w.wdance; i++) {
    updateWorld(w, DT, i < 80 ? keys(['KeyQ']) : idle);
    for (const f of w.fx) if ((f.kind === 'tfhit' || f.kind === 'tfhitbig') && f.mob) (marks.get(f.mob) ?? marks.set(f.mob, new Set()).get(f.mob)).add(f);
    for (const k of w.wdance?.knives ?? []) if (k.target && Math.sign(k.ux) !== k.side) turned++;
    if (w.hitstop > 0) stops++;
  }
  assert.equal(stops, 0, 'the daggers never stop the game (a freeze on each reads as lag)');
  for (const m of w.mobs) assert.ok((marks.get(m)?.size ?? 0) >= 4, `tracked down (${m.def.boss ? 'the boss, far ahead' : 'the one behind, far off'}: ${marks.get(m)?.size ?? 0})`);
  assert.ok(turned > 0, 'some curve right round to get there');
});

test('with nothing near, they fly straight out and fade', () => {
  const w = arena([]);
  updateWorld(w, DT, keys(['KeyQ'], ['KeyQ']));
  let far = 0;
  for (let i = 0; i < 120 && w.wdance; i++) {
    updateWorld(w, DT, idle);
    for (const k of w.wdance?.knives ?? []) far = Math.max(far, k.gone);
  }
  assert.ok(far <= 182, `no further than plain reach (${Math.round(far)})`);
});

test('a tap is a short dance; never longer than the most', () => {
  const w = arena([]);
  updateWorld(w, DT, keys(['KeyQ'], ['KeyQ']));
  let n = 0;
  while (w.wdance && n < 600) {
    updateWorld(w, DT, idle);
    n++;
  }
  assert.ok(n / 60 < WDANCE.rise + WDANCE.tap + WDANCE.fin + WDANCE.end + 0.1, `short (${(n / 60).toFixed(2)}s)`);
  const v = arena([]);
  updateWorld(v, DT, keys(['KeyQ'], ['KeyQ']));
  n = 0;
  while (v.wdance && n < 900) {
    updateWorld(v, DT, keys(['KeyQ']));
    n++;
  }
  assert.ok(n / 60 < WDANCE.most + WDANCE.fin + WDANCE.end + 0.2, `ends on its own (${(n / 60).toFixed(2)}s)`);
});

test('it is drawn, and has its icon', () => {
  for (const p of [0, 0.1, 0.3, 0.5, 0.7, 0.85, 1]) assert.ok(Number.isFinite(moveAt('tfwhirl', p, 2).weapon));
  assert.ok(Array.isArray(SKILL_ART.whirldance()), 'has its icon');
});
