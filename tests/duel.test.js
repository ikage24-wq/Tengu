// The duel (world/duel.js) and its rival brain (world/duelbrain.js), 2026-12-03.
import test from 'node:test';
import assert from 'node:assert/strict';
import { balanceChar } from '../tools/balance.mjs';
import { MAPS } from '../src/data/maps.js';
import { createDuel, tickDuel, DUEL, BREAK, COMBO_SCALE } from '../src/world/duel.js';
import { createBrain, think } from '../src/world/duelbrain.js';

const TICK = 1 / 60;
const NONE = { held: new Set(), pressed: new Set(), locked: false };
MAPS.zz_duel_test = {
  id: 'zz_duel_test', name: 'Duel Test', theme: 'woods', town: 'clover', width: 960, height: 420, groundY: 360,
  terrain: [[0, 360], [960, 360]], platforms: [], ropes: [], water: [],
  look: { blank: true, floor: 'plain', props: [], edges: null, drift: false, rainbow: 0, critters: [], sky: ['#fff', '#fff', '#fff'], far: '#fff', mid: '#fff', midTrim: '#fff', clouds: false, light: 'noon', propKeep: 0 },
  portals: [{ id: 'west', x: -400, y: 360, to: 'woods', toPortal: 'west' }],
  objects: [], npcs: [], deco: [], scenery: [], lamps: [], finds: [], nodes: [], springs: [], spawns: [],
};
const duel = () => {
  const d = createDuel(balanceChar('warrior', 50), balanceChar('warrior', 50), 'zz_duel_test');
  d.phase = 'fight';
  return d;
};
const keys = (held = [], pressed = []) => ({ held: new Set(held), pressed: new Set(pressed), locked: false });
// A's jab at B standing close, ticked until it's over.
function jab(d, ticks = 40) {
  d.b.body.x = d.a.body.x + 40;
  d.a.body.facing = 1;
  tickDuel(d, TICK, keys([], ['KeyZ']), NONE);
  for (let i = 0; i < ticks; i++) tickDuel(d, TICK, NONE, NONE);
}

test('a blow on her stand-in hurts the other fighter and carries her', () => {
  const d = duel();
  d.b.body.x = d.a.body.x + 40;
  d.a.body.facing = 1;
  tickDuel(d, TICK, keys([], ['KeyZ']), NONE);
  let reeled = false;
  for (let i = 0; i < 30; i++) {
    tickDuel(d, TICK, NONE, NONE);
    if (d.b.reel) reeled = true;
  }
  assert.ok(d.b.duelHp < DUEL.hp, 'her health went down');
  assert.ok(reeled, 'she reeled from it');
  assert.equal(d.stats.opens.length, 1);
});

test('reeling, her own keys do nothing', () => {
  const d = duel();
  d.b.body.x = d.a.body.x + 40;
  d.a.body.facing = 1;
  tickDuel(d, TICK, keys([], ['KeyZ']), NONE);
  while (!d.b.reel) tickDuel(d, TICK, NONE, NONE);
  const serial = d.b.stepSerial;
  tickDuel(d, TICK, NONE, keys([], ['KeyZ']));
  assert.equal(d.b.stepSerial, serial);
});

test('inside her dodge a blow passes through her', () => {
  const d = duel();
  d.b.body.x = d.a.body.x + 40;
  d.a.body.facing = 1;
  d.b.body.facing = -1;
  // (She dodges first, then the jab comes out inside the dodge's untouchable frames.)
  tickDuel(d, TICK, NONE, keys([], ['ShiftLeft']));
  tickDuel(d, TICK, keys([], ['KeyZ']), NONE);
  for (let i = 0; i < 12; i++) tickDuel(d, TICK, NONE, NONE);
  assert.equal(d.b.duelHp, DUEL.hp);
});

test('standing toe to toe, their bodies push apart', () => {
  const d = duel();
  d.b.body.x = d.a.body.x + 2;
  tickDuel(d, TICK, NONE, NONE);
  assert.ok(Math.abs(d.b.body.x - d.a.body.x) >= 37.9);
});

test('a knockout wins the round, two win the duel', () => {
  const d = duel();
  // (`a.foeMob` is B's stand-in in A's world: knocking it out knocks B out.)
  d.a.foeMob.hp = 0;
  tickDuel(d, TICK, NONE, NONE);
  assert.equal(d.phase, 'ko');
  assert.deepEqual(d.score, [1, 0]);
  for (let i = 0; i < 60 * (DUEL.ko + 0.1); i++) tickDuel(d, TICK, NONE, NONE);
  assert.equal(d.round, 2);
  assert.equal(d.b.duelHp, DUEL.hp, 'back to full for the next round');
  d.phase = 'fight';
  d.a.foeMob.hp = 0;
  tickDuel(d, TICK, NONE, NONE);
  for (let i = 0; i < 60 * (DUEL.ko + 0.1); i++) tickDuel(d, TICK, NONE, NONE);
  assert.equal(d.phase, 'over');
  assert.equal(d.winner, 0);
});

