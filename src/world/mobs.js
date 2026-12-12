// Monster runtime: spawning, respawning, patrol and chase AI, knockback, and the boss slam.

import { MOBS } from '../data/mobs.js';
import { surfacesOf, groundPieceAt, groundAt, waterAt, WALK_SPEED } from './physics.js';
import { habitGoal } from './habits.js';
import { chainHit } from './brawl.js';
import { BALLOON } from '../data/balloon.js';

// A monster comes back somewhere between these many seconds after it falls (a map's own
// `respawn` sets the shortest wait instead), so a cleared ledge fills up again bit by bit.
const RESPAWN = [6, 10];
// Each spawn point holds this many monsters (bosses stay single), spread a little apart.
const PER_SPAWN = 2;
const SPREAD = 50;
// A respawn lands somewhere within ROAM of its spot on the same ledge (or further along it when
// that's crowded), never closer than CLEAR to you or a partymate; with nowhere clear on the
// whole ledge, it waits a moment and tries again.
const ROAM = 90;
// How far short of the map's own ends a walker turns (px).
const EDGE = 44;
const CLEAR = 110;
const RETRY = 1;
const AGGRO_TIME = 6;
const HOVER = 46;
// A flyer never dips closer than this to the ground under it (its bob included), rises out at
// RISE px/s when the ground climbs ahead of it, and eases home at HOME_DRIFT px/s after a chase.
export const FLY_CLEAR = 22;
const RISE = 140;
const HOME_DRIFT = 24;
const CHASE_DROP = 240;

let nextUid = 1;

function surfaceFor(map, x, y) {
  const fits = surfacesOf(map).filter((s) => x >= s.x1 && x <= s.x2 && Math.abs(s.yAt(x) - y) < 4);
  return fits[0] ?? groundPieceAt(map, x);
}

// (2026-11-12) A monster rests this long between its own touch attacks, so a crowd doesn't chain
// blows and an attack never fires every frame (god mode skips the hit's safe window).
export const MOB_ATTACK_GAP = 1.6;

export function spawnMob(map, spawn) {
  const def = MOBS[spawn.mob];
  const surface = surfaceFor(map, spawn.x, spawn.y);
  // Walkers stay on their ledge; flyers roam a band around their spawn point. On a map built over
  // open sky (`flyersStay`: Starfall Heights' crater), a flyer keeps over the floor it lives on (a
  // little past its ends), never out over the gap where a fighter on foot can't reach it.
  const keep = def.fly && map.flyersStay;
  let x1 = def.fly ? Math.max(def.w, spawn.x - 180, keep ? surface.x1 - 24 : -Infinity) : surface.x1 + def.w / 2;
  let x2 = def.fly ? Math.min(map.width - def.w, spawn.x + 180, keep ? surface.x2 + 24 : Infinity) : surface.x2 - def.w / 2;
  // (A pond a map marks `noWade`, the Tea Terraces' iced tea: a walker turns at its bank and never wades in, so
  //  whoever fishes off the ice cube afloat in it is left in peace. 2026-12-07.)
  if (!def.fly) for (const w of map.water ?? []) {
    if (!w.noWade || w.x1 <= surface.x1 || w.x2 >= surface.x2) continue;
    // (only the floor the pond lies in, its bed just under the water: not a ledge high above that spans it)
    const bed = surface.yAt((w.x1 + w.x2) / 2);
    if (bed < w.y - 2 || bed - w.y > 64) continue;
    if (spawn.x < (w.x1 + w.x2) / 2) x2 = Math.min(x2, w.x1 - def.w / 2);
    else x1 = Math.max(x1, w.x2 + def.w / 2);
  }
  // (A spawn may keep its walker to a stretch of its floor, `x1`..`x2`: Lady Fubuki stays in her summer room, between
  // its doors. 2026-12-10.)
  // (A walker on a floor running to the map's very end turns short of it, never pressed into the edge of the screen,
  // where two would pile up in the corner. 2026-12-11.)
  if (!def.fly && surface.x1 <= 1) x1 = Math.max(x1, EDGE);
  if (!def.fly && surface.x2 >= map.width - 1) x2 = Math.min(x2, map.width - EDGE);
  if (spawn.x1 != null) x1 = Math.max(x1, spawn.x1);
  if (spawn.x2 != null) x2 = Math.min(x2, spawn.x2);
  const x = Math.max(x1, Math.min(x2, spawn.x));
  // A flyer hovers over its spot, never below the ground there.
  const hover = def.fly ? Math.min(spawn.y - HOVER, Math.min(groundAt(map, x), groundAt(map, x - def.w / 2), groundAt(map, x + def.w / 2)) - FLY_CLEAR) : 0;
  return {
    uid: nextUid++,
    def,
    spawn,
    x,
    y: def.fly ? hover : surface.yAt(x),
    baseY: def.fly ? hover : surface.yAt(x),
    // Walkers follow their surface's height (up and down slopes).
    yAt: def.fly ? null : surface.yAt,
    // Flyers keep clear of the solid ground under them (`floorAt`) and drift back to their own
    // hover height (`homeY`) once a chase is over.
    floorAt: def.fly ? (fx) => groundAt(map, fx) : null,
    homeY: def.fly ? hover : null,
    x1, x2,
    // (Which of its ends are the map's own walls: knocked hard into one it bounces back off it.
    // A ledge's end is a drop, never a wall.)
    walls: [!def.fly && surface.x1 <= 1, !def.fly && surface.x2 >= map.width - 1],
    hp: def.hp,
    dir: Math.random() < 0.5 ? -1 : 1,
    state: 'walk',
    timer: 1 + Math.random() * 2,
    aggroUntil: 0,
    knockVx: 0,
    stagger: 0,
    flash: 0,
    phase: Math.random() * Math.PI * 2,
    special: def.special ? { timer: def.special.every, warn: 0 } : null,
    dying: 0,
    age: 0,
  };
}

