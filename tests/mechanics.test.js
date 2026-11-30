// The boss mechanics library (world/mechanics.js, docs/mechanics.md): each pattern does what the catalogue says,
// the helpers play their part, every telegraph has its shared look, and the ones to get out of are fair to a human
// (tools/studio/core/dodgecheck.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { createWorld, updateWorld, loadMap } from '../src/world/world.js';
import { createBots, updateBots, makeBotCharacter } from '../src/world/bots.js';
import { startRun, groupOf, noteHit } from '../src/world/dungeon.js';
import { MAPS } from '../src/data/maps.js';
import * as MX from '../src/world/mechanics.js';
import { MX_FX, MX_HOLD } from '../src/render/mechfx.js';
import { failures, dodgeable } from '../tools/studio/core/dodgecheck.js';

const DT = 1 / 60;
const idle = { held: new Set(), pressed: new Set(), locked: false };
const seeded = (n) => () => ((n = (n * 1664525 + 1013904223) % 4294967296) / 4294967296);

// A run in the Heart of the Hollow: Mother Alder stands there as the anchor (not fighting), the found group formed.
function room({ bots = true } = {}) {
  const rng = seeded(9);
  const char = makeBotCharacter(rng, { name: 'Tester', pro: false, level: 14, jobs: ['tidemage'] });
  char.mapId = 'hollow_gate';
  const w = createWorld(char);
  w.log = () => {};
  w.bots = createBots(w, rng, { clock: () => new Date(2026, 9, 28, 20, 0) });
  assert.equal(startRun(w, 'hollow'), null);
  loadMap(w, 'hollow6', 'west');
  // (the found group joins as the room starts running)
  const m = w.mobs.find((x) => x.def.id === 'alder');
  // (she stays out of it: the room wakes anything someone walks near, but never an add)
  m.add = true;
  if (bots) step(w, 1.5, false);
  heal(w);
  return { w, m, up: groupOf(w).filter((g) => g.body) };
}
// Everyone back to full.
function heal(w) {
  w.char.hp = w.stats.maxHp;
  w.dead = false;
  for (const g of groupOf(w)) if (g.bot) g.bot.hp = g.bot.stats?.maxHp ?? g.bot.hp;
}
function step(w, secs, still = true) {
  for (let i = 0; i < secs * 60; i++) {
    updateWorld(w, DT, idle);
    if (!still) updateBots(w.bots, w, DT);
    if (w.scene) w.scene = null;
  }
}
const put = (w, x, y = w.map.groundY) => Object.assign(w.body, { x, y, vx: 0, vy: 0, onGround: true, knockTimer: 0 });
// How much the player is hurt over `secs` (the group standing still), with the player put at x each frame: every
// drop in their health added up (healing in between doesn't hide one), then everyone healed.
function hurtOver(w, secs, x = null) {
  let lost = 0;
  let prev = w.char.hp;
  for (let i = 0; i < secs * 60; i++) {
    if (x != null) put(w, x);
    updateWorld(w, DT, idle);
    if (w.scene) w.scene = null;
    lost += Math.max(0, prev - w.char.hp);
    prev = w.char.hp;
  }
  heal(w);
  return lost;
}

test('every pattern lays its telegraphs in the shared look, each with a landing time', () => {
  const { w, m, up } = room();
  const looks = new Set();
  const before = () => new Set(w.dungeon.zones);
  for (const s of MX.MECH_TRAINER) {
    w.dungeon.zones = [];
    w.dungeon.room.mx = null;
    s.run(w, m, up);
    step(w, 1.2);
    for (const z of w.dungeon.zones) if (z.look) looks.add(z.look);
    void before;
  }
  for (const k of looks) if (k.startsWith('mx')) assert.ok(MX_FX[k]?.warn && MX_FX[k]?.hit, `${k} is drawn`);
  for (const k of Object.keys(MX_FX)) assert.ok(MX_HOLD[k] > 0 || ['mxSweep', 'mxSweepHi', 'mxWave', 'mxPuddle', 'mxGale', 'mxHedge', 'mxWell', 'mxCrumble', 'mxFlood'].includes(k), `${k} lands for a while`);
  assert.ok(MX.MECH_TRAINER.length >= 40, 'the practice rotation runs every mechanic');
});

