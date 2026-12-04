// The combat feel (world/feel.js, 2026-12-02: the newest Devil May Cry and Smash Ultimate): the
// dodge and its just dodge, jump cancels, hitlag, juggles and spikes, and the pause combo. Each was checked live with real key presses first; these hold what was checked.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { createWorld, updateWorld, loadMap } from '../src/world/world.js';
import { createCharacter, gainExp, advanceJob } from '../src/core/character.js';
import { makeEquip } from '../src/core/items.js';
import { spawnMob, hitMob, tickAir, knockInto, KNOCKDOWN, mobBox } from '../src/world/mobs.js';
import { DODGE, hitPause } from '../src/world/feel.js';
import { sendFlying } from '../src/world/grab.js';
import { wrCommitted, WR_FRAMES, WR_KIT, PRESS } from '../src/world/melee.js';

const DT = 1 / 60;
const idle = { held: new Set(), pressed: new Set(), locked: false };
const keys = (held, pressed = []) => ({ held: new Set([...held, ...pressed]), pressed: new Set(pressed), locked: false });
const run = (w, seconds, input = idle) => {
  for (let i = 0; i < Math.round(seconds * 60); i++) updateWorld(w, DT, input);
};

// A level 25 Warrior in Mossy Woods; `mobs` sturdy boars at those x (standing still unless told).
function arena(mobs = [360]) {
  const c = createCharacter('W', {});
  gainExp(c, 4e6);
  advanceJob(c, 'warrior');
  c.equipment.weapon = makeEquip('sword_0', {});
  const w = createWorld(c);
  loadMap(w, 'woods', 'west');
  w.god = true;
  w.spawner.slots = [];
  w.mobs = [];
  for (const x of mobs) {
    const m = spawnMob(w.map, { mob: 'boarlet', x, y: w.map.groundY });
    m.def = { ...m.def, hp: 1e9, eva: 0, aggro: false, speed: 0 };
    m.hp = 1e9;
    w.mobs.push(m);
  }
  Object.assign(w.body, { x: 300, y: w.map.groundY, facing: 1, onGround: true });
  run(w, 10 / 60);
  return w;
}

test('Shift dodges: a backstep with nothing held, a dash the way you hold, eased out, untouchable', () => {
  const w = arena([]);
  const x0 = w.body.x;
  updateWorld(w, DT, keys([], ['ShiftLeft']));
  assert.equal(w.pose.kind, 'dodgeback', 'nothing held: a backstep');
  assert.ok(w.invuln > 0, 'untouchable');
  const xs = [];
  for (let i = 0; i < 24; i++) {
    updateWorld(w, DT, idle);
    xs.push(w.body.x);
  }
  const moved = x0 - xs.at(-1);
  assert.ok(Math.abs(moved - DODGE.dist) < 10, `about its distance back (${moved.toFixed(1)})`);
  // Eased out: the first steps are the biggest, and it never jumps.
  const steps = xs.map((x, i) => Math.abs(x - (xs[i - 1] ?? x0)));
  assert.ok(steps[1] > steps[8], 'fast off the mark, slowing');
  assert.ok(Math.max(...steps) < 18, `no jump (${Math.max(...steps).toFixed(1)}px in a frame)`);
  run(w, 0.5);
  updateWorld(w, DT, keys(['ArrowRight'], ['ShiftLeft']));
  assert.equal(w.pose.kind, 'dodgestep', 'held forward: a dash ahead');
});

test('one air dodge per jump, dashing the way she faces', () => {
  const w = arena([]);
  // (A full jump: Space held, since a tap is a short hop.)
  updateWorld(w, DT, keys([], ['Space']));
  run(w, 8 / 60, keys(['Space']));
  assert.ok(!w.body.onGround);
  const x0 = w.body.x;
  updateWorld(w, DT, keys([], ['ShiftLeft']));
  assert.equal(w.pose.kind, 'dodgeair');
  run(w, 0.45);
  assert.ok(w.body.x > x0 + 60, 'dashed ahead');
  const k = w.pose?.kind;
  updateWorld(w, DT, keys([], ['ShiftLeft']));
  assert.equal(w.pose?.kind, k, 'no second air dodge');
});

test('a just dodge: a monster coming at her as she dodges reels, and her next blow is a sure crit that launches', () => {
  const w = arena([336]);
  const m = w.mobs[0];
  m.def = { ...m.def, aggro: true };
  m.dir = -1;
  m.heading = -1;
  m.attackAt = -9;
  updateWorld(w, DT, keys(['ArrowRight'], ['ShiftLeft']));
  let flashed = false;
  for (let i = 0; i < 4; i++) {
    updateWorld(w, DT, idle);
    flashed ||= w.fx.some((f) => f.kind === 'justflash');
  }
  assert.ok(m.stagger > 0.5, 'it reels');
  assert.ok(w.justUntil > w.now, 'the reward waits');
  assert.ok(flashed, 'the flash went off');
  run(w, 0.3);
  // Turn round and hit it.
  updateWorld(w, DT, keys(['ArrowLeft']));
  updateWorld(w, DT, keys([], ['KeyZ']));
  let air = 0;
  for (let i = 0; i < 40; i++) {
    updateWorld(w, DT, idle);
    air = Math.max(air, m.air ?? 0);
  }
  assert.ok(!(w.justUntil > w.now), 'the reward is spent');
  assert.ok(air > 40, `launched hard (${air.toFixed(0)}px)`);
});

test('dodging through a monster that is only standing there is no just dodge', () => {
  const w = arena([336]);
  const m = w.mobs[0];
  updateWorld(w, DT, keys(['ArrowRight'], ['ShiftLeft']));
  run(w, 0.3);
  assert.ok(!(w.justUntil > w.now));
  assert.ok(!(m.stagger > 0));
});

test('a jump can not cut a swing short in its wind-up: the blow still lands (the kit commits her)', () => {
  const w = arena();
  const m = w.mobs[0];
  updateWorld(w, DT, keys([], ['KeyZ']));
  // (The jump pressed on the frame before the blow: frame 1 is the press.)
  run(w, (WR_FRAMES.jab0[0] - 3) / 60);
  assert.ok(w.strikes.length > 0, 'a blow is coming');
  const hp = m.hp;
  updateWorld(w, DT, keys([], ['Space']));
  assert.ok(w.strikes.length > 0 && w.body.onGround, 'no jump');
  run(w, 0.3);
  assert.ok(m.hp < hp, 'it landed');
});

test('a spike drives a monster in the air into the floor, and it bounces', () => {
  const w = arena();
  const m = w.mobs[0];
  m.air = 60;
  m.airV = 0;
  hitMob(m, 10, w.body.x, w.now, { spike: true });
  assert.ok(m.airV < -500, 'driven down');
  let bounced = false;
  for (let i = 0; i < 40 && !bounced; i++) {
    updateWorld(w, DT, idle);
    bounced = m.splatAt != null && m.airV > 0;
  }
  assert.ok(bounced, 'bounced off the floor');
});

test('heavier blows freeze the world longer, never past its cap', () => {
  assert.ok(hitPause(200) > hitPause(100));
  assert.ok(hitPause(100, { big: true }) > hitPause(100));
  assert.ok(hitPause(100, { finisher: true }) > hitPause(100));
  assert.ok(hitPause(5000, { big: true, finisher: true }) <= 0.12);
});

// ---- The DMC expansion and grabs (2026-12-02; the player: "expand the dmc movement and combos",
// "need to have a semi infinite amount of combo", "add grabs also", "better to grab with the
// weapon"). Each was checked live in the white room (tools/zz-whiteroom.html) first.
const press = (...codes) => keys(codes, codes);
const holding = (held, pressed = []) => keys(held, pressed);

test('an attack tapped with Up mid-swing is still a launcher when it goes off, Up let go', () => {
  const w = arena();
  updateWorld(w, DT, press('KeyZ'));
  run(w, 0.1);
  updateWorld(w, DT, keys(['ArrowUp'], ['KeyZ']));
  let launched = false;
  for (let i = 0; i < 40 && !launched; i++) {
    updateWorld(w, DT, idle);
    launched = w.pose?.kind === 'wrupper';
  }
  assert.ok(launched);
});
test('a thrust tapped early with Forward mid-move is still the thrust when it goes off, Forward let go (never the jab)', () => {
  // (The player pressed Forward+Z out of the low sweep and got the spin: the remembered press had
  // kept only Up and Down.)
  for (const [dir, turned] of [['ArrowRight', 1], ['ArrowLeft', -1]]) {
    const w = arena();
    updateWorld(w, DT, keys(['ArrowDown'], ['KeyZ']));
    assert.equal(w.pose?.kind, 'wrsweep');
    run(w, 0.08);
    updateWorld(w, DT, keys([dir], ['KeyZ']));
    let kind = null;
    for (let i = 0; i < 40 && !kind; i++) {
      updateWorld(w, DT, idle);
      if (w.pose?.kind !== 'wrsweep') kind = w.pose?.kind ?? null;
    }
    assert.equal(kind, 'wrthrust', `${dir}+Z buffered gave ${kind}`);
    assert.equal(w.body.facing, turned, 'Back+Z turns her first');
  }
});

test('Enemy Step: Jump in the air next to a monster kicks off it with a fresh jump, the air dodge given back; not in open air', () => {
  const w = arena([336]);
  updateWorld(w, DT, press('Space'));
  run(w, 4 / 60);
  w.airDodged = true;
  updateWorld(w, DT, press('Space'));
  assert.ok(w.enemyStepAt === w.now, 'kicked off it');
  assert.ok(w.body.vy < -300, 'a fresh jump');
  assert.ok(!w.airDodged, 'the air dodge back');
  const far = arena([700]);
  updateWorld(far, DT, press('Space'));
  run(far, 4 / 60);
  updateWorld(far, DT, press('Space'));
  assert.equal(far.enemyStepAt, undefined);
});

