// Companions (2026-12-06, the party remake): each one fights in a fighter world of her own with your
// own fighting code (world/companions/twin.js), her brain pressing the keys (world/companions/brain.js).
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

import { createWorld, loadMap, updateWorld } from '../src/world/world.js';
import { createCharacter } from '../src/core/character.js';
import { makeBotCharacter, createBots, recruitBot, updateBots } from '../src/world/bots.js';
import { joinParty, updateParty, hurtBot, partyMembers } from '../src/world/party.js';
import { startRun, addZone } from '../src/world/dungeon.js';
import { attachGuild } from '../src/world/adventurers/bodies.js';
import { kitOf } from '../src/world/companions/twin.js';
import { untouchable } from '../src/world/companions/touch.js';
import { DODGE } from '../src/world/feel.js';
import { MOBS } from '../src/data/mobs.js';
import { giveOrder, stanceOf } from '../src/world/orders.js';
import { orderInput } from '../src/ui/orders.js';
import { landed, tickLessons, passOdds, healYouAt, careful, mindOf, worked } from '../src/world/companions/lessons.js';
import { react, shared } from '../src/world/companions/life.js';
import { partyEmote } from '../src/world/grouping.js';
import { EMOTES } from '../src/ui/emotes.js';
import { lineFor } from '../src/world/adventurers/talk.js';
import { spawnMob } from '../src/world/mobs.js';

function seeded(n) {
  return () => {
    n = (n * 1664525 + 1013904223) % 4294967296;
    return n / 4294967296;
  };
}
// (Every test the same every run: the game's own dice (Math.random) start from one seed per test.
// Each check here was measured over many unseeded runs first.)
beforeEach(() => {
  Math.random = seeded(2026);
});

const NONE = { held: new Set(), pressed: new Set() };
const DT = 1 / 60;

// You on a field with one companion of `job` at your side.
function field(job, seed = 7) {
  const rng = seeded(seed);
  const world = createWorld(createCharacter('Me', {}));
  world.log = () => {};
  world.god = true;
  world.char.level = 30;
  loadMap(world, 'woods', 'start');
  world.bots = createBots(world, rng, { clock: () => new Date(2026, 9, 28, 20, 0) });
  const bot = recruitBot(world.bots, world, { level: 32, jobs: [job] });
  joinParty(world.bots, bot, world);
  return { world, bot };
}

test('every job carries its whole hotbar', () => {
  const kits = Object.fromEntries(['warrior', 'tidemage', 'sunfeather', 'moonmoth'].map((j) => [j, kitOf(makeBotCharacter(seeded(1), { name: 'K', level: 40, jobs: [j] })).map((s) => s.id)]));
  assert.deepEqual(kits.warrior, ['whirligig', 'bullrush', 'earthsplitter', 'battleshout', 'swordboomerang', 'leapslam']);
  assert.ok(kits.tidemage.includes('blizzard') && kits.tidemage.includes('healingwave'));
  assert.ok(kits.sunfeather.includes('arrowrain') && kits.sunfeather.includes('grapplearrow'));
  assert.ok(kits.moonmoth.includes('whirldance') && kits.moonmoth.includes('shadowdash'));
});

// Fresh monsters by you whenever none are left in reach (her hunting stays round you).
function keepComing(world) {
  const you = world.body;
  if (world.mobs.some((m) => m.hp > 0 && !m.dying && Math.abs(m.x - you.x) < 300 && Math.abs(m.y - you.y) < 60)) return;
  const kind = world.mobs.find((m) => !m.def.boss && !m.def.fly)?.def.id ?? 'snailbun';
  // (a small pack, now and then from further off, so her whole kit has its uses)
  const from = you.x + (world.mobs.length % 2 ? 140 : 230);
  for (let k = 0; k < 3; k++) world.mobs.push(spawnMob(world.map, { mob: kind, x: Math.min(world.map.width - 40, from + k * 30), y: you.y }));
}

test("a companion fights with her job's own kit: its Z string, a command move, her hotbar skills, at a human pace", () => {
  for (const job of ['warrior', 'tidemage', 'sunfeather', 'moonmoth']) {
    const { world, bot } = field(job);
    const exp = world.char.exp;
    const poses = new Set();
    const starts = [];
    let last = null;
    for (let i = 0; i < 60 * 40; i++) {
      // (Monsters keep coming by you: she hunts round you, 2026-12-06, and you stand still here.)
      if (i % 60 === 0) keepComing(world);
      updateWorld(world, DT, NONE);
      updateParty(world.bots, world, DT);
      const p = bot.twin?.pose;
      if (p && p !== last) {
        poses.add(p.kind);
        starts.push(world.now);
      }
      last = p;
    }
    const used = Object.keys(bot.twin.cooldowns);
    assert.ok(poses.size >= 6, `${job}: a varied string (${[...poses].join(', ')})`);
    assert.ok(used.length >= 2, `${job}: her hotbar skills (${used.join(', ')})`);
    assert.ok(world.char.exp > exp, `${job}: her kills pay you a share`);
    // (No mashing beyond a person: moves start at most a few a second.)
    assert.ok(starts.length / 40 < 6, `${job}: a human pace (${(starts.length / 40).toFixed(1)} moves a second)`);
  }
});

