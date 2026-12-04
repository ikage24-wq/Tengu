// Bull Rush, the Warrior's charge (2026-12-04, the player picked it, then: hold to keep going, the
// monsters pile up and get flung off at the end, a wall or a boss crashes them into it and bounces
// her back). world/rush.js, data/rush.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCharacter, gainExp, advanceJob } from '../src/core/character.js';
import { makeEquip } from '../src/core/items.js';
import { createWorld, updateWorld, loadMap } from '../src/world/world.js';
import { spawnMob } from '../src/world/mobs.js';
import { RUSH } from '../src/data/rush.js';
import { cooldownLeft } from '../src/world/combat.js';
import { moveAt } from '../src/render/moves.js';

const DT = 1 / 60;
const keys = (held, pressed = []) => ({ held: new Set([...held, ...pressed]), pressed: new Set(pressed), locked: false });
const idle = keys([]);
const run = (w, seconds, input = idle) => {
  for (let i = 0; i < Math.round(seconds * 60); i++) updateWorld(w, DT, input);
};
function arena(mobs = [], x0 = 600, opts = {}) {
  const c = createCharacter('W', {});
  gainExp(c, 4e6);
  advanceJob(c, 'warrior');
  c.equipment.weapon = makeEquip('sword_0', {});
  c.skills.bullrush = 1;
  c.hotkeys.KeyQ = { skill: 'bullrush' };
  const w = createWorld(c);
  loadMap(w, 'woods', 'west');
  w.god = true;
  w.spawner.slots = [];
  w.mobs = [];
  // (No bounce mushrooms in the way: charging over one launches her, as it should.)
  w.map.springs = [];
  for (const x of mobs) {
    const m = spawnMob(w.map, { mob: 'boarlet', x, y: w.map.groundY });
    m.def = { ...m.def, hp: 1e9, eva: 0, aggro: false, speed: 0, ...(opts.boss ? { boss: true, w: 80 } : null) };
    m.hp = 1e9;
    w.mobs.push(m);
  }
  Object.assign(w.body, { x: x0, y: w.map.groundY, facing: 1, onGround: true });
  c.mp = 999;
  run(w, 10 / 60);
  return w;
}
const tap = (w) => {
  updateWorld(w, DT, keys([], ['KeyQ']));
  for (let i = 0; i < 6; i++) updateWorld(w, DT, keys(['KeyQ']));
};

test('a tap: she scrapes the floor, charges a short way, skids and stops; the cooldown starts', () => {
  const w = arena([]);
  tap(w);
  assert.ok(w.rush, 'charging');
  assert.ok(cooldownLeft(w, 'bullrush') > 0, 'cooldown started');
  run(w, RUSH.wind - 0.05 - 7 / 60);
  assert.ok(Math.abs(w.body.x - 600) < 4, 'stays put scraping the floor');
  run(w, 1.4);
  const went = w.body.x - 600;
  assert.ok(went > 100 && went < 260, `a short charge (${Math.round(went)} px)`);
  assert.equal(w.rush, null, 'over');
});

test('held, she keeps charging (up to its most), much further than a tap', () => {
  const w = arena([], 300);
  updateWorld(w, DT, keys([], ['KeyQ']));
  run(w, 3, keys(['KeyQ']));
  const went = w.body.x - 300;
  assert.ok(went > 600, `charged on (${Math.round(went)} px)`);
  assert.ok(!w.rush?.run, 'stops by itself after its most');
});

test('monsters in her way are scooped up and pushed along in a bunch on the floor, then flung off flying', () => {
  const w = arena([700, 760, 900], 600);
  const hp0 = w.mobs.map((m) => m.hp);
  updateWorld(w, DT, keys([], ['KeyQ']));
  run(w, 1.1, keys(['KeyQ']));
  assert.equal(w.rush?.pile.length, 3, 'all three on her blade');
  for (const m of w.mobs) assert.ok(m.held && (m.x - w.body.x) > 0 && (m.x - w.body.x) < 70, 'carried just in front of her');
  // (Bunched together on the floor, overlapping: never stacked into a tower, the player.)
  for (const m of w.mobs) assert.ok(m.air < 8, `on the floor (${m.air})`);
  const xs = w.mobs.map((m) => m.x);
  assert.ok(Math.max(...xs) - Math.min(...xs) < 30, 'all in one bunch');
  assert.ok(w.mobs.every((m, i) => m.hp < hp0[i]), 'each cut as it was scooped');
  const hp1 = w.mobs.map((m) => m.hp);
  const bx = w.body.x;
  run(w, 1.4);
  assert.ok(w.mobs.every((m) => !m.held), 'let go');
  assert.ok(w.mobs.every((m, i) => m.hp < hp1[i]), 'the fling hits them all');
  assert.ok(w.mobs.every((m) => m.x > bx + 80), 'flung on ahead');
});