// A grab caught and held: the monster held on the end of her blade.
function caught(mobs = [330]) {
  const w = arena(mobs);
  updateWorld(w, DT, press('KeyC'));
  run(w, 0.2);
  return w;
}

test('a grab runs it through on the blade: held on the point, out ahead of her, rooted', () => {
  const w = caught();
  const m = w.mobs[0];
  assert.equal(w.grab?.phase, 'hold');
  assert.ok(m.held);
  const dx = m.x - w.body.x;
  assert.ok(dx > 25 && dx < 60, `out on the blade (${dx.toFixed(0)}px)`);
  const x0 = w.body.x;
  run(w, 0.3, holding(['ArrowRight']));
  assert.equal(Math.round(w.body.x), Math.round(x0), 'rooted while holding');
  // A jab on attack.
  const hp = m.hp;
  updateWorld(w, DT, press('KeyZ'));
  run(w, 0.2);
  assert.ok(m.hp < hp, 'the jab hurt');
  assert.equal(w.grab?.phase, 'hold', 'still held');
});

test('the four throws: fling, over the shoulder, sky toss, pile-driver; they never miss', () => {
  const go = (held) => {
    const w = caught();
    const m = w.mobs[0];
    const hp = m.hp;
    updateWorld(w, DT, holding(held, ['KeyC']));
    let maxAir = 0;
    let minDx = 1e9;
    let maxDx = -1e9;
    let bounced = false;
    for (let i = 0; i < 60; i++) {
      updateWorld(w, DT, idle);
      maxAir = Math.max(maxAir, m.air ?? 0);
      minDx = Math.min(minDx, m.x - w.body.x);
      maxDx = Math.max(maxDx, m.x - w.body.x);
      bounced ||= m.splatAt != null;
    }
    return { dmg: hp - m.hp, maxAir, minDx, maxDx, bounced, free: !w.grab && !m.held };
  };
  const f = go(['ArrowRight']);
  assert.ok(f.maxDx > 120 && f.dmg > 0 && f.free, `flung ahead (${JSON.stringify(f)})`);
  const b = go(['ArrowLeft']);
  assert.ok(b.minDx < -10 && b.bounced && b.dmg > 0, `slammed down behind her (${JSON.stringify(b)})`);
  const u = go(['ArrowUp']);
  assert.ok(u.maxAir > 120 && u.dmg > 0, `tossed high (${JSON.stringify(u)})`);
  const d = go(['ArrowDown']);
  assert.ok(d.bounced && d.dmg > 0 && d.maxDx > 0, `driven into the floor ahead (${JSON.stringify(d)})`);
  for (let i = 0; i < 20; i++) assert.ok(go(['ArrowUp']).dmg > 0, 'a throw never misses');
});

test('a flung monster bowls over the next one along', () => {
  const w = caught([330, 420]);
  const other = w.mobs[1];
  const hp = other.hp;
  updateWorld(w, DT, holding(['ArrowRight'], ['KeyC']));
  run(w, 1);
  assert.ok(other.hp < hp, 'bowled over');
});

test('grabs: a boss is too big, a miss costs a beat, a dodge lets go, and held too long she throws it anyway', () => {
  const w = arena([330]);
  w.mobs[0].def = { ...w.mobs[0].def, boss: true };
  updateWorld(w, DT, press('KeyC'));
  run(w, 0.3);
  assert.ok(!w.grab && !w.mobs[0].held, 'no grabbing a boss');
  const miss = arena([700]);
  updateWorld(miss, DT, press('KeyC'));
  run(miss, 0.25);
  assert.ok(!miss.grab && miss.grabReadyAt > miss.now, 'a beat after a miss');
  const d = caught();
  updateWorld(d, DT, keys([], ['ShiftLeft']));
  assert.ok(!d.grab && !d.mobs[0].held, 'a dodge lets go');
  const t = caught();
  run(t, 2.5);
  assert.ok(!t.grab && !t.mobs[0].held, 'thrown in the end');
});

test('the air dodge goes any of eight ways: up, down, diagonals, sides; down into the floor it slides on', () => {
  const go = (held, after = 12) => {
    const w = arena([]);
    updateWorld(w, DT, keys(['Space'], ['Space']));
    run(w, after / 60, keys(['Space']));
    const x0 = w.body.x;
    const y0 = w.body.y;
    updateWorld(w, DT, keys(held, ['ShiftLeft']));
    let top = y0;
    for (let i = 0; i < 16; i++) {
      updateWorld(w, DT, keys(held));
      top = Math.min(top, w.body.y);
    }
    return { dx: w.body.x - x0, dy: w.body.y - y0, rise: y0 - top, ground: w.body.onGround, w };
  };
  const side = go(['ArrowRight']);
  const up = go(['ArrowUp']);
  const down = go(['ArrowDown']);
  const diag = go(['ArrowUp', 'ArrowLeft']);
  assert.ok(side.dx > 70 && side.rise < 30, `to the side (${side.dx.toFixed(0)}, rose ${side.rise.toFixed(0)})`);
  assert.ok(Math.abs(up.dx) < 4 && up.rise > 55, `straight up (${up.dx.toFixed(0)}, rose ${up.rise.toFixed(0)})`);
  assert.ok(down.ground, 'straight down to the floor');
  assert.ok(diag.dx < -40 && diag.rise > 35, `up and back (${diag.dx.toFixed(0)}, rose ${diag.rise.toFixed(0)})`);
  assert.equal(diag.w.body.facing, -1, 'facing the way it went');
  assert.equal(up.w.body.facing, 1, 'straight up keeps her facing');
  // Down and ahead just off the floor: she's back on it at once and the dash carries on along it.
  const slide = go(['ArrowDown', 'ArrowRight'], 3);
  assert.ok(slide.ground && slide.dx > 55, `slid on (${slide.dx.toFixed(0)}, ${slide.ground})`);
});

// ---- Smash/DMC movement and blows, the second batch (2026-12-02; the player picked these from a
// list: short hop and fast fall, back and forward air, hit-confirm, knockdowns, wall bounce,
// crumple, run momentum, coyote time, jump buffer, eight-way air dodge). Each checked live first.
const peak = (w, input) => {
  const g = w.body.y;
  let top = g;
  for (let i = 0; i < 90; i++) {
    updateWorld(w, DT, typeof input === 'function' ? input(i) : input);
    top = Math.min(top, w.body.y);
    if (w.body.onGround && i > 3) break;
  }
  return g - top;
};

test('short hop: Jump tapped is a low hop, held a full jump', () => {
  const hop = peak(arena([]), (i) => (i === 0 ? press('Space') : idle));
  const full = peak(arena([]), (i) => (i === 0 ? press('Space') : holding(['Space'])));
  assert.ok(hop < full * 0.6, `hop ${hop.toFixed(0)} vs full ${full.toFixed(0)}`);
  assert.ok(hop > 25, 'still a real hop');
});

test('fast fall: Down from the top of a jump drops her much quicker than falling', () => {
  const land = (fast) => {
    const w = arena([]);
    updateWorld(w, DT, press('Space'));
    let i = 0;
    while (w.body.vy < -100 && i++ < 60) updateWorld(w, DT, holding(['Space']));
    if (fast) updateWorld(w, DT, press('ArrowDown'));
    let n = 0;
    while (!w.body.onGround && n++ < 120) updateWorld(w, DT, fast ? holding(['ArrowDown']) : idle);
    return n;
  };
  const slow = land(false);
  const quick = land(true);
  assert.ok(quick < slow * 0.6, `${quick} frames vs ${slow}`);
  // Not while still rising fast: Down pressed just after takeoff doesn't cut the jump.
  const w = arena([]);
  updateWorld(w, DT, press('Space'));
  updateWorld(w, DT, keys(['Space', 'ArrowDown'], ['ArrowDown']));
  assert.ok(!w.body.fastFall);
});

test('knockdown: a monster that bounces off a hard landing lies flat a beat, and a hit on it pops it back up', () => {
  const w = arena([360]);
  const m = w.mobs[0];
  // (A high launch: it comes down hard enough to bounce.)
  hitMob(m, 1, 300, w.now, { launch: 460, knock: 0 });
  let down = false;
  for (let i = 0; i < 200 && !down; i++) {
    tickAir(m, DT);
    down = m.downT > 0;
  }
  assert.ok(down, 'knocked down');
  assert.ok(Math.abs(m.downT - KNOCKDOWN.time) < 0.02);
  hitMob(m, 1, 300, w.now, { knock: 0 });
  assert.equal(m.downT, 0);
  let top = 0;
  for (let i = 0; i < 40; i++) {
    tickAir(m, DT);
    top = Math.max(top, m.air ?? 0);
  }
  assert.ok(top > 15, `popped up ${top.toFixed(0)}px`);
  // A spike on it keeps it on the floor.
  const n = arena([360]).mobs[0];
  n.downT = 0.5;
  hitMob(n, 1, 300, 0, { spike: true });
  assert.ok(!(n.airV > 0));
});

test('wall bounce: knocked hard into the end of the map, a monster bounces back off it once; off a ledge it just stops', () => {
  const m = arena([360]).mobs[0];
  Object.assign(m, { x1: 100, walls: [true, false], x: 105, knockVx: -500 });
  assert.equal(knockInto(m, 90), 100);
  assert.ok(m.knockVx > 0 && m.airV > 0 && m.wallHit === 1, 'bounced back up off it');
  m.knockVx = -500;
  knockInto(m, 90);
  assert.equal(m.wallHit, 1, 'once a flight');
  const ledge = arena([360]).mobs[0];
  Object.assign(ledge, { x1: 100, walls: [false, false], knockVx: -500 });
  knockInto(ledge, 90);
  assert.ok(ledge.knockVx < 0 && !ledge.wallHit);
  // A soft push into a wall doesn't bounce.
  const soft = arena([360]).mobs[0];
  Object.assign(soft, { x1: 100, walls: [true, false], knockVx: -120 });
  knockInto(soft, 90);
  assert.ok(!soft.wallHit);
});