test('the rival brain beats someone who just stands there', () => {
  const d = createDuel(balanceChar('warrior', 50), balanceChar('warrior', 50), 'zz_duel_test');
  const br = createBrain(d, 1, { skill: 1, seed: 3 });
  for (let i = 0; i < 60 * 120 && d.phase !== 'over'; i++) {
    if (d.a.slowmo > 0) for (const w of [d.a, d.b]) w.slowmo -= TICK;
    tickDuel(d, TICK, NONE, think(br, TICK));
  }
  assert.equal(d.winner, 1);
});

// (2026-12-03: a combo's next press made while she was still in a long move (Rush, a sweep) ran out
// of the game's 0.3 s hold before the move let her go, and a third of its combos stopped at one hit.
// It presses again until it comes out now.)
test('the brain carries its combos through: openings on someone standing there run on into strings', () => {
  const d = createDuel(balanceChar('warrior', 50), balanceChar('warrior', 50), 'zz_duel_test');
  const br = createBrain(d, 1, { skill: 1, seed: 5 });
  for (let i = 0; i < 60 * 40 && d.phase !== 'over'; i++) {
    if (d.a.slowmo > 0) for (const w of [d.a, d.b]) w.slowmo -= TICK;
    tickDuel(d, TICK, NONE, think(br, TICK));
  }
  const combos = d.stats.combos.filter((c) => c.side === 0);
  const hits = combos.map((c) => c.hits);
  const mean = hits.reduce((a, b) => a + b, 0) / hits.length;
  assert.ok(combos.length >= 2, `${combos.length} combos`);
  assert.ok(mean >= 3, `mean ${mean.toFixed(2)} hits: ${hits.join(',')}`);
});

// (The player's pick, 2026-12-03: the double jump.)
test('in a duel she can jump once more in the air, once per jump, given back by the floor', () => {
  const d = duel();
  const a = d.a;
  tickDuel(d, TICK, keys(['Space'], ['Space']), NONE);
  for (let i = 0; i < 14; i++) tickDuel(d, TICK, keys(['Space']), NONE);
  assert.ok(!a.body.onGround);
  const before = a.body.vy;
  tickDuel(d, TICK, keys(['Space'], ['Space']), NONE);
  assert.ok(a.airJumped, 'second jump');
  assert.ok(a.body.vy < before - 200, 'up again');
  assert.equal(a.pose?.kind, 'wrairjump', 'the flip');
  assert.ok(a.fx.some((f) => f.kind === 'airring'), 'its ring of air');
  for (let i = 0; i < 4; i++) tickDuel(d, TICK, keys(['Space']), NONE);
  const v = a.body.vy;
  tickDuel(d, TICK, keys(['Space'], ['Space']), NONE);
  assert.ok(a.body.vy >= v, 'no third jump');
  for (let i = 0; i < 180 && !a.body.onGround; i++) tickDuel(d, TICK, NONE, NONE);
  tickDuel(d, TICK, NONE, NONE);
  assert.ok(a.body.onGround && !a.airJumped, 'the floor gives it back');
});

test('the double jump is for the duel only for now: not in the world until its maps are checked', async () => {
  const { DOUBLE_JUMP, canDoubleJump } = await import('../src/world/feel.js');
  assert.equal(DOUBLE_JUMP.world, false);
  assert.equal(canDoubleJump({ duel: null }), false);
});

test('a landed launcher can be jumped out of at once', async () => {
  const { wrCommitted } = await import('../src/world/melee.js');
  const w = { wrStep: true, pose: {}, now: 1, basicReadyAt: 2, recoverAt: 1.5, stepSerial: 7, confirmStep: 7, launchedStep: 7 };
  assert.equal(wrCommitted(w, 'jump'), false);
  assert.equal(wrCommitted({ ...w, launchedStep: 6 }, 'jump'), true);
});

