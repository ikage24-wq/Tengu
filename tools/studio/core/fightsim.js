// The rotation tuner (docs/studio.md, "Generators"): a boss's fight played out with the game's own code, the group
// fighting it and the hero on the autopilot (core/pilot.js), with its rotation's pace changed (every cast's wait
// and every cast bar, a factor each), many times; each pace reported as the fight's length, its wipes and downs,
// aiming at the 1.5 to 2 minute fights. Nothing is changed for you: the Boss fights tool saves a tuning you pick.
import { pilotInput } from './pilot.js';
import { FIGHT_TUNES } from '../../../src/data/fights/index.js';
import { DUNGEONS } from '../../../src/data/dungeons.js';
import { computeStats } from '../../../src/core/stats.js';
// (a hero at the dungeon's own level, as the job-balance script makes one: its job line, its level's weapon,
// every skill of its line)
import { balanceChar } from '../../balance.mjs';

// (the world as it was, put back after: the same as the hunting-flow scorer's)
function snapshot(world) {
  const out = {};
  for (const [k, v] of Object.entries(world)) {
    if (typeof v === 'function' || ['map', 'mobs', 'bots', 'net', 'body', 'dungeon'].includes(k)) out[k] = { ref: v };
    else {
      try {
        out[k] = { copy: structuredClone(v) };
      } catch {
        out[k] = { ref: v };
      }
    }
  }
  out.body = { copy: structuredClone(world.body) };
  return out;
}
function restore(world, snap) {
  for (const k of Object.keys(world)) if (!(k in snap)) delete world[k];
  for (const [k, v] of Object.entries(snap)) world[k] = 'copy' in v ? structuredClone(v.copy) : v.ref;
}

// A fight set up in `roomId` at a pace (`gapK`, `durK`: the waits and the cast bars), from `seed`, with a hero at
// the dungeon's level: { world, boss(), step(), over(), result(frames), end() } (end puts the world back).
// `hpK` a tougher boss (its health that many times over, here only) and `safe` a hero who can't be hurt: for a film
// that shows every phase (the player, 2026-12-15: "make her more tanky to see" the phases).
function beginFight(G, roomId, { seed = 1, gapK = 1, durK = 1, job = null, level = null, hpK = 1, safe = false } = {}) {
  const world = G.world;
  const snap = snapshot(world);
  const d = Object.values(DUNGEONS).find((q) => q.rooms?.includes(roomId));
  const lv = level ?? (d ? d.minLevel + 3 : world.char.level);
  const hook = globalThis.__tenguFight;
  let boss = null;
  // (the pace tried, over any pace the fight already has saved)
  globalThis.__tenguFight = {
    tune: () => null,
    pace: (b) => {
      if (b !== boss) return null;
      const saved = FIGHT_TUNES[b?.def?.id]?._pace;
      return { gapK: (saved?.gapK ?? 1) * gapK, durK: (saved?.durK ?? 1) * durK };
    },
    seen: () => {},
  };
  const end = () => {
    globalThis.__tenguFight = hook;
    restore(world, snap);
  };
  // (the hero for the fight, put back after with the rest)
  try {
    const c = balanceChar(job ?? world.char.job ?? 'tidemage', lv);
    c.name = world.char.name;
    world.char = c;
    world.stats = computeStats(c);
  } catch {
    // (a job the balance script doesn't know: the hero as they are)
  }
  G.reseed(seed);
  world.now = 1000;
  world.dungeon = null;
  const why = G.goTo(roomId);
  if (why) {
    end();
    return { error: why };
  }
  world.now = 1000;
  G.showBosses(true);
  world.god = safe;
  boss = world.mobs.find((m) => m.def.boss) ?? null;
  if (!boss) {
    end();
    return { error: 'no boss in this room' };
  }
  const tough = (b) => {
    if (hpK === 1 || b.hpK) return;
    b.hpK = hpK;
    b.def = { ...b.def, hp: Math.round(b.def.hp * hpK) };
    b.hp = Math.round(b.hp * hpK);
  };
  tough(boss);
  const w0 = world.dungeon?.wipes ?? 0;
  const d0 = world.dungeon?.downs ?? 0;
  const max = boss.def.hp ?? boss.hp;
  return {
    world,
    boss: () => boss,
    step() {
      G.step(1 / 60, { play: true, input: pilotInput(world) });
      // (the boss may be a new monster after a wipe: the room set again)
      if (!world.mobs.includes(boss)) boss = world.mobs.find((m) => m.def.boss) ?? boss;
      tough(boss);
    },
    over: () => boss.hp <= 0 || world.map.id !== roomId,
    result: (f) => {
      const won = boss.hp <= 0;
      return { secs: Math.round(f / 6) / 10, won, wipes: (world.dungeon?.wipes ?? w0) - w0, downs: (world.dungeon?.downs ?? d0) - d0, bossLeft: won ? 0 : Math.round((Math.max(0, boss.hp) / max) * 100) };
    },
    end,
  };
}