test('run momentum: a running jump carries further, and turning at a run skids', () => {
  const dist = (runUp) => {
    const w = arena([]);
    if (runUp) run(w, 0.6, holding(['ArrowRight']));
    const x0 = w.body.x;
    updateWorld(w, DT, keys(['ArrowRight', 'Space'], ['Space']));
    let n = 0;
    while ((n < 4 || !w.body.onGround) && n++ < 120) updateWorld(w, DT, holding(['ArrowRight', 'Space']));
    return w.body.x - x0;
  };
  const standing = dist(false);
  const running = dist(true);
  assert.ok(running > standing * 1.1, `${running.toFixed(0)} vs ${standing.toFixed(0)}`);
  const w = arena([]);
  run(w, 0.6, holding(['ArrowRight']));
  let skid = false;
  for (let i = 0; i < 10; i++) {
    updateWorld(w, DT, holding(['ArrowLeft']));
    skid ||= Boolean(w.body.skid);
  }
  assert.ok(skid, 'skidded');
});

test('coyote time: just off a ledge she can still jump, a moment later not; a jump pressed just before landing goes off as she lands', () => {
  const w = arena([]);
  // Walked off a ledge: a moment ago on the floor, now in the air, falling.
  Object.assign(w.body, { y: w.map.groundY - 200, onGround: true, vy: 0 });
  updateWorld(w, DT, idle);
  assert.ok(!w.body.onGround);
  updateWorld(w, DT, press('Space'));
  assert.ok(w.body.vy < -300, 'jumped in the grace');
  const late = arena([]);
  Object.assign(late.body, { y: late.map.groundY - 400, onGround: true, vy: 0 });
  updateWorld(late, DT, idle);
  run(late, 0.25);
  updateWorld(late, DT, press('Space'));
  assert.ok(late.body.vy > 0, 'too late');
  // The buffer: Jump pressed a few frames before touchdown.
  const b = arena([]);
  updateWorld(b, DT, press('Space'));
  let n = 0;
  while (!(b.body.vy > 0 && b.map.groundY - b.body.y < 14) && n++ < 120) updateWorld(b, DT, idle);
  updateWorld(b, DT, press('Space'));
  let jumped = false;
  for (let i = 0; i < 12 && !jumped; i++) {
    updateWorld(b, DT, idle);
    jumped = b.body.vy < -300;
  }
  assert.ok(jumped, 'went off on landing');
});

test('monster ping-pong: a monster sent flying by a heavy blow bowls over the next one, which flies on into the one after', () => {
  const w = arena([340, 420, 500]);
  const [a, b, c] = w.mobs;
  const hb = b.hp;
  const hc = c.hp;
  // (With a little lift of its own, as the forward-air gives: still sent on the low arc.)
  hitMob(a, 1, 300, w.now, { knock: 420, launch: 60 });
  sendFlying(w, a);
  assert.ok(a.bowl, 'flying');
  run(w, 1.2);
  assert.ok(b.hp < hb, 'bowled the next one over');
  assert.ok(c.hp < hc, 'and that one the one after');
  // A soft nudge sends nothing flying; a boss is never sent.
  const s = arena([340]).mobs[0];
  s.knockVx = 60;
  sendFlying(w, s);
  assert.ok(!s.bowl);
});

test('monster ping-pong: a flying monster never bowls over the ones on a ledge above or below it', () => {
  // (2026-12-04: the bump only compared the height off each one's own floor, so every monster
  // standing in that column on every ledge of the map took the hit.)
  const w = arena([340, 400, 400]);
  const [a, up, low] = w.mobs;
  for (const [m, dy] of [[up, -220], [low, 160]]) Object.assign(m, { y: m.y + dy, baseY: m.baseY + dy, homeY: (m.homeY ?? m.y) + dy, floorAt: () => m.y });
  const hu = up.hp;
  const hl = low.hp;
  hitMob(a, 1, 300, w.now, { knock: 420, launch: 60 });
  sendFlying(w, a);
  for (let i = 0; i < 20; i++) {
    for (const [m, dy] of [[up, -220], [low, 160]]) m.y = w.map.groundY + dy;
    updateWorld(w, DT, idle);
  }
  assert.equal(up.hp, hu, 'the one above untouched');
  assert.equal(low.hp, hl, 'the one below untouched');
});

test('holding Z keeps her planted where she stands; a tap still steps into the blow', () => {
  // (The player's pick 2026-12-04: held, the string's forward steps carried her ~25 px a second.)
  const w = arena([]);
  const x0 = w.body.x;
  updateWorld(w, DT, keys([], ['KeyZ']));
  run(w, 3, holding(['KeyZ']));
  assert.ok(Math.abs(w.body.x - x0) < 12, `stayed put (${Math.round(w.body.x - x0)} px)`);
  const t = arena([]);
  const t0 = t.body.x;
  updateWorld(t, DT, keys([], ['KeyZ']));
  run(t, 0.6);
  assert.ok(Math.abs(t.body.x - t0) > 3, `a tap still steps (${Math.round(t.body.x - t0)} px)`);
});

test('monster ping-pong dies out: on a packed map one blow never carries on to the whole map', () => {
  // (2026-12-04: each wall bounce restarted the chain, so every monster on the map kept bowling
  // the others over and the game lagged. Each step down the chain now knocks softer.)
  const xs = [];
  for (let x = 340; x < 2400; x += 34) xs.push(x);
  const w = arena(xs);
  const full = w.mobs.map((m) => m.hp);
  hitMob(w.mobs[0], 1, 300, w.now, { knock: 420, launch: 60 });
  sendFlying(w, w.mobs[0]);
  // (Each one bowled over once, not again by every monster flying past; and no freezes from them.)
  const hits = w.mobs.map(() => 0);
  let last = w.mobs.map((m) => m.hp);
  let froze = 0;
  for (let i = 0; i < 240; i++) {
    updateWorld(w, DT, idle);
    w.mobs.forEach((m, j) => { if (m.hp < last[j]) hits[j]++; });
    last = w.mobs.map((m) => m.hp);
    froze = Math.max(froze, w.hitstop ?? 0);
  }
  assert.ok(hits.every((n) => n <= 2), `hit at most once each, bar a wall bounce (${hits.filter((n) => n).join(' ')})`);
  assert.ok(froze < 0.03, `no freeze from the knock-on hits (${froze})`);
  const hurt = w.mobs.filter((m, i) => m.hp < full[i]).length;
  assert.ok(hurt >= 2, 'the chain still bowls a few over');
  assert.ok(hurt <= 8, `stayed near the blow (${hurt} of ${w.mobs.length} hurt)`);
  assert.ok(w.mobs.every((m) => !m.bowl), 'all settled');
});

test('the dash attack: attack out of a short run is the slide cut, and it pops the monster up high enough to jump after', () => {
  // (Where the slide's blade really reaches: the hit boxes fitted to the drawn blades, 2026-12-03.)
  const w = arena([430]);
  const m = w.mobs[0];
  run(w, 0.3, holding(['ArrowRight']));
  updateWorld(w, DT, keys(['ArrowRight'], ['KeyZ']));
  assert.equal(w.pose.kind, 'wrslide');
  let top = 0;
  for (let i = 0; i < 50; i++) {
    updateWorld(w, DT, idle);
    top = Math.max(top, m.air ?? 0);
  }
  assert.ok(top > 40, `popped up ${top.toFixed(0)}px`);
});

// ---- The player's report, 2026-12-02: "down grab makes them fall from the floor", "hitbox when
// attacking raising them to the sky follows it hitbox is broken", "attacking just lunches the
// monster to air with no reason". Each one checked here.
// (2026-12-03 the player chose a big finisher for each Z string, "knocks down or launches": the jab's
// fifth step, the crescent, throws it up and away on purpose. Nothing before it does.)
test('mashing attack on the ground never sends the monster up out of reach, but for the jab string\'s own finisher', () => {
  const w = arena([336]);
  const m = w.mobs[0];
  let top = 0;
  let hits = 0;
  let hp = m.hp;
  let by = null;
  let launched = 0;
  for (let i = 0; i < 6 * 60; i++) {
    updateWorld(w, DT, i % 8 === 0 ? press('KeyZ') : idle);
    if (m.hp < hp) {
      hits++;
      by = w.pose?.kind;
    }
    hp = m.hp;
    if (by === 'wrskybreak') launched = Math.max(launched, m.air ?? 0);
    else top = Math.max(top, m.air ?? 0);
  }
  // (Up to the off-the-floor pop after a knockdown, world/brawl.js: still well in a swing's reach.)
  assert.ok(top < 45, `stayed down (${top.toFixed(0)}px)`);
  assert.ok(launched > 60, `the finisher threw it up (${launched.toFixed(0)}px)`);
  // (The jab string knocks it down a step away; she steps in after it, never pushed back.)
  assert.ok(hits > 5, `${hits} hits`);
});

test('a monster high in the air is out of reach of a swing on the ground', () => {
  const w = arena([336]);
  const m = w.mobs[0];
  m.air = 140;
  m.airV = 0;
  m.floatT = 99;
  const hp = m.hp;
  updateWorld(w, DT, press('KeyZ'));
  run(w, 0.4);
  assert.equal(m.hp, hp);
  // In reach, just over her head: hit.
  const n = arena([336]);
  const k = n.mobs[0];
  k.air = 20;
  k.floatT = 99;
  const hk = k.hp;
  updateWorld(n, DT, press('KeyZ'));
  run(n, 0.4);
  assert.ok(k.hp < hk);
});

