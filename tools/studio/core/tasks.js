// The task placer (docs/studio.md, "Generators"): where a dungeon room's task things go. A room's task (its map's
// `task`) is lit, pulled, found or freed things (`objects`: levers, lanterns, books...), or keys carried by some of
// its monsters (`spawns` with `key`). Their places are judged by what makes a task good to play: every one can be
// got to from where you come in; they're spread over the room's floors and heights (the task takes you round the
// whole room); none stands at a door (or on top of where you arrive); none sits right on a pack (the group would
// have to fight it first: the autopilot wakes them before taking it, world/dungeon.js and core/pilot.js); none
// bunched with another. `taskFindings` says what's wrong with the places now; `placeTasks` drafts new ones (many
// drafted, the best kept by `search`, core/gen.js). Pure data.
import { reachOf, floorUnder } from './layoutchecks.js';
import { rngOf } from './gen.js';

const DOOR_ROOM = 120; // nothing this close to a door
const GUARD = { x: 170, y: 60 }; // a pack this close guards it (the autopilot's rule)
const APART = 160; // nearer than this, two are bunched
const ARRIVE_ROOM = 200; // nor right where you come in

// Task things whose place means something in their puzzle: moving them needs a look (and a play) after.
export const TIED = {
  lever: 'each lever opens the door after it (kept before its door here)',
  lantern: 'in the Moonlit Garden each lantern wakes the fountain beside it',
  portrait: 'portraits answer the family crest by their order',
  clam: 'the clams open in the bell’s order',
  cue: 'the cues are answered in order',
  dispenser: 'each dispenser gives one colour of the recipe',
  starlamp: 'the star lamps are pressed as a set',
};

// What the room asks for: { kind: 'objects' | 'keys', object, count, label }, or null (no task).
export function taskOf(map) {
  const t = map.task;
  if (!t) return null;
  if (t.kind === 'keys') return { kind: 'keys', count: t.count ?? (map.spawns ?? []).filter((s) => s.key).length ?? 3, label: t.label };
  const object = t.object ?? (map.objects ?? [])[0]?.kind ?? null;
  const count = (map.objects ?? []).filter((o) => o.kind === object).length || t.count || 3;
  return { kind: 'objects', object, count, label: t.label };
}

// Each task thing's height over its floor, as the room has it (levers hang on the wall above the floor, books
// flutter over their shelves): a new place keeps it.
function liftOf(map, nav, kind) {
  const lifts = (map.objects ?? [])
    .filter((o) => o.kind === kind)
    .map((o) => {
      const i = floorUnder(nav, o.x, (o.y ?? map.groundY) - 2);
      return i < 0 ? 0 : Math.round(nav.surfaces[i].yAt(o.x) - (o.y ?? map.groundY));
    })
    .sort((a, b) => a - b);
  return lifts[Math.floor(lifts.length / 2)] ?? 0;
}

// Where things are, as the checks need them: the doors, where you arrive, the packs (by pack: their middle).
function sceneOf(map) {
  const R = reachOf(map);
  const doors = (map.portals ?? []).filter((p) => p.x != null).map((p) => ({ x: p.x, y: p.y ?? map.groundY }));
  const arrive = (map.portals ?? []).filter((p) => p.x != null && !p.sealed && !p.homestone).map((p) => ({ x: p.x, y: p.y ?? map.groundY }));
  const by = new Map();
  for (const s of map.spawns ?? []) {
    const k = s.pack ?? `${Math.round(s.x / 200)},${s.y}`;
    const p = by.get(k) ?? { xs: [], y: s.y, pack: s.pack ?? null };
    p.xs.push(s.x);
    by.set(k, p);
  }
  const packs = [...by.values()].map((p) => ({ x0: Math.min(...p.xs), x1: Math.max(...p.xs), y: p.y, pack: p.pack }));
  return { ...R, doors, arrive, packs };
}
const nearDoor = (sc, x, y) => sc.doors.some((d) => Math.abs(d.x - x) < DOOR_ROOM && Math.abs(d.y - y) < 60);
const nearArrive = (sc, x, y) => sc.arrive.some((d) => Math.abs(d.x - x) < ARRIVE_ROOM && Math.abs(d.y - y) < 60);
const guardedBy = (sc, x, y) => sc.packs.find((p) => x > p.x0 - GUARD.x && x < p.x1 + GUARD.x && Math.abs(p.y - y) < GUARD.y) ?? null;