export function mobBox(m) {
  // (A guild bounty's elite is drawn bigger, and is as big to hit: world/bounties.js.)
  const k = m.def.scale ?? 1;
  // (Knocked down, it lies on its side: as long as it's tall, as high as it's wide.)
  if (m.downT > 0 && !m.def.boss) return { x: m.x - (m.def.h * k) / 2, y: m.y - m.def.w * k, w: m.def.h * k, h: m.def.w * k };
  return { x: m.x - (m.def.w * k) / 2, y: m.y - m.def.h * k, w: m.def.w * k, h: m.def.h * k };
}

export function createSpawner(map) {
  const slots = [];
  for (const s of map.spawns) {
    // Dungeon rooms hold exactly what they list, once.
    // (A map can ask for fewer: `perSpawn`, one monster a spot where two would crowd it.)
    const copies = MOBS[s.mob].boss || map.dungeon ? 1 : map.perSpawn ?? PER_SPAWN;
    // Keep copies on the same ledge as the original spawn point.
    const surface = surfaceFor(map, s.x, s.y);
    for (let i = 0; i < copies; i++) {
      const offset = (i - (copies - 1) / 2) * SPREAD;
      const x = Math.max(surface.x1 + 4, Math.min(surface.x2 - 4, s.x + offset));
      slots.push({ spawn: { ...s, x, respawn: map.dungeon ? Infinity : s.respawn }, mob: null, respawnAt: 0 });
    }
  }
  const extra = spreadOut(map, slots);
  return { slots: slots.filter((s) => !extra.has(s)) };
}

// Spots a monster shouldn't stand on: by a ladder's or rope's foot (you'd climb straight into it),
// beside a portal (you'd arrive into it), in water, and at the map's very ends.
function keepClear(map, x, y) {
  if (x < 70 || x > map.width - 70) return true;
  if (waterAt(map, x) != null && Math.abs(groundAt(map, x) - y) < 6) return true;
  if ((map.portals ?? []).some((p) => !p.hidden && Math.abs(p.x - x) < 110 && Math.abs((p.y ?? y) - y) < 60)) return true;
  return (map.ropes ?? []).some((r) => Math.abs(r.x - x) < 44 && y <= r.bottom + 6 && y >= r.top - 6);
}
// Each ledge's walkers spread evenly along the parts of it that are clear (in the order the map
// lists them), as far apart as it allows: a map's spawn points were often only a few dozen pixels
// apart, each holding a pair, so monsters stood in heaps, on ladders and beside portals.
// (A ledge holds only as many as fit SPACING apart: 2026-12-02, three wolves stood 24 px apart on a ledge 108 px long,
// and on twelve fields monsters drifted into heaps. The ones past that move to the nearest floor with room, one their
// kind already lives on first, so a map keeps its numbers; only if no floor has room are they left out.)
const SPACING = 48;
function spreadOut(map, slots) {
  const extra = new Set();
  const byLedge = new Map();
  for (const slot of slots) {
    // (Flyers hover in a band of their own; a boss holds its arena; a dungeon pack stands together.)
    if (MOBS[slot.spawn.mob].fly || MOBS[slot.spawn.mob].boss || slot.spawn.pack) continue;
    const q = surfaceFor(map, slot.spawn.x, slot.spawn.y);
    if (!byLedge.has(q)) byLedge.set(q, []);
    byLedge.get(q).push(slot);
  }
  // The clear stretches of each ledge, a step at a time, and how many fit on it.
  const openOf = new Map();
  const fitOf = (q) => {
    if (!openOf.has(q)) {
      const open = [];
      for (let x = q.x1 + 16; x <= q.x2 - 16; x += 4) if (!keepClear(map, x, q.yAt(x))) open.push(x);
      openOf.set(q, open);
    }
    return Math.floor((openOf.get(q).length * 4) / SPACING);
  };
  const over = [];
  for (const [q, list] of byLedge) {
    // (a ledge with only a little clear room still holds one, never two squeezed into it: 2026-12-11, two Puffles
    // stood on top of each other on Petal Meadow's lookout ledge, its rope leaving room for one)
    const cap = fitOf(q) || (openOf.get(q).length ? 1 : Infinity);
    list.sort((a, b) => a.spawn.x - b.spawn.x);
    while (list.length > cap) over.push(list.splice(Math.floor(list.length / 2), 1)[0]);
  }
  const floors = surfacesOf(map).filter((q) => !q.drift && !q.walkOn);
  for (const slot of over) {
    const y = slot.spawn.y;
    const room = floors.filter((q) => fitOf(q) > (byLedge.get(q)?.length ?? 0));
    const score = (q) => Math.abs(q.yAt((q.x1 + q.x2) / 2) - y) + Math.abs((q.x1 + q.x2) / 2 - slot.spawn.x) * 0.3 - ((byLedge.get(q) ?? []).some((o) => o.spawn.mob === slot.spawn.mob) ? 400 : 0);
    const to = room.sort((a, b) => score(a) - score(b))[0];
    if (!to) {
      extra.add(slot);
      continue;
    }
    if (!byLedge.has(to)) byLedge.set(to, []);
    byLedge.get(to).push(slot);
  }
  for (const [q, list] of byLedge) {
    const open = openOf.get(q) ?? [];
    if (!open.length) continue;
    list.sort((a, b) => a.spawn.x - b.spawn.x);
    // Evenly through the clear spots: the i-th of n sits at the middle of its share of them (so at least
    // (clear length) / n apart).
    const n = list.length;
    list.forEach((slot, i) => {
      const x = open[Math.min(open.length - 1, Math.floor(((i + 0.5) / n) * open.length))];
      slot.spawn = { ...slot.spawn, x, y: q.yAt(x) };
    });
  }
  return extra;
}