test('her dodge keeps her safe as yours does, and a hit outside it lands', () => {
  const { world, bot } = field('warrior');
  updateWorld(world, DT, NONE);
  updateParty(world.bots, world, DT);
  bot.hp = bot.stats.maxHp;
  hurtBot(bot, world, 200, bot.body.x - 30);
  assert.ok(bot.hp < bot.stats.maxHp, 'hit');
  bot.hp = bot.stats.maxHp;
  bot.twin.invuln = DODGE.iframes;
  assert.ok(untouchable(bot));
  hurtBot(bot, world, 200, bot.body.x - 30);
  assert.equal(bot.hp, bot.stats.maxHp, 'nothing lands inside the dodge');
});

// ---------- Dodges, the tank's yell, the healer's wave (2026-12-06) ----------


test("a field boss's warning: mid-fight she reads most and dodges through them on her i-frames", () => {
  const random = Math.random;
  // (The dice were 99 until the rules remake of 2026-12-07: hits no longer roll for a miss, so the
  // same dice fall differently. Measured over six dice then: 6 to 11 of 12 dodged, 9 on average.)
  Math.random = seeded(4);
  let safe = 0;
  let dodged = 0;
  for (let trial = 0; trial < 12; trial++) {
    const { world, bot } = field('warrior', 7 + trial);
    for (let i = 0; i < 60 * 4; i++) {
      updateWorld(world, DT, NONE);
      updateParty(world.bots, world, DT);
    }
    world.zones ??= [];
    // (Too wide and too soon to walk out of: only the dodge saves her.)
    const z = { kind: 'circle', x: bot.body.x, y: bot.body.y, w: 200, warn: 0.6, t: 0, hit: false, after: 0, damage: 200, from: null };
    world.zones.push(z);
    let dodges = 0;
    let before = bot.hp;
    let clean = null;
    for (let i = 0; i < 60 * 2 && clean == null; i++) {
      updateWorld(world, DT, NONE);
      updateParty(world.bots, world, DT);
      if (bot.twin.pose?.kind?.startsWith('dodge')) dodges++;
      if (!z.hit) before = bot.hp;
      else clean = bot.hp >= before;
    }
    if (clean) safe++;
    if (clean && dodges) dodged++;
  }
  Math.random = random;
  assert.ok(safe >= 7, `safe from ${safe} of 12`);
  assert.ok(dodged >= 7, `dodged through ${dodged}`);
});

// A dungeon run at the Hollow with you as `job`, played till one of them is in a fight.
function inRun(job, seed) {
  const rng = seeded(seed);
  const char = makeBotCharacter(rng, { name: 'T', pro: false, level: 32, jobs: [job] });
  char.mapId = 'hollow_gate';
  const world = createWorld(char);
  world.log = () => {};
  world.god = true;
  world.bots = createBots(world, rng, { clock: () => new Date(2026, 9, 28, 20, 0) });
  startRun(world);
  const members = partyMembers(world.bots);
  let bot = null;
  for (let i = 0; i < 60 * 30 && !bot; i++) {
    updateWorld(world, DT, NONE);
    updateBots(world.bots, world, DT);
    bot = members.find((b) => !b.down && b.twin?.pose && b.brain?.target);
  }
  return { world, members, bot };
}

test("a dungeon boss's warning she can't walk out of in time: she dashes out mid-move, and waits at its edge", () => {
  let out = 0;
  for (let trial = 0; trial < 8; trial++) {
    const { world, bot } = inRun('tidemage', 11 + trial);
    assert.ok(bot, 'a fight');
    addZone(world, { kind: 'circle', x: bot.body.x, y: bot.body.y, w: 110, warn: 0.45, damage: 300, from: bot.brain.target });
    const z = world.dungeon.zones.at(-1);
    let before = bot.hp;
    let clean = null;
    for (let i = 0; i < 60 && clean == null; i++) {
      updateWorld(world, DT, NONE);
      updateBots(world.bots, world, DT);
      if (!z.hit) before = bot.hp;
      else clean = bot.hp >= before;
    }
    if (clean) out++;
  }
  assert.ok(out >= 6, `out ${out} of 8`);
});