test('a ground blow on a monster in the air keeps it about chest height, never higher', () => {
  const w = arena([336]);
  const m = w.mobs[0];
  updateWorld(w, DT, holding(['ArrowUp'], ['KeyZ']));
  run(w, 0.6);
  let top = 0;
  for (let i = 0; i < 4 * 60; i++) {
    updateWorld(w, DT, i % 8 === 0 ? press('KeyZ') : idle);
    if (i > 60) top = Math.max(top, m.air ?? 0);
  }
  assert.ok(w.body.onGround || top < 80, `kept in reach (${top.toFixed(0)}px)`);
});

test('the pile-driver lets go as it hits the floor ahead of her, never dragged back into her feet', () => {
  const w = caught();
  const m = w.mobs[0];
  updateWorld(w, DT, holding(['ArrowDown'], ['KeyC']));
  let freeAt = null;
  for (let i = 0; i < 60 && freeAt == null; i++) {
    updateWorld(w, DT, idle);
    if (!m.held) freeAt = m.x - w.body.x;
  }
  assert.ok(freeAt > 30, `let go ${freeAt?.toFixed(0)}px ahead`);
  let minDx = 1e9;
  for (let i = 0; i < 60; i++) {
    updateWorld(w, DT, idle);
    minDx = Math.min(minDx, m.x - w.body.x);
  }
  assert.ok(minDx > 30, `stayed ahead (${minDx.toFixed(0)}px)`);
});

test('Jump just after a launcher is no Enemy Step: she rises with the monster, not far over it', () => {
  const w = arena([336]);
  updateWorld(w, DT, holding(['ArrowUp'], ['KeyZ']));
  run(w, 0.36);
  updateWorld(w, DT, press('Space'));
  assert.equal(w.enemyStepAt, undefined);
});

test('knocked down, a monster lies on its side in its own spot: its box lies down with it, on the floor', () => {
  const m = arena([360]).mobs[0];
  const up = mobBox(m);
  m.downT = 0.5;
  const down = mobBox(m);
  assert.equal(down.w, up.h);
  assert.equal(down.h, up.w);
  assert.equal(down.y + down.h, up.y + up.h, 'on the floor');
  assert.equal(down.x + down.w / 2, up.x + up.w / 2, 'where it stood');
});

// ---- The Warrior's platform-fighter moveset (2026-12-02, the player: "It should play like a 2d
// platformer fighting game, it should be balanced and fun"). One button and a direction, one move
// each (world/melee.js WR_MOVES).
const hop = (w, frames = 5) => {
  updateWorld(w, DT, press('Space'));
  run(w, frames / 60);
};

test('the moveset: each direction plays its own move, on the ground and in the air', () => {
  const ground = (held) => {
    const w = arena([]);
    updateWorld(w, DT, keys(held, ['KeyZ']));
    return w.pose?.kind;
  };
  assert.equal(ground([]), 'wrchop', 'jab');
  assert.equal(ground(['ArrowRight']), 'wrthrust', 'forward thrust');
  assert.equal(ground(['ArrowUp']), 'wrupper', 'uppercut');
  assert.equal(ground(['ArrowDown']), 'wrsweep', 'low sweep');
  const running = arena([]);
  run(running, 0.3, holding(['ArrowRight']));
  updateWorld(running, DT, keys(['ArrowRight'], ['KeyZ']));
  assert.equal(running.pose.kind, 'wrslide', 'dash attack');
  const air = (held) => {
    const w = arena([]);
    updateWorld(w, DT, keys(['Space'], ['Space']));
    run(w, 10 / 60, holding(['Space']));
    updateWorld(w, DT, keys(['Space', ...held], ['KeyZ']));
    return w;
  };
  assert.equal(air([]).pose.kind, 'wraircut', 'neutral air');
  assert.equal(air(['ArrowRight']).pose.kind, 'wrfair', 'forward air');
  const b = air(['ArrowLeft']);
  assert.equal(b.pose.kind, 'wrbair', 'back air');
  assert.equal(b.body.facing, -1, 'turned to it');
  assert.equal(air(['ArrowUp']).pose.kind, 'wrairup', 'up air');
  assert.equal(air(['ArrowDown']).pose.kind, 'wrplunge', 'down air');
});

test('the uppercut sends it up but leaves her on the ground: she jumps after it herself', () => {
  const w = arena([336]);
  const m = w.mobs[0];
  updateWorld(w, DT, keys(['ArrowUp'], ['KeyZ']));
  let top = 0;
  let her = 0;
  for (let i = 0; i < 40; i++) {
    updateWorld(w, DT, idle);
    top = Math.max(top, m.air ?? 0);
    her = Math.max(her, w.map.groundY - w.body.y);
  }
  // (Up to about her head, where her blades reach: the hit boxes fitted to the drawn blades, 2026-12-03.
  // It used to go 50 px and more, over her head, and the next blows' boxes reached up after it.)
  assert.ok(top > 25 && top < 50, `launched (${top.toFixed(0)}px)`);
  assert.ok(her < 2, 'stayed down');
});

test('the jab: Z alone runs five steps (two cuts, the cross cuts, the spin, the crescent), starting over after a pause', () => {
  const w = arena([336]);
  const kinds = [];
  // (A press half a second into each move: kept until the move can follow, then played.)
  for (let i = 0; i < 6; i++) {
    const was = w.stepSerial;
    updateWorld(w, DT, press('KeyZ'));
    for (let g = 0; g < 60 && w.stepSerial === was; g++) updateWorld(w, DT, idle);
    kinds.push(w.pose?.kind);
    // (The crescent is long: the next press once it's over.)
    run(w, i === 4 ? 0.9 : 0.5);
  }
  assert.deepEqual(kinds, ['wrchop', 'wrrise', 'wrxcut', 'wrheavy', 'wrskybreak', 'wrchop']);
  run(w, 1);
  updateWorld(w, DT, press('KeyZ'));
  assert.equal(w.jab, 0, 'a pause starts it over');
  // A press mid-cut is remembered.
  const b = arena([336]);
  updateWorld(b, DT, press('KeyZ'));
  run(b, 0.06);
  updateWorld(b, DT, press('KeyZ'));
  run(b, 0.4);
  assert.equal(b.jab, 1);
});

test('the low sweep trips a monster flat in front of her', () => {
  const w = arena([336]);
  const m = w.mobs[0];
  updateWorld(w, DT, keys(['ArrowDown'], ['KeyZ']));
  let down = false;
  for (let i = 0; i < 30; i++) {
    updateWorld(w, DT, idle);
    down ||= m.downT > 0;
  }
  assert.ok(down);
  assert.ok(Math.abs(m.x - 336) < 20, 'right there, not knocked away');
});

test('landing lag: an air move cut short by the floor leaves her crouched a beat; one that finishes in the air does not', () => {
  const late = arena([]);
  hop(late, 10);
  updateWorld(late, DT, keys(['ArrowRight'], ['KeyZ']));
  let lag = false;
  let lagAt = null;
  for (let i = 0; i < 40; i++) {
    updateWorld(late, DT, idle);
    if (late.pose?.kind === 'wrland' && lagAt == null) lagAt = late.now;
    lag ||= late.pose?.kind === 'wrland';
  }
  assert.ok(lag, 'crouched on landing');
  const early = arena([]);
  updateWorld(early, DT, keys(['Space'], ['Space']));
  run(early, 3 / 60, holding(['Space']));
  updateWorld(early, DT, keys(['Space'], ['KeyZ']));
  let lag2 = false;
  for (let i = 0; i < 80; i++) {
    updateWorld(early, DT, holding(['Space']));
    lag2 ||= early.pose?.kind === 'wrland';
  }
  assert.ok(!lag2, 'a full jump nair finishes up there: no lag');
});

test('juggles fade: every hit in the air lifts it less, and after a few it slips out and drops', () => {
  const w = arena([360]);
  const m = w.mobs[0];
  hitMob(m, 1, 300, w.now, { launch: 400, knock: 0 });
  // (Each one hit at the top of its rise, as a juggle's blows land.)
  const lifts = [];
  for (let i = 0; i < 8; i++) {
    tickAir(m, 0.05);
    m.airV = 0;
    hitMob(m, 1, 300, w.now, { launch: 360, knock: 0 });
    lifts.push(m.airV);
  }
  assert.ok(lifts[1] < lifts[0] && lifts[3] < lifts[1], lifts.map((x) => x.toFixed(0)).join());
  assert.equal(lifts.at(-1), 0, 'slipped out');
});

test('hit-confirm: a jab that lands cancels into another move at once, but never into another jab, so mashing is no best move', () => {
  const rate = (mobs) => {
    const w = arena(mobs);
    let moves = 0;
    let last = null;
    for (let i = 0; i < 6 * 60; i++) {
      updateWorld(w, DT, press('KeyZ'));
      if (w.pose && w.pose.since !== last) {
        moves++;
        last = w.pose.since;
      }
    }
    return moves / 6;
  };
  const hit = rate([336]);
  const whiff = rate([]);
  assert.ok(Math.abs(hit - whiff) < 0.4, `jab mashing as fast on a monster as at nothing (${hit.toFixed(2)} vs ${whiff.toFixed(2)})`);
  const w = arena([336]);
  updateWorld(w, DT, press('KeyZ'));
  let t = 0;
  while (!(w.confirmStep === w.stepSerial && w.now >= w.recoverAt) && t++ < 60) updateWorld(w, DT, idle);
  updateWorld(w, DT, keys(['ArrowUp'], ['KeyZ']));
  assert.equal(w.pose.kind, 'wrupper', 'jab into the uppercut');
});