test('a low sweep hits on the floor and is jumped; a high one passes over the floor', () => {
  const { w, m } = room({ bots: false });
  put(w, 700);
  MX.sweep(w, m, { from: -1, dur: 1, speed: 600 });
  assert.ok(hurtOver(w, 4, 700) > 0, 'standing on the floor in its way');
  MX.sweep(w, m, { from: -1, dur: 1, speed: 600, high: true });
  assert.equal(hurtOver(w, 4, 700), 0, 'a high one goes over the floor');
});

test('a bait marker follows its player, then fixes in place: step out and it misses', () => {
  const { w, m } = room({ bots: false });
  put(w, 500);
  MX.bait(w, m, [{ id: 'you', body: w.body }], { dur: 2, lock: 1 });
  const z = w.dungeon.zones.at(-1);
  step(w, 0.5);
  put(w, 540);
  step(w, 0.1);
  assert.ok(Math.abs(z.x - 540) < 2, 'it follows them');
  step(w, 0.6);
  const fixed = z.x;
  put(w, 640);
  step(w, 0.1);
  assert.equal(z.x, fixed, 'fixed in place');
  assert.equal(hurtOver(w, 1, 640), 0, 'stepped out of it');
});

test('a puddle stays after it lands and keeps hurting whoever stands in it', () => {
  const { w, m } = room({ bots: false });
  put(w, 400);
  MX.puddles(w, m, [{ id: 'you', body: w.body }], { dur: 1, lock: 0.4, life: 4, tick: 0.5, damage: 20 });
  step(w, 1.2);
  const z = w.dungeon.zones.find((o) => o.puddle);
  assert.ok(z?.hit && z.after < z.life, 'it lasts');
  // (a tick is about 13 after armour: more than one of them in a second and a half)
  assert.ok(hurtOver(w, 1.5, z.x) > 20, 'hurts every tick spent in it');
});

test('cover: the blast misses only those in the stone\'s shadow', () => {
  const { w, m } = room({ bots: false });
  MX.cover(w, m, { at: 1150, shadow: 140, dur: 1 });
  const z = w.dungeon.zones.at(-1);
  assert.equal(z.dir, 1);
  assert.equal(hurtOver(w, 1.4, 1150 + 70), 0, 'in the shadow');
  MX.cover(w, m, { at: 1150, shadow: 140, dur: 1 });
  assert.ok(hurtOver(w, 1.4, 1000) > 0, 'out in the open');
});

test('a knockback throws those near her away; a gale drifts everyone its way; a well drags them in', () => {
  const { w, m } = room({ bots: false });
  put(w, m.x + 60);
  MX.knockback(w, m, { dur: 0.5, dist: 200, damage: 0 });
  step(w, 1.6);
  assert.ok(w.body.x - m.x > 180, `thrown back (${Math.round(w.body.x - m.x)})`);
  put(w, 700);
  MX.gale(w, m, { dir: 1, push: 70, secs: 2, dur: 0.2 });
  step(w, 1.2);
  assert.ok(w.body.x > 740, 'blown along');
  put(w, 500);
  MX.well(w, m, { at: 800, pull: 75, secs: 2, dur: 0.2 });
  step(w, 1.2);
  assert.ok(w.body.x > 540, 'dragged toward it');
});

test('a tower needs its players standing in it, and the helper picked for it goes', () => {
  const { w, m, up } = room();
  // (a little way from the nearest helper who isn't the tank: the one it should pick)
  const helpers = up.filter((g) => g.bot && g.role !== 'tank');
  const at = Math.min(...helpers.map((g) => g.body.x)) + 160;
  const near = helpers.sort((a, b) => Math.abs(a.body.x - at) - Math.abs(b.body.x - at))[0];
  MX.tower(w, m, at, w.map.groundY, up, { need: 1, dur: 4.4 });
  const z = w.dungeon.zones.at(-1);
  assert.deepEqual(z.by, [near.id], 'the nearest helper is picked');
  put(w, 200);
  step(w, 4.6, false);
  assert.ok(z.hit && z.sung, `the helper stood in it (got ${z.got})`);
  MX.tower(w, m, 1300, w.map.groundY, [], { need: 2, dur: 1, fail: 50 });
  assert.ok(hurtOver(w, 1.3, 300) > 0, 'nobody in it: it bursts over everyone');
});

