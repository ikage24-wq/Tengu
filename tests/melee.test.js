// Melee combos: basic attacks chain through a weapon's steps into a finisher, blows land as the
// blade cuts (not when the key is pressed), launchers pop monsters up, the warrior's combo skills
// carry on step by step, and once a blow lands you can move or cut in with a skill.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { createWorld, updateWorld, loadMap, hurtPlayer } from '../src/world/world.js';
import { createCharacter, gainExp, advanceJob } from '../src/core/character.js';
import { makeEquip } from '../src/core/items.js';
import { spawnMob } from '../src/world/mobs.js';
import { COMBOS, PATH_COMBOS, PATH_VARIANTS, planCombo, MAX_STOP, pathOf, gaugeOf } from '../src/world/melee.js';
import { JOBS } from '../src/data/jobs.js';
import { MOVES, moveAt } from '../src/render/moves.js';
import { cast } from '../src/world/combat.js';
import { addItem } from '../src/core/inventory.js';

const DT = 1 / 60;
const idle = { held: new Set(), pressed: new Set(), locked: false };

// A level 25 warrior in Mossy Woods with a row of very sturdy boars in front.
function arena(weapon = 'sword_0') {
  const c = createCharacter('W', {});
  gainExp(c, 4e6);
  advanceJob(c, 'warrior');
  c.equipment.weapon = makeEquip(weapon, {});
  const w = createWorld(c);
  loadMap(w, 'woods', 'west');
  w.god = true;
  w.spawner.slots = [];
  w.mobs = [];
  for (const x of [330, 350, 370]) {
    const m = spawnMob(w.map, { mob: 'boarlet', x, y: w.map.groundY });
    m.def = { ...m.def, hp: 1e9, eva: 0, aggro: false, speed: 0 };
    m.hp = 1e9;
    w.mobs.push(m);
  }
  Object.assign(w.body, { x: 300, y: w.map.groundY, facing: 1, onGround: true });
  for (let i = 0; i < 10; i++) updateWorld(w, DT, idle);
  return w;
}

// (The tests of the other jobs' skills, cast free with no cooldown, went with the Thief's old kit,
// 2026-12-05: every job's skills are hotbar skills with cooldowns now.)

const run = (w, seconds, input = idle) => {
  for (let i = 0; i < seconds * 60; i++) updateWorld(w, DT, input);
};

// Waits out the move in play and its beat of recovery (no cooldowns: never more than a moment).
const settle = (w) => {
  let i = 0;
  for (; i < 300 && w.now < Math.max(w.skillReadyAt ?? 0, w.basicReadyAt ?? 0); i++) updateWorld(w, DT, idle);
  assert.ok(i < 300, 'free again within five seconds');
};

test('bare hands mix their blows too, and every new swing and shot is drawn', () => {
  const fists = PATH_VARIANTS.fists.flat().map((s) => s.move);
  for (const m of ['headbutt', 'flyingkick', 'haymaker', 'cartwheel']) assert.ok(fists.includes(m), `${m} is a bare-handed blow`);
  const all = Object.values(PATH_VARIANTS).flat(2).map((s) => s.move);
  for (const m of ['bwshove', 'bwcage', 'tpturn']) assert.ok(all.includes(m), `${m} is in a pool`);
  for (const m of all) assert.ok(MOVES[m], `${m} is drawn`);
});

test('a blow lands when the blade cuts, and you step into it', () => {
  const w = arena();
  const m = w.mobs[0];
  // (A step back from the boar: at 30 px its half of 24 already overlapped her, and since
  // 2026-12-03 she stops short of touching (world/melee.js PRESS), so there was no room to step.)
  w.body.x = 285;
  const x = w.body.x;
  updateWorld(w, DT, { held: new Set(), pressed: new Set(['KeyZ']), locked: false });
  assert.equal(m.hp, 1e9, 'nothing yet, still winding up');
  // (After it lands she's pushed back a touch, so the step is read at its furthest.)
  let far = x;
  for (let i = 0; i < 15; i++) {
    updateWorld(w, DT, idle);
    far = Math.max(far, w.body.x);
  }
  assert.ok(m.hp < 1e9, 'the cut landed');
  assert.ok(far > x, 'stepped forward');
});