test('a monster reeling from her blows cannot hit back; a whiff right next to one opens her up', () => {
  const hurtIn = (swing, x = 318, waited = 0) => {
    const w = arena([x]);
    w.god = false;
    const m = w.mobs[0];
    m.attackAt = w.now - waited;
    const hp = w.char.hp;
    let at = null;
    // (Its blows always land here: a miss would reset its wait and blur the timing.)
    const random = Math.random;
    Math.random = () => 0;
    try {
      for (let i = 0; i < 120 && at == null; i++) {
        updateWorld(w, DT, swing(i) ?? idle);
        if (w.char.hp < hp) at = i;
      }
    } finally {
      Math.random = random;
    }
    return at;
  };
  // Hitting it every few frames: it never gets a blow in.
  assert.equal(hurtIn((i) => (i % 14 === 0 ? keys(['ArrowDown'], ['KeyZ']) : null)), null);
  // Standing there: its usual wait (MOB_ATTACK_GAP). Swinging the other way at nothing: much sooner.
  // (Just touching her back, out of reach of a jab the other way. Its last blow a while back: one it
  // only just threw still needs its own breath (`WHIFF.gap` of its wait), and that ran out the very
  // frame her opening closed, so a blow landing a frame sooner tipped it. 2026-12-03.)
  const behind = (swing) => hurtIn((i) => {
    if (i === 0) return keys(['ArrowLeft'], []);
    return swing(i);
  }, 334, 0.4);
  const idleAt = behind(() => null);
  const whiffAt = behind((i) => (i === 3 ? press('KeyZ') : null));
  assert.ok(idleAt != null && whiffAt != null && whiffAt < idleAt - 30, `${whiffAt} vs ${idleAt} frames`);
});

test('a jump out of a landed move goes straight into an air move: uppercut, jump, up air, forward air', () => {
  const w = arena([336]);
  updateWorld(w, DT, keys(['ArrowUp'], ['KeyZ']));
  let t = 0;
  while (!(w.confirmStep === w.stepSerial && w.now >= w.recoverAt) && t++ < 60) updateWorld(w, DT, holding(['ArrowUp']));
  updateWorld(w, DT, keys(['ArrowUp', 'Space'], ['Space']));
  run(w, 5 / 60, holding(['ArrowUp', 'Space']));
  updateWorld(w, DT, keys(['ArrowUp', 'Space'], ['KeyZ']));
  assert.equal(w.pose?.kind, 'wrairup', 'up air at once after the jump');
  const first = w.stepSerial;
  t = 0;
  while (!(w.confirmStep === w.stepSerial && w.now >= w.recoverAt) && t++ < 60) updateWorld(w, DT, holding(['ArrowUp', 'Space']));
  assert.ok(t < 60, 'the up air landed');
  updateWorld(w, DT, keys(['ArrowRight', 'Space'], ['KeyZ']));
  assert.ok(w.stepSerial > first && w.pose?.kind === 'wrfair', 'a forward air straight off the up air');
});

// ---- The Warrior's kit (2026-12-02: "This seems super unbalanced and spammy"): frame data,
// routes, commitment, one of each air move per jump, and close damage across the moves.
const landed = (w) => {
  let t = 0;
  while (!(w.confirmStep === w.stepSerial && w.now >= w.recoverAt) && t++ < 60) updateWorld(w, DT, idle);
  return t < 60;
};
test('a move commits her: no dodge or jump out of its wind-up, and a whiff plays out its end lag', () => {
  const w = arena([900]);
  updateWorld(w, DT, keys(['ArrowRight'], ['KeyZ']));
  assert.equal(w.pose?.kind, 'wrthrust');
  updateWorld(w, DT, keys([], ['ShiftLeft']));
  assert.ok(!w.dodge, 'no dodge in the wind-up');
  updateWorld(w, DT, keys([], ['Space']));
  assert.ok(w.body.onGround && w.pose?.kind === 'wrthrust', 'no jump in the wind-up');
  const first = w.stepSerial;
  let f = 0;
  while (w.stepSerial === first && f++ < 120) updateWorld(w, DT, keys(['ArrowUp'], ['KeyZ']));
  // (Its whole frame data: a whiff can't be cut into another move. Only its own string's next step
  // comes early, at its link frame.)
  assert.ok(f >= WR_FRAMES.ftilt[1] - 3, `the whiffed thrust held her ${f} frames`);
});
test('a landed blow cuts into the next move: jab into sweep into uppercut; the thrust into its own string, never a fresh thrust', () => {
  const w = arena();
  updateWorld(w, DT, keys([], ['KeyZ']));
  assert.ok(landed(w));
  updateWorld(w, DT, keys(['ArrowDown'], ['KeyZ']));
  assert.equal(w.pose?.kind, 'wrsweep', 'jab into the sweep');
  assert.ok(landed(w));
  updateWorld(w, DT, keys(['ArrowUp'], ['KeyZ']));
  assert.equal(w.pose?.kind, 'wrupper', 'sweep into the uppercut');
  // (Forward + Z is a string of its own, 2026-12-03, the player: "there is no combo at z and right
  // or left": thrust, wheel cut, leaping cleave; then no fresh thrust cut in mid-string.)
  // (Its next blow comes at the link frame, not the moment the last one landed: a press as it lands
  // is kept and played there, 2026-12-03.)
  // (Five steps since 2026-12-03, the player: "need more combos ... mostly spamming z": the arrow
  // only on the first press, then Z alone.)
  const v = arena();
  const kinds = [];
  for (let i = 0; i < 5; i++) {
    const was = v.stepSerial;
    const prev = v.pose;
    updateWorld(v, DT, keys(i ? [] : ['ArrowRight'], ['KeyZ']));
    let g = 0;
    while (v.stepSerial === was && g++ < 40) updateWorld(v, DT, idle);
    kinds.push(v.pose?.kind);
    if (i) {
      const [, total, link] = WR_FRAMES[['ftilt', 'fwd1', 'fwd2', 'fwd3'][i - 1]];
      const due = prev.since + prev.dur * (link / total);
      assert.ok(Math.abs(v.pose.since - due) <= DT * 1.5, `${v.pose?.kind} at its link frame (${((v.pose.since - prev.since) * 60).toFixed(1)} frames in, due ${((due - prev.since) * 60).toFixed(1)})`);
    }
    assert.ok(landed(v), `${v.pose?.kind} landed`);
  }
  assert.deepEqual(kinds, ['wrthrust', 'wrwheel', 'wrtwinstab', 'wrbump', 'wrcleave']);
  const s = v.stepSerial;
  updateWorld(v, DT, keys(['ArrowRight'], ['KeyZ']));
  assert.equal(v.stepSerial, s, 'no thrust cut in straight off the cleave');
});
test('forward + Z flows on in its own rhythm even off a whiff, after the end lag', () => {
  const w = arena([900]);
  const kinds = [];
  let last = w.stepSerial;
  for (let f = 0; f < 200; f++) {
    updateWorld(w, DT, keys(['ArrowRight'], f % 3 === 0 ? ['KeyZ'] : []));
    if (w.stepSerial !== last) {
      kinds.push(w.pose?.kind);
      last = w.stepSerial;
    }
  }
  assert.deepEqual(kinds.slice(0, 6), ['wrthrust', 'wrwheel', 'wrtwinstab', 'wrbump', 'wrcleave', 'wrthrust']);
  // (And with Z alone after the first press, the arrow let go.)
  const v = arena([900]);
  const alone = [];
  last = v.stepSerial;
  for (let f = 0; f < 260; f++) {
    updateWorld(v, DT, keys(f < 3 ? ['ArrowRight'] : [], f % 3 === 0 ? ['KeyZ'] : []));
    if (v.stepSerial !== last) {
      alone.push(v.pose?.kind);
      last = v.stepSerial;
    }
  }
  assert.deepEqual(alone.slice(0, 6), ['wrthrust', 'wrwheel', 'wrtwinstab', 'wrbump', 'wrcleave', 'wrchop']);
});
test('an arrow tapped with attack and let go before the next tick (as in a hit freeze) still picks the move', () => {
  // (The player's Up+Z during the thrust's hit freeze came out as the spin.)
  const w = arena();
  updateWorld(w, DT, keys(['ArrowRight'], ['KeyZ']));
  assert.equal(w.pose?.kind, 'wrthrust');
  let f = 0;
  while (w.confirmStep !== w.stepSerial && f++ < 60) updateWorld(w, DT, idle);
  updateWorld(w, DT, { held: new Set(), pressed: new Set(['ArrowUp', 'KeyZ']), locked: false });
  let kind = w.pose?.kind;
  for (let i = 0; i < 30 && kind === 'wrthrust'; i++) {
    updateWorld(w, DT, idle);
    kind = w.pose?.kind;
  }
  assert.equal(kind, 'wrupper');
});
test('a jump pressed a hair before a move frees her is remembered and goes off as soon as it can, never lost', () => {
  // (The player found the combat stiff: a jump pressed just early out of the uppercut did nothing.)
  const w = arena([900]);
  updateWorld(w, DT, keys(['ArrowUp'], ['KeyZ']));
  assert.equal(w.pose?.kind, 'wrupper');
  let f = 0;
  while (wrCommitted(w, 'jump') && f++ < 120) updateWorld(w, DT, idle);
  const free = f;
  const v = arena([900]);
  updateWorld(v, DT, keys(['ArrowUp'], ['KeyZ']));
  run(v, (free - 4) / 60);
  assert.ok(v.body.onGround);
  updateWorld(v, DT, keys(['Space'], ['Space']));
  assert.ok(v.body.onGround, 'not out of the committed part');
  let up = false;
  for (let i = 0; i < 8 && !up; i++) {
    updateWorld(v, DT, idle);
    up = !v.body.onGround;
  }
  assert.ok(up, 'the early jump went off once she was free');
});
test('each air move once per jump, given back on landing', () => {
  const w = arena([900]);
  updateWorld(w, DT, keys(['Space'], ['Space']));
  run(w, 4 / 60, keys(['Space']));
  updateWorld(w, DT, keys(['Space'], ['KeyZ']));
  assert.equal(w.pose?.kind, 'wraircut');
  // (Mashed, the neutral air runs on into the air string (2026-12-03), but no move comes twice in
  // one jump.)
  // (Pressed only while well clear of the floor: a press on the landing frame is a jab.)
  const seen = ['wraircut'];
  let s = w.stepSerial;
  for (let i = 0; i < 90 && !w.body.onGround; i++) {
    updateWorld(w, DT, keys([], i % 2 || w.map.groundY - w.body.y < 20 ? [] : ['KeyZ']));
    if (w.stepSerial !== s && !w.body.onGround) [s] = [w.stepSerial, seen.push(w.pose?.kind)];
  }
  assert.equal(new Set(seen).size, seen.length, `no air move twice in the same jump (${seen})`);
  run(w, 0.5);
  updateWorld(w, DT, keys(['Space'], ['Space']));
  run(w, 4 / 60, keys(['Space']));
  updateWorld(w, DT, keys(['Space'], ['KeyZ']));
  assert.equal(w.pose?.kind, 'wraircut', 'given back on the next jump');
});
test('mashing any one ground move does about the same damage: none much better than the jab', () => {
  // (Each blow's damage rolled mid-range: the moves compared, not the dice. Rolled freely, one
  // unlucky run put an even pair 1.3 apart.)
  const mash = (held) => {
    const random = Math.random;
    Math.random = () => 0.5;
    try {
      const w = arena([345]);
      for (let f = 0; f < 180; f++) updateWorld(w, DT, keys(held, f % 2 ? [] : ['KeyZ']));
      return w.mobs.reduce((a, m) => a + (1e9 - m.hp), 0);
    } finally {
      Math.random = random;
    }
  };
  const jab = mash([]);
  for (const held of [['ArrowRight'], ['ArrowUp'], ['ArrowDown']]) {
    const d = mash(held);
    assert.ok(d < jab * 1.25, `${held}: ${d} vs jab ${jab}`);
  }
});