// (The player's pick, 2026-12-03: recovery choices.)
test('knocked flat, an arrow held as she gets up rolls her that way, untouchable; nothing held, up in place', () => {
  for (const [held, kind] of [[null, null], ['away', 'wrrollback'], ['toward', 'wrroll']]) {
    const d = duel();
    d.b.body.x = d.a.body.x + 60;
    blowOnB(d, 100, { downT: 0.3, fallDir: 1, knockVx: 0 });
    assert.equal(d.b.reel?.kind, 'down');
    const x0 = d.b.body.x;
    const dir = held === 'away' ? 1 : held === 'toward' ? -1 : 0;
    const k = dir ? keys([dir > 0 ? 'ArrowRight' : 'ArrowLeft']) : NONE;
    let i = 0;
    for (; i < 60 && d.b.reel; i++) tickDuel(d, TICK, NONE, k);
    assert.equal(d.b.reel, null, 'up');
    if (!kind) {
      assert.ok(!d.b.dodge, 'up in place');
      continue;
    }
    assert.equal(d.b.pose?.kind, kind, held);
    assert.ok(d.b.invuln >= 0.25, 'untouchable');
    for (let j = 0; j < 20; j++) tickDuel(d, TICK, NONE, NONE);
    assert.ok(Math.sign(d.b.body.x - x0) === dir && Math.abs(d.b.body.x - x0) > 40, `${held}: moved ${(d.b.body.x - x0).toFixed(0)}`);
  }
});

test('knocked away onto her feet, an arrow held steers her a little', () => {
  const land = (k) => {
    const d = duel();
    blowOnB(d, 100, { air: 40, airV: 250, knockVx: 60, flat: false });
    for (let i = 0; i < 120 && d.b.reel; i++) tickDuel(d, TICK, NONE, k);
    return d.b.body.x;
  };
  const still = land(NONE);
  const away = land(keys(['ArrowRight']));
  const back = land(keys(['ArrowLeft']));
  assert.ok(away > still + 15 && back < still - 15, `${back.toFixed(0)} < ${still.toFixed(0)} < ${away.toFixed(0)}`);
});

test('jab helper sanity', () => {
  const d = duel();
  jab(d);
  assert.ok(d.b.duelHp < DUEL.hp);
});

// (2026-12-03: the hit flash was handed to the drawing in the wrong unit and every blow turned both
// fighters into white silhouettes. render/pixel.js blit lays white on at flash * 8.)
test('a hit only touches her with white, never a white silhouette', async () => {
  const { hitFlash, HIT_FLASH } = await import('../src/render/duel.js');
  for (const f of [0, 0.01, 0.05, 0.12, 0.3, 1]) assert.ok(Math.min(1, hitFlash(f) * 8) <= HIT_FLASH + 1e-9, `flash ${f}`);
  assert.ok(hitFlash(0.12) > 0, 'a fresh hit still shows');
});

// (A blow on B, straight onto her stand-in in A's world: it flashes, loses `dmg` and staggers.)
function blowOnB(d, dmg = 100, stun = { stagger: 0.5 }) {
  const m = d.a.foeMob;
  m.flash = (m.flash ?? 0) + 0.12;
  m.hp -= dmg;
  Object.assign(m, stun);
  tickDuel(d, TICK, NONE, NONE);
}

// (2026-12-03: her own jump lifted her stand-in, which then fell as a thrown monster does, so every
// jump in a duel froze her and landed her in a stagger.)
test('a plain jump is no reel: she rises her full jump and keeps control', () => {
  const d = duel();
  tickDuel(d, TICK, keys([], ['Space']), NONE);
  let top = d.a.body.y;
  for (let i = 0; i < 40; i++) {
    tickDuel(d, TICK, keys(['Space']), NONE);
    assert.equal(d.a.reel, null, `tick ${i}`);
    top = Math.min(top, d.a.body.y);
  }
  assert.ok(d.a.map.groundY - top > 60, `jumped ${d.a.map.groundY - top}`);
});

test('from the third blow of a combo, Dodge breaks her out into her own dodge', () => {
  const d = duel();
  blowOnB(d);
  blowOnB(d);
  tickDuel(d, TICK, NONE, keys([], ['ShiftLeft']));
  assert.ok(d.b.reel, 'two blows in: no way out yet');
  blowOnB(d);
  assert.ok(d.b.duelCombo.hits >= BREAK.hits);
  tickDuel(d, TICK, NONE, keys([], ['ShiftLeft']));
  assert.equal(d.b.reel, null, 'broke free');
  assert.ok(d.b.dodge && d.b.invuln > 0, 'out in her own dodge');
  assert.equal(d.stats.breaks[1], 1);
  // (Once in a while: caught again straight after, no second break yet.)
  for (let i = 0; i < 30; i++) tickDuel(d, TICK, NONE, NONE);
  for (let i = 0; i < 3; i++) blowOnB(d);
  tickDuel(d, TICK, NONE, keys([], ['ShiftLeft']));
  assert.ok(d.b.reel, 'still on cooldown');
});

