// The stuck finder's wanderers (docs/studio.md, "Generators"): plausible random runs through a map, played with the
// game's own physics and keys. Each wanderer heads for a floor it hasn't stood on yet by the game's walk paths
// (world/nav.js, as the monsters and the autopilot do), with a player's noise on top: a jump now and then, a
// change of mind, a pause, a run the other way. What's watched:
//   stuck     it means to move (a key held) but the room's shape stops it for a while: where, and how often
//   held      it walks at full speed but gets nowhere: something in the room holds it back (a current, a wind,
//             a door), usually by design
//   falls     it left the map (through a floor, off an edge) or its place went wrong (not a number)
//   never     floors the checker says can be reached (core/layoutchecks.js reachOf) that nobody ever stood on
//   extra     floors somebody stood on that the checker says can't be reached (the checker is wrong there)
//   doors     doors walked through by accident (it's put back in the room)
//   heat      where everybody went (20 px cells), for the map's heat overlay
// Monsters and the other adventurers are taken out while it runs (it's the room's shape being tested, not a fight)
// and the hero can't be hurt. The same seed gives the same runs.
import { navOf, surfaceOf, surfaceBelow, findPath, followPath } from '../../../src/world/nav.js';
import { reachOf } from './layoutchecks.js';
import { readScene } from './pilot.js';
import { rngOf } from './gen.js';
import { DUNGEONS } from '../../../src/data/dungeons.js';

export const HEAT_CELL = 20;
const blank = () => ({ x: -1, y: -1, down: false, clicked: false, double: false, released: false, right: false, wheel: 0 });
const STUCK_SECS = 1.6;

// A wanderer's keys for one step. `st` is its own memory (goal, path, how long it's been still...).
export function wanderKeys(world, nav, r, st, goals) {
  const b = world.body;
  const held = new Set();
  const pressed = new Set();
  st.t += 1 / 60;
  // (a pause: a player looking round)
  if (st.pause > 0) {
    st.pause -= 1 / 60;
    return { held, pressed };
  }
  if (r() < 0.002) st.pause = r.range(0.3, 1.2);
  // (a dash the other way, jumping: a player trying something)
  if (st.dash > 0) {
    st.dash -= 1 / 60;
    held.add(st.dashDir > 0 ? 'ArrowRight' : 'ArrowLeft');
    // (off a rope with a sideways jump, as players do)
    if ((b.onGround && r() < 0.08) || b.rope) held.add('Space');
    return { held, pressed };
  }
  if (r() < 0.0025) {
    st.dash = r.range(0.4, 1.4);
    st.dashDir = r() < 0.5 ? -1 : 1;
  }
  // a new goal: a floor not stood on yet if there is one (most often), anywhere on it
  if (st.goal == null || st.goalT > 14 || r() < 0.0015) {
    const fresh = goals.filter((i) => !st.stood.has(i));
    const pool = fresh.length && r() < 0.8 ? fresh : goals;
    st.goal = pool[Math.floor(r() * pool.length)];
    const s = nav.surfaces[st.goal];
    st.gx = s ? r.range(s.x1 + 6, Math.max(s.x1 + 6, s.x2 - 6)) : b.x;
    st.goalT = 0;
    st.path = null;
  }
  st.goalT += 1 / 60;
  const s = nav.surfaces[st.goal];
  if (!s) return { held, pressed };
  const here = surfaceOf(nav, b);
  if (here === st.goal && Math.abs(b.x - st.gx) < 10) {
    st.goal = null;
    return { held, pressed };
  }
  if (here >= 0 && !st.path) st.path = findPath(nav, here, b.x, st.goal, st.gx);
  if (st.path) {
    const { intent, lost } = followPath(nav, b, st.path, st.gx, 6);
    if (lost) st.path = null;
    if (intent.left) held.add('ArrowLeft');
    if (intent.right) held.add('ArrowRight');
    if (intent.up) held.add('ArrowUp');
    if (intent.down) held.add('ArrowDown');
    if (intent.jump) held.add('Space');
  } else if (b.rope) {
    // (on a rope with no path, caught on it from a jump: climb toward the goal's height, and once level with
    // it, or after a while, jump off sideways toward it)
    const ty = s.yAt(Math.max(s.x1, Math.min(s.x2, st.gx)));
    st.ropeT += 1 / 60;
    if (Math.abs(ty - b.y) < 24 || st.ropeT > 3) {
      held.add('Space');
      held.add(st.gx > b.x ? 'ArrowRight' : 'ArrowLeft');
      st.ropeT = 0;
    } else held.add(ty > b.y ? 'ArrowDown' : 'ArrowUp');
  } else if (Math.abs(st.gx - b.x) > 6) held.add(st.gx > b.x ? 'ArrowRight' : 'ArrowLeft');
  if (!b.rope) st.ropeT = 0;
  // (and a hop now and then on the way, as players do)
  if (b.onGround && r() < 0.006) held.add('Space');
  return { held, pressed };
}