// Where a respawn appears: a random spot near its own on the same ledge, clear of everyone in
// `near` (bodies), or null when there's no such spot right now. Flyers keep their spot.
function respawnSpot(map, spawn, near) {
  const crowded = (x, y) => near.some((b) => Math.abs(b.x - x) < CLEAR && Math.abs(b.y - y) < 70);
  if (MOBS[spawn.mob].fly) return crowded(spawn.x, spawn.y) ? null : spawn;
  const s = surfaceFor(map, spawn.x, spawn.y);
  // Near its own spot first; failing that, anywhere along the ledge.
  for (const reach of [ROAM, Infinity]) {
    const lo = Math.max(s.x1 + 12, spawn.x - reach);
    const hi = Math.min(s.x2 - 12, spawn.x + reach);
    for (let i = 0; i < 6; i++) {
      const x = hi > lo ? lo + Math.random() * (hi - lo) : spawn.x;
      const y = s.yAt(x);
      if (!crowded(x, y) && !keepClear(map, x, y)) return { ...spawn, x, y };
    }
  }
  return null;
}

// Fills empty spawn slots whose timers are up. Returns newly spawned mobs. `near` are the bodies
// a respawn keeps clear of (you and your party); the first fill of a map ignores them.
// `allow(spawn)` can hold a slot back (a field boss that only comes once its story is done).
export function tickSpawner(spawner, map, now, near = [], allow = null) {
  const born = [];
  for (const slot of spawner.slots) {
    if (allow && !allow(slot.spawn)) continue;
    if (slot.mob && slot.mob.hp > 0) continue;
    if (slot.mob && slot.mob.hp <= 0 && !slot.respawnAt) {
      const [lo, hi] = slot.spawn.respawn != null ? [slot.spawn.respawn, slot.spawn.respawn * 1.6] : RESPAWN;
      slot.respawnAt = now + lo + Math.random() * (hi - lo);
    }
    if (!slot.mob) {
      slot.mob = spawnMob(map, slot.spawn);
      born.push(slot.mob);
    } else if (slot.respawnAt && now >= slot.respawnAt) {
      const at = respawnSpot(map, slot.spawn, near);
      if (!at) {
        slot.respawnAt = now + RETRY;
        continue;
      }
      slot.mob = spawnMob(map, at);
      slot.respawnAt = 0;
      born.push(slot.mob);
    }
  }
  return born;
}

// Personal space (2026-12-02, the player: "check the spawn packs in field maps, needs to spawn them correctly", after
// monsters on twelve fields drifted into heaps of three to six): a monster wandering on its own that comes within a
// step of another on its floor turns away from it, and one standing on top of another walks off. Chasing you, a lure,
// play and a boss are left alone. tests/habits.test.js runs every field to hold it.
const SPACE = 34;
// (never one held by a skill: frozen, feinted, cocooned, dazzled, yanked)
const free = (m, now) => m.hp > 0 && !m.def.boss && !(m.def.aggro && now < m.aggroUntil) && !(m.tauntUntil > now) && !(m.lureUntil > now) && !(m.stagger > 0) && !(m.frozenUntil > now) && !(m.dazzleUntil > now) && !m.yank && !(m.foeUntil > now);
const partners = (a, b) => a.habit?.chase === b || b.habit?.chase === a;
export function keepApart(mobs, now) {
  for (const m of mobs) {
    if (!free(m, now)) continue;
    for (const o of mobs) {
      // (walkers keep apart on their floor, flyers from the flyers hovering at about their height)
      if (o === m || o.hp <= 0 || Boolean(o.def.fly) !== Boolean(m.def.fly) || partners(m, o) || Math.abs(o.y - m.y) > (m.def.fly ? 30 : 4) || o.x2 < m.x1 || o.x1 > m.x2) continue;
      const dx = o.x - m.x;
      if (Math.abs(dx) >= SPACE) continue;
      const away = dx > 0 || (dx === 0 && m.phase < o.phase) ? -1 : 1;
      // (its way out, unless that's into a wall: then it waits for the other to move off)
      const room = away < 0 ? m.x - m.x1 > 8 : m.x2 - m.x > 8;
      if (!room) continue;
      if (m.habit?.kind === 'home' || m.habit?.kind === 'play') m.habit = null;
      m.dir = away;
      if (m.state !== 'walk') {
        m.state = 'walk';
        m.timer = 0.6 + Math.random() * 0.8;
      }
      break;
    }
  }
}

// Dragged by a chain hook toward x (along its own ledge): caught once the chain reaches it
// (`wait` seconds), then reeled in over a moment.
export function yank(m, x, wait = 0.15) {
  m.yank = { x: Math.max(m.x1, Math.min(m.x2, x)), t: 0.3, wait };
  m.dir = Math.sign(x - m.x) || m.dir;
}

// Moves a monster being dragged. Returns true while it is.
export function tickYank(m, dt) {
  if (!m.yank) return false;
  if (m.yank.wait > 0) {
    m.yank.wait -= dt;
    return true;
  }
  m.yank.t -= dt;
  m.x += (m.yank.x - m.x) * Math.min(1, dt * 16);
  if (m.yAt) m.y = m.yAt(m.x);
  if (m.yank.t <= 0) {
    m.x = m.yank.x;
    m.yank = null;
  }
  return true;
}

