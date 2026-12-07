// The studio's layout checks: the map rules (CLAUDE.md, data/climb.js) as measurements. Every floor can be
// reached from where you arrive and left again; nobody arrives next to a monster; ropes hang from something and
// reach a floor; doors stand on a floor and lead somewhere real; gathering spots have room; monsters stand on
// floors; platforms don't overlap or leave the map. Pure data (nothing drawn), so they run in the Layout tool
// after every edit, in the checker (core/checks.js), and as tests (tests/layouts.test.js).
import { crowdingOf } from './crowding.js';
import { navOf } from '../../../src/world/nav.js';
import { ropeTop } from '../../../src/world/physics.js';
import { MAPS } from '../../../src/data/maps.js';
import { MOBS } from '../../../src/data/mobs.js';
import { homeMap } from '../../../src/world/home.js';
import { HOME_MAX } from '../../../src/data/home.js';

// (the numbers data/climb.js lays maps out by)
const ARRIVE = 300;
const ARRIVE_FLY = 320;
const ARRIVE_FLOOR = 440;
const SPOT_ROOM = 120;
const SPOT_APART = 110;
const same = (a, b) => Math.abs(a - b) < 10;
// (maps the game builds as you go, in world/: your garden and island, the Mochi Market and its halls)
const BUILT_AS_YOU_GO = new Set(['garden', 'garden_in', 'home', 'home_in', 'home_cave', 'mochi_market', 'mochi_show', 'mochi_sumo', 'mochi_stadium']);
// A map's doors, for a door arriving at one of them. Your island grows doors as Shelly opens it up (world/home.js:
// the grotto's from stage 2), and the island in MAPS is only yours as it is now: a door to it is judged against the
// island at its fullest too, so the grotto's way out isn't called broken on a young island.
let fullest = null;
export function doorsOf(maps, id) {
  const now = maps[id]?.portals ?? [];
  if (id !== 'home') return now;
  fullest ??= homeMap(HOME_MAX).map.portals ?? [];
  return [...now, ...fullest];
}
const on = (s, x) => x >= s.x1 && x <= s.x2;

// The floor something at (x, y) stands on, or the first one under it (an index into nav.surfaces, or -1).
export function floorUnder(nav, x, y) {
  let best = -1;
  nav.surfaces.forEach((s, i) => {
    if (on(s, x) && s.yAt(x) >= y - 3 && (best < 0 || s.yAt(x) < nav.surfaces[best].yAt(x))) best = i;
  });
  return best;
}
// The floor right at (x, y) (within `tol`), or -1.
function floorAt(nav, x, y, tol = 3) {
  return nav.surfaces.findIndex((s) => on(s, x) && Math.abs(s.yAt(x) - y) < tol);
}

