// Content integrity: every reference in the data points at something real, and every ledge is reachable.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { MAPS } from '../src/data/maps.js';
// (The maps built in code: your Mochi Garden, and the Race Stadium and its courses.)
import '../src/world/garden.js';
import '../src/world/stadium.js';
import { MOBS } from '../src/data/mobs.js';
import { ITEMS, JOB_SLOTS } from '../src/data/items.js';
import { NPCS } from '../src/data/npcs.js';
import { QUESTS } from '../src/data/quests.js';
import { JOBS } from '../src/data/jobs.js';
import { SKILLS, skillAt } from '../src/data/skills.js';
import { createCharacter, gainExp } from '../src/core/character.js';
import { acceptQuest, questState, recordKill, completeQuest, trackedQuests, toggleTracked, TRACK_MAX, npcMap, objectiveHint, noteTalk, noteVisit, waitingToTalk } from '../src/core/quests.js';
import { countItem } from '../src/core/inventory.js';
import { addItem } from '../src/core/inventory.js';
import { surfacesOf, groundAt, ropeTop } from '../src/world/physics.js';
import { navOf } from '../src/world/nav.js';
import { crowdingOf, PAINTED_LAYOUTS } from '../tools/studio/core/crowding.js';

test('every portal leads to a real map and a real portal there', () => {
  for (const map of Object.values(MAPS)) {
    for (const p of map.portals) {
      if (p.hidden) continue;
      const dest = MAPS[p.to];
      assert.ok(dest, `${map.id}.${p.id} -> missing map ${p.to}`);
      assert.ok(dest.portals.some((q) => q.id === p.toPortal), `${map.id}.${p.id} -> missing portal ${p.to}.${p.toPortal}`);
    }
  }
});

test('spawns, NPCs, and towns reference real things', () => {
  for (const map of Object.values(MAPS)) {
    assert.ok(MAPS[map.town], `${map.id} town`);
    for (const s of map.spawns) assert.ok(MOBS[s.mob], `${map.id} spawn ${s.mob}`);
    for (const n of map.npcs) assert.ok(NPCS[n.id], `${map.id} npc ${n.id}`);
  }
});

test('every surface can be reached from the way in, and left again', () => {
  for (const map of Object.values(MAPS)) {
    // (A Mochi race course is run by the racers, up its climbing walls; you only watch from the end.)
    if (map.race) continue;
    const surfaces = surfacesOf(map);
    const nav = navOf(map);
    // (The walk paths' walks and jumps, and three moves they don't take: Down + Jump through a ledge onto the floor right
    // under it, a spring throwing you up onto a floor over it (the beach's crow's nest), and an updraft lifting you to its top.
    // The Mochi Garden's net under its rope bridge is only reached by dropping through the bridge and left by its bounce,
    // and its cloud bank is left up the updraft; the studio's reach check counts the same, tools/studio/core/layoutchecks.js.)
    const moves = nav.edges.map((list) => list.map((e) => e.to));
    const on = (s, x) => x >= s.x1 && x <= s.x2;
    surfaces.forEach((a, i) => {
      if (a.ground) return;
      for (let x = a.x1 + 6; x <= a.x2 - 6; x += 8) {
        let best = -1;
        surfaces.forEach((s, j) => {
          if (j !== i && on(s, x) && s.yAt(x) > a.yAt(x) + 1 && (best < 0 || s.yAt(x) < surfaces[best].yAt(x))) best = j;
        });
        if (best >= 0 && !moves[i].includes(best)) moves[i].push(best);
      }
    });
    for (const sp of map.springs ?? []) {
      const from = surfaces.findIndex((s) => on(s, sp.x) && Math.abs(s.yAt(sp.x) - (sp.y + (sp.sag ?? 0) / 2)) <= 4 + (sp.sag ?? 0) / 2);
      if (from < 0) continue;
      surfaces.forEach((s, j) => {
        const x = Math.max(s.x1, Math.min(s.x2, sp.x));
        if (j !== from && Math.abs(x - sp.x) <= 60 && s.yAt(x) < sp.y && sp.y - s.yAt(x) <= (sp.up ?? 120) + 10) moves[from].push(j);
      });
    }
    for (const u of map.updrafts ?? []) {
      const half = (u.w ?? 60) / 2;
      surfaces.forEach((a, i) => {
        const x = Math.max(a.x1, Math.min(a.x2, u.x));
        if (Math.abs(x - u.x) > half || a.yAt(x) < u.top - 10 || a.yAt(x) > u.bottom + 40) return;
        surfaces.forEach((b, j) => {
          const bx = Math.max(b.x1, Math.min(b.x2, u.x));
          if (j !== i && Math.abs(bx - u.x) <= half + 80 && b.yAt(bx) < a.yAt(x) && b.yAt(bx) >= u.top - 20) moves[i].push(j);
        });
      });
    }
    const start = map.portals.find((p) => !p.hidden) ?? map.portals[0];
    const s0 = surfaces.findIndex((s) => start.x >= s.x1 && start.x <= s.x2 && Math.abs(s.yAt(start.x) - start.y) < 2);
    assert.ok(s0 >= 0, `${map.id}: the entrance stands on a surface`);
    const reach = (back) => {
      const seen = new Set([s0]);
      const queue = [s0];
      while (queue.length) {
        const i = queue.shift();
        surfaces.forEach((_, j) => {
          const linked = back ? moves[j].includes(i) : moves[i].includes(j);
          if (linked && !seen.has(j)) {
            seen.add(j);
            queue.push(j);
          }
        });
      }
      return seen;
    };
    const there = reach(false);
    const home = reach(true);
    surfaces.forEach((s, i) => {
      const name = s.ground ? `ground ${s.x1}-${s.x2}` : `ledge at (${s.x1}, ${s.y})`;
      assert.ok(there.has(i), `${map.id}: ${name} can't be reached`);
      assert.ok(home.has(i), `${map.id}: ${name} is a dead end`);
    });
  }
});