// One fight played out: { secs, won, wipes, downs, bossLeft }. `limit` seconds at most.
export async function simFight(G, roomId, { limit = 300, ...o } = {}) {
  const F = beginFight(G, roomId, o);
  if (F.error) return { error: F.error };
  try {
    let f = 0;
    for (; f < limit * 60; f++) {
      F.step();
      if (F.over()) break;
      if (f % 1800 === 0) await new Promise((r) => setTimeout(r, 0));
    }
    return F.result(f);
  } finally {
    F.end();
  }
}

// One fight filmed through the game's camera, `speed` times as fast (an MP4 into the outbox): { film, ...result }.
// (`bitrate`: lower for a film small enough to send to a phone, which takes 30 MB at most)
export async function filmFight(S, roomId, { limit = 240, speed = 3, probe = null, bitrate = 4_000_000, ...o } = {}) {
  const { recordCanvas } = await import('./mp4.js');
  const F = beginFight(S.game, roomId, o);
  if (F.error) return { error: F.error };
  const mode = S.mode;
  S.recording = true;
  S.mode = 'play';
  S.game.cam.ready = false;
  let f = 0;
  let tail = 0;
  let res = null;
  try {
    const blob = await recordCanvas(S.canvas, Math.ceil((limit * 60) / speed) + 60, () => {
      if (!F.over()) {
        for (let k = 0; k < speed && !F.over() && f < limit * 60; k++, f++) {
          F.step();
          S.t += 1 / 60;
        }
      } else if (tail++ > 45) return false;
      S.render();
      probe?.(f, F);
      return f < limit * 60 || tail < 45;
    }, { bitrate });
    res = F.result(f);
    const name = `studio/fights/${roomId}-pace-${o.gapK ?? 1}x${o.durK ?? 1}-${new Date().toISOString().slice(11, 19).replace(/:/g, '')}.mp4`;
    await S.api.out(name, blob);
    res.film = name;
  } finally {
    S.recording = false;
    S.mode = mode;
    F.end();
  }
  return res;
}

// Paces tried: each fought `seeds.length` times; the results best first (nearest the 1.5-2 minute target with
// the fewest wipes). `each(i, n)` hears each pace's end.
export const PACES = [
  { gapK: 1, durK: 1, say: 'as it is' },
  { gapK: 0.8, durK: 1, say: 'casts come quicker' },
  { gapK: 1.25, durK: 1, say: 'more room between casts' },
  { gapK: 1, durK: 0.85, say: 'shorter reads' },
  { gapK: 1, durK: 1.2, say: 'longer reads' },
  { gapK: 0.8, durK: 1.2, say: 'quicker casts, longer reads' },
  { gapK: 1.25, durK: 0.85, say: 'more room, shorter reads' },
];
export async function tuneRotation(G, roomId, { seeds = [1, 2], limit = 300, each = null } = {}) {
  const out = [];
  for (let i = 0; i < PACES.length; i++) {
    each?.(i, PACES.length);
    const P = PACES[i];
    const runs = [];
    for (const seed of seeds) runs.push(await simFight(G, roomId, { seed, gapK: P.gapK, durK: P.durK, limit }));
    if (runs.some((r) => r.error)) return { error: runs.find((r) => r.error).error };
    const mean = (k) => runs.reduce((a, r) => a + (r[k] ?? 0), 0) / runs.length;
    const secs = Math.round(mean('secs'));
    const won = runs.filter((r) => r.won).length;
    // (how far from the 90-120 s target, and every wipe or loss counting against)
    const off = secs < 90 ? 90 - secs : secs > 120 ? secs - 120 : 0;
    out.push({ ...P, secs, won, of: runs.length, wipes: Math.round(mean('wipes') * 10) / 10, downs: Math.round(mean('downs') * 10) / 10, score: off + mean('wipes') * 30 + (runs.length - won) * 60 });
  }
  return { tried: out.sort((a, b) => a.score - b.score) };
}