test('Dodge just before she lands flat: a tech, she rolls up instead of lying there', () => {
  const d = duel();
  blowOnB(d, 100, { air: 30, airV: 50, juggleHits: 2, knockVx: 0, flat: true });
  assert.equal(d.b.reel?.kind, 'air');
  let teched = false;
  for (let i = 0; i < 120 && !teched; i++) {
    const m = d.a.foeMob;
    const near = m.airV < 0 && m.air < 12;
    tickDuel(d, TICK, NONE, near ? keys([], ['ShiftLeft']) : NONE);
    if (d.stats.techs[1]) teched = true;
  }
  assert.ok(teched, 'teched');
  assert.equal(d.b.reel, null);
  assert.ok(d.b.dodge, 'rolling');
});

test('without the tech she lands flat and lies there', () => {
  const d = duel();
  blowOnB(d, 100, { air: 30, airV: 50, juggleHits: 2, knockVx: 0, flat: true });
  let down = false;
  for (let i = 0; i < 120; i++) {
    tickDuel(d, TICK, NONE, NONE);
    if (d.b.reel?.kind === 'down') down = true;
  }
  assert.ok(down);
});

// (The combat remake from the pro footage, 2026-12-03: only an ender, a slam, a sweep, a knockdown
// blow or a throw lays her flat; any other knock-away she flips out of and lands on her feet.)
test('knocked up by an ordinary blow she lands on her feet, quickly back in it, not flat', () => {
  const d = duel();
  blowOnB(d, 100, { air: 40, airV: 200, juggleHits: 3, knockVx: 0, flat: false });
  assert.equal(d.b.reel?.kind, 'air');
  let down = false;
  let i = 0;
  for (; i < 120 && d.b.reel; i++) {
    tickDuel(d, TICK, NONE, NONE);
    if (d.b.reel?.kind === 'down') down = true;
  }
  assert.ok(!down, 'never flat');
  assert.equal(d.b.reel, null, 'back on her feet');
  assert.ok(d.b.body.onGround);
  // (Up about 0.55 s at most for this arc, then a 10-frame landing.)
  assert.ok(i < 50, `free after ${i} ticks`);
});

test('in a duel, which blows lay her flat: enders, slams, sweeps, knockdowns, throws (not the up throw)', async () => {
  const src = await import('node:fs').then((fs) => fs.readFileSync(new URL('../src/world/world.js', import.meta.url), 'utf8'));
  assert.match(src, /m\.flat = Boolean\(h\.big \|\| h\.spike \|\| h\.down \|\| h\.trip\)/);
  const grab = await import('node:fs').then((fs) => fs.readFileSync(new URL('../src/world/grab.js', import.meta.url), 'utf8'));
  assert.match(grab, /m\.flat = g\.kind !== 'up'/);
});

test('the longer a combo runs, the less each blow takes', () => {
  const d = duel();
  const took = [];
  for (let i = 0; i < 8; i++) {
    const before = d.b.duelHp;
    blowOnB(d, 200);
    took.push(Math.round(before - d.b.duelHp));
  }
  assert.equal(took[0], 200);
  assert.equal(took[1], 200);
  for (let i = COMBO_SCALE.from; i < took.length; i++) assert.ok(took[i] < took[i - 1], `blow ${i + 1}: ${took}`);
  assert.ok(took.at(-1) >= 200 * COMBO_SCALE.min - 1);
});

// ---------- The guard (world/guard.js, 2026-12-03) ----------
const GUARD_KEYS = keys(['KeyX']);
test('her guard up, a blow does her no harm and she does not reel; it slides her back a little', () => {
  const d = duel();
  d.b.body.x = d.a.body.x + 40;
  d.a.body.facing = 1;
  // (Up well before it, so it isn't a perfect guard.)
  for (let i = 0; i < 12; i++) tickDuel(d, TICK, NONE, GUARD_KEYS);
  assert.ok(d.b.guard, 'her guard went up');
  const x0 = d.b.body.x;
  tickDuel(d, TICK, keys([], ['KeyZ']), GUARD_KEYS);
  for (let i = 0; i < 30; i++) tickDuel(d, TICK, NONE, GUARD_KEYS);
  assert.equal(d.b.duelHp, DUEL.hp);
  assert.equal(d.b.reel, null);
  assert.ok(d.b.body.x > x0 + 4, 'slid back off the blow');
  assert.equal(d.stats.blocks[1], 1);
});