// 2026-12-03, the player: "can you actually look at fighting games combos and how attacks works and
// then redo it?" Each move plays its frame data exactly, counted as Smash counts it (the press's own
// frame is frame 1): its blow lands on its startup frame, and with the button held down it frees her
// for the next move on its link frame (a string's own next blow) or the frame after its last. (Its
// blows came out a frame late twice over: counted from 0, and a due time a hair past its frame.)
test('frame data: every blow lands on its startup frame, and the next move comes on its link frame or right after its last', () => {
  const random = Math.random;
  Math.random = () => 0.5;
  try {
    for (const [k, held, next] of [['jab0', [], 'wrrise'], ['ftilt', ['ArrowRight'], 'wrwheel'], ['utilt', ['ArrowUp'], 'wrhalo'], ['dtilt', ['ArrowDown'], 'wrfloorstab']]) {
      const [startup, total, link] = WR_FRAMES[k];
      const w = arena([345]);
      const m = w.mobs[0];
      updateWorld(w, DT, keys(held, ['KeyZ']));
      let f = 1;
      while (m.hp === 1e9 && f < 60) {
        updateWorld(w, DT, idle);
        f++;
      }
      assert.equal(f, startup, `${k}: its blow lands on frame ${startup}`);
      const v = arena([]);
      updateWorld(v, DT, keys(held, ['KeyZ']));
      const first = v.stepSerial;
      let g = 1;
      while (v.stepSerial === first && g < 90) {
        updateWorld(v, DT, keys(held, ['KeyZ']));
        g++;
      }
      assert.equal(v.pose.kind, next);
      assert.equal(g, link ?? total + 1, `${k}: the next move on frame ${link ?? total + 1} (came on ${g})`);
    }
  } finally {
    Math.random = random;
  }
});

// 2026-12-03, the Up, Down and air Z strings: mashed (the arrow held, Z every frame), each string
// runs right through in order, each next move coming on its own link frame, on a whiff too.
test('the Z strings: mashing runs each one through in order, each next move on its link frame', () => {
  const kit = WR_KIT();
  const through = (w, held, str) => {
    const got = [w.pose?.kind];
    let s = w.stepSerial;
    let g = 1;
    for (let i = 0; i < 300 && got.length < str.length; i++) {
      updateWorld(w, DT, keys(held, ['KeyZ']));
      g++;
      if (w.stepSerial === s) continue;
      const was = str[got.length - 1];
      assert.equal(g, WR_FRAMES[was][2], `${was}: the next move on its link frame ${WR_FRAMES[was][2]} (came on ${g})`);
      got.push(w.pose?.kind);
      s = w.stepSerial;
      g = 1;
    }
    assert.deepEqual(got, str.map((k) => kit[k].move));
  };
  for (const [held, str] of [[['ArrowRight'], ['ftilt', 'fwd1', 'fwd2', 'fwd3', 'fwd4']], [['ArrowUp'], ['utilt', 'up1', 'up2', 'up3', 'up4']], [['ArrowDown'], ['dtilt', 'dn1', 'dn2', 'dn3', 'dn4']]]) {
    const w = arena([]);
    updateWorld(w, DT, keys(held, ['KeyZ']));
    through(w, held, str);
  }
  // (The air string from a full jump, Space held: all three start before she lands, no hover.)
  const w = arena([]);
  updateWorld(w, DT, keys([], ['Space']));
  run(w, 4 / 60, keys(['Space']));
  updateWorld(w, DT, keys(['Space'], ['KeyZ']));
  through(w, ['Space'], ['nair', 'air1', 'air2']);
  assert.ok(!w.body.onGround, 'the meteor starts in the air');
});

// 2026-12-03: what the Up and Down strings hit stays where her blade is (the player's rule: the hit
// is where the blade is). The up string keeps a monster bobbing at head height, never thrown up out
// of reach, and with Up still held runs on through the air string after its ender hops her up;
// every blow of it lands. The down string keeps it low, at its blades' height, and ends in a stun.
test('the Up and Down strings: every blow lands, what they hit stays at the height of her blades', () => {
  const random = Math.random;
  Math.random = () => 0.5;
  try {
    const go = (held, frames) => {
      const w = arena([345]);
      const m = w.mobs[0];
      const hits = [];
      let hp = m.hp;
      // (Where each was as the blow came: the frame before, as a spike drives it down at once.)
      for (let f = 0; f < frames; f++) {
        const [air, her] = [m.air ?? 0, w.map.groundY - w.body.y];
        updateWorld(w, DT, keys(held, ['KeyZ']));
        if (m.hp !== hp) hits.push({ kind: w.pose?.kind, air, her, stun: m.frozenUntil > w.now });
        hp = m.hp;
      }
      return hits;
    };
    const up = go(['ArrowUp'], 118);
    const order = [...new Set(up.map((h) => h.kind))];
    assert.deepEqual(order, ['wrupper', 'wrhalo', 'wrpogo', 'wrhopcut', 'wrascend', 'wraircut', 'wrairback', 'wrmeteor'], 'every blow of the up string and the air string after it lands');
    const tall = arena([345]).mobs[0].def.h;
    for (const h of up) {
      // (Its feet no higher than her blade reaches over her head; in the air, near her own height:
      // its top no further under her feet than her blade reaches down, its feet not over her head.
      // After JUGGLE.hits blows aloft it slips out and drops, and the meteor comes down on it there.)
      if (h.her < 2) assert.ok(h.air <= 72, `${h.kind}: hit ${h.air.toFixed(0)} px up, out of her blade's reach`);
      else assert.ok(h.her - (h.air + tall) <= 24 && h.air - h.her <= 60, `${h.kind}: hit ${h.air.toFixed(0)} px up with her at ${h.her.toFixed(0)}`);
    }
    const dn = go(['ArrowDown'], 72);
    assert.deepEqual([...new Set(dn.map((h) => h.kind))], ['wrsweep', 'wrfloorstab', 'wrlowx', 'wrkneeflick', 'wrquake'], 'every blow of the down string lands');
    for (const h of dn) assert.ok(h.air <= 24, `${h.kind}: hit ${h.air.toFixed(0)} px up, over its low blades`);
    assert.ok(dn.at(-1).stun, 'the quake stuns');
  } finally {
    Math.random = random;
  }
});

// The same for the air moves, read off the blow as it's set going: due (startup - 1) frames after
// the press.
test('frame data: the blow of every air move is due on its startup frame', () => {
  for (const [k, held] of [['nair', []], ['fair', ['ArrowRight']], ['bair', ['ArrowLeft']], ['uair', ['ArrowUp']]]) {
    const w = arena([]);
    updateWorld(w, DT, keys([], ['Space']));
    run(w, 8 / 60, keys(['Space']));
    assert.ok(!w.body.onGround, 'up in the air');
    updateWorld(w, DT, keys(held, ['KeyZ']));
    const s = w.strikes.find((x) => x.serial === w.stepSerial);
    assert.ok(s, `${k}: a blow set going`);
    assert.ok(Math.abs((s.due - w.now) * 60 - (WR_FRAMES[k][0] - 1)) < 0.01, `${k}: due ${((s.due - w.now) * 60).toFixed(2)} frames on, not ${WR_FRAMES[k][0] - 1}`);
  }
});