// Runs `runs` wanderers through the map (each `secs` long, from the doors in turn, then from anywhere it can get
// to), with the studio's game `G`. Returns the report. `each(i)` hears each run's end (for a progress bar).
export async function wander(G, mapId, { runs = 8, secs = 40, seed = 1, each = null, onStuck = null } = {}) {
  const world = G.world;
  // (high enough for every map: some only let you in from a level)
  const level = world.char.level;
  world.char.level = Math.max(level, 60);
  // (a dungeon's gate walked as it is outside a run; in a dungeon room, its task done, so the doors it opens are
  // open: the room's shape is being tested, not whether its puzzle is solved)
  const gate = Object.values(DUNGEONS).some((d) => d.gate === mapId);
  const enter = () => {
    const why = G.goTo(mapId, { plain: gate });
    const room = world.dungeon?.room;
    if (!why && room) for (const o of room.objects ?? []) if (o.kind !== 'chest' && o.kind !== 'cache') o.done = true;
    return why;
  };
  const why = enter();
  const early = (rep) => ((world.char.level = level), rep);
  if (why) return early({ map: mapId, error: why });
  // (race courses are run by the Mochi, and some maps only open from the game's own flow: those are skipped)
  if (world.map.id !== mapId) return early({ map: mapId, skipped: `the game opens it as ${world.map.id}` });
  if (world.map.race) return early({ map: mapId, skipped: 'a race course (the Mochi run it, not you)' });
  const map = world.map;
  const W = map.width ?? 640;
  const H = map.height ?? (map.groundY ?? 300) + 120;
  const { nav, reach, arrive } = reachOf(map);
  const goals = [...reach].filter((i) => nav.surfaces[i] && nav.surfaces[i].x2 - nav.surfaces[i].x1 >= 12);
  const cw = Math.ceil(W / HEAT_CELL);
  const ch = Math.ceil((H + 40) / HEAT_CELL);
  const heat = new Uint32Array(cw * ch);
  const stood = new Set();
  const stuck = new Map();
  const held = new Map();
  const falls = new Map();
  const cellKey = (x, y) => `${Math.round(x / 30) * 30},${Math.round(y / 30) * 30}`;
  const bump = (m, x, y, how = null) => {
    const k = cellKey(x, y);
    const o = m.get(k) ?? { x: Math.round(x / 30) * 30, y: Math.round(y / 30) * 30, n: 0 };
    o.n++;
    // (how it was the first time: the keys held and the body's state, to tell why)
    if (how && !o.how) o.how = how;
    m.set(k, o);
  };
  let doors = 0;
  let steps = 0;
  const bots = world.bots;
  const god = world.god;
  world.bots = null;
  world.god = true;
  const r = rngOf(seed);
  const doorsIn = (map.portals ?? []).filter((p) => p.x != null && !p.homestone);
  const t0 = performance.now();
  try {
    for (let run = 0; run < runs; run++) {
      // (from each door in turn, then from a random floor it can get to)
      enter();
      world.god = true;
      world.mobs.length = 0;
      if (run < doorsIn.length) {
        const p = doorsIn[run];
        G.placeHero(p.x, p.y ?? map.groundY);
      } else if (goals.length) {
        const s = nav.surfaces[goals[Math.floor(r() * goals.length)]];
        const x = r.range(s.x1 + 6, Math.max(s.x1 + 6, s.x2 - 6));
        G.placeHero(x, s.yAt(x));
      }
      const st = { t: 0, goal: null, goalT: 0, path: null, pause: 0, dash: 0, stood, lx: world.body.x, ly: world.body.y, ax: world.body.x, ay: world.body.y, still: 0, pace: 0, ropeT: 0 };
      const rr = rngOf(seed * 1000 + run);
      const trail = [];
      for (let f = 0; f < secs * 60; f++) {
        if (world.scene) readScene(world);
        const keys = world.scene ? { held: new Set(), pressed: new Set() } : wanderKeys(world, nav, rr, st, goals);
        G.step(1 / 60, { play: true, input: { held: keys.held, pressed: keys.pressed, mouse: blank(), typed: [], raw: [] } });
        steps++;
        if (world.mobs.length) world.mobs.length = 0;
        const b = world.body;
        // (the last two seconds, every tenth step: kept with a stuck spot, to show how it got there)
        if (f % 10 === 0) {
          trail.push(`${Math.round(b.x)},${Math.round(b.y)} ${[...keys.held].map((k) => k.replace('Arrow', '')).join('+') || '-'}${b.rope ? ' rope' : ''}${b.onGround ? '' : ' air'}`);
          if (trail.length > 12) trail.shift();
        }
        // (walked through a door: back into the room)
        if (world.map.id !== mapId) {
          doors++;
          enter();
          world.god = true;
          world.mobs.length = 0;
          const p = doorsIn[Math.floor(rr() * doorsIn.length)];
          if (p) G.placeHero(p.x, p.y ?? map.groundY);
          st.goal = null;
          continue;
        }
        if (!Number.isFinite(b.x) || !Number.isFinite(b.y) || b.y > H + 80 || b.x < -40 || b.x > W + 40) {
          bump(falls, Number.isFinite(st.lx) ? st.lx : 0, Number.isFinite(st.ly) ? st.ly : 0);
          const s = nav.surfaces[arrive[0] ?? goals[0]];
          if (s) G.placeHero((s.x1 + s.x2) / 2, s.yAt((s.x1 + s.x2) / 2));
          st.goal = null;
          continue;
        }
        const cx = Math.max(0, Math.min(cw - 1, Math.floor(b.x / HEAT_CELL)));
        const cy = Math.max(0, Math.min(ch - 1, Math.floor(b.y / HEAT_CELL)));
        heat[cy * cw + cx]++;
        const on = surfaceOf(nav, b);
        if (on >= 0) stood.add(on);
        // (meaning to move but getting nowhere: no further than a few pixels from where it was a while ago. Its own
        // speed tells why: walking at full speed and still not getting anywhere, something in the room holds it
        // back, a current, a wind, a door; hardly moving at all, the room's shape stops it)
        const moving = keys.held.has('ArrowLeft') || keys.held.has('ArrowRight') || (b.rope && (keys.held.has('ArrowUp') || keys.held.has('ArrowDown')));
        st.lx = b.x;
        st.ly = b.y;
        if (!moving || Math.hypot(b.x - st.ax, b.y - st.ay) > 6) {
          st.ax = b.x;
          st.ay = b.y;
          st.still = 0;
          st.pace = 0;
        } else {
          st.still += 1 / 60;
          st.pace += Math.abs(b.vx ?? 0) / 60;
        }
        if (st.still > STUCK_SECS) {
          const pushed = st.pace / st.still > 80;
          onStuck?.(world, keys, pushed);
          bump(pushed ? held : stuck, b.x, b.y, { keys: [...keys.held].join('+'), ground: Boolean(b.onGround), rope: Boolean(b.rope), speed: Math.round(st.pace / st.still), busy: world.channel ? String(world.channel.kind ?? world.channel.obj?.kind ?? 'yes') : null, run, trail: [...trail] });
          st.still = 0;
          st.pace = 0;
          st.goal = null;
          st.dash = 0.6;
          st.dashDir = keys.held.has('ArrowLeft') ? 1 : -1;
        }
      }
      each?.(run);
      // (let the page breathe between runs)
      await new Promise((res) => setTimeout(res, 0));
    }
  } finally {
    world.bots = bots;
    world.god = god;
    world.char.level = level;
  }
  const floor = (i) => {
    const s = nav.surfaces[i];
    return { x1: Math.round(s.x1), x2: Math.round(s.x2), y: Math.round(s.yAt((s.x1 + s.x2) / 2)) };
  };
  const never = goals.filter((i) => !stood.has(i)).map(floor);
  const extra = [...stood].filter((i) => !reach.has(i)).map(floor);
  const list = (m) => [...m.values()].sort((a, b) => b.n - a.n);
  return {
    map: mapId,
    runs,
    secs,
    seed,
    ms: Math.round(performance.now() - t0),
    steps,
    floors: { all: nav.surfaces.length, reach: goals.length, stood: [...stood].filter((i) => reach.has(i)).length },
    stuck: list(stuck),
    held: list(held),
    falls: list(falls),
    never,
    extra,
    doors,
    heat: { cell: HEAT_CELL, cw, ch, max: Math.max(1, ...heat), cells: [...heat.entries()].filter(([, n]) => n).map(([i, n]) => [i, n]) },
  };
}

// A report in a sentence or two (for logs and the runner).
export function wanderSummary(rep) {
  if (rep.error) return `${rep.map}: ${rep.error}`;
  if (rep.skipped) return `${rep.map}: skipped, ${rep.skipped}.`;
  const parts = [`${rep.floors.stood} of ${rep.floors.reach} floors stood on`];
  if (rep.stuck.length) parts.push(`stuck in ${rep.stuck.length} place${rep.stuck.length > 1 ? 's' : ''} (${rep.stuck.reduce((a, s) => a + s.n, 0)} times)`);
  if (rep.held?.length) parts.push(`held back by the room in ${rep.held.length} place${rep.held.length > 1 ? 's' : ''} (a current, a wind, a door: by design?)`);
  if (rep.falls.length) parts.push(`fell out ${rep.falls.reduce((a, s) => a + s.n, 0)} times`);
  if (rep.never.length) parts.push(`${rep.never.length} floor${rep.never.length > 1 ? 's' : ''} never reached`);
  if (rep.extra.length) parts.push(`${rep.extra.length} reached that the checker thinks can't be`);
  return `${rep.map}: ${parts.join(', ')}.`;
}
