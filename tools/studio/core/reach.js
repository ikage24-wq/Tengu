// Where you can get to on a map: its walk paths (world/nav.js), and the moves they don't take (a drop through a ledge, a
// spring, an updraft, a ledge on a chain). Used by the layout checks (layoutchecks.js) and tests/data.test.js.
import { navOf } from '../../../src/world/nav.js';
import { GRAVITY, WALK_SPEED } from '../../../src/world/physics.js';

export const on = (s, x) => x >= s.x1 && x <= s.x2;

// The floor something at (x, y) stands on, or the first one under it (an index into nav.surfaces, or -1).
export function floorUnder(nav, x, y) {
  let best = -1;
  nav.surfaces.forEach((s, i) => {
    if (on(s, x) && s.yAt(x) >= y - 3 && (best < 0 || s.yAt(x) < nav.surfaces[best].yAt(x))) best = i;
  });
  return best;
}
// The floor right at (x, y) (within `tol`), or -1.
export function floorAt(nav, x, y, tol = 3) {
  return nav.surfaces.findIndex((s) => on(s, x) && Math.abs(s.yAt(x) - y) < tol);
}

// How far to the side a spring can throw you onto a floor at height y: a small flower a step or two; a wide one (a net, a
// trampoline) from anywhere across it, as far as you can run in the air before you're down there, with a fifth to spare.
function throwOf(sp, y) {
  if (!sp.w) return 60;
  const up = sp.up ?? 120;
  const air = Math.sqrt((2 * up) / GRAVITY) + Math.sqrt((2 * Math.max(0, up - (sp.y - y))) / GRAVITY);
  return sp.w / 2 + Math.max(60, 0.8 * WALK_SPEED * air);
}
// The floors a ledge on a chain (world/physics.js `lift`) stops by: within a jump (80) up or down and a short hop (44)
// across, somewhere on its way.
export function liftStops(surfaces, a) {
  const p = a.lift;
  const [lo, hi] = [p.y + Math.min(0, p.lift.dy), p.y + Math.max(0, p.lift.dy)];
  return surfaces.map((_, j) => j).filter((j) => {
    const s = surfaces[j];
    if (s === a || s.x1 > a.x2 + 44 || s.x2 < a.x1 - 44) return false;
    const y = s.yAt(Math.max(s.x1, Math.min(s.x2, (a.x1 + a.x2) / 2)));
    return y >= lo - 80 && y <= hi + 80;
  });
}

// Where you can get to: { nav, arrive (floors you arrive on), reach (Set: floors you can get to from them),
// back (Set: floors from which a door can be reached), moves (each floor's moves, springs and updrafts too) }.
export function reachOf(map) {
  const nav = navOf(map);
  const n = nav.surfaces.length;
  // (the walk paths never set down on a spring, it would throw a monster about; you can, so those landings count here)
  const landings = map.springs?.length ? navOf({ ...map, springs: [] }).edges : [];
  const moves = nav.edges.map((list, i) => [...new Set([...list, ...(landings[i] ?? [])].map((e) => e.to))]);
  // (a bounce flower throws you up onto a floor over it; an updraft lifts you to its top, where you drift off)
  for (const sp of map.springs ?? []) {
    // (a wide sagging one, a net or a trampoline, is anywhere from its ends' height down to its sag, and throws from anywhere across it)
    const from = floorAt(nav, sp.x, sp.y + (sp.sag ?? 0) / 2, 4 + (sp.sag ?? 0) / 2);
    if (from < 0) continue;
    nav.surfaces.forEach((s, j) => {
      if (j === from) return;
      const x = Math.max(s.x1, Math.min(s.x2, sp.x));
      if (Math.abs(x - sp.x) <= throwOf(sp, s.yAt(x)) && s.yAt(x) < sp.y && sp.y - s.yAt(x) <= (sp.up ?? 120) + 10) moves[from].push(j);
    });
  }
  // (a leap off a ledge's end onto a lower one: the walk paths only cross a gap nearly on the level)
  nav.surfaces.forEach((a, i) => {
    if (a.ground || a.lift) return;
    nav.surfaces.forEach((b, j) => {
      const gap = Math.max(b.x1 - a.x2, a.x1 - b.x2);
      const fall = b.lift ? 0 : b.yAt(b.x1 >= a.x2 ? b.x1 : b.x2) - a.yAt(b.x1 >= a.x2 ? a.x2 : a.x1);
      if (gap > 0 && gap <= 44 && fall > 0 && fall <= 160) moves[i].push(j);
    });
  });
  // (a ledge on a chain takes you wherever it goes: on from any floor it passes within a jump of, off onto any)
  nav.surfaces.forEach((a, i) => {
    if (a.lift) for (const j of liftStops(nav.surfaces, a)) (moves[i].push(j), moves[j].push(i));
  });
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