// A hit on the duel's stand-in (a monster only flinches, above): knocked back (`knock` px/s, away from the blow;
// negative pulls in), and popped up into the air by a launcher (`launch` px/s).
// Juggles (world/feel.js): blows in the air hold a monster up, but less and less the longer it has
// been up, so no string keeps one there for good (gone after JUGGLE_MAX seconds aloft).
// (Platform-fighter juggles since 2026-12-02, the player: "balanced and fun": every hit it takes
// in the air lifts it less, and after JUGGLE.hits it slips out and drops, however long it has been up.)
export const JUGGLE = { hits: 6, max: 10 };
const juggleK = (m, now) => Math.max(0, Math.min(1 - (m.juggleHits ?? 0) / JUGGLE.hits, 1 - (now - (m.airSince ?? now)) / JUGGLE.max));
// (`hs`: the blow's own hitstun in frames (60 a second), how long it can't act: a fighting game's
// frame advantage, so a string that's quick enough truly combos. world/melee.js WR_MOVES.)
// (`chain`: false for a move's blows after its first, which don't count toward a knockdown.)
// (`fly`: sent flying with no drag till it lands: the forward string's wall carry.)
// Monsters only flinch (2026-12-12, the player: "I kinda dont like monsters getting knocked up", then "I dont like
// them even falling on the ground they should just get hit stunned a bit only monsters tho cuz atm they will never
// use any of their attacks could even add super armor sometimes"): a blow holds a monster in its hitstun and pushes
// it a little, nothing more. No launch, juggle, spike, knockdown, crumple, trip, wall bounce or being sent flying;
// those stay for the duel's stand-in for the other fighter (`m.duel`), and bosses stand firm as ever.
// And a string can't keep one reeling for good: on the blow that would have knocked it down (CHAIN.down in a row,
// world/brawl.js) it braces instead, super armor for BRACE.time: blows still hurt it and light it up, but it
// doesn't flinch or budge, and it comes at her and hits back (a counter punishes that, world.js gearHit).
export const BRACE = { time: 1.4 };
// (A blow that would have thrown it (any launcher, or the forward string's finisher, a `fly` blow) carries a monster
// off along the floor instead of through the air: it skids on its feet, keeping SKID of its speed a frame while it
// reels, so a big blow's push carries up to about 100 px; a launcher with a light push still barely moves it.)
export const SKID = 0.95;
export const onlyFlinches = (m) => !m.duel && !m.def.boss;
export const braced = (m, now) => m.braceUntil > now && m.hp > 0;
function flinch(m, fromX, now, knock, hs, chain, fly, launch) {
  m.fly = false;
  m.skid = fly || launch > 0;
  if (braced(m, now)) {
    m.knockVx = 0;
    return;
  }
  if (chain && chainHit(m, now)) {
    m.braceUntil = now + BRACE.time;
    m.braceAt = now;
    m.stagger = 0;
    m.knockVx = 0;
    return;
  }
  m.stagger = Math.max(m.stagger, hs != null ? hs / 60 : knock > 150 ? 0.4 : 0.25);
  m.knockVx = (m.x >= fromX ? 1 : -1) * knock * (knock >= 250 ? 0.75 : 0.5);
}

export function hitMob(m, damage, fromX, now, { knock = 90, launch = 0, spike = false, hold = null, hs = null, fly = false, chain = true } = {}) {
  // (`m.minHp`: a boss that can't be brought lower for now, like Gnarlroot holding on to Yomogi.)
  m.hp = Math.max(m.minHp ?? 0, m.hp - damage);
  m.flash = 0.12;
  // (Hit off a wall she's splatted on: the blow takes her from there.)
  m.splatT = 0;
  m.fly = fly;
  m.aggroUntil = now + AGGRO_TIME;
  // A hit wakes it from a nap; a peaceful one that's hurt runs off (world/habits.js).
  m.habit = !m.def.aggro && !m.def.boss && m.hp > 0 ? { kind: 'flee', x: m.x + (m.x >= fromX ? 1 : -1) * 300, speed: 1.8, until: now + 2.5 } : null;
  if (onlyFlinches(m)) flinch(m, fromX, now, knock, hs, chain, fly, launch);
  else if (!m.def.boss) {
    m.stagger = Math.max(m.stagger, hs != null ? hs / 60 : knock > 150 ? 0.4 : 0.25);
    // Everyday blows barely nudge (half their push), so monsters stay in reach; heavy ones still
    // shove clearly (three quarters), and launchers send them up as ever.
    m.knockVx = (m.x >= fromX ? 1 : -1) * knock * (knock >= 250 ? 0.75 : 0.5);
    // Hits keep a monster up in the air (a juggle); a launcher sends it up, a hard one tumbling;
    // a spike drives it down into the floor, where it bounces.
    let up = m.air > 0 || m.airV > 0;
    // Hit while it's down (DMC's off-the-ground hits): it's bounced back up off the floor.
    // (Once per knockdown: after that it's out of reach until it stands, combat.js pickTargets.)
    if (m.downT > 0) {
      m.downT = 0;
      m.otgUsed = true;
      if (!spike && !m.def.fly) {
        m.airV = Math.max(m.airV ?? 0, KNOCKDOWN.otg);
        m.airSince = now;
        up = true;
      }
    }
    if (!up) {
      m.airSince = now;
      m.juggleHits = 0;
      // A string on the ground knocks it down after CHAIN.down blows (world/brawl.js).
      if (!launch && !spike && !m.def.fly && chain && chainHit(m, now)) {
        m.downT = KNOCKDOWN.time;
        m.fallDir = m.x >= fromX ? 1 : -1;
        m.knockVx = (m.x >= fromX ? 1 : -1) * 160;
      }
    } else m.juggleHits = (m.juggleHits ?? 0) + 1;
    // (`hold`: an air string's blow, holding it up level with her, `hold` px off the floor, so the
    // string can run on as long as she keeps it going.)
    if (hold != null && !m.def.fly && juggleK(m, now) > 0) {
      // (Just enough to rise to her and peak there; above her, it's left to fall back to her.)
      // It floats a moment after each one (light gravity, FLOAT), as in DMC's air combos.
      const gap = hold + 16 - (m.air ?? 0);
      m.floatT = FLOAT.time;
      m.airV = gap > 0 ? Math.min(520, Math.sqrt(2 * AIR_GRAVITY * FLOAT.gravity * gap)) : 0;
    } else if (spike && up && !m.def.fly) {
      m.airV = -980;
      m.spiked = true;
    } else if (launch && !m.def.fly) {
      m.airV = Math.max(m.airV ?? 0, launch * (up ? juggleK(m, now) : 1));
      if (launch >= 300) m.tumble = (m.x >= fromX ? 1 : -1) * (6 + launch / 80);
    } else if (up) m.airV = Math.max(m.airV ?? 0, 230 * juggleK(m, now));
  }
  return m.hp <= 0;
}

