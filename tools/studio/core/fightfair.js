// Can a person get out of a fight's mechanics? The human-dodge check (tests/human-dodge.test.js) as a module, so the
// test and the studio's Fight maker use the very same one. A fight is played in its room by a found group (the game's
// own helpers), every telegraph recorded with when it showed, where the boss was and where the group stood; then
// every stretch of casts (overlapping ones followed as one) is checked against a human's limits (core/dodgecheck.js),
// from the usual spots round the boss and from where the group really stood.
import { createWorld, updateWorld, loadMap } from '../../../src/world/world.js';
import { createBots, updateBots, makeBotCharacter } from '../../../src/world/bots.js';
import { startRun, groupOf } from '../../../src/world/dungeon.js';
import { DUNGEONS } from '../../../src/data/dungeons.js';
import { madeLists, loopSecs } from '../../../src/world/fightmaker.js';
import { failures, dodgeable, HUMAN } from './dodgecheck.js';

const DT = 1 / 60;
const idle = { held: new Set(), pressed: new Set(), locked: false };
const seeded = (n) => () => ((n = (n * 1664525 + 1013904223) % 4294967296) / 4294967296);

// The room's fight, up to `secs`: every telegraph laid down, with when it showed, where the boss was and where the
// group stood. `setup(w, bosses)` may change the bosses before the fight starts (a made fight, a phase's health).
export function recordFight(d, room, seed, { secs = 150, setup = null } = {}) {
  const mathRandom = Math.random;
  Math.random = seeded(seed * 7919 + 17);
  try {
    const rng = seeded(seed);
    const char = makeBotCharacter(rng, { name: 'Tester', pro: false, level: (DUNGEONS[d].minLevel ?? 10) + 3, jobs: ['tidemage'] });
    char.mapId = DUNGEONS[d].gate;
    const w = createWorld(char);
    w.log = () => {};
    w.bots = createBots(w, rng, { clock: () => new Date(2026, 9, 28, 20, 0) });
    const why = startRun(w, d);
    if (why) throw new Error(why);
    loadMap(w, room, null);
    w.god = true;
    w.scene = null;
    w.dungeon.met ??= {};
    for (const m of w.mobs) if (m.def.boss && m.def.mech) w.dungeon.met[m.def.mech] = true;
    const bosses = w.mobs.filter((m) => m.def.boss);
    setup?.(w, bosses);
    // (the dice rerolled as the fight starts: what a fight rolls never depends on how many rolls setting up the world
    // took, so moving a town's houses can't change a boss's test)
    Math.random = seeded(seed * 7919 + 17);
    // (and the adventurers' own dice, which the towns' townsfolk and visitors also used up while the world was set up)
    w.bots.rng = seeded(seed * 104729 + 3);
    for (const b of bosses) {
      b.engaged = true;
      b.threat = { you: 1 };
      // (its full health, as scaled for the group)
      b.hpK0 = b.hp / b.def.hp;
    }
    const seen = new Map();
    for (let f = 0; f < secs * 60; f++) {
      // (Worn down on a schedule as well as by the group, to a tenth by the end, so every phase comes up
      // whatever the group's damage is: companions hit as a player of their level does since the party
      // remake, 2026-12-06, and a slower group mustn't hide a boss's later mechanics from the check.)
      if (!setup) for (const b of bosses) if (b.hp > 0) b.hp = Math.min(b.hp, Math.max(1, b.def.hp * b.hpK0 * (1 - 0.9 * (f / (secs * 60)))));
      updateWorld(w, DT, idle);
      updateBots(w.bots, w, DT);
      if (w.scene) w.scene = null;
      for (const z of w.dungeon?.zones ?? []) {
        if (seen.has(z)) continue;
        const boss = z.from ?? bosses[0];
        seen.set(z, { seen: w.now, lands: w.now + z.warn - z.t, cast: z.from?.cast?.name ?? z.look ?? z.kind, bx: boss?.x ?? 0, group: groupOf(w).filter((g) => g.id !== 'you' && g.body).map((g) => ({ x: g.body.x, y: g.body.y })) });
      }
      if (!w.dungeon || w.map.id !== room || bosses.every((b) => b.hp <= 0)) break;
    }
    return { map: w.map, zones: [...seen.entries()].map(([z, r]) => ({ ...z, ...r })) };
  } finally {
    Math.random = mathRandom;
  }
}

// The stretches a human can't get through: [`cast: from where`].
// (`bounds` { x0, x1 }: where the fight is, for a boss on one stretch of a big field map: core/fieldfair.js)
export function dodgeProblems(map, zones, bounds = { x0: 0, x1: map.width }) {
  const groups = new Map();
  for (const r of zones) {
    const key = Math.round(r.seen * 20);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(r);
  }
  const chains = [];
  for (const g of [...groups.values()].sort((a, b) => a[0].seen - b[0].seen)) {
    const cur = chains.at(-1);
    // (a pool or a hedge that stays, or a sweep still running: till it's gone)
    if (cur && g[0].seen < Math.max(...cur.flat().map((r) => r.lands + (r.life ?? 0))) - 0.01) cur.push(g);
    else chains.push([g]);
  }
  const G = map.groundY;
  const out = [];
  for (const chain of chains) {
    const all = chain.flat();
    if (!all.some(dodgeable)) continue;
    const first = chain[0][0];
    const spots = [-260, -140, -50, 50, 140, 260].map((dx) => ({ x: Math.max(bounds.x0 + 30, Math.min(bounds.x1 - 30, first.bx + dx)), y: G }));
    for (const x of failures(map, all, [...spots, ...first.group], HUMAN, first.seen)) out.push(`${x.zone.cast}: from ${Math.round(x.start.x - first.bx)} px of the boss${Math.abs(x.start.y - G) > 2 ? ' (up on a ledge)' : ''}`);
  }
  return [...new Set(out)];
}

// A fight made in the Fight maker (world/fightmaker.js), each of its phases played in Lady Chanterelle's room (two
// low ledges, like the blank boss room) with the boss held at that phase's health, two goes each:
// { ok, problems: [{ phase, what }], casts } (casts: how many telegraphs were checked).
export function checkMadeFight(spec, { d = 'hollow', room = 'hollow2', seeds = [1, 2] } = {}) {
  const id = `__fair_${spec.id ?? 'draft'}`;
  const was = globalThis.__tenguMadeFight;
  globalThis.__tenguMadeFight = (k) => (k === id ? spec : was?.(k) ?? null);
  const problems = [];
  let casts = 0;
  try {
    for (const p of madeLists(spec)) {
      const secs = Math.max(30, loopSecs(p.list) * 1.5 + 6);
      for (const seed of seeds) {
        const { map, zones } = recordFight(d, room, seed, {
          secs,
          setup: (w, bosses) => {
            // (one boss, ours: the room's own boss plays the made fight, at this phase's health and never beaten)
            for (const [i, b] of bosses.entries()) {
              if (i > 0) {
                b.hp = 0;
                continue;
              }
              b.def = { ...b.def, mech: `made:${id}`, hp: 1e9 };
              b.hp = 1e9 * p.at;
              b.mech = {};
            }
          },
        });
        casts += zones.length;
        for (const what of dodgeProblems(map, zones)) problems.push({ phase: p.at, what });
      }
    }
  } finally {
    globalThis.__tenguMadeFight = was;
  }
  const uniq = [...new Map(problems.map((q) => [`${q.phase}|${q.what}`, q])).values()];
  return { ok: !uniq.length, problems: uniq, casts };
}
