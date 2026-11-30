// Rootwood Hollow's rooms and bosses (world/hollow.js) and the end of a run (grade, Hard, the daily
// bonus, the Rootwood set).
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { createWorld, updateWorld, loadMap, killMob } from '../src/world/world.js';
import { createBots, makeBotCharacter, recruitBot } from '../src/world/bots.js';
import { joinParty } from '../src/world/party.js';
import { startRun, gradeOf, noteHit, HARD } from '../src/world/dungeon.js';
import { MOBS } from '../src/data/mobs.js';
import { NQ_ROTATIONS } from '../src/world/nightquill.js';
import { AL_ROTATIONS, LULLABY, STONE_LINES, stayWith } from '../src/world/alder.js';
import { AL_FX, AL_HOLD } from '../src/render/alder/looks.js';

const DT = 1 / 60;
const idle = { held: new Set(), pressed: new Set(), locked: false };
function seeded(n) {
  return () => {
    n = (n * 1664525 + 1013904223) % 4294967296;
    return n / 4294967296;
  };
}
function run(opts = {}) {
  const rng = seeded(5);
  const char = makeBotCharacter(rng, { name: 'Tester', pro: false, level: 12, jobs: ['tidemage'] });
  char.mapId = 'hollow_gate';
  const w = createWorld(char);
  w.bots = createBots(w, rng, { clock: () => new Date(2026, 9, 28, 20, 0) });
  w.god = true;
  // (Hard mode is party-only: data/coop.js.)
  if (opts.hard) joinParty(w.bots, recruitBot(w.bots, w, { level: 12, jobs: ['warrior'] }), w);
  assert.equal(startRun(w, 'hollow', opts), null);
  return w;
}
const step = (w, secs) => {
  for (let i = 0; i < secs * 60; i++) {
    updateWorld(w, DT, idle);
    if (w.scene) w.scene = null;
  }
};

test("Warden Nightquill's Curfew sets its pools of light at her Watch Loft's lantern posts", () => {
  const w = run();
  loadMap(w, 'hollow4', 'west');
  const m = w.mobs.find((x) => x.def.id === 'nightquill');
  assert.ok(m, 'she keeps the Watch Loft');
  m.engaged = true;
  m.threat = { you: 10 };
  m.mech ??= { phase: 2 };
  const curfew = NQ_ROTATIONS.LIGHTS_OUT.find((c) => c.cast === 'Curfew!');
  curfew.run(w, m, []);
  const pools = w.dungeon.zones.filter((z) => z.look === 'nqPool');
  assert.deepEqual(pools.map((z) => z.x), w.map.nqPosts, 'one pool under each lantern');
  assert.ok(pools.every((z) => z.post && z.light));
  assert.ok(w.dungeon.room.darkUntil > w.now, 'lights out');
  // (the lanterns light up while the dark lasts: render/watchloft/)
  for (let i = 0; i < 60; i++) updateWorld(w, DT, idle);
  assert.ok(w.map.nqLit > 0.5);
});

test('the sap floods the Root Gate floor now and then, and only the floor', () => {
  const w = run();
  loadMap(w, 'hollow5', 'west');
  const f = w.dungeon.room.flood;
  f.t = 0.01;
  step(w, 0.1);
  assert.equal(f.state, 'rising');
  step(w, w.map.flood.warn + 0.2);
  assert.equal(f.state, 'flooded');
  w.god = false;
  const hp = w.char.hp;
  step(w, 1.2);
  assert.ok(w.char.hp < hp, 'the sap stings on the floor');
  // On a ledge it can't reach you.
  Object.assign(w.body, { x: 500, y: 300, onGround: true, vy: 0 });
  const up = w.char.hp;
  step(w, 1.1);
  assert.ok(w.char.hp >= up - 1);
});