test('ropes hang from a surface and reach one below; ledges clear the ground', () => {
  for (const map of Object.values(MAPS)) {
    const surfaces = surfacesOf(map);
    for (const r of map.ropes) {
      const bottom = surfaces.some((s) => r.x >= s.x1 && r.x <= s.x2 && Math.abs(s.yAt(r.x) - r.bottom) < 2);
      assert.ok(ropeTop(map, r) && bottom, `${map.id}: rope at x=${r.x}`);
    }
    // (A footbridge or dock over a pool, `walkOn`, is level with the ground it leaves from.
    //  A thing `afloat` on a pond, an ice cube or a lemon slice, rides the water: the ground under
    //  it is the bed you wade over, so it only has to sit on the water's skin, over the water.)
    const rides = (p) => p.afloat && (map.water || []).some((w) => p.x >= w.x1 && p.x + p.w + (p.drift?.dx || 0) <= w.x2 && w.y - p.y >= 0 && w.y - p.y <= 16);
    for (const p of map.platforms.filter((q) => !q.walkOn)) {
      if (p.afloat) {
        assert.ok(rides(p), `${map.id}: afloat ledge at (${p.x}, ${p.y}) isn't on a pond's water`);
        continue;
      }
      for (let x = p.x; x <= p.x + p.w; x += 10) assert.ok(groundAt(map, x) - p.y >= 44, `${map.id}: ledge at (${p.x}, ${p.y}) sits on the ground at x ${x}`);
    }
  }
});

test("town ledges stay clear of the NPCs' buildings", () => {
  for (const map of Object.values(MAPS).filter((m) => m.isTown)) {
    // (A painted town draws its own shops, a cart under a net or a hall with a yard across its roof, at their own sizes:
    //  there the crowding check reads what is really painted.)
    if (PAINTED_LAYOUTS[map.look?.painted]) {
      assert.deepEqual(crowdingOf(map).map((f) => f.what), [], map.id);
      continue;
    }
    // (Only those with a stall or hall behind them: Fawnelle stands under the moon tree's bough.)
    for (const n of map.npcs.filter((q) => NPCS[q.id]?.building)) {
      for (const p of map.platforms.filter((q) => !q.walkOn)) {
        const over = p.x < n.x + 75 && p.x + p.w > n.x - 75;
        assert.ok(!over || p.y + (p.thick ?? 40) < groundAt(map, n.x) - 170, `${map.id}: ledge at (${p.x}, ${p.y}) hides ${n.id}'s building`);
      }
    }
  }
});