// Where you can get to: { nav, arrive (floors you arrive on), reach (Set: floors you can get to from them),
// back (Set: floors from which a door can be reached), moves (each floor's moves, springs and updrafts too) }.
export function reachOf(map) {
  const nav = navOf(map);
  const n = nav.surfaces.length;
  const moves = nav.edges.map((list) => list.map((e) => e.to));
  // (a bounce flower throws you up onto a floor over it; an updraft lifts you to its top, where you drift off)
  for (const sp of map.springs ?? []) {
    // (a wide sagging one, a net or a trampoline, is anywhere from its ends' height down to its sag)
    const from = floorAt(nav, sp.x, sp.y + (sp.sag ?? 0) / 2, 4 + (sp.sag ?? 0) / 2);
    if (from < 0) continue;
    nav.surfaces.forEach((s, j) => {
      if (j === from) return;
      const x = Math.max(s.x1, Math.min(s.x2, sp.x));
      if (Math.abs(x - sp.x) <= 60 && s.yAt(x) < sp.y && sp.y - s.yAt(x) <= (sp.up ?? 120) + 10) moves[from].push(j);
    });
  }
  // (Down + Jump drops you through a ledge onto whatever is under it. The walk paths, world/nav.js, find their own
  // ledge as the one "below" and so never drop; counted here, so a floor only reached by dropping, like the Mochi
  // Garden's net under its rope bridge, isn't called unreachable.)
  nav.surfaces.forEach((a, i) => {
    if (a.ground) return;
    for (let x = a.x1 + 6; x <= a.x2 - 6; x += 8) {
      let best = -1;
      nav.surfaces.forEach((s, j) => {
        if (j !== i && on(s, x) && s.yAt(x) > a.yAt(x) + 1 && (best < 0 || s.yAt(x) < nav.surfaces[best].yAt(x))) best = j;
      });
      if (best >= 0 && !moves[i].includes(best)) moves[i].push(best);
    }
  });
  for (const u of map.updrafts ?? []) {
    const half = (u.w ?? 60) / 2;
    nav.surfaces.forEach((a, i) => {
      const x = Math.max(a.x1, Math.min(a.x2, u.x));
      if (Math.abs(x - u.x) > half || a.yAt(x) < u.top - 10 || a.yAt(x) > u.bottom + 40) return;
      nav.surfaces.forEach((b, j) => {
        const bx = Math.max(b.x1, Math.min(b.x2, u.x));
        if (j !== i && Math.abs(bx - u.x) <= half + 80 && b.yAt(bx) < a.yAt(x) && b.yAt(bx) >= u.top - 20) moves[i].push(j);
      });
    });
  }
  const doors = (map.portals ?? []).filter((p) => p.x != null);
  const arrive = [...new Set(doors.filter((p) => !p.homestone).map((p) => floorUnder(nav, p.x, p.y ?? map.groundY ?? 0)).filter((i) => i >= 0))];
  const exits = [...new Set(doors.map((p) => floorUnder(nav, p.x, p.y ?? map.groundY ?? 0)).filter((i) => i >= 0))];
  const walk = (starts, next) => {
    const seen = new Set(starts);
    const q = [...starts];
    while (q.length) {
      const i = q.shift();
      for (const j of next(i)) if (!seen.has(j)) (seen.add(j), q.push(j));
    }
    return seen;
  };
  const into = Array.from({ length: n }, () => []);
  moves.forEach((list, i) => list.forEach((j) => into[j].push(i)));
  return { nav, arrive, exits, moves, reach: walk(arrive, (i) => moves[i]), back: walk(exits, (j) => into[j]) };
}

const boxOf = (s, h = 24) => ({ x: s.x1, y: s.yAt((s.x1 + s.x2) / 2) - h, w: Math.max(8, s.x2 - s.x1), h: h + 6 });
const at = (x, y, r = 20) => ({ x: x - r, y: y - r, w: r * 2, h: r * 2 });
const nameOf = (mob) => MOBS[mob]?.name ?? mob;