// What's wrong with where the task things stand now: [{ sev, msg, at }] (as the layout checks give them).
export function taskFindings(map) {
  const task = taskOf(map);
  if (!task) return [];
  const sc = sceneOf(map);
  const out = [];
  const at = (x, y) => ({ x: x - 24, y: y - 40, w: 48, h: 48 });
  if (task.kind === 'keys') {
    const carriers = (map.spawns ?? []).filter((s) => s.key);
    if (carriers.length < task.count) out.push({ sev: 'bad', msg: `The task wants ${task.count} keys but only ${carriers.length} monster${carriers.length === 1 ? '' : 's'} carry one.`, at: null });
    const packs = new Map();
    for (const s of carriers) {
      const i = floorUnder(sc.nav, s.x, s.y - 2);
      if (i < 0 || !sc.reach.has(i)) out.push({ sev: 'bad', msg: `A key carrier (${s.mob}) stands where nobody can get to.`, at: at(s.x, s.y) });
      if (s.pack) packs.set(s.pack, (packs.get(s.pack) ?? 0) + 1);
    }
    for (const [p, n] of packs) if (n > 1) out.push({ sev: 'warn', msg: `Pack ${p} carries ${n} keys: spread them over the packs, so the task takes you round the room.`, at: null });
    const floors = new Set(carriers.map((s) => floorUnder(sc.nav, s.x, s.y - 2)));
    if (carriers.length > 1 && floors.size === 1 && sc.reach.size > 2) out.push({ sev: 'warn', msg: 'Every key is carried on the same floor: put some up the room.', at: null });
    return out;
  }
  const things = (map.objects ?? []).filter((o) => o.kind === task.object);
  if (things.length < task.count) out.push({ sev: 'bad', msg: `The task wants ${task.count} ${task.object}s; the room has ${things.length}.`, at: null });
  const floorsOf = [];
  for (const o of things) {
    const y = o.y ?? map.groundY;
    const i = floorUnder(sc.nav, o.x, y - 2);
    floorsOf.push(i);
    const floorY = i >= 0 ? sc.nav.surfaces[i].yAt(o.x) : null;
    if (i < 0 || floorY - y > 120) out.push({ sev: 'bad', msg: `A ${o.kind} has no floor under it to reach it from.`, at: at(o.x, y) });
    else if (!sc.reach.has(i)) out.push({ sev: 'bad', msg: `A ${o.kind} stands on a floor nobody can get to.`, at: at(o.x, y) });
    if (nearDoor(sc, o.x, floorY ?? y)) out.push({ sev: 'warn', msg: `A ${o.kind} stands at a door: move it into the room.`, at: at(o.x, y) });
    else if (nearArrive(sc, o.x, floorY ?? y)) out.push({ sev: 'info', msg: `A ${o.kind} is right where you come in (one done before the room has started).`, at: at(o.x, y) });
    const g = guardedBy(sc, o.x, floorY ?? y);
    if (g) out.push({ sev: 'info', msg: `A ${o.kind} is guarded by ${g.pack ? `pack ${g.pack}` : 'a pack'}: the group fights it before they can take it.`, at: at(o.x, y) });
  }
  for (let i = 0; i < things.length; i++) {
    for (let j = i + 1; j < things.length; j++) {
      const a = things[i];
      const b = things[j];
      if (Math.hypot(a.x - b.x, (a.y ?? 0) - (b.y ?? 0)) < APART) out.push({ sev: 'warn', msg: `Two ${a.kind}s are bunched together: spread them round the room.`, at: at((a.x + b.x) / 2, ((a.y ?? map.groundY) + (b.y ?? map.groundY)) / 2) });
    }
  }
  const used = new Set(floorsOf.filter((i) => i >= 0));
  if (things.length > 2 && used.size === 1 && sc.reach.size > 2) out.push({ sev: 'warn', msg: `Every ${task.object} is on the same floor: put some up the room, so the task takes you round it.`, at: null });
  return out;
}

// How good a set of places is (higher is better), with the reasons: spread over floors and heights, apart,
// clear of doors, arrivals and packs.
export function taskScore(map, spots, sc = sceneOf(map)) {
  const H = map.height ?? (map.groundY ?? 300) + 120;
  const notes = [];
  let s = 0;
  const floors = new Set(spots.map((p) => p.floor));
  const want = Math.min(spots.length, Math.max(1, sc.reach.size));
  s += 40 * (floors.size / want);
  let minD = Infinity;
  for (let i = 0; i < spots.length; i++) for (let j = i + 1; j < spots.length; j++) minD = Math.min(minD, Math.hypot(spots[i].x - spots[j].x, spots[i].fy - spots[j].fy));
  if (spots.length > 1) s += 30 * Math.min(1, minD / 420);
  const ys = spots.map((p) => p.fy);
  s += 20 * Math.min(1, (Math.max(...ys) - Math.min(...ys)) / Math.max(120, H * 0.6));
  const xs = spots.map((p) => p.x);
  s += 10 * Math.min(1, (Math.max(...xs) - Math.min(...xs)) / Math.max(200, (map.width ?? 640) * 0.6));
  for (const p of spots) {
    if (guardedBy(sc, p.x, p.fy)) {
      s -= 6;
      notes.push('one guarded by a pack');
    }
    if (nearArrive(sc, p.x, p.fy)) s -= 10;
  }
  if (floors.size > 1) notes.unshift(`${floors.size} floors`);
  return { score: Math.round(s * 10) / 10, notes: [...new Set(notes)] };
}