test("the tank's Battle Shout turns monsters on her, not on you, and the healer's Healing Wave heals you", () => {
  const { world, members } = inRun('sunfeather', 21);
  const tank = members.find((b) => world.dungeon.roles[b.id] === 'tank');
  const healer = members.find((b) => world.dungeon.roles[b.id] === 'healer');
  let shouted = false;
  let healedYou = 0;
  let onYou = 0;
  for (let i = 0; i < 60 * 40; i++) {
    if (i % 240 === 0) world.char.hp = Math.max(1, Math.round(world.char.hp - world.stats.maxHp * 0.3));
    // (Now and then one gets loose and goes for you: hers to turn back on herself. A tank holding
    // everything has nothing to yell about, which is good tanking, not a missed shout.)
    if (i % 600 === 300) {
      const m = world.mobs.filter((o) => o.hp > 0 && !o.def.boss).sort((a, c) => Math.abs(a.x - tank.body.x) - Math.abs(c.x - tank.body.x))[0];
      if (m) Object.assign(m, { engaged: true, taunt: null, threat: { you: 1e6 }, x: tank.body.x + 60, y: tank.body.y });
    }
    // (You keep up with the group.)
    world.body.x += Math.sign(healer.body.x - world.body.x) * Math.min(2, Math.abs(healer.body.x - world.body.x));
    world.body.y = healer.body.onGround ? healer.body.y : world.body.y;
    const hp = world.char.hp;
    updateWorld(world, DT, NONE);
    updateBots(world.bots, world, DT);
    if (world.char.hp > hp) healedYou++;
    shouted ||= Boolean(tank.twin?.cooldowns?.battleshout);
    for (const m of world.mobs) {
      if (!(m.tauntAt > world.now - DT / 2) || !m.taunt) continue;
      if (m.taunt.id === 'you') onYou++;
    }
  }
  assert.ok(shouted, 'the tank yelled');
  assert.equal(onYou, 0, 'never turning them on you');
  assert.ok(healer.twin.cooldowns.healingwave, 'the healer waved');
  assert.ok(healedYou >= 1, 'and it healed you');
});

test("with the real guild, the dungeon's healer seat goes to a Mage adventurer (who carries Healing Wave)", () => {
  const rng = seeded(5);
  const char = makeBotCharacter(rng, { name: 'T', pro: false, level: 20, jobs: ['sunfeather'] });
  char.mapId = 'hollow_gate';
  const world = createWorld(char);
  world.log = () => {};
  world.bots = createBots(world, rng, { clock: () => new Date(2026, 9, 28, 20, 0) });
  attachGuild(world, world.bots);
  assert.equal(startRun(world), null);
  const healer = partyMembers(world.bots).find((b) => world.dungeon.roles[b.id] === 'healer');
  assert.ok(healer?.adv, 'an adventurer');
  assert.equal(healer.char.job, 'tidemage');
  assert.ok(kitOf(healer.char).some((s) => s.id === 'healingwave'));
});

// ---------- Revives and combos with you (2026-12-06) ----------

test('a fallen member is back up in a few seconds, and the tank keeps the monsters meanwhile', () => {
  for (const seed of [31, 32]) {
    const { world, members } = inRun('sunfeather', seed);
    const roleOf = (b) => world.dungeon.roles[b.id];
    const down = members.find((b) => roleOf(b) === 'dps');
    down.hp = 0;
    down.down = true;
    const tank = members.find((b) => roleOf(b) === 'tank');
    let tankWent = false;
    let t = 0;
    for (; t < 60 * 12 && down.down; t++) {
      updateWorld(world, DT, NONE);
      updateBots(world.bots, world, DT);
      tankWent ||= Boolean(tank.reviveGoal);
    }
    assert.ok(!down.down, `up again (seed ${seed})`);
    assert.ok(t < 60 * 8, `in a few seconds (${(t / 60).toFixed(1)} s)`);
    assert.ok(!tankWent, 'the tank stayed on the monsters');
  }
});

// You and two companions on the field, by a tough monster.
function byMob(seed) {
  const rng = seeded(seed);
  const world = createWorld(makeBotCharacter(rng, { name: 'Me', level: 30, jobs: ['warrior'] }));
  world.log = () => {};
  world.god = true;
  loadMap(world, 'woods', 'start');
  world.bots = createBots(world, rng, { clock: () => new Date(2026, 9, 28, 20, 0) });
  const pals = ['moonmoth', 'warrior'].map((j) => recruitBot(world.bots, world, { level: 30, jobs: [j] }));
  for (const p of pals) joinParty(world.bots, p, world);
  for (let i = 0; i < 60 * 3; i++) {
    updateWorld(world, DT, NONE);
    updateParty(world.bots, world, DT);
  }
  return { world, pals };
}
const nearest = (world) => world.mobs.filter((o) => o.hp > 0 && !o.def.fly && Math.abs(o.y - world.body.y) < 30).sort((a, b) => Math.abs(a.x - world.body.x) - Math.abs(b.x - world.body.x))[0];

test('your launches are caught by your companions, the high ones by jumping up after them', () => {
  let launched = 0;
  let caught = 0;
  let inAir = 0;
  for (const seed of [5, 6, 7]) {
    const { world, pals } = byMob(seed);
    for (let k = 0; k < 6; k++) {
      const m = nearest(world);
      if (!m) break;
      m.hp = m.def.hp * 50;
      world.body.x = m.x - 40;
      world.body.facing = 1;
      const c0 = world.team?.catches ?? 0;
      updateWorld(world, DT, { held: new Set(['ArrowUp', 'KeyZ']), pressed: new Set(['KeyZ']) });
      updateParty(world.bots, world, DT);
      let up = false;
      for (let i = 0; i < 60 * 2; i++) {
        updateWorld(world, DT, NONE);
        updateParty(world.bots, world, DT);
        up ||= m.lift?.by === 'you';
        if (m.lift && pals.some((p) => p.id === m.lift.by && !p.body.onGround)) inAir++;
      }
      if (up) launched++;
      if ((world.team?.catches ?? 0) > c0) caught++;
    }
  }
  assert.ok(launched >= 10, `launched ${launched}`);
  assert.ok(caught >= launched * 0.7, `caught ${caught} of ${launched}`);
  assert.ok(inAir > 0, 'some caught up in the air');
});