// Records the hit-stop each blow asks for (tests never spend it, so it's read and cleared every tick).
function stops(w, frames) {
  const seen = [];
  const m = w.mobs[0];
  let last = m.hp;
  const random = Math.random;
  Math.random = () => 0.99; // always hit, never crit
  try {
    for (let i = 0; i < frames; i++) {
      w.hitstop = 0;
      updateWorld(w, DT, idle);
      if (m.hp < last) seen.push({ stop: w.hitstop, slowmo: w.slowmo ?? 0 });
      last = m.hp;
      w.slowmo = 0;
    }
  } finally {
    Math.random = random;
  }
  return seen;
}

// (The flurry's world-stops and the Link off a finisher are tested no more since 2026-12-05: they
// belong to the old combo skills, and the last of those, the Moon Moth's, went with her kit. Every
// skill now is a hotbar skill with its own clock.)

test('no freeze runs past MAX_STOP, not even the finisher', () => {
  const w = arena();
  const hold = { held: new Set(['KeyZ']), pressed: new Set(), locked: false };
  let worst = 0;
  for (let i = 0; i < 260; i++) {
    w.hitstop = 0;
    updateWorld(w, DT, i < 200 ? hold : idle);
    worst = Math.max(worst, w.hitstop ?? 0);
  }
  assert.ok(worst > 0, 'blows landed');
  assert.ok(worst <= MAX_STOP, `stop ${worst}`);
});

test('a blow that hits many monsters stops once, not once per monster', () => {
  const w = arena();
  for (let i = 0; i < 3; i++) updateWorld(w, DT, idle);
  w.combo = 1;
  w.comboUntil = w.now + 1;
  const s = stops(w, 1);
  assert.equal(s.length, 0);
  updateWorld(w, DT, { held: new Set(), pressed: new Set(['KeyZ']), locked: false });
  const hit = stops(w, 60);
  assert.ok(hit.length >= 1);
  assert.ok(hit[0].stop <= MAX_STOP, 'the cleave over three boars stops for its own length');
});

test('once a blow lands, moving cuts the follow-through short and skills can cut in', () => {
  const w = arena();
  w.char.skills.earthsplitter = 5;
  w.char.mp = 999;
  updateWorld(w, DT, { held: new Set(), pressed: new Set(['KeyZ']), locked: false });
  run(w, 0.05);
  const x = w.body.x;
  updateWorld(w, DT, { held: new Set(['ArrowLeft']), pressed: new Set(), locked: false });
  assert.ok(w.attackTimer > 0, 'still winding up: no cancel before the blow');
  run(w, 0.2);
  assert.equal(cast(w, 'earthsplitter').ok, true, 'a skill cuts into the recovery');
  assert.equal(w.pose.kind, 'wrsplit', 'the chop plays');
  run(w, 0.6);
  const after = w.body.x;
  assert.ok(after >= x, 'never pushed back');
  for (let i = 0; i < 20; i++) updateWorld(w, DT, { held: new Set(['ArrowLeft']), pressed: new Set(), locked: false });
  assert.ok(w.body.x < after, 'walking away after the blows');
});

// A Novice with a bow in Mossy Woods, sturdy boars a little way off.
function range(weapon = 'bow_0') {
  const w = arena(weapon);
  w.mobs.forEach((m, i) => (m.x = 420 + i * 30));
  return w;
}

test('bow shots chain into a combo, fly to their target, and land when they arrive', () => {
  const w = range();
  const m = w.mobs[0];
  const x = w.body.x;
  const seen = [];
  const hold = { held: new Set(['KeyZ']), pressed: new Set(), locked: false };
  let firstHit = null;
  for (let i = 0; i < 120; i++) {
    updateWorld(w, DT, hold);
    if (w.pose && seen.at(-1)?.step !== w.combo) seen.push({ step: w.combo, move: w.pose.kind });
    if (firstHit == null && m.hp < 1e9) firstHit = i;
  }
  assert.deepEqual(seen.slice(0, 3).map((s) => s.move), COMBOS.bow.map((s) => s.move));
  assert.ok(firstHit > 16, `the arrow took time to arrive (frame ${firstHit})`);
});