test('monsters and portals stand on something, and NPCs on flat ground', () => {
  for (const map of Object.values(MAPS)) {
    const surfaces = surfacesOf(map);
    const on = (x, y, slack) => surfaces.some((s) => x >= s.x1 && x <= s.x2 && Math.abs(s.yAt(x) - y) < slack);
    for (const sp of map.spawns) assert.ok(on(sp.x, sp.y, 4), `${map.id}: ${sp.mob} at (${sp.x}, ${sp.y})`);
    for (const p of map.portals) assert.ok(on(p.x, p.y, 2), `${map.id}: portal ${p.id}`);
    for (const n of map.npcs) assert.equal(groundAt(map, n.x - 12), groundAt(map, n.x + 12), `${map.id}: ${n.id}`);
  }
});

test('mob drops, NPC shops, and quest rewards are real items', () => {
  for (const m of Object.values(MOBS)) for (const d of m.drops) assert.ok(d.gear ? JOB_SLOTS.includes(d.gear) || d.gear === 'earring' : ITEMS[d.id], `${m.id} drop ${d.id ?? d.gear}`);
  for (const n of Object.values(NPCS)) {
    for (const id of n.shop ?? []) assert.ok(ITEMS[id], `${n.id} sells ${id}`);
    for (const q of n.quests ?? []) assert.ok(QUESTS[q], `${n.id} quest ${q}`);
  }
  for (const q of Object.values(QUESTS)) {
    assert.ok(NPCS[q.giver], `${q.id} giver`);
    for (const r of q.rewards.items) assert.ok(ITEMS[r.id], `${q.id} reward ${r.id}`);
    for (const o of q.objectives) {
      const real = { kill: () => MOBS[o.mob], collect: () => ITEMS[o.item], talk: () => NPCS[o.npc], deliver: () => NPCS[o.npc] && ITEMS[o.item], visit: () => MAPS[o.map], job: () => o.tier >= 1, catch: () => ITEMS[o.fish]?.fish && MAPS[o.map] }[o.type];
      assert.ok(real?.(), `${q.id} objective`);
      // Whatever has to be delivered is handed over on accepting.
      if (o.type === 'deliver') assert.ok(q.gives?.some((g) => g.id === o.item), `${q.id} gives ${o.item}`);
    }
    if (q.prereq) assert.ok(QUESTS[q.prereq], `${q.id} prereq`);
    if (!q.retired) assert.ok(NPCS[q.giver].quests?.includes(q.id), `${q.giver} offers ${q.id}`);
  }
});

test('every job but Novice has skills, and every skill works at every level', () => {
  // (A job still being made, `unfinished`, has none yet. Nor, for now, the Warrior's two paths: their
  // skills left with her old kit, 2026-12-04, the player: "remove grab and all skills"; her new hotbar
  // skills are her first job's.)
  // (Nor the Mage while her new skills are being made, 2026-12-04, "Clear it, like Warrior".)
  for (const job of Object.values(JOBS).filter((j) => !j.unfinished && !j.retired && j.id !== 'tidemage')) {
    assert.ok(Object.values(SKILLS).some((s) => s.job === job.id), `${job.id} has no skills`);
  }
  for (const s of Object.values(SKILLS)) {
    for (let lv = 1; lv <= s.maxLevel; lv++) {
      const at = skillAt(s.id, lv);
      if (s.type === 'passive') assert.ok(at.passive, s.id);
      else assert.ok(Number.isFinite(at.mp), `${s.id} mp at ${lv}`);
    }
  }
});

test('a quest runs from accept to rewards', () => {
  const c = createCharacter('Q', {});
  gainExp(c, 200);
  assert.equal(acceptQuest(c, 'first_steps'), true);
  assert.equal(questState(c, 'first_steps'), 'ready', 'no objectives means ready at once');
  const r = completeQuest(c, 'first_steps');
  // (Its cotton shorts were retired with the rest of the armour, 2026-11-16: tonics only now.)
  assert.ok(r && c.inventory.use.some((e) => e.id === 'red_potion'));
  assert.equal(questState(c, 'fluffy'), 'available');
  acceptQuest(c, 'fluffy');
  addItem(c.inventory, 'fluff', 8);
  assert.equal(questState(c, 'fluffy'), 'ready');
  completeQuest(c, 'fluffy');
  assert.equal(questState(c, 'fluffy'), 'done');
  assert.equal(c.inventory.etc.length, 0, 'collected items are handed in');
  gainExp(c, 1000);
  acceptQuest(c, 'snail_trouble');
  for (let i = 0; i < 12; i++) recordKill(c, 'snailbun');
  assert.equal(questState(c, 'snail_trouble'), 'ready');
});