test('markers on players: the bomb hurts those near its holder, the potato passes by touch, a long tether is fine', () => {
  const { w, m, up } = room();
  const [a, b] = up.filter((g) => g.bot);
  put(w, 600);
  Object.assign(a.body, { x: 610 });
  MX.bomb(w, m, { id: 'you', body: w.body }, { secs: 0.6, r: 100, damage: 100 });
  const hp = a.bot.hp;
  step(w, 0.8);
  assert.ok(a.bot.hp < hp, 'someone standing next to the bomb is caught');
  Object.assign(a.body, { x: 1300 });
  MX.potato(w, m, { id: 'you', body: w.body }, { secs: 3, passes: 1 });
  Object.assign(b.body, { x: w.body.x + 10, y: w.body.y, onGround: true });
  step(w, 0.2);
  assert.equal(w.dungeon.room.mx.potato.holder, b.id, 'touched: passed on');
  Object.assign(a.body, { x: 200 });
  Object.assign(b.body, { x: 1200 });
  MX.tether(w, m, a, b, { secs: 0.4, min: 300, damage: 100 });
  const z = w.dungeon.zones.at(-1);
  for (let i = 0; i < 40; i++) {
    Object.assign(a.body, { x: 200 });
    Object.assign(b.body, { x: 1200 });
    updateWorld(w, DT, idle);
  }
  assert.ok(z.hit && z.long, 'stretched far enough');
});

test('sun and moon, freeze, keep moving, split: the wrong half, moving, standing still and uneven sides are hit', () => {
  const { w, m, up } = room();
  const me = [{ id: 'you', body: w.body }];
  MX.sunMoon(w, m, me, { dur: 0.5 });
  const z = w.dungeon.zones.at(-1);
  const wrong = MX.sunMoonSide(z, 'you') > 0 ? m.x - 200 : m.x + 200;
  assert.ok(hurtOver(w, 0.7, wrong) > 0, 'in the other half');
  MX.freeze(w, m, me, { dur: 0.5 });
  let lost = 0;
  let prev = w.char.hp;
  for (let i = 0; i < 40; i++) {
    put(w, 500 + i);
    w.body.vx = 80;
    updateWorld(w, DT, idle);
    lost += Math.max(0, prev - w.char.hp);
    prev = w.char.hp;
  }
  assert.ok(lost > 0, 'moving when it froze');
  heal(w);
  MX.keepMoving(w, m, me, { dur: 1.2, still: 0.9 });
  assert.ok(hurtOver(w, 1.4, 500) > 0, 'stood still');
  assert.ok(up.length >= 3, 'a group to split');
  up.forEach((g, k) => g.bot && Object.assign(g.body, { x: 150 + k * 12, y: w.map.groundY, vx: 0, vy: 0, onGround: true }));
  MX.split(w, m, up, { dur: 0.5 });
  assert.ok(hurtOver(w, 0.7, 140) > 0, 'everyone on one side');
});

test('a shield takes the blows first and bursts if not broken; a break bar broken stops the cast and dazes her', () => {
  const { w, m } = room({ bots: false });
  MX.shield(w, m, { hp: 0.01, secs: 1, fail: 80 });
  const hp = m.hp;
  noteHit(w, m, { damage: 100, party: null });
  assert.equal(m.hp, hp, 'the shield took it');
  assert.ok(m.absorb.hp < m.absorb.max);
  assert.ok(hurtOver(w, 1.3, 400) > 0, 'not broken in time: it bursts');
  assert.equal(m.absorb, null);
  MX.breakbar(w, m, { need: 0.001, dur: 3, fail: 80 });
  const z = m.breakbar.zone;
  noteHit(w, m, { damage: 99999, party: null });
  assert.equal(m.breakbar, null, 'broken');
  assert.ok(m.dazedUntil > w.now, 'dazed');
  assert.ok(!w.dungeon.zones.includes(z), 'its blast is called off');
});