test('the finishing arrow pierces the whole line', () => {
  const w = range();
  const hold = { held: new Set(['KeyZ']), pressed: new Set(), locked: false };
  for (let i = 0; i < 150; i++) updateWorld(w, DT, hold);
  assert.equal(w.mobs.filter((m) => m.hp < 1e9).length, 3, 'all three in the line got hit');
});

// (The Warrior's skills are hotbar skills with cooldowns since 2026-12-04, the player: "It will be a
// hotbar cooldown skills, more mmo like". The other jobs' skills keep the old rule: free again the
// moment their motion is done.)
test("a hotbar skill can't be recast while it plays or on its cooldown, even by moving; basic attacks still flow into skills", () => {
  const w = arena('sword_0');
  w.char.skills.earthsplitter = 10;
  w.char.skills.whirligig = 10;
  w.char.mp = 9999;
  assert.ok(cast(w, 'earthsplitter').ok);
  run(w, 0.2);
  assert.ok(!cast(w, 'earthsplitter').ok, 'not again while it plays');
  const left = { held: new Set(['ArrowLeft']), pressed: new Set(), locked: false };
  run(w, 1);
  for (let i = 0; i < 3; i++) updateWorld(w, DT, left);
  assert.equal(cast(w, 'earthsplitter').reason, 'cooldown', 'walking never skips the cooldown');
  run(w, 12);
  // A basic swing flows straight into a skill once its blow has landed.
  Object.assign(w.body, { x: 300, facing: 1 });
  updateWorld(w, DT, { held: new Set(), pressed: new Set(['KeyZ']), locked: false });
  run(w, 0.35);
  const wv = cast(w, 'whirligig');
  assert.ok(wv.ok, `weaved in after the swing (${wv.reason})`);
});

test('one press of a skill key casts it once, even held a moment or pressed mid-swing', () => {
  for (const midSwing of [false, true]) {
    const w = arena();
    w.char.skills.earthsplitter = 10;
    w.char.hotkeys.KeyA = { skill: 'earthsplitter' };
    w.char.baseMp = 99999;
    w.char.mp = 99999;
    let casts = 0;
    let last = w.char.mp;
    const tick = (input) => {
      updateWorld(w, DT, input);
      if (w.char.mp < last - 1) casts++;
      last = w.char.mp;
    };
    if (midSwing) tick({ held: new Set(), pressed: new Set(['KeyZ']), locked: false });
    tick({ held: new Set(['KeyA']), pressed: new Set(['KeyA']), locked: false });
    for (let i = 0; i < 15; i++) tick({ held: new Set(['KeyA']), pressed: new Set(), locked: false });
    for (let i = 0; i < 120; i++) tick(idle);
    assert.equal(casts, 1, `one cast${midSwing ? ' (pressed mid-swing)' : ''}`);
  }
});

// ---------- The warrior's level 30 paths ----------

// (Retired for now, 2026-12-04, the player: "retire them for now".)
test("the warrior's two paths are retired: nobody advances into them, and anyone on one plays on as a Warrior", async () => {
  const { updateRetiredJobs } = await import('../src/core/save.js');
  const w = arena();
  w.char.quests.warrior_trial = { state: 'done', kills: {} };
  for (const job of ['stormwall', 'tempest']) assert.equal(advanceJob(w.char, job), false, `never ${job}`);
  for (const old of ['stormwall', 'tempest', 'paladin', 'berserker']) {
    const c = createCharacter('W', {});
    gainExp(c, 4e6);
    c.job = old;
    const level = c.level;
    updateRetiredJobs(c);
    assert.equal(c.job, 'warrior', `${old} plays on as a Warrior`);
    assert.equal(c.level, level, 'keeps the level');
  }
});

// The warrior paths' skills are procs too (see data/skills.js). Runs `fn` with fixed dice: low
// rolls make every proc go off (and every blow hit and crit), high ones none.
function dice(value, fn) {
  const random = Math.random;
  Math.random = () => value;
  try {
    return fn();
  } finally {
    Math.random = random;
  }
}
// Plays the path's combo finisher (the first combo is always the path's own).
function finisher(w) {
  w.combo = PATH_VARIANTS[w.char.job].length - 2;
  w.comboUntil = w.now + 1;
  updateWorld(w, DT, press('KeyZ'));
}