test('into the map edge: the pile is crushed into it and she bounces back off, dizzy', () => {
  const w = arena([], 0);
  const edge = w.map.width;
  w.body.x = edge - 260;
  const m = spawnMob(w.map, { mob: 'boarlet', x: edge - 200, y: w.map.groundY });
  m.def = { ...m.def, hp: 1e9, eva: 0, aggro: false, speed: 0 };
  m.hp = 1e9;
  w.mobs.push(m);
  updateWorld(w, DT, keys([], ['KeyQ']));
  let bonk = false;
  let far = -Infinity;
  for (let i = 0; i < 150; i++) {
    updateWorld(w, DT, keys(['KeyQ']));
    far = Math.max(far, w.body.x);
    if (w.pose?.kind === 'wrbullbonk') bonk = true;
  }
  assert.ok(bonk, 'crashed');
  assert.ok(!m.held, 'let go of the pile');
  assert.ok(far - w.body.x > RUSH.bounce * 0.7, `bounced back off it (${Math.round(far - w.body.x)} px)`);
});

test('into a boss: she crashes into it and bounces off; the boss is hit but never scooped or moved', () => {
  const w = arena([800], 600, { boss: true });
  const boss = w.mobs[0];
  const hp = boss.hp;
  updateWorld(w, DT, keys([], ['KeyQ']));
  let bonk = false;
  for (let i = 0; i < 100; i++) {
    updateWorld(w, DT, keys(['KeyQ']));
    if (w.pose?.kind === 'wrbullbonk') bonk = true;
  }
  assert.ok(bonk, 'crashed into it');
  assert.ok(!boss.held && Math.abs(boss.x - 800) < 2, 'never picked up or pushed');
  assert.ok(boss.hp < hp, 'hit');
  assert.ok(w.body.x < 800 - 40, 'stopped in front of it');
});

test('a monster up above her (a flier) is never scooped', () => {
  const w = arena([700], 600);
  const m = w.mobs[0];
  updateWorld(w, DT, keys([], ['KeyQ']));
  for (let i = 0; i < 60; i++) {
    if (!m.held) m.y = w.map.groundY - 90;
    updateWorld(w, DT, keys(['KeyQ']));
  }
  assert.ok(!w.mobs[0].held);
});

test('walking out of the fling once she is free ends it: she never slides along standing still', () => {
  const w = arena([], 600);
  tap(w);
  let slid = 0;
  for (let i = 0; i < 120; i++) {
    const x = w.body.x;
    const free = w.rush && !w.rush.run && w.lockTimer <= 0;
    updateWorld(w, DT, keys(['ArrowRight']));
    if (free && w.pose?.kind === 'wrbullfling' && Math.abs(w.body.x - x) > 0.1) slid++;
  }
  assert.equal(slid, 0);
});

test('the drawing: every frame finite; she leans into the run and the blade stays out in front', () => {
  for (const [k, d] of [['wrbull', 1.6], ['wrbullfling', RUSH.fling], ['wrbullbonk', RUSH.bonk]]) {
    for (let f = 0; f <= d * 60; f++) {
      const mv = moveAt(k, f / 60 / d, d);
      for (const v of [mv.weapon, mv.arm, mv.tilt, mv.lift, mv.lunge, mv.squash]) assert.ok(Number.isFinite(v), `${k} frame ${f}`);
    }
  }
  const mid = moveAt('wrbull', 0.7, 1.6);
  assert.ok(mid.tilt > 0.15, 'leaning into the run');
  assert.ok(mid.weapon > 80 && mid.weapon < 110, 'blade levelled out in front');
});