export const AIR_GRAVITY = 1300;
const CARRY_GRAVITY = 0.45;
// A duel fighter landing on her feet off a knock-away: how long before she can act (10 frames).
export const FEET = { lag: 10 / 60 };
// After an air string's blow, a monster floats a moment: this share of gravity, this long.
export const FLOAT = { gravity: 0.3, time: 0.4 };

// A monster up in the air falls back down, drifting with its knockback, and can't act until it
// lands (with a little bounce). Returns true while it's airborne.
export function tickAir(m, dt) {
  // (Splatted on a wall: held there, then peeled off it. WALL_SPLAT.)
  if (m.splatT > 0) {
    m.splatT -= dt;
    m.state = 'idle';
    // (Slid up the wall to its height over a few frames, not put there: set at once, she jumped
    // 30 px up it in one frame. tools/popcheck.mjs.)
    if (m.splatTo != null) {
      m.air = Math.min(m.splatTo, (m.air ?? 0) + (m.splatTo - (m.air ?? 0)) * Math.min(1, dt * 30) + 60 * dt);
      if (m.air >= m.splatTo - 0.5) m.splatTo = null;
    }
    if (m.splatT <= 0) {
      m.knockVx = m.splatDir * WALL_SPLAT.off;
      m.airV = WALL_SPLAT.up;
    }
    return true;
  }
  if (!(m.air > 0) && !(m.airV > 0)) return false;
  m.air = (m.air ?? 0) + m.airV * dt;
  // (A wall carry's flight floats long and low: CARRY_GRAVITY.)
  m.airV -= AIR_GRAVITY * (m.floatT > 0 ? FLOAT.gravity : m.fly ? CARRY_GRAVITY : 1) * dt;
  if (m.floatT > 0) m.floatT -= dt;
  m.x = knockInto(m, m.x + (m.knockVx ?? 0) * dt);
  if (m.yAt) m.y = m.yAt(m.x);
  m.knockVx = (m.knockVx ?? 0) * (m.fly ? 0.995 : 0.97);
  m.state = 'idle';
  if (m.air <= 0) {
    m.fly = false;
    // A hard landing bounces once; a spiked one splats and bounces high. Coming down from a bounce
    // like that, it's knocked down flat (KNOCKDOWN) and gets up after.
    const hard = m.airV < -380;
    // (In a duel, a fighter not laid flat by her last blow lands on her feet: no bounce, a short
    // landing and she's back in it, as in the fighting games (world/world.js sets `flat`).)
    if (m.duel && !m.flat && !m.spiked) {
      Object.assign(m, { air: 0, airV: 0, bounced: false, wallBounced: false, tumble: 0, juggleHits: 0, stagger: FEET.lag, feetAt: (m.feetAt ?? 0) + 1 });
      return true;
    }
    // (Laid flat by its blow, the stand-in lands flat; a monster only flinches, so it always lands on its feet,
    // onlyFlinches above.)
    const down = m.duel && m.flat && !m.spiked && !m.def.fly && !m.def.boss;
    m.air = 0;
    m.airV = m.spiked ? 330 : hard ? 150 : 0;
    if (m.spiked) m.splatAt = (m.splatAt ?? 0) + 1;
    m.bounced = m.airV > 0;
    m.spiked = false;
    m.wallBounced = false;
    m.tumble = m.airV > 0 ? (m.tumble ?? 0) * 0.5 : 0;
    m.stagger = m.splatAt && m.airV > 300 ? 0.6 : 0.3;
    if (down && !m.bounced) {
      m.juggleHits = 0;
      m.flat = false;
      m.downT = KNOCKDOWN.time;
      m.fallDir = Math.sign(m.knockVx || -(m.heading ?? m.dir ?? 1)) || 1;
    }
  }
  return true;
}