test('orbs that reach her heal her; a caster add that finishes heals her; an enraged boss hits harder', () => {
  const { w, m } = room({ bots: false });
  put(w, 300);
  m.hp = m.def.hp - 5000;
  MX.orbs(w, m, { n: 2, speed: 400, heal: 0.01 });
  for (const z of w.dungeon.zones) if (z.orb) z.orb.delay = 0;
  const hp = m.hp;
  for (let i = 0; i < 4 * 60; i++) {
    put(w, 60);
    updateWorld(w, DT, idle);
  }
  assert.ok(m.hp > hp, 'healed by the orbs that got through');
  const hp2 = m.hp;
  MX.casterAdd(w, m, { secs: 0.5, heal: 0.01, mob: 'rootling' });
  step(w, 0.7);
  assert.ok(m.hp > hp2, 'the add finished its song');
  MX.enrage(w, m, { soft: 0, k: 2, hard: 999 });
  step(w, 0.05);
  MX.checker(w, m, { dur: 1, damage: 100 });
  assert.ok(w.dungeon.zones.filter((z) => z.look === 'mxCheck').every((z) => z.damage === 200), 'her hits doubled');
});

test('a fixate add walks after its player and bursts on them', () => {
  const { w, m } = room({ bots: false });
  put(w, 1200);
  MX.fixate(w, m, { id: 'you', body: w.body }, { mob: 'rootling', speed: 400, life: 5, damage: 60 });
  const a = w.dungeon.room.adds.at(-1);
  assert.ok(a.fixate, 'it has its player');
  m.engaged = false;
  a.engaged = true;
  assert.ok(hurtOver(w, 4, 1200) > 0, 'it caught them');
  assert.ok(a.hp <= 0, 'and burst');
});

// The avoidable ones against a human's limits, in the Heart of the Hollow and in a bare room with no ledges.
test('every mechanic to get out of in the practice rotation is fair to a human', () => {
  const { w, m } = room({ bots: false });
  const G = w.map.groundY;
  const fake = [-260, -140, -50, 50, 140, 260].map((d, i) => ({ id: `p${i}`, role: i ? 'dps' : 'tank', body: { x: m.x + d, y: G, onGround: true } }));
  const starts = fake.map((g) => ({ x: g.body.x, y: G }));
  const bare = { ...MAPS.hollow6, id: 'bare', platforms: [], ropes: [] };
  const bad = [];
  for (const s of MX.MECH_TRAINER) {
    for (let k = 0; k < 3; k++) {
      w.dungeon.zones = [];
      w.dungeon.room.mx = null;
      s.run(w, m, fake);
      // (anything laid out over time: run its schedule now, each with when it would show)
      const now = w.now;
      const later = [...(w.dungeon.room.mx?.later ?? [])].sort((a, b) => a.at - b.at);
      const zones = w.dungeon.zones.map((z) => ({ ...z, seen: 0, lands: z.warn }));
      for (const l of later) {
        const n0 = w.dungeon.zones.length;
        w.now = l.at;
        l.fn();
        for (const z of w.dungeon.zones.slice(n0)) zones.push({ ...z, seen: l.at - now, lands: l.at - now + z.warn });
      }
      w.now = now;
      if (!zones.some(dodgeable)) break;
      for (const map of [MAPS.hollow6, bare]) for (const f of failures(map, zones, starts, undefined, 0)) bad.push(`${s.cast}${map === bare ? ' (no ledges)' : ''}: from ${Math.round(f.start.x - m.x)} (${f.zone.kind}${f.bait ? ', fixes too late' : ''})`);
    }
  }
  assert.deepEqual([...new Set(bad)], [], `a human can't get out of these in time:\n  ${[...new Set(bad)].join('\n  ')}`);
});
