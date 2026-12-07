// The people in the world now (2026-12-06, the party remake): your own other heroes, adventurers
// (world/adventurers/), and how party members and hunters fight. Made-up players are gone.
import { startOf } from '../src/world/calendar.js';
import { DAY_MS } from '../src/world/daytime.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { createBots, updateBots, makeBotCharacter } from '../src/world/bots.js';
import { createWorld, loadMap, updateWorld } from '../src/world/world.js';
import { createCharacter } from '../src/core/character.js';
import { computeStats } from '../src/core/stats.js';
import { JOBS, FIRST_JOB_LEVEL } from '../src/data/jobs.js';

// A weekday evening, so the clock is the same every run.
const EVENING = () => new Date(2026, 9, 28, 20, 0);

// A small seeded random so the test is repeatable.
function seeded(n) {
  return () => {
    n = (n * 1664525 + 1013904223) % 4294967296;
    return n / 4294967296;
  };
}

const quiet = (world) => {
  const lines = [];
  world.log = (t) => lines.push(t);
  return lines;
};

test('made characters are real: a job for their level and gear they can wear', () => {
  const rng = seeded(7);
  for (let i = 0; i < 60; i++) {
    const c = makeBotCharacter(rng, { name: `p${i}` });
    assert.ok(c.level >= 1 && c.level <= 70);
    if (c.level < FIRST_JOB_LEVEL) assert.equal(c.job, 'novice');
    else assert.notEqual(c.job, 'novice');
    assert.ok(c.ap === undefined && c.base === undefined, 'no stat points: gear is the build');
    const w = c.equipment.weapon;
    if (w) assert.ok(JOBS[c.job].weapons.includes(computeStats(c).weaponType) || c.job === 'novice');
    for (const inst of Object.values(c.equipment).filter(Boolean)) assert.ok(inst.id);
  }
});

test('nobody made-up is about: no guild, no alts, and the town is empty', () => {
  const world = createWorld(createCharacter('Me', {}));
  quiet(world);
  const bots = createBots(world, seeded(3), { clock: EVENING });
  for (let i = 0; i < 600; i++) updateBots(bots, world, 0.1);
  assert.equal(bots.list.length, 0);
});

test('a party member\'s kill gives you a share of the EXP and counts for your quests', async () => {
  const { acceptQuest } = await import('../src/core/quests.js');
  const { spawnMob } = await import('../src/world/mobs.js');
  const world = createWorld(createCharacter('Me', {}));
  world.log = () => {};
  loadMap(world, 'meadow1', 'west');
  world.mobs = [];
  const m = spawnMob(world.map, { mob: 'snailbun', x: world.body.x + 40, y: world.map.groundY });
  world.mobs.push(m);
  world.char.level = 3;
  acceptQuest(world.char, 'snail_trouble');
  const exp = world.char.exp;
  world.pending.push({ at: 0, mob: m, miss: false, damage: 1e6, crit: false, fromX: 0, stack: 0, party: 'x' });
  updateWorld(world, 1 / 60, { held: new Set(), pressed: new Set() });
  assert.equal(world.char.exp - exp, Math.round(m.def.exp * 0.6));
  assert.equal(world.char.quests.snail_trouble.kills.snailbun, 1);
});

test('adventurers out hunting fight as you do, with their own kills (none of them yours)', async () => {
  const { tickHunter } = await import('../src/world/party.js');
  const { spawnMob } = await import('../src/world/mobs.js');
  const { createBody } = await import('../src/world/physics.js');
  const world = createWorld(createCharacter('Me', {}));
  quiet(world);
  world.god = true;
  loadMap(world, 'woods', 'start');
  world.mobs = [];
  const x = world.body.x + 600 < world.map.width - 100 ? world.body.x + 600 : world.body.x - 600;
  // (Two tough ones to keep her busy, a plain one to fall.)
  for (let i = 0; i < 3; i++) {
    const m = spawnMob(world.map, { mob: 'snailbun', x: x + i * 30, y: world.map.groundY });
    if (i < 2) {
      m.def = { ...m.def, hp: 1e9, speed: 0, atk: 0 };
      m.hp = 1e9;
    }
    world.mobs.push(m);
  }
  const char = makeBotCharacter(seeded(5), { name: 'Hunter', level: 45, jobs: ['moonmoth'], pro: false });
  const bot = { id: 'h1', name: 'Hunter', char, level: 45, hunter: true, map: world.map.id, x: x - 30, facing: 1, state: 'hunt', body: createBody(x - 30, world.map.groundY), session: 999, stay: 999, nextLine: 999, appear: 0 };
  const plain = world.mobs[2];
  const exp = world.char.exp;
  const poses = new Set();
  const rng = seeded(11);
  for (let t = 0; t < 20; t += 1 / 60) {
    updateWorld(world, 1 / 60, { held: new Set(), pressed: new Set() });
    tickHunter(bot, world, [bot], 1 / 60, rng);
    if (bot.twin?.pose) poses.add(bot.twin.pose.kind);
  }
  assert.ok(poses.size >= 4, `her own moves (${[...poses].join(', ')})`);
  assert.ok(!world.mobs.includes(plain) || plain.hp <= 0, 'she kills');
  assert.equal(world.char.exp, exp, 'and nothing comes to you');
});

