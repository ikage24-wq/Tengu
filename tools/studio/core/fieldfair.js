// Can a person get out of a field boss's mechanics? (2026-12-11, the player: "Teach both checks", for Lady Fubuki.)
// The human-dodge check (core/fightfair.js, core/dodgecheck.js) was for dungeon bosses only; a field boss fights by
// world/story.js (a rotation of named casts, its telegraphs in world.zones) on a floor of a big field map. Here one is
// played on its own map, on its own floor, with the hero standing near it (the rotation only runs with someone near):
// every telegraph recorded with when it showed and where the boss and the hero were, then put in the checker's own
// words (world/story.js inZone is the rule each follows) and checked against a human's limits from the usual spots
// round the boss, along its floor between its walk's ends.
import { createWorld, updateWorld, loadMap } from '../../../src/world/world.js';
import { createBots, updateBots, makeBotCharacter } from '../../../src/world/bots.js';
import { spawnMob } from '../../../src/world/mobs.js';
import { MAPS } from '../../../src/data/maps.js';
import { MOBS } from '../../../src/data/mobs.js';
import { dodgeProblems } from './fightfair.js';

const DT = 1 / 60;
const idle = { held: new Set(), pressed: new Set(), locked: false };
const seeded = (n) => () => ((n = (n * 1664525 + 1013904223) % 4294967296) / 4294967296);

// A field boss's telegraphs (world/story.js) in the checker's words (core/dodgecheck.js), by the game's own rule for
// each (story.js inZone): a lane is a band along her floor; a low one (jumping clears it) laid down a piece at a time
// across the room is a sweep running along the floor; a marker following the hero till it fixes in place is a bait;
// a wind blowing the hero along from `wind.from` till the lane lands is a drift. Hits on everyone (raid) aren't
// dodged, so they're left out. `odd`: kinds this doesn't know (the test holds that empty, so nothing is skipped).
export function inCheckerWords(recs, floor) {
  const out = [];
  const odd = new Set();
  const lows = new Map();
  for (const r of recs) {
    const base = { seen: r.seen, lands: r.lands, cast: r.cast, bx: r.bx, group: r.group, damage: r.damage, y: floor };
    if (r.kind === 'raid') continue;
    if (r.kind === 'lane' && r.low) {
      const key = `${r.seen.toFixed(3)}/${r.flow}`;
      if (!lows.has(key)) lows.set(key, []);
      lows.get(key).push(r);
      continue;
    }
    if (r.kind === 'lane') {
      out.push({ ...base, kind: 'band', x: r.x, w: r.w });
      if (r.wind) out.push({ ...base, kind: 'wind', damage: 0, drift: r.wind.push, dir: r.wind.dir, lands: r.seen + r.wind.from, life: r.lands - (r.seen + r.wind.from) });
      continue;
    }
    if (r.kind === 'mark') {
      out.push({ ...base, kind: 'band', x: r.x - r.w / 2, w: r.w, bait: Boolean(r.follow), target: Boolean(r.follow), lock: r.lock });
      continue;
    }
    // (a whole-floor hit: those on her floor, jumping clears it; a column: everyone in it at any height, so a band (the
    // checker's bands only reach her floor, so a ledge inside one reads as safe: kept in mind))
    if (r.kind === 'floor') {
      out.push({ ...base, kind: 'floor', x: 0, w: 1e5 });
      continue;
    }
    if (r.kind === 'pillar') {
      out.push({ ...base, kind: 'band', x: r.x - r.w / 2 - 2, w: r.w + 4 });
      continue;
    }
    if (r.kind === 'circle') {
      out.push({ ...base, kind: 'circle', x: r.x, w: r.w, y: r.y ?? floor });
      continue;
    }
    odd.add(r.kind);
  }
  // (a low lane laid down a piece at a time: a front running along the floor at the pieces' pace, as wide as one)
  for (const list of lows.values()) {
    list.sort((a, b) => a.lands - b.lands);
    const c = (r) => r.x + r.w / 2;
    const [a, b] = list;
    const first = list[0];
    const last = list.at(-1);
    const dir = first.flow ?? (b ? Math.sign(c(b) - c(a)) || 1 : 1);
    const speed = b && b.lands > a.lands ? Math.abs(c(b) - c(a)) / (b.lands - a.lands) : 0;
    const sw = Math.max(...list.map((r) => r.w));
    out.push({ seen: first.seen, lands: first.lands, cast: first.cast, bx: first.bx, group: first.group, damage: first.damage, y: floor, kind: 'sweep', x: c(first), x0: c(first), dir, speed, sw, w: sw, life: last.lands - first.lands });
  }
  return { zones: out, odd: [...odd] };
}

// The boss `mob` on its map's spawn (`at`: { x, y, x1, x2 }), the hero standing `stand` px off it, up to `secs`:
// { map (the map as the check reads it: its floor at the boss's floor), zones, odd, bounds }. `open`: the map's shut
// rooms opened (a boss whose room opens for its fight).
export function recordFieldFight(mapId, mob, at, seed, { secs = 150, stand = -240, open = true } = {}) {
  const mathRandom = Math.random;
  const real = MAPS[mapId];
  const shut = real.shut;
  if (open) real.shut = [];
  Math.random = seeded(seed * 7919 + 17);
  try {
    const rng = seeded(seed);
    const char = makeBotCharacter(rng, { name: 'Tester', pro: false, level: MOBS[mob].level, jobs: ['tidemage'] });
    char.mapId = mapId;
    const w = createWorld(char);
    w.log = () => {};
    w.bots = createBots(w, rng, { clock: () => new Date(2026, 9, 28, 20, 0) });
    loadMap(w, mapId, null);
    w.god = true;
    w.scene = null;
    w.mobs = w.mobs.filter((m) => !m.def.boss);
    const boss = spawnMob(w.map, { mob, ...at });
    boss.aggroUntil = Infinity;
    w.mobs.push(boss);
    w.body.x = at.x + stand;
    w.body.y = at.y;
    w.body.vx = 0;
    w.body.vy = 0;
    Math.random = seeded(seed * 7919 + 17);
    w.bots.rng = seeded(seed * 104729 + 3);
    const seen = new Map();
    for (let f = 0; f < secs * 60; f++) {
      // (worn down on a schedule, to a tenth by the end, so every phase comes up)
      if (boss.hp > 0) boss.hp = Math.min(boss.hp, Math.max(1, boss.def.hp * (1 - 0.9 * (f / (secs * 60)))));
      updateWorld(w, DT, idle);
      updateBots(w.bots, w, DT);
      if (w.scene) w.scene = null;
      for (const z of w.zones ?? []) {
        if (seen.has(z)) continue;
        seen.set(z, { seen: w.now, lands: w.now + z.warn - z.t, cast: z.from?.cast?.name ?? z.look ?? z.kind, bx: boss.x, group: [{ x: w.body.x, y: w.body.y }] });
      }
      if (w.map.id !== mapId || boss.hp <= 0) break;
    }
    const recs = [...seen.entries()].map(([z, r]) => ({ ...z, ...r }));
    const { zones, odd } = inCheckerWords(recs, at.y);
    const map = { ...w.map, id: `${mapId}@${at.y}`, groundY: at.y };
    return { map, zones, odd, bounds: { x0: at.x1 ?? boss.x1 ?? 0, x1: at.x2 ?? boss.x2 ?? w.map.width } };
  } finally {
    Math.random = mathRandom;
    real.shut = shut;
  }
}

// What a human can't get out of in a field boss's fight: [`cast: from where`].
export const fieldProblems = (rec) => dodgeProblems(rec.map, rec.zones, rec.bounds);