test('a grab goes straight through her guard', () => {
  const d = duel();
  d.b.body.x = d.a.body.x + 32;
  d.a.body.facing = 1;
  tickDuel(d, TICK, NONE, GUARD_KEYS);
  tickDuel(d, TICK, keys([], ['KeyC']), GUARD_KEYS);
  let caught = false;
  for (let i = 0; i < 30; i++) {
    tickDuel(d, TICK, NONE, GUARD_KEYS);
    if (d.b.reel) caught = true;
  }
  assert.ok(caught, 'the grab caught her');
});

test('her guard can\'t go up in the air, and her attacks wait a beat after she lets it down', () => {
  const d = duel();
  tickDuel(d, TICK, NONE, keys([], ['Space']));
  for (let i = 0; i < 6; i++) tickDuel(d, TICK, NONE, NONE);
  tickDuel(d, TICK, NONE, GUARD_KEYS);
  assert.equal(d.b.guard, null);
  const e = duel();
  tickDuel(e, TICK, NONE, GUARD_KEYS);
  tickDuel(e, TICK, NONE, GUARD_KEYS);
  const serial = e.b.stepSerial;
  tickDuel(e, TICK, NONE, keys([], ['KeyZ']));
  assert.equal(e.b.stepSerial, serial, 'no attack the tick she lets go');
});

test('out of her guard a dodge comes at once', () => {
  const d = duel();
  tickDuel(d, TICK, NONE, GUARD_KEYS);
  tickDuel(d, TICK, NONE, keys(['KeyX'], ['ShiftLeft']));
  assert.equal(d.b.guard, null);
  assert.ok(d.b.dodge, 'she dodged straight out of it');
});

// ---------- The dash (world/dash.js, 2026-12-03) ----------
test('a double tap toward her dashes: most of a third of the screen in a few frames', () => {
  const d = duel();
  const x0 = d.a.body.x;
  tickDuel(d, TICK, keys(['ArrowRight'], ['ArrowRight']), NONE);
  tickDuel(d, TICK, NONE, NONE);
  tickDuel(d, TICK, keys(['ArrowRight'], ['ArrowRight']), NONE);
  for (let i = 0; i < 8; i++) tickDuel(d, TICK, NONE, NONE);
  assert.ok(d.a.body.x - x0 > 90, `dashed ${d.a.body.x - x0} px`);
  assert.equal(d.a.pose?.kind, 'wrdash');
});

test('a double tap away from her hops back, still facing her', () => {
  const d = duel();
  const x0 = d.a.body.x;
  tickDuel(d, TICK, keys(['ArrowLeft'], ['ArrowLeft']), NONE);
  tickDuel(d, TICK, NONE, NONE);
  tickDuel(d, TICK, keys(['ArrowLeft'], ['ArrowLeft']), NONE);
  for (let i = 0; i < 14; i++) tickDuel(d, TICK, NONE, NONE);
  assert.ok(x0 - d.a.body.x > 50, `hopped ${x0 - d.a.body.x} px`);
  assert.equal(d.a.body.facing, 1);
});

test('two slow taps are only walking', () => {
  const d = duel();
  tickDuel(d, TICK, keys(['ArrowRight'], ['ArrowRight']), NONE);
  for (let i = 0; i < 20; i++) tickDuel(d, TICK, NONE, NONE);
  tickDuel(d, TICK, keys(['ArrowRight'], ['ArrowRight']), NONE);
  assert.equal(d.a.dashing ?? null, null);
});

// ---- The second four Warrior skills (2026-12-03, the player's picks: "Build 1, 2, 3 and 5") ----
test('Guard Breaker shatters a raised guard and its blow goes through; no guard again for a while', async () => {
  const { GUARD } = await import('../src/world/guard.js');
  const d = duel();
  d.b.body.x = d.a.body.x + 60;
  d.a.body.facing = 1;
  tickDuel(d, TICK, NONE, GUARD_KEYS);
  assert.ok(d.b.guard, 'her guard went up');
  tickDuel(d, TICK, keys([], ['KeyG']), GUARD_KEYS);
  assert.equal(d.a.stepKey, 'wrbreaker');
  let broke = false;
  for (let i = 0; i < 50; i++) {
    tickDuel(d, TICK, NONE, GUARD_KEYS);
    if (d.a.fx.concat(d.b.fx).some((f) => f.kind === 'guardbreak')) broke = true;
  }
  assert.ok(broke, 'the bubble burst');
  assert.ok(d.b.duelHp < DUEL.hp, 'and the blow hurt her');
  assert.equal(d.stats.guardBreaks[1], 1);
  assert.ok(d.b.guardBrokenUntil - d.b.now > 0 && GUARD.broken >= 1, 'no guard again yet');
});

test('Guard Breaker is slow to come: a readable beat before its blow', async () => {
  const { WR_SKILL_FRAMES } = await import('../src/world/melee.js');
  assert.ok(WR_SKILL_FRAMES.wrbreaker[0] >= 24, 'at least 24 frames up');
});