test('with you beside her target, she sends it up for you to catch', () => {
  const { world, pals } = byMob(8);
  let passes = 0;
  for (let i = 0; i < 60 * 30; i++) {
    const m = pals[0].brain.target;
    // (You stand by whatever she's fighting.)
    if (m && m.hp > 0) {
      m.hp = Math.max(m.hp, m.def.hp * 0.5);
      world.body.x = m.x + (pals[0].body.x < m.x ? 50 : -50);
    }
    updateWorld(world, DT, NONE);
    updateParty(world.bots, world, DT);
    for (const p of pals) if (p.hands?.passAt === world.now) passes++;
  }
  assert.ok(passes >= 2, `sent up for you ${passes} times`);
});

// ---------- Adapting (2026-12-06) ----------

// A Hollow run with the real guild (adventurers, with minds that learn), and one of them fighting.
function guildRun(seed) {
  const rng = seeded(seed);
  const char = makeBotCharacter(rng, { name: 'T', pro: false, level: 14, jobs: ['sunfeather'] });
  char.mapId = 'hollow_gate';
  const world = createWorld(char);
  world.log = () => {};
  world.god = true;
  world.bots = createBots(world, rng, { clock: () => new Date(2026, 9, 28, 20, 0) });
  attachGuild(world, world.bots);
  startRun(world);
  const members = partyMembers(world.bots);
  let bot = null;
  for (let i = 0; i < 60 * 30 && !bot; i++) {
    updateWorld(world, DT, NONE);
    updateBots(world.bots, world, DT);
    bot = members.find((b) => !b.down && b.adv && world.dungeon.roles[b.id] === 'dps' && b.twin?.pose && b.brain?.target);
  }
  return { world, members, bot };
}

test("a Hollow boss's move: new to it she's often late to it, after seeing it a few times she sees it coming; and she keeps what she learned", () => {
  const was = Math.random;
  Math.random = seeded(77);
  try {
    const tally = { lateNew: 0, lateKnown: 0, hitNew: 0, hitKnown: 0 };
    // (Ten runs: with four the late count swung either way of the line by chance.)
    for (const seed of [41, 42, 43, 45, 46, 47, 48, 49, 50, 51]) {
      const { world, bot } = guildRun(seed);
      assert.ok(bot, 'a fight');
      const boss = { def: MOBS.chanterelle, hp: 1, x: 0, y: bot.body.y, cast: { name: 'Spore Test' } };
      const mind = world.guild.adv[bot.adv];
      // (New to Lady Chanterelle: nothing from her life off the screen.)
      delete mind.know.boss.chanterelle;
      for (let n = 0; n < 10; n++) {
        bot.hp = bot.stats.maxHp;
        boss.x = bot.body.x + 240;
        addZone(world, { kind: 'circle', x: bot.body.x, y: bot.body.y, w: 110, warn: 1.1, damage: 50, from: boss });
        const z = world.dungeon.zones.at(-1);
        const born = world.now;
        const hits = mind.know.boss.chanterelle?.casts?.['Spore Test']?.hit ?? 0;
        // (Her monster kept up, so she stays on it: the warning is all that moves her.)
        const m = bot.brain.target;
        const tick = () => {
          if (m) m.hp = Math.max(m.hp, m.def.hp * 0.8);
          updateWorld(world, DT, NONE);
          updateBots(world.bots, world, DT);
        };
        for (let i = 0; i < 90 && !(z.hit && z.after > 0.1); i++) tick();
        const hit = mind.know.boss.chanterelle.casts['Spore Test'].hit > hits;
        // (When she saw it coming: within the first two thirds of its warning, or late.)
        const late = (bot.lessons.zones.get(z) ?? born + 9) - born > z.warn * 0.7;
        if (n < 3) {
          tally.lateNew += late;
          tally.hitNew += hit;
        }
        if (n >= 7) {
          tally.lateKnown += late;
          tally.hitKnown += hit;
        }
        for (let i = 0; i < 60; i++) tick();
      }
      // (Hers, on the adventurer, saved with the guild.)
      assert.equal(mind.know.boss.chanterelle.casts['Spore Test'].seen, 10);
    }
    const say = JSON.stringify(tally);
    assert.ok(tally.lateNew >= 8, say);
    assert.ok(tally.lateKnown <= tally.lateNew * 0.7, say);
    assert.ok(tally.hitKnown <= tally.hitNew, say);
  } finally {
    Math.random = was;
  }
});