test('no skill has a level limit: every skill of a path can be learned from the start', async () => {
  const { canLearn } = await import('../src/core/character.js');
  const { SKILLS } = await import('../src/data/skills.js');
  for (const s of Object.values(SKILLS)) assert.equal(s.minLevel, undefined, s.id);
  // (The Warrior's paths have no skills of their own since 2026-12-04: her new ones, all learnable
  // from the start.)
  const w = arena();
  w.char.sp = 5;
  for (const id of ['whirligig', 'bullrush', 'earthsplitter', 'battleshout', 'swordboomerang', 'leapslam']) assert.ok(canLearn(w.char, id), id);
});

// ---------- Command combos, the hit counter, Links and finishers ----------

const press = (code) => ({ held: new Set([code]), pressed: new Set([code]), locked: false });

test('attacking out of a run is a dash attack', () => {
  const w = arena();
  w.body.x = 200;
  for (let i = 0; i < 30; i++) updateWorld(w, DT, { held: new Set(['ArrowRight']), pressed: new Set(), locked: false });
  updateWorld(w, DT, { held: new Set(['ArrowRight', 'KeyZ']), pressed: new Set(['KeyZ']), locked: false });
  assert.equal(w.pose.kind, 'wrslide');
});

test('the hit counter climbs with every hit you land and drops after a pause', () => {
  const w = arena();
  for (let i = 0; i < 10; i++) {
    updateWorld(w, DT, press('KeyZ'));
    run(w, 0.2);
  }
  assert.ok(w.hits >= 5, `counted (${w.hits})`);
  run(w, 3.5);
  assert.equal(w.hits, 0, 'dropped');
});

// ---------- Weight, Rage power, and Faith ----------


const shots = (w) => w.fx.filter((f) => f.kind === 'projectile' && f.t < 0.02).length;


test('an arrow flies at the monster it hits, and follows it as it moves', () => {
  // A shot heads for where its monster is now.
  const v = arena('bow_0');
  updateWorld(v, DT, press('KeyZ'));
  let arrow = null;
  for (let i = 0; i < 60 && !arrow; i++) {
    updateWorld(v, DT, idle);
    arrow = v.fx.find((f) => f.kind === 'projectile' && f.mob);
  }
  assert.ok(arrow, 'an arrow flies at a monster');
  arrow.mob.x += 40;
  updateWorld(v, DT, idle);
  assert.equal(Math.round(arrow.tx), Math.round(arrow.mob.x), 'it follows the monster');
});

// ---------- The Thunderguard's Charge ----------

test('the proc skills free their old hotkeys, and a real skill keeps its key', async () => {
  const { updateRetiredJobs } = await import('../src/core/save.js');
  const w = arena();
  w.char.hotkeys.KeyA = { skill: 'bedrock' };
  w.char.hotkeys.KeyS = { skill: 'whirligig' };
  w.char.skills.whirligig = 1;
  updateRetiredJobs(w.char);
  assert.equal(w.char.hotkeys.KeyA, null, 'a proc has no key');
  assert.deepEqual(w.char.hotkeys.KeyS, { skill: 'whirligig' }, 'a real skill keeps its key');
});





function mage() {
  const w = arena('wand_0');
  w.char.job = 'mage';
  w.char.base.int = 200;
  w.char.mp = 9999;
  w.char.baseMp = 99999;
  w.mobs.forEach((m, i) => (m.x = 420 + i * 30));
  for (let i = 0; i < 5; i++) updateWorld(w, DT, idle);
  return w;
}