test('Comet Dive goes only from the air, and drives her down and forward', () => {
  const d = duel();
  const a = d.a;
  a.body.facing = 1;
  tickDuel(d, TICK, keys([], ['KeyT']), NONE);
  assert.notEqual(a.stepKey, 'wrcomet', 'not off the floor');
  tickDuel(d, TICK, keys(['Space'], ['Space']), NONE);
  for (let i = 0; i < 12; i++) tickDuel(d, TICK, keys(['Space']), NONE);
  const x0 = a.body.x;
  tickDuel(d, TICK, keys([], ['KeyT']), NONE);
  assert.equal(a.stepKey, 'wrcomet');
  assert.ok(a.body.vy > 300, 'dropping fast');
  for (let i = 0; i < 10; i++) tickDuel(d, TICK, NONE, NONE);
  assert.ok(a.body.x > x0 + 40, 'on a slant forward');
});

test('Petal Flip: untouchable through its start, off the floor and back', () => {
  const d = duel();
  const a = d.a;
  a.body.facing = 1;
  const x0 = a.body.x;
  tickDuel(d, TICK, keys([], ['KeyF']), NONE);
  assert.equal(a.stepKey, 'wrpetal');
  assert.ok(a.invuln >= 8 / 60, 'untouchable as it starts');
  for (let i = 0; i < 10; i++) tickDuel(d, TICK, NONE, NONE);
  assert.ok(!a.body.onGround, 'flipping in the air');
  for (let i = 0; i < 60; i++) tickDuel(d, TICK, NONE, NONE);
  assert.ok(a.body.onGround && a.body.x < x0 - 20, 'landed back from where she was');
});

test('Crescent Rise catches one jumping in over her head', () => {
  const d = duel();
  d.a.body.facing = 1;
  d.b.body.x = d.a.body.x + 50;
  tickDuel(d, TICK, NONE, keys(['Space'], ['Space']));
  // (Met as she comes down at her: up past her head, falling. Her blade only reaches over her head
  // because the skill carries her up into the air with it.)
  for (let i = 0; i < 60 && !(d.b.body.vy > 0 && d.a.body.y - d.b.body.y < 70); i++) tickDuel(d, TICK, NONE, keys(['Space']));
  assert.ok(d.a.body.y - d.b.body.y > 40, 'she is well up');
  tickDuel(d, TICK, keys([], ['KeyD']), NONE);
  assert.equal(d.a.stepKey, 'wrcrescent');
  for (let i = 0; i < 20; i++) tickDuel(d, TICK, NONE, NONE);
  assert.ok(d.b.duelHp < DUEL.hp, 'caught in the air');
});

test('Petal Flip beats a blow already coming: her jab passes through its start', () => {
  const d = duel();
  d.a.body.facing = 1;
  d.b.body.facing = -1;
  d.b.body.x = d.a.body.x + 50;
  tickDuel(d, TICK, NONE, keys([], ['KeyZ']));
  tickDuel(d, TICK, keys([], ['KeyF']), NONE);
  let hurt = false;
  for (let i = 0; i < 9; i++) {
    tickDuel(d, TICK, NONE, NONE);
    if (d.a.reel) hurt = true;
  }
  assert.equal(d.a.duelHp, DUEL.hp, 'untouched');
  assert.ok(!hurt, 'never reeled');
});

// The throw escape (2026-12-03, the player picked it): grab pressed back in time, both bounce apart.
function caught() {
  const d = duel();
  d.b.body.x = d.a.body.x + 40;
  d.a.body.facing = 1;
  tickDuel(d, TICK, keys([], ['KeyC']), NONE);
  for (let i = 0; i < 30 && d.a.grab?.phase !== 'hold'; i++) tickDuel(d, TICK, NONE, NONE);
  assert.equal(d.a.grab?.phase, 'hold', 'she caught her');
  assert.equal(d.b.reel?.kind, 'held');
  // (Past the catch's freeze: keys pressed in a freeze aren't read.)
  while (d.a.hitstop > 0 || d.b.hitstop > 0) tickDuel(d, TICK, NONE, NONE);
  return d;
}

test('grab pressed back right after being caught breaks the hold: both bounce apart, nobody hurt', () => {
  const d = caught();
  const gap0 = d.b.body.x - d.a.body.x;
  tickDuel(d, TICK, NONE, keys([], ['KeyC']));
  assert.equal(d.a.grab, null, 'she let go');
  assert.equal(d.b.reel, null, 'free');
  assert.equal(d.stats.throwTechs[1], 1);
  assert.ok(d.a.fx.some((f) => f.kind === 'throwtech'), 'the clap');
  for (let i = 0; i < 30; i++) tickDuel(d, TICK, NONE, NONE);
  assert.ok(d.b.body.x - d.a.body.x > gap0 + 60, `pushed apart (${Math.round(d.b.body.x - d.a.body.x)} px)`);
  assert.equal(d.b.duelHp, DUEL.hp, 'no harm');
  assert.equal(d.a.duelHp, DUEL.hp);
});