test('a boss fight seen out, won or wiped, adds to her feel for that boss', () => {
  const { world, bot } = guildRun(44);
  const boss = { def: MOBS.chanterelle, hp: 100, x: bot.body.x + 200, y: bot.body.y, cast: { name: 'Spore Test' } };
  world.mobs.push(boss);
  landed(bot, world, { from: boss, kind: 'circle', cast: 'Spore Test' }, false);
  const k = world.guild.adv[bot.adv].know.boss.chanterelle;
  const tries = k.tries;
  const mastery = k.mastery;
  boss.hp = 0;
  tickLessons(bot, world, bot.twin, DT);
  assert.equal(k.tries, tries + 1);
  assert.equal(k.wins, 1);
  assert.ok(k.mastery > mastery);
  world.mobs.splice(world.mobs.indexOf(boss), 1);
});

test('she learns whether you catch her passes, and passes more to someone who catches than to someone who never does', () => {
  // (`catches`: you catch them, or you let them fall; `known`: what she already thinks of you.)
  const run = (catches, known, seed = 5) => {
    const was = Math.random;
    Math.random = seeded(seed);
    try {
      const { world, pals } = byMob(8);
      if (known != null) for (const p of pals) mindOf(p, world).know.you = { catches: known, passes: 9, hurt: 0.2 };
      let passes = 0;
      for (let i = 0; i < 60 * 40; i++) {
        const m = pals[0].brain.target;
        if (m && m.hp > 0) {
          m.hp = Math.max(m.hp, m.def.hp * 0.5);
          world.body.x = m.x + (pals[0].body.x < m.x ? 50 : -50);
        }
        updateWorld(world, DT, NONE);
        updateParty(world.bots, world, DT);
        for (const p of pals) {
          if (p.hands?.passAt !== world.now) continue;
          passes++;
          if (catches && p.lessons?.pass) p.lessons.pass.m.lift = { by: 'you', at: world.now, chain: 1 };
        }
      }
      // (What the ones who passed think of your catching now.)
      const told = pals.map((p) => mindOf(p, world).know.you).filter((y) => y?.passes > 0);
      return { passes, catches: told.reduce((a, y) => a + y.catches, 0) / Math.max(1, told.length), odds: passOdds(pals[0], world) };
    } finally {
      Math.random = was;
    }
  };
  const yes = run(true);
  const no = run(false);
  assert.ok(yes.catches > 0.6 && no.catches < 0.4, `what she thinks of your catching: ${yes.catches.toFixed(2)} vs ${no.catches.toFixed(2)} (from 0.5)`);
  // (Over a few runs: one 40 s run is only a handful of passes either way.)
  const seeds = [5, 6, 7, 8];
  const catcher = seeds.map((s) => run(true, 1, s));
  const dropper = seeds.map((s) => run(false, 0, s));
  assert.ok(catcher[0].odds > dropper[0].odds * 2, `odds ${catcher[0].odds} vs ${dropper[0].odds}`);
  const sum = (list) => list.reduce((a, r) => a + r.passes, 0);
  assert.ok(sum(catcher) >= sum(dropper) * 2 && sum(catcher) >= 12, `passes ${sum(catcher)} vs ${sum(dropper)}`);
});

test("a healer who's seen you take a beating heals you sooner", () => {
  const { world, pals } = byMob(9);
  const bot = pals[0];
  const before = healYouAt(bot, world, 0.5);
  for (let i = 0; i < 60 * 30; i++) {
    const m = nearest(world);
    if (m) world.body.x = m.x + 40;
    if (i % 60 === 0) world.char.hp = Math.max(1, world.char.hp - world.stats.maxHp * 0.06);
    if (i % 600 === 599) world.char.hp = world.stats.maxHp;
    updateWorld(world, DT, NONE);
    updateParty(world.bots, world, DT);
  }
  const after = healYouAt(bot, world, 0.5);
  assert.ok(after > before + 0.08, `heals you below ${before.toFixed(2)} → ${after.toFixed(2)}`);
});

test('hit again and again in a few seconds she gets careful, and shakes it off after', () => {
  const { world, pals } = byMob(10);
  const bot = pals[0];
  for (let n = 0; n < 3; n++) {
    // (A blow on her: her HP down a little, three times over.)
    bot.hp -= Math.round(bot.stats.maxHp * 0.08);
    for (let i = 0; i < 20; i++) {
      updateWorld(world, DT, NONE);
      updateParty(world.bots, world, DT);
    }
  }
  assert.ok(careful(bot, world), 'careful');
  for (let i = 0; i < 60 * 14; i++) {
    bot.hp = bot.stats.maxHp;
    updateWorld(world, DT, NONE);
    updateParty(world.bots, world, DT);
  }
  assert.ok(!careful(bot, world), 'over it');
});

test("what's worked: her skills are scored by the damage they did, by what they were used on", () => {
  const { world, bot } = field('warrior', 12);
  for (let i = 0; i < 60 * 40; i++) {
    updateWorld(world, DT, NONE);
    updateParty(world.bots, world, DT);
  }
  const sk = mindOf(bot, world).know.skill ?? {};
  const scored = Object.entries(sk).filter(([, v]) => v > 0);
  assert.ok(scored.length >= 2, `scored ${JSON.stringify(sk)}`);
  const [id, f] = scored[0][0].split(':');
  const fight = { boss: f === 'boss', pack: f === 'pack' ? 3 : 1 };
  const best = scored.sort((a, b) => b[1] - a[1]);
  const top = best[0][0].split(':')[0];
  const low = best.at(-1)[0].split(':')[0];
  if (best[0][0].endsWith(`:${f}`) && best.at(-1)[0].endsWith(`:${f}`) && top !== low) assert.ok(worked(bot, world, top, fight) > worked(bot, world, low, fight));
  assert.ok(id);
});