test('every skill plays a move the hero knows how to draw', async () => {
  const { MOVES } = await import('../src/render/moves.js');
  const { SKILLS } = await import('../src/data/skills.js');
  for (const s of Object.values(SKILLS)) {
    if (s.type === 'passive') continue;
    assert.ok(s.anim, `${s.id} has a move`);
    assert.ok(MOVES[s.anim], `${s.id} plays "${s.anim}", which exists`);
  }
});

test('NPCs wear real gear, and shops list their job-gear levels apart from it', () => {
  for (const npc of Object.values(NPCS)) {
    if (npc.gear) {
      assert.ok(!Array.isArray(npc.gear) && typeof npc.gear === 'object', `${npc.id} wears gear by slot`);
      for (const [slot, g] of Object.entries(npc.gear)) assert.ok(ITEMS[g.id], `${npc.id} ${slot}: ${g.id} exists`);
    }
    if (npc.stockLevels) assert.ok(Array.isArray(npc.stockLevels) && npc.stockLevels[0] <= npc.stockLevels[1], `${npc.id} stock levels`);
  }
});

test('every quest giver stands somewhere and every objective says where to go', () => {
  for (const q of Object.values(QUESTS)) {
    assert.ok(npcMap(q.giver), `${q.id}: giver ${q.giver} is on no map`);
    for (const o of q.objectives) assert.ok(objectiveHint(o), `${q.id}: no hint for ${o.mob ?? o.item}`);
  }
});

test('the tracker follows every quest until you pin your own, and new quests join your pins', () => {
  const char = createCharacter('Pinner', {});
  char.level = 20;
  char.quests.first_steps = { state: 'done' };
  char.quests.marlo_scales = { state: 'done' };
  for (const id of ['fluffy', 'snail_trouble', 'mush_menace']) acceptQuest(char, id);
  assert.deepEqual(trackedQuests(char), ['fluffy', 'snail_trouble', 'mush_menace']);
  assert.equal(toggleTracked(char, 'snail_trouble'), false);
  assert.deepEqual(trackedQuests(char), ['fluffy', 'mush_menace']);
  acceptQuest(char, 'tusk_trader');
  assert.deepEqual(trackedQuests(char), ['fluffy', 'mush_menace', 'tusk_trader']);
  // Finished quests drop off; the list never grows past the limit.
  char.quests.fluffy = { state: 'done' };
  assert.deepEqual(trackedQuests(char), ['mush_menace', 'tusk_trader']);
  toggleTracked(char, 'snail_trouble');
  assert.ok(trackedQuests(char).length <= TRACK_MAX);
});

test('errands: talks go in order, a delivery hands the item over, a visit can need a climb', () => {
  const c = createCharacter('Hana', {});
  gainExp(c, 4e6);
  // Lulu's gossip: Mira, then Pip, then Kestrel.
  acceptQuest(c, 'lulu_gossip');
  assert.ok(waitingToTalk(c, 'mira'));
  assert.ok(!waitingToTalk(c, 'pip'), 'Pip comes after Mira');
  assert.equal(noteTalk(c, 'pip').length, 0, 'not before Mira');
  assert.equal(noteTalk(c, 'mira')[0].say.length > 0, true);
  noteTalk(c, 'pip');
  assert.equal(questState(c, 'lulu_gossip'), 'active');
  noteTalk(c, 'kestrel');
  assert.equal(questState(c, 'lulu_gossip'), 'ready');
  const cashBefore = c.cash;
  assert.ok(completeQuest(c, 'lulu_gossip'));
  assert.ok(c.inventory.cash.some((e) => e.id === 'cash_casual_bow'), 'an outfit piece as a reward');
  assert.ok(c.cash > cashBefore);
  // Pip's parcel: carried from the start, gone once Rook has it.
  c.quests.snail_trouble = { state: 'done' };
  acceptQuest(c, 'pip_parcel');
  assert.equal(countItem(c.inventory, 'parcel'), 1);
  noteTalk(c, 'rook');
  assert.equal(countItem(c.inventory, 'parcel'), 0);
  assert.equal(questState(c, 'pip_parcel'), 'ready');
  // The lookout: being in the canyon isn't enough, you have to climb to the top.
  c.quests.canyon_eggs = { state: 'done' };
  c.quests.canyon_stingers = { state: 'done' };
  acceptQuest(c, 'canyon_lookout');
  assert.equal(noteVisit(c, 'canyon', { y: 720 }).length, 0);
  assert.equal(noteVisit(c, 'canyon', { y: 320 }).length, 1);
  assert.equal(noteTalk(c, 'bramble').length, 1);
  assert.equal(questState(c, 'canyon_lookout'), 'ready');
});