test('a throw pressed at once waits out the escape window; grab pressed too late is no escape', async () => {
  const { THROW_TECH } = await import('../src/world/grab.js');
  const d = caught();
  tickDuel(d, TICK, keys([], ['KeyC']), NONE);
  assert.equal(d.a.grab?.phase, 'hold', 'the throw waits');
  let n = 0;
  while (d.a.grab?.phase === 'hold' && n++ < 40) tickDuel(d, TICK, NONE, NONE);
  assert.ok(n * TICK >= THROW_TECH.tech - 0.1, 'until the window is out');
  assert.equal(d.a.grab?.phase, 'throw', 'then it goes');
  tickDuel(d, TICK, NONE, keys([], ['KeyC']));
  assert.ok(d.a.grab, 'too late: still hers');
  assert.equal(d.stats.throwTechs[1], 0);
});

// The perfect guard (2026-12-03, the player picked it): raised just as the blow lands.
function perfectSetup() {
  const d = duel();
  d.b.body.x = d.a.body.x + 40;
  d.a.body.facing = 1;
  tickDuel(d, TICK, keys([], ['KeyZ']), NONE);
  // (Her guard raised a frame or two before the jab's blow is due.)
  const due = Math.min(...d.a.strikes.map((s) => s.due));
  while (d.a.now < due - 3 / 60) tickDuel(d, TICK, NONE, NONE);
  for (let i = 0; i < 8; i++) tickDuel(d, TICK, NONE, GUARD_KEYS);
  return d;
}

test('a guard raised just as the blow lands is a perfect guard: a bright ring, no slide, no harm', () => {
  const d = perfectSetup();
  assert.equal(d.stats.perfects?.[1], 1, 'perfect');
  assert.ok(d.b.fx.some((f) => f.kind === 'guardperfect'), 'the ring');
  assert.equal(d.b.guardSlide, null, 'not slid back');
  assert.equal(d.b.duelHp, DUEL.hp);
});

test('out of a perfect guard her attack comes at once, even with the guard still held', () => {
  const d = perfectSetup();
  assert.ok(d.b.guard);
  tickDuel(d, TICK, NONE, keys(['KeyX'], ['KeyZ']));
  // (Pressed in its last frames of lock, it comes as the lock ends.)
  for (let i = 0; i < 3 && d.b.guard; i++) tickDuel(d, TICK, NONE, GUARD_KEYS);
  assert.equal(d.b.guard, null, 'the guard dropped');
  assert.ok(d.b.pose || d.b.strikes.length, 'and her jab is out');
});

test('a guard up for a while is no perfect guard', () => {
  const d = duel();
  d.b.body.x = d.a.body.x + 40;
  d.a.body.facing = 1;
  for (let i = 0; i < 12; i++) tickDuel(d, TICK, NONE, GUARD_KEYS);
  tickDuel(d, TICK, keys([], ['KeyZ']), GUARD_KEYS);
  for (let i = 0; i < 20; i++) tickDuel(d, TICK, NONE, GUARD_KEYS);
  assert.equal(d.stats.perfects?.[1] ?? 0, 0);
  assert.equal(d.stats.blocks[1], 1);
});

test('keys pressed in a hit freeze are read as it ends', () => {
  const d = caught();
  tickDuel(d, TICK, keys([], ['KeyZ']), NONE);
  d.a.hitstop = d.b.hitstop = 3 / 60;
  tickDuel(d, TICK, NONE, keys([], ['KeyC']));
  while (d.a.hitstop > 0 || d.b.hitstop > 0) tickDuel(d, TICK, NONE, NONE);
  tickDuel(d, TICK, NONE, NONE);
  assert.equal(d.stats.throwTechs[1], 1, 'the escape pressed in the freeze still broke it');
});

// High and low (2026-12-03, the player picked it).
const LOW_GUARD = keys(['KeyX', 'ArrowDown']);
function guardedBy(guardKeys, attack, setup = () => {}) {
  const d = duel();
  d.b.body.x = d.a.body.x + 44;
  d.a.body.facing = 1;
  for (let i = 0; i < 12; i++) tickDuel(d, TICK, NONE, guardKeys);
  setup(d);
  attack(d, guardKeys);
  for (let i = 0; i < 50; i++) tickDuel(d, TICK, NONE, guardKeys);
  return d;
}
const lowCut = (d, g) => tickDuel(d, TICK, keys(['ArrowDown'], ['KeyZ']), g);