test('no job can mash out its attacks: every skill plays its motion and a beat, basics keep a rhythm', async () => {
  const { SKILLS } = await import('../src/data/skills.js');
  // (Seeded, so a lucky run of quick swings can't make it flicker.)
  const random = Math.random;
  let seed = 11;
  Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  try {
  // (The Warrior's paths are retired for now, 2026-12-04.)
  const families = { warrior: ['warrior'] };
  const weapons = { warrior: 'sword_0' };
  for (const [label, fam] of Object.entries(families)) {
    const job = label;
    const weapon = weapons[label];
    const type = weapon.split('_')[0];
    const skills = Object.entries(SKILLS).filter(([, s]) => fam.includes(s.job) && ['attack', 'magic'].includes(s.type) && !s.fullGauge && !s.rageCost && (!s.weapons || s.weapons.includes(type)));
    for (const [id] of skills) {
      const w = arena(weapon);
      w.char.job = job;
      w.char.skills[id] = 20;
      w.char.hotkeys.KeyA = { skill: id };
      w.char.baseMp = 1e7;
      let casts = 0;
      let last = null;
      for (let i = 0; i < 6 * 60; i++) {
        w.char.mp = 1e7;
        updateWorld(w, DT, press('KeyA'));
        // (A dive's touchdown pose is the same cast landing, not another one: the Warrior's too.)
        if (w.pose && w.pose.since !== last && w.pose.kind !== 'landslam' && w.pose.kind !== 'wrplungeland') {
          casts++;
          last = w.pose.since;
        }
      }
      assert.ok(casts / 6 <= 2, `${job} ${id}: ${(casts / 6).toFixed(2)} casts a second when mashed`);
    }
    const w = arena(weapon);
    w.char.job = job;
    let moves = 0;
    let last = null;
    for (let i = 0; i < 6 * 60; i++) {
      updateWorld(w, DT, press('KeyZ'));
      if (w.pose && w.pose.since !== last) {
        moves++;
        last = w.pose.since;
      }
    }
    // (Since 2026-12-02, the DMC feel the player asked for ("ignore my rules for this"): a blow
    // that lands can be cancelled into the next move, every job, so mashing on a monster runs up to
    // 5 a second. Whiffs keep the old rhythm (tests/feel.test.js).)
    const cap = 5;
    assert.ok(moves / 6 <= cap, `${job}: ${(moves / 6).toFixed(2)} basic attacks a second when mashed`);
  }
  } finally {
    Math.random = random;
  }
});

test("potions can't be chugged by mashing their key", () => {
  const w = arena();
  addItem(w.char.inventory, 'red_potion', 50);
  w.char.hotkeys.Digit1 = { item: 'red_potion' };
  const count = () => w.char.inventory.use.filter((s) => s.id === 'red_potion').reduce((a, s) => a + s.qty, 0);
  const before = count();
  for (let i = 0; i < 60; i++) updateWorld(w, DT, press('Digit1'));
  assert.ok(before - count() <= 3, `${before - count()} potions in one second`);
  assert.ok(before - count() >= 2, 'but they still go down quickly');
});

// Holding attack and a direction together: you stay planted and keep swinging (the direction only
// turns the next swing round), instead of every swing being cut short into a burst of running.
test('holding attack and a direction swings on smoothly, planted, turning with the direction', () => {
  const w = arena();
  const hold = (dir) => ({ held: new Set(['KeyZ', dir]), pressed: new Set(), locked: false });
  updateWorld(w, DT, { held: new Set(['KeyZ', 'ArrowRight']), pressed: new Set(['KeyZ']), locked: false });
  // Between swings you stand your ground (the only beat out of a swing is the pause after a
  // finisher, standing still): never a step of walking, let alone a run.
  let walked = 0;
  for (let i = 0; i < 60 * 3; i++) {
    updateWorld(w, DT, hold('ArrowRight'));
    if (Math.abs(w.body.vx) > 8) walked++;
  }
  assert.equal(walked, 0, 'no walking or running between swings');
  // Turning round mid-combo: the next swing faces the other way, and stays facing it.
  const flips = [];
  for (let i = 0; i < 60 * 2; i++) {
    updateWorld(w, DT, hold('ArrowLeft'));
    if (flips.at(-1) !== w.body.facing) flips.push(w.body.facing);
  }
  assert.deepEqual(flips, [1, -1], `turned once, and stayed turned (${flips})`);
  // Letting go of attack, you walk off at once.
  const x = w.body.x;
  for (let i = 0; i < 30; i++) updateWorld(w, DT, { held: new Set(['ArrowLeft']), pressed: new Set(), locked: false });
  assert.ok(w.body.x < x - 20, 'walking away once attack is let go');
});