test('a daily quest comes back the next day', () => {
  const c = createCharacter('Hana', {});
  gainExp(c, 4e6);
  acceptQuest(c, 'daily_meadow');
  for (let i = 0; i < 15; i++) recordKill(c, 'pumpgob');
  assert.ok(completeQuest(c, 'daily_meadow'));
  assert.equal(questState(c, 'daily_meadow'), 'done', 'done for today');
  c.quests.daily_meadow.day = '2020-1-1';
  assert.equal(questState(c, 'daily_meadow'), 'available', 'open again tomorrow');
});

test("in a town, the shops, the stove and the job's instructor are a short walk from the plaza", async () => {
  const { NPCS } = await import('../src/data/npcs.js');
  for (const m of Object.values(MAPS)) {
    if (!m.isTown || m.plaza == null) continue;
    // (a short walk grows with the town: the wide remade towns, like Ember Crag at 4700 with Brann by his Hall in the
    // Training Yard, get up to a third of their width; the player, 2026-12-06, "its ok")
    const walk = Math.max(850, m.width / 3);
    if (m.stove != null) assert.ok(Math.abs(m.stove - m.plaza) <= walk, `${m.id}: the stove`);
    for (const n of m.npcs) {
      const def = NPCS[n.id];
      if (def?.shop || def?.role === 'instructor' || def?.polish) assert.ok(Math.abs(n.x - m.plaza) <= walk, `${m.id}: ${n.id} is ${Math.abs(n.x - m.plaza)} from the plaza`);
    }
  }
});

// Every monster you can hunt has its own loot table in three tiers (data/mobs.js). (Most had an
// armour piece as their rare prize: that went with the retired armour, 2026-11-16, and the new gear
// will bring new prizes. Until then a monster has at most one, an earring.)
test('every hunted monster has a common drop, an uncommon one, and at most one rare signature prize', async () => {
  const { rollLoot } = await import('../src/world/drops.js');
  const { MAPS } = await import('../src/data/maps.js');
  const hunted = new Set(Object.values(MAPS).flatMap((m) => (m.spawns ?? []).map((sp) => sp.mob)));
  for (const m of Object.values(MOBS)) {
    if (m.boss || !hunted.has(m.id)) continue;
    const rare = m.drops.filter((d) => d.chance <= 0.02);
    assert.ok(rare.length <= 1, `${m.id}: at most one rare prize`);
    assert.ok(m.drops.some((d) => d.chance >= 0.3), `${m.id}: a common drop`);
    assert.ok(m.drops.some((d) => d.chance > 0.02 && d.chance < 0.3), `${m.id}: an uncommon drop`);
    if (!rare.length) continue;
    // The prize is gear rolled in the top half of its numbers (and at least Dreamy, where it has a
    // potential), and a slot prize is the hero's own job's piece.
    const prize = rollLoot({ ...m, drops: [{ ...rare[0], chance: 1 }] }, Math.random, (d) => d.family === 'mage' || !d.family).find((l) => l.inst);
    assert.ok(prize && ITEMS[prize.inst.id].type === 'equip' && Object.values(prize.inst.roll).every((r) => r >= 0.5) && (!prize.inst.pot || prize.inst.pot.tier >= 1), `${m.id}: the prize is a good roll`);
    if (rare[0].gear && rare[0].gear !== 'earring') assert.equal(ITEMS[prize.inst.id].family, 'mage', `${m.id}: for your own job`);
  }
});