// 2026-12-03, found playing live with taps: Forward is the thrust's arrow and also walking, so holding
// it after a landed jab walked her out of the jab, and the thrust tapped then was locked out until
// the jab's whole length had passed. A tap still waiting beats walking out, and walking out of a
// landed blow keeps its cut-in: the thrust comes right after the jab lands either way.
test('holding forward over a landed jab and tapping attack cuts into the thrust, never a dead beat', () => {
  for (const late of [false, true]) {
    const w = arena([345]);
    updateWorld(w, DT, keys([], ['KeyZ']));
    let f = 1;
    while (w.confirmStep !== w.stepSerial && f++ < 40) updateWorld(w, DT, idle);
    const landedAt = w.now;
    const jab = w.stepSerial;
    // (Taps every third frame from the start; or forward held through the hit, the tap three frames
    // after it.)
    let g = 0;
    while (w.stepSerial === jab && g < 40) {
      const tap = late ? g === 3 : g % 3 === 0;
      updateWorld(w, DT, tap ? keys(['ArrowRight'], ['KeyZ']) : keys(['ArrowRight']));
      g++;
    }
    assert.equal(w.pose?.kind, 'wrthrust', late ? 'tapped late' : 'tapped as it lands');
    assert.ok(w.now - landedAt < 0.12, `${late ? 'tapped late' : 'tapped as it lands'}: the thrust ${((w.now - landedAt) * 60).toFixed(0)} frames after the jab landed`);
  }
});

// Fighting games' frame advantage: a string's blows hold the monster (reeling, knocked flat, or up in
// the air) from its first hit to its last, so one walking in at her can't act or step out of it; her
// own blows never push her back (the old recoil did: "attacking just pushes me back"); and her steps
// into her blows never carry her through it (body boxes). With her untouchable: a monster walking
// into her mid wind-up hits her by touch, which is the map's rule, not the string's.
test('true combos: each string holds a monster walking in at her from first hit to last, never pushes her back or through it', () => {
  const R = ['ArrowRight'];
  const U = ['ArrowUp'];
  const routes = [
    ['jab x5', [[], [], [], [], []], ['wrchop', 'wrrise', 'wrxcut', 'wrheavy', 'wrskybreak'], 7],
    ['forward, then Z x4', [R, [], [], [], []], ['wrthrust', 'wrwheel', 'wrtwinstab', 'wrbump', 'wrcleave'], 6],
    ['forward held x5', [R, R, R, R, R], ['wrthrust', 'wrwheel', 'wrtwinstab', 'wrbump', 'wrcleave'], 6],
    ['jab, sweep, uppercut', [[], ['ArrowDown'], U], ['wrchop', 'wrsweep', 'wrupper']],
    ['jab x2, thrust, wheel, uppercut', [[], [], R, [], U], ['wrchop', 'wrrise', 'wrthrust', 'wrwheel', 'wrupper']],
    ['jab x4, uppercut', [[], [], [], [], U], ['wrchop', 'wrrise', 'wrxcut', 'wrheavy', 'wrupper'], 7],
    ['forward x5, uppercut off the floor', [R, [], [], [], [], U], ['wrthrust', 'wrwheel', 'wrtwinstab', 'wrbump', 'wrcleave', 'wrupper'], 7],
  ];
  const random = Math.random;
  Math.random = () => 0.5;
  try {
    for (const [name, steps, want, blows = want.length] of routes) {
      const w = arena([345]);
      const m = w.mobs[0];
      m.def = { ...m.def, aggro: true, speed: 60 };
      m.aggroUntil = 1e9;
      const kinds = [];
      let serial = w.stepSerial;
      let hp = m.hp;
      let hits = 0;
      let open = 0;
      let free = 0;
      let furthest = w.body.x;
      let back = 0;
      let gap = Infinity;
      const tick = (held, pressed) => {
        updateWorld(w, DT, keys(held, pressed));
        if (w.stepSerial !== serial) {
          kinds.push(w.pose?.kind);
          serial = w.stepSerial;
        }
        if (m.hp < hp) {
          hits++;
          free += open;
          open = 0;
        }
        hp = m.hp;
        if (hits && !(m.stagger > 0 || m.air > 0 || m.airV > 0 || m.downT > 0)) open++;
        back = Math.max(back, furthest - w.body.x);
        furthest = Math.max(furthest, w.body.x);
        if (!(m.air > 4)) gap = Math.min(gap, m.x - w.body.x - ((m.def.w ?? 30) / 2 + w.body.w / 2) * PRESS);
      };
      for (const held of steps) {
        const s0 = w.stepSerial;
        let f = 0;
        while (w.stepSerial === s0 && f++ < 90) tick(held, ['KeyZ']);
      }
      for (let i = 0; i < 30; i++) tick([], []);
      assert.deepEqual(kinds, want, name);
      assert.equal(hits, blows, `${name}: every blow lands (${hits} of ${blows})`);
      assert.equal(free, 0, `${name}: the monster free for ${free} frames mid-string`);
      assert.ok(back < 0.5, `${name}: pushed back ${back.toFixed(1)} px by her own blows`);
      assert.ok(gap > -0.5, `${name}: stepped ${(-gap).toFixed(1)} px into it`);
    }
  } finally {
    Math.random = random;
  }
});

// 2026-12-03, the player: "better to just remove hp bars for monsters seems cluttery" (one stayed
// over a monster thrown up off a grab). No bar over everyday monsters, and no option bringing it back.
test('no health bars over everyday monsters', async () => {
  const { readFileSync } = await import('node:fs');
  const scene = readFileSync(new URL('../src/render/scene.js', import.meta.url), 'utf8');
  const fightui = readFileSync(new URL('../src/render/fightui.js', import.meta.url), 'utf8');
  const options = readFileSync(new URL('../src/ui/options.js', import.meta.url), 'utf8');
  assert.ok(!/drawMobBar/.test(scene + fightui), 'no monster bar drawn');
  assert.ok(!/monsterHp/.test(options), 'no option for it');
});

test('the thrust\'s lance leaves from her hand at the blade\'s angle, not from a set height', () => {
  const w = arena([900]);
  updateWorld(w, DT, keys(['ArrowRight'], ['KeyZ']));
  let f = null;
  for (let i = 0; i < 40 && !f; i++) {
    updateWorld(w, DT, idle);
    f = w.fx.find((e) => e.kind === 'wrthrust');
  }
  assert.ok(f, 'a lance');
  assert.ok(typeof f.ang === 'number', 'at the blade\'s angle');
  assert.ok(f.y > w.body.y - 16 && f.y <= w.body.y, `at her hand, low (${(f.y - w.body.y).toFixed(0)} from her feet), not over her head`);
});

// 2026-12-03, the player: "need more combos, new animations, simple tho no hard combos, mostly
// spamming z". The direction on the first press picks the string, then Z mashed runs it: each step
// comes on the last one's link frame, each blow lands on its own frame, and the string isn't knocked
// down before its finisher. Pressed as a player taps, every 2, 4 and 6 frames.
test('Z strings mashed at any tap rhythm: each step on its link frame, each blow on its frame, no knockdown before the finisher', () => {
  const strings = [
    ['jab', [], ['jab0', 'jab1', 'jab2', 'jab3', 'jab4'], ['wrchop', 'wrrise', 'wrxcut', 'wrheavy', 'wrskybreak']],
    ['forward', ['ArrowRight'], ['ftilt', 'fwd1', 'fwd2', 'fwd3', 'fwd4'], ['wrthrust', 'wrwheel', 'wrtwinstab', 'wrbump', 'wrcleave']],
  ];
  const random = Math.random;
  Math.random = () => 0.5;
  try {
    for (const [name, first, ks, moves] of strings) {
      for (const every of [2, 4, 6]) {
        const w = arena([345]);
        const m = w.mobs[0];
        const steps = [];
        let serial = w.stepSerial;
        let hp = m.hp;
        let downEarly = false;
        for (let f = 0; f < 200 && steps.length <= 5; f++) {
          updateWorld(w, DT, keys(f < 2 ? first : [], f % every === 0 ? ['KeyZ'] : []));
          if (w.stepSerial !== serial) {
            serial = w.stepSerial;
            steps.push({ kind: w.pose.kind, at: f, hits: [] });
          }
          if (m.hp < hp) steps.at(-1).hits.push(f - steps.at(-1).at + 1);
          hp = m.hp;
          if (m.downT > 0 && steps.length < 5) downEarly = true;
        }
        const tag = `${name}, a tap every ${every} frames`;
        assert.deepEqual(steps.slice(0, 5).map((s) => s.kind), moves, tag);
        assert.ok(!downEarly, `${tag}: knocked down before the finisher`);
        for (let i = 0; i < 5; i++) {
          const [startup, total, link, more = []] = WR_FRAMES[ks[i]];
          assert.deepEqual(steps[i].hits, [startup, ...more], `${tag}: ${moves[i]}'s blows on frames ${[startup, ...more]} (landed on ${steps[i].hits})`);
          if (i < 4) {
            // (Tapped every few frames, the next step comes on the link frame or as soon after it
            // as the next tap: never sooner, and no later than the tap.)
            const gap = steps[i + 1].at - steps[i].at + 1;
            assert.ok(gap >= link && gap < link + every, `${tag}: ${moves[i + 1]} on frame ${gap} of ${moves[i]}, its link frame ${link}`);
          }
        }
      }
    }
  } finally {
    Math.random = random;
  }
});