// Knocked down: how long it lies there, and how hard a hit on it while it's down bounces it up.
export const KNOCKDOWN = { time: 0.8, otg: 250 };
// Where a monster knocked along to `nx` ends up: within its ends. (A monster only flinches, so it
// just stops at a wall; the duel's stand-in thrown into one hard enough, past `speed`, splats on it.)
export const WALL_BOUNCE = { speed: 220 };
// A duel fighter thrown into a wall splats on it instead (2026-12-04, the player picked it from the
// duel lab: "corners matter"): stuck flat to it for `hold` s, where she can be hit again, then she
// peels off it, pushed out `off` px/s and up `up`, falling to the floor.
export const WALL_SPLAT = { hold: 0.42, off: 90, up: 160, lift: 30 };
export function knockInto(m, nx) {
  const lo = m.x1;
  const hi = m.x2;
  if (nx > lo && nx < hi) return nx;
  const wall = nx <= lo ? m.walls?.[0] : m.walls?.[1];
  if (wall && m.duel && Math.abs(m.knockVx ?? 0) > WALL_BOUNCE.speed && !m.wallBounced) {
    m.splatT = WALL_SPLAT.hold;
    m.fly = false;
    m.splatDir = nx <= lo ? 1 : -1;
    m.knockVx = 0;
    m.airV = 0;
    m.air = Math.max(m.air ?? 0, 1);
    m.splatTo = Math.max(m.air, WALL_SPLAT.lift);
    m.wallBounced = true;
    m.wallHit = (m.wallHit ?? 0) + 1;
    m.tumble = 0;
  }
  return Math.max(lo, Math.min(hi, nx));
}

// No ordinary monster outpaces you: on average over its gait (a dart's bursts, a bound's leaps, a
// stalker's run), chasing or not, it moves at most at MOB_TOP, four fifths of your walking speed,
// so you can always get away. Its own speed is scaled down to fit (the gait's shape is kept: a
// bounder still leaps, a darter still darts). Bosses keep theirs.
export const MOB_TOP = WALK_SPEED * 0.8;
const GAIT_AVG = { bound: 0.83, dart: 1.7, stalk: 1.3 };
export function speedOf(m, chasing) {
  const s = m.def.speed ?? 0;
  if (m.def.boss || !s) return s;
  const avg = s * (chasing ? 1.35 : 1) * (GAIT_AVG[m.def.gait] ?? 1);
  return avg > MOB_TOP ? s * (MOB_TOP / avg) : s;
}

// How fast a monster's gait carries it right now, as a share of its speed (averaging about 1).
function pace(m, chasing, dt) {
  m.walked = (m.walked ?? 0) + dt;
  return gait(m, chasing) * (m.slowK ?? 1);
}
function gait(m, chasing) {
  switch (m.def.gait) {
    // Each leap covers ground fast, then it lands and gathers itself for the next.
    case 'bound': return 2.6 * Math.max(0, Math.sin(m.phase * 7));
    case 'dart': return 1.7;
    // Creeps up, then breaks into a run (a chase starts at a run).
    case 'stalk': return chasing ? 1.3 : Math.min(1.6, 0.4 + m.walked * 0.5);
    default: return 1;
  }
}

// The lowest a flyer's hover line may sit at x: clear of the ground under its whole body.
function flyFloor(m, x) {
  const half = m.def.w / 2;
  return Math.min(m.floorAt(x), m.floorAt(x - half), m.floorAt(x + half)) - FLY_CLEAR;
}

// Keeps a flyer out of the dirt: where the ground rises above its hover line it holds back and
// climbs over (smoothly, never popping up), and it never sinks below the ground it is over.
function keepAloft(m, x0, dt) {
  if (!m.floorAt) return;
  const floor = flyFloor(m, m.x);
  if (m.baseY <= floor) return;
  const deep = m.baseY - floor;
  // Blocked by rising ground: it holds back and climbs over, smoothly.
  if (deep > 10 && m.x !== x0 && m.baseY <= flyFloor(m, x0) + 0.5) {
    m.x = x0;
    m.baseY -= Math.min(deep, RISE * dt);
    return;
  }
  // (Pushed or pulled into the rock, with nowhere to back out to: it rises out quickly.)
  m.baseY -= Math.min(deep, Math.max(RISE, deep * 6) * dt);
}

// However a flyer was moved (yanked, launched, wandered), it never ends up inside the rock: a
// last guard after every move.
function unburyFlyer(m) {
  if (!m.def.fly || !m.floorAt) return;
  const floor = flyFloor(m, m.x);
  if (m.baseY > floor + 6) {
    m.baseY = floor;
    m.y = m.baseY + Math.sin(m.phase * 2.2) * 6;
  }
}

// Moves one monster. `player` is { x, y } so aggro'd monsters can chase.
// Returns 'slam' on the frame a boss slam lands.
// Turning round takes a moment (2026-11-11, the player's ask: monsters snapped round instantly).
// `m.dir` is the way it wants to go; `m.heading` the way it faces and moves. When they differ it
// stops, turns (TURN seconds, flipping round as it finishes), then sets off; and every
// start from a standstill eases in over GO seconds rather than leaping to full speed.
const TURN = 0.2;
const GO = 0.3;
// A monster drawn turning round (render/mobs/rig.js spec.turn) shows its old side for the first half of
// the turn: it stays where it is until the drawing has come round to face us (`m.faceDrawn`, the side
// it is drawn from, set as it's drawn), and only then sets off, so it never walks backwards
// (2026-12-12, the player: "it did a moonwalk", then "now he just walks back"). The drawn turn is the
// turn itself, so a drawn monster starts it at once, after only a moment's pause, not TURN.
// (FACE_WAIT: the longest it waits on a drawing that has stopped being drawn, off screen.)
const TURN_DRAWN = 0.05;
const FACE_WAIT = 0.8;
export function turnAndEase(m, x0, dt) {
  m.heading ??= m.dir;
  const dx = m.x - x0;
  const want = Math.sign(dx) || m.dir;
  if (want !== m.heading) {
    // Turning: it doesn't move yet.
    m.x = x0;
    m.turnT = (m.turnT ?? 0) + dt;
    m.go = 0;
    if (m.turnT >= (m.faceDrawn !== undefined ? TURN_DRAWN : TURN)) {
      m.heading = want;
      m.turnT = 0;
      m.faceWait = 0;
    }
    return;
  }
  m.turnT = 0;
  if (m.faceDrawn !== undefined && m.faceDrawn !== m.heading && Math.abs(dx) > 1e-6 && (m.faceWait ?? 0) < FACE_WAIT) {
    // (still drawn from its old side: it turns where it stands)
    m.x = x0;
    m.faceWait = (m.faceWait ?? 0) + dt;
    m.go = 0;
    return;
  }
  if (Math.abs(dx) < 1e-6) {
    m.go = Math.max(0, (m.go ?? 0) - dt / 0.15);
    return;
  }
  m.go = Math.min(1, (m.go ?? 0) + dt / GO);
  // (Eased in: slow at first, up to full speed.)
  const k = m.go * m.go * (3 - 2 * m.go);
  m.x = x0 + dx * k;
}

