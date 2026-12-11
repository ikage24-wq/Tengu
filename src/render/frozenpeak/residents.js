// The summer room's residents while it's shut (data/maps.js peak `shut`; 2026-12-11, the player: "the summer area is an
// exclusive its closed for now, until i add a quest to enter it, should be few monsters inside and fubiki laying on a
// beach chair with tinted glasses on"). Not monsters you can reach or hit (the room's doors keep everyone out:
// world/physics.js keepOut): the room's own life, drawn with their real art and their own moves. A few snow women
// stroll about between their `x1` and `x2`, stopping a while for their idle moments, or idle where they stand; Lady
// Fubuki lies out on her lounger in her sunglasses (`lounge`, render/fubuki/index.js).
import { MOBS } from '../../data/mobs.js';
import { drawMonster } from '../monsters.js';

const ROOMS = new WeakMap();
// (each a little id of its own, so each blinks on its own beat)
let UID = 880000;
function residentsOf(map) {
  let list = ROOMS.get(map);
  if (list) return list;
  list = [];
  for (const s of map.shut ?? []) {
    for (const r of s.residents ?? []) {
      const def = MOBS[r.mob];
      if (!def) continue;
      list.push({
        def, x: r.x, y: s.y, hp: def.hp, dir: r.dir ?? (r.x < (s.x0 + s.x1) / 2 ? 1 : -1), state: 'idle', flash: 0, stagger: 0,
        phase: 0, age: 9, dying: 0, uid: UID++, aggroUntil: -99, attackAt: -9, gloatAt: -9, windup: 0, odo: 0,
        spawn: { x: r.x, y: s.y }, lounge: r.lounge, resident: { x1: r.x1 ?? r.x, x2: r.x2 ?? r.x, wait: 1 + (UID % 5), to: null },
      });
    }
  }
  ROOMS.set(map, list);
  return list;
}

// Each one's stroll: a while standing (long enough for one of its idle moments, its own `rest`), then a walk at an
// easy pace to somewhere else along its stretch.
function step(m, dt, rng) {
  const R = m.resident;
  if (m.lounge != null || R.x2 - R.x1 < 20) return;
  if (R.to == null) {
    R.wait -= dt;
    if (R.wait > 0) return;
    const far = (R.x2 - R.x1) * (0.35 + 0.5 * rng());
    R.to = Math.max(R.x1, Math.min(R.x2, m.x + (m.x - R.x1 > R.x2 - m.x ? -far : far)));
    m.dir = R.to > m.x ? 1 : -1;
    m.state = 'walk';
  }
  const v = (m.def.speed ?? 24) * 0.7 * dt;
  const d = R.to - m.x;
  if (Math.abs(d) <= v) {
    m.x = R.to;
    R.to = null;
    const [a, b] = m.def.rest ?? [6, 10];
    R.wait = a + (b - a) * rng();
    m.state = 'idle';
  } else {
    m.x += Math.sign(d) * v;
    m.odo += v;
  }
}

// Drawn with the room's life (index.js drawPeakLife), in the map's own frame.
export function drawResidents(ctx, map, time, onScreen) {
  const list = residentsOf(map);
  if (!list.length) return;
  const last = (map.fpResT ??= time);
  const dt = Math.max(0, Math.min(0.05, time - last));
  map.fpResT = time;
  // (a steady little sequence of its own, so their strolls don't need the world's dice)
  const rng = () => {
    map.fpResR = ((map.fpResR ?? 7) * 16807) % 2147483647;
    return (map.fpResR - 1) / 2147483646;
  };
  for (const m of list) {
    step(m, dt, rng);
    if (onScreen(m.x - 90, m.x + 90)) drawMonster(ctx, m, m.x, m.y, time, time);
  }
}