// 2026-12-03, seen on film: her body stopped at the monster, but her drawing's lunges (the thrust, the
// twin stab, the shoulder bash) carried her sprite on over it, hiding a small monster behind her with
// its hit sparks on her face. As drawn, her figure never lunges into the monster's body.
test('mashing a Z string, her drawn lunges never carry her figure into the monster in front of her', async () => {
  const { playerPose } = await import('../src/render/scene.js');
  const { moveAt } = await import('../src/render/moves.js');
  const { roomFor } = await import('../src/render/hero.js');
  const random = Math.random;
  Math.random = () => 0.5;
  try {
    for (const [name, first] of [['jab', []], ['forward', ['ArrowRight']]]) {
      const w = arena([340]);
      const m = w.mobs[0];
      let worst = Infinity;
      for (let f = 0; f < 150; f++) {
        updateWorld(w, DT, keys(f < 2 ? first : [], f % 4 === 0 && f < 60 ? ['KeyZ'] : []));
        const p = playerPose(w);
        if (p.progress == null || m.air > 4 || m.downT > 0) continue;
        const mv = roomFor(moveAt(p.pose, p.progress, p.dur, { weapon: 'sword', hit: p.hit, fin: p.fin }), p.room);
        worst = Math.min(worst, m.x - m.def.w / 2 - (w.body.x + w.body.w / 2 + mv.lunge));
      }
      assert.ok(worst > -6, `${name}: her figure lunged ${(-worst).toFixed(1)} px into the monster`);
    }
  } finally {
    Math.random = random;
  }
});

// 2026-12-03, the player: "now do the skills, so they flow into combos", and picked each part: the
// combo toolkit (Rush, Rising Edge, Whirlwind, Sword Wave, Crash Down) on the skill bar keys, cut in
// the moment a Z blow lands, Z picking the string back up after; MP and once each per combo, no
// cooldowns. Pressed as a player taps.
const SKILL_KEYS = { KeyA: 'wrrush', KeyS: 'wrrising', KeyD: 'wrwhirl', KeyF: 'wrwave', KeyG: 'wrcrash' };
function skilled(mobs) {
  const w = arena(mobs);
  for (const [key, id] of Object.entries(SKILL_KEYS)) {
    w.char.skills[id] = 5;
    w.char.hotkeys[key] = { skill: id };
  }
  w.char.mp = 9999;
  return w;
}
// Plays `frames` frames pressing what `at(f)` says; logs each move started and each blow on the
// first monster, by frame.
function tape(w, frames, at) {
  const m = w.mobs[0];
  let serial = w.stepSerial;
  let hp = m?.hp ?? 0;
  const log = [];
  for (let f = 0; f < frames; f++) {
    w.char.mp = 9999;
    updateWorld(w, DT, keys([], at(f)));
    if (w.stepSerial !== serial) {
      serial = w.stepSerial;
      log.push({ f, key: w.stepKey });
    }
    if (m && m.hp < hp) log.push({ f, hit: true, air: m.air ?? 0, dx: m.x - w.body.x });
    hp = m?.hp ?? 0;
  }
  return log;
}

test('each Warrior skill lands its blows on the frames its frame data gives', async () => {
  const { WR_SKILL_FRAMES } = await import('../src/world/melee.js');
  const random = Math.random;
  Math.random = () => 0.5;
  try {
    for (const [key, id] of Object.entries(SKILL_KEYS)) {
      if (id === 'wrcrash' || id === 'wrwave') continue;
      const w = skilled([id === 'wrrush' ? 470 : 350]);
      const log = tape(w, 70, (f) => (f === 0 ? [key] : []));
      assert.equal(log[0].key, id, `${id} plays`);
      const [startup, , , more = []] = WR_SKILL_FRAMES[id];
      const hits = log.filter((e) => e.hit).map((e) => e.f - log[0].f + 1);
      assert.deepEqual(hits, [startup, ...more], `${id}: blows on frames ${[startup, ...more]} (${hits})`);
    }
  } finally {
    Math.random = random;
  }
});

test('a skill cuts into a landed Z blow, and Z after it carries the same string on from its link frame', async () => {
  const { WR_SKILL_FRAMES } = await import('../src/world/melee.js');
  const random = Math.random;
  Math.random = () => 0.5;
  try {
    for (const every of [2, 4, 6]) {
      // Z, Z, then Rush the moment the second cut lands, then Z mashed: the jab string goes on
      // (its third step), not back to its first.
      const w = skilled([345]);
      let rushAt = null;
      const log = tape(w, 140, (f) => {
        if (f < 12) return f % every === 0 ? ['KeyZ'] : [];
        if (rushAt == null && w.stepKey === 'basic1' && w.confirmStep === w.stepSerial) return ['KeyA'];
        return f % every === 0 ? ['KeyZ'] : [];
      });
      const moves = log.filter((e) => e.key).map((e) => e.key);
      assert.deepEqual(moves.slice(0, 5), ['basic0', 'basic1', 'wrrush', 'basic2', 'basic3'], `tap every ${every}: ${moves}`);
      const second = log.filter((e) => e.hit)[1].f;
      const rush = log.find((e) => e.key === 'wrrush').f;
      assert.ok(rush - second <= 2, `tap every ${every}: Rush cut in ${rush - second} frames after the blow`);
      const [, , link] = WR_SKILL_FRAMES.wrrush;
      const next = log.find((e) => e.key === 'basic2').f;
      const gap = next - rush + 1;
      assert.ok(gap >= link && gap < link + every, `tap every ${every}: Z on frame ${gap} of the Rush, its link ${link}`);
    }
  } finally {
    Math.random = random;
  }
});

test('each Warrior skill goes once a combo; a fresh combo gets it back', () => {
  const w = skilled([345]);
  const log = tape(w, 200, (f) => (f < 60 ? ['KeyA', ...(f % 4 === 0 && f > 30 ? ['KeyZ'] : [])] : f === 150 ? ['KeyA'] : []));
  const rushes = log.filter((e) => e.key === 'wrrush').map((e) => e.f);
  assert.equal(rushes[0], 0, 'Rush goes');
  assert.ok(rushes.every((f) => f === 0 || f >= 150), `no second Rush in the same combo (${rushes})`);
  assert.ok(rushes.includes(150), 'the next combo gets it back');
});

test('a whiffed skill plays out: nothing cuts into it before its last frame', async () => {
  const { WR_SKILL_FRAMES } = await import('../src/world/melee.js');
  const w = skilled([]);
  const log = tape(w, 80, (f) => (f === 0 ? ['KeyA'] : f % 2 === 0 ? ['KeyZ', 'KeyD'] : []));
  const next = log[1];
  assert.ok(next && next.f >= WR_SKILL_FRAMES.wrrush[1], `the next move waits out the Rush (frame ${next?.f})`);
});

test('Sword Wave holds what it hits far off long enough for a Rush to reach it and land', () => {
  const random = Math.random;
  Math.random = () => 0.5;
  try {
    const w = skilled([560]);
    const m = w.mobs[0];
    let waved = null;
    const log = tape(w, 90, (f) => {
      if (f === 0) return ['KeyF'];
      if (waved == null && m.hp < 1e9) waved = f;
      return waved != null ? ['KeyA'] : [];
    });
    const rush = log.find((e) => e.key === 'wrrush');
    assert.ok(rush, 'the Rush cut in off the wave');
    const hit = log.find((e) => e.hit && e.f > rush.f);
    assert.ok(hit, 'the Rush landed');
    assert.ok(m.stagger > 0 || hit.f - rush.f <= 12, 'still held when it got there');
  } finally {
    Math.random = random;
  }
});

test('Rising Edge takes her up after what it launched, and Z there lands an air blow', () => {
  const random = Math.random;
  Math.random = () => 0.5;
  try {
    // (Cut in off a landed Z chop up close, as it's played.)
    const w = skilled([345]);
    const m = w.mobs[0];
    let rose = null;
    const log = tape(w, 90, (f) => {
      if (rose == null && w.stepKey === 'basic0' && w.confirmStep === w.stepSerial) return (rose = f), ['KeyS'];
      return rose == null ? (f === 0 ? ['KeyZ'] : []) : f % 4 === 0 && f > rose + 4 ? ['KeyZ'] : [];
    });
    assert.ok(log.some((e) => e.key === 'wrrising'), 'Rising Edge cut in');
    const air = log.find((e) => e.key === 'basicnair');
    assert.ok(air, 'an air move after it');
    const hit = log.find((e) => e.hit && e.f > air.f);
    assert.ok(hit && hit.air > 40, `it landed up in the air (${hit?.air?.toFixed(0)})`);
    assert.ok(Math.abs(w.body.y - w.map.groundY) > 0 || m.air > 0, 'both up');
    // (It floats clear ahead of her, not tucked behind her hair: 27 px apart it hid behind her on
    // film, 2026-12-03.)
    assert.ok(hit.dx * w.body.facing >= 36, `clear ahead of her in the air (${hit.dx.toFixed(0)} px)`);
  } finally {
    Math.random = random;
  }
});

test('Crash Down bounces what it lands on back up to her chest, and Z goes on off it', () => {
  const random = Math.random;
  Math.random = () => 0.5;
  try {
    const w = skilled([345]);
    const log = tape(w, 90, (f) => (f === 0 ? ['KeyG'] : f % 4 === 0 && f > 10 ? ['KeyZ'] : []));
    const crash = log.find((e) => e.hit);
    assert.ok(crash, 'it landed on it');
    const z = log.find((e) => e.key === 'basic0');
    assert.ok(z && z.f > crash.f, 'Z after it');
    const next = log.find((e) => e.hit && e.f > z.f);
    assert.ok(next && next.air > 10 && next.air < 70, `Z hit it popped up at chest height (${next?.air?.toFixed(0)})`);
    // (Her Z steps stop at it as at a standing monster, never walking in under it: 25 px apart it
    // hung over her head on film, 2026-12-03.)
    const close = Math.min(...log.filter((e) => e.hit && e.f > z.f).map((e) => e.dx * w.body.facing));
    assert.ok(close >= 27, `her steps stop short of it (${close.toFixed(0)} px)`);
  } finally {
    Math.random = random;
  }
});