// Each check: { id, name, rule, run(map) -> [{ sev: bad|warn|info, msg, at: { x, y, w, h } }] }.
export const LAYOUT_CHECKS = [
  {
    id: 'reach',
    name: 'Every floor can be reached',
    rule: 'Every floor can be reached from where you arrive (a jump of 80 or less, a rope, a drop, a spring), and every floor has a way back to a door (the map rules: floors 80 apart, ropes where they are further).',
    run(map) {
      // (a race course is run by Mochi, who climb walls and glide: nobody walks it)
      if (!(map.portals ?? []).length || map.race) return [];
      const { nav, reach, back } = reachOf(map);
      const out = [];
      // (a decor shelf, Your Hut's: a place for ornaments, not a floor anyone needs to reach)
      const shelf = (s) => !s.ground && (map.platforms ?? []).some((p) => p.shelf && p.x === s.x1 && p.y === s.y);
      nav.surfaces.forEach((s, i) => {
        if (s.x2 - s.x1 < 12 || shelf(s)) return;
        const where = s.ground ? `The ground at ${Math.round(s.x1)}-${Math.round(s.x2)}` : `The platform at ${Math.round(s.x1)}, ${Math.round(s.yAt(s.x1))}`;
        if (!reach.has(i)) out.push({ sev: 'bad', msg: `${where} can't be reached from any door: nothing within a jump (80) below it, and no rope or spring.`, at: boxOf(s) });
        else if (!back.has(i)) out.push({ sev: 'warn', msg: `${where} is a dead end: once there, there's no way back to a door.`, at: boxOf(s) });
      });
      return out;
    },
  },
  {
    id: 'safe-arrival',
    name: 'Nobody arrives next to a monster',
    rule: `No monster starts within ${ARRIVE_FLOOR} of a door on its own floor (${ARRIVE} off it, ${ARRIVE_FLY} for flyers): you arrive in peace (the map rules; data/climb.js clearArrivals). Dungeon rooms and field bosses are exempt.`,
    run(map) {
      if (map.dungeon) return [];
      const out = [];
      const ways = (map.portals ?? []).filter((p) => !p.homestone && p.x != null).map((p) => ({ id: p.id, x: p.x, y: p.y ?? map.groundY }));
      for (const sp of map.spawns ?? []) {
        const def = MOBS[sp.mob];
        if (!def || def.boss) continue;
        for (const w of ways) {
          const room = def.fly ? ARRIVE_FLY : Math.abs(w.y - sp.y) < 10 ? ARRIVE_FLOOR : ARRIVE;
          const reach = def.fly ? 140 : 90;
          if (Math.abs(w.y - sp.y) <= reach && Math.abs(w.x - sp.x) < room) {
            out.push({ sev: 'warn', msg: `${nameOf(sp.mob)} starts ${Math.round(Math.abs(w.x - sp.x))} from the door "${w.id}" (keep ${room}).`, at: at(sp.x, sp.y - 16) });
            break;
          }
        }
      }
      return out;
    },
  },
  {
    id: 'ropes-hang',
    name: 'Ropes hang from something and reach a floor',
    rule: 'A rope hangs from a platform (its top on the platform) and its foot is on a floor, or nobody can climb it.',
    run(map) {
      const nav = navOf(map);
      const out = [];
      for (const r of map.ropes ?? []) {
        const box = { x: r.x - 8, y: Math.min(r.top, r.bottom), w: 16, h: Math.max(8, Math.abs(r.bottom - r.top)) };
        if (!(r.bottom > r.top)) out.push({ sev: 'bad', msg: `A rope at ${Math.round(r.x)} is upside down or has no length.`, at: box });
        else if (!ropeTop(map, r)) out.push({ sev: 'bad', msg: `The rope at ${Math.round(r.x)} hangs from nothing at ${Math.round(r.top)}.`, at: box });
        else if (floorAt(nav, r.x, r.bottom, 2) < 0) out.push({ sev: 'bad', msg: `The rope at ${Math.round(r.x)} doesn't reach a floor (its foot at ${Math.round(r.bottom)}).`, at: box });
      }
      return out;
    },
  },
  {
    id: 'doors-lead',
    name: 'Doors stand on a floor and lead somewhere',
    rule: 'Every door stands on a floor and leads to a real map and a real door there.',
    run(map) {
      const nav = navOf(map);
      const out = [];
      for (const p of map.portals ?? []) {
        if (p.x == null) continue;
        const y = p.y ?? map.groundY;
        const box = { x: p.x - 16, y: y - 52, w: 32, h: 52 };
        if (floorAt(nav, p.x, y, 4) < 0) out.push({ sev: 'warn', msg: `The door "${p.id}" floats: it isn't on a floor.`, at: box });
        if (!p.to) continue;
        const to = MAPS[p.to];
        if (!to && BUILT_AS_YOU_GO.has(p.to)) continue;
        if (!to) out.push({ sev: 'bad', msg: `The door "${p.id}" leads to a map that doesn't exist (${p.to}).`, at: box });
        else if (p.toPortal && !doorsOf(MAPS, p.to).some((q) => q.id === p.toPortal)) out.push({ sev: 'warn', msg: `The door "${p.id}" leads to ${to.name ?? p.to}'s "${p.toPortal}", which isn't a door there.`, at: box });
      }
      return out;
    },
  },
  {
    id: 'spots-room',
    name: 'Gathering spots have room',
    rule: `A gathering spot keeps ${SPOT_ROOM} from doors and monsters on its floor, 40 from a rope's ends, 50 from a spring, ${SPOT_APART} from the next spot (data/climb.js settleSpots).`,
    run(map) {
      const out = [];
      const nodes = map.nodes ?? [];
      nodes.forEach((n, i) => {
        const why = (map.portals ?? []).find((p) => p.x != null && same(p.y ?? map.groundY, n.y) && Math.abs(p.x - n.x) < SPOT_ROOM)
          ? 'a door'
          : (map.spawns ?? []).find((s) => same(s.y, n.y) && Math.abs(s.x - n.x) < SPOT_ROOM)
            ? 'a monster'
            : (map.ropes ?? []).find((r) => (same(r.top, n.y) || same(r.bottom, n.y)) && Math.abs(r.x - n.x) < 40)
              ? "a rope's end"
              : (map.springs ?? []).find((s) => same(s.y, n.y) && Math.abs(s.x - n.x) < 50)
                ? 'a spring'
                : nodes.slice(0, i).find((o) => same(o.y, n.y) && Math.abs(o.x - n.x) < SPOT_APART)
                  ? 'another spot'
                  : null;
        if (why) out.push({ sev: 'warn', msg: `A ${n.kind ?? 'gathering'} spot at ${Math.round(n.x)}, ${Math.round(n.y)} is too close to ${why}.`, at: at(n.x, n.y - 8) });
      });
      return out;
    },
  },
  {
    id: 'stands',
    name: 'Monsters and spots stand on floors',
    rule: 'Monster spawns and gathering spots stand on a floor (flyers may hover); every spawn is a real monster.',
    run(map) {
      const nav = navOf(map);
      const out = [];
      for (const sp of map.spawns ?? []) {
        const def = MOBS[sp.mob];
        if (!def) out.push({ sev: 'bad', msg: `A spawn of "${sp.mob}", which isn't a monster.`, at: at(sp.x, sp.y - 16) });
        else if (!def.fly && floorAt(nav, sp.x, sp.y, 4) < 0) out.push({ sev: 'warn', msg: `${def.name ?? sp.mob} starts in the air at ${Math.round(sp.x)}, ${Math.round(sp.y)}.`, at: at(sp.x, sp.y - 16) });
      }
      for (const n of map.nodes ?? []) if (floorAt(nav, n.x, n.y, 4) < 0) out.push({ sev: 'warn', msg: `A ${n.kind ?? 'gathering'} spot floats at ${Math.round(n.x)}, ${Math.round(n.y)}.`, at: at(n.x, n.y - 8) });
      return out;
    },
  },
  {
    id: 'platforms-fit',
    name: "Platforms don't overlap or leave the map",
    rule: 'No two platforms at one height overlap (make them one); every platform is inside the map.',
    run(map) {
      const out = [];
      const ps = (map.platforms ?? []).filter((p) => !p.drift);
      const W = map.width ?? Infinity;
      ps.forEach((a, i) => {
        if (a.x < -2 || a.x + a.w > W + 2) out.push({ sev: 'warn', msg: `The platform at ${Math.round(a.x)}, ${Math.round(a.y)} sticks out of the map.`, at: { x: a.x, y: a.y - 10, w: a.w, h: 20 } });
        for (const b of ps.slice(i + 1)) {
          if (Math.abs(a.y - b.y) < 6 && a.x < b.x + b.w - 4 && b.x < a.x + a.w - 4) out.push({ sev: 'warn', msg: `Two platforms overlap at ${Math.round(Math.max(a.x, b.x))}, ${Math.round(a.y)}: make them one.`, at: { x: Math.max(a.x, b.x), y: a.y - 10, w: Math.max(8, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)), h: 20 } });
        }
      });
      return out;
    },
  },
];

// Every layout finding for a map: [{ check, name, sev, msg, at }].
// Nothing on top of anyone (core/crowding.js): spots on people, people in doorways or on each other, props over
// people, doors or a bridge's end.
LAYOUT_CHECKS.push({
  id: 'crowding',
  name: 'Nothing stands on top of anyone',
  rule: 'No gathering or fishing spot on a person, nobody in a doorway or on top of someone, and no prop drawn over a person, a door or the end of a bridge (the player, 2026-12-02).',
  run: (map) => crowdingOf(map).map((f) => ({ sev: 'bad', msg: `${f.what[0].toUpperCase()}${f.what.slice(1)}.`, at: { x: f.at.x - 30, y: f.at.y - 60, w: 60, h: 60 } })),
});

export function layoutFindings(map) {
  const out = [];
  for (const c of LAYOUT_CHECKS) {
    try {
      for (const f of c.run(map)) out.push({ check: c.id, name: c.name, ...f });
    } catch (e) {
      out.push({ check: c.id, name: c.name, sev: 'warn', msg: `This check broke: ${e.message}` });
    }
  }
  return out;
}