test('a party member who dies walks back in to you', async () => {
  const { updateParty } = await import('../src/world/party.js');
  const world = createWorld(createCharacter('Me', {}));
  quiet(world);
  world.god = true;
  loadMap(world, 'woods', 'start');
  world.mobs = [];
  // A party member falls in the field: back to town, then in through a portal near you.
  const bots = { list: [], memory: new Set(), names: new Set(), rng: seeded(2) };
  world.bots = bots;
  const pal = { id: 'p1', name: 'Pal', char: makeBotCharacter(seeded(8), { name: 'Pal', level: 20, jobs: ['warrior'] }), level: 20, party: true, style: {}, map: world.map.id, x: world.body.x, facing: 1, state: 'idle', session: 999, stay: 999, nextLine: 999, appear: 0 };
  pal.stats = computeStats(pal.char);
  bots.list.push(pal);
  updateParty(bots, world, 1 / 30);
  pal.hp = 0;
  for (let t = 0; t < 6; t += 1 / 30) {
    world.now += 1 / 30;
    updateParty(bots, world, 1 / 30);
  }
  assert.ok(pal.away && !pal.body, 'gone back to town for a bit');
  world.now += 60;
  updateParty(bots, world, 1 / 30);
  assert.ok(pal.body && !pal.away && !pal.down, 'back again');
  assert.equal(pal.hp, pal.stats.maxHp);
});

// ---------- Server events, festivals, weather ----------

function townStep(world, bots, secs, dt = 0.1) {
  for (let t = 0; t < secs; t += dt) {
    world.now += dt;
    updateBots(bots, world, dt);
  }
}

// A town with your own other heroes about, every event's timer pushed far off (the test starts the
// one it wants).
function eventTown(seed, mapId = 'sprout') {
  const world = createWorld(createCharacter('Me', {}));
  const lines = quiet(world);
  world.god = true;
  world.char.level = 30;
  const rng = seeded(seed);
  const alts = Array.from({ length: 6 }, (_, i) => ({ ...makeBotCharacter(rng, { name: `Hero${i}`, level: 25 }), mapId }));
  const bots = createBots(world, rng, { clock: EVENING, alts });
  world.bots = bots;
  loadMap(world, mapId, 'start');
  townStep(world, bots, 0.2);
  for (const k of Object.keys(bots.events)) if (k.endsWith('In')) bots.events[k] = 1e9;
  for (const k of Object.keys(bots.weather ?? {})) if (k.endsWith('In')) bots.weather[k] = 1e9;
  return { world, bots, lines };
}

test('GM events: Double EXP doubles what you earn', async () => {
  const { killMob } = await import('../src/world/world.js');
  const { spawnMob } = await import('../src/world/mobs.js');
  const { world, bots, lines } = eventTown(201, 'woods');
  const kill = () => {
    const m = spawnMob(world.map, { mob: 'snailbun', x: world.body.x + 30, y: world.map.groundY });
    const exp = world.char.exp;
    killMob(world, m);
    return world.char.exp - exp;
  };
  world.char.level = 5;
  const plain = kill();
  bots.events.gmIn = 0;
  // (Roll until it's Double EXP.)
  for (let i = 0; i < 30 && bots.events.gm?.kind !== 'exp'; i++) {
    if (bots.events.gm) {
      bots.events.gm.until = 0;
      townStep(world, bots, 0.1);
    }
    bots.events.gmIn = 0;
    townStep(world, bots, 0.1);
  }
  assert.equal(bots.events.gm?.kind, 'exp');
  assert.ok(lines.some((l) => l.startsWith('[GM] GM Momo: DOUBLE EXP')));
  assert.equal(kill(), plain * 2, 'twice the EXP');
  bots.events.gm.until = 0;
  townStep(world, bots, 0.1);
  assert.equal(kill(), plain, 'and back to normal after');
});

test('a festival by the calendar: Spooky Night at the end of Autumn, with fireworks and festive outfits', async () => {
  const { festivalOn } = await import('../src/world/events.js');
  const on = (season, day) => new Date(startOf(season, day, 1) + DAY_MS / 2);
  assert.equal(festivalOn(on(2, 28)).name, 'Spooky Night');
  assert.equal(festivalOn(on(3, 25)).name, 'Snow Festival');
  assert.equal(festivalOn(on(1, 2)), null);
  const { world, bots, lines } = eventTown(205);
  bots.clock = () => on(2, 28);
  townStep(world, bots, 12);
  assert.ok(lines.some((l) => /celebrating the Spooky Night/.test(l)));
  assert.ok(bots.list.some((b) => b.map === world.map.id && Object.values(b.char.outfit ?? {}).some((o) => o?.variant === 'dark')), 'dressed for it');
});

test('weather: rain comes and goes, and snow in winter', () => {
  const { world, bots, lines } = eventTown(321);
  const roll = (kind) => {
    for (let i = 0; i < 60 && world.weather !== kind; i++) {
      bots.weather.weatherIn = 0;
      townStep(world, bots, 0.1);
    }
  };
  roll('rain');
  assert.equal(world.weather, 'rain');
  assert.ok(lines.some((l) => /starts to rain/.test(l)));
  // Snow in the game's winter.
  bots.clock = () => new Date(startOf(3, 10, 1) + DAY_MS / 2);
  roll('snow');
  assert.equal(world.weather, 'snow');
});