test('Down held with the guard crouches behind it', () => {
  const d = duel();
  tickDuel(d, TICK, NONE, LOW_GUARD);
  assert.ok(d.b.guard?.low, 'the low guard');
  tickDuel(d, TICK, NONE, GUARD_KEYS);
  assert.ok(d.b.guard && !d.b.guard.low, 'up again, still guarding');
});

test('a low cut goes under a standing guard and is stopped by a crouched one', () => {
  const stand = guardedBy(GUARD_KEYS, lowCut);
  assert.ok(stand.b.duelHp < DUEL.hp, 'under the standing guard');
  assert.equal(stand.stats.wrongGuard?.[1], 1);
  const low = guardedBy(LOW_GUARD, lowCut);
  assert.equal(low.b.duelHp, DUEL.hp, 'the low guard stops it');
  assert.equal(low.stats.blocks[1], 1);
});

test('a blow swung in the air goes over a crouched guard and is stopped by a standing one', () => {
  const jumpIn = (d, g) => {
    tickDuel(d, TICK, keys(['Space'], ['Space']), g);
    // (Swung on the way down, as a jump-in comes.)
    for (let i = 0; i < 34; i++) tickDuel(d, TICK, keys(['Space']), g);
    tickDuel(d, TICK, keys([], ['KeyZ']), g);
  };
  const crouched = guardedBy(LOW_GUARD, jumpIn);
  assert.ok(crouched.b.duelHp < DUEL.hp, 'over the low guard');
  const stand = guardedBy(GUARD_KEYS, jumpIn);
  assert.equal(stand.b.duelHp, DUEL.hp, 'the standing guard stops it');
});

test('her guard stances are drawn: standing and crouched', async () => {
  const { playerPose } = await import('../src/render/scene.js');
  const d = duel();
  for (let i = 0; i < 6; i++) tickDuel(d, TICK, NONE, GUARD_KEYS);
  assert.equal(playerPose(d.b).pose, 'wrguard');
  for (let i = 0; i < 6; i++) tickDuel(d, TICK, NONE, LOW_GUARD);
  assert.equal(playerPose(d.b).pose, 'wrguardlow');
});

test('her guard wears with each blow it stops, and worn through it bursts and that blow goes through', async () => {
  const { GUARD } = await import('../src/world/guard.js');
  const d = duel();
  d.b.body.x = d.a.body.x + 40;
  d.a.body.facing = 1;
  for (let i = 0; i < 12; i++) tickDuel(d, TICK, NONE, GUARD_KEYS);
  let n = 0;
  while (d.b.duelHp === DUEL.hp && n < 40) {
    d.a.body.x = d.b.body.x - 40;
    tickDuel(d, TICK, keys([], ['KeyZ']), GUARD_KEYS);
    for (let i = 0; i < 30; i++) tickDuel(d, TICK, NONE, GUARD_KEYS);
    n++;
    if (d.b.duelHp === DUEL.hp) assert.ok(d.b.guardWear > 0, 'worn');
  }
  assert.ok(n > 3 && n < 20, `worn through after ${n} blows`);
  assert.equal(d.stats.wornThrough?.[1], 1);
  assert.ok(d.b.guardBrokenUntil > d.b.now, 'no guard again for a while');
  // (Let down, it mends.)
  const w0 = d.b.guardWear;
  for (let i = 0; i < 120; i++) tickDuel(d, TICK, NONE, NONE);
  assert.ok(d.b.guardWear < w0 - GUARD.mend * 0.8, 'mending');
});

test('a combo of three or more leaves petals drifting where it ended; a single hit doesn\'t', () => {
  const run = (presses) => {
    const d = duel();
    d.b.body.x = d.a.body.x + 50;
    d.a.body.facing = 1;
    let petals = false;
    for (let i = 0; i < 240; i++) {
      tickDuel(d, TICK, i % 9 === 0 && i / 9 < presses ? keys([], ['KeyZ']) : NONE, NONE);
      if (d.b.fx.some((f) => f.kind === 'petals')) petals = true;
    }
    return { petals, hits: d.stats.combos?.at(-1)?.hits ?? d.b.duelCombo?.hits ?? 0 };
  };
  const one = run(1);
  assert.equal(one.petals, false, 'not after one blow');
  const string = run(4);
  assert.ok(string.hits >= 3, `the string landed ${string.hits} hits`);
  assert.ok(string.petals, 'petals after it');
});