// A duel's stand-in for the other fighter (world/duel.js): it only ever reels from blows (hitstun,
// up in the air, knocked down, crumpling, held), as a monster does; it never walks or attacks.
export function tickStandIn(m, dt, now) {
  m.flash = Math.max(0, m.flash - dt);
  // (Free of blows, it's only her shadow: it stands where she does, up in her jump too, and falls
  // only when a blow throws it, world/duel.js.)
  if (m.duelFree) return;
  if (m.held || m.hp <= 0 && !(m.air > 0) && !(m.airV > 0)) return;
  if (tickYank(m, dt) || tickAir(m, dt)) return;
  if (m.downT > 0) {
    m.downT -= dt;
    m.x = knockInto(m, m.x + m.knockVx * dt);
    m.knockVx *= 0.8;
    if (m.downT <= 0) {
      m.upAt = now;
      m.otgUsed = false;
      m.chain = 0;
    }
  } else if (m.crumpleT > 0) {
    m.crumpleT -= dt;
    m.x = knockInto(m, m.x + m.knockVx * dt);
    m.knockVx *= 0.85;
  } else if (m.stagger > 0) {
    m.stagger -= dt;
    m.x = knockInto(m, m.x + m.knockVx * dt);
    m.knockVx *= 0.85;
  }
}

// A manager's rally (def.rally, 2026-12-08, the Lamia Manager): her contact attacks go round her own moves in turn
// (m.move, which her painter plays), and on her rally move ("Back to work!") the staff it names near her, on her floor,
// hurry for a while: a brisker pace and hardly a moment standing about.
export const HURRY = { pace: 1.4, rest: 0.35, secs: 8, near: 170, floor: 40 };
export function rallyStaff(m, mobs, now) {
  const R = m.def.rally;
  if (!R || !m.def.moves?.length) return;
  m.atkN = (m.atkN ?? m.uid ?? 0) + 1;
  m.move = m.def.moves[m.atkN % m.def.moves.length];
  if (m.move !== R.move) return;
  for (const o of mobs) {
    if (o === m || o.hp <= 0 || !R.who.includes(o.def.id)) continue;
    if (Math.abs(o.x - m.x) < HURRY.near && Math.abs(o.y - m.y) < HURRY.floor) o.hurryUntil = now + HURRY.secs;
  }
}

// A slick (def.slick, 2026-12-12, the Glass Snail): its contact attacks go round its own moves in turn (m.move, which its
// painter plays, so the two always agree), and its slick move ({ move }) leaves you sliding on the glass, slowed for a
// moment (a slow, never a stun: world.js feet, body.slickUntil).
export const SLICK = { pace: 0.7, secs: 2 };
export function slickHit(m, body, now) {
  const S = m.def.slick;
  if (!S || !m.def.moves?.length) return;
  if (m.move === S.move) body.slickUntil = now + SLICK.secs;
  m.atkN = (m.atkN ?? m.uid ?? 0) + 1;
  m.move = m.def.moves[m.atkN % m.def.moves.length];
}