// One drafted set of places for the room's task, from `seed`: { objects } (the room's objects with the task's
// things moved) or { keys } (the spawn indices that carry a key). null when the room can't take them.
export function placeTasks(map, seed) {
  const task = taskOf(map);
  if (!task) return null;
  const r = rngOf(seed);
  const sc = sceneOf(map);
  const floors = [...sc.reach].filter((i) => {
    const f = sc.nav.surfaces[i];
    return f && f.x2 - f.x1 >= 40;
  });
  if (task.kind === 'keys') {
    // (the carriers: one monster from each of `count` different packs, on as many floors as can be)
    const spawns = (map.spawns ?? []).map((s, i) => ({ ...s, i, floor: floorUnder(sc.nav, s.x, s.y - 2) })).filter((s) => s.floor >= 0 && sc.reach.has(s.floor) && !nearArrive(sc, s.x, s.y));
    const packs = [...new Set(spawns.map((s) => s.pack ?? `f${s.floor}`))].sort(() => r() - 0.5);
    const pick = [];
    for (const p of packs) {
      if (pick.length >= task.count) break;
      const inPack = spawns.filter((s) => (s.pack ?? `f${s.floor}`) === p);
      pick.push(inPack[Math.floor(r() * inPack.length)]);
    }
    for (const s of spawns.sort(() => r() - 0.5)) if (pick.length < task.count && !pick.includes(s)) pick.push(s);
    if (pick.length < task.count) return null;
    const spots = pick.map((s) => ({ x: s.x, fy: s.y, floor: s.floor }));
    return { keys: pick.map((s) => s.i), spots, ...taskScore(map, spots, sc) };
  }
  const lift = liftOf(map, sc.nav, task.object);
  // (levers that open the hallway's doors, world/manor.js: each stays between the door before it and its own)
  const gates = task.object === 'lever' ? (map.doors ?? []).filter((d) => d.lever != null).sort((a, b) => a.x - b.x) : [];
  if (gates.length) {
    const objects = (map.objects ?? []).map((o) => ({ ...o }));
    const spots = [];
    const G = map.groundY ?? 300;
    let from = 0;
    for (const d of gates) {
      const o = objects[d.lever];
      if (!o) return null;
      // (on the hallway's floor itself rather than a step on it, clear of every door)
      let best = null;
      for (let t = 0; t < 30; t++) {
        const x = Math.round(r.range(from + 100, Math.max(from + 100, d.x - 90)));
        const i = floorUnder(sc.nav, x, G - 60);
        if (i < 0 || !sc.reach.has(i)) continue;
        const fy = sc.nav.surfaces[i].yAt(x);
        if (nearDoor(sc, x, fy)) continue;
        best = { x, fy, floor: i };
        if (Math.abs(fy - G) < 2) break;
      }
      if (!best) return null;
      o.x = best.x;
      o.y = Math.round(best.fy - lift);
      spots.push(best);
      from = d.x;
    }
    return { objects, spots, ...taskScore(map, spots, sc) };
  }
  const spots = [];
  // (a floor each first, chosen at random from those with room; then anywhere apart. Clear of the packs if it
  // can be, next to one if the room has no other room)
  const order = [...floors].sort(() => r() - 0.5);
  for (const strict of [true, false]) {
    const ok = (x, fy) => !nearDoor(sc, x, fy) && !nearArrive(sc, x, fy) && (!strict || !guardedBy(sc, x, fy));
    for (let k = 0; spots.length < task.count && k < order.length * 4; k++) {
      const i = order[k % order.length];
      if (k < order.length && spots.some((p) => p.floor === i)) continue;
      const f = sc.nav.surfaces[i];
      for (let t = 0; t < 12; t++) {
        const x = Math.round(r.range(f.x1 + 30, Math.max(f.x1 + 30, f.x2 - 30)));
        const fy = f.yAt(x);
        if (!ok(x, fy) || spots.some((p) => Math.hypot(p.x - x, p.fy - fy) < APART)) continue;
        spots.push({ x, fy, floor: i });
        break;
      }
    }
    if (spots.length >= task.count) break;
  }
  if (spots.length < task.count) return null;
  let n = 0;
  const objects = (map.objects ?? []).map((o) => {
    if (o.kind !== task.object) return { ...o };
    const p = spots[n++];
    return p ? { ...o, x: p.x, y: Math.round(p.fy - lift) } : { ...o };
  });
  // (the room had fewer than the task wants: the rest added)
  for (; n < spots.length; n++) objects.push({ kind: task.object, x: spots[n].x, y: Math.round(spots[n].fy - lift) });
  return { objects, spots, ...taskScore(map, spots, sc) };
}

// How the room's task things stand now, scored the same way (to compare a draft with).
export function taskNow(map) {
  const task = taskOf(map);
  if (!task) return null;
  const sc = sceneOf(map);
  const things = task.kind === 'keys' ? (map.spawns ?? []).filter((s) => s.key).map((s) => ({ x: s.x, y: s.y })) : (map.objects ?? []).filter((o) => o.kind === task.object).map((o) => ({ x: o.x, y: o.y ?? map.groundY }));
  const spots = things.map((o) => {
    const i = floorUnder(sc.nav, o.x, o.y - 2);
    return { x: o.x, fy: i >= 0 ? sc.nav.surfaces[i].yAt(o.x) : o.y, floor: i };
  });
  return spots.length ? { spots, ...taskScore(map, spots, sc) } : null;
}