// ---------- Orders (2026-12-06) ----------

const run = (world, secs, each = () => {}) => {
  for (let i = 0; i < 60 * secs; i++) {
    each(i);
    updateWorld(world, DT, NONE);
    updateParty(world.bots, world, DT);
  }
};

test('Focus!: everyone on the monster you face, till it is down', () => {
  const { world, pals } = byMob(13);
  const m = nearest(world);
  world.body.x = m.x - 60;
  world.body.facing = 1;
  assert.equal(giveOrder(world, 'focus'), 'focus');
  const want = world.pings.at(-1).mob;
  // (Over a second, not one frame: one may be finishing a move on another at any single moment.)
  const on = pals.map(() => 0);
  run(world, 2, (i) => {
    want.hp = Math.max(want.hp, want.def.hp * 0.5);
    if (i >= 60) pals.forEach((p, k) => (on[k] += p.brain.target === want));
  });
  pals.forEach((p, k) => assert.ok(on[k] >= 30, `${p.name} on it (${on[k]} of 60 frames)`));
});

test('Regroup!: they drop what they are doing and come back to you', () => {
  const { world, pals } = byMob(14);
  // (You walk off from the fight.)
  world.body.x = Math.max(60, world.body.x - 420);
  assert.equal(giveOrder(world, 'regroup'), 'regroup');
  let back = 0;
  run(world, 6, () => {
    back = pals.filter((p) => Math.abs(p.body.x - world.body.x) < 70 && Math.abs(p.body.y - world.body.y) < 50).length;
  });
  assert.ok(back === pals.length || pals.every((p) => !p.regroup), `back with you: ${back} of ${pals.length}`);
  for (const p of pals) assert.ok(Math.abs(p.body.x - world.body.x) < 120, `${p.name} by you (${Math.round(p.body.x - world.body.x)} px)`);
});

test('Stay back: they fight only what comes at you or at them, stay by you, and never run off after a launch', () => {
  const { world, pals } = byMob(15);
  assert.equal(giveOrder(world, 'back'), 'back');
  let far = 0;
  let wrong = 0;
  let passes = 0;
  run(world, 20, (i) => {
    // (A few seconds to walk back to you first.)
    if (i < 180) return;
    for (const p of pals) {
      if (Math.abs(p.body.x - world.body.x) > 260) far++;
      const t = p.brain.target;
      if (t && t.hp > 0 && p.twin?.pose && !(Math.abs(t.x - world.body.x) < 170 || Math.abs(t.x - p.body.x) < 90)) wrong++;
      if (p.hands?.passAt === world.now) passes++;
    }
  });
  assert.ok(far < 60, `away from you ${far} ticks`);
  assert.equal(wrong, 0, 'fighting something far off');
  assert.equal(passes, 0, 'no launches for a catch');
});

test('All out!: every skill they have, each the moment it is back; the same order again calls it off', () => {
  const presses = (order, seed = 3, mob = 16) => {
    const was = Math.random;
    Math.random = seeded(seed);
    try {
      const { world, pals } = byMob(mob);
      if (order) giveOrder(world, order);
      let n = 0;
      const seen = new Map();
      const kinds = new Set();
      run(world, 25, () => {
        for (const p of pals) {
          const t = p.lessons?.trial;
          if (t && seen.get(p) !== t) {
            seen.set(p, t);
            kinds.add(`${p.id}:${t.key.split(':')[0]}`);
            n++;
          }
        }
      });
      return { n, kinds: kinds.size, world };
    } finally {
      Math.random = was;
    }
  };
  // (Three fights added up: in any one, chance can leave them few chances to use a skill at all.)
  const sum = (order) => [[3, 16], [4, 17], [5, 18]].map(([s, m]) => presses(order, s, m)).reduce((a, r) => ({ n: a.n + r.n, kinds: a.kinds + r.kinds, world: r.world }), { n: 0, kinds: 0 });
  const easy = sum(null);
  const all = sum('allout');
  // (Their skills wait on their cooldowns either way: All out! uses each the moment it's back.)
  assert.ok(all.n > easy.n && all.kinds >= easy.kinds, `skills: ${all.n} (${all.kinds} kinds) all out vs ${easy.n} (${easy.kinds}) their own way`);
  assert.equal(stanceOf(all.world), 'allout');
  giveOrder(all.world, 'allout');
  assert.equal(stanceOf(all.world), null);
});