export function updateMob(m, player, dt, now) {
  // (A slick monster always has its next move picked, so its painter never picks one of its own: slickHit above.)
  if (m.def.slick && !m.move && m.def.moves?.length) m.move = m.def.moves[(m.uid ?? 0) % m.def.moves.length];
  if (m.hp <= 0) {
    m.dying += dt;
    return null;
  }
  m.flash = Math.max(0, m.flash - dt);
  m.age += dt;
  // (Held in a grab: it hangs where she holds it, world/grab.js.)
  if (m.held) return null;
  // (Tied with the Silkweaver's threads it goes slower, a fifth for each; chilled by the Mage's
  // Blizzard, at half its pace for a moment, world/blizzard.js; tugged by a Balloon Arrow's balloon, at
  // BALLOON.slow till it pops, world/balloon.js. The slowest of them.)
  m.slowK = Math.min(m.threadUntil > now ? m.threadSlow ?? 1 : 1, m.chillUntil > now ? m.chillSlow ?? 1 : 1, m.balloonUntil > now ? BALLOON.slow : 1);
  // (Hurried along by their manager's "Back to work!", rallyStaff below: a brisker pace for a while.)
  if (m.hurryUntil > now) m.slowK *= HURRY.pace;
  if (tickYank(m, dt) || tickAir(m, dt)) {
    unburyFlyer(m);
    return null;
  }
  // Frozen solid: no moving, no animating, no winding up, until the ice cracks.
  if (m.frozenUntil > now) {
    m.stagger = 0;
    unburyFlyer(m);
    return null;
  }
  m.phase += dt;

  let event = null;
  if (m.special) {
    if (m.special.warn > 0) {
      m.special.warn -= dt;
      if (m.special.warn <= 0) {
        event = 'slam';
        m.special.timer = m.def.special.every;
      }
    } else {
      m.special.timer -= dt;
      if (m.special.timer <= 0) m.special.warn = m.def.special.warn;
    }
  }

  const x0 = m.x;
  let chasing = false;
  if (m.downT > 0) {
    // Knocked down flat: it lies there, then gets up (the drawing rolls it back to its feet).
    m.downT -= dt;
    m.x = knockInto(m, m.x + m.knockVx * dt);
    m.knockVx *= 0.8;
    m.state = 'idle';
    if (m.downT <= 0) {
      // Up again, and hittable again (world/brawl.js).
      m.upAt = now;
      m.otgUsed = false;
      m.chain = 0;
    }
  } else if (m.crumpleT > 0) {
    // Crumpling (a crumpling blow, `crumple`): it sinks reeling where it stands, open to anything.
    m.crumpleT -= dt;
    m.x = knockInto(m, m.x + m.knockVx * dt);
    m.knockVx *= 0.85;
    m.state = 'idle';
  } else if (m.stagger > 0) {
    m.stagger -= dt;
    m.x = knockInto(m, m.x + m.knockVx * dt);
    m.knockVx *= m.skid ? SKID : 0.85;
  } else if (m.special?.warn > 0 || m.cast) {
    // Bosses stand still while winding up (or casting: world/story.js rotationTurn).
  } else if (m.lureUntil > now && !m.def.boss && m.lureX != null) {
    // Drawn to a Moonlure (world/melee.js): over to its own place round the lantern, then it stands
    // gazing up at the light.
    const dx = m.lureX - m.x;
    if (Math.abs(dx) > 3) {
      m.dir = Math.sign(dx);
      m.state = 'walk';
      m.x += m.dir * Math.min(Math.abs(dx), speedOf(m, true) * 1.2 * pace(m, true, dt) * dt);
    } else {
      m.state = 'idle';
      m.dir = Math.sign(m.lureX - m.lureSlot - m.x) || m.dir;
    }
  } else if (((now < m.aggroUntil && m.def.aggro) || m.tauntUntil > now) && !(m.dazzleUntil > now && !m.def.boss)) {
    // (Taunted by the Warrior's Battle Shout, world/shout.js: even a peaceful one runs straight at
    // her, a little faster.)
    // (Or at a companion who yelled it over: world/shout.js.)
    const dx = (m.tauntUntil > now && m.tauntBody ? m.tauntBody : player).x - m.x;
    if (Math.abs(dx) > 6) m.dir = Math.sign(dx);
    m.state = 'walk';
    m.x += m.dir * speedOf(m, true) * 1.35 * (m.tauntUntil > now ? 1.3 : 1) * pace(m, true, dt) * dt;
    if (m.def.fly) {
      chasing = true;
      const want = player.y - 30 - m.baseY;
      m.baseY += Math.sign(want) * Math.min(Math.abs(want), 30 * dt);
      // (It guards its own heights: it swoops no more than CHASE_DROP below its hover line, so in a
      // tall map a flyer from the treetops doesn't dive all the way to the floor and take ages to
      // float back.)
      if (m.homeY != null) m.baseY = Math.min(m.baseY, m.homeY + CHASE_DROP);
    }
  } else if (habitGoal(m, now)) {
    // Living there: napping, heading home, playing chase or running off (world/habits.js).
    const goal = habitGoal(m, now);
    const dx = goal === 'stay' ? 0 : goal.x - m.x;
    if (Math.abs(dx) > 6) {
      m.dir = Math.sign(dx);
      m.state = 'walk';
      m.x += m.dir * speedOf(m, false) * goal.speed * pace(m, false, dt) * dt;
    } else m.state = 'idle';
  } else {
    m.timer -= dt;
    if (m.timer <= 0) {
      m.state = m.state === 'walk' ? 'idle' : 'walk';
      const quick = m.def.gait === 'dart' ? 0.35 : 1;
      // (a monster's own standing spells, `rest: [min, max]` seconds, for one whose idle act needs the
      // time: the Topiary Hedgehog dashes quickly but stands long enough between for a piece of his act;
      // it is told when it moves on, `m.restUntil`, so it only starts a piece it can finish)
      const rest = m.state === 'idle' && m.def.rest;
      m.timer = rest ? rest[0] + Math.random() * (rest[1] - rest[0]) : (m.state === 'walk' ? 1.5 + Math.random() * 2.5 : 0.8 + Math.random() * 1.5) * quick;
      // (hurried: no standing about)
      if (m.hurryUntil > now && m.state === 'idle') m.timer *= HURRY.rest;
      m.restUntil = m.state === 'idle' ? now + m.timer : null;
      m.walked = 0;
      if (m.state === 'walk' && Math.random() < 0.5) m.dir *= -1;
    }
    if (m.state === 'walk') m.x += m.dir * speedOf(m, false) * pace(m, false, dt) * dt;
  }

  if (m.stagger <= 0 || m.stagger == null) turnAndEase(m, x0, dt);
  else m.heading ??= m.dir;
  if (m.x <= m.x1) { m.x = m.x1; m.dir = 1; }
  if (m.x >= m.x2) { m.x = m.x2; m.dir = -1; }
  if (m.def.fly) {
    // Drifting back to its hover height, never down below the ground it's over (its home may be
    // on a lower floor than where it has wandered).
    const home = m.homeY != null && m.floorAt ? Math.min(m.homeY, flyFloor(m, m.x)) : m.homeY;
    if (!chasing && home != null && m.baseY !== home) {
      const back = home - m.baseY;
      m.baseY += Math.sign(back) * Math.min(Math.abs(back), HOME_DRIFT * dt);
    }
    keepAloft(m, x0, dt);
    m.y = m.baseY + Math.sin(m.phase * 2.2) * 6;
    unburyFlyer(m);
  }
  else if (m.yAt) m.y = m.yAt(m.x);
  return event;
}