test('Mother Alder sings a line of her lullaby with each cast, turns to Summer, holds on at a third till her lullaby is sung back to her on the note stones, and falls asleep at the end', () => {
  const w = run();
  loadMap(w, 'hollow6', 'west');
  const m = w.mobs.find((x) => x.def.id === 'alder');
  assert.ok(m, 'she keeps the Heart of the Hollow');
  m.engaged = true;
  m.threat = { you: 10 };
  // Each cast is named on her cast bar and drawn in her own look, the next line of her lullaby over her head.
  for (let k = 0; k < 120 && !m.cast; k++) step(w, 0.1);
  assert.ok(m.cast && AL_ROTATIONS.spring.some((c) => c.cast === m.cast.name), 'a Spring cast');
  assert.equal(m.saying?.line, LULLABY[0], 'her first line');
  assert.ok(w.dungeon.zones.some((z) => !z.hit && z.look?.startsWith('al')), 'warned in her own look');
  // Summer from 65%, once her cast is done.
  m.hp = m.def.hp * 0.6;
  for (let k = 0; k < 80 && m.mech.phase !== 2; k++) step(w, 0.1);
  assert.equal(m.mech.phase, 2, 'Summer');
  // Blows can't take her below a third...
  const third = Math.ceil(m.def.hp / 3);
  m.hp = third + 50;
  const dealt = noteHit(w, m, { damage: 99999, party: null });
  assert.equal(m.hp - dealt, third, 'no lower than a third');
  m.hp -= dealt;
  step(w, 0.1);
  // ...where she clutches Elder Yomogi (her cast dropped) and nothing gets past her: Sing Her to Sleep.
  assert.ok(m.holding && m.shield && m.mech.phase === 3, 'she holds on');
  assert.ok(!w.dungeon.room.adds.length, "no Root Tendrils (they were Gnarlroot's)");
  assert.equal(noteHit(w, m, { damage: 500, party: null }), 0, 'nothing gets past while she holds on');
  // Note stones light one after another: to stand on, not to dodge. The first left alone: she holds on tighter,
  // and it comes round again.
  const lit = () => w.dungeon.zones.filter((z) => z.look === 'alStone' && !z.hit).sort((a, b) => b.t - a.t)[0] ?? null;
  let first = null;
  for (let i = 0; i < 60 * 5 && !first; i++) {
    updateWorld(w, DT, idle);
    first = lit();
  }
  assert.ok(first?.soak && first.warn >= 3, 'a note stone lights');
  for (let i = 0; i < 60 * 6 && !first.hit; i++) {
    Object.assign(w.body, { x: first.x + 300 });
    updateWorld(w, DT, idle);
  }
  assert.ok(first.missed && m.holding.missAt != null, 'missed: she holds on tighter');
  assert.ok(m.mech.stones.queue.some((q) => q.x === first.x && q.y === first.y), 'and it comes round again');
  // Stand on each as it chimes: four lines sung back to her, in order, and she lets him go (he runs off to a
  // safe spot): Winter, and blows land again.
  const sung = [];
  for (let i = 0; i < 60 * 40 && m.letGo == null; i++) {
    const z = lit();
    if (z) Object.assign(w.body, { x: z.x, y: z.y, vx: 0, vy: 0, onGround: true });
    updateWorld(w, DT, idle);
    if (w.scene) w.scene = null;
    for (const o of w.dungeon.zones) if (o.look === 'alStone' && o.sung && !sung.includes(o)) sung.push(o);
  }
  assert.deepEqual(sung.map((o) => o.text), STONE_LINES, 'four lines sung back, in order');
  assert.ok(m.letGo != null && !m.holding && !m.shield && m.mech.phase === 4, 'she lets him go');
  assert.ok(m.yomogiX > 0 && m.yomogiX < w.map.width);
  assert.ok(noteHit(w, m, { damage: 500, party: null }) > 0);
  // Stay With Me: the group is told who she reaches for; staying in her arms to the end of the line is safe.
  const stay = AL_ROTATIONS.winter.find((c) => c.cast === 'Stay With Me');
  Object.assign(w.body, { x: m.x + 40, vx: 0 });
  stay.run(w, m, [{ id: 'you', body: w.body, role: 'dps' }]);
  assert.equal(stayWith(w)?.id, 'you', 'the group knows who she reaches for');
  const z = w.dungeon.zones.find((o) => o.look === 'alEmbrace');
  assert.ok(z && !z.target, 'her reach stays on her');
  for (let i = 0; i < (z.warn + 0.2) * 60 && !z.hit; i++) {
    Object.assign(w.body, { x: m.x + 40, vx: 0 });
    updateWorld(w, DT, idle);
    if (w.scene) w.scene = null;
  }
  assert.ok(z.hit && z.stayed && !z.broke, 'stayed with her to the end of the line');
  // And at the end she falls asleep: the Hollow calmed, Elder Yomogi home.
  m.hp = 0;
  killMob(w, m, true);
  assert.ok(w.char.elders?.yomogi, 'Elder Yomogi goes home');
});

// Her own look for every cast (render/alder/looks.js), each warned and landing on its own hold.
test("every one of Mother Alder's casts is drawn in her own look", () => {
  const looks = new Set();
  for (const list of Object.values(AL_ROTATIONS)) for (const c of list) if (c.look) looks.add(c.look);
  for (const k of ['alSeed', 'alRing', 'alRoot', 'alBramble', 'alEmbrace', 'alLast', 'alStone']) looks.add(k);
  for (const k of looks) {
    assert.ok(AL_FX[k]?.warn && AL_FX[k]?.hit, `${k} is drawn`);
    assert.ok(AL_HOLD[k] > 0, `${k} lands for a while`);
  }
});

// (The Sprouts' cheer counts against whoever keeps the room: Lady Chanterelle's Kitchen Garden.)
test('Lady Chanterelle keeps her Kitchen Garden, and every freed Sprout cheers the group on', () => {
  const w = run();
  loadMap(w, 'hollow2', 'west');
  const q = w.mobs.find((m) => m.def.id === 'chanterelle');
  assert.ok(q, 'she is in her garden');
  q.engaged = true;
  q.threat = { you: 10 };
  step(w, 0.1);
  const plain = noteHit(w, q, { damage: 100, party: null });
  w.dungeon.cheer = 4;
  const cheered = noteHit(w, q, { damage: 100, party: null });
  assert.equal(cheered, Math.round(plain * 1.16));
});

test('Hard mode toughens the Hollow, and a run is graded', () => {
  const w = run({ hard: true });
  const imp = w.mobs.find((m) => m.def.id === 'rootling');
  assert.equal(imp.def.hp, Math.round(MOBS.rootling.hp * HARD.hp));
  assert.equal(gradeOf(9 * 60, 0, 1), 'S');
  assert.equal(gradeOf(14 * 60, 0, 5), 'A');
  assert.equal(gradeOf(20 * 60, 1, 5), 'B');
  assert.equal(gradeOf(20 * 60, 3, 9), 'C');
});