test('V: a tap pings as ever; held, an arrow gives an order and the wheel has the arrows', () => {
  const { world } = byMob(17);
  const state = {};
  const frame = (held, pressed) => orderInput(state, world, { held: new Set(held), pressed: new Set(pressed) }, DT);
  // A tap.
  frame(['KeyV'], ['KeyV']);
  frame([], []);
  assert.equal(world.pings?.length, 1, 'a ping');
  // Held, then ↓.
  assert.equal(frame(['KeyV'], ['KeyV']), false);
  for (let i = 0; i < 12; i++) frame(['KeyV'], []);
  assert.equal(frame(['KeyV', 'ArrowDown'], ['ArrowDown']), true, 'the arrows are the wheel\'s');
  assert.equal(stanceOf(world), 'back');
  frame([], []);
  assert.equal(world.pings.length, 1, 'no ping from a hold');
});

test('Stay back in a dungeon: the damage dealers and the healer leave the boss and come to you, the tank keeps it', () => {
  const { world, members } = guildRun(46);
  const fight = world.mobs.find((m) => m.hp > 0 && m.engaged) ?? world.mobs.find((m) => m.hp > 0);
  world.body.x = Math.max(60, fight.x - 380);
  giveOrder(world, 'back');
  for (let i = 0; i < 60 * 6; i++) {
    fight.hp = Math.max(fight.hp, fight.def.hp * 0.5);
    updateWorld(world, DT, NONE);
    updateBots(world.bots, world, DT);
  }
  for (const b of members) {
    if (b.down) continue;
    const role = world.dungeon.roles[b.id];
    const d = Math.abs(b.body.x - world.body.x);
    if (role === 'tank') continue;
    assert.ok(d < 140, `${b.name} (${role}) by you: ${Math.round(d)} px`);
  }
});

// ---------- Life with you (2026-12-06) ----------

// You on a quiet field (nothing to fight) with adventurer companions (Bram, Maribel), the real guild.
function quiet(seed = 21, n = 2) {
  const rng = seeded(seed);
  const world = createWorld(makeBotCharacter(rng, { name: 'Me', level: 30, jobs: ['warrior'] }));
  world.log = () => {};
  world.god = true;
  loadMap(world, 'woods', 'start');
  world.mobs = [];
  world.spawner.slots = [];
  world.bots = createBots(world, rng, { clock: () => new Date(2026, 9, 28, 20, 0) });
  world.bots.list = world.bots.list.filter((b) => b.adv);
  attachGuild(world, world.bots);
  const pals = ['bram', 'maribel'].slice(0, n).map((adv, i) => {
    const p = recruitBot(world.bots, world, { level: 30, jobs: [i ? 'moonmoth' : 'warrior'] });
    p.adv = adv;
    joinParty(world.bots, p, world);
    return p;
  });
  run(world, 1);
  return { world, pals };
}

test('with nothing to fight they walk with you, each at her own spot by your side; and hunt only round you', () => {
  const { world, pals } = quiet(21);
  // (You walk off a good way.)
  const from = world.body.x;
  const to = Math.min(world.map.width - 100, from + 500);
  run(world, 6, () => {
    world.body.x += Math.sign(to - world.body.x) * Math.min(2.5, Math.abs(to - world.body.x));
  });
  run(world, 3);
  for (const p of pals) assert.ok(Math.abs(p.body.x - world.body.x) < 140 && Math.abs(p.body.y - world.body.y) < 60, `${p.name} came along (${Math.round(p.body.x - world.body.x)} px)`);
  assert.notEqual(Math.round(pals[0].body.x), Math.round(pals[1].body.x), 'each her own spot');
  for (const p of pals) assert.ok(Math.abs(p.body.x - world.body.x) >= 30, `${p.name} a clear step from you, not in you (${Math.round(p.body.x - world.body.x)} px)`);
  // A monster far off isn't theirs to go after.
  const far = spawnMob(world.map, { mob: 'snailbun', x: world.body.x > world.map.width / 2 ? 40 : world.map.width - 40, y: world.map.groundY });
  if (Math.abs(far.x - world.body.x) > 420) {
    world.mobs.push(far);
    run(world, 3);
    for (const p of pals) assert.notEqual(p.brain.target, far, `${p.name} stays round you`);
  }
});

test('you stop a while: they turn to you, and each now and then does something of her own', () => {
  const { world, pals } = quiet(22);
  const acts = new Map(pals.map((p) => [p, new Set()]));
  let turned = 0;
  run(world, 40, () => {
    world.body.vx = 0;
    for (const p of pals) {
      if (p.twin?.pose?.kind?.startsWith('em')) acts.get(p).add(p.twin.pose.kind);
      if (!p.twin?.pose && Math.sign(world.body.x - p.body.x) === p.twin?.body.facing) turned++;
    }
  });
  for (const p of pals) assert.ok(acts.get(p).size >= 1, `${p.name} did something of her own (${[...acts.get(p)]})`);
  assert.ok(turned > 60 * 40 * 0.4, 'mostly turned to you');
  // Moving on, they stop.
  for (const p of pals) p.idleIn = 0.01;
  run(world, 1, () => (world.body.vx = 120));
  for (const p of pals) assert.equal(p.idleIn, null, `${p.name} comes along instead`);
});