test('attacking out of a run is still a dash attack', () => {
  const w = arena();
  Object.assign(w.body, { x: 120 });
  for (let i = 0; i < 30; i++) updateWorld(w, DT, { held: new Set(['ArrowRight']), pressed: new Set(), locked: false });
  updateWorld(w, DT, { held: new Set(['ArrowRight', 'KeyZ']), pressed: new Set(['KeyZ']), locked: false });
  assert.equal(w.pose?.kind, 'wrslide');
});


// (The Tidecaller's Moonsong tests went with her, retired 2026-12-04.)

// A level 25 Moon Moth with daggers, in the arena.
function moonmoth() {
  const w = arena('dagger_0');
  const c = w.char;
  c.job = 'novice';
  assert.ok(advanceJob(c, 'moonmoth'));
  c.equipment.weapon = makeEquip('dagger_0', {});
  c.mp = 9999;
  c.baseMp = 99999;
  for (let i = 0; i < 5; i++) updateWorld(w, DT, idle);
  return w;
}
const attack = { held: new Set(['KeyZ']), pressed: new Set(['KeyZ']), locked: false };

test('the Thief plays her own string with any dagger, and her old Moondust, Umbra and Spool are gone', () => {
  const w = moonmoth();
  assert.equal(pathOf(w), 'moonmoth');
  assert.equal(gaugeOf(w.char), null, 'no gauge');
  for (let i = 0; i < 40; i++) updateWorld(w, DT, attack);
  assert.ok(!w.moondust && !w.umbra && !w.spool, 'nothing fills an old gauge');
  assert.equal(JOBS.eclipse.retired, 'moonmoth');
  assert.equal(JOBS.silkweaver.retired, 'moonmoth');
});

test('a thief flutter-jumps once in the air (Jump again), springing on with a little hop; others do not', () => {
  const press = { held: new Set(['Space']), pressed: new Set(['Space']), locked: false };
  const holdJump = { held: new Set(['Space']), pressed: new Set(), locked: false };
  const jump = (w) => {
    updateWorld(w, DT, press);
    for (let i = 0; i < 12; i++) updateWorld(w, DT, holdJump);
    const vyBefore = w.body.vy;
    updateWorld(w, DT, press);
    return { vyBefore, vy: w.body.vy, used: w.flutterUsed };
  };
  const w = moonmoth();
  const r = jump(w);
  assert.ok(r.vy < 0 && Math.abs(w.body.vx) >= 250, `she springs on with a little hop (vy ${Math.round(r.vyBefore)} -> ${Math.round(r.vy)}, vx ${Math.round(w.body.vx)})`);
  assert.ok(w.fx.some((f) => f.kind === 'mmflutter'), 'in a burst of moths');
  const again = w.body.vy;
  updateWorld(w, DT, press);
  assert.ok(w.body.vy >= again, 'only once in the air');
  for (let i = 0; i < 120; i++) updateWorld(w, DT, idle);
  assert.ok(w.body.onGround && !w.flutterUsed, 'landing gives it back');
  const v = arena('sword_0');
  jump(v);
  assert.ok(!v.flutterUsed, 'a warrior has no flutter jump');
});

// (The 2026-11-21 playthrough: a string of swings planned on one path, then carried on with another
// - a weapon swapped or put away mid-combo - read the old, shorter plan and crashed on the
// Thunderguard's fourth swing.)

test('a stale combo count from another weapon never crashes the Warrior jab', async () => {
  const { basicCombo } = await import('../src/world/melee.js');
  const w = arena('sword_0');
  Object.assign(w, { jab: 7, jabUntil: w.now + 5, combo: 3, comboPath: 'fists', comboUntil: w.now + 5 });
  assert.doesNotThrow(() => basicCombo(w));
  // (The jab string has five steps since 2026-12-03.)
  assert.ok(w.jab >= 0 && w.jab < 5, `jab step ${w.jab}`);
});