test('your emote is answered in kind, with her own move and face (no made-up line)', () => {
  const { world, pals } = quiet(23);
  const said = world.partyLog?.length ?? 0;
  let answered = null;
  for (let i = 0; i < 8 && !answered; i++) {
    world.now += 3;
    partyEmote(world, EMOTES.find((e) => e.id === 'dance'));
    answered = pals.find((p) => p.twin.pose?.kind === 'emdance');
    run(world, 0.2);
  }
  assert.ok(answered, 'one of them dances along');
  assert.equal(answered.twin.emote?.face, 'giggle');
  assert.equal(world.partyLog?.length ?? 0, said, 'nothing said for it');
});

test('her face shows what happens: delight at a long juggle, worry when you are low, joy when a boss falls (and a cheer)', () => {
  const { world, pals } = quiet(24, 1);
  const [p] = pals;
  react(p, world, 'chain');
  assert.equal(p.twin.emote.face, 'excited');
  run(world, 2);
  assert.equal(p.twin.emote, null, 'wears off');
  world.char.hp = 1;
  run(world, 0.1);
  assert.equal(p.twin.emote?.face, 'sad');
  world.char.hp = world.stats.maxHp;
  run(world, 2);
  react(p, world, 'win');
  let cheered = false;
  run(world, 2, () => (cheered ||= p.twin.pose?.kind === 'emcheer'));
  assert.ok(cheered, 'a cheer once free');
});

test('what really happens with you she keeps, and brings up later in her own words', () => {
  const { world, pals } = quiet(25, 1);
  const [p] = pals;
  const s = world.guild.adv[p.adv];
  shared(p, world, 'savedMe');
  const m = s.mem.find((x) => x.kind === 'savedMe');
  assert.ok(m && m.who.includes('you'), 'kept, as something with you');
  // (said her way: Bram's or everyone's words for it, data/adventurer-lines.js)
  s.mem = [m];
  Object.assign(s, { met: true, injured: 0 });
  Object.assign(s.needs, { energy: 0.8, food: 0.8 });
  let text = '';
  for (let i = 0; i < 40 && !text.includes(m.about.where); i++) text = lineFor(world.guild, p.adv, m.t + 0.5 + i * 0.01, { youName: 'Me', topic: 'news' })?.text ?? '';
  assert.ok(text.includes(m.about.where), `brought up: "${text}"`);
});

test("a boss move that caught her twice, cleared three times running: she's learned it, and says so later", () => {
  const { world, bot } = guildRun(47);
  const s = world.guild.adv[bot.adv];
  const boss = world.mobs.find((m) => m.def.boss) ?? { def: { boss: true, id: 'chanterelle', name: 'Chanterelle' }, hp: 1 };
  const zone = (t) => ({ kind: 'circle', from: boss, cast: 'Test Spin', castAt: t });
  let t = 1000;
  for (const hit of [true, true, false, false, false, false]) landed(bot, world, zone(t++), hit);
  const m = s.mem.find((x) => x.kind === 'learned');
  assert.ok(m && m.about.move === 'Test Spin', 'kept as learned');
});

test('your companions never say anything made up: all their words are their own lines', async () => {
  const fs = await import('node:fs');
  for (const f of ['party.js', 'grouping.js', 'teamwork.js', 'coop-life.js', 'orders.js']) {
    const src = fs.readFileSync(new URL(`../src/world/${f}`, import.meta.url), 'utf8');
    assert.ok(!/sayOneOf\(/.test(src), `${f}: no made-up lines`);
  }
});

test("the party panel shows each companion's real way of fighting: the trait that shapes her fight most", async () => {
  const { fightWay } = await import('../src/world/companions/brain.js');
  const { ADVENTURER_BY_ID } = await import('../src/data/adventurers.js');
  const seen = new Set();
  for (const a of Object.values(ADVENTURER_BY_ID)) {
    const way = fightWay({ adv: a.id });
    assert.ok(way?.label && way.text && way.color, `${a.name} has one`);
    seen.add(way.label);
  }
  assert.ok(seen.size >= 4, `not all the same (${[...seen]})`);
  assert.equal(fightWay({}), null);
});

test('companions with a mount ride it to get about with you, as you ride yours; off to fight, and when you stop', () => {
  const { world, pals } = quiet(26);
  for (const p of pals) p.mountId = 'bun';
  const on = new Set();
  run(world, 6, () => {
    world.body.x = Math.min(world.map.width - 80, world.body.x + 2);
    for (const p of pals) if (p.riding) on.add(p);
  });
  assert.equal(on.size, pals.length, 'each got on hers');
  for (const p of pals) assert.equal(p.twin.riding?.id, 'bun', `${p.name} rides it the way you do (her own fighter world)`);
  // A monster by you: off to fight it.
  const m = spawnMob(world.map, { mob: 'snailbun', x: world.body.x + 60, y: world.map.groundY });
  world.mobs.push(m);
  run(world, 2, () => (m.hp = Math.max(m.hp, 1)));
  for (const p of pals) assert.equal(p.riding, null, `${p.name} got off to fight`);
  // Quiet again, you stand still: they stay off (on foot by you).
  world.mobs = [];
  run(world, 6);
  for (const p of pals) assert.equal(p.riding, null, `${p.name} on foot while you stand about`);
});
